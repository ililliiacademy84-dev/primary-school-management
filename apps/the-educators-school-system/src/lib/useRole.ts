import { useSuspenseQuery } from '@tanstack/react-query';
import { meQuery } from './queries';
import type { Role } from './util';

/** The signed-in staff member's role, and a helper to check it against a list. */
export function useRole() {
  const { data } = useSuspenseQuery(meQuery);
  const role = (data.staff?.role ?? 'Teacher') as Role;
  return { role, is: (...roles: Role[]) => roles.includes(role), school: data.schoolName, session: data.session };
}
