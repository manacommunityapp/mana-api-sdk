import { describe, expect, it, vi } from "vitest";
import { ANALYTICS_HUB_ENDPOINTS, createAnalyticsHubApi } from "./analytics";
import type { ApiClient } from "./http";

describe("@manacommunityapp/api-sdk analytics hub API", () => {
  it("lists available modules from the shared analytics hub endpoint", async () => {
    const modules = [
      {
        key: "security",
        label: "Gate and visitors",
        group: "Security",
        description: "Visitors, deliveries, domestic help and traffic at each gate",
        scope: "COMMUNITY" as const,
        pages: [{ key: "visitors", label: "Visitors", description: "Entries, exits and refusals" }],
      },
    ];
    const client = { get: vi.fn().mockResolvedValue(modules) } as unknown as ApiClient;

    expect(await createAnalyticsHubApi(client).getModules()).toEqual(modules);
    expect(client.get).toHaveBeenCalledWith(ANALYTICS_HUB_ENDPOINTS.modules);
  });

  it("encodes module and page keys and forwards date parameters", async () => {
    const report = {
      module: "security",
      page: "domestic-help",
      from: "2026-12-01",
      to: "2026-12-24",
      generatedAt: "2026-12-24T10:00:00Z",
      kpis: [],
      attention: [],
      charts: [],
      tables: [],
      notes: [],
    };
    const client = { get: vi.fn().mockResolvedValue(report) } as unknown as ApiClient;

    expect(
      await createAnalyticsHubApi(client).getReport("security", "domestic-help", {
        from: "2026-12-01",
        to: "2026-12-24",
      }),
    ).toEqual(report);
    expect(client.get).toHaveBeenCalledWith("/analytics/hub/security/domestic-help", {
      params: { from: "2026-12-01", to: "2026-12-24" },
    });
  });
});
