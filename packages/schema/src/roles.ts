import { ROLES, type Role } from "./enums";

/** Higher rank = more authority. Roles are strictly ordered for now; see DECISIONS.md D-008. */
const RANK: Record<Role, number> = { viewer: 0, agent: 1, manager: 2, admin: 3, owner: 4 };

export function roleAtLeast(actual: Role, required: Role): boolean {
  return RANK[actual] >= RANK[required];
}

export const PERMISSIONS = {
  "org.manage": "admin",
  "org.billing": "owner",
  "members.manage": "admin",
  "property.edit": "manager",
  "property.publish": "manager",
  "leads.view": "agent",
  "leads.edit": "agent",
  "analytics.view": "viewer",
  "audit.view": "admin",
} as const satisfies Record<string, Role>;
export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role, permission: Permission): boolean {
  return roleAtLeast(role, PERMISSIONS[permission]);
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}
