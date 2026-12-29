import type {
  HrAttendanceRecord,
  HrDashboardData,
  HrEmployeeShift,
  HrEmployeeSummary,
  HrLeaveBalance,
  HrLeaveRequest,
  HrLeaveType,
  HrOrganizationSummary,
  HrPageResponse,
  MwDutyHandover,
  MwEngagementContract,
  MwForecastConfig,
  MwForecastProjection,
  MwForecastSnapshot,
  MwForecastSummary,
  MwFreshAssignment,
  MwIntegrationConfig,
  MwJobApplication,
  MwJobListing,
  MwOperationalAssignment,
  MwPassportCertification,
  MwPassportSkill,
  MwPassportWorkHistory,
  MwPoolApplication,
  MwPoolListing,
  MwSkillPassport,
} from "@manacommunityapp/types";
import type { ApiClient, RequestOptions } from "./http";

const HR_BASE = "/v1/hr";
const MW_BASE = "/v1/mw";

export function createWorkforceApi(client: ApiClient) {
  // Home-service and sports jobs are ordinary operational assignments, told apart by their source module.
  const getAssignmentsFor = async (orgId: number, module: "HOME" | "SPORT", options?: RequestOptions) =>
    (await client.get<MwOperationalAssignment[]>(`${MW_BASE}/operational/orgs/${orgId}/assignments`, options)).filter(
      (assignment) => assignment.sourceModule?.toUpperCase().includes(module),
    );

  return {
    // ── Core HRM ────────────────────────────────────────────────────────
    getMyOrganizations: (options?: RequestOptions) =>
      client.get<HrOrganizationSummary[]>(`${HR_BASE}/organizations`, options),

    getDashboard: (orgId: number, options?: RequestOptions) =>
      client.get<HrDashboardData>(`${HR_BASE}/dashboard/organizations/${orgId}`, options),

    getEmployees: (orgId: number, params?: { page?: number; size?: number; search?: string }, options?: RequestOptions) =>
      client.get<HrPageResponse<HrEmployeeSummary>>(`${HR_BASE}/organizations/${orgId}/employees`, {
        ...options,
        params: { page: params?.page ?? 0, size: params?.size ?? 20, search: params?.search },
      }),

    checkIn: (orgId: number, body: { source?: string; latitude?: number; longitude?: number }, options?: RequestOptions) =>
      client.post<HrAttendanceRecord>(`${HR_BASE}/attendance/check-in`, body, { ...options, params: { orgId } }),

    checkOut: (orgId: number, body: { source?: string; latitude?: number; longitude?: number }, options?: RequestOptions) =>
      client.post<HrAttendanceRecord>(`${HR_BASE}/attendance/check-out`, body, { ...options, params: { orgId } }),

    getMyAttendance: (orgId: number, from: string, to: string, options?: RequestOptions) =>
      client.get<HrAttendanceRecord[]>(`${HR_BASE}/attendance/my`, { ...options, params: { orgId, from, to } }),

    getLeaveTypes: (orgId: number, options?: RequestOptions) =>
      client.get<HrLeaveType[]>(`${HR_BASE}/leaves/organizations/${orgId}/leave-types`, options),

    getLeaveBalance: (orgId: number, options?: RequestOptions) =>
      client.get<HrLeaveBalance[]>(`${HR_BASE}/leaves/balance`, { ...options, params: { orgId } }),

    getMyLeaveRequests: (orgId: number, page = 0, size = 20, options?: RequestOptions) =>
      client.get<HrPageResponse<HrLeaveRequest>>(`${HR_BASE}/leaves/my-requests`, {
        ...options,
        params: { orgId, page, size },
      }),

    getPendingLeaveRequests: (orgId: number, page = 0, size = 20, options?: RequestOptions) =>
      client.get<HrPageResponse<HrLeaveRequest>>(`${HR_BASE}/leaves/organizations/${orgId}/requests`, {
        ...options,
        params: { status: "PENDING", page, size },
      }),

    applyLeave: (
      orgId: number,
      body: { leaveTypeId: number; fromDate: string; toDate: string; reason?: string },
      options?: RequestOptions,
    ) => client.post<HrLeaveRequest>(`${HR_BASE}/leaves/apply`, body, { ...options, params: { orgId } }),

    approveLeave: (id: number, orgId: number, approverRemarks?: string, options?: RequestOptions) =>
      client.post<HrLeaveRequest>(`${HR_BASE}/leaves/${id}/approve`, { approverRemarks }, { ...options, params: { orgId } }),

    rejectLeave: (id: number, orgId: number, approverRemarks?: string, options?: RequestOptions) =>
      client.post<HrLeaveRequest>(`${HR_BASE}/leaves/${id}/reject`, { approverRemarks }, { ...options, params: { orgId } }),

    getMyShifts: (from: string, to: string, options?: RequestOptions) =>
      client.get<HrEmployeeShift[]>(`${HR_BASE}/shifts/my-schedule`, { ...options, params: { from, to } }),

    // ── Mana Workforce 360: Skill Passport ──────────────────────────────
    getMyPassport: (options?: RequestOptions) =>
      client.get<MwSkillPassport>(`${MW_BASE}/passport/me`, options),

    updatePassport: (
      body: Partial<Pick<MwSkillPassport, "bio" | "location" | "preferredRoles" | "availability" | "isPublic">>,
      options?: RequestOptions,
    ) => client.put<MwSkillPassport>(`${MW_BASE}/passport/me`, body, options),

    addSkill: (
      body: { skillName: string; category?: string; proficiency?: string; yearsExp?: number },
      options?: RequestOptions,
    ) => client.post<MwPassportSkill>(`${MW_BASE}/passport/skills`, body, options),

    removeSkill: (skillId: number, options?: RequestOptions) =>
      client.delete<void>(`${MW_BASE}/passport/skills/${skillId}`, options),

    addCertification: (
      body: { name: string; issuingBody?: string; issueDate?: string; expiryDate?: string; credentialUrl?: string },
      options?: RequestOptions,
    ) => client.post<MwPassportCertification>(`${MW_BASE}/passport/certifications`, body, options),

    removeCertification: (certId: number, options?: RequestOptions) =>
      client.delete<void>(`${MW_BASE}/passport/certifications/${certId}`, options),

    addWorkHistory: (
      body: { employerName: string; role?: string; startDate?: string; endDate?: string; isCurrent?: boolean },
      options?: RequestOptions,
    ) => client.post<MwPassportWorkHistory>(`${MW_BASE}/passport/work-history`, body, options),

    removeWorkHistory: (workHistoryId: number, options?: RequestOptions) =>
      client.delete<void>(`${MW_BASE}/passport/work-history/${workHistoryId}`, options),

    // ── Mana Workforce 360: Workforce Pool ──────────────────────────────
    getPoolListings: (orgId: number, options?: RequestOptions) =>
      client.get<MwPoolListing[]>(`${MW_BASE}/pool/orgs/${orgId}/listings`, options),

    createPoolListing: (orgId: number, body: Partial<MwPoolListing>, options?: RequestOptions) =>
      client.post<MwPoolListing>(`${MW_BASE}/pool/orgs/${orgId}/listings`, body, options),

    closePoolListing: (orgId: number, listingId: number, options?: RequestOptions) =>
      client.patch<MwPoolListing>(`${MW_BASE}/pool/orgs/${orgId}/listings/${listingId}/close`, undefined, options),

    getPoolListingApplications: (orgId: number, listingId: number, options?: RequestOptions) =>
      client.get<MwPoolApplication[]>(`${MW_BASE}/pool/orgs/${orgId}/listings/${listingId}/applications`, options),

    respondToPoolApplication: (
      orgId: number,
      applicationId: number,
      decision: "ACCEPTED" | "REJECTED",
      employerNote?: string,
      options?: RequestOptions,
    ) =>
      client.post<MwPoolApplication>(
        `${MW_BASE}/pool/orgs/${orgId}/applications/${applicationId}/respond`,
        { decision, employerNote },
        options,
      ),

    browseOpenPoolListings: (myOrgId?: number, options?: RequestOptions) =>
      client.get<MwPoolListing[]>(`${MW_BASE}/pool/browse`, { ...options, params: { myOrgId } }),

    applyToPoolListing: (listingId: number, workerNote?: string, passportId?: number, options?: RequestOptions) =>
      client.post<MwPoolApplication>(`${MW_BASE}/pool/listings/${listingId}/apply`, { workerNote, passportId }, options),

    withdrawPoolApplication: (listingId: number, options?: RequestOptions) =>
      client.delete<void>(`${MW_BASE}/pool/listings/${listingId}/apply`, options),

    getMyPoolApplications: (options?: RequestOptions) =>
      client.get<MwPoolApplication[]>(`${MW_BASE}/pool/my-applications`, options),

    getPoolContractByApplication: (applicationId: number, options?: RequestOptions) =>
      client.get<MwEngagementContract>(`${MW_BASE}/pool/applications/${applicationId}/contract`, options),

    consentToPoolContract: (contractId: number, idempotencyKey?: string, options?: RequestOptions) =>
      client.post<MwEngagementContract>(`${MW_BASE}/pool/contracts/${contractId}/consent`, {}, {
        ...options,
        idempotencyKey: idempotencyKey ?? options?.idempotencyKey,
      }),

    // ── Mana Workforce 360: Mana Jobs ───────────────────────────────────
    getCommunityJobs: (search?: string, options?: RequestOptions) =>
      client.get<MwJobListing[]>(`${MW_BASE}/jobs`, { ...options, params: { search } }),

    getOrgJobListings: (orgId: number, options?: RequestOptions) =>
      client.get<MwJobListing[]>(`${MW_BASE}/jobs/orgs/${orgId}/listings`, options),

    createJobListing: (orgId: number, body: Partial<MwJobListing>, options?: RequestOptions) =>
      client.post<MwJobListing>(`${MW_BASE}/jobs/orgs/${orgId}/listings`, body, options),

    pauseJobListing: (orgId: number, jobId: number, options?: RequestOptions) =>
      client.patch<MwJobListing>(`${MW_BASE}/jobs/orgs/${orgId}/listings/${jobId}/pause`, undefined, options),

    closeJobListing: (orgId: number, jobId: number, options?: RequestOptions) =>
      client.patch<MwJobListing>(`${MW_BASE}/jobs/orgs/${orgId}/listings/${jobId}/close`, undefined, options),

    getJobApplications: (orgId: number, jobId: number, options?: RequestOptions) =>
      client.get<MwJobApplication[]>(`${MW_BASE}/jobs/orgs/${orgId}/listings/${jobId}/applications`, options),

    respondToJobApplication: (
      orgId: number,
      jobId: number,
      appId: number,
      status: "SHORTLISTED" | "REJECTED" | "OFFERED",
      employerNote?: string,
      options?: RequestOptions,
    ) =>
      client.post<MwJobApplication>(
        `${MW_BASE}/jobs/orgs/${orgId}/listings/${jobId}/applications/${appId}/respond`,
        { status, employerNote },
        options,
      ),

    applyToJob: (jobId: number, coverNote?: string, passportId?: number, options?: RequestOptions) =>
      client.post<MwJobApplication>(`${MW_BASE}/jobs/listings/${jobId}/apply`, { coverNote, passportId }, options),

    getMyJobApplications: (options?: RequestOptions) =>
      client.get<MwJobApplication[]>(`${MW_BASE}/jobs/my-applications`, options),

    // ── Mana Workforce 360: Duty Handover & Operational Assignments ─────
    getHandovers: (orgId: number, date?: string, options?: RequestOptions) =>
      client.get<MwDutyHandover[]>(`${MW_BASE}/handover/orgs/${orgId}/handovers`, { ...options, params: { date } }),

    createHandover: (
      orgId: number,
      body: Partial<MwDutyHandover> & { handoverFromEmployeeId?: number; handoverToEmployeeId?: number },
      options?: RequestOptions,
    ) => client.post<MwDutyHandover>(`${MW_BASE}/handover/orgs/${orgId}/handovers`, body, options),

    acknowledgeHandover: (orgId: number, handoverId: number, options?: RequestOptions) =>
      client.put<MwDutyHandover>(`${MW_BASE}/handover/orgs/${orgId}/handovers/${handoverId}/acknowledge`, undefined, options),

    getOperationalAssignments: (orgId: number, module?: string, status?: string, options?: RequestOptions) =>
      client.get<MwOperationalAssignment[]>(`${MW_BASE}/operational/orgs/${orgId}/assignments`, {
        ...options,
        params: { module, status },
      }),

    startOperationalAssignment: (orgId: number, assignmentId: number, options?: RequestOptions) =>
      client.put<MwOperationalAssignment>(`${MW_BASE}/operational/orgs/${orgId}/assignments/${assignmentId}/start`, undefined, options),

    completeOperationalAssignment: (
      orgId: number,
      assignmentId: number,
      performanceScore?: number,
      notes?: string,
      options?: RequestOptions,
    ) =>
      client.put<MwOperationalAssignment>(
        `${MW_BASE}/operational/orgs/${orgId}/assignments/${assignmentId}/complete`,
        { performanceScore, notes },
        options,
      ),

    // ── Mana Workforce 360: Integrations & Mana Fresh ───────────────────
    getIntegrationConfig: (orgId: number, options?: RequestOptions) =>
      client.get<MwIntegrationConfig>(`${MW_BASE}/integrations/${orgId}/config`, options),

    updateIntegrationConfig: (orgId: number, body: Partial<MwIntegrationConfig>, options?: RequestOptions) =>
      client.put<MwIntegrationConfig>(`${MW_BASE}/integrations/${orgId}/config`, body, options),

    getFreshDeliveries: (orgId: number, options?: RequestOptions) =>
      client.get<MwFreshAssignment[]>(`${MW_BASE}/integrations/fresh/${orgId}/deliveries`, options),

    completeFreshDelivery: (
      orgId: number,
      id: number,
      actualKm: number,
      onTime: boolean,
      performanceScore?: number,
      options?: RequestOptions,
    ) =>
      client.put<MwFreshAssignment>(
        `${MW_BASE}/integrations/fresh/${orgId}/deliveries/${id}/complete`,
        { actualKm, onTime, performanceScore },
        options,
      ),

    getHomesAssignments: (orgId: number, options?: RequestOptions) => getAssignmentsFor(orgId, "HOME", options),

    completeHomesAssignment: (
      orgId: number,
      id: number,
      performanceScore?: number,
      notes?: string,
      options?: RequestOptions,
    ) =>
      client.put<MwOperationalAssignment>(
        `${MW_BASE}/operational/orgs/${orgId}/assignments/${id}/complete`,
        { performanceScore, notes },
        options,
      ),

    getSportsAssignments: (orgId: number, options?: RequestOptions) => getAssignmentsFor(orgId, "SPORT", options),

    completeSportsAssignment: (
      orgId: number,
      id: number,
      performanceScore?: number,
      notes?: string,
      options?: RequestOptions,
    ) =>
      client.put<MwOperationalAssignment>(
        `${MW_BASE}/operational/orgs/${orgId}/assignments/${id}/complete`,
        { performanceScore, notes },
        options,
      ),

    // ── Mana Workforce 360: Forecasting ─────────────────────────────────
    getForecastSummary: (orgId: number, options?: RequestOptions) =>
      client.get<MwForecastSummary>(`${MW_BASE}/forecasting/${orgId}/summary`, options),

    updateForecastConfig: (orgId: number, body: Partial<MwForecastConfig>, options?: RequestOptions) =>
      client.put<MwForecastConfig>(`${MW_BASE}/forecasting/${orgId}/config`, body, options),

    addForecastSnapshot: (orgId: number, body: Partial<MwForecastSnapshot>, options?: RequestOptions) =>
      client.post<MwForecastSnapshot>(`${MW_BASE}/forecasting/${orgId}/snapshots`, body, options),

    generateForecastProjections: (orgId: number, options?: RequestOptions) =>
      client.post<MwForecastProjection[]>(`${MW_BASE}/forecasting/${orgId}/projections/generate`, undefined, options),

    getOrgSnapshot: async (moduleFilter?: string, preferredOrgId?: number, options?: RequestOptions) => {
      const organizations = await client.get<HrOrganizationSummary[]>(`${HR_BASE}/organizations`, options);
      // The list holds every organisation of the community; staff records are open only to its own people.
      const own = organizations.filter((o) => o.myRole);
      const org = own.find((o) => o.id === preferredOrgId) ?? own[0] ?? null;
      if (!org) {
        return { org: null, dashboard: null, employees: [] as HrEmployeeSummary[], assignments: [] as MwOperationalAssignment[] };
      }
      // A refused or failed request rejects, so a page never shows it as zero staff.
      const [dashboard, empPage, assignments] = await Promise.all([
        client.get<HrDashboardData>(`${HR_BASE}/dashboard/organizations/${org.id}`, options),
        client.get<HrPageResponse<HrEmployeeSummary>>(`${HR_BASE}/organizations/${org.id}/employees`, { ...options, params: { page: 0, size: 25 } }),
        client.get<MwOperationalAssignment[]>(`${MW_BASE}/operational/orgs/${org.id}/assignments`, { ...options, params: { module: moduleFilter } }),
      ]);
      return { org, dashboard, employees: empPage.content, assignments };
    },
  };
}

export type WorkforceApi = ReturnType<typeof createWorkforceApi>;
