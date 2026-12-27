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
  kind: "ROLE_CREATED" | "ROLE_DELETED" | "PERMISSIONS_CHANGED" | "PERMISSIONS_RESET" | "PERSON_ROLES_CHANGED" | "PERSON_PERMISSIONS_CHANGED";
  role: string | null;
  personId: number | null;
  personName: string | null;
  added: string[];
  removed: string[];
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

interface UserDto {
  id: number;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  block?: string | null;
  flatNo?: string | null;
  role?: string | null;
  roles?: string[] | null;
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
}

function toPerson(user: UserDto): RolePerson {
  const home = [user.block, user.flatNo].filter(Boolean).join("-");
  const roles = user.roles?.length ? user.roles : (user.role ?? "").split(",").map((role) => role.trim()).filter(Boolean);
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
