import { useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import {
  BookOpen, CalendarCheck, ClipboardList, GraduationCap, LayoutDashboard, LogOut, Megaphone, Menu, NotebookPen,
  School, Search, Settings, TrendingDown, UserPlus, Users, UsersRound, Wallet,
} from 'lucide-react';
import { logout } from 'zitejs/auth';
import { Sheet, SheetContent } from '@project/components/ui/sheet';
import { cn } from '@project/components/lib/utils';
import { searchStudents } from '../lib/core.functions';
import type { Role } from '../lib/util';
import { Avatar } from './kit';

type NavItem = { to: string; label: string; icon: typeof Users; roles: Role[] };
const A: Role[] = ['Super Admin'];
const O: Role[] = ['Super Admin', 'Accountant'];
const ALL: Role[] = ['Super Admin', 'Accountant', 'Teacher'];
const T: Role[] = ['Super Admin', 'Teacher'];
export const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ALL },
  { to: '/admissions', label: 'Admission Management', icon: UserPlus, roles: O },
  { to: '/students', label: 'Student Management', icon: Users, roles: ALL },
  { to: '/staff', label: 'Staff Management', icon: UsersRound, roles: A },
  { to: '/classes', label: 'Classes & Subjects', icon: School, roles: A },
  { to: '/attendance', label: 'Manage Attendance', icon: CalendarCheck, roles: T },
  { to: '/fees', label: 'Accounting & Fees', icon: Wallet, roles: O },
  { to: '/expenses', label: 'Expense Management', icon: TrendingDown, roles: O },
  { to: '/exams', label: 'Exam Management', icon: GraduationCap, roles: T },
  { to: '/diary', label: 'Daily Homework Diary', icon: NotebookPen, roles: T },
  { to: '/notices', label: 'School Noticeboard', icon: Megaphone, roles: ALL },
  { to: '/settings', label: 'Settings', icon: Settings, roles: A },
];

function Sidebar({ role, name, school, onNavigate }: { role: Role; name: string; school: string; onNavigate?: () => void }) {
  const path = useRouterState({ select: s => s.location.pathname });
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="dots-strip h-14 shrink-0" />
      <div className="flex items-center gap-3 px-4 py-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow"><BookOpen className="h-6 w-6" /></div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{school}</div>
          <div className="flex items-center gap-1.5 text-xs opacity-80"><span className="h-2 w-2 rounded-full bg-tile-green" />{role}</div>
        </div>
      </div>
      <div className="bg-black/20 px-4 py-2 text-[11px] font-medium uppercase tracking-wider opacity-60">Main navigation</div>
      <nav className="flex-1 overflow-y-auto py-1">
        {NAV.filter(n => n.roles.includes(role)).map(n => {
          const active = n.to === '/' ? path === '/' : path.startsWith(n.to);
          return (
            <Link key={n.to} to={n.to as '/'} onClick={onNavigate}
              className={cn('flex items-center gap-3 border-l-4 px-4 py-2.5 text-[13px] font-medium transition-colors',
                active ? 'border-sidebar-primary bg-sidebar-accent' : 'border-transparent hover:bg-sidebar-accent/60')}>
              <n.icon className="h-4 w-4 shrink-0" />
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border px-4 py-3 text-xs opacity-70">Signed in as {name}</div>
    </div>
  );
}

function StudentSearch() {
  const [q, setQ] = useState('');
  const [debounced] = useDebounce(q, 300);
  const { data = [] } = useQuery({ queryKey: ['students', 'search', debounced], queryFn: () => searchStudents({ data: { q: debounced } }), enabled: debounced.length >= 2 });
  return (
    <div className="relative w-full max-w-xs">
      <div className="flex overflow-hidden rounded-md">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search Student…" className="w-full bg-white/10 px-3 py-1.5 text-sm text-white placeholder:text-white/70 outline-none" />
        <span className="flex items-center bg-tile-red px-3"><Search className="h-4 w-4" /></span>
      </div>
      {q.length >= 2 && (
        <div className="absolute z-40 mt-1 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg">
          {data.length === 0 ? <div className="p-3 text-sm text-muted-foreground">No students found</div> : data.map(s => (
            <Link key={s.id} to="/students/$id" params={{ id: s.id }} onClick={() => setQ('')} className="flex justify-between px-3 py-2 text-sm hover:bg-muted">
              <span>{s.name}</span><span className="text-muted-foreground">#{s.admissionNumber}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function AppShell({ role, name, photo, session, school, children }: { role: Role; name: string; photo: string | null; session: string; school: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 lg:block"><Sidebar role={role} name={name} school={school} /></aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0"><Sidebar role={role} name={name} school={school} onNavigate={() => setOpen(false)} /></SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 bg-primary px-4 text-primary-foreground shadow">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          {role !== 'Teacher' && <StudentSearch />}
          <span className="hidden rounded-md bg-tile-pink px-3 py-1 text-xs font-medium sm:inline-flex"><ClipboardList className="mr-1.5 h-3.5 w-3.5" />Session {session}</span>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="hidden items-center gap-2 sm:flex"><Avatar name={name} photo={photo} className="h-7 w-7" />{name}</span>
            <button onClick={() => logout()} className="flex items-center gap-1.5 hover:opacity-80"><LogOut className="h-4 w-4" />Log Out</button>
          </div>
        </header>
        <main className="print-area flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}


