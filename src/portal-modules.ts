import type { ApiClient } from "./http";

export type PortalRecord = Record<string, unknown>;

export interface PortalModulesApi {
  // Resident: Visitors, Parcels, Vehicle Passes, Child Exit & Amenity Invites
  listMyVisitors(): Promise<PortalRecord[]>;
  listPendingVisitors(): Promise<PortalRecord[]>;
  preApproveVisitor(payload: PortalRecord): Promise<PortalRecord>;
  approveVisitor(id: number | string): Promise<PortalRecord>;
  rejectVisitor(id: number | string): Promise<PortalRecord>;
  listWhitelist(): Promise<PortalRecord[]>;
  addWhitelist(payload: PortalRecord): Promise<PortalRecord>;
  deleteWhitelist(id: number | string): Promise<void>;
  listParcels(): Promise<PortalRecord[]>;
  listVehicleHistory(): Promise<PortalRecord[]>;
  listVisitorVehiclePasses(): Promise<PortalRecord[]>;
  createVisitorVehiclePass(payload: PortalRecord): Promise<PortalRecord>;
  deleteVisitorVehiclePass(id: number | string): Promise<void>;
  getChildExitDashboard(): Promise<PortalRecord>;
  respondChildExit(requestId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listMyAmenityInvites(): Promise<PortalRecord[]>;
  respondAmenityInvite(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  getResidentEventsDashboard(): Promise<PortalRecord>;
  getResidentPassesSummary(): Promise<PortalRecord>;

  // Resident: Forum, Polls, Surveys & Family/Privacy
  listForumPosts(): Promise<PortalRecord[]>;
  createForumPost(payload: PortalRecord): Promise<PortalRecord>;
  likeForumPost(id: number | string): Promise<PortalRecord>;
  listForumComments(postId: number | string): Promise<PortalRecord[]>;
  createForumComment(postId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listPolls(): Promise<PortalRecord[]>;
  votePoll(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listSurveys(): Promise<PortalRecord[]>;
  submitSurveyResponse(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listFamilyMembers(): Promise<PortalRecord[]>;
  addFamilyMember(payload: PortalRecord): Promise<PortalRecord>;
  getPrivacySettings(): Promise<PortalRecord>;
  updatePrivacySettings(payload: PortalRecord): Promise<PortalRecord>;
  getMyPrivacyData(): Promise<PortalRecord>;
  listMyDataRightsRequests(): Promise<PortalRecord[]>;
  createDataRightsRequest(payload: PortalRecord): Promise<PortalRecord>;

  // Resident: Marketplace Extended, Auctions, Bazaar, Group Buying
  listMarketplaceDonations(): Promise<PortalRecord[]>;
  createMarketplaceDonation(payload: PortalRecord): Promise<PortalRecord>;
  listLostFoundItems(): Promise<PortalRecord[]>;
  createLostFoundItem(payload: PortalRecord): Promise<PortalRecord>;
  listMarketplaceGroupOrders(): Promise<PortalRecord[]>;
  createMarketplaceGroupOrder(payload: PortalRecord): Promise<PortalRecord>;
  listAuctions(): Promise<PortalRecord[]>;
  placeAuctionBid(auctionId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listBazaarEvents(): Promise<PortalRecord[]>;
  listBazaarStalls(eventId: number | string): Promise<PortalRecord[]>;
  listGroupBuyingDeals(): Promise<PortalRecord[]>;
  listMyGroupBuyingOrders(): Promise<PortalRecord[]>;
  listGroupBuyingDemand(): Promise<PortalRecord[]>;
  joinGroupBuyingDeal(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  createGroupBuyingDemand(payload: PortalRecord): Promise<PortalRecord>;
  upvoteGroupBuyingDemand(id: number | string): Promise<PortalRecord>;

  // Resident: Personal Finance & Wealth + Khata
  getPersonalFinanceDashboard(): Promise<PortalRecord>;
  listPersonalAccounts(): Promise<PortalRecord[]>;
  listPersonalBudgets(): Promise<PortalRecord[]>;
  createPersonalBudget(payload: PortalRecord): Promise<PortalRecord>;
  listPersonalTransactions(): Promise<PortalRecord[]>;
  createPersonalTransaction(payload: PortalRecord): Promise<PortalRecord>;
  listPersonalGoals(): Promise<PortalRecord[]>;
  createPersonalGoal(payload: PortalRecord): Promise<PortalRecord>;
  listFdProducts(): Promise<PortalRecord[]>;
  listMyFds(): Promise<PortalRecord[]>;
  bookFd(payload: PortalRecord): Promise<PortalRecord>;
  getGoldPrice(): Promise<PortalRecord>;
  getGoldHoldings(): Promise<PortalRecord[]>;
  buyGold(payload: PortalRecord): Promise<PortalRecord>;
  listMutualFunds(): Promise<PortalRecord[]>;
  getMutualFundHoldings(): Promise<PortalRecord[]>;
  investMutualFund(payload: PortalRecord): Promise<PortalRecord>;
  listLoanOffers(): Promise<PortalRecord[]>;
  listMyLoans(): Promise<PortalRecord[]>;
  listRechargeOperators(): Promise<PortalRecord[]>;
  initiateRecharge(payload: PortalRecord): Promise<PortalRecord>;
  listPersonalKhataParties(): Promise<PortalRecord[]>;
  createPersonalKhataParty(payload: PortalRecord): Promise<PortalRecord>;
  addKhataEntry(partyId: number | string, payload: PortalRecord): Promise<PortalRecord>;

  // Resident: Travel, Commute, Mobility, Movies & Experiences
  listCommuteRides(): Promise<PortalRecord[]>;
  listMyCommuteOffers(): Promise<PortalRecord[]>;
  listMyCommuteBookings(): Promise<PortalRecord[]>;
  offerCommuteRide(payload: PortalRecord): Promise<PortalRecord>;
  bookCommuteRide(id: number | string, payload?: PortalRecord): Promise<PortalRecord>;
  listActiveMobilityTrips(): Promise<PortalRecord[]>;
  listMobilityHistory(): Promise<PortalRecord[]>;
  bookMobilityTrip(payload: PortalRecord): Promise<PortalRecord>;
  listTrips(): Promise<PortalRecord[]>;
  listMyTripBookings(): Promise<PortalRecord[]>;
  bookTrip(id: number | string, payload?: PortalRecord): Promise<PortalRecord>;
  listMovies(): Promise<PortalRecord[]>;
  bookMovie(payload: PortalRecord): Promise<PortalRecord>;
  listExperiences(): Promise<PortalRecord[]>;
  listMyExperienceBookings(): Promise<PortalRecord[]>;
  bookExperience(payload: PortalRecord): Promise<PortalRecord>;

  // Resident: Health Consumer, HealthGuard, Emergency SOS, Home Services, Food & Sports
  listDoctors(): Promise<PortalRecord[]>;
  listUpcomingHealthCamps(): Promise<PortalRecord[]>;
  listMyAppointments(): Promise<PortalRecord[]>;
  bookAppointment(payload: PortalRecord): Promise<PortalRecord>;
  cancelAppointment(uuid: string): Promise<PortalRecord>;
  listMyLabHomeCollections(): Promise<PortalRecord[]>;
  bookLabHomeCollection(payload: PortalRecord): Promise<PortalRecord>;
  listMyAmbulanceRequests(): Promise<PortalRecord[]>;
  bookAmbulance(payload: PortalRecord): Promise<PortalRecord>;
  listMyPharmacyOrders(): Promise<PortalRecord[]>;
  listFamilyPatients(): Promise<PortalRecord[]>;
  getHealthGuardProfile(): Promise<PortalRecord>;
  updateHealthGuardProfile(payload: PortalRecord): Promise<PortalRecord>;
  listHealthGuardContacts(): Promise<PortalRecord[]>;
  addHealthGuardContact(payload: PortalRecord): Promise<PortalRecord>;
  triggerHealthGuardSos(payload: PortalRecord): Promise<PortalRecord>;
  listHealthGuardIncidents(): Promise<PortalRecord[]>;
  listMySosAlerts(): Promise<PortalRecord[]>;
  triggerSosAlert(payload: PortalRecord): Promise<PortalRecord>;
  listHomeServiceStaff(): Promise<PortalRecord[]>;
  listHomeServicePackages(): Promise<PortalRecord[]>;
  listHomeServiceJobs(): Promise<PortalRecord[]>;
  listMyInstaHelpBookings(): Promise<PortalRecord[]>;
  bookInstaHelp(payload: PortalRecord): Promise<PortalRecord>;
  listRestaurants(): Promise<PortalRecord[]>;
  listHomeChefs(): Promise<PortalRecord[]>;
  listPantryItems(): Promise<PortalRecord[]>;
  addPantryItem(payload: PortalRecord): Promise<PortalRecord>;
  listGroceryStores(): Promise<PortalRecord[]>;
  listGroceryProducts(): Promise<PortalRecord[]>;
  getSportsMeta(): Promise<PortalRecord>;
  listOpenTournaments(): Promise<PortalRecord[]>;
  listMySportsRegistrations(): Promise<PortalRecord[]>;
  registerSports(payload: PortalRecord): Promise<PortalRecord>;
  listMyCourtSubscriptions(): Promise<PortalRecord[]>;

  // Community Admin: Finance ERP, Maintenance, Governance, Access/Moderation
  getCfbosDashboardSummary(): Promise<PortalRecord>;
  listCfbosInvoices(): Promise<PortalRecord[]>;
  listCfbosBillingRuns(): Promise<PortalRecord[]>;
  generateCfbosBillingRun(payload: PortalRecord): Promise<PortalRecord>;
  listCfbosExpenses(): Promise<PortalRecord[]>;
  createCfbosExpense(payload: PortalRecord): Promise<PortalRecord>;
  listCheques(): Promise<PortalRecord[]>;
  createCheque(payload: PortalRecord): Promise<PortalRecord>;
  clearCheque(id: number | string): Promise<PortalRecord>;
  listUnmatchedTreasuryItems(): Promise<PortalRecord[]>;
  listTreasuryFunds(): Promise<PortalRecord[]>;
  listTdsChallans(): Promise<PortalRecord[]>;
  getTdsLiability(): Promise<PortalRecord>;
  listMaintenanceAssets(): Promise<PortalRecord[]>;
  getGeneratorOverview(): Promise<PortalRecord>;
  listGenerators(): Promise<PortalRecord[]>;
  getWaterMaintenanceOverview(): Promise<PortalRecord>;
  listWaterTanks(): Promise<PortalRecord[]>;
  listCommunityProjects(): Promise<PortalRecord[]>;
  createCommunityProject(payload: PortalRecord): Promise<PortalRecord>;
  listAmcContracts(): Promise<PortalRecord[]>;
  createAmcContract(payload: PortalRecord): Promise<PortalRecord>;
  listElections(): Promise<PortalRecord[]>;
  createElection(payload: PortalRecord): Promise<PortalRecord>;
  getBylaws(): Promise<PortalRecord>;
  updateBylaws(payload: PortalRecord): Promise<PortalRecord>;
  listAllPollsAdmin(): Promise<PortalRecord[]>;
  createPoll(payload: PortalRecord): Promise<PortalRecord>;
  closePoll(id: number | string): Promise<PortalRecord>;
  createSurvey(payload: PortalRecord): Promise<PortalRecord>;
  listJoinRequests(): Promise<PortalRecord[]>;
  approveJoinRequest(id: number | string): Promise<PortalRecord>;
  rejectJoinRequest(id: number | string): Promise<PortalRecord>;
  listModerationReports(): Promise<PortalRecord[]>;
  resolveModerationReport(id: number | string, payload?: PortalRecord): Promise<PortalRecord>;
  listRolePresets(): Promise<PortalRecord[]>;
  installRolePreset(name: string): Promise<PortalRecord>;
  getCommunitySettings(): Promise<PortalRecord>;
  updateCommunitySettings(payload: PortalRecord): Promise<PortalRecord>;
  bulkUploadMembers(payload: PortalRecord): Promise<PortalRecord>;

  // Operations App: CCTV, Guard Patrol, Child Security & Bus, Fleet, SOS
  listCctvCameras(): Promise<PortalRecord[]>;
  captureCameraSnapshot(id: number | string): Promise<PortalRecord>;
  listPatrolCheckpoints(): Promise<PortalRecord[]>;
  listPatrolLogs(): Promise<PortalRecord[]>;
  scanPatrolCheckpoint(payload: PortalRecord): Promise<PortalRecord>;
  getGuardPatrolSession(): Promise<PortalRecord>;
  updateGuardPatrolSession(payload: PortalRecord): Promise<PortalRecord>;
  getChildBusDashboard(): Promise<PortalRecord>;
  scanChildBusRfid(payload: PortalRecord): Promise<PortalRecord>;
  listSchoolBuses(): Promise<PortalRecord[]>;
  createSchoolBus(payload: PortalRecord): Promise<PortalRecord>;
  listSchoolBusRoutes(): Promise<PortalRecord[]>;
  listActiveSosAlerts(): Promise<PortalRecord[]>;
  acknowledgeSosAlert(id: number | string): Promise<PortalRecord>;
  resolveSosAlert(id: number | string): Promise<PortalRecord>;

  // Service Provider & Vendor Portals
  listProviderAmcPlans(providerId: number | string): Promise<PortalRecord[]>;
  createProviderAmcPlan(payload: PortalRecord): Promise<PortalRecord>;
  listProviderMaterials(providerId: number | string): Promise<PortalRecord[]>;
  createProviderMaterial(payload: PortalRecord): Promise<PortalRecord>;
  listVendorWorkOrders(): Promise<PortalRecord[]>;
  listVendorPayments(): Promise<PortalRecord[]>;
  getVendorGstProfile(): Promise<PortalRecord>;
  updateVendorGstProfile(payload: PortalRecord): Promise<PortalRecord>;
  listVendorGstInvoices(): Promise<PortalRecord[]>;
  createVendorGstInvoice(payload: PortalRecord): Promise<PortalRecord>;
  markVendorGstInvoicePaid(id: number | string): Promise<PortalRecord>;
  getVendorGstSummary(): Promise<PortalRecord>;
  listVendorKhataParties(): Promise<PortalRecord[]>;
  createVendorKhataParty(payload: PortalRecord): Promise<PortalRecord>;
  getVendorKhataStats(): Promise<PortalRecord>;
  listVendorBookings(): Promise<PortalRecord[]>;
  updateVendorBookingStatus(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listVendorServices(): Promise<PortalRecord[]>;
  listVendorGroupBuyDeals(): Promise<PortalRecord[]>;
  listVendorGroupBuyOrders(): Promise<PortalRecord[]>;
  listVendorGroupBuySettlements(): Promise<PortalRecord[]>;

  // Healthcare Portal
  listDoctorAppointments(): Promise<PortalRecord[]>;
  updateDoctorAppointmentStatus(uuid: string, payload: PortalRecord): Promise<PortalRecord>;
  listAdminDoctors(): Promise<PortalRecord[]>;
  verifyAdminDoctor(doctorId: number | string, verified: boolean): Promise<PortalRecord>;
  listHealthcareReferrals(): Promise<PortalRecord[]>;
  acceptHealthcareReferral(id: number | string): Promise<PortalRecord>;
  completeHealthcareReferral(id: number | string): Promise<PortalRecord>;
  listCaregiverConsents(): Promise<PortalRecord[]>;
  createCaregiverConsent(payload: PortalRecord): Promise<PortalRecord>;
  listHealthGuardAdminIncidents(): Promise<PortalRecord[]>;
  listHealthGuardAmbulances(): Promise<PortalRecord[]>;

  // Education Portal
  listEducationDisciplineIncidents(institutionId: number | string): Promise<PortalRecord[]>;
  createEducationDisciplineIncident(institutionId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listEducationFinanceDues(institutionId: number | string): Promise<PortalRecord[]>;
  getEducationFinanceSummary(institutionId: number | string): Promise<PortalRecord>;
  generateEducationCampusDues(institutionId: number | string, payload?: PortalRecord): Promise<PortalRecord>;
  listEducationPtmSlots(institutionId: number | string): Promise<PortalRecord[]>;
  createEducationPtmSlot(institutionId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listEducationComplaints(institutionId: number | string): Promise<PortalRecord[]>;

  // Sports Portal
  getAuctionCurrentPlayer(configId: number | string): Promise<PortalRecord>;
  listAuctionPlayers(configId: number | string): Promise<PortalRecord[]>;
  listAuctionTeams(configId: number | string): Promise<PortalRecord[]>;
  submitAuctionBid(payload: PortalRecord): Promise<PortalRecord>;
  markAuctionPlayerSold(payload: PortalRecord): Promise<PortalRecord>;
  passAuctionPlayer(playerId: number | string): Promise<PortalRecord>;
  undoAuctionAction(configId: number | string): Promise<PortalRecord>;
  listAllCourtSubscriptions(): Promise<PortalRecord[]>;
  listMySportsWaitlist(): Promise<PortalRecord[]>;
  listReferees(): Promise<PortalRecord[]>;
  createReferee(payload: PortalRecord): Promise<PortalRecord>;
  listSponsors(): Promise<PortalRecord[]>;
  createSponsor(payload: PortalRecord): Promise<PortalRecord>;
  listSportsMerchandise(): Promise<PortalRecord[]>;
  createSportsMerchandise(payload: PortalRecord): Promise<PortalRecord>;
  listSportsDeposits(): Promise<PortalRecord[]>;
  releaseSportsDeposit(id: number | string): Promise<PortalRecord>;

  // Workforce Portal HR Ops
  listHrPayrollRuns(orgId: number | string): Promise<PortalRecord[]>;
  createHrPayrollRun(orgId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  processHrPayrollRun(orgId: number | string, runId: number | string): Promise<PortalRecord>;
  approveHrPayrollRun(orgId: number | string, runId: number | string): Promise<PortalRecord>;
  publishHrPayrollRun(orgId: number | string, runId: number | string): Promise<PortalRecord>;
  listMyPayslips(): Promise<PortalRecord[]>;
  listHrLeaveRequests(orgId: number | string): Promise<PortalRecord[]>;
  approveHrLeaveRequest(id: number | string): Promise<PortalRecord>;
  rejectHrLeaveRequest(id: number | string): Promise<PortalRecord>;
  listHrPendingExpenses(orgId: number | string): Promise<PortalRecord[]>;
  approveHrExpenseClaim(orgId: number | string, claimId: number | string): Promise<PortalRecord>;
  listHrPendingTimesheets(orgId: number | string): Promise<PortalRecord[]>;
  approveHrTimesheet(timesheetId: number | string): Promise<PortalRecord>;
  listHrComplianceAlerts(orgId: number | string): Promise<PortalRecord[]>;
  generateHrComplianceAlerts(orgId: number | string): Promise<PortalRecord>;
  resolveHrComplianceAlert(orgId: number | string, alertId: number | string): Promise<PortalRecord>;
  listHrTimeguardAnomalies(orgId: number | string): Promise<PortalRecord[]>;
  resolveHrTimeguardAnomaly(orgId: number | string, anomalyId: number | string): Promise<PortalRecord>;
  listHrContractorAgencies(orgId: number | string): Promise<PortalRecord[]>;
  createHrContractorAgency(orgId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  listHrContractorWorkers(orgId: number | string): Promise<PortalRecord[]>;

  // Super Admin Portal
  provisionCommunity(payload: PortalRecord): Promise<PortalRecord>;
  getCommunityIsolationStatus(id: number | string): Promise<PortalRecord>;
  getCommunityPilotConfig(communityId: number | string): Promise<PortalRecord>;
  updateCommunityPilotConfig(communityId: number | string, payload: PortalRecord): Promise<PortalRecord>;
  getPilotKpis(): Promise<PortalRecord>;
  listEmailTemplates(): Promise<PortalRecord[]>;
  createEmailTemplate(payload: PortalRecord): Promise<PortalRecord>;
  deleteEmailTemplate(id: number | string): Promise<void>;
  getSmsDashboard(): Promise<PortalRecord>;
  listSmsMessages(): Promise<PortalRecord[]>;
  retrySmsMessage(id: number | string): Promise<PortalRecord>;
  listAutomationRules(): Promise<PortalRecord[]>;
  updateAutomationRule(id: number | string, payload: PortalRecord): Promise<PortalRecord>;
  getCentralFinanceSummary(): Promise<PortalRecord>;
  listAdminDataRights(): Promise<PortalRecord[]>;
  processAdminDataRight(id: number | string, payload?: PortalRecord): Promise<PortalRecord>;
  listPartnerKeys(): Promise<PortalRecord[]>;
  rotatePartnerKeys(payload?: PortalRecord): Promise<PortalRecord>;
  listPartnerDeprecationLaggards(): Promise<PortalRecord[]>;

  // Resident Insurance, UPI & AI Chat
  listInsuranceCatalogue(): Promise<PortalRecord[]>;
  listInsurancePolicies(): Promise<PortalRecord[]>;
  addInsurancePolicy(payload: PortalRecord): Promise<PortalRecord>;
  listInsuranceConsents(): Promise<PortalRecord[]>;
  grantInsuranceConsent(payload: PortalRecord): Promise<PortalRecord>;
  withdrawInsuranceConsent(id: number | string): Promise<PortalRecord>;
  requestInsuranceQuote(payload: PortalRecord): Promise<PortalRecord>;
  listClaimsAssistance(): Promise<PortalRecord[]>;
  createClaimAssistance(payload: PortalRecord): Promise<PortalRecord>;
  listGroupEnquiries(): Promise<PortalRecord[]>;
  createGroupEnquiry(payload: PortalRecord): Promise<PortalRecord>;
  listMyPaymentTransactions(): Promise<PortalRecord[]>;
  sendAiChat(message: string, conversationId?: number): Promise<PortalRecord>;

  // Household & Daily Help
  getMyHousehold(): Promise<PortalRecord>;
  listHouseholdVehicles(): Promise<PortalRecord[]>;
  addHouseholdVehicle(payload: PortalRecord): Promise<PortalRecord>;
  deleteHouseholdVehicle(vehicleId: number | string): Promise<void>;
  listMyHouseholdStaff(): Promise<PortalRecord[]>;
  getDailyHelpAttendanceHistory(staffUuid?: string): Promise<PortalRecord[]>;
  settleDailyHelpSalary(payload: PortalRecord): Promise<PortalRecord>;

  // Operations Terminals: Intercom, Matrix, Devices/Lobby & Bus Crew
  listIntercomDevices(): Promise<PortalRecord[]>;
  listIntercomCalls(): Promise<PortalRecord[]>;
  initiateIntercomCall(payload: PortalRecord): Promise<PortalRecord>;
  unlockIntercomDevice(deviceId: number | string): Promise<PortalRecord>;
  evaluateOemWakeup(payload: PortalRecord): Promise<PortalRecord>;
  runFamilyRace(payload: PortalRecord): Promise<PortalRecord>;
  listCommunityDevices(): Promise<PortalRecord[]>;
  registerCommunityDevice(payload: PortalRecord): Promise<PortalRecord>;
  approveCommunityDevice(id: number | string): Promise<PortalRecord>;
  toggleCommunityDeviceBlocked(id: number | string, blocked: boolean): Promise<PortalRecord>;
  getDeviceDisplayFeed(): Promise<PortalRecord>;
  listCrewBuses(): Promise<PortalRecord[]>;
  getCrewBus(busId: number | string): Promise<PortalRecord>;
  startCrewTrip(busId: number | string, direction: string): Promise<PortalRecord>;
  endCrewTrip(busId: number | string): Promise<PortalRecord>;
  markCrewChild(busId: number | string, childId: number | string, mark: string): Promise<PortalRecord>;

  // Event Admin Venues, Tasks & Volunteers
  listEventVenues(): Promise<PortalRecord[]>;
  createEventVenue(payload: PortalRecord): Promise<PortalRecord>;
  deleteEventVenue(id: number | string): Promise<void>;
  listEventTasks(): Promise<PortalRecord[]>;
  createEventTask(payload: PortalRecord): Promise<PortalRecord>;
  toggleEventTask(id: number | string): Promise<PortalRecord>;
  listEventVolunteers(): Promise<PortalRecord[]>;
  createEventVolunteer(payload: PortalRecord): Promise<PortalRecord>;
  checkInEventVolunteer(id: number | string): Promise<PortalRecord>;
}

function asArray(value: unknown): PortalRecord[] {
  if (Array.isArray(value)) {
    return value as PortalRecord[];
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items as PortalRecord[];
    if (Array.isArray(obj.content)) return obj.content as PortalRecord[];
    if (Array.isArray(obj.records)) return obj.records as PortalRecord[];
    if (Array.isArray(obj.data)) return obj.data as PortalRecord[];
  }
  return [];
}

async function getList(api: ApiClient, path: string): Promise<PortalRecord[]> {
  const res = await api.get<unknown>(path);
  return asArray(res);
}

async function getObj(api: ApiClient, path: string): Promise<PortalRecord> {
  const res = await api.get<unknown>(path);
  return res && typeof res === "object" ? (res as PortalRecord) : {};
}

export function createPortalModulesApi(api: ApiClient): PortalModulesApi {
  return {
    // Resident Visitors, Parcels, Vehicles, Child Exit, Amenity Invites
    listMyVisitors: () => getList(api, "/visitors/mine"),
    listPendingVisitors: () => getList(api, "/visitors/pending"),
    preApproveVisitor: (payload) => api.post<PortalRecord>("/visitors/pre-approve", payload),
    approveVisitor: (id) => api.put<PortalRecord>(`/visitors/${id}/approve`, {}),
    rejectVisitor: (id) => api.put<PortalRecord>(`/visitors/${id}/reject`, {}),
    listWhitelist: () => getList(api, "/visitors/whitelist"),
    addWhitelist: (payload) => api.post<PortalRecord>("/visitors/whitelist", payload),
    deleteWhitelist: (id) => api.delete<void>(`/visitors/whitelist/${id}`),
    listParcels: () => getList(api, "/parcels"),
    listVehicleHistory: () => getList(api, "/resident/vehicles/history"),
    listVisitorVehiclePasses: () => getList(api, "/vehicles/visitor-passes"),
    createVisitorVehiclePass: (payload) => api.post<PortalRecord>("/vehicles/visitor-passes", payload),
    deleteVisitorVehiclePass: (id) => api.delete<void>(`/vehicles/visitor-passes/${id}`),
    getChildExitDashboard: () => getObj(api, "/child-security/exit/dashboard"),
    respondChildExit: (requestId, payload) => api.post<PortalRecord>(`/child-security/exit/${requestId}/respond`, payload),
    listMyAmenityInvites: () => getList(api, "/amenity-access/invites/mine"),
    respondAmenityInvite: (id, payload) => api.put<PortalRecord>(`/amenity-access/invites/${id}/respond`, payload),
    getResidentEventsDashboard: () => getObj(api, "/events/user-dashboard"),
    getResidentPassesSummary: () => getObj(api, "/events/user-dashboard/passes-summary"),

    // Resident Forum, Polls, Surveys, Family & Privacy
    listForumPosts: () => getList(api, "/forum/posts"),
    createForumPost: (payload) => api.post<PortalRecord>("/forum/posts", payload),
    likeForumPost: (id) => api.post<PortalRecord>(`/forum/posts/${id}/like`, {}),
    listForumComments: (postId) => getList(api, `/forum/posts/${postId}/comments`),
    createForumComment: (postId, payload) => api.post<PortalRecord>(`/forum/posts/${postId}/comments`, payload),
    listPolls: () => getList(api, "/polls"),
    votePoll: (id, payload) => api.post<PortalRecord>(`/polls/${id}/vote`, payload),
    listSurveys: () => getList(api, "/surveys"),
    submitSurveyResponse: (id, payload) => api.post<PortalRecord>(`/surveys/${id}/responses`, payload),
    listFamilyMembers: () => getList(api, "/users/family-members"),
    addFamilyMember: (payload) => api.post<PortalRecord>("/users/family-members", payload),
    getPrivacySettings: () => getObj(api, "/privacy/settings"),
    updatePrivacySettings: (payload) => api.put<PortalRecord>("/privacy/settings", payload),
    getMyPrivacyData: () => getObj(api, "/privacy/my-data"),
    listMyDataRightsRequests: () => getList(api, "/data-rights/my-requests"),
    createDataRightsRequest: (payload) => api.post<PortalRecord>("/data-rights/request", payload),

    // Resident Marketplace Extended
    listMarketplaceDonations: () => getList(api, "/marketplace/donations"),
    createMarketplaceDonation: (payload) => api.post<PortalRecord>("/marketplace/donations", payload),
    listLostFoundItems: () => getList(api, "/marketplace/lost-and-found"),
    createLostFoundItem: (payload) => api.post<PortalRecord>("/marketplace/lost-and-found", payload),
    listMarketplaceGroupOrders: () => getList(api, "/marketplace/group-orders"),
    createMarketplaceGroupOrder: (payload) => api.post<PortalRecord>("/marketplace/group-orders", payload),
    listAuctions: () => getList(api, "/auctions"),
    placeAuctionBid: (auctionId, payload) => api.post<PortalRecord>(`/auctions/${auctionId}/bids`, payload),
    listBazaarEvents: () => getList(api, "/market/events"),
    listBazaarStalls: (eventId) => getList(api, `/market/events/${eventId}/stalls`),
    listGroupBuyingDeals: () => getList(api, "/group-buying/deals"),
    listMyGroupBuyingOrders: () => getList(api, "/group-buying/my-orders"),
    listGroupBuyingDemand: () => getList(api, "/group-buying/demand"),
    joinGroupBuyingDeal: (id, payload) => api.post<PortalRecord>(`/group-buying/deals/${id}/join`, payload),
    createGroupBuyingDemand: (payload) => api.post<PortalRecord>("/group-buying/demand", payload),
    upvoteGroupBuyingDemand: (id) => api.post<PortalRecord>(`/group-buying/demand/${id}/upvote`, {}),

    // Resident Personal Finance
    getPersonalFinanceDashboard: () => getObj(api, "/v1/personal-finance/dashboard"),
    listPersonalAccounts: () => getList(api, "/v1/personal-finance/accounts"),
    listPersonalBudgets: () => getList(api, "/v1/personal-finance/budgets"),
    createPersonalBudget: (payload) => api.post<PortalRecord>("/v1/personal-finance/budgets", payload),
    listPersonalTransactions: () => getList(api, "/v1/personal-finance/transactions"),
    createPersonalTransaction: (payload) => api.post<PortalRecord>("/v1/personal-finance/transactions", payload),
    listPersonalGoals: () => getList(api, "/v1/personal-finance/goals"),
    createPersonalGoal: (payload) => api.post<PortalRecord>("/v1/personal-finance/goals", payload),
    listFdProducts: () => getList(api, "/v1/fd/products"),
    listMyFds: () => getList(api, "/v1/fd/my-fds"),
    bookFd: (payload) => api.post<PortalRecord>("/v1/fd/book", payload),
    getGoldPrice: () => getObj(api, "/v1/gold/price"),
    getGoldHoldings: () => getList(api, "/v1/gold/holdings"),
    buyGold: (payload) => api.post<PortalRecord>("/v1/gold/buy", payload),
    listMutualFunds: () => getList(api, "/v1/mf/funds"),
    getMutualFundHoldings: () => getList(api, "/v1/mf/holdings"),
    investMutualFund: (payload) => api.post<PortalRecord>("/v1/mf/invest", payload),
    listLoanOffers: () => getList(api, "/v1/loans/offers"),
    listMyLoans: () => getList(api, "/v1/loans/my-loans"),
    listRechargeOperators: () => getList(api, "/v1/recharge/operators"),
    initiateRecharge: (payload) => api.post<PortalRecord>("/v1/recharge/initiate", payload),
    listPersonalKhataParties: () => getList(api, "/khata/personal/parties"),
    createPersonalKhataParty: (payload) => api.post<PortalRecord>("/khata/personal/parties", payload),
    addKhataEntry: (partyId, payload) => api.post<PortalRecord>(`/khata/parties/${partyId}/entries`, payload),

    // Resident Travel, Commute, Mobility, Movies & Experiences
    listCommuteRides: () => getList(api, "/commute/rides"),
    listMyCommuteOffers: () => getList(api, "/commute/rides/my-offers"),
    listMyCommuteBookings: () => getList(api, "/commute/rides/my-bookings"),
    offerCommuteRide: (payload) => api.post<PortalRecord>("/commute/rides", payload),
    bookCommuteRide: (id, payload = {}) => api.post<PortalRecord>(`/commute/rides/${id}/book`, payload),
    listActiveMobilityTrips: () => getList(api, "/mobility/trips/active"),
    listMobilityHistory: () => getList(api, "/mobility/trips/history"),
    bookMobilityTrip: (payload) => api.post<PortalRecord>("/mobility/trips", payload),
    listTrips: () => getList(api, "/trips"),
    listMyTripBookings: () => getList(api, "/trips/my-bookings"),
    bookTrip: (id, payload = {}) => api.post<PortalRecord>(`/trips/${id}/book`, payload),
    listMovies: () => getList(api, "/v1/movies"),
    bookMovie: (payload) => api.post<PortalRecord>("/v1/movies/book", payload),
    listExperiences: () => getList(api, "/v1/experiences"),
    listMyExperienceBookings: () => getList(api, "/v1/experiences/my-bookings"),
    bookExperience: (payload) => api.post<PortalRecord>("/v1/experiences/book", payload),

    // Resident Health Consumer, HealthGuard, Emergency SOS, Home Services, Food & Sports
    listDoctors: () => getList(api, "/health/doctors"),
    listUpcomingHealthCamps: () => getList(api, "/health/camps/upcoming"),
    listMyAppointments: () => getList(api, "/health/appointments/my"),
    bookAppointment: (payload) => api.post<PortalRecord>("/health/appointments", payload),
    cancelAppointment: (uuid) => api.put<PortalRecord>(`/health/appointments/${uuid}/cancel`, {}),
    listMyLabHomeCollections: () => getList(api, "/health/labs/home-collection/my"),
    bookLabHomeCollection: (payload) => api.post<PortalRecord>("/health/labs/home-collection/book", payload),
    listMyAmbulanceRequests: () => getList(api, "/health/ambulance/my"),
    bookAmbulance: (payload) => api.post<PortalRecord>("/health/ambulance/book", payload),
    listMyPharmacyOrders: () => getList(api, "/health/pharmacy/orders/my"),
    listFamilyPatients: () => getList(api, "/health/patients/family"),
    getHealthGuardProfile: () => getObj(api, "/healthguard/profile"),
    updateHealthGuardProfile: (payload) => api.put<PortalRecord>("/healthguard/profile", payload),
    listHealthGuardContacts: () => getList(api, "/healthguard/contacts"),
    addHealthGuardContact: (payload) => api.post<PortalRecord>("/healthguard/contacts", payload),
    triggerHealthGuardSos: (payload) => api.post<PortalRecord>("/healthguard/sos", payload),
    listHealthGuardIncidents: () => getList(api, "/healthguard/incidents"),
    listMySosAlerts: () => getList(api, "/emergency/sos/my"),
    triggerSosAlert: (payload) => api.post<PortalRecord>("/emergency/sos/trigger", payload),
    listHomeServiceStaff: () => getList(api, "/v1/home-services/staff"),
    listHomeServicePackages: () => getList(api, "/v1/home-services/packages"),
    listHomeServiceJobs: () => getList(api, "/v1/home-services/jobs"),
    listMyInstaHelpBookings: () => getList(api, "/v1/insta-help/bookings/my"),
    bookInstaHelp: (payload) => api.post<PortalRecord>("/v1/insta-help/bookings", payload),
    listRestaurants: () => getList(api, "/food/restaurants"),
    listHomeChefs: () => getList(api, "/food/home-chefs"),
    listPantryItems: () => getList(api, "/v1/food/pantry/items"),
    addPantryItem: (payload) => api.post<PortalRecord>("/v1/food/pantry/items", payload),
    listGroceryStores: () => getList(api, "/v1/food/grocery/stores"),
    listGroceryProducts: () => getList(api, "/v1/food/grocery/products"),
    getSportsMeta: () => getObj(api, "/sports/meta"),
    listOpenTournaments: () => getList(api, "/sports/tournaments/open"),
    listMySportsRegistrations: () => getList(api, "/sports/registrations/mine"),
    registerSports: (payload) => api.post<PortalRecord>("/sports/register", payload),
    listMyCourtSubscriptions: () => getList(api, "/sports-ops/subscriptions/my"),

    // Community Admin
    getCfbosDashboardSummary: () => getObj(api, "/cfbos/dashboard/summary"),
    listCfbosInvoices: () => getList(api, "/cfbos/invoices"),
    listCfbosBillingRuns: () => getList(api, "/cfbos/billing/runs"),
    generateCfbosBillingRun: (payload) => api.post<PortalRecord>("/cfbos/billing/runs/generate", payload),
    listCfbosExpenses: () => getList(api, "/cfbos/expenses"),
    createCfbosExpense: (payload) => api.post<PortalRecord>("/cfbos/expenses", payload),
    listCheques: () => getList(api, "/finance/cheques"),
    createCheque: (payload) => api.post<PortalRecord>("/finance/cheques", payload),
    clearCheque: (id) => api.put<PortalRecord>(`/finance/cheques/${id}/clear`, {}),
    listUnmatchedTreasuryItems: () => getList(api, "/finance/treasury/reconciliation/unmatched"),
    listTreasuryFunds: () => getList(api, "/finance/funds/accounts"),
    listTdsChallans: () => getList(api, "/finance/tds/challans"),
    getTdsLiability: () => getObj(api, "/finance/tds/liability"),
    listMaintenanceAssets: () => getList(api, "/inventory/maintenance"),
    getGeneratorOverview: () => getObj(api, "/v1/generator-maintenance/overview"),
    listGenerators: () => getList(api, "/v1/generator-maintenance/generators"),
    getWaterMaintenanceOverview: () => getObj(api, "/v1/water-maintenance/overview"),
    listWaterTanks: () => getList(api, "/v1/water-maintenance/tanks"),
    listCommunityProjects: () => getList(api, "/projects"),
    createCommunityProject: (payload) => api.post<PortalRecord>("/projects", payload),
    listAmcContracts: () => getList(api, "/amc"),
    createAmcContract: (payload) => api.post<PortalRecord>("/amc", payload),
    listElections: () => getList(api, "/governance/elections"),
    createElection: (payload) => api.post<PortalRecord>("/governance/elections", payload),
    getBylaws: () => getObj(api, "/governance/bylaws"),
    updateBylaws: (payload) => api.put<PortalRecord>("/governance/bylaws", payload),
    listAllPollsAdmin: () => getList(api, "/polls/all"),
    createPoll: (payload) => api.post<PortalRecord>("/polls", payload),
    closePoll: (id) => api.put<PortalRecord>(`/polls/${id}/close`, {}),
    createSurvey: (payload) => api.post<PortalRecord>("/surveys", payload),
    listJoinRequests: () => getList(api, "/admin/join-requests"),
    approveJoinRequest: (id) => api.post<PortalRecord>(`/admin/join-requests/${id}/approve`, {}),
    rejectJoinRequest: (id) => api.post<PortalRecord>(`/admin/join-requests/${id}/reject`, {}),
    listModerationReports: () => getList(api, "/admin/reports"),
    resolveModerationReport: (id, payload = {}) => api.put<PortalRecord>(`/admin/reports/${id}/resolve`, payload),
    listRolePresets: () => getList(api, "/roles/presets"),
    installRolePreset: (name) => api.post<PortalRecord>(`/roles/presets/${encodeURIComponent(name)}/install`, {}),
    getCommunitySettings: () => getObj(api, "/admin/community/settings"),
    updateCommunitySettings: (payload) => api.put<PortalRecord>("/admin/community/settings", payload),
    bulkUploadMembers: (payload) => api.post<PortalRecord>("/admin/members/bulk-upload", payload),

    // Operations App
    listCctvCameras: () => getList(api, "/cctv/cameras"),
    captureCameraSnapshot: (id) => api.post<PortalRecord>(`/cctv/cameras/${id}/snapshot`, {}),
    listPatrolCheckpoints: () => getList(api, "/safety/patrol/checkpoints"),
    listPatrolLogs: () => getList(api, "/safety/patrol/logs"),
    scanPatrolCheckpoint: (payload) => api.post<PortalRecord>("/safety/patrol/scan", payload),
    getGuardPatrolSession: () => getObj(api, "/guard/patrol/session"),
    updateGuardPatrolSession: (payload) => api.post<PortalRecord>("/guard/patrol/session", payload),
    getChildBusDashboard: () => getObj(api, "/child-security/bus/dashboard"),
    scanChildBusRfid: (payload) => api.post<PortalRecord>("/child-security/bus/rfid-scan", payload),
    listSchoolBuses: () => getList(api, "/school-bus/admin/buses"),
    createSchoolBus: (payload) => api.post<PortalRecord>("/school-bus/admin/buses", payload),
    listSchoolBusRoutes: () => getList(api, "/school-bus/routes"),
    listActiveSosAlerts: () => getList(api, "/emergency/sos/active"),
    acknowledgeSosAlert: (id) => api.post<PortalRecord>(`/emergency/sos/${id}/acknowledge`, {}),
    resolveSosAlert: (id) => api.post<PortalRecord>(`/emergency/sos/${id}/resolve`, {}),

    // Service Provider & Vendor
    listProviderAmcPlans: (providerId) => getList(api, `/v1/service-platform/amc/plans/provider/${providerId}`),
    createProviderAmcPlan: (payload) => api.post<PortalRecord>("/v1/service-platform/amc/plans", payload),
    listProviderMaterials: (providerId) => getList(api, `/v1/service-platform/materials/provider/${providerId}`),
    createProviderMaterial: (payload) => api.post<PortalRecord>("/v1/service-platform/materials", payload),
    listVendorWorkOrders: () => getList(api, "/vendor/work-orders"),
    listVendorPayments: () => getList(api, "/vendor/payments"),
    getVendorGstProfile: () => getObj(api, "/vendor/gst/profile"),
    updateVendorGstProfile: (payload) => api.put<PortalRecord>("/vendor/gst/profile", payload),
    listVendorGstInvoices: () => getList(api, "/vendor/gst/invoices"),
    createVendorGstInvoice: (payload) => api.post<PortalRecord>("/vendor/gst/invoices", payload),
    markVendorGstInvoicePaid: (id) => api.post<PortalRecord>(`/vendor/gst/invoices/${id}/paid`, {}),
    getVendorGstSummary: () => getObj(api, "/vendor/gst/summary"),
    listVendorKhataParties: () => getList(api, "/khata/vendor/parties"),
    createVendorKhataParty: (payload) => api.post<PortalRecord>("/khata/vendor/parties", payload),
    getVendorKhataStats: () => getObj(api, "/khata/vendor/stats"),
    listVendorBookings: () => getList(api, "/vendor/bookings/mine"),
    updateVendorBookingStatus: (id, payload) => api.put<PortalRecord>(`/vendor/bookings/${id}/status`, payload),
    listVendorServices: () => getList(api, "/vendor/services"),
    listVendorGroupBuyDeals: () => getList(api, "/group-buying/vendor/deals"),
    listVendorGroupBuyOrders: () => getList(api, "/group-buying/vendor/orders"),
    listVendorGroupBuySettlements: () => getList(api, "/group-buying/vendor/settlements"),

    // Healthcare Portal
    listDoctorAppointments: () => getList(api, "/health/doctor/appointments"),
    updateDoctorAppointmentStatus: (uuid, payload) => api.put<PortalRecord>(`/health/doctor/appointments/${uuid}/status`, payload),
    listAdminDoctors: () => getList(api, "/health/admin/doctors"),
    verifyAdminDoctor: (doctorId, verified) => api.put<PortalRecord>(`/health/admin/doctors/${doctorId}/verified`, { verified }),
    listHealthcareReferrals: () => getList(api, "/healthcare/referrals"),
    acceptHealthcareReferral: (id) => api.put<PortalRecord>(`/healthcare/referrals/${id}/accept`, {}),
    completeHealthcareReferral: (id) => api.put<PortalRecord>(`/healthcare/referrals/${id}/complete`, {}),
    listCaregiverConsents: () => getList(api, "/healthcare/caregiver-consents"),
    createCaregiverConsent: (payload) => api.post<PortalRecord>("/healthcare/caregiver-consents", payload),
    listHealthGuardAdminIncidents: () => getList(api, "/healthguard/admin/incidents"),
    listHealthGuardAmbulances: () => getList(api, "/healthguard/ambulance/all"),

    // Education Portal
    listEducationDisciplineIncidents: (institutionId) => getList(api, `/education/institutions/${institutionId}/discipline/incidents`),
    createEducationDisciplineIncident: (institutionId, payload) => api.post<PortalRecord>(`/education/institutions/${institutionId}/discipline/incidents`, payload),
    listEducationFinanceDues: (institutionId) => getList(api, `/education/institutions/${institutionId}/finance/dues`),
    getEducationFinanceSummary: (institutionId) => getObj(api, `/education/institutions/${institutionId}/finance/reports/summary`),
    generateEducationCampusDues: (institutionId, payload = {}) => api.post<PortalRecord>(`/education/institutions/${institutionId}/finance/generate-campus-dues`, payload),
    listEducationPtmSlots: (institutionId) => getList(api, `/education/institutions/${institutionId}/ptm/slots`),
    createEducationPtmSlot: (institutionId, payload) => api.post<PortalRecord>(`/education/institutions/${institutionId}/ptm/slots`, payload),
    listEducationComplaints: (institutionId) => getList(api, `/education/institutions/${institutionId}/complaints`),

    // Sports Portal
    getAuctionCurrentPlayer: (configId) => getObj(api, `/auction/live/${configId}/current-player`),
    listAuctionPlayers: (configId) => getList(api, `/auction/live/${configId}/players`),
    listAuctionTeams: (configId) => getList(api, `/auction/live/${configId}/teams`),
    submitAuctionBid: (payload) => api.post<PortalRecord>("/auction/live/bid", payload),
    markAuctionPlayerSold: (payload) => api.post<PortalRecord>("/auction/live/sold", payload),
    passAuctionPlayer: (playerId) => api.post<PortalRecord>(`/auction/live/${playerId}/pass`, {}),
    undoAuctionAction: (configId) => api.post<PortalRecord>(`/auction/live/${configId}/undo`, {}),
    listAllCourtSubscriptions: () => getList(api, "/sports-ops/subscriptions"),
    listMySportsWaitlist: () => getList(api, "/sports-ops/waitlist/my"),
    listReferees: () => getList(api, "/sports-ops/referees"),
    createReferee: (payload) => api.post<PortalRecord>("/sports-ops/referees", payload),
    listSponsors: () => getList(api, "/sports-ops/sponsors"),
    createSponsor: (payload) => api.post<PortalRecord>("/sports-ops/sponsors", payload),
    listSportsMerchandise: () => getList(api, "/sports-ops/merchandise"),
    createSportsMerchandise: (payload) => api.post<PortalRecord>("/sports-ops/merchandise", payload),
    listSportsDeposits: () => getList(api, "/sports-ops/deposits"),
    releaseSportsDeposit: (id) => api.put<PortalRecord>(`/sports-ops/deposits/${id}/release`, {}),

    // Workforce Portal HR Ops
    listHrPayrollRuns: (orgId) => getList(api, `/v1/hr/payroll/organizations/${orgId}/runs`),
    createHrPayrollRun: (orgId, payload) => api.post<PortalRecord>(`/v1/hr/payroll/organizations/${orgId}/runs`, payload),
    processHrPayrollRun: (orgId, runId) => api.post<PortalRecord>(`/v1/hr/payroll/organizations/${orgId}/runs/${runId}/process`, {}),
    approveHrPayrollRun: (orgId, runId) => api.post<PortalRecord>(`/v1/hr/payroll/organizations/${orgId}/runs/${runId}/approve`, {}),
    publishHrPayrollRun: (orgId, runId) => api.post<PortalRecord>(`/v1/hr/payroll/organizations/${orgId}/runs/${runId}/publish`, {}),
    listMyPayslips: () => getList(api, "/v1/hr/payroll/my-payslips"),
    listHrLeaveRequests: (orgId) => getList(api, `/v1/hr/leaves/organizations/${orgId}/requests`),
    approveHrLeaveRequest: (id) => api.post<PortalRecord>(`/v1/hr/leaves/${id}/approve`, {}),
    rejectHrLeaveRequest: (id) => api.post<PortalRecord>(`/v1/hr/leaves/${id}/reject`, {}),
    listHrPendingExpenses: (orgId) => getList(api, `/v1/hr/expenses/organizations/${orgId}/pending`),
    approveHrExpenseClaim: (orgId, claimId) => api.post<PortalRecord>(`/v1/hr/expenses/organizations/${orgId}/claims/${claimId}/approve`, {}),
    listHrPendingTimesheets: (orgId) => getList(api, `/v1/hr/timesheets/organizations/${orgId}/pending`),
    approveHrTimesheet: (timesheetId) => api.post<PortalRecord>(`/v1/hr/timesheets/${timesheetId}/approve`, {}),
    listHrComplianceAlerts: (orgId) => getList(api, `/v1/hr/compliance/organizations/${orgId}/alerts`),
    generateHrComplianceAlerts: (orgId) => api.post<PortalRecord>(`/v1/hr/compliance/organizations/${orgId}/alerts/generate`, {}),
    resolveHrComplianceAlert: (orgId, alertId) => api.put<PortalRecord>(`/v1/hr/compliance/organizations/${orgId}/alerts/${alertId}/resolve`, {}),
    listHrTimeguardAnomalies: (orgId) => getList(api, `/v1/hr/timeguard/${orgId}/anomalies`),
    resolveHrTimeguardAnomaly: (orgId, anomalyId) => api.post<PortalRecord>(`/v1/hr/timeguard/${orgId}/anomalies/${anomalyId}/resolve`, {}),
    listHrContractorAgencies: (orgId) => getList(api, `/v1/hr/contractors/${orgId}/agencies`),
    createHrContractorAgency: (orgId, payload) => api.post<PortalRecord>(`/v1/hr/contractors/${orgId}/agencies`, payload),
    listHrContractorWorkers: (orgId) => getList(api, `/v1/hr/contractors/${orgId}/workers`),

    // Super Admin
    provisionCommunity: (payload) => api.post<PortalRecord>("/communities/provision", payload),
    getCommunityIsolationStatus: (id) => getObj(api, `/communities/${id}/isolation-status`),
    getCommunityPilotConfig: (communityId) => getObj(api, `/communities/${communityId}/pilot-config`),
    updateCommunityPilotConfig: (communityId, payload) => api.put<PortalRecord>(`/communities/${communityId}/pilot-config`, payload),
    getPilotKpis: () => getObj(api, "/admin/analytics/pilot-kpis"),
    listEmailTemplates: () => getList(api, "/email/templates"),
    createEmailTemplate: (payload) => api.post<PortalRecord>("/email/templates", payload),
    deleteEmailTemplate: (id) => api.delete<void>(`/email/templates/${id}`),
    getSmsDashboard: () => getObj(api, "/v1/admin/sms/dashboard"),
    listSmsMessages: () => getList(api, "/v1/admin/sms/messages"),
    retrySmsMessage: (id) => api.post<PortalRecord>(`/v1/admin/sms/messages/${id}/retry`, {}),
    listAutomationRules: () => getList(api, "/automation/rules"),
    updateAutomationRule: (id, payload) => api.put<PortalRecord>(`/automation/rules/${id}`, payload),
    getCentralFinanceSummary: () => getObj(api, "/finance/central/summary"),
    listAdminDataRights: () => getList(api, "/privacy/admin/data-rights"),
    processAdminDataRight: (id, payload = {}) => api.post<PortalRecord>(`/privacy/admin/data-rights/${id}/process`, payload),
    listPartnerKeys: () => getList(api, "/v1/partners/keys"),
    rotatePartnerKeys: (payload = {}) => api.post<PortalRecord>("/v1/partners/keys/rotate", payload),
    listPartnerDeprecationLaggards: () => getList(api, "/v1/partners/deprecation/laggards"),

    // Resident Insurance, UPI & AI Chat
    listInsuranceCatalogue: () => getList(api, "/insurance/catalogue"),
    listInsurancePolicies: () => getList(api, "/insurance/policies"),
    addInsurancePolicy: (payload) => api.post<PortalRecord>("/insurance/policies", payload),
    listInsuranceConsents: () => getList(api, "/insurance/consents"),
    grantInsuranceConsent: (payload) => api.post<PortalRecord>("/insurance/consents", payload),
    withdrawInsuranceConsent: (id) => api.post<PortalRecord>(`/insurance/consents/${id}/withdraw`, {}),
    requestInsuranceQuote: (payload) => api.post<PortalRecord>("/insurance/quote-requests", payload),
    listClaimsAssistance: () => getList(api, "/insurance/claims-assistance"),
    createClaimAssistance: (payload) => api.post<PortalRecord>("/insurance/claims-assistance", payload),
    listGroupEnquiries: () => getList(api, "/insurance/group-enquiries"),
    createGroupEnquiry: (payload) => api.post<PortalRecord>("/insurance/group-enquiries", payload),
    listMyPaymentTransactions: () => getList(api, "/payments/my-transactions"),
    sendAiChat: (message, conversationId) => api.post<PortalRecord>("/v1/ai/chat", { message, conversationId }),

    // Household & Daily Help
    getMyHousehold: () => getObj(api, "/households/my"),
    listHouseholdVehicles: () => getList(api, "/households/my/vehicles"),
    addHouseholdVehicle: (payload) => api.post<PortalRecord>("/households/my/vehicles", payload),
    deleteHouseholdVehicle: (vehicleId) => api.delete<void>(`/households/my/vehicles/${vehicleId}`),
    listMyHouseholdStaff: () => getList(api, "/staff/household/my-staff"),
    getDailyHelpAttendanceHistory: (staffUuid) => getList(api, staffUuid ? `/daily-help/attendance/history?staffUuid=${encodeURIComponent(staffUuid)}` : "/daily-help/attendance/history"),
    settleDailyHelpSalary: (payload) => api.post<PortalRecord>("/daily-help/salary/settle", payload),

    // Operations Terminals: Intercom, Matrix, Devices/Lobby & Bus Crew
    listIntercomDevices: () => getList(api, "/intercom/devices"),
    listIntercomCalls: () => getList(api, "/intercom/calls/recent"),
    initiateIntercomCall: (payload) => api.post<PortalRecord>("/intercom/calls/initiate", payload),
    unlockIntercomDevice: (deviceId) => api.post<PortalRecord>(`/intercom/devices/${deviceId}/unlock`, {}),
    evaluateOemWakeup: (payload) => api.post<PortalRecord>("/notifications/matrix/oem-wakeup", payload),
    runFamilyRace: (payload) => api.post<PortalRecord>("/notifications/matrix/family-race", payload),
    listCommunityDevices: () => getList(api, "/v1/devices"),
    registerCommunityDevice: (payload) => api.post<PortalRecord>("/v1/devices/register", payload),
    approveCommunityDevice: (id) => api.put<PortalRecord>(`/v1/devices/${id}/approve`, {}),
    toggleCommunityDeviceBlocked: (id, blocked) => api.put<PortalRecord>(`/v1/devices/${id}/blocked`, { blocked }),
    getDeviceDisplayFeed: () => getObj(api, "/v1/devices/display/feed"),
    listCrewBuses: () => getList(api, "/school-bus/crew/buses"),
    getCrewBus: (busId) => getObj(api, `/school-bus/crew/buses/${busId}`),
    startCrewTrip: (busId, direction) => api.post<PortalRecord>(`/school-bus/crew/buses/${busId}/trip/start`, { direction }),
    endCrewTrip: (busId) => api.post<PortalRecord>(`/school-bus/crew/buses/${busId}/trip/end`, {}),
    markCrewChild: (busId, childId, mark) => api.post<PortalRecord>(`/school-bus/crew/buses/${busId}/children/${childId}/${mark}`, {}),

    // Event Admin Venues, Tasks & Volunteers
    listEventVenues: () => getList(api, "/events/venues"),
    createEventVenue: (payload) => api.post<PortalRecord>("/events/venues", payload),
    deleteEventVenue: (id) => api.delete<void>(`/events/venues/${id}`),
    listEventTasks: () => getList(api, "/events/tasks"),
    createEventTask: (payload) => api.post<PortalRecord>("/events/tasks", payload),
    toggleEventTask: (id) => api.put<PortalRecord>(`/events/tasks/${id}/toggle`, {}),
    listEventVolunteers: () => getList(api, "/events/volunteers"),
    createEventVolunteer: (payload) => api.post<PortalRecord>("/events/volunteers", payload),
    checkInEventVolunteer: (id) => api.put<PortalRecord>(`/events/volunteers/${id}/check-in`, {}),
  };
}
