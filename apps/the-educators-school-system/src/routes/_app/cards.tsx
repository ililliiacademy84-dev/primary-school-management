import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Award, IdCard, Printer } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Label } from '@project/components/ui/label';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { Avatar, Empty, PageHeader } from '../../components/kit';
import { ModuleManager, moduleQuery } from '../../components/ModuleManager';
import { getCardPeople } from '../../lib/ops.functions';
import { structureQuery } from '../../lib/queries';
import { dateLabel, todayIso } from '../../lib/util';
import { useRole } from '../../lib/useRole';

export const Route = createFileRoute('/_app/cards')({
  head: () => ({ meta: [{ title: 'ID Cards & Certificates | The Educators' }] }),
  component: Cards,
});

type Kind = 'Student' | 'Staff';
function usePeople(kind: Kind, sectionId: string) {
  return useQuery({ queryKey: ['cards', kind, sectionId], queryFn: () => getCardPeople({ data: { kind, sectionId: sectionId || undefined } }), enabled: kind === 'Staff' || !!sectionId });
}

function Pickers({ kind, setKind, sectionId, setSection }: { kind: Kind; setKind: (k: Kind) => void; sectionId: string; setSection: (s: string) => void }) {
  const { data: st } = useQuery(structureQuery);
  return (
    <div className="no-print flex flex-wrap items-end gap-3">
      <div className="space-y-1.5"><Label>For</Label>
        <Select value={kind} onValueChange={v => setKind(v as Kind)}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="Student">Students</SelectItem><SelectItem value="Staff">Staff</SelectItem></SelectContent></Select></div>
      {kind === 'Student' && <div className="space-y-1.5"><Label>Section</Label>
        <Select value={sectionId || undefined} onValueChange={setSection}><SelectTrigger className="w-48"><SelectValue placeholder="Choose section" /></SelectTrigger>
          <SelectContent>{st?.sections.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}</SelectContent></Select></div>}
    </div>
  );
}

function IdCards() {
  const { school, session } = useRole();
  const [kind, setKind] = useState<Kind>('Student');
  const [sectionId, setSection] = useState('');
  const { data, isLoading } = usePeople(kind, sectionId);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><Pickers {...{ kind, setKind, sectionId, setSection }} />
        <Button className="no-print" disabled={!data?.length} onClick={() => window.print()}><Printer className="mr-1.5 h-4 w-4" />Print cards</Button></div>
      {isLoading ? <Skeleton className="h-60" /> : !data?.length ? <Empty text={kind === 'Student' ? 'Choose a section to see its cards.' : 'No staff found.'} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-3">
          {data.map(p => (
            <div key={p.id} className="break-inside-avoid overflow-hidden rounded-xl border-2 border-primary bg-white text-black shadow-sm">
              <div className="bg-primary px-3 py-2 text-center text-primary-foreground"><div className="text-sm font-bold">{school}</div><div className="text-[10px] uppercase tracking-wider opacity-80">{kind} identity card · {session}</div></div>
              <div className="flex gap-3 p-3">
                <Avatar name={p.name} photo={p.photo} className="h-20 w-16 rounded-md text-lg" />
                <div className="min-w-0 space-y-0.5 text-xs">
                  <div className="truncate text-sm font-semibold">{p.name}</div>
                  <div>{kind === 'Student' ? 'Adm. No' : 'Staff ID'}: <b>{p.code || '—'}</b></div>
                  <div>{kind === 'Student' ? 'Class' : 'Role'}: {p.sub}</div>
                  {p.extra && <div>DOB: {dateLabel(p.extra)}</div>}
                  <div>{kind === 'Student' ? 'Guardian' : 'Phone'}: {p.phone || '—'}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Certificates() {
  const { school } = useRole();
  const { data: templates = [] } = useQuery(moduleQuery('certificates'));
  const [tplId, setTpl] = useState('');
  const tpl = templates.find(t => t.id === tplId);
  const kind = (tpl?.for as Kind) ?? 'Student';
  const [sectionId, setSection] = useState('');
  const { data: people } = usePeople(kind, sectionId);
  const [personId, setPerson] = useState('all');
  const list = (people ?? []).filter(p => personId === 'all' || p.id === personId);
  const fill = (s: string, p: { name: string; code: string; sub: string }) => s.replace(/\{name\}/g, p.name).replace(/\{admissionNumber\}/g, p.code).replace(/\{class\}/g, p.sub).replace(/\{role\}/g, p.sub).replace(/\{date\}/g, dateLabel(todayIso())).replace(/\{school\}/g, school);
  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-end gap-3">
        <div className="space-y-1.5"><Label>Template</Label>
          <Select value={tplId || undefined} onValueChange={setTpl}><SelectTrigger className="w-56"><SelectValue placeholder="Choose template" /></SelectTrigger>
            <SelectContent>{templates.map(t => <SelectItem key={t.id} value={t.id}>{String(t.templateName)}</SelectItem>)}</SelectContent></Select></div>
        {tpl && kind === 'Student' && <Pickers kind={kind} setKind={() => {}} sectionId={sectionId} setSection={setSection} />}
        {!!people?.length && <div className="space-y-1.5"><Label>Person</Label>
          <Select value={personId} onValueChange={setPerson}><SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Everyone listed</SelectItem>{people.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>}
        <Button disabled={!tpl || !list.length} onClick={() => window.print()}><Printer className="mr-1.5 h-4 w-4" />Print certificates</Button>
      </div>
      {!tpl ? <Empty text="Create a template below, then choose it here." /> : list.map(p => (
        <div key={p.id} className="mx-auto max-w-3xl break-after-page rounded-lg border-[10px] border-double border-primary bg-white p-10 text-center text-black">
          <Award className="mx-auto h-12 w-12 text-primary" />
          <div className="mt-2 text-sm uppercase tracking-[0.3em]">{school}</div>
          <h2 className="mt-4 font-serif text-3xl font-bold">{String(tpl.heading || 'Certificate')}</h2>
          <p className="mt-2 text-sm">This is to certify that</p>
          <div className="mt-2 font-serif text-2xl italic">{p.name}</div>
          <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm">{fill(String(tpl.body ?? ''), p)}</p>
          <div className="mt-12 flex justify-between px-8 text-xs"><span className="border-t border-black px-6 pt-1">Date: {dateLabel(todayIso())}</span><span className="border-t border-black px-6 pt-1">Head of School</span></div>
        </div>
      ))}
      <div className="no-print"><h3 className="mb-2 font-semibold">Certificate templates</h3><ModuleManager module="certificates" canEdit defaults={{ for: 'Student' }} /></div>
    </div>
  );
}

function Cards() {
  return (
    <div className="space-y-4">
      <PageHeader title="ID Cards & Certificates" icon={IdCard} />
      <Tabs defaultValue="cards">
        <TabsList className="no-print mb-4"><TabsTrigger value="cards">ID card printing</TabsTrigger><TabsTrigger value="certs">Certificates</TabsTrigger><TabsTrigger value="issued">Issued to students (portal)</TabsTrigger></TabsList>
        <TabsContent value="cards"><IdCards /></TabsContent>
        <TabsContent value="certs"><Certificates /></TabsContent>
        <TabsContent value="issued"><ModuleManager module="issuedCerts" canEdit /></TabsContent>
      </Tabs>
    </div>
  );
}
