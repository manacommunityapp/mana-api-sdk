import type { ApiClient } from "./http";

export interface OpenExploreListing {
  id: string;
  communityId: number | null;
  module: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  tags?: string[];
}

export interface OpenExploreResponse {
  results: OpenExploreListing[];
  total: number;
  facets?: Record<string, number>;
}

export interface PersonalProfile {
  userId: number;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  hasResidentialCommunity: boolean;
  communityId: number | null;
  communityName: string | null;
}

export interface PersonalMemberships {
  hasResidentialCommunity: boolean;
  residentialCommunities: Array<{ id: number; name: string; role: string; status: string }>;
  socialCircles: Array<{ circleId: number; communityId: number; name: string; role: string; isExternal: boolean; status: string }>;
}

export interface PersonalActivity {
  counts: { pendingInvitations: number; activeCircles: number; freshOrders: number };
  pendingInvitations: Array<{ id: number; circleId: number; circleName?: string | null; status: string; expiresAt?: string | null }>;
  freshOrders: Array<Record<string, unknown>>;
}

export type PersonalAddressType =
  | "APARTMENT"
  | "INDEPENDENT_HOUSE"
  | "VILLA"
  | "OFFICE"
  | "HOSTEL"
  | "SCHOOL_COLLEGE"
  | "BUSINESS"
  | "PICKUP";

export interface PersonalAddress {
  id: number;
  userId: number;
  label: string;
  addressType: PersonalAddressType;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  area?: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
  isDefault: boolean;
}

export interface PersonalAddressInput {
  label?: string;
  addressType?: PersonalAddressType;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  area?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
}

export interface PublicSchoolSummary {
  id: number;
  code: string;
  name: string;
  institutionType?: string;
  board?: string;
  address?: string;
  micrositePath?: string;
  applyPath?: string;
}

export interface OpenPlatformApi {
  explorePublic(params?: { q?: string; city?: string; area?: string; type?: string; page?: number; size?: number }): Promise<OpenExploreResponse>;
  exploreCategories(): Promise<Record<string, number>>;
  getPublicListing(id: string | number): Promise<OpenExploreListing>;
  getMyProfile(): Promise<PersonalProfile>;
  getMyMemberships(): Promise<PersonalMemberships>;
  getMyActivity(): Promise<PersonalActivity>;
  listMyAddresses(): Promise<PersonalAddress[]>;
  createMyAddress(input: PersonalAddressInput): Promise<PersonalAddress>;
  setDefaultAddress(addressId: number): Promise<PersonalAddress>;
  deleteMyAddress(addressId: number): Promise<void>;
  discoverOpenPlay(params?: { sport?: string; skillLevel?: string }): Promise<Array<Record<string, unknown>>>;
  checkFreshLocation(params: { postalCode?: string; lat?: number; lng?: number; communityId?: number }): Promise<Record<string, unknown>>;
  listPublicSchools(params?: { city?: string; q?: string }): Promise<PublicSchoolSummary[]>;
}

function buildQuery(params?: Record<string, string | number | undefined>): string {
  if (!params) return "";
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      qs.set(k, String(v).trim());
    }
  }
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : "";
}

export function createOpenPlatformApi(api: ApiClient): OpenPlatformApi {
  return {
    explorePublic: (params) => api.get<OpenExploreResponse>(`/public/v1/explore${buildQuery(params)}`),
    exploreCategories: () => api.get<Record<string, number>>("/public/v1/explore/categories"),
    getPublicListing: (id) => api.get<OpenExploreListing>(`/public/v1/explore/listings/${id}`),
    getMyProfile: () => api.get<PersonalProfile>("/v1/me/profile"),
    getMyMemberships: () => api.get<PersonalMemberships>("/v1/me/memberships"),
    getMyActivity: () => api.get<PersonalActivity>("/v1/me/activity"),
    listMyAddresses: () => api.get<PersonalAddress[]>("/v1/me/addresses"),
    createMyAddress: (input) => api.post<PersonalAddress>("/v1/me/addresses", input),
    setDefaultAddress: (addressId) => api.put<PersonalAddress>(`/v1/me/addresses/${addressId}/default`, {}),
    deleteMyAddress: (addressId) => api.delete<void>(`/v1/me/addresses/${addressId}`),
    discoverOpenPlay: (params) => api.get<Array<Record<string, unknown>>>(`/sports-ops/open-play/discover${buildQuery(params)}`),
    checkFreshLocation: (params) => api.get<Record<string, unknown>>(`/v1/fresh/storefront/check-location${buildQuery(params)}`),
    listPublicSchools: (params) => api.get<PublicSchoolSummary[]>(`/education/public/institutions${buildQuery(params)}`),
  };
}
