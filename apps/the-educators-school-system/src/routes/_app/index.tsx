import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { meQuery } from '../../lib/queries';
import { AdminDashboard } from '../../components/dashboard/AdminDashboard';
import { TeacherDashboard } from '../../components/dashboard/TeacherDashboard';

export const Route = createFileRoute('/_app/')({
  head: () => ({ meta: [{ title: 'Dashboard | The Educators' }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(meQuery);
  return data.staff?.role === 'Teacher' ? <TeacherDashboard /> : <AdminDashboard session={data.session} />;
}
