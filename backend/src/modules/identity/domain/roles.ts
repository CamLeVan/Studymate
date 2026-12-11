export const roles = ['student', 'lecturer', 'admin', 'super_admin'] as const;

export type Role = (typeof roles)[number];

const roleSet = new Set<string>(roles);

export function isRole(value: string): value is Role {
  return roleSet.has(value);
}

export function canManageSystem(role: Role): boolean {
  return role === 'super_admin';
}

export function canAdministerUsers(role: Role): boolean {
  return role === 'admin' || role === 'super_admin';
}
