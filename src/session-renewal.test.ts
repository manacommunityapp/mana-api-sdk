import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApiClient, ManaApiError } from "./http";

/** Behaves like the backend: a refresh token works once, and using it twice ends the session. */
class FakeServer {
  access = "a1";
  refresh = "r1";
  cookies: { access: string; refresh: string; csrf: string | null } = { access: "a1", refresh: "r1", csrf: "csrf" };
  sessionEnded = false;
  renewals = 0;
  handled: string[] = [];
  renewalStatus: number | null = null;
  renewalDelayMs = 5;

  expireAccess() {
    this.access = `expired-${this.renewals}`;
  }

  fetch = vi.fn(async (url: string, init: RequestInit): Promise<Response> => {
    const sent = { ...this.cookies };
    const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });
    if (url === "/api/auth/refresh") {
      await new Promise((resolve) => setTimeout(resolve, this.renewalDelayMs));
      if (this.renewalStatus) return reply(this.renewalStatus);
      if ((init.headers as Record<string, string>)["X-XSRF-TOKEN"] !== sent.csrf) return reply(403);
      if (this.sessionEnded || sent.refresh !== this.refresh) {
        this.sessionEnded = true;
        return reply(401);
      }
      this.renewals += 1;
      this.access = `a-new-${this.renewals}`;
      this.refresh = `r-new-${this.renewals}`;
      this.cookies = { ...this.cookies, access: this.access, refresh: this.refresh };
      return reply(200);
    }
    if (url === "/api/auth/logout") {
      this.cookies = { access: "", refresh: "", csrf: null };
      return reply(200);
    }
    if (url === "/api/auth/login") return reply(401, { message: "Bad credentials" });
    if (this.sessionEnded || sent.access !== this.access) return reply(401);
    this.handled.push(`${init.method} ${url} ${typeof init.body === "string" ? init.body : ""}`.trim());
    return reply(200, { ok: true });
  });

  page(onUnauthorized = vi.fn()) {
    const client = createApiClient({
      portal: "resident",
      fetchImpl: this.fetch as unknown as typeof fetch,
      getCsrfToken: () => this.cookies.csrf,
      onUnauthorized,
    });
    return { client, onUnauthorized };
  }
}

/** One browser: a lock and a storage that all pages share. */
function stubBrowser() {
  const stored = new Map<string, string>();
  let queue: Promise<unknown> = Promise.resolve();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
  });
  vi.stubGlobal("navigator", {
    locks: {
      request: (_name: string, work: () => Promise<unknown>) => {
        const turn = queue.then(work);
        queue = turn.catch(() => undefined);
        return turn;
      },
    },
  });
  return stored;
}

describe("session renewal", () => {
  let server: FakeServer;

  beforeEach(() => {
    server = new FakeServer();
    stubBrowser();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renews an expired session and sends the same request again", async () => {
    const { client, onUnauthorized } = server.page();
    server.expireAccess();

    await expect(client.post("/orders", { itemId: 7 }, { idempotencyKey: "k1" })).resolves.toEqual({ ok: true });

    expect(server.handled).toEqual(['POST /api/orders {"itemId":7}']);
    expect(server.renewals).toBe(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
    const retry = server.fetch.mock.calls.at(-1)![1].headers as Record<string, string>;
    expect(retry["X-Idempotency-Key"]).toBe("k1");
  });

  it("renews once for many requests at the same time", async () => {
    const { client } = server.page();
    server.expireAccess();
    await Promise.all(["/a", "/b", "/c", "/d"].map((path) => client.get(path)));
    expect(server.renewals).toBe(1);
    expect(server.handled).toHaveLength(4);
  });

  it("renews once for two pages at the same time", async () => {
    const first = server.page();
    const second = server.page();
    server.expireAccess();
    await Promise.all([first.client.get("/a"), second.client.get("/b"), first.client.get("/c")]);
    expect(server.renewals).toBe(1);
    expect(server.sessionEnded).toBe(false);
  });

  it("still renews once in a page when the browser has no locks and blocks storage", async () => {
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("localStorage", {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
    });
    const { client } = server.page();
    server.expireAccess();
    await Promise.all([client.get("/a"), client.get("/b")]);
    expect(server.renewals).toBe(1);
  });

  it("renews again the next time the session expires", async () => {
    const { client } = server.page();
    for (let round = 1; round <= 3; round += 1) {
      await new Promise((resolve) => setTimeout(resolve, 3));
      server.expireAccess();
      await client.get("/a");
      expect(server.renewals).toBe(round);
    }
  });

  it("does not trust a renewal time from the future", async () => {
    const stored = stubBrowser();
    stored.set("mana.session.renewedAt", String(Date.now() + 3_600_000));
    const { client } = server.page();
    server.expireAccess();
    await client.get("/a");
    expect(server.renewals).toBe(1);
  });

  it("signs out once the session has really ended", async () => {
    const { client, onUnauthorized } = server.page();
    server.sessionEnded = true;
    const error = await client.get("/a").catch((cause) => cause);
    expect((error as ManaApiError).status).toBe(401);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it.each([429, 502, 503])("keeps the person signed in when the server answers the renewal with %i", async (status) => {
    const { client, onUnauthorized } = server.page();
    server.expireAccess();
    server.renewalStatus = status;
    const error = (await client.get("/a").catch((cause) => cause)) as ManaApiError;
    expect(error.isUnauthorized).toBe(false);
    expect(error.isRetryable).toBe(true);
    expect(onUnauthorized).not.toHaveBeenCalled();

    server.renewalStatus = null;
    await expect(client.get("/a")).resolves.toEqual({ ok: true });
  });

  it("does not ask for a renewal when nobody is signed in", async () => {
    const { client, onUnauthorized } = server.page();
    server.cookies = { access: "", refresh: "", csrf: null };
    await expect(client.get("/users/me")).rejects.toBeInstanceOf(ManaApiError);
    expect(server.fetch).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("does not renew after a wrong password, but does for the community calls", async () => {
    const { client, onUnauthorized } = server.page();
    await expect(client.post("/auth/login", {})).rejects.toMatchObject({ status: 401 });
    expect(server.renewals).toBe(0);
    server.expireAccess();
    await client.post("/auth/switch-community", { communityId: 2 });
    expect(server.renewals).toBe(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it("signs out after a renewal that is still running, so the person stays signed out", async () => {
    const { client } = server.page();
    server.expireAccess();
    server.renewalDelayMs = 30;
    const page = client.get("/a").catch(() => undefined);
    await new Promise((resolve) => setTimeout(resolve, 10));
    await client.post("/auth/logout", {});
    await page;
    expect(server.cookies.access).toBe("");
    expect(server.cookies.csrf).toBeNull();
  });
});
