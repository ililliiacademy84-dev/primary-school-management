import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { PageHeader } from '../../components/kit';
import { saveSettings } from '../../lib/core.functions';
import { meQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/settings')({
  head: () => ({ meta: [{ title: 'Settings | The Educators' }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { data } = useSuspenseQuery(meQuery);
  const [v, setV] = useState({ session: data.session, schoolName: data.schoolName });
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveSettings({ data: v }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['staff', 'me'] }); toast.success('Settings saved'); },
    onError: e => toast.error(e.message),
  });
  return (
    <div className="max-w-lg">
      <PageHeader title="General Settings" icon={Settings} />
      <div className="space-y-4 rounded-lg border bg-card p-5 shadow-sm">
        <div className="space-y-1.5"><Label>School name</Label><Input value={v.schoolName} onChange={e => setV({ ...v, schoolName: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Current session</Label><Input value={v.session} onChange={e => setV({ ...v, session: e.target.value })} placeholder="2026-2027" /></div>
        <Button disabled={v.schoolName.trim().length < 2 || v.session.trim().length < 4 || save.isPending} onClick={() => save.mutate()}>Save settings</Button>
      </div>
    </div>
  );
}
