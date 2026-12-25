import type { ApiClient } from './http';
import type {
  BiomarkerCatalogItem,
  BiomarkerObservation,
  BiomarkerTrend,
  CompareReportsResponse,
  ConsentGrant,
  ExtractedMeasurement,
  HealthAccessLogEntry,
  HealthAiMessage,
  HealthAiSession,
  HealthCareJourneyItem,
  HealthExportBundle,
  HealthFamilyMemberItem,
  HealthMedicalRecordItem,
  HealthOverview,
  MedicationSupplement,
  ReportExtraction,
  SharedPatientRecords,
} from '@manacommunityapp/types';

export interface HealthIntelligenceApi {
  getOverview(patientId?: string): Promise<HealthOverview>;
  listFamilyPatients(): Promise<HealthFamilyMemberItem[]>;
  addFamilyPatient(payload: {
    fullName: string;
    relationship: 'SPOUSE' | 'CHILD' | 'PARENT' | 'DEPENDENT';
    dateOfBirth?: string;
    gender?: string;
    bloodGroup?: string;
  }): Promise<HealthFamilyMemberItem>;
  listCareJourneys(): Promise<HealthCareJourneyItem[]>;
  listRecords(patientId: string): Promise<HealthMedicalRecordItem[]>;
  addRecord(payload: {
    patientId: string;
    recordType: HealthMedicalRecordItem['recordType'];
    title: string;
    recordDate?: string;
    clinicalNotes?: string;
    documentFileUrl?: string;
  }): Promise<HealthMedicalRecordItem>;
  getBiomarkerCatalog(category?: string): Promise<BiomarkerCatalogItem[]>;
  extractReportText(payload: {
    patientId: string;
    labName?: string;
    reportDate?: string;
    sourceFilename?: string;
    rawText: string;
  }): Promise<ReportExtraction>;
  uploadAndExtractReport(payload: {
    patientId: string;
    file: File;
    labName?: string;
    reportDate?: string;
  }): Promise<ReportExtraction>;
  listExtractions(patientId: string): Promise<ReportExtraction[]>;
  verifyExtraction(
    extractionUuid: string,
    payload: {
      labName?: string;
      reportDate?: string;
      createMedicalRecordIfAbsent?: boolean;
      recordTitle?: string;
      measurements: ExtractedMeasurement[];
    },
  ): Promise<BiomarkerObservation[]>;
  addObservation(payload: {
    patientId: string;
    biomarkerCode: string;
    biomarkerName?: string;
    category?: string;
    numericValue: number;
    unit: string;
    labReferenceLow?: number;
    labReferenceHigh?: number;
    labReferenceText?: string;
    labName?: string;
    observedDate?: string;
    notes?: string;
  }): Promise<BiomarkerObservation>;
  getObservations(patientId: string, category?: string): Promise<BiomarkerObservation[]>;
  getBiomarkerTrend(patientId: string, code: string): Promise<BiomarkerTrend>;
  compareReports(patientId: string, baselineDate: string, comparisonDate: string): Promise<CompareReportsResponse>;
  exportSummary(patientId: string): Promise<HealthExportBundle>;
  listMedications(patientId: string): Promise<MedicationSupplement[]>;
  addMedication(payload: {
    patientId: string;
    itemType: 'MEDICATION' | 'SUPPLEMENT';
    name: string;
    dosage?: string;
    frequency?: string;
    scheduleTime?: string;
    startDate?: string;
    prescribedBy?: string;
    notes?: string;
  }): Promise<MedicationSupplement>;
  setMedicationActive(itemUuid: string, active: boolean): Promise<MedicationSupplement>;
  listConsents(patientId?: string): Promise<ConsentGrant[]>;
  grantConsent(payload: {
    patientId: string;
    granteeUserId?: number;
    granteeName: string;
    granteeRole: string;
    allowedScopes: string[];
    purpose: string;
    durationDays?: number;
  }): Promise<ConsentGrant>;
  revokeConsent(grantUuid: string): Promise<ConsentGrant>;
  listSharedWithMe(): Promise<SharedPatientRecords[]>;
  getAccessLogs(): Promise<HealthAccessLogEntry[]>;
  listAiSessions(): Promise<HealthAiSession[]>;
  createAiSession(payload: { patientId: string; title?: string; aiConsentAcked: boolean }): Promise<HealthAiSession>;
  getAiMessages(sessionUuid: string): Promise<HealthAiMessage[]>;
  askAiAssistant(sessionUuid: string, message: string): Promise<HealthAiMessage>;
}

export function createHealthIntelligenceApi(client: ApiClient): HealthIntelligenceApi {
  return {
    getOverview: (patientId) =>
      client.get('/health/intelligence/overview', { params: patientId ? { patientId } : undefined }),
    listFamilyPatients: () => client.get('/health/patients/family'),
    addFamilyPatient: (payload) => client.post('/health/patients/family', payload),
    listCareJourneys: () => client.get('/health/care-journeys/my'),
    listRecords: (patientId) => client.get(`/health/records/${encodeURIComponent(patientId)}`),
    addRecord: (payload) => client.post('/health/records', payload),
    getBiomarkerCatalog: (category) =>
      client.get('/health/intelligence/biomarkers/catalog', { params: category ? { category } : undefined }),
    extractReportText: (payload) => client.post('/health/intelligence/reports/extract', payload),
    uploadAndExtractReport: ({ patientId, file, labName, reportDate }) => {
      const form = new FormData();
      form.append('file', file);
      return client.postForm('/health/intelligence/reports/upload-extract', form, {
        params: {
          patientId,
          ...(labName ? { labName } : {}),
          ...(reportDate ? { reportDate } : {}),
        },
      });
    },
    listExtractions: (patientId) => client.get(`/health/intelligence/extractions/${encodeURIComponent(patientId)}`),
    verifyExtraction: (extractionUuid, payload) =>
      client.post(`/health/intelligence/extractions/${encodeURIComponent(extractionUuid)}/verify`, payload),
    addObservation: (payload) => client.post('/health/intelligence/observations', payload),
    getObservations: (patientId, category) =>
      client.get(`/health/intelligence/observations/${encodeURIComponent(patientId)}`, {
        params: category ? { category } : undefined,
      }),
    getBiomarkerTrend: (patientId, code) =>
      client.get(`/health/intelligence/observations/${encodeURIComponent(patientId)}/${encodeURIComponent(code)}/trend`),
    compareReports: (patientId, baselineDate, comparisonDate) =>
      client.get('/health/intelligence/reports/compare', {
        params: { patientId, baselineDate, comparisonDate },
      }),
    exportSummary: (patientId) => client.get(`/health/intelligence/export/${encodeURIComponent(patientId)}`),
    listMedications: (patientId) => client.get(`/health/intelligence/medications/${encodeURIComponent(patientId)}`),
    addMedication: (payload) => client.post('/health/intelligence/medications', payload),
    setMedicationActive: (itemUuid, active) =>
      client.patch(`/health/intelligence/medications/${encodeURIComponent(itemUuid)}/active`, undefined, {
        params: { active },
      }),
    listConsents: (patientId) =>
      client.get('/health/intelligence/consents', { params: patientId ? { patientId } : undefined }),
    grantConsent: (payload) => client.post('/health/intelligence/consents', payload),
    revokeConsent: (grantUuid) => client.delete(`/health/intelligence/consents/${encodeURIComponent(grantUuid)}`),
    listSharedWithMe: () => client.get('/health/intelligence/consents/shared-with-me'),
    getAccessLogs: () => client.get('/health/intelligence/access-logs'),
    listAiSessions: () => client.get('/health/intelligence/ai/sessions'),
    createAiSession: (payload) => client.post('/health/intelligence/ai/sessions', payload),
    getAiMessages: (sessionUuid) =>
      client.get(`/health/intelligence/ai/sessions/${encodeURIComponent(sessionUuid)}/messages`),
    askAiAssistant: (sessionUuid, message) =>
      client.post(`/health/intelligence/ai/sessions/${encodeURIComponent(sessionUuid)}/messages`, { message }),
  };
}
