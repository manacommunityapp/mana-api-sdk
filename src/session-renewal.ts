/**
 * - `renewed`: the session cookies are fresh, so the request can be sent again.
 * - `ended`: there is no session to renew, so the person must sign in.
 * - `unavailable`: the server did not answer properly. The session may still be good.
 */
export type RenewalResult = "renewed" | "ended" | "unavailable";

export interface SessionRenewal {
  /** Renews the session unless that already happened after `requestStartedAt`. */
  renew(requestStartedAt: number): Promise<RenewalResult>;
  /** Resolves once no renewal is running in this page. */
  settled(): Promise<void>;
}

const LOCK_NAME = "mana-session-renewal";
const RENEWED_AT_KEY = "mana.session.renewedAt";

/**
 * A refresh token works once, and the server ends every session of the person when one is
 * used twice. Requests in one page therefore share a renewal, and pages of one portal take
 * turns through a browser lock and tell each other when the last renewal finished.
 */
export function createSessionRenewal(send: () => Promise<RenewalResult>): SessionRenewal {
  let running: Promise<RenewalResult> | null = null;
  let renewedAt = 0;

  function lastRenewedAt(): number {
    let shared = 0;
    try {
      shared = Number(globalThis.localStorage?.getItem(RENEWED_AT_KEY)) || 0;
    } catch {
      // Storage can be blocked. This page still remembers its own renewals.
    }
    const latest = Math.max(renewedAt, shared);
    // A time in the future means the clock was changed, so it proves nothing.
    return latest <= Date.now() ? latest : 0;
  }

  function rememberRenewal(): void {
    renewedAt = Date.now();
    try {
      globalThis.localStorage?.setItem(RENEWED_AT_KEY, String(renewedAt));
    } catch {
      // See lastRenewedAt.
    }
  }

  async function renewOnce(requestStartedAt: number): Promise<RenewalResult> {
    if (lastRenewedAt() >= requestStartedAt) return "renewed";
    const result = await send();
    if (result === "renewed") rememberRenewal();
    return result;
  }

  async function takeTurn(requestStartedAt: number): Promise<RenewalResult> {
    const locks = globalThis.navigator?.locks;
    if (!locks) return renewOnce(requestStartedAt);
    return locks.request(LOCK_NAME, () => renewOnce(requestStartedAt));
  }

  return {
    renew(requestStartedAt) {
      running ??= takeTurn(requestStartedAt).finally(() => {
        running = null;
      });
      return running;
    },
    async settled() {
      await running?.catch(() => undefined);
    },
  };
}
