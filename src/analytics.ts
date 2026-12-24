import type { AnalyticsModuleInfo, AnalyticsReport } from "@manacommunityapp/types";
import type { ApiClient } from "./http";

export const ANALYTICS_HUB_ENDPOINTS = {
  modules: "/analytics/hub",
  report: (module: string, page: string) =>
    `/analytics/hub/${encodeURIComponent(module)}/${encodeURIComponent(page)}`,
} as const;

export interface AnalyticsDateRange {
  from?: string;
  to?: string;
}

export interface AnalyticsHubApi {
  getModules(): Promise<AnalyticsModuleInfo[]>;
  getReport(module: string, page: string, range?: AnalyticsDateRange): Promise<AnalyticsReport>;
}

/** Client for the shared read-only Analytics Hub backend (`/api/analytics/hub`). */
export function createAnalyticsHubApi(client: ApiClient): AnalyticsHubApi {
  return {
    getModules: () => client.get<AnalyticsModuleInfo[]>(ANALYTICS_HUB_ENDPOINTS.modules),
    getReport: (module, page, range) =>
      client.get<AnalyticsReport>(ANALYTICS_HUB_ENDPOINTS.report(module, page), {
        params: range ? { from: range.from, to: range.to } : undefined,
      }),
  };
}
