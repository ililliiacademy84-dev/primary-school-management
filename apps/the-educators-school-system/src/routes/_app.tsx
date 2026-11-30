import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { loginHref } from 'zitejs/start';
import { logout } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { AppShell } from '../components/AppShell';
import { meQuery } from '../lib/queries';
import type { Role } from '../lib/util';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  beforeLoad: ({ context, location }) => {
    if (!context.user) throw redirect({ href: loginHref(location.href), reloadDocument: true });
    return { user: context.user };
  },
  loader: ({ context }) => context.queryClient.query(meQuery),
  component: Layout,
});

function Layout() {
  const { data } = useSuspenseQuery(meQuery);
  if (!data.staff) return <NotRegistered />;
  return (
    <AppShell role={data.staff.role as Role} name={data.staff.name} photo={data.staff.photo} session={data.session} school={data.schoolName}>
      <Outlet />
    </AppShell>
  );
}

function NotRegistered() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-primary p-6">
      <div className="max-w-md rounded-2xl bg-card p-8 text-center shadow-xl">
        <ShieldAlert className="mx-auto h-12 w-12 text-tile-red" />
        <h1 className="mt-4 text-xl font-semibold">Not registered as staff</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your email isn't on the school's staff list. Ask the school administrator to add you under Staff Management, then sign in again.
        </p>
        <Button className="mt-6" onClick={() => logout()}>Sign out</Button>
      </div>
    </div>
  );
}
