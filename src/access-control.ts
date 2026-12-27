import { evaluatePortalAccess, getPortalAccessRule } from "@manacommunityapp/auth-sdk";
import { PORTAL_LIST } from "@manacommunityapp/types";
import type { ApiClient } from "./http";

export interface PermissionModuleDto {
  key: string;
  label: string;
  enabled: boolean;
  permissions: { key: string; subject: string; action: "VIEW" | "CREATE" | "EDIT" | "DELETE" | "APPROVE" }[];
}

export interface RoleDetailsDto {
  id: number;
  name: string;
  communityId: number | null;
  permissions: string[];
  userCount: number;
  source: "SOCIETY" | "SHARED" | "BUILT_IN";
  resettable: boolean;
  standard: boolean;
}

export interface RolePerson {
  id: number;
  name: string;
  detail: string;
  roles: string[];
}

/** One change to a role, or to what a person holds. */
export interface RoleChangeDto {
  id: number;
  kind: "ROLE_CREATED" | "ROLE_DELETED" | "PERMISSIONS_CHANGED" | "PERMISSIONS_RESET" | "PERSON_ROLES_CHANGED" | "PERSON_PERMISSIONS_CHANGED"
    | "TEMPORARY_ROLE_GIVEN" | "TEMPORARY_ROLE_CHANGED" | "TEMPORARY_ROLE_ENDED" | "TEMPORARY_ROLE_EXPIRED";
  role: string | null;
  personId: number | null;
  personName: string | null;
  added: string[];
  removed: string[];
  /** The last day of a temporary role. */
  until?: string | null;
  /** Null when nobody was signed in, or the account is gone. */
  changedBy: string | null;
  changedAt: string;
}

export interface RoleChangePageDto {
  content: RoleChangeDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Someone asking for a role in their society. */
export interface AccessRequestDto {
  id: number;
  role: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "DECLINED" | "WITHDRAWN";
  /** The last day it is wanted, or was given, for. Null means without an end date. */
  until?: string | null;
  askedAt: string;
  personId: number;
  /** Null in a person's own list, and when the account is gone. */
  personName: string | null;
  currentRoles: string[];
  /** Approving clears the permissions given to this person individually, as any role change does. */
  replacesOwnPermissions: boolean;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
}

export interface AccessRequestPageDto {
  content: AccessRequestDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** A role held until a date, on top of the person's own. Days are written 2027-01-31 and both are included. */
export interface TemporaryRoleDto {
  id: number;
  personId: number;
  personName: string | null;
  role: string;
  from: string;
  until: string;
  started: boolean;
  /** Making it permanent clears the permissions given to this person individually. */
  replacesOwnPermissions: boolean;
  givenBy: string | null;
}

/** One round of deciding who keeps which role. */
export interface AccessReviewDto {
  id: number;
  startedAt: string;
  /** Null when it started by itself, or the account is gone. */
  startedBy: string | null;
  /** The last day to decide. Nothing is taken away when it passes. */
  dueOn: string;
  finishedAt: string | null;
  finishedBy: string | null;
  kept: number;
  removed: number;
  /** Still to decide; in a finished review, those that nobody decided. */
  open: number;
}

export interface AccessReviewOverviewDto {
  current: AccessReviewDto | null;
  /** The last finished ones, newest first. */
  past: AccessReviewDto[];
  /** How often one starts by itself; null when it does not. */
  everyMonths: number | null;
  nextOn: string | null;
}

export interface AccessReviewItemDto {
  id: number;
  personId: number;
  /** Null when the account is gone. */
  personName: string | null;
  home: string | null;
  /** Null for the permissions given to the person individually. */
  role: string | null;
  permissions: string[];
  otherRoles: string[];
  /** The account is switched off. */
  accountOff: boolean;
  /** False when it was lost in another way since the review started. */
  held: boolean;
  /** About the person looking, so another administrator decides it. */
  mine: boolean;
  /** Removing the role also removes the permissions given to this person individually. */
  replacesOwnPermissions: boolean;
  decision: "KEEP" | "REMOVE" | "GONE" | null;
  decidedBy: string | null;
  decidedAt: string | null;
}

/** What anyone signed in may do: ask for a role in their own society, and follow the request. */
export interface MyAccessApi {
  getRequestableRoles(): Promise<string[]>;
  getMyRequests(): Promise<AccessRequestDto[]>;
  getMyTemporaryRoles(): Promise<TemporaryRoleDto[]>;
  /** @param until the last day it is needed, or null for good */
  askForRole(role: string, reason: string, until?: string | null): Promise<AccessRequestDto>;
  withdrawRequest(id: number): Promise<AccessRequestDto>;
}

interface UserDto {
  id: number;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  block?: string | null;
  flatNo?: string | null;
  role?: string | null;
  roles?: string[] | null;
  /** Without those held until a date. */
  permanentRoles?: string[] | null;
}

/** Role management. A society's admin works on their society's roles, a platform admin on the shared templates. */
export interface AccessControlApi {
  getCatalogue(): Promise<PermissionModuleDto[]>;
  getRoles(): Promise<RoleDetailsDto[]>;
  createRole(name: string): Promise<void>;
  /** Replaces the role's permissions. An empty list drops the society's own settings for a standard role. */
  saveRole(name: string, permissions: string[]): Promise<void>;
  deleteRole(name: string): Promise<void>;
  getRoleHolders(name: string): Promise<RolePerson[]>;
  searchPeople(query: string): Promise<RolePerson[]>;
  setPersonRoles(id: number, roles: string[]): Promise<void>;
  /** Newest first. A role also finds the people it was given to or taken from. */
  getHistory(role: string | null, page: number): Promise<RoleChangePageDto>;
  /** Open requests first. */
  getRequests(openOnly: boolean, page: number): Promise<AccessRequestPageDto>;
  /** @param until the last day to give it for, null for good; when left out, whatever was asked for */
  approveRequest(id: number, note: string, until?: string | null): Promise<AccessRequestDto>;
  declineRequest(id: number, note: string): Promise<AccessRequestDto>;
  /** Those that apply now or will later, soonest to end first. */
  getTemporaryRoles(): Promise<TemporaryRoleDto[]>;
  giveTemporaryRole(personId: number, role: string, from: string | null, until: string): Promise<TemporaryRoleDto>;
  changeTemporaryRole(id: number, until: string): Promise<TemporaryRoleDto>;
  endTemporaryRole(id: number): Promise<void>;
  /** Makes it one of the person's permanent roles. */
  keepTemporaryRole(id: number): Promise<void>;
  getReviews(): Promise<AccessReviewOverviewDto>;
  /** @param dueOn the last day to decide; two weeks from now when null */
  startReview(dueOn: string | null): Promise<AccessReviewOverviewDto>;
  /** @param everyMonths 3, 6 or 12; null for no reviews by themselves */
  scheduleReviews(everyMonths: number | null): Promise<AccessReviewOverviewDto>;
  getReviewItems(reviewId: number): Promise<AccessReviewItemDto[]>;
  /** Keeps, or takes away at once, what these items are about. All of them or, when one is refused, none. */
  decideReview(reviewId: number, items: number[], keep: boolean): Promise<AccessReviewOverviewDto>;
  /** What nobody decided stays as it is. */
  finishReview(reviewId: number): Promise<AccessReviewOverviewDto>;
}

function toPerson(user: UserDto): RolePerson {
  const home = [user.block, user.flatNo].filter(Boolean).join("-");
  const held = user.permanentRoles?.length ? user.permanentRoles : user.roles;
  const roles = held?.length ? held : (user.role ?? "").split(",").map((role) => role.trim()).filter(Boolean);
  return {
    id: user.id,
    name: user.fullName || user.email || user.phone || `User ${user.id}`,
    detail: [home, user.email || user.phone].filter(Boolean).join(" · "),
    roles,
  };
}

export function createAccessControlApi(client: ApiClient): AccessControlApi {
  const role = (name: string) => `/roles/${encodeURIComponent(name)}`;
  return {
    getCatalogue: () => client.get<PermissionModuleDto[]>("/roles/catalogue"),
    getRoles: () => client.get<RoleDetailsDto[]>("/roles/details"),
    createRole: async (name) => { await client.post<unknown>("/roles", { name }); },
    saveRole: async (name, permissions) => { await client.put<unknown>(`${role(name)}/permissions`, permissions); },
    deleteRole: async (name) => { await client.delete<unknown>(role(name)); },
    getRoleHolders: async (name) => (await client.get<UserDto[]>(`${role(name)}/users`)).map(toPerson),
    searchPeople: async (query) => {
      const params = new URLSearchParams({ page: "0", size: "25", search: query });
      return (await client.get<{ content?: UserDto[] }>(`/users?${params.toString()}`)).content?.map(toPerson) ?? [];
    },
    setPersonRoles: async (id, roles) => { await client.put<unknown>(`/users/${id}/role`, { roles }); },
    getHistory: (name, page) => {
      const params = new URLSearchParams({ page: String(page), size: "25" });
      if (name) params.set("role", name);
      return client.get<RoleChangePageDto>(`/roles/history?${params.toString()}`);
    },
    getRequests: (openOnly, page) => client.get<AccessRequestPageDto>(`/access-requests?open=${openOnly}&page=${page}&size=25`),
    approveRequest: (id, note, until) => client.post<AccessRequestDto>(`/access-requests/${id}/approve`, { note, until: until ?? null, permanent: until === null }),
    declineRequest: (id, note) => client.post<AccessRequestDto>(`/access-requests/${id}/decline`, { note }),
    getTemporaryRoles: () => client.get<TemporaryRoleDto[]>("/temporary-roles"),
    giveTemporaryRole: (personId, name, from, until) => client.post<TemporaryRoleDto>("/temporary-roles", { personId, role: name, from, until }),
    changeTemporaryRole: (id, until) => client.put<TemporaryRoleDto>(`/temporary-roles/${id}`, { until }),
    endTemporaryRole: async (id) => { await client.post<unknown>(`/temporary-roles/${id}/end`, {}); },
    keepTemporaryRole: async (id) => { await client.post<unknown>(`/temporary-roles/${id}/permanent`, {}); },
    getReviews: () => client.get<AccessReviewOverviewDto>("/access-reviews"),
    startReview: (dueOn) => client.post<AccessReviewOverviewDto>("/access-reviews", { dueOn }),
    scheduleReviews: (everyMonths) => client.put<AccessReviewOverviewDto>("/access-reviews/schedule", { everyMonths }),
    getReviewItems: (id) => client.get<AccessReviewItemDto[]>(`/access-reviews/${id}/items`),
    decideReview: (id, items, keep) => client.post<AccessReviewOverviewDto>(`/access-reviews/${id}/decisions`, { items, keep }),
    finishReview: (id) => client.post<AccessReviewOverviewDto>(`/access-reviews/${id}/finish`, {}),
  };
}

export function createMyAccessApi(client: ApiClient): MyAccessApi {
  return {
    getRequestableRoles: () => client.get<string[]>("/access-requests/roles"),
    getMyRequests: () => client.get<AccessRequestDto[]>("/access-requests/mine"),
    getMyTemporaryRoles: () => client.get<TemporaryRoleDto[]>("/temporary-roles/mine"),
    askForRole: (role, reason, until) => client.post<AccessRequestDto>("/access-requests", { role, reason, until: until ?? null }),
    withdrawRequest: (id) => client.post<AccessRequestDto>(`/access-requests/${id}/withdraw`, {}),
  };
}

/** The workspaces a role lets its holder into, when the society has the modules they need. */
export function portalsOpenedBy(role: string, permissions: readonly string[]): string[] {
  return PORTAL_LIST.filter((portal) => evaluatePortalAccess(portal.id, {
    userId: "preview",
    role,
    permissions,
    communityId: 1,
    enabledModules: getPortalAccessRule(portal.id).anyModules ?? [],
  }).allowed).map((portal) => portal.name.replace(/^Mana /, ""));
}
