import type {
  BallEventPayload,
  CalendarDomain,
  CalendarEventDto,
  CalendarMonthSummary,
  CalendarReminderRequest,
  CalendarType,
  ChatContactSummary,
  ChatConversationSummary,
  ChatMessageSummary,
  CommContextThreadRequest,
  CommConversationSummary,
  CommMemberSummary,
  CommMessagePageSummary,
  CommMessageSummary,
  CommSendMessageRequest,
  CommunityNoticeSummary,
  CreateCommunityNoticeRequest,
  CreateManaCalendarEventRequest,
  CreateSocialPostRequest,
  EducationBranchSummary,
  EducationCourseSummary,
  EducationInstitutionSummary,
  EducationStudentSummary,
  FamilyCalendarMemberSummary,
  FreshOrderSummary,
  FreshProductSummary,
  GovernanceMeetingSummary,
  InterCommunityDirectoryItem,
  KycStatusRecord,
  LiveMatchState,
  ManaCalendarEventItem,
  PageResponse,
  PersonalEventRequest,
  SocialGroupSummary,
  SocialPostSummary,
  UnifiedSearchResponse,
} from "@manacommunityapp/types";
import type { ApiClient } from "./http";

export type GovernanceProposalCategory = "INFRASTRUCTURE" | "FINANCE" | "SECURITY" | "GOVERNANCE" | "AMENITIES";

export interface GovernanceProposal {
  id: number | string;
  title: string;
  description?: string | null;
  category?: string | null;
  status?: string | null;
  submittedDate?: string | null;
  supportCount: number;
  supportThreshold: number;
  hasUserSupported: boolean;
}

interface GovernanceMeetingRecord {
  id: number | string;
  title: string;
  type?: string | null;
  date?: string | null;
  time?: string | null;
  location?: string | null;
  status?: string | null;
}

interface KycRequestRecord extends KycStatusRecord {
  residentId?: number | null;
  verificationMethod?: string | null;
}

interface FreshProductRecord {
  id: number;
  name: string;
  unit?: string | null;
  price?: number | null;
  stock?: number | null;
  freshCategory?: string | null;
  imageUrl?: string | null;
}

interface LiveInningsRecord {
  battingTeamId?: number | null;
  totalRuns?: number | null;
  totalWickets?: number | null;
  totalOvers?: string | null;
}

interface RawLiveMatchState extends LiveMatchState {
  innings1?: LiveInningsRecord | null;
  innings2?: LiveInningsRecord | null;
  teamAId?: number | null;
  teamBId?: number | null;
  matchVersion?: number | null;
}

function formatInningsScore(innings?: LiveInningsRecord | null): string | null {
  if (!innings || (innings.totalRuns == null && innings.totalWickets == null)) return null;
  const overs = innings.totalOvers ? ` (${innings.totalOvers} ov)` : "";
  return `${innings.totalRuns ?? 0}/${innings.totalWickets ?? 0}${overs}`;
}

function toLiveMatchState(raw: RawLiveMatchState): LiveMatchState {
  const inn1 = raw.innings1;
  const inn2 = raw.innings2;
  const current = raw.currentInnings === 2 && inn2 ? inn2 : inn1;

  let teamAScore = raw.teamAScore ?? null;
  let teamBScore = raw.teamBScore ?? null;
  if (teamAScore == null && teamBScore == null && (inn1 || inn2)) {
    if (raw.teamAId != null && inn1?.battingTeamId === raw.teamBId) {
      teamAScore = formatInningsScore(inn2);
      teamBScore = formatInningsScore(inn1);
    } else {
      teamAScore = formatInningsScore(inn1);
      teamBScore = formatInningsScore(inn2);
    }
  }

  return {
    ...raw,
    teamAScore,
    teamBScore,
    overs: raw.overs ?? current?.totalOvers ?? null,
    version: raw.version ?? raw.matchVersion ?? null,
  };
}

function toMeetingSummary(meeting: GovernanceMeetingRecord): GovernanceMeetingSummary {
  return {
    id: Number(meeting.id),
    title: meeting.title,
    meetingType: meeting.type,
    scheduledAt: meeting.date ? `${meeting.date}T${meeting.time ?? "00:00"}` : null,
    location: meeting.location,
    status: meeting.status,
  };
}

function toKycStatus(record: KycRequestRecord): KycStatusRecord {
  return {
    ...record,
    userId: record.userId ?? record.residentId ?? undefined,
    verificationType: record.verificationType ?? record.verificationMethod,
  };
}

function toFreshProduct(product: FreshProductRecord): FreshProductSummary {
  return {
    id: product.id,
    name: product.name,
    packSize: product.unit,
    price: product.price ?? 0,
    freshCategory: product.freshCategory,
    availableStock: product.stock,
    inStock: product.stock == null || product.stock > 0,
    imageUrl: product.imageUrl,
  };
}

export interface HubApi {
  // Social & Inter-community
  getFeed(type?: string, page?: number, size?: number): Promise<PageResponse<SocialPostSummary>>;
  getInterCommunityFeed(page?: number, size?: number): Promise<PageResponse<SocialPostSummary>>;
  createPost(req: CreateSocialPostRequest): Promise<SocialPostSummary>;
  togglePostLike(postId: number): Promise<{ likesCount?: number; liked?: boolean }>;
  getSocialGroups(): Promise<SocialGroupSummary[]>;
  joinSocialGroup(groupId: number): Promise<void>;
  getConversations(): Promise<ChatConversationSummary[]>;
  getConversationMessages(conversationId: number): Promise<ChatMessageSummary[]>;
  sendMessage(conversationId: number, content: string): Promise<ChatMessageSummary>;
  startDirectChat(userId: number): Promise<ChatConversationSummary>;
  createGroupChat(groupName: string, memberUserIds: number[]): Promise<ChatConversationSummary>;
  markChatRead(conversationId: number): Promise<void>;
  getChatContacts(): Promise<ChatContactSummary[]>;

  // Unified Communication Engine (/api/comm)
  listCommConversations(filter?: string): Promise<CommConversationSummary[]>;
  getCommConversation(conversationId: string): Promise<CommConversationSummary>;
  createCommConversation(payload: { type: string; scope?: string; title: string; description?: string; memberUserIds?: number[]; discoverable?: boolean }): Promise<CommConversationSummary>;
  startDirectComm(targetUserId: number): Promise<CommConversationSummary>;
  getSavedNotesComm(): Promise<CommConversationSummary>;
  getCommMessages(conversationId: string, opts?: { beforeSeq?: number; afterSeq?: number; limit?: number }): Promise<CommMessagePageSummary>;
  sendCommMessage(conversationId: string, payload: CommSendMessageRequest): Promise<CommMessageSummary>;
  markCommRead(conversationId: string, lastReadSeq: number, messageIds?: string[]): Promise<void>;
  getCommContacts(q?: string): Promise<CommMemberSummary[]>;
  openCommContext(payload: CommContextThreadRequest): Promise<CommConversationSummary>;
  editCommMessage(conversationId: string, messageId: string, content: string): Promise<CommMessageSummary>;
  deleteCommMessage(conversationId: string, messageId: string, scope?: string): Promise<void>;
  toggleCommReaction(conversationId: string, messageId: string, emoji: string): Promise<CommMessageSummary>;
  toggleCommPin(conversationId: string, messageId: string): Promise<CommMessageSummary>;
  toggleCommStar(messageId: string): Promise<{ starred: boolean }>;
  searchCommMessages(q: string): Promise<CommMessageSummary[]>;
  discoverCommGroups(communityId?: number): Promise<CommConversationSummary[]>;
  joinCommGroup(conversationId: string): Promise<unknown>;
  acknowledgeCommAnnouncement(conversationId: string): Promise<unknown>;

  // Announcements / Notices
  getActiveNotices(category?: string): Promise<CommunityNoticeSummary[]>;
  getAllAdminNotices(): Promise<CommunityNoticeSummary[]>;
  createNotice(req: CreateCommunityNoticeRequest): Promise<CommunityNoticeSummary>;
  acknowledgeNotice(id: number): Promise<CommunityNoticeSummary>;

  // KYC
  getMyKycStatus(): Promise<KycStatusRecord | null>;
  initiateAadhaarKyc(aadhaarHash: string, aadhaarLast4: string, communityId?: number): Promise<KycStatusRecord>;
  verifyAadhaarKyc(requestId: number, otp: string): Promise<KycStatusRecord>;
  submitKycDocument(idType: string, idNumberHash: string, idNumberLast4: string, documentUrl: string, communityId?: number): Promise<KycStatusRecord>;
  getPendingKycReviews(): Promise<KycStatusRecord[]>;
  reviewKycRequest(requestId: number, decision: "VERIFIED" | "REJECTED", rejectionReason?: string): Promise<KycStatusRecord>;

  // Mana Fresh
  getFreshCatalog(category?: string): Promise<FreshProductSummary[]>;
  getMyFreshOrders(): Promise<FreshOrderSummary[]>;
  placeFreshOrder(items: Array<{ productId: number; quantity: number }>, deliverySlot?: string): Promise<FreshOrderSummary>;

  // Unified Search & Inter-community Discovery
  searchCommunity(q: string, modules?: string[], page?: number, size?: number): Promise<UnifiedSearchResponse>;
  getInterCommunityDirectory(params?: { type?: string; city?: string; q?: string }): Promise<InterCommunityDirectoryItem[]>;
  connectInterCommunity(targetCommunityId: number, linkType?: string): Promise<unknown>;

  // Governance (Residential Associations)
  getGovernanceProposals(): Promise<GovernanceProposal[]>;
  createGovernanceProposal(payload: { title: string; description: string; category: GovernanceProposalCategory }): Promise<GovernanceProposal>;
  /** Residents back a proposal; yes/no votes are only taken on ballots. */
  supportGovernanceProposal(proposalId: number): Promise<{ supportCount: number; hasUserSupported: boolean }>;
  getGovernanceMeetings(): Promise<GovernanceMeetingSummary[]>;

  // Sports Live Scoring
  getLiveMatchState(matchId: number): Promise<LiveMatchState>;
  recordBallEvent(payload: BallEventPayload): Promise<unknown>;
  undoLastBall(matchId: number, inningsNumber?: number): Promise<unknown>;

  // Schools & Colleges (Education)
  getEducationInstitutions(): Promise<EducationInstitutionSummary[]>;
  createEducationInstitution(payload: { name: string; code: string; institutionType: string; city?: string }): Promise<EducationInstitutionSummary>;
  getEducationStudents(institutionId: number): Promise<EducationStudentSummary[]>;
  createEducationStudent(institutionId: number, payload: { givenName: string; familyName: string; admissionNumber?: string }): Promise<EducationStudentSummary>;
  getEducationBranches(institutionId: number): Promise<EducationBranchSummary[]>;
  getEducationCourses(institutionId: number): Promise<EducationCourseSummary[]>;

  // Calendar Aggregator & Unified 11-Domain Timeline (/api/calendar)
  getCalendarEvents(from: string, to: string, calendars?: CalendarType[], tz?: string): Promise<CalendarEventDto[]>;
  createPersonalCalendarEvent(payload: PersonalEventRequest): Promise<CalendarEventDto>;
  updatePersonalCalendarEvent(id: string | number, payload: PersonalEventRequest): Promise<CalendarEventDto>;
  deletePersonalCalendarEvent(id: string | number): Promise<void>;
  setCalendarReminder(payload: CalendarReminderRequest): Promise<void>;
  removeCalendarReminder(eventSource: string, sourceId: string): Promise<void>;
  getFamilyCalendarMembers(): Promise<FamilyCalendarMemberSummary[]>;
  getCalendarTimeline(params?: { from?: string; to?: string; domain?: CalendarDomain; onlyMine?: boolean; q?: string }): Promise<ManaCalendarEventItem[]>;
  createCalendarTimelineEvent(payload: CreateManaCalendarEventRequest): Promise<ManaCalendarEventItem>;
  getCalendarMonthSummary(month?: string): Promise<CalendarMonthSummary>;
}

export function createHubApi(client: ApiClient): HubApi {
  return {
    getFeed: (type, page = 0, size = 10) =>
      client.get<PageResponse<SocialPostSummary>>("/posts", { params: { type, page, size } }),
    getInterCommunityFeed: (page = 0, size = 10) =>
      client.get<PageResponse<SocialPostSummary>>("/v1/inter-community/feed", { params: { page, size } }),
    createPost: (req) => client.post<SocialPostSummary>("/posts", req),
    togglePostLike: (postId) => client.post(`/posts/${postId}/like`, {}),
    getSocialGroups: () => client.get<SocialGroupSummary[]>("/social/groups"),
    joinSocialGroup: (groupId) => client.post<void>(`/social/groups/${groupId}/join`, {}),
    getConversations: () => client.get<ChatConversationSummary[]>("/chat/conversations"),
    getConversationMessages: (id) => client.get<ChatMessageSummary[]>(`/chat/conversations/${id}/messages`),
    sendMessage: (id, content) => client.post<ChatMessageSummary>(`/chat/conversations/${id}/messages`, { content }),
    startDirectChat: (userId) => client.post<ChatConversationSummary>("/chat/conversations/direct", { userId }),
    createGroupChat: (groupName, memberUserIds) =>
      client.post<ChatConversationSummary>("/chat/conversations/group", { groupName, memberUserIds }),
    markChatRead: (id) => client.post<void>(`/chat/conversations/${id}/read`, {}),
    getChatContacts: () => client.get<ChatContactSummary[]>("/chat/contacts"),

    listCommConversations: (filter = "ALL") =>
      client.get<CommConversationSummary[]>("/comm/conversations", { params: { filter } }),
    getCommConversation: (id) => client.get<CommConversationSummary>(`/comm/conversations/${id}`),
    createCommConversation: (payload) => client.post<CommConversationSummary>("/comm/conversations", payload),
    startDirectComm: (targetUserId) =>
      client.post<CommConversationSummary>("/comm/conversations/direct", { targetUserId }),
    getSavedNotesComm: () => client.post<CommConversationSummary>("/comm/conversations/saved-notes", {}),
    getCommMessages: (id, opts) =>
      client.get<CommMessagePageSummary>(`/comm/conversations/${id}/messages`, { params: opts }),
    sendCommMessage: (id, payload) =>
      client.post<CommMessageSummary>(`/comm/conversations/${id}/messages`, payload),
    markCommRead: (id, lastReadSeq, messageIds) =>
      client.post<void>(`/comm/conversations/${id}/read`, { lastReadSeq, messageIds }),
    getCommContacts: (q) =>
      client.get<CommMemberSummary[]>("/comm/contacts", { params: q ? { q } : undefined }),
    openCommContext: (payload) => client.post<CommConversationSummary>("/comm/context/open", payload),
    editCommMessage: (convId, msgId, content) =>
      client.patch<CommMessageSummary>(`/comm/conversations/${convId}/messages/${msgId}`, { content }),
    deleteCommMessage: (convId, msgId, scope = "EVERYONE") =>
      client.delete<void>(`/comm/conversations/${convId}/messages/${msgId}`, { params: { scope } }),
    toggleCommReaction: (convId, msgId, emoji) =>
      client.post<CommMessageSummary>(`/comm/conversations/${convId}/messages/${msgId}/reactions`, { emoji }),
    toggleCommPin: (convId, msgId) =>
      client.post<CommMessageSummary>(`/comm/conversations/${convId}/messages/${msgId}/pin`, {}),
    toggleCommStar: (msgId) => client.post<{ starred: boolean }>(`/comm/messages/${msgId}/star`, {}),
    searchCommMessages: (q) => client.get<CommMessageSummary[]>("/comm/messages/search", { params: { q } }),
    discoverCommGroups: (communityId) =>
      client.get<CommConversationSummary[]>("/comm/discover", { params: communityId ? { communityId } : undefined }),
    joinCommGroup: (id) => client.post(`/comm/conversations/${id}/join`, {}),
    acknowledgeCommAnnouncement: (id) => client.post(`/comm/conversations/${id}/acknowledge`, {}),

    getActiveNotices: (category) =>
      client.get<CommunityNoticeSummary[]>("/v1/notices", { params: { category } }),
    getAllAdminNotices: () => client.get<CommunityNoticeSummary[]>("/v1/notices/all"),
    createNotice: (req) => client.post<CommunityNoticeSummary>("/v1/notices", req),
    acknowledgeNotice: (id) => client.post<CommunityNoticeSummary>(`/v1/notices/${id}/acknowledge`, {}),

    getMyKycStatus: () => client.get<KycStatusRecord | null>("/kyc/my-status"),
    initiateAadhaarKyc: (aadhaarHash, aadhaarLast4, communityId) =>
      client.post<KycStatusRecord>("/kyc/aadhaar/initiate", { aadhaarHash, aadhaarLast4, communityId }),
    verifyAadhaarKyc: (requestId, otp) =>
      client.post<KycStatusRecord>("/kyc/aadhaar/verify", { requestId, otp }),
    submitKycDocument: (idType, idNumberHash, idNumberLast4, documentUrl, communityId) =>
      client.post<KycStatusRecord>("/kyc/document", { idType, idNumberHash, idNumberLast4, documentUrl, communityId }),
    getPendingKycReviews: async () => (await client.get<KycRequestRecord[]>("/kyc/pending")).map(toKycStatus),
    reviewKycRequest: async (requestId, decision, rejectionReason) =>
      toKycStatus(
        decision === "VERIFIED"
          ? await client.post<KycRequestRecord>(`/kyc/${requestId}/approve`, {})
          : await client.post<KycRequestRecord>(`/kyc/${requestId}/reject`, { reason: rejectionReason }),
      ),

    // The endpoint returns the whole catalogue, so the category is applied here.
    getFreshCatalog: async (category) =>
      (await client.get<FreshProductRecord[]>("/v1/fresh/products"))
        .filter((product) => !category || product.freshCategory === category)
        .map(toFreshProduct),
    getMyFreshOrders: () => client.get<FreshOrderSummary[]>("/v1/fresh/orders"),
    placeFreshOrder: (items, deliverySlot) =>
      client.post<FreshOrderSummary>("/v1/fresh/orders", { items, deliverySlot }),

    searchCommunity: (q, modules, page = 0, size = 20) =>
      client.get<UnifiedSearchResponse>("/search", { params: { q, modules, page, size } }),
    getInterCommunityDirectory: (params) =>
      client.get<InterCommunityDirectoryItem[]>("/v1/inter-community/directory", { params }),
    connectInterCommunity: (targetCommunityId, linkType = "SOCIAL_NETWORK") =>
      client.post("/v1/inter-community/links/connect", { targetCommunityId, linkType }),

    getGovernanceProposals: () => client.get<GovernanceProposal[]>("/governance/proposals"),
    createGovernanceProposal: (payload) => client.post<GovernanceProposal>("/governance/proposals", payload),
    supportGovernanceProposal: (proposalId) => client.post(`/governance/proposals/${proposalId}/support`, {}),
    getGovernanceMeetings: async () =>
      (await client.get<GovernanceMeetingRecord[]>("/governance/meetings")).map(toMeetingSummary),

    getLiveMatchState: async (matchId) =>
      toLiveMatchState(await client.get<RawLiveMatchState>(`/tournament/match/${matchId}/live`)),
    recordBallEvent: (payload) => client.post(`/tournament/match/${payload.matchId}/ball`, payload),
    undoLastBall: (matchId, inningsNumber = 1) =>
      client.post(`/tournament/match/${matchId}/undo`, null, { params: { inningsNumber } }),

    getEducationInstitutions: () => client.get<EducationInstitutionSummary[]>("/education/institutions"),
    createEducationInstitution: (payload) =>
      client.post<EducationInstitutionSummary>("/education/institutions", payload),
    getEducationStudents: (institutionId) =>
      client.get<EducationStudentSummary[]>(`/education/institutions/${institutionId}/students`),
    createEducationStudent: (institutionId, payload) =>
      client.post<EducationStudentSummary>(`/education/institutions/${institutionId}/students`, payload),
    getEducationBranches: (institutionId) =>
      client.get<EducationBranchSummary[]>(`/education/institutions/${institutionId}/branches`),
    getEducationCourses: (institutionId) =>
      client.get<EducationCourseSummary[]>(`/education/institutions/${institutionId}/courses`),

    getCalendarEvents: (from, to, calendars, tz) =>
      client.get<CalendarEventDto[]>("/calendar/events", {
        params: {
          from,
          to,
          calendars: calendars?.length ? calendars.join(",") : undefined,
          tz,
        },
      }),
    createPersonalCalendarEvent: (payload) => client.post<CalendarEventDto>("/calendar/personal", payload),
    updatePersonalCalendarEvent: (id, payload) => client.put<CalendarEventDto>(`/calendar/personal/${id}`, payload),
    deletePersonalCalendarEvent: (id) => client.delete<void>(`/calendar/personal/${id}`),
    setCalendarReminder: (payload) => client.post<void>("/calendar/reminders", payload),
    removeCalendarReminder: (eventSource, sourceId) =>
      client.delete<void>("/calendar/reminders", { params: { eventSource, sourceId } }),
    getFamilyCalendarMembers: () => client.get<FamilyCalendarMemberSummary[]>("/calendar/family"),
    getCalendarTimeline: (params) =>
      client.get<ManaCalendarEventItem[]>("/calendar/timeline", {
        params: params
          ? {
              from: params.from,
              to: params.to,
              domain: params.domain,
              onlyMine: params.onlyMine ? "true" : undefined,
              q: params.q,
            }
          : undefined,
      }),
    createCalendarTimelineEvent: (payload) => client.post<ManaCalendarEventItem>("/calendar/events", payload),
    getCalendarMonthSummary: (month) =>
      client.get<CalendarMonthSummary>("/calendar/month-summary", { params: month ? { month } : undefined }),
  };
}
