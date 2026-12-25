import type {
  CreateCrmLeadRequest,
  CrmActivity,
  CrmAnalytics,
  CrmBroker,
  CrmBrokerCommission,
  CrmBrokerPortalSummary,
  CrmCallOutcome,
  CrmCostSheet,
  CrmDocument,
  CrmDripSequence,
  CrmEmailCampaign,
  CrmEmailTemplate,
  CrmImportResult,
  CrmInboundConfig,
  CrmInboundLeadRequest,
  CrmLead,
  CrmLeadPage,
  CrmLeaderboardEntry,
  CrmPipeline,
  CrmPrelaunchRegistration,
  CrmReportQuery,
  CrmReportQueryResult,
  CrmSalesTarget,
  CrmSiteVisit,
  CrmStage,
  CrmTag,
  CrmUnit,
  CrmWorkflowRule,
} from "@manacommunityapp/types";
import type { ApiClient } from "./http";

const CRM = "/v1/cpos/crm";

export interface CposCrmApi {
  getMe(): Promise<{ role: string; agentName: string }>;
  getAgents(): Promise<string[]>;
  getLeads(params?: { stage?: CrmStage | string; projectName?: string; pipelineId?: number; page?: number; size?: number }): Promise<CrmLeadPage>;
  getLead(id: number): Promise<CrmLead>;
  createLead(payload: CreateCrmLeadRequest): Promise<CrmLead>;
  updateStage(id: number, stage: CrmStage | string, reason?: string): Promise<CrmLead>;
  assignLead(id: number, agentName: string): Promise<CrmLead>;
  deleteLead(id: number): Promise<void>;
  checkDuplicate(params: { phone?: string; email?: string }): Promise<{ duplicate: boolean }>;
  importLeadsCsv(file: File): Promise<CrmImportResult>;
  exportLeadsCsv(stage?: string): Promise<string>;
  getStaleLeads(staleDays?: number): Promise<CrmLead[]>;
  getDueFollowUps(page?: number, size?: number): Promise<CrmLeadPage>;
  setFollowUp(id: number, followUpAt: string, note?: string): Promise<CrmLead>;
  addActivity(id: number, type: string, note: string): Promise<CrmActivity>;
  logCall(id: number, payload: { outcome: CrmCallOutcome; durationMin?: number; notes?: string; followUpAt?: string }): Promise<CrmActivity>;
  sendLeadSms(id: number, message: string): Promise<void>;
  sendLeadEmail(id: number, payload: { to?: string; subject: string; body: string }): Promise<CrmActivity>;

  getDocuments(leadId: number): Promise<CrmDocument[]>;
  uploadDocument(leadId: number, file: File): Promise<CrmDocument>;
  deleteDocument(leadId: number, docId: number): Promise<void>;

  getTags(): Promise<CrmTag[]>;
  createTag(name: string, color?: string): Promise<CrmTag>;
  deleteTag(tagId: number): Promise<void>;
  addTagToLead(leadId: number, tagId: number): Promise<CrmLead>;
  removeTagFromLead(leadId: number, tagId: number): Promise<CrmLead>;

  getAnalytics(): Promise<CrmAnalytics>;
  getLeaderboard(month?: number, year?: number): Promise<CrmLeaderboardEntry[]>;
  getSalesTargets(month?: number, year?: number): Promise<CrmSalesTarget[]>;
  upsertSalesTarget(payload: {
    agentName: string;
    month: number;
    year: number;
    targetLeadsClosed: number;
    targetRevenueLakhs: number;
  }): Promise<CrmSalesTarget>;

  getLeadsAwaitingApproval(): Promise<CrmLead[]>;
  requestApproval(leadId: number, reason: string): Promise<CrmLead>;
  approveOrRejectLead(leadId: number, approve: boolean, comment?: string): Promise<CrmLead>;

  getEmailTemplates(): Promise<CrmEmailTemplate[]>;
  createEmailTemplate(payload: { name: string; subject: string; body: string }): Promise<CrmEmailTemplate>;
  updateEmailTemplate(id: number, payload: { name: string; subject: string; body: string }): Promise<CrmEmailTemplate>;
  deleteEmailTemplate(id: number): Promise<void>;

  getEmailCampaigns(): Promise<CrmEmailCampaign[]>;
  sendBulkEmailCampaign(payload: {
    subject: string;
    bodyHtml: string;
    filterStage?: string;
    filterSource?: string;
  }): Promise<CrmEmailCampaign>;

  getDripSequences(): Promise<CrmDripSequence[]>;
  createDripSequence(payload: CrmDripSequence): Promise<CrmDripSequence>;
  deleteDripSequence(seqId: number): Promise<void>;

  getBrokers(): Promise<CrmBroker[]>;
  createBroker(payload: Omit<CrmBroker, "id" | "totalLeads" | "closedLeads" | "totalCommissionLakhs">): Promise<CrmBroker>;
  getCommissions(): Promise<CrmBrokerCommission[]>;
  linkBrokerToLead(brokerId: number, leadId: number): Promise<CrmBrokerCommission>;
  approveCommission(commissionId: number): Promise<CrmBrokerCommission>;
  rejectCommission(commissionId: number, reason: string): Promise<CrmBrokerCommission>;
  payoutCommission(commissionId: number, payload?: { paymentReference?: string; paymentMethod?: string; notes?: string }): Promise<CrmBrokerCommission>;

  getIntegrationConfig(): Promise<CrmInboundConfig>;
  updateAgentPool(agents: string[]): Promise<CrmInboundConfig>;
  updateAutoWhatsapp(enabled: boolean, template?: string): Promise<CrmInboundConfig>;
  submitInboundLead(apiKey: string, payload: CrmInboundLeadRequest): Promise<CrmLead>;
  parsePortalEmail(rawEmailText: string, portalHint?: string): Promise<CrmLead>;

  getPipelines(): Promise<CrmPipeline[]>;
  createPipeline(payload: Omit<CrmPipeline, "id">): Promise<CrmPipeline>;
  deletePipeline(id: number): Promise<void>;

  getUnits(projectName?: string): Promise<CrmUnit[]>;
  createUnit(payload: Omit<CrmUnit, "id" | "status" | "heldByLeadId" | "holdExpiresAt">): Promise<CrmUnit>;
  linkUnitToLead(leadId: number, unitId: number): Promise<CrmLead>;
  releaseUnit(unitId: number): Promise<CrmUnit>;

  getSiteVisits(agentName?: string): Promise<CrmSiteVisit[]>;
  scheduleSiteVisit(leadId: number, payload: Omit<CrmSiteVisit, "id" | "leadId" | "leadName" | "status">): Promise<CrmSiteVisit>;
  updateSiteVisitStatus(visitId: number, status: string, feedback?: string): Promise<CrmSiteVisit>;

  generateCostSheet(leadId: number, payload?: { basePriceLakhs?: number; floorRiseLakhs?: number; amenitiesAndParkingLakhs?: number; gstPct?: number; stampDutyPct?: number; registrationLakhs?: number }): Promise<CrmCostSheet>;

  getPrelaunchRegistrations(projectName?: string): Promise<CrmPrelaunchRegistration[]>;
  registerPrelaunch(payload: Omit<CrmPrelaunchRegistration, "id" | "status" | "convertedLeadId" | "createdAt">): Promise<CrmPrelaunchRegistration>;
  convertPrelaunchToLead(regId: number): Promise<CrmLead>;

  getWorkflowRules(): Promise<CrmWorkflowRule[]>;
  createWorkflowRule(payload: Omit<CrmWorkflowRule, "id" | "executionCount">): Promise<CrmWorkflowRule>;
  toggleWorkflowRule(ruleId: number, active: boolean): Promise<CrmWorkflowRule>;
  deleteWorkflowRule(ruleId: number): Promise<void>;

  runCustomReport(query: CrmReportQuery): Promise<CrmReportQueryResult>;

  getBrokerPortalSummary(brokerId?: number): Promise<CrmBrokerPortalSummary>;
  submitBrokerPortalLead(brokerId: number, payload: CreateCrmLeadRequest): Promise<CrmBrokerCommission>;
}

export function createCposCrmApi(client: ApiClient): CposCrmApi {
  return {
    getMe: () => client.get<{ role: string; agentName: string }>(`${CRM}/me`),
    getAgents: () => client.get<string[]>(`${CRM}/agents`),
    getLeads: (params) => client.get<CrmLeadPage>(`${CRM}/leads`, { params }),
    getLead: (id) => client.get<CrmLead>(`${CRM}/leads/${id}`),
    createLead: (payload) => client.post<CrmLead>(`${CRM}/leads`, payload),
    updateStage: (id, stage, reason) => client.put<CrmLead>(`${CRM}/leads/${id}/stage`, { stage, reason }),
    assignLead: (id, agentName) => client.put<CrmLead>(`${CRM}/leads/${id}/assign`, { agentName }),
    deleteLead: (id) => client.delete<void>(`${CRM}/leads/${id}`),
    checkDuplicate: (params) => client.get<{ duplicate: boolean }>(`${CRM}/leads/check-duplicate`, { params }),
    importLeadsCsv: (file) => {
      const formData = new FormData();
      formData.append("file", file);
      return client.postForm<CrmImportResult>(`${CRM}/leads/import`, formData);
    },
    exportLeadsCsv: (stage) =>
      client.get<string>(`${CRM}/export/leads.csv`, { params: stage ? { stage } : undefined, raw: true }),
    getStaleLeads: (staleDays = 7) => client.get<CrmLead[]>(`${CRM}/leads/stale`, { params: { staleDays } }),
    getDueFollowUps: (page = 0, size = 20) => client.get<CrmLeadPage>(`${CRM}/leads/due-followups`, { params: { page, size } }),
    setFollowUp: (id, followUpAt, note) => client.put<CrmLead>(`${CRM}/leads/${id}/followup`, { followUpAt, note }),
    addActivity: (id, type, note) => client.post<CrmActivity>(`${CRM}/leads/${id}/activities`, { type, note }),
    logCall: (id, payload) => client.post<CrmActivity>(`${CRM}/leads/${id}/calls`, payload),
    sendLeadSms: (id, message) => client.post<void>(`${CRM}/leads/${id}/sms`, { message }),
    sendLeadEmail: (id, payload) => client.post<CrmActivity>(`${CRM}/leads/${id}/send-email`, payload),

    getDocuments: (leadId) => client.get<CrmDocument[]>(`${CRM}/leads/${leadId}/documents`),
    uploadDocument: (leadId, file) => {
      const formData = new FormData();
      formData.append("file", file);
      return client.postForm<CrmDocument>(`${CRM}/leads/${leadId}/documents`, formData);
    },
    deleteDocument: (leadId, docId) => client.delete<void>(`${CRM}/leads/${leadId}/documents/${docId}`),

    getTags: () => client.get<CrmTag[]>(`${CRM}/tags`),
    createTag: (name, color) => client.post<CrmTag>(`${CRM}/tags`, { name, color }),
    deleteTag: (tagId) => client.delete<void>(`${CRM}/tags/${tagId}`),
    addTagToLead: (leadId, tagId) => client.post<CrmLead>(`${CRM}/leads/${leadId}/tags/${tagId}`),
    removeTagFromLead: (leadId, tagId) => client.delete<CrmLead>(`${CRM}/leads/${leadId}/tags/${tagId}`),

    getAnalytics: () => client.get<CrmAnalytics>(`${CRM}/analytics`),
    getLeaderboard: (month, year) => client.get<CrmLeaderboardEntry[]>(`${CRM}/leaderboard`, { params: { month, year } }),
    getSalesTargets: (month, year) => client.get<CrmSalesTarget[]>(`${CRM}/targets`, { params: { month, year } }),
    upsertSalesTarget: (payload) => client.put<CrmSalesTarget>(`${CRM}/targets`, payload),

    getLeadsAwaitingApproval: () => client.get<CrmLead[]>(`${CRM}/leads/pending-approval`),
    requestApproval: (leadId, reason) => client.post<CrmLead>(`${CRM}/leads/${leadId}/request-approval`, { reason }),
    approveOrRejectLead: (leadId, approve, comment) => client.post<CrmLead>(`${CRM}/leads/${leadId}/approve`, { approve, comment }),

    getEmailTemplates: () => client.get<CrmEmailTemplate[]>(`${CRM}/email-templates`),
    createEmailTemplate: (payload) => client.post<CrmEmailTemplate>(`${CRM}/email-templates`, payload),
    updateEmailTemplate: (id, payload) => client.put<CrmEmailTemplate>(`${CRM}/email-templates/${id}`, payload),
    deleteEmailTemplate: (id) => client.delete<void>(`${CRM}/email-templates/${id}`),

    getEmailCampaigns: () => client.get<CrmEmailCampaign[]>(`${CRM}/email-campaigns`),
    sendBulkEmailCampaign: (payload) => client.post<CrmEmailCampaign>(`${CRM}/email-campaigns`, payload),

    getDripSequences: () => client.get<CrmDripSequence[]>(`${CRM}/drip-sequences`),
    createDripSequence: (payload) => client.post<CrmDripSequence>(`${CRM}/drip-sequences`, payload),
    deleteDripSequence: (seqId) => client.delete<void>(`${CRM}/drip-sequences/${seqId}`),

    getBrokers: () => client.get<CrmBroker[]>(`${CRM}/brokers`),
    createBroker: (payload) => client.post<CrmBroker>(`${CRM}/brokers`, payload),
    getCommissions: () => client.get<CrmBrokerCommission[]>(`${CRM}/commissions`),
    linkBrokerToLead: (brokerId, leadId) => client.post<CrmBrokerCommission>(`${CRM}/brokers/${brokerId}/link/${leadId}`),
    approveCommission: (commissionId) => client.put<CrmBrokerCommission>(`${CRM}/commissions/${commissionId}/approve`),
    rejectCommission: (commissionId, reason) => client.post<CrmBrokerCommission>(`${CRM}/commissions/${commissionId}/reject`, { reason }),
    payoutCommission: (commissionId, payload) => client.post<CrmBrokerCommission>(`${CRM}/commissions/${commissionId}/payout`, payload ?? {}),

    getIntegrationConfig: () => client.get<CrmInboundConfig>(`${CRM}/integrations`),
    updateAgentPool: (agents) => client.put<CrmInboundConfig>(`${CRM}/integrations/agents`, { agents }),
    updateAutoWhatsapp: (enabled, template) => client.put<CrmInboundConfig>(`${CRM}/integrations/whatsapp`, { enabled, template }),
    submitInboundLead: (apiKey, payload) =>
      client.post<CrmLead>(`${CRM}/leads/inbound`, payload, { headers: { "X-Portal-Key": apiKey } }),
    parsePortalEmail: (rawEmailText, portalHint) =>
      client.post<CrmLead>(`${CRM}/leads/inbound/parse-email`, { rawEmailText, portalHint }),

    getPipelines: () => client.get<CrmPipeline[]>(`${CRM}/pipelines`),
    createPipeline: (payload) => client.post<CrmPipeline>(`${CRM}/pipelines`, payload),
    deletePipeline: (id) => client.delete<void>(`${CRM}/pipelines/${id}`),

    getUnits: (projectName) => client.get<CrmUnit[]>(`${CRM}/units`, { params: projectName ? { projectName } : undefined }),
    createUnit: (payload) => client.post<CrmUnit>(`${CRM}/units`, payload),
    linkUnitToLead: (leadId, unitId) => client.post<CrmLead>(`${CRM}/leads/${leadId}/link-unit/${unitId}`),
    releaseUnit: (unitId) => client.post<CrmUnit>(`${CRM}/units/${unitId}/release`),

    getSiteVisits: (agentName) => client.get<CrmSiteVisit[]>(`${CRM}/site-visits`, { params: agentName ? { agentName } : undefined }),
    scheduleSiteVisit: (leadId, payload) => client.post<CrmSiteVisit>(`${CRM}/leads/${leadId}/site-visits`, payload),
    updateSiteVisitStatus: (visitId, status, feedback) =>
      client.put<CrmSiteVisit>(`${CRM}/site-visits/${visitId}/status`, { status, feedback }),

    generateCostSheet: (leadId, payload) => client.post<CrmCostSheet>(`${CRM}/leads/${leadId}/cost-sheet`, payload ?? {}),

    getPrelaunchRegistrations: (projectName) =>
      client.get<CrmPrelaunchRegistration[]>(`${CRM}/prelaunch`, { params: projectName ? { projectName } : undefined }),
    registerPrelaunch: (payload) => client.post<CrmPrelaunchRegistration>(`${CRM}/prelaunch`, payload),
    convertPrelaunchToLead: (regId) => client.post<CrmLead>(`${CRM}/prelaunch/${regId}/convert`),

    getWorkflowRules: () => client.get<CrmWorkflowRule[]>(`${CRM}/workflows`),
    createWorkflowRule: (payload) => client.post<CrmWorkflowRule>(`${CRM}/workflows`, payload),
    toggleWorkflowRule: (ruleId, active) => client.put<CrmWorkflowRule>(`${CRM}/workflows/${ruleId}/toggle`, { active }),
    deleteWorkflowRule: (ruleId) => client.delete<void>(`${CRM}/workflows/${ruleId}`),

    runCustomReport: (query) => client.post<CrmReportQueryResult>(`${CRM}/reports/query`, query),

    getBrokerPortalSummary: (brokerId) =>
      client.get<CrmBrokerPortalSummary>(`${CRM}/broker-portal/summary`, { params: brokerId ? { brokerId } : undefined }),
    submitBrokerPortalLead: (brokerId, payload) =>
      client.post<CrmBrokerCommission>(`${CRM}/broker-portal/${brokerId}/submit-lead`, payload),
  };
}
