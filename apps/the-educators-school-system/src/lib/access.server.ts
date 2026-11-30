import { zite } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';
import type { Role } from './util';

type U = { id: string; email: string; name?: string | null };

/** Finds the signed-in person's staff record. The very first person to sign in, while no Super Admin exists, becomes one. */
export async function getStaffFor(user: U) {
  const email = user.email.toLowerCase();
  const { records } = await zite.staff.findAll({ limit: 500 });
  const mine = records.find(s => (s.email ?? '').toLowerCase() === email && s.active !== false);
  if (mine) return mine;
  if (!records.some(s => s.role === 'Super Admin')) {
    return zite.staff.create({
      record: { fullName: user.name || email.split('@')[0], email, role: 'Super Admin', active: true },
    });
  }
  return null;
}

export async function requireRole(user: U, roles: Role[]) {
  const staff = await getStaffFor(user);
  if (!staff) throw new ZiteError('FORBIDDEN', 'Your email is not registered as school staff.');
  if (!roles.includes(staff.role as Role)) throw new ZiteError('FORBIDDEN', 'You do not have access to this area.');
  return staff;
}

export const ADMIN: Role[] = ['Super Admin'];
export const OFFICE: Role[] = ['Super Admin', 'Accountant'];
export const ALL: Role[] = ['Super Admin', 'Accountant', 'Teacher'];
