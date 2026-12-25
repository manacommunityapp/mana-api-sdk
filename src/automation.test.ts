import { describe, expect, it } from "vitest";
import { createAutomationApi, evaluateTrustCheck } from "./automation";

describe("createAutomationApi", () => {
  it("falls back cleanly across core AI workflows when n8n webhook is unreachable", async () => {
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

    const kyc = await api.screenCommercialTenantKyc({
      tenantName: "Blue Dart Retail Express",
      gstin: "29AABCS1429B1Z1",
    });
    expect(kyc.data.gstinValid).toBe(true);
    expect(kyc.data.kycVerdict).toBe("MANUAL_REVIEW");
    expect(kyc.data.riskRating).not.toBe("LOW_RISK");

    const receipt = await api.parseReceipt({
      rawText: "Deccan Electricals\nLED Corridor Fixtures\nTotal ₹14500",
    });
    expect(receipt.data.merchantName).toBe("Deccan Electricals");
    expect(receipt.data.totalAmount).toBe(14500);
    expect(receipt.data.category).toBe("ELECTRICAL");

    const notice = await api.formatStatutoryNotice({
      title: "Annual Fire Drill",
      draftBody: "Mandatory evacuation drill Saturday 10 AM.",
      priority: "HIGH",
      communityName: "Oakridge Residency",
    });
    expect(notice.data.requiresAcknowledgement).toBe(true);
    expect(notice.data.formattedBody).toContain("OFFICIAL CIRCULAR");

    const schedule = await api.generateTournamentSchedule({
      tournamentName: "Winter Badminton Open",
      sport: "Badminton",
      participantCount: 16,
      venueName: "Indoor Court 1",
    });
    expect(schedule.data.totalRounds).toBe(4);
    expect(schedule.data.rounds[3].label).toBe("Finals");
  });

  it("enforces Human-in-the-Loop Trust Check approval gate for high-impact actions", () => {
    const high = evaluateTrustCheck({
      actionKey: "cpos-lease-escalation",
      summary: "Apply 10% rent escalation",
      financialImpactInr: 118800,
      mutatesLegalOrKyc: true,
    });
    expect(high.requiresHumanApproval).toBe(true);
    expect(high.riskLevel).toBe("HIGH");
    expect(high.reasons.length).toBeGreaterThanOrEqual(2);

    const low = evaluateTrustCheck({
      actionKey: "sports-fixture-draft",
      summary: "Preview tournament bracket",
    });
    expect(low.requiresHumanApproval).toBe(false);
    expect(low.riskLevel).toBe("LOW");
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
