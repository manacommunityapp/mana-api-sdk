import type {
  BallEventPayload,
  ChatConversationSummary,
  ChatMessageSummary,
  CommunityNoticeSummary,
  CreateCommunityNoticeRequest,
  CreateSocialPostRequest,
  EducationBranchSummary,
  EducationCourseSummary,
  EducationInstitutionSummary,
  EducationStudentSummary,
  FreshOrderSummary,
  FreshProductSummary,
  GovernanceMeetingSummary,
  InterCommunityDirectoryItem,
  KycStatusRecord,
  LiveMatchState,
  PageResponse,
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

    getLiveMatchState: (matchId) => client.get<LiveMatchState>(`/tournament/match/${matchId}/live`),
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
  };
}
