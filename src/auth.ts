import type {
  AuthResponse,
  LoginRequest,
  MyCommunitiesResponse,
  StoredUser,
  SwitchCommunityResponse,
} from "@mana/types";
import type { ApiClient } from "./http";

export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  logout: "/auth/logout",
  refresh: "/auth/refresh",
  publicKey: "/auth/public-key",
  communities: "/auth/communities",
  switchCommunity: "/auth/switch-community",
  me: "/users/me",
} as const;

export interface PublicKeyResponse {
  publicKey: string;
  keyId?: string;
  algorithm?: string;
}

export interface AuthApi {
  login(payload: LoginRequest): Promise<AuthResponse>;
  logout(): Promise<void>;
  refresh(refreshToken?: string): Promise<AuthResponse>;
  getPublicKey(): Promise<PublicKeyResponse>;
  getMe(): Promise<StoredUser>;
  myCommunities(): Promise<MyCommunitiesResponse>;
  switchCommunity(communityId: number): Promise<SwitchCommunityResponse>;
}

/**
 * Authentication endpoints backed by the shared Mana identity/backend service.
 * Sessions use HttpOnly cookies; tokens are never stored by the client.
 */
export function createAuthApi(client: ApiClient): AuthApi {
  return {
    login: (payload) => client.post<AuthResponse>(AUTH_ENDPOINTS.login, payload),
    logout: () => client.post<void>(AUTH_ENDPOINTS.logout, {}),
    refresh: (refreshToken) =>
      client.post<AuthResponse>(AUTH_ENDPOINTS.refresh, refreshToken ? { refreshToken } : {}),
    getPublicKey: () => client.get<PublicKeyResponse>(AUTH_ENDPOINTS.publicKey),
    getMe: () => client.get<StoredUser>(AUTH_ENDPOINTS.me),
    myCommunities: () => client.get<MyCommunitiesResponse>(AUTH_ENDPOINTS.communities),
    switchCommunity: (communityId) =>
      client.post<SwitchCommunityResponse>(AUTH_ENDPOINTS.switchCommunity, { communityId }),
  };
}
