import type {
  AuthResponse,
  LoginRequest,
  MyCommunitiesResponse,
  StoredUser,
  SwitchCommunityResponse,
} from "@manacommunityapp/types";
import { ManaApiError, type ApiClient } from "./http";
import { encryptPasswordPayload } from "@manacommunityapp/auth-sdk";

export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  logout: "/auth/logout",
  refresh: "/auth/refresh",
  publicKey: "/auth/public-key",
  communities: "/auth/communities",
  switchCommunity: "/auth/switch-community",
  sendSignupOtp: "/auth/send-signup-otp",
  verifySignupOtp: "/auth/verify-signup-otp",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  me: "/users/me",
} as const;

export interface PublicKeyResponse {
  publicKey: string;
  keyId?: string;
  algorithm?: string;
}

export interface AuthMessageResponse {
  success?: boolean;
  verified?: boolean;
  message?: string;
}

export interface SignupOtpPayload {
  email: string;
  phone?: string;
}

export interface VerifySignupOtpPayload {
  email: string;
  phone?: string;
  code: string;
}

export interface RegisterAccountPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender?: string;
  inviteCode?: string;
  communityId?: number;
  block?: string;
  flatNo?: string;
  emailOtpCode?: string;
  consentToPrivacyNotice: boolean;
  consentNoticeVersion?: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}

export interface AuthApi {
  login(payload: LoginRequest): Promise<AuthResponse>;
  logout(): Promise<void>;
  refresh(refreshToken?: string): Promise<AuthResponse>;
  getPublicKey(): Promise<PublicKeyResponse>;
  getMe(): Promise<StoredUser>;
  myCommunities(): Promise<MyCommunitiesResponse>;
  switchCommunity(communityId: number): Promise<SwitchCommunityResponse>;
  sendSignupOtp(payload: SignupOtpPayload): Promise<AuthMessageResponse>;
  verifySignupOtp(payload: VerifySignupOtpPayload): Promise<AuthMessageResponse>;
  register(payload: RegisterAccountPayload): Promise<AuthResponse>;
  forgotPassword(email: string): Promise<AuthMessageResponse>;
  resetPassword(payload: ResetPasswordPayload): Promise<AuthMessageResponse>;
}

type UserProfileResponse = Omit<StoredUser, 'userId'> & {
  id?: string | number;
  userId?: string | number;
  isActive?: boolean;
};

function normalizeUserProfile(profile: UserProfileResponse): StoredUser {
  const identifier = profile?.userId ?? profile?.id;
  const valid = typeof identifier === 'string'
    ? identifier.trim().length > 0
    : typeof identifier === 'number' && Number.isSafeInteger(identifier) && identifier > 0;
  if (!valid) {
    throw new ManaApiError({ status: 502, code: 'INVALID_AUTH_PROFILE',
      message: 'Your account profile could not be verified. Please try signing in again.',
      method: 'GET', path: AUTH_ENDPOINTS.me });
  }
  return {
    ...profile,
    userId: String(identifier).trim(),
    ...(profile.isActive === false ? { status: 'INACTIVE' } : {}),
  };
}

/**
 * Authentication endpoints backed by the shared Mana identity/backend service.
 * Sessions use HttpOnly cookies; tokens are never stored by the client.
 */
export function createAuthApi(client: ApiClient): AuthApi {
  return {
    login: async (payload) => {
      if (!payload.password || payload.encryptedPassword) {
        return client.post<AuthResponse>(AUTH_ENDPOINTS.login, payload);
      }
      const submitEncrypted = async () => {
        const { publicKey } = await client.get<PublicKeyResponse>(AUTH_ENDPOINTS.publicKey);
        const encryptedPassword = await encryptPasswordPayload(payload.password!, publicKey);
        return client.post<AuthResponse>(AUTH_ENDPOINTS.login, {
          identifier: payload.identifier,
          encryptedPassword,
        });
      };
      try {
        return await submitEncrypted();
      } catch (error) {
        if (error instanceof ManaApiError && error.code === "DECRYPTION_FAILED") {
          return submitEncrypted();
        }
        throw error;
      }
    },
    logout: () => client.post<void>(AUTH_ENDPOINTS.logout, {}),
    refresh: (refreshToken) =>
      client.post<AuthResponse>(AUTH_ENDPOINTS.refresh, refreshToken ? { refreshToken } : {}),
    getPublicKey: () => client.get<PublicKeyResponse>(AUTH_ENDPOINTS.publicKey),
    getMe: async () => normalizeUserProfile(await client.get<UserProfileResponse>(AUTH_ENDPOINTS.me)),
    myCommunities: () => client.get<MyCommunitiesResponse>(AUTH_ENDPOINTS.communities),
    switchCommunity: (communityId) =>
      client.post<SwitchCommunityResponse>(AUTH_ENDPOINTS.switchCommunity, { communityId }),
    sendSignupOtp: (payload) =>
      client.post<AuthMessageResponse>(AUTH_ENDPOINTS.sendSignupOtp, payload),
    verifySignupOtp: (payload) =>
      client.post<AuthMessageResponse>(AUTH_ENDPOINTS.verifySignupOtp, payload),
    register: (payload) =>
      client.post<AuthResponse>(AUTH_ENDPOINTS.register, payload),
    forgotPassword: (email) =>
      client.post<AuthMessageResponse>(AUTH_ENDPOINTS.forgotPassword, { email }),
    resetPassword: (payload) =>
      client.post<AuthMessageResponse>(AUTH_ENDPOINTS.resetPassword, payload),
  };
}
