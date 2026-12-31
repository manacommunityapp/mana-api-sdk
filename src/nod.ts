import type { PortalId } from "@manacommunityapp/types";

export type NodSurface = "web" | "mobile";

export interface NodPortalProfile {
  id: PortalId;
  surface: "web";
  name: string;
  skill: string;
  domains: readonly string[];
  defaultWorkflows: readonly string[];
  guardrails: readonly string[];
}

export const NOD_PORTAL_PROFILES: Record<PortalId, NodPortalProfile> = {
  resident: {
    id: "resident",
    surface: "web",
    name: "Mana Resident App",
    skill: "mana-resident-lifestyle",
    domains: ["amenities", "community", "events", "experiences", "food-kitchen", "group-buying", "helpdesk", "home-services", "marketplace", "mobility", "pet-registry", "privacy", "professional-network", "profile", "split-finance", "vehicle-care", "wellness"],
    defaultWorkflows: ["ticket-triage", "community-feed-moderator", "community-bylaws-info-guide"],
    guardrails: ["Never expose another flat's private data.", "Never trigger payments or bookings without Trust Check approval."],
  },
  "community-admin": {
    id: "community-admin",
    surface: "web",
    name: "Mana Community Admin",
    skill: "mana-community-admin",
    domains: ["admin", "amenities", "community", "cpos", "events", "finance", "governance", "helpdesk", "infra", "iot", "notices", "parking", "privacy", "procurement-inventory", "safety"],
    defaultWorkflows: ["cpos-tenant-kyc-compliance-screener", "cpos-lease-rent-escalation-calculator", "receipt-parse", "notice-statutory-formatter"],
    guardrails: ["Require Trust Check approval for broadcasts, KYC status changes, or financial impact >= INR 25,000."],
  },
  "super-admin": {
    id: "super-admin",
    surface: "web",
    name: "Mana Super Admin",
    skill: "mana-community-admin",
    domains: ["admin", "auth", "community", "cpos", "finance", "governance", "insurance", "privacy", "professional-network", "safety"],
    defaultWorkflows: ["admin-platform-ops-analyzer", "admin-architecture-change-review", "community-feed-moderator"],
    guardrails: ["Explicit SUPER_ADMIN approval required for tenant, role, architecture, or production changes."],
  },
  vendor: {
    id: "vendor",
    surface: "web",
    name: "Mana Vendor Portal",
    skill: "mana-commerce-vendor",
    domains: ["food-kitchen", "group-buying", "marketplace", "procurement-inventory", "finance"],
    defaultWorkflows: ["marketplace-listing-screener", "group-buying-deal-audit", "receipt-parse"],
    guardrails: ["Never modify payout bank details or settle refunds without human approval."],
  },
  sports: {
    id: "sports",
    surface: "web",
    name: "Mana Sports Portal",
    skill: "mana-sports-academy",
    domains: ["sports", "academy", "amenities", "events", "insurance"],
    defaultWorkflows: ["sports-fixture-scheduler", "sports-registration-screener", "sports-match-recap"],
    guardrails: ["Scoring anomalies and auction integrity flags require human referee review."],
  },
  healthcare: {
    id: "healthcare",
    surface: "web",
    name: "Mana Healthcare Portal",
    skill: "mana-healthcare-safety",
    domains: ["health", "wellness", "insurance", "privacy"],
    defaultWorkflows: ["health-provider-operations", "health-dashboard", "health-appointments-care-journey"],
    guardrails: ["Administrative and general educational assistance only — never diagnose, prescribe, or alter clinical plans."],
  },
  "service-provider": {
    id: "service-provider",
    surface: "web",
    name: "Mana Service Provider Portal",
    skill: "mana-commerce-vendor",
    domains: ["home-services", "helpdesk", "procurement-inventory", "vehicle-care"],
    defaultWorkflows: ["ticket-triage", "helpdesk-ai-classification", "service-bookings"],
    guardrails: ["Never close high-risk safety tickets or issue invoices without provider sign-off."],
  },
  operations: {
    id: "operations",
    surface: "web",
    name: "Mana Operations App",
    skill: "mana-gate-operations",
    domains: ["safety", "parking", "infra", "iot", "helpdesk", "auth"],
    defaultWorkflows: ["safety-visitor-screening-auditor", "safety-anpr-parking-enforcer", "smart-turnstile-access-review"],
    guardrails: ["Advisory only — never unlock gates, override boom barriers, or delay emergency SOS dispatch."],
  },
  workforce: {
    id: "workforce",
    surface: "web",
    name: "Mana Workforce Portal",
    skill: "mana-workforce-hrm",
    domains: ["jobs", "professional-network", "home-services", "admin", "privacy"],
    defaultWorkflows: ["worker-schedule", "worker-leaves", "safety-staff-kyc-attendance-guardian"],
    guardrails: ["Payroll, termination, and background KYC actions require HR human approval."],
  },
  education: {
    id: "education",
    surface: "web",
    name: "Mana Education Portal",
    skill: "mana-sports-academy",
    domains: ["academy", "events", "mobility", "notices", "privacy"],
    defaultWorkflows: ["admin-announcement-optimize", "event-proposal-screener"],
    guardrails: ["Strict child-safety and privacy controls; never expose student personal data to unapproved prompts."],
  },
};

export interface NodClientOptions {
  /** Base URL of the Mana Nod MCP Bridge (defaults to `VITE_NOD_BRIDGE_URL` or `http://localhost:4320`). */
  bridgeBaseUrl?: string;
  /** Public URL of the Nod Agent UI (defaults to `VITE_NOD_PUBLIC_URL` or `http://localhost:4310`). */
  nodPublicUrl?: string;
  /** Portal identity sent on requests (`X-Mana-Portal`). */
  portal?: PortalId;
  /** Optional Bearer token for protected MCP bridge deployments. */
  authToken?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface NodBridgeStatus {
  bridgeOnline: boolean;
  nodPublicUrl: string;
  nodReachable: boolean;
  n8nBaseUrl: string;
  n8nMcpUrl: string;
  n8nReachable: boolean;
  workflowsCount: number;
  webPortalsCount: number;
  mobileAppsCount: number;
  pendingApprovalsCount: number;
  checkedAt: string;
}

export interface NodTrustCheckRequest {
  actionKey: string;
  summary: string;
  financialImpactInr?: number;
  broadcastsToCommunity?: boolean;
  mutatesLegalOrKyc?: boolean;
  isClinicalOrEmergency?: boolean;
  isDestructive?: boolean;
}

export interface NodTrustCheckDecision {
  actionKey: string;
  summary: string;
  requiresHumanApproval: boolean;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
  checklist: string[];
}

export interface NodApprovalRecord {
  id: string;
  status: "pending" | "approved" | "rejected";
  actionKey: string;
  summary: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
  checklist: string[];
  surface: NodSurface | null;
  appId: string | null;
  workflowSlug: string | null;
  payload: Record<string, unknown>;
  requestedBy: string;
  createdAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  resolutionNote: string | null;
}

export interface NodTaskRequest {
  appId?: PortalId | string;
  surface?: NodSurface;
  workflowSlug?: string;
  prompt?: string;
  payload?: Record<string, unknown>;
  approved?: boolean;
  trustCheck?: Partial<NodTrustCheckRequest>;
}

export interface NodTaskResult<T = Record<string, unknown>> {
  status: "success" | "approval_required" | "unavailable" | "error";
  workflowId: string;
  executedAt?: string;
  message?: string;
  trustCheck?: NodTrustCheckDecision;
  approval?: NodApprovalRecord;
  data?: T;
}

export interface NodResolveApprovalRequest {
  approved: boolean;
  reviewer?: string;
  note?: string;
}

export interface NodResolveApprovalResult {
  resolved: boolean;
  approval?: NodApprovalRecord;
  execution?: NodTaskResult;
  message?: string;
}

export interface NodApi {
  readonly portalProfile: NodPortalProfile | null;
  readonly nodPublicUrl: string;
  getStatus(): Promise<NodBridgeStatus>;
  evaluateTrustCheck(req: NodTrustCheckRequest): NodTrustCheckDecision;
  listApprovals(filter?: { status?: NodApprovalRecord["status"]; appId?: string; surface?: NodSurface }): Promise<NodApprovalRecord[]>;
  requestApproval(req: NodTrustCheckRequest & { appId?: string; surface?: NodSurface; workflowSlug?: string; payload?: Record<string, unknown> }): Promise<NodApprovalRecord>;
  resolveApproval(approvalId: string, body: NodResolveApprovalRequest): Promise<NodResolveApprovalResult>;
  dispatchTask<T = Record<string, unknown>>(req: NodTaskRequest): Promise<NodTaskResult<T>>;
  callMcpTool<T = Record<string, unknown>>(name: string, args?: Record<string, unknown>): Promise<T>;
}

function readEnv(key: string): string | undefined {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.[key];
}

export function evaluateNodTrustCheck(req: NodTrustCheckRequest): NodTrustCheckDecision {
  const reasons: string[] = [];
  const checklist: string[] = [];
  const financialImpactInr = Number(req.financialImpactInr ?? 0);

  if (Number.isFinite(financialImpactInr) && financialImpactInr >= 25_000) {
    reasons.push(`Financial impact INR ${financialImpactInr.toLocaleString("en-IN")} meets or exceeds the INR 25,000 auto-execute limit.`);
    checklist.push("Verify tax/GST calculation and authorized budget approval.");
  }
  if (req.broadcastsToCommunity) {
    reasons.push("Broadcasts official communication or alert to residents.");
    checklist.push("Confirm wording, dates, and target audience before publishing.");
  }
  if (req.mutatesLegalOrKyc) {
    reasons.push("Affects KYC, compliance, permissions, or contractual lease status.");
    checklist.push("Cross-check identity/legal proofs against original uploaded records.");
  }
  if (req.isClinicalOrEmergency) {
    reasons.push("Touches healthcare, emergency dispatch, or physical gate/safety controls.");
    checklist.push("Verify human clinician/security lead review; never delay emergency services.");
  }
  if (req.isDestructive) {
    reasons.push("Deletes, revokes, locks, or irreversibly changes community data.");
    checklist.push("Confirm rollback/audit record and affected tenant/user scope.");
  }

  const riskLevel: NodTrustCheckDecision["riskLevel"] =
    reasons.length >= 2 || financialImpactInr >= 100_000 || req.isClinicalOrEmergency || req.isDestructive
      ? "HIGH"
      : reasons.length === 1
        ? "MEDIUM"
        : "LOW";

  return {
    actionKey: req.actionKey,
    summary: req.summary,
    requiresHumanApproval: reasons.length > 0,
    riskLevel,
    reasons: reasons.length > 0 ? reasons : ["Read-only or low-impact operational suggestion."],
    checklist: checklist.length > 0 ? checklist : ["Review AI suggestion before applying."],
  };
}

/** Creates a typed client for the Mana Community Nod by n8n MCP Bridge & Trust Check approval queue. */
export function createNodApi(options: NodClientOptions = {}): NodApi {
  const bridgeBaseUrl = (options.bridgeBaseUrl || readEnv("VITE_NOD_BRIDGE_URL") || "http://localhost:4320").replace(/\/+$/, "");
  const nodPublicUrl = (options.nodPublicUrl || readEnv("VITE_NOD_PUBLIC_URL") || "http://localhost:4310").replace(/\/+$/, "");
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 6000;
  const portalProfile = options.portal ? NOD_PORTAL_PROFILES[options.portal] : null;

  function headers(): Record<string, string> {
    const out: Record<string, string> = { "Content-Type": "application/json" };
    if (options.portal) out["X-Mana-Portal"] = options.portal;
    if (options.authToken) out.Authorization = `Bearer ${options.authToken}`;
    return out;
  }

  async function getStatus(): Promise<NodBridgeStatus> {
    try {
      const res = await fetchFn(`${bridgeBaseUrl}/api/nod/status`, {
        method: "GET",
        headers: headers(),
        signal: AbortSignal.timeout(Math.min(timeoutMs, 3000)),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as NodBridgeStatus;
    } catch {
      return {
        bridgeOnline: false,
        nodPublicUrl,
        nodReachable: false,
        n8nBaseUrl: "",
        n8nMcpUrl: "",
        n8nReachable: false,
        workflowsCount: 0,
        webPortalsCount: Object.keys(NOD_PORTAL_PROFILES).length,
        mobileAppsCount: 10,
        pendingApprovalsCount: 0,
        checkedAt: new Date().toISOString(),
      };
    }
  }

  async function listApprovals(filter?: { status?: NodApprovalRecord["status"]; appId?: string; surface?: NodSurface }): Promise<NodApprovalRecord[]> {
    const params = new URLSearchParams();
    if (filter?.status) params.set("status", filter.status);
    if (filter?.appId) params.set("appId", filter.appId);
    if (filter?.surface) params.set("surface", filter.surface);
    const qs = params.toString();
    const res = await fetchFn(`${bridgeBaseUrl}/api/nod/approvals${qs ? `?${qs}` : ""}`, {
      method: "GET",
      headers: headers(),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Could not load Nod approvals (HTTP ${res.status}).`);
    const body = (await res.json()) as { approvals?: NodApprovalRecord[] };
    return Array.isArray(body.approvals) ? body.approvals : [];
  }

  async function requestApproval(
    req: NodTrustCheckRequest & { appId?: string; surface?: NodSurface; workflowSlug?: string; payload?: Record<string, unknown> },
  ): Promise<NodApprovalRecord> {
    const res = await fetchFn(`${bridgeBaseUrl}/api/nod/approvals`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        surface: req.surface ?? "web",
        appId: req.appId ?? options.portal,
        ...req,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Could not queue Nod approval (HTTP ${res.status}).`);
    const body = (await res.json()) as { approval: NodApprovalRecord };
    return body.approval;
  }

  async function resolveApproval(approvalId: string, body: NodResolveApprovalRequest): Promise<NodResolveApprovalResult> {
    const res = await fetchFn(`${bridgeBaseUrl}/api/nod/approvals/${encodeURIComponent(approvalId)}/resolve`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Could not resolve Nod approval (HTTP ${res.status}).`);
    return (await res.json()) as NodResolveApprovalResult;
  }

  async function dispatchTask<T = Record<string, unknown>>(req: NodTaskRequest): Promise<NodTaskResult<T>> {
    const workflowId = req.workflowSlug || portalProfile?.defaultWorkflows[0] || "ticket-triage";
    try {
      const res = await fetchFn(`${bridgeBaseUrl}/api/nod/tasks`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          surface: req.surface ?? "web",
          appId: req.appId ?? options.portal,
          ...req,
          workflowSlug: workflowId,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 202 || res.ok) {
        return (await res.json()) as NodTaskResult<T>;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      const trustCheck = evaluateNodTrustCheck({
        actionKey: req.trustCheck?.actionKey || workflowId,
        summary: req.trustCheck?.summary || `Run ${workflowId}`,
        ...req.trustCheck,
      });
      return {
        status: "unavailable",
        workflowId,
        executedAt: new Date().toISOString(),
        message: `Nod MCP bridge is unreachable (${err instanceof Error ? err.message : "offline"}). No automated action was executed.`,
        trustCheck,
      };
    }
  }

  async function callMcpTool<T = Record<string, unknown>>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    const res = await fetchFn(`${bridgeBaseUrl}/mcp`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method: "tools/call",
        params: { name, arguments: args },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`MCP call failed (HTTP ${res.status}).`);
    const body = (await res.json()) as {
      result?: { isError?: boolean; structuredContent?: T; content?: Array<{ text?: string }> };
      error?: { message?: string };
    };
    if (body.error) throw new Error(body.error.message || "MCP error");
    if (body.result?.isError) throw new Error(body.result.content?.[0]?.text || "MCP tool failed");
    return (body.result?.structuredContent ?? {}) as T;
  }

  return {
    portalProfile,
    nodPublicUrl,
    getStatus,
    evaluateTrustCheck: evaluateNodTrustCheck,
    listApprovals,
    requestApproval,
    resolveApproval,
    dispatchTask,
    callMcpTool,
  };
}
