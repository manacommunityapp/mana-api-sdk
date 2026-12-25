import type {
  AcademyAdminStats,
  AcademyAttendance,
  AcademyCategory,
  AcademyCertificate,
  AcademyCheckoutOptions,
  AcademyEnrollment,
  AcademyInstructor,
  AcademyInstructorHistoryItem,
  AcademyLearningType,
  AcademyPaymentOrder,
  AcademyProgram,
  AcademyQrToken,
  AcademyReview,
  AcademyRosterItem,
  AcademyTeachingDashboard,
} from "@manacommunityapp/types";
import type { ApiClient } from "./http";

function unwrapArray<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object" && Array.isArray((res as { content?: unknown[] }).content)) {
    return (res as { content: T[] }).content;
  }
  return [];
}

export interface AcademyProgramsFilter {
  category?: string;
  learningType?: AcademyLearningType;
  status?: string;
  q?: string;
}

export interface AcademyEnrollPayload {
  userId?: string;
  userName?: string;
  tower?: string;
  flatNumber?: string;
  paymentRef?: string;
  gatewayProvider?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
}

export interface AcademyApi {
  getCategories(): Promise<AcademyCategory[]>;
  getPrograms(filter?: AcademyProgramsFilter): Promise<AcademyProgram[]>;
  getProgramById(id: string): Promise<AcademyProgram>;
  searchPrograms(query: string): Promise<AcademyProgram[]>;
  createWorkshop(payload: Partial<AcademyProgram>, asAdmin?: boolean): Promise<AcademyProgram>;
  updateProgram(id: string, payload: Partial<AcademyProgram>): Promise<AcademyProgram>;
  getInstructors(status?: string): Promise<AcademyInstructor[]>;
  getMyInstructorProfile(): Promise<AcademyInstructor | null>;
  applyAsInstructor(payload: Partial<AcademyInstructor>): Promise<AcademyInstructor>;
  getTeachingDashboard(): Promise<AcademyTeachingDashboard>;
  getProgramRoster(programId: string, sessionId?: string): Promise<AcademyRosterItem[]>;
  getCheckoutOptions(): Promise<AcademyCheckoutOptions>;
  createProgramPaymentOrder(programId: string, gatewayProvider?: string): Promise<AcademyPaymentOrder>;
  getMyEnrollments(): Promise<AcademyEnrollment[]>;
  enrollInProgram(programId: string, payload?: AcademyEnrollPayload): Promise<AcademyEnrollment>;
  cancelEnrollment(programId: string): Promise<void>;
  markSessionAttendance(
    sessionId: string,
    payload: { userId?: string; userName?: string; checkInMethod?: string; status?: string },
  ): Promise<AcademyAttendance>;
  toggleAttendeeAttendance(enrollmentId: string, sessionId?: string): Promise<AcademyRosterItem>;
  getEnrollmentQrToken(enrollmentId: string, sessionId?: string): Promise<AcademyQrToken>;
  checkInWithToken(payload: {
    enrollmentId?: string;
    token: string;
    sessionId?: string;
  }): Promise<AcademyAttendance & { success?: boolean; message?: string }>;
  getProgramReviews(programId: string): Promise<AcademyReview[]>;
  submitReview(
    programId: string,
    payload: { userId?: string; userName?: string; overallRating: number; reviewComment?: string },
  ): Promise<AcademyReview>;
  getMyCertificates(): Promise<AcademyCertificate[]>;
  issueProgramCertificates(programId: string): Promise<AcademyCertificate[]>;
  verifyCertificate(hashOrNumber: string): Promise<AcademyCertificate & { valid: boolean }>;
  getAdminStats(): Promise<AcademyAdminStats>;
  getPendingInstructors(): Promise<AcademyInstructor[]>;
  updateInstructorStatus(id: string, status: "APPROVED" | "REJECTED", reason?: string): Promise<AcademyInstructor>;
  getInstructorHistory(id: string): Promise<AcademyInstructorHistoryItem[]>;
  getPendingPrograms(): Promise<AcademyProgram[]>;
  updateProgramApproval(id: string, approved: boolean): Promise<{ success: boolean; programId: number; status: string }>;
}

export function createAcademyApi(client: ApiClient): AcademyApi {
  return {
    getCategories: async () => unwrapArray<AcademyCategory>(await client.get("/academy/categories")),
    getPrograms: async (filter) =>
      unwrapArray<AcademyProgram>(
        await client.get("/academy/programs", {
          params: {
            category: filter?.category && filter.category !== "ALL" ? filter.category : undefined,
            learningType: filter?.learningType,
            status: filter?.status,
            q: filter?.q,
          },
        }),
      ),
    getProgramById: (id) => client.get<AcademyProgram>(`/academy/programs/${id}`),
    searchPrograms: async (query) =>
      unwrapArray<AcademyProgram>(await client.get("/academy/programs/search", { params: { q: query } })),
    createWorkshop: (payload, asAdmin = false) =>
      client.post<AcademyProgram>(asAdmin ? "/academy/programs" : "/academy/teaching/workshops", payload),
    updateProgram: (id, payload) => client.put<AcademyProgram>(`/academy/programs/${id}`, payload),

    getInstructors: async (status) =>
      unwrapArray<AcademyInstructor>(
        await client.get("/academy/instructors", { params: status ? { status } : undefined }),
      ),
    getMyInstructorProfile: async () => {
      try {
        return await client.get<AcademyInstructor>("/academy/instructors/me");
      } catch {
        return null;
      }
    },
    applyAsInstructor: (payload) => client.post<AcademyInstructor>("/academy/instructors/apply", payload),
    getTeachingDashboard: () => client.get<AcademyTeachingDashboard>("/academy/teaching/dashboard"),
    getProgramRoster: async (programId, sessionId) =>
      unwrapArray<AcademyRosterItem>(
        await client.get(`/academy/programs/${programId}/roster`, {
          params: sessionId ? { sessionId } : undefined,
        }),
      ),

    getCheckoutOptions: () => client.get<AcademyCheckoutOptions>("/academy/checkout-options"),
    createProgramPaymentOrder: (programId, gatewayProvider) =>
      client.post<AcademyPaymentOrder>(
        `/academy/programs/${programId}/payment-order`,
        gatewayProvider ? { gatewayProvider } : {},
      ),
    getMyEnrollments: async () => unwrapArray<AcademyEnrollment>(await client.get("/academy/my-enrollments")),
    enrollInProgram: (programId, payload = {}) =>
      client.post<AcademyEnrollment>(`/academy/programs/${programId}/enroll`, payload),
    cancelEnrollment: async (programId) => {
      await client.delete(`/academy/programs/${programId}/enroll`);
    },

    markSessionAttendance: (sessionId, payload) =>
      client.post<AcademyAttendance>(`/academy/sessions/${sessionId}/attendance`, payload),
    toggleAttendeeAttendance: (enrollmentId, sessionId) =>
      client.post<AcademyRosterItem>(
        `/academy/teaching/attendees/${enrollmentId}/toggle-attendance`,
        sessionId ? { sessionId } : {},
      ),
    getEnrollmentQrToken: (enrollmentId, sessionId) =>
      client.get<AcademyQrToken>(`/academy/enrollments/${enrollmentId}/qr-token`, {
        params: sessionId ? { sessionId } : undefined,
      }),
    checkInWithToken: (payload) => client.post("/academy/attendance/check-in", payload),

    getProgramReviews: async (programId) =>
      unwrapArray<AcademyReview>(await client.get(`/academy/programs/${programId}/reviews`)),
    submitReview: (programId, payload) =>
      client.post<AcademyReview>(`/academy/programs/${programId}/reviews`, payload),

    getMyCertificates: async () => unwrapArray<AcademyCertificate>(await client.get("/academy/certificates")),
    issueProgramCertificates: async (programId) =>
      unwrapArray<AcademyCertificate>(await client.post(`/academy/programs/${programId}/certificates/issue`, {})),
    verifyCertificate: (hashOrNumber) =>
      client.get(`/academy/certificates/verify/${encodeURIComponent(hashOrNumber)}`),

    getAdminStats: () => client.get<AcademyAdminStats>("/academy/admin/stats"),
    getPendingInstructors: async () =>
      unwrapArray<AcademyInstructor>(await client.get("/academy/admin/instructors/pending")),
    updateInstructorStatus: (id, status, reason) =>
      client.post<AcademyInstructor>(
        `/academy/admin/instructors/${id}/${status === "APPROVED" ? "approve" : "reject"}`,
        reason ? { reason } : {},
      ),
    getInstructorHistory: async (id) =>
      unwrapArray<AcademyInstructorHistoryItem>(await client.get(`/academy/admin/instructors/${id}/history`)),
    getPendingPrograms: async () =>
      unwrapArray<AcademyProgram>(await client.get("/academy/admin/programs/pending")),
    updateProgramApproval: (id, approved) =>
      client.post(`/academy/admin/programs/${id}/${approved ? "approve" : "reject"}`, {}),
  };
}
