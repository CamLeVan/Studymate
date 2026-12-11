import { describe, expect, it } from 'vitest';
import { canAdministerUsers, canManageSystem, isRole, roles } from '../src/modules/identity/domain/roles.js';

describe('identity roles', () => {
  it('defines only the approved baseline roles', () => {
    expect(roles).toEqual(['student', 'lecturer', 'admin', 'super_admin']);
    expect(isRole('student')).toBe(true);
    expect(isRole('owner')).toBe(false);
  });

  it('prevents an admin from performing super-admin operations', () => {
    expect(canAdministerUsers('admin')).toBe(true);
    expect(canManageSystem('admin')).toBe(false);
    expect(canManageSystem('super_admin')).toBe(true);
  });
});
