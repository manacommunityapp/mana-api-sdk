import type { PortalId } from "@manacommunityapp/types";
import { createSessionRenewal, type RenewalResult } from "./session-renewal";

export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly (string | number)[];

export interface RequestOptions {
  params?: Record<string, QueryValue>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
  idempotencyKey?: string;
  /** Skip unwrapping the `{ success, data }` response envelope. */
  raw?: boolean;
}

export interface ApiClientOptions {
  /** Backend API root, e.g. `/api` (default) or `https://api.mana.example`. */
  baseUrl?: string;
  /** Portal identity sent as `X-Mana-Portal` for audit logging. */
  portal?: PortalId;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  getCsrfToken?: () => string | null;
  /** Called when a non-auth endpoint returns 401 and the session could not be renewed. */
  onUnauthorized?: () => void;
  defaultHeaders?: Record<string, string>;
  /** Optional ID generator for correlation headers (injectable for tests). */
  generateRequestId?: () => string;
}

export interface ManaApiErrorInit {
  status: number;
  code: string;
  message: string;
  method: string;
  path: string;
  details?: unknown;
  correlationId?: string | null;
  traceId?: string | null;
}

export class ManaApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly method: string;
  readonly path: string;
  readonly details?: unknown;
  readonly correlationId?: string | null;
  readonly traceId?: string | null;

  constructor(init: ManaApiErrorInit) {
    super(init.message);
    this.name = "ManaApiError";
    this.status = init.status;
    this.code = init.code;
    this.method = init.method;
    this.path = init.path;
    this.details = init.details;
    this.correlationId = init.correlationId;
    this.traceId = init.traceId;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isRetryable(): boolean {
    return this.status === 0 || this.status === 408 || this.status === 429 || this.status >= 500;
  }
}

export interface ApiClient {
  readonly baseUrl: string;
  readonly portal?: PortalId;
  request<T>(method: string, path: string, options?: RequestOptions & { body?: unknown; formData?: FormData }): Promise<T>;
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T>(path: string, options?: RequestOptions): Promise<T>;
  postForm<T>(path: string, formData: FormData, options?: RequestOptions): Promise<T>;
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_COOKIE = "XSRF-TOKEN";
const REFRESH_PATH = "/auth/refresh";
const LOGOUT_PATH = "/auth/logout";
/** Auth endpoints that need a session. A 401 from any other one is about what the person typed. */
const SESSION_AUTH_PATHS = new Set(["/auth/communities", "/auth/switch-community"]);
/**
 * Longer than other requests: giving up on a renewal the server has already carried out
 * loses the new cookies, and the old ones no longer work.
 */
const RENEWAL_TIMEOUT_MS = 60_000;
const ENVELOPE_KEYS = new Set(["success", "data", "message", "error", "errorCode", "timestamp", "correlationId"]);

function readCsrfCookie(): string | null {
  if (typeof document === "undefined" || !document.cookie) return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${CSRF_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function usesSession(path: string): boolean {
  return !path.startsWith("/auth/") || SESSION_AUTH_PATHS.has(path);
}

function defaultRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildUrl(baseUrl: string, path: string, params?: Record<string, QueryValue>): string {
  const base = baseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = /^https?:\/\//i.test(path) ? path : `${base}${normalizedPath}`;
  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, String(item));
    } else {
      search.append(key, String(value));
    }
  }
  const query = search.toString();
  if (!query) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${query}`;
}

function isEnvelope(value: unknown): value is { success?: boolean; data?: unknown; message?: string; error?: string; errorCode?: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (!("success" in record) && !("errorCode" in record)) return false;
  return Object.keys(record).every((key) => ENVELOPE_KEYS.has(key));
}

function looksLikeHtml(text: string): boolean {
  const sample = text.trimStart().slice(0, 200).toLowerCase();
  return (
    sample.startsWith("<!doctype html") ||
    sample.startsWith("<html") ||
    sample.includes("<head>") ||
    sample.includes("<body>") ||
    sample.includes("<title>")
  );
}

function extractErrorMessage(payload: unknown, fallback: string, status?: number): string {
  if (typeof payload === "string" && payload.trim()) {
    if (looksLikeHtml(payload)) {
      if (status === 502 || status === 503 || status === 504) {
        return "The server is temporarily unavailable. Please try again in a moment.";
      }
      return fallback;
    }
    return payload;
  }
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["message", "error_description", "error", "detail"]) {
      if (typeof record[key] === "string" && (record[key] as string).trim()) {
        return record[key] as string;
      }
    }
  }
  return fallback;
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const baseUrl = options.baseUrl ?? "/api";
  const fetchImpl = options.fetchImpl ?? globalThis.fetch?.bind(globalThis);
  if (!fetchImpl) {
    throw new Error("No fetch implementation available. Pass `fetchImpl` to createApiClient().");
  }
  const portal = options.portal;
  const defaultTimeoutMs = options.timeoutMs ?? 15_000;
  const getCsrfToken = options.getCsrfToken ?? readCsrfCookie;
  const generateRequestId = options.generateRequestId ?? defaultRequestId;

  async function sendRenewal(): Promise<RenewalResult> {
    // The server sets this cookie at sign-in and refuses to renew without it.
    const csrf = getCsrfToken();
    if (!csrf) return "ended";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), RENEWAL_TIMEOUT_MS);
    try {
      const response = await fetchImpl(buildUrl(baseUrl, REFRESH_PATH), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-Platform": "web",
          ...(options.defaultHeaders ?? {}),
          ...(portal ? { "X-Mana-Portal": portal } : {}),
          "X-Request-Id": generateRequestId(),
          "X-XSRF-TOKEN": csrf,
        },
        body: "{}",
        credentials: "include",
        // Lets the new cookies arrive even if the person leaves the page meanwhile.
        keepalive: true,
        signal: controller.signal,
      });
      if (response.ok) return "renewed";
      return response.status === 401 || response.status === 403 ? "ended" : "unavailable";
    } catch {
      return "unavailable";
    } finally {
      clearTimeout(timer);
    }
  }

  const renewal = createSessionRenewal(sendRenewal);

  async function request<T>(
    method: string,
    path: string,
    requestOptions: RequestOptions & { body?: unknown; formData?: FormData } = {},
  ): Promise<T> {
    // Otherwise a renewal that finishes after the sign-out would sign the person back in.
    if (path === LOGOUT_PATH) await renewal.settled();

    const startedAt = Date.now();
    try {
      return await send<T>(method, path, requestOptions);
    } catch (error) {
      if (!(error instanceof ManaApiError) || !error.isUnauthorized || !usesSession(path)) throw error;

      const result = await renewal.renew(startedAt);
      if (result === "unavailable") {
        throw new ManaApiError({
          status: 0,
          code: "SESSION_RENEWAL_UNAVAILABLE",
          message: "Unable to connect to the server. Check your connection and try again.",
          method: error.method,
          path,
        });
      }
      let failure: unknown = error;
      if (result === "renewed") {
        try {
          return await send<T>(method, path, requestOptions);
        } catch (retryError) {
          failure = retryError;
        }
      }
      if (failure instanceof ManaApiError && failure.isUnauthorized && !path.startsWith("/auth/")) {
        options.onUnauthorized?.();
      }
      throw failure;
    }
  }

  async function send<T>(
    method: string,
    path: string,
    requestOptions: RequestOptions & { body?: unknown; formData?: FormData },
  ): Promise<T> {
    const upperMethod = method.toUpperCase();
    const url = buildUrl(baseUrl, path, requestOptions.params);
    const headers: Record<string, string> = {
      Accept: "application/json",
      "X-Platform": "web",
      ...(options.defaultHeaders ?? {}),
      ...(requestOptions.headers ?? {}),
    };
    if (portal && !headers["X-Mana-Portal"]) {
      headers["X-Mana-Portal"] = portal;
    }
    if (!headers["X-Request-Id"]) {
      headers["X-Request-Id"] = generateRequestId();
    }
    if (MUTATING_METHODS.has(upperMethod)) {
      const csrf = getCsrfToken();
      if (csrf && !headers["X-XSRF-TOKEN"]) {
        headers["X-XSRF-TOKEN"] = csrf;
      }
    }
    if (requestOptions.idempotencyKey && !headers["X-Idempotency-Key"]) {
      headers["X-Idempotency-Key"] = requestOptions.idempotencyKey;
    }

    let body: BodyInit | undefined;
    if (requestOptions.formData) {
      body = requestOptions.formData;
    } else if (requestOptions.body !== undefined) {
      headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
      body = typeof requestOptions.body === "string" ? requestOptions.body : JSON.stringify(requestOptions.body);
    }

    const controller = new AbortController();
    const timeoutMs = requestOptions.timeoutMs ?? defaultTimeoutMs;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    const onExternalAbort = () => controller.abort();
    if (requestOptions.signal) {
      if (requestOptions.signal.aborted) controller.abort();
      else requestOptions.signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    let response: Response;
    try {
      response = await fetchImpl(url, {
        method: upperMethod,
        headers,
        body,
        credentials: "include",
        signal: controller.signal,
      });
    } catch (error) {
      clearTimeout(timer);
      requestOptions.signal?.removeEventListener("abort", onExternalAbort);
      if (error instanceof ManaApiError) throw error;
      throw new ManaApiError({
        status: 0,
        code: timedOut ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
        message: timedOut
          ? "The request timed out. Please try again."
          : "Unable to connect to the server. Check your connection and try again.",
        method: upperMethod,
        path,
      });
    } finally {
      clearTimeout(timer);
      requestOptions.signal?.removeEventListener("abort", onExternalAbort);
    }

    const rawText = response.status === 204 || response.status === 205 ? "" : await response.text();
    const contentType = response.headers.get("content-type") ?? "";
    let parsed: unknown = undefined;
    if (rawText) {
      if (contentType.includes("json") || /^[[{"]/.test(rawText.trim())) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = rawText;
        }
      } else {
        parsed = rawText;
      }
    }

    const correlationId =
      response.headers.get("X-Correlation-Id") ??
      (parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>).correlationId as string | undefined : undefined) ??
      null;

    if (!response.ok) {
      const payloadRecord = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
      throw new ManaApiError({
        status: response.status,
        code:
          (payloadRecord && typeof payloadRecord.errorCode === "string" && payloadRecord.errorCode) ||
          (payloadRecord && typeof payloadRecord.code === "string" && payloadRecord.code) ||
          `HTTP_${response.status}`,
        message: extractErrorMessage(
          parsed,
          response.statusText || `Request failed with status ${response.status}`,
          response.status,
        ),
        method: upperMethod,
        path,
        details: parsed,
        correlationId,
      });
    }

    if (requestOptions.raw || response.status === 204 || response.status === 205) {
      return parsed as T;
    }

    if (isEnvelope(parsed)) {
      if (parsed.success === false) {
        throw new ManaApiError({
          status: response.status,
          code: parsed.errorCode || "REQUEST_FAILED",
          message: parsed.message || "Request failed",
          method: upperMethod,
          path,
          details: parsed,
          correlationId,
        });
      }
      return parsed.data as T;
    }

    return parsed as T;
  }

  return {
    baseUrl,
    portal,
    request,
    get: <T>(path: string, opts?: RequestOptions) => request<T>("GET", path, opts),
    post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("POST", path, { ...opts, body }),
    put: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("PUT", path, { ...opts, body }),
    patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("PATCH", path, { ...opts, body }),
    delete: <T>(path: string, opts?: RequestOptions) => request<T>("DELETE", path, opts),
    postForm: <T>(path: string, formData: FormData, opts?: RequestOptions) =>
      request<T>("POST", path, { ...opts, formData }),
  };
}
