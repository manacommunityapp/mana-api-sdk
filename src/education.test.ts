import { describe, expect, it, vi } from "vitest";
import { createApiClient } from "./http";
import { createEducationApi } from "./education";

function mockClient(payload: unknown = []) {
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
  const client = createApiClient({ baseUrl: "/api", portal: "education", fetchImpl: fetchImpl as typeof fetch });
  return { api: createEducationApi(client), fetchImpl };
}

describe("createEducationApi", () => {
  it("routes institution, admissions, exams, RBAC, modules, and branding endpoints", async () => {
    const { api, fetchImpl } = mockClient({ ok: true });
    await api.getAdmissionsPipeline(12);
    await api.autoAssignSeating(12, 44);
    await api.getAccessCatalogue(12);
    await api.updateModuleOverrides(12, { SURVEYS: true });
    await api.saveBranding(12, { customDomain: "school.mana.edu" });
    await api.createSurvey(12, { title: "Term Survey", audience: "PARENTS" });
    await api.restoreRecoveryItem(12, 9);

    const urls = fetchImpl.mock.calls.map((c) => String(c[0]));
    expect(urls).toEqual([
      "/api/education/institutions/12/admissions/pipeline",
      "/api/education/institutions/12/examinations/44/seating/auto-assign",
      "/api/education/institutions/12/access/catalogue",
      "/api/education/institutions/12/modules/overrides",
      "/api/education/institutions/12/branding",
      "/api/education/institutions/12/surveys",
      "/api/education/institutions/12/recovery-bin/9/restore",
    ]);
  });

  it("routes Education Super Admin and Parent/Student self-service endpoints", async () => {
    const { api, fetchImpl } = mockClient([]);
    await api.superAdminOverview();
    await api.superAdminGroups();
    await api.superAdminTogglePlatformModule("HOLISTIC_PROGRESS", { platformEnabled: true });
    await api.getParentDashboard();
    await api.getParentChildren();
    await api.getStudentDashboard();

    const urls = fetchImpl.mock.calls.map((c) => String(c[0]));
    expect(urls).toEqual([
      "/api/education/super-admin/overview",
      "/api/education/super-admin/groups",
      "/api/education/super-admin/modules/HOLISTIC_PROGRESS",
      "/api/education/parents/me/dashboard",
      "/api/education/parents/me/children",
      "/api/education/students/me/dashboard",
    ]);
  });
});
