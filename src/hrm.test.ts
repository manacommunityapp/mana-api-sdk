import { describe, expect, it, vi } from "vitest";
import { createWorkforceApi } from "./hrm";
import type { ApiClient } from "./http";

describe("@manacommunityapp/api-sdk workforce/HRM API", () => {
  it("routes core HRM endpoints correctly", async () => {
    const client = {
      get: vi.fn().mockResolvedValue([]),
      post: vi.fn().mockResolvedValue({}),
    } as unknown as ApiClient;
    const wf = createWorkforceApi(client);

    await wf.getMyOrganizations();
    expect(client.get).toHaveBeenCalledWith("/v1/hr/organizations", undefined);

    await wf.getDashboard(10);
    expect(client.get).toHaveBeenCalledWith("/v1/hr/dashboard/organizations/10", undefined);

    await wf.checkIn(10, { source: "WEB", latitude: 12.97, longitude: 77.59 });
    expect(client.post).toHaveBeenCalledWith(
      "/v1/hr/attendance/check-in",
      { source: "WEB", latitude: 12.97, longitude: 77.59 },
      { params: { orgId: 10 } },
    );
  });

  it("routes MW360 pool, jobs, handover, and forecasting endpoints accurately", async () => {
    const client = {
      get: vi.fn().mockResolvedValue([]),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
    } as unknown as ApiClient;
    const wf = createWorkforceApi(client);

    await wf.respondToPoolApplication(10, 42, "ACCEPTED", "See you Saturday");
    expect(client.post).toHaveBeenCalledWith(
      "/v1/mw/pool/orgs/10/applications/42/respond",
      { decision: "ACCEPTED", employerNote: "See you Saturday" },
      undefined,
    );

    await wf.consentToPoolContract(77, "idem-77");
    expect(client.post).toHaveBeenCalledWith(
      "/v1/mw/pool/contracts/77/consent",
      {},
      { idempotencyKey: "idem-77" },
    );

    await wf.pauseJobListing(10, 5);
    expect(client.patch).toHaveBeenCalledWith("/v1/mw/jobs/orgs/10/listings/5/pause", undefined, undefined);

    await wf.respondToJobApplication(10, 5, 9, "OFFERED", "Offer sent");
    expect(client.post).toHaveBeenCalledWith(
      "/v1/mw/jobs/orgs/10/listings/5/applications/9/respond",
      { status: "OFFERED", employerNote: "Offer sent" },
      undefined,
    );

    await wf.acknowledgeHandover(10, 88);
    expect(client.put).toHaveBeenCalledWith("/v1/mw/handover/orgs/10/handovers/88/acknowledge", undefined, undefined);

    await wf.getForecastSummary(10);
    expect(client.get).toHaveBeenCalledWith("/v1/mw/forecasting/10/summary", undefined);

    await wf.getHomesAssignments(10);
    expect(client.get).toHaveBeenCalledWith("/v1/mw/integrations/homes/10/assignments", undefined);

    await wf.completeSportsAssignment(10, 99, 5, "Great event support");
    expect(client.put).toHaveBeenCalledWith(
      "/v1/mw/integrations/sports/10/assignments/99/complete",
      { performanceScore: 5, notes: "Great event support" },
      undefined,
    );
  });
});
