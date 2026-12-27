import type { ApiClient, QueryValue } from "./http";

export type EduRecord = Record<string, unknown>;

export interface EducationAccessState {
  roles: string[];
  permissions: string[];
  branchIds: number[];
  administrator: boolean;
}

export interface EducationModuleState {
  institutionId: number;
  planCode: string;
  planName: string;
  status: string;
  strictGating: boolean;
  enabledModules: string[];
  planModules?: string[];
  platformDisabledModules?: string[];
  allModules: string[];
  moduleOverrides: Record<string, boolean>;
}

function asList(value: unknown): EduRecord[] {
  if (Array.isArray(value)) return value as EduRecord[];
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.content)) return obj.content as EduRecord[];
    if (Array.isArray(obj.items)) return obj.items as EduRecord[];
    if (Array.isArray(obj.data)) return obj.data as EduRecord[];
  }
  return [];
}

function asObj(value: unknown): EduRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as EduRecord) : {};
}

async function getList(api: ApiClient, path: string, params?: Record<string, QueryValue>): Promise<EduRecord[]> {
  return asList(await api.get<unknown>(path, params ? { params } : undefined));
}

async function getObj(api: ApiClient, path: string, params?: Record<string, QueryValue>): Promise<EduRecord> {
  return asObj(await api.get<unknown>(path, params ? { params } : undefined));
}

export interface EducationErpApi {
  // 1. Institutions, Structure & Verification
  listInstitutions(): Promise<EduRecord[]>;
  getInstitution(institutionId: number): Promise<EduRecord>;
  createInstitution(payload: EduRecord): Promise<EduRecord>;
  listResource(institutionId: number, resource: string): Promise<EduRecord[]>;
  createResource(institutionId: number, resource: string, payload: EduRecord): Promise<EduRecord>;
  changeResourceStatus(institutionId: number, resource: string, recordId: number, payload: EduRecord): Promise<EduRecord>;
  addBranch(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  addMember(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  submitVerification(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  reviewVerification(institutionId: number, verificationId: number, payload: EduRecord): Promise<EduRecord>;
  activateAcademicYear(institutionId: number, yearId: number): Promise<EduRecord>;
  listSyllabusUnits(institutionId: number, curriculumId: number): Promise<EduRecord[]>;
  addSyllabusUnit(institutionId: number, curriculumId: number, payload: EduRecord): Promise<EduRecord>;
  getCampusDashboard(institutionId: number): Promise<EduRecord>;

  // 2. Admissions CRM & Funnel
  getAdmissionsPipeline(institutionId: number): Promise<EduRecord>;
  listEnquiries(institutionId: number): Promise<EduRecord[]>;
  createEnquiry(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  updateEnquiryStatus(institutionId: number, enquiryId: number, payload: EduRecord): Promise<EduRecord>;
  convertEnquiry(institutionId: number, enquiryId: number, payload?: EduRecord): Promise<EduRecord>;
  listAdmissionTests(institutionId: number): Promise<EduRecord[]>;
  scheduleAdmissionTest(institutionId: number, enquiryId: number, payload: EduRecord): Promise<EduRecord>;
  recordAdmissionTestOutcome(institutionId: number, testId: number, payload: EduRecord): Promise<EduRecord>;
  listMeritLists(institutionId: number): Promise<EduRecord[]>;
  createMeritList(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listMeritEntries(institutionId: number, listId: number): Promise<EduRecord[]>;
  addMeritEntry(institutionId: number, listId: number, payload: EduRecord): Promise<EduRecord>;
  listEnquiryFollowups(institutionId: number, enquiryId: number): Promise<EduRecord[]>;
  addEnquiryFollowup(institutionId: number, enquiryId: number, payload: EduRecord): Promise<EduRecord>;
  completeAdmissionFollowup(institutionId: number, followupId: number, payload?: EduRecord): Promise<EduRecord>;

  // 3. Students 360, Guardians, IDs, Documents, Transfers, Promotions, Bulk Import, Diary
  getStudent(institutionId: number, studentId: number): Promise<EduRecord>;
  updateStudent(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  admitStudent(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  transferStudent(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  bulkImportStudents(institutionId: number, rows: EduRecord[]): Promise<EduRecord>;
  listPromotions(institutionId: number): Promise<EduRecord[]>;
  promoteStudents(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listGuardians(institutionId: number, studentId: number): Promise<EduRecord[]>;
  addGuardian(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  listIdCards(institutionId: number, studentId: number): Promise<EduRecord[]>;
  issueIdCard(institutionId: number, studentId: number, payload?: EduRecord): Promise<EduRecord>;
  listStudentDocuments(institutionId: number, studentId: number): Promise<EduRecord[]>;
  uploadStudentDocument(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  reviewStudentDocument(institutionId: number, documentId: number, payload: EduRecord): Promise<EduRecord>;
  getStudentLifecycle(institutionId: number, studentId: number): Promise<EduRecord>;
  getStudentMedical(institutionId: number, studentId: number): Promise<EduRecord>;
  updateStudentMedical(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  listDiaryEntries(institutionId: number, params?: Record<string, QueryValue>): Promise<EduRecord[]>;
  createDiaryEntry(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  acknowledgeDiaryEntry(institutionId: number, entryId: number, payload: EduRecord): Promise<EduRecord>;
  issuePickupOtp(institutionId: number, studentId: number): Promise<EduRecord>;
  listPickupDelegates(institutionId: number, studentId: number): Promise<EduRecord[]>;
  addPickupDelegate(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;

  // 4. Attendance, Corrections, Staff Attendance & Devices
  listStudentAttendance(institutionId: number, studentId: number): Promise<EduRecord[]>;
  markStudentAttendance(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  listAttendanceCorrections(institutionId: number): Promise<EduRecord[]>;
  decideAttendanceCorrection(institutionId: number, requestId: number, payload: EduRecord): Promise<EduRecord>;
  listStaffAttendance(institutionId: number): Promise<EduRecord[]>;
  markStaffAttendance(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  registerDevice(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  registerDeviceCredential(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;

  // 5. Academics, Timetable, LMS, Virtual Classrooms, AI Buddy
  listSectionTimetable(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  listTeacherTimetable(institutionId: number, teacherUserId: number): Promise<EduRecord[]>;
  createTimetableEntry(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  deleteTimetableEntry(institutionId: number, entryId: number): Promise<void>;
  listHomework(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createHomework(institutionId: number, sectionId: number, payload: EduRecord): Promise<EduRecord>;
  listAssignments(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createAssignment(institutionId: number, sectionId: number, payload: EduRecord): Promise<EduRecord>;
  listTaskSubmissions(institutionId: number, taskId: number): Promise<EduRecord[]>;
  submitTask(institutionId: number, taskId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  gradeSubmission(institutionId: number, submissionId: number, payload: EduRecord): Promise<EduRecord>;
  listLessonPlans(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createLessonPlan(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listLearningMaterials(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createLearningMaterial(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listQuizzes(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createQuiz(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listVirtualClassrooms(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createVirtualClassroom(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listQuestionBank(institutionId: number, courseId: number): Promise<EduRecord[]>;
  addQuestionBankItem(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  draftMcqs(institutionId: number, courseId: number, payload: EduRecord): Promise<EduRecord>;
  draftLessonPlan(institutionId: number, courseId: number, payload: EduRecord): Promise<EduRecord>;
  askEducationBuddy(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;

  // 6. Examinations, Seating, OMR, Report Cards, Holistic Progress, Certificates
  listExaminations(institutionId: number, sectionId: number): Promise<EduRecord[]>;
  createExamination(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  updateExaminationStatus(institutionId: number, examId: number, payload: EduRecord): Promise<EduRecord>;
  listExamMarks(institutionId: number, examId: number): Promise<EduRecord[]>;
  recordExamMarks(institutionId: number, examId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  autoAssignSeating(institutionId: number, examId: number, payload?: EduRecord): Promise<EduRecord>;
  listExamSeating(institutionId: number, examId: number): Promise<EduRecord[]>;
  evaluateOmr(institutionId: number, examId: number, payload: EduRecord): Promise<EduRecord>;
  listHallTickets(institutionId: number, examId: number): Promise<EduRecord[]>;
  issueHallTicket(institutionId: number, examId: number, payload: EduRecord): Promise<EduRecord>;
  listReportCards(institutionId: number, studentId: number): Promise<EduRecord[]>;
  generateReportCard(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  publishReportCard(institutionId: number, reportId: number): Promise<EduRecord>;
  explainReportCard(institutionId: number, studentId: number, reportId: number): Promise<EduRecord>;
  listCertificates(institutionId: number, studentId: number): Promise<EduRecord[]>;
  issueCertificate(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  listHolisticRubrics(institutionId: number): Promise<EduRecord[]>;
  createHolisticRubric(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listStudentHolisticAssessments(institutionId: number, studentId: number): Promise<EduRecord[]>;
  recordHolisticAssessment(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;

  // 7. Fees & Finance
  listFeeStructures(institutionId: number): Promise<EduRecord[]>;
  createFeeStructure(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  activateFeeStructure(institutionId: number, structureId: number): Promise<EduRecord>;
  listFeeDues(institutionId: number): Promise<EduRecord[]>;
  getFinanceSummary(institutionId: number): Promise<EduRecord>;
  listFinanceLedger(institutionId: number): Promise<EduRecord[]>;
  listExpenses(institutionId: number): Promise<EduRecord[]>;
  createExpense(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  generateCampusDues(institutionId: number, payload?: EduRecord): Promise<EduRecord>;
  createStudentInvoice(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  recordInvoicePayment(institutionId: number, invoiceId: number, payload: EduRecord): Promise<EduRecord>;
  listFeeAwards(institutionId: number): Promise<EduRecord[]>;
  createFeeAward(institutionId: number, studentId: number, payload: EduRecord): Promise<EduRecord>;
  listScholarshipPrograms(institutionId: number): Promise<EduRecord[]>;
  createScholarshipProgram(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listRecurringPlans(institutionId: number): Promise<EduRecord[]>;
  listDunningRules(institutionId: number): Promise<EduRecord[]>;

  // 8. HR, Leaves, Substitutions, Payroll & HR Bridge
  listLeaves(institutionId: number): Promise<EduRecord[]>;
  createLeave(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  reviewLeave(institutionId: number, leaveId: number, payload: EduRecord): Promise<EduRecord>;
  listSubstitutions(institutionId: number): Promise<EduRecord[]>;
  createSubstitution(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listPayrollRuns(institutionId: number): Promise<EduRecord[]>;
  createPayrollRun(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  payrollRunAction(institutionId: number, runId: number, action: string, payload?: EduRecord): Promise<EduRecord>;
  getHrBridgeStatus(institutionId: number): Promise<EduRecord>;
  listHrDirectory(institutionId: number): Promise<EduRecord[]>;
  listHrVacancies(institutionId: number): Promise<EduRecord[]>;

  // 9. Campus Operations (Library, Hostel, Transport, Visitors, Inventory, Canteen, Procurement, Assets, CCTV)
  listLibraryBooks(institutionId: number): Promise<EduRecord[]>;
  createLibraryBook(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listLibraryOverdue(institutionId: number): Promise<EduRecord[]>;
  listLibraryReservations(institutionId: number): Promise<EduRecord[]>;
  listLibraryFines(institutionId: number): Promise<EduRecord[]>;
  listHostelAllocations(institutionId: number): Promise<EduRecord[]>;
  listHostelLeaves(institutionId: number): Promise<EduRecord[]>;
  createHostelRoom(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  getHostelMessMenu(institutionId: number): Promise<EduRecord[]>;
  listTransportRoutes(institutionId: number): Promise<EduRecord[]>;
  createTransportRoute(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listTransportVehicles(institutionId: number): Promise<EduRecord[]>;
  getTransportRouteOverview(institutionId: number): Promise<EduRecord[]>;
  listBoardingLogs(institutionId: number): Promise<EduRecord[]>;
  listSchoolBuses(): Promise<EduRecord[]>;
  listSchoolBusRoutes(): Promise<EduRecord[]>;
  issueCampusVisitor(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listCanteenItems(institutionId: number): Promise<EduRecord[]>;
  createCanteenItem(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listCanteenOrders(institutionId: number): Promise<EduRecord[]>;
  listVendors(institutionId: number): Promise<EduRecord[]>;
  createVendor(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listPurchaseRequests(institutionId: number): Promise<EduRecord[]>;
  createPurchaseRequest(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listAssets(institutionId: number): Promise<EduRecord[]>;
  createAsset(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listCctvLinks(institutionId: number): Promise<EduRecord[]>;
  createCctvLink(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  deleteCctvLink(institutionId: number, linkId: number): Promise<EduRecord>;

  // 10. Student Welfare (Health, Discipline, Houses, PTM, Complaints, Surveys)
  listNurseVisits(institutionId: number): Promise<EduRecord[]>;
  createNurseVisit(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listHealthCheckups(institutionId: number): Promise<EduRecord[]>;
  listDisciplineIncidents(institutionId: number): Promise<EduRecord[]>;
  createDisciplineIncident(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listHouses(institutionId: number): Promise<EduRecord[]>;
  createHouse(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  getHouseLeaderboard(institutionId: number): Promise<EduRecord[]>;
  awardHousePoints(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listPtmSlots(institutionId: number): Promise<EduRecord[]>;
  createPtmSlot(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  bookPtmSlot(institutionId: number, slotId: number, payload: EduRecord): Promise<EduRecord>;
  listPtmBookings(institutionId: number): Promise<EduRecord[]>;
  listComplaints(institutionId: number): Promise<EduRecord[]>;
  createComplaint(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listSurveys(institutionId: number, audience?: string): Promise<EduRecord[]>;
  createSurvey(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  submitSurveyResponse(institutionId: number, surveyId: number, payload: EduRecord): Promise<EduRecord>;

  // 11. Communication, Parent Groups, Sports, Events, Marketplace, Alumni & Placement
  listParentGroups(institutionId: number): Promise<EduRecord[]>;
  createParentGroup(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listSportsLeagues(): Promise<EduRecord[]>;
  listInstitutionEvents(institutionId: number): Promise<EduRecord[]>;
  listMarketplaceListings(): Promise<EduRecord[]>;
  listAlumni(institutionId: number): Promise<EduRecord[]>;
  listPlacementJobs(institutionId: number): Promise<EduRecord[]>;
  createPlacementJob(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  listEndowments(institutionId: number): Promise<EduRecord[]>;

  // 12. Documents, Reports, Analytics, RBAC, Integrations, Branding, Modules, Recovery
  listDocumentTemplates(institutionId: number): Promise<EduRecord[]>;
  listGeneratedDocuments(institutionId: number): Promise<EduRecord[]>;
  listReportCatalog(institutionId: number): Promise<EduRecord[]>;
  runReport(institutionId: number, code: string): Promise<EduRecord>;
  getReportsOverview(institutionId: number): Promise<EduRecord>;
  getReportsAnalytics(institutionId: number): Promise<EduRecord>;
  getMyAccess(institutionId: number): Promise<EducationAccessState>;
  getAccessCatalogue(institutionId: number): Promise<EduRecord>;
  setRolePermissions(institutionId: number, roleCode: string, permissions: string[]): Promise<EduRecord>;
  resetRolePermissions(institutionId: number, roleCode: string): Promise<EduRecord>;
  listAccessMembers(institutionId: number): Promise<EduRecord[]>;
  assignMemberRoles(institutionId: number, userId: number, roles: string[]): Promise<EduRecord>;
  setMemberCampuses(institutionId: number, userId: number, branchIds: number[]): Promise<EduRecord>;
  listAccessAudit(institutionId: number): Promise<EduRecord[]>;
  getEduSysConnector(institutionId: number): Promise<EduRecord>;
  saveEduSysConnector(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  triggerEduSysSync(institutionId: number, payload?: EduRecord): Promise<EduRecord>;
  listEduSysRuns(institutionId: number): Promise<EduRecord[]>;
  retryEduSysRun(institutionId: number, runId: number, payload?: EduRecord): Promise<EduRecord>;
  listEduSysDeadLetters(institutionId: number): Promise<EduRecord[]>;
  resolveEduSysDeadLetter(institutionId: number, deadLetterId: number, payload?: EduRecord): Promise<EduRecord>;
  pauseEduSysConnector(institutionId: number): Promise<EduRecord>;
  resumeEduSysConnector(institutionId: number): Promise<EduRecord>;
  getModules(institutionId: number): Promise<EducationModuleState>;
  updateModuleOverrides(institutionId: number, overrides: Record<string, boolean>): Promise<EducationModuleState>;
  listSubscriptionPlans(): Promise<EduRecord[]>;
  getSubscription(institutionId: number): Promise<EduRecord>;
  updateSubscription(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  getBranding(institutionId: number): Promise<EduRecord>;
  saveBranding(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  getPublicMicrosite(code: string): Promise<EduRecord>;
  listRecoveryBin(institutionId: number, status?: string): Promise<EduRecord[]>;
  archiveToRecoveryBin(institutionId: number, payload: EduRecord): Promise<EduRecord>;
  restoreRecoveryItem(institutionId: number, itemId: number): Promise<EduRecord>;

  // 13. Parent & Student Self-Service Portals
  getParentDashboard(): Promise<EduRecord>;
  getParentChildren(): Promise<EduRecord[]>;
  getParentInbox(): Promise<EduRecord[]>;
  sendParentMessage(payload: EduRecord): Promise<EduRecord>;
  getStudentDashboard(): Promise<EduRecord>;
  listEducationNotifications(limit?: number): Promise<EduRecord[]>;
  markEducationNotificationRead(notificationId: number): Promise<EduRecord>;

  // 14. Education Super Admin (Platform-level)
  superAdminOverview(): Promise<EduRecord>;
  superAdminInstitutions(params?: { status?: string; q?: string }): Promise<EduRecord[]>;
  superAdminVerifications(status?: string): Promise<EduRecord[]>;
  superAdminReviewVerification(verificationId: number, payload: EduRecord): Promise<EduRecord>;
  superAdminGroups(): Promise<EduRecord[]>;
  superAdminCreateGroup(payload: EduRecord): Promise<EduRecord>;
  superAdminAttachInstitution(groupId: number, institutionId: number): Promise<EduRecord>;
  superAdminGroupAnalytics(groupId: number): Promise<EduRecord>;
  superAdminModuleCatalog(): Promise<EduRecord[]>;
  superAdminTogglePlatformModule(moduleCode: string, payload: EduRecord): Promise<EduRecord>;
  superAdminSubscriptions(): Promise<EduRecord[]>;
  superAdminUpdateSubscription(institutionId: number, payload: EduRecord): Promise<EduRecord>;
}

export function createEducationApi(api: ApiClient): EducationErpApi {
  const inst = (id: number, tail: string) => `/education/institutions/${id}${tail}`;

  return {
    // 1. Institutions, Structure & Verification
    listInstitutions: () => getList(api, "/education/institutions"),
    getInstitution: (id) => getObj(api, `/education/institutions/${id}`),
    createInstitution: (payload) => api.post<EduRecord>("/education/institutions", payload),
    listResource: (id, resource) => getList(api, inst(id, `/${resource}`)),
    createResource: (id, resource, payload) => api.post<EduRecord>(inst(id, `/${resource}`), payload),
    changeResourceStatus: (id, resource, recordId, payload) => api.patch<EduRecord>(inst(id, `/${resource}/${recordId}/status`), payload),
    addBranch: (id, payload) => api.post<EduRecord>(inst(id, "/branches"), payload),
    addMember: (id, payload) => api.post<EduRecord>(inst(id, "/members"), payload),
    submitVerification: (id, payload) => api.post<EduRecord>(inst(id, "/verification"), payload),
    reviewVerification: (id, verificationId, payload) => api.post<EduRecord>(inst(id, `/verification/${verificationId}/review`), payload),
    activateAcademicYear: (id, yearId) => api.post<EduRecord>(inst(id, `/academic-years/${yearId}/activate`), {}),
    listSyllabusUnits: (id, curriculumId) => getList(api, inst(id, `/curricula/${curriculumId}/syllabus-units`)),
    addSyllabusUnit: (id, curriculumId, payload) => api.post<EduRecord>(inst(id, `/curricula/${curriculumId}/syllabus-units`), payload),
    getCampusDashboard: (id) => getObj(api, inst(id, "/dashboard")),

    // 2. Admissions CRM
    getAdmissionsPipeline: (id) => getObj(api, inst(id, "/admissions/pipeline")),
    listEnquiries: (id) => getList(api, inst(id, "/enquiries")),
    createEnquiry: (id, payload) => api.post<EduRecord>(inst(id, "/enquiries"), payload),
    updateEnquiryStatus: (id, enquiryId, payload) => api.patch<EduRecord>(inst(id, `/enquiries/${enquiryId}/status`), payload),
    convertEnquiry: (id, enquiryId, payload = {}) => api.post<EduRecord>(inst(id, `/enquiries/${enquiryId}/convert`), payload),
    listAdmissionTests: (id) => getList(api, inst(id, "/admission-tests")),
    scheduleAdmissionTest: (id, enquiryId, payload) => api.post<EduRecord>(inst(id, `/enquiries/${enquiryId}/tests`), payload),
    recordAdmissionTestOutcome: (id, testId, payload) => api.post<EduRecord>(inst(id, `/admission-tests/${testId}/outcome`), payload),
    listMeritLists: (id) => getList(api, inst(id, "/merit-lists")),
    createMeritList: (id, payload) => api.post<EduRecord>(inst(id, "/merit-lists"), payload),
    listMeritEntries: (id, listId) => getList(api, inst(id, `/merit-lists/${listId}/entries`)),
    addMeritEntry: (id, listId, payload) => api.post<EduRecord>(inst(id, `/merit-lists/${listId}/entries`), payload),
    listEnquiryFollowups: (id, enquiryId) => getList(api, inst(id, `/enquiries/${enquiryId}/followups`)),
    addEnquiryFollowup: (id, enquiryId, payload) => api.post<EduRecord>(inst(id, `/enquiries/${enquiryId}/followups`), payload),
    completeAdmissionFollowup: (id, followupId, payload = {}) => api.post<EduRecord>(inst(id, `/admission-followups/${followupId}/complete`), payload),

    // 3. Students 360
    getStudent: (id, studentId) => getObj(api, inst(id, `/students/${studentId}`)),
    updateStudent: (id, studentId, payload) => api.patch<EduRecord>(inst(id, `/students/${studentId}`), payload),
    admitStudent: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/admit`), payload),
    transferStudent: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/transfer`), payload),
    bulkImportStudents: (id, rows) => api.post<EduRecord>(inst(id, "/students/bulk-import"), rows),
    listPromotions: (id) => getList(api, inst(id, "/promotions")),
    promoteStudents: (id, payload) => api.post<EduRecord>(inst(id, "/promotions"), payload),
    listGuardians: (id, studentId) => getList(api, inst(id, `/students/${studentId}/guardians`)),
    addGuardian: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/guardians`), payload),
    listIdCards: (id, studentId) => getList(api, inst(id, `/students/${studentId}/id-cards`)),
    issueIdCard: (id, studentId, payload = {}) => api.post<EduRecord>(inst(id, `/students/${studentId}/id-cards`), payload),
    listStudentDocuments: (id, studentId) => getList(api, inst(id, `/students/${studentId}/documents`)),
    uploadStudentDocument: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/documents`), payload),
    reviewStudentDocument: (id, documentId, payload) => api.post<EduRecord>(inst(id, `/documents/${documentId}/review`), payload),
    getStudentLifecycle: (id, studentId) => getObj(api, inst(id, `/students/${studentId}/lifecycle`)),
    getStudentMedical: (id, studentId) => getObj(api, inst(id, `/students/${studentId}/medical`)),
    updateStudentMedical: (id, studentId, payload) => api.put<EduRecord>(inst(id, `/students/${studentId}/medical`), payload),
    listDiaryEntries: (id, params) => getList(api, inst(id, "/diary"), params),
    createDiaryEntry: (id, payload) => api.post<EduRecord>(inst(id, "/diary"), payload),
    acknowledgeDiaryEntry: (id, entryId, payload) => api.post<EduRecord>(inst(id, `/diary/${entryId}/acknowledge`), payload),
    issuePickupOtp: (id, studentId) => api.post<EduRecord>(inst(id, `/students/${studentId}/pickup-otp`), {}),
    listPickupDelegates: (id, studentId) => getList(api, inst(id, `/students/${studentId}/pickup-delegates`)),
    addPickupDelegate: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/pickup-delegates`), payload),

    // 4. Attendance & Devices
    listStudentAttendance: (id, studentId) => getList(api, inst(id, `/students/${studentId}/attendance`)),
    markStudentAttendance: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/attendance`), payload),
    listAttendanceCorrections: (id) => getList(api, inst(id, "/attendance-corrections")),
    decideAttendanceCorrection: (id, requestId, payload) => api.post<EduRecord>(inst(id, `/attendance-corrections/${requestId}/decision`), payload),
    listStaffAttendance: (id) => getList(api, inst(id, "/staff-attendance")),
    markStaffAttendance: (id, payload) => api.post<EduRecord>(inst(id, "/staff-attendance"), payload),
    registerDevice: (id, payload) => api.post<EduRecord>(inst(id, "/campus/devices"), payload),
    registerDeviceCredential: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/campus/students/${studentId}/device-credentials`), payload),

    // 5. Academics & LMS
    listSectionTimetable: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/timetable`)),
    listTeacherTimetable: (id, teacherUserId) => getList(api, inst(id, `/teachers/${teacherUserId}/timetable`)),
    createTimetableEntry: (id, payload) => api.post<EduRecord>(inst(id, "/timetable-entries"), payload),
    deleteTimetableEntry: async (id, entryId) => { await api.delete<void>(inst(id, `/timetable-entries/${entryId}`)); },
    listHomework: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/homework`)),
    createHomework: (id, sectionId, payload) => api.post<EduRecord>(inst(id, `/sections/${sectionId}/homework`), payload),
    listAssignments: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/assignments`)),
    createAssignment: (id, sectionId, payload) => api.post<EduRecord>(inst(id, `/sections/${sectionId}/assignments`), payload),
    listTaskSubmissions: (id, taskId) => getList(api, inst(id, `/learning-tasks/${taskId}/submissions`)),
    submitTask: (id, taskId, studentId, payload) => api.post<EduRecord>(inst(id, `/learning-tasks/${taskId}/students/${studentId}/submissions`), payload),
    gradeSubmission: (id, submissionId, payload) => api.post<EduRecord>(inst(id, `/submissions/${submissionId}/grade`), payload),
    listLessonPlans: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/lesson-plans`)),
    createLessonPlan: (id, payload) => api.post<EduRecord>(inst(id, "/lesson-plans"), payload),
    listLearningMaterials: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/learning-materials`)),
    createLearningMaterial: (id, payload) => api.post<EduRecord>(inst(id, "/learning-materials"), payload),
    listQuizzes: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/quizzes`)),
    createQuiz: (id, payload) => api.post<EduRecord>(inst(id, "/quizzes"), payload),
    listVirtualClassrooms: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/virtual-classrooms`)),
    createVirtualClassroom: (id, payload) => api.post<EduRecord>(inst(id, "/virtual-classrooms"), payload),
    listQuestionBank: (id, courseId) => getList(api, inst(id, `/courses/${courseId}/question-bank`)),
    addQuestionBankItem: (id, payload) => api.post<EduRecord>(inst(id, "/question-bank"), payload),
    draftMcqs: (id, courseId, payload) => api.post<EduRecord>(inst(id, `/courses/${courseId}/draft-mcqs`), payload),
    draftLessonPlan: (id, courseId, payload) => api.post<EduRecord>(inst(id, `/courses/${courseId}/draft-lesson-plan`), payload),
    askEducationBuddy: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/buddy`), payload),

    // 6. Examinations, Seating, OMR, Report Cards, Holistic, Certificates
    listExaminations: (id, sectionId) => getList(api, inst(id, `/sections/${sectionId}/examinations`)),
    createExamination: (id, payload) => api.post<EduRecord>(inst(id, "/examinations"), payload),
    updateExaminationStatus: (id, examId, payload) => api.patch<EduRecord>(inst(id, `/examinations/${examId}/status`), payload),
    listExamMarks: (id, examId) => getList(api, inst(id, `/examinations/${examId}/marks`)),
    recordExamMarks: (id, examId, studentId, payload) => api.put<EduRecord>(inst(id, `/examinations/${examId}/students/${studentId}/marks`), payload),
    autoAssignSeating: (id, examId, payload = {}) => api.post<EduRecord>(inst(id, `/examinations/${examId}/seating/auto-assign`), payload),
    listExamSeating: (id, examId) => getList(api, inst(id, `/examinations/${examId}/seating`)),
    evaluateOmr: (id, examId, payload) => api.post<EduRecord>(inst(id, `/examinations/${examId}/omr-evaluate`), payload),
    listHallTickets: (id, examId) => getList(api, inst(id, `/examinations/${examId}/hall-tickets`)),
    issueHallTicket: (id, examId, payload) => api.post<EduRecord>(inst(id, `/examinations/${examId}/hall-tickets`), payload),
    listReportCards: (id, studentId) => getList(api, inst(id, `/students/${studentId}/report-cards`)),
    generateReportCard: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/report-cards/generate`), payload),
    publishReportCard: (id, reportId) => api.post<EduRecord>(inst(id, `/report-cards/${reportId}/publish`), {}),
    explainReportCard: (id, studentId, reportId) => api.post<EduRecord>(inst(id, `/students/${studentId}/report-cards/${reportId}/explain`), {}),
    listCertificates: (id, studentId) => getList(api, inst(id, `/students/${studentId}/certificates`)),
    issueCertificate: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/certificates`), payload),
    listHolisticRubrics: (id) => getList(api, inst(id, "/holistic/rubrics")),
    createHolisticRubric: (id, payload) => api.post<EduRecord>(inst(id, "/holistic/rubrics"), payload),
    listStudentHolisticAssessments: (id, studentId) => getList(api, inst(id, `/students/${studentId}/holistic-assessments`)),
    recordHolisticAssessment: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/students/${studentId}/holistic-assessments`), payload),

    // 7. Fees & Finance
    listFeeStructures: (id) => getList(api, inst(id, "/finance/fee-structures")),
    createFeeStructure: (id, payload) => api.post<EduRecord>(inst(id, "/finance/fee-structures"), payload),
    activateFeeStructure: (id, structureId) => api.post<EduRecord>(inst(id, `/finance/fee-structures/${structureId}/activate`), {}),
    listFeeDues: (id) => getList(api, inst(id, "/finance/dues")),
    getFinanceSummary: (id) => getObj(api, inst(id, "/finance/reports/summary")),
    listFinanceLedger: (id) => getList(api, inst(id, "/finance/ledger")),
    listExpenses: (id) => getList(api, inst(id, "/finance/expenses")),
    createExpense: (id, payload) => api.post<EduRecord>(inst(id, "/finance/expenses"), payload),
    generateCampusDues: (id, payload = {}) => api.post<EduRecord>(inst(id, "/finance/generate-campus-dues"), payload),
    createStudentInvoice: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/finance/students/${studentId}/invoices`), payload),
    recordInvoicePayment: (id, invoiceId, payload) => api.post<EduRecord>(inst(id, `/finance/invoices/${invoiceId}/payments`), payload),
    listFeeAwards: (id) => getList(api, inst(id, "/finance/fee-awards")),
    createFeeAward: (id, studentId, payload) => api.post<EduRecord>(inst(id, `/finance/students/${studentId}/fee-awards`), payload),
    listScholarshipPrograms: (id) => getList(api, inst(id, "/finance/scholarships/programs")),
    createScholarshipProgram: (id, payload) => api.post<EduRecord>(inst(id, "/finance/scholarships/programs"), payload),
    listRecurringPlans: (id) => getList(api, inst(id, "/finance/recurring-plans")),
    listDunningRules: (id) => getList(api, inst(id, "/finance/dunning-rules")),

    // 8. HR & Payroll
    listLeaves: (id) => getList(api, inst(id, "/leaves")),
    createLeave: (id, payload) => api.post<EduRecord>(inst(id, "/leaves"), payload),
    reviewLeave: (id, leaveId, payload) => api.post<EduRecord>(inst(id, `/leaves/${leaveId}/review`), payload),
    listSubstitutions: (id) => getList(api, inst(id, "/substitutions")),
    createSubstitution: (id, payload) => api.post<EduRecord>(inst(id, "/substitutions"), payload),
    listPayrollRuns: (id) => getList(api, inst(id, "/campus/payroll-runs")),
    createPayrollRun: (id, payload) => api.post<EduRecord>(inst(id, "/campus/payroll-runs"), payload),
    payrollRunAction: (id, runId, action, payload = {}) => api.post<EduRecord>(inst(id, `/campus/payroll-runs/${runId}/${action}`), payload),
    getHrBridgeStatus: (id) => getObj(api, inst(id, "/hr")),
    listHrDirectory: (id) => getList(api, inst(id, "/hr/directory")),
    listHrVacancies: (id) => getList(api, inst(id, "/hr/vacancies")),

    // 9. Campus Operations
    listLibraryBooks: (id) => getList(api, inst(id, "/campus/library/books")),
    createLibraryBook: (id, payload) => api.post<EduRecord>(inst(id, "/campus/library/books"), payload),
    listLibraryOverdue: (id) => getList(api, inst(id, "/library/overdue")),
    listLibraryReservations: (id) => getList(api, inst(id, "/library/reservations")),
    listLibraryFines: (id) => getList(api, inst(id, "/library/fines")),
    listHostelAllocations: (id) => getList(api, inst(id, "/campus/hostel/allocations")),
    listHostelLeaves: (id) => getList(api, inst(id, "/campus/hostel/leaves")),
    createHostelRoom: (id, payload) => api.post<EduRecord>(inst(id, "/campus/hostel/rooms"), payload),
    getHostelMessMenu: (id) => getList(api, inst(id, "/hostel/mess-menu")),
    listTransportRoutes: (id) => getList(api, inst(id, "/campus/transport/routes")),
    createTransportRoute: (id, payload) => api.post<EduRecord>(inst(id, "/campus/transport/routes"), payload),
    listTransportVehicles: (id) => getList(api, inst(id, "/transport/vehicles")),
    getTransportRouteOverview: (id) => getList(api, inst(id, "/transport/route-overview")),
    listBoardingLogs: (id) => getList(api, inst(id, "/campus/transport/boarding-logs")),
    listSchoolBuses: () => getList(api, "/school-bus/buses"),
    listSchoolBusRoutes: () => getList(api, "/school-bus/routes"),
    issueCampusVisitor: (id, payload) => api.post<EduRecord>(inst(id, "/campus/visitors"), payload),
    listCanteenItems: (id) => getList(api, inst(id, "/campus/canteen/items")),
    createCanteenItem: (id, payload) => api.post<EduRecord>(inst(id, "/campus/canteen/items"), payload),
    listCanteenOrders: (id) => getList(api, inst(id, "/campus/canteen-orders")),
    listVendors: (id) => getList(api, inst(id, "/vendors")),
    createVendor: (id, payload) => api.post<EduRecord>(inst(id, "/vendors"), payload),
    listPurchaseRequests: (id) => getList(api, inst(id, "/purchase-requests")),
    createPurchaseRequest: (id, payload) => api.post<EduRecord>(inst(id, "/purchase-requests"), payload),
    listAssets: (id) => getList(api, inst(id, "/assets")),
    createAsset: (id, payload) => api.post<EduRecord>(inst(id, "/assets"), payload),
    listCctvLinks: (id) => getList(api, inst(id, "/campus/cctv-links")),
    createCctvLink: (id, payload) => api.post<EduRecord>(inst(id, "/campus/cctv-links"), payload),
    deleteCctvLink: (id, linkId) => api.delete<EduRecord>(inst(id, `/campus/cctv-links/${linkId}`)),

    // 10. Student Welfare & Communication
    listNurseVisits: (id) => getList(api, inst(id, "/health/nurse-visits")),
    createNurseVisit: (id, payload) => api.post<EduRecord>(inst(id, "/health/nurse-visits"), payload),
    listHealthCheckups: (id) => getList(api, inst(id, "/health/checkups")),
    listDisciplineIncidents: (id) => getList(api, inst(id, "/discipline/incidents")),
    createDisciplineIncident: (id, payload) => api.post<EduRecord>(inst(id, "/discipline/incidents"), payload),
    listHouses: (id) => getList(api, inst(id, "/houses")),
    createHouse: (id, payload) => api.post<EduRecord>(inst(id, "/houses"), payload),
    getHouseLeaderboard: (id) => getList(api, inst(id, "/houses/leaderboard")),
    awardHousePoints: (id, payload) => api.post<EduRecord>(inst(id, "/houses/points"), payload),
    listPtmSlots: (id) => getList(api, inst(id, "/ptm/slots")),
    createPtmSlot: (id, payload) => api.post<EduRecord>(inst(id, "/ptm/slots"), payload),
    bookPtmSlot: (id, slotId, payload) => api.post<EduRecord>(inst(id, `/ptm/slots/${slotId}/book`), payload),
    listPtmBookings: (id) => getList(api, inst(id, "/ptm/bookings")),
    listComplaints: (id) => getList(api, inst(id, "/complaints")),
    createComplaint: (id, payload) => api.post<EduRecord>(inst(id, "/complaints"), payload),
    listSurveys: (id, audience) => getList(api, inst(id, "/surveys"), audience ? { audience } : undefined),
    createSurvey: (id, payload) => api.post<EduRecord>(inst(id, "/surveys"), payload),
    submitSurveyResponse: (id, surveyId, payload) => api.post<EduRecord>(inst(id, `/surveys/${surveyId}/responses`), payload),

    // 11. Ecosystem, Sports, Alumni & Placement
    listParentGroups: (id) => getList(api, inst(id, "/parent-groups")),
    createParentGroup: (id, payload) => api.post<EduRecord>(inst(id, "/parent-groups"), payload),
    listSportsLeagues: () => getList(api, "/education/sports/leagues"),
    listInstitutionEvents: (id) => getList(api, inst(id, "/events")),
    listMarketplaceListings: () => getList(api, "/education/marketplace/listings"),
    listAlumni: (id) => getList(api, inst(id, "/alumni")),
    listPlacementJobs: (id) => getList(api, inst(id, "/placement/jobs")),
    createPlacementJob: (id, payload) => api.post<EduRecord>(inst(id, "/placement/jobs"), payload),
    listEndowments: (id) => getList(api, inst(id, "/endowments")),

    // 12. Documents, Reports, RBAC, Integrations, Branding, Modules, Recovery
    listDocumentTemplates: (id) => getList(api, inst(id, "/documents/templates")),
    listGeneratedDocuments: (id) => getList(api, inst(id, "/documents")),
    listReportCatalog: (id) => getList(api, inst(id, "/report-center/catalog")),
    runReport: (id, code) => getObj(api, inst(id, `/report-center/${encodeURIComponent(code)}`)),
    getReportsOverview: (id) => getObj(api, inst(id, "/reports/overview")),
    getReportsAnalytics: (id) => getObj(api, inst(id, "/reports/analytics")),
    getMyAccess: (id) => api.get<EducationAccessState>(inst(id, "/access/me")),
    getAccessCatalogue: (id) => getObj(api, inst(id, "/access/catalogue")),
    setRolePermissions: (id, roleCode, permissions) => api.put<EduRecord>(inst(id, `/access/roles/${encodeURIComponent(roleCode)}/permissions`), { permissions }),
    resetRolePermissions: (id, roleCode) => api.post<EduRecord>(inst(id, `/access/roles/${encodeURIComponent(roleCode)}/reset`), {}),
    listAccessMembers: (id) => getList(api, inst(id, "/access/members")),
    assignMemberRoles: (id, userId, roles) => api.put<EduRecord>(inst(id, `/access/members/${userId}/roles`), { roles }),
    setMemberCampuses: (id, userId, branchIds) => api.put<EduRecord>(inst(id, `/access/members/${userId}/campuses`), { branchIds }),
    listAccessAudit: (id) => getList(api, inst(id, "/access/audit")),
    getEduSysConnector: (id) => getObj(api, inst(id, "/edusys/connector")),
    saveEduSysConnector: (id, payload) => api.put<EduRecord>(inst(id, "/edusys/connector"), payload),
    triggerEduSysSync: (id, payload = {}) => api.post<EduRecord>(inst(id, "/edusys/sync"), payload),
    listEduSysRuns: (id) => getList(api, inst(id, "/edusys/runs")),
    retryEduSysRun: (id, runId, payload = {}) => api.post<EduRecord>(inst(id, `/edusys/runs/${runId}/retry`), payload),
    listEduSysDeadLetters: (id) => getList(api, inst(id, "/edusys/dead-letters")),
    resolveEduSysDeadLetter: (id, deadLetterId, payload = {}) => api.post<EduRecord>(inst(id, `/edusys/dead-letters/${deadLetterId}/resolve`), payload),
    pauseEduSysConnector: (id) => api.post<EduRecord>(inst(id, "/edusys/pause"), {}),
    resumeEduSysConnector: (id) => api.post<EduRecord>(inst(id, "/edusys/resume"), {}),
    getModules: (id) => api.get<EducationModuleState>(inst(id, "/modules")),
    updateModuleOverrides: (id, overrides) => api.put<EducationModuleState>(inst(id, "/modules/overrides"), { overrides }),
    listSubscriptionPlans: () => getList(api, "/education/subscription-plans"),
    getSubscription: (id) => getObj(api, inst(id, "/subscription")),
    updateSubscription: (id, payload) => api.put<EduRecord>(inst(id, "/subscription"), payload),
    getBranding: (id) => getObj(api, inst(id, "/branding")),
    saveBranding: (id, payload) => api.put<EduRecord>(inst(id, "/branding"), payload),
    getPublicMicrosite: (code) => getObj(api, `/education/public/institutions/${encodeURIComponent(code)}/microsite`),
    listRecoveryBin: (id, status) => getList(api, inst(id, "/recovery-bin"), status ? { status } : undefined),
    archiveToRecoveryBin: (id, payload) => api.post<EduRecord>(inst(id, "/recovery-bin"), payload),
    restoreRecoveryItem: (id, itemId) => api.post<EduRecord>(inst(id, `/recovery-bin/${itemId}/restore`), {}),

    // 13. Parent & Student Self-Service Portals
    getParentDashboard: () => getObj(api, "/education/parents/me/dashboard"),
    getParentChildren: () => getList(api, "/education/parents/me/children"),
    getParentInbox: () => getList(api, "/education/parents/me/inbox"),
    sendParentMessage: (payload) => api.post<EduRecord>("/education/parents/me/messages", payload),
    getStudentDashboard: () => getObj(api, "/education/students/me/dashboard"),
    listEducationNotifications: (limit = 30) => getList(api, "/education/notifications/me", { limit }),
    markEducationNotificationRead: (notificationId) => api.post<EduRecord>(`/education/notifications/${notificationId}/read`, {}),

    // 14. Education Super Admin
    superAdminOverview: () => getObj(api, "/education/super-admin/overview"),
    superAdminInstitutions: (params) => getList(api, "/education/super-admin/institutions", params as Record<string, QueryValue> | undefined),
    superAdminVerifications: (status) => getList(api, "/education/super-admin/verifications", status ? { status } : undefined),
    superAdminReviewVerification: (verificationId, payload) => api.post<EduRecord>(`/education/super-admin/verifications/${verificationId}/review`, payload),
    superAdminGroups: () => getList(api, "/education/super-admin/groups"),
    superAdminCreateGroup: (payload) => api.post<EduRecord>("/education/super-admin/groups", payload),
    superAdminAttachInstitution: (groupId, institutionId) => api.post<EduRecord>(`/education/super-admin/groups/${groupId}/institutions/${institutionId}`, {}),
    superAdminGroupAnalytics: (groupId) => getObj(api, `/education/super-admin/groups/${groupId}/analytics`),
    superAdminModuleCatalog: () => getList(api, "/education/super-admin/modules"),
    superAdminTogglePlatformModule: (moduleCode, payload) => api.put<EduRecord>(`/education/super-admin/modules/${encodeURIComponent(moduleCode)}`, payload),
    superAdminSubscriptions: () => getList(api, "/education/super-admin/subscriptions"),
    superAdminUpdateSubscription: (institutionId, payload) => api.put<EduRecord>(`/education/super-admin/institutions/${institutionId}/subscription`, payload),
  };
}
