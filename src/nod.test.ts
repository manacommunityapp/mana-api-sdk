import { describe, expect, it } from "vitest";
import type { PortalId } from "@manacommunityapp/types";
import {
  NOD_MODULE_CATALOG,
  NOD_PORTAL_PROFILES,
  createNodApi,
  evaluateNodTrustCheck,
  listPortalNodModules,
  resolveNodModuleContext,
} from "./index";

describe("createNodApi", () => {
  it("defines Nod profiles & module catalogs for all 10 web portals", () => {
    const expectedPortals: PortalId[] = [
      "community-admin",
      "education",
      "healthcare",
      "operations",
      "resident",
      "service-provider",
      "sports",
      "super-admin",
      "vendor",
      "workforce",
    ];
    expect(Object.keys(NOD_PORTAL_PROFILES).sort()).toEqual(expectedPortals);
    expect(Object.keys(NOD_MODULE_CATALOG).sort()).toEqual(expectedPortals);

    for (const portal of expectedPortals) {
      const mods = listPortalNodModules(portal);
      expect(mods.length).toBeGreaterThanOrEqual(8);
      for (const mod of mods) {
        expect(mod.workflowSlug.length).toBeGreaterThan(3);
        const resolved = resolveNodModuleContext(portal, mod.pathPrefix);
        expect(resolved.moduleKey).toBe(mod.moduleKey);
      }
    }
  });

  it("resolves nested sub-routes to the most specific module & attaches Trust Check hints", () => {
    const brs = resolveNodModuleContext("community-admin", "/brs");
    expect(brs.workflowSlug).toBe("upi-wallet-transaction-review");
    expect(brs.trustCheckDefaults?.financialImpactInr).toBeGreaterThanOrEqual(25000);

    const archLogs = resolveNodModuleContext("super-admin", "/architecture/logs");
    expect(archLogs.moduleKey).toBe("architecture");
    expect(archLogs.workflowSlug).toBe("admin-architecture-change-review");

    const diag = resolveNodModuleContext("healthcare", "/diagnostics");
    expect(diag.trustCheckDefaults?.isClinicalOrEmergency).toBe(true);
  });

  it("returns unavailable without faking clearance when bridge is offline", async () => {
    const nod = createNodApi({
      portal: "community-admin",
      bridgeBaseUrl: "http://127.0.0.1:5998",
      fetchImpl: (async () => {
        throw new Error("ECONNREFUSED");
      }) as typeof fetch,
    });

    const status = await nod.getStatus();
    expect(status.bridgeOnline).toBe(false);
    expect(status.nodReachable).toBe(false);

    const task = await nod.dispatchTask({
      prompt: "Screen commercial tenant",
      trustCheck: { mutatesLegalOrKyc: true },
    });
    expect(task.status).toBe("unavailable");
    expect(task.trustCheck?.requiresHumanApproval).toBe(true);
  });

  it("handles HTTP 202 approval_required and MCP tool calls cleanly", async () => {
    const nod = createNodApi({
      portal: "healthcare",
      bridgeBaseUrl: "http://127.0.0.1:4320",
      fetchImpl: (async (url) => {
        const u = String(url);
        if (u.endsWith("/api/nod/tasks")) {
          return new Response(
            JSON.stringify({
              status: "approval_required",
              workflowId: "health-provider-operations",
              message: "Paused for review",
              approval: { id: "nod-apr-1", status: "pending" },
            }),
            { status: 202, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            result: { isError: false, structuredContent: { totalMatched: 23 } },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }) as typeof fetch,
    });

    const res = await nod.dispatchTask({
      workflowSlug: "health-provider-operations",
      trustCheck: { isClinicalOrEmergency: true },
    });
    expect(res.status).toBe("approval_required");
    expect(res.approval?.id).toBe("nod-apr-1");

    const mcp = await nod.callMcpTool<{ totalMatched: number }>("mana_list_workflows", { domain: "health" });
    expect(mcp.totalMatched).toBe(23);
  });

  it("flags clinical and destructive actions as HIGH risk", () => {
    expect(evaluateNodTrustCheck({ actionKey: "delete-tenant", summary: "Remove tenant", isDestructive: true }).riskLevel).toBe("HIGH");
    expect(evaluateNodTrustCheck({ actionKey: "symptom-check", summary: "Triage", isClinicalOrEmergency: true }).riskLevel).toBe("HIGH");
    expect(evaluateNodTrustCheck({ actionKey: "preview", summary: "Read catalog" }).requiresHumanApproval).toBe(false);
  });
});
