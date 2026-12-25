import { describe, expect, it } from "vitest";
import { createAutomationApi } from "./automation";

describe("createAutomationApi", () => {
  it("falls back cleanly when n8n webhook is unreachable", async () => {
    const api = createAutomationApi({
      webhookBaseUrl: "http://127.0.0.1:5999/webhook",
      fetchImpl: (async () => {
        throw new Error("Connection refused");
      }) as typeof fetch,
    });

    expect(await api.isAvailable()).toBe(false);

    const triage = await api.triageTicket({
      ticketId: 101,
      title: "Lift power failure in Block B",
      description: "Elevator stopped between 3rd and 4th floor",
      category: "ELEVATOR",
    });
    expect(triage.status).toBe("fallback");
    expect(triage.data.safetyHazard).toBe(true);
    expect(triage.data.urgency).toBe("HIGH");

    const lease = await api.calculateLeaseEscalation({
      currentMonthlyRent: 100000,
      escalationPercentage: 10,
    });
    expect(lease.status).toBe("fallback");
    expect(lease.data.escalatedMonthlyRent).toBe(110000);
    expect(lease.data.gstAmount).toBe(19800);
    expect(lease.data.tdsDeduction).toBe(11000);
    expect(lease.data.netPayableByTenant).toBe(118800);
  });

  it("returns live n8n workflow response when online", async () => {
    const api = createAutomationApi({
      fetchImpl: (async (url) => {
        if (String(url).endsWith("/healthz")) {
          return new Response("OK", { status: 200 });
        }
        return new Response(JSON.stringify({ data: { ok: true, score: 95 } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }) as typeof fetch,
    });

    expect(await api.isAvailable()).toBe(true);
    const res = await api.triggerWorkflow("sports-match-recap", { matchId: 42 });
    expect(res.status).toBe("success");
    expect(res.workflowId).toBe("sports-match-recap");
    expect(res.data).toEqual({ ok: true, score: 95 });
  });
});
