'use client';
import { useState } from 'react';
import type { CompatView } from '@/lib/menhly/view';
import { download, post } from './api';
import { EMPTY, PersonFields, type Person } from './PersonFields';
import { ReportPanel } from './ReportPanel';

export function Couple({ places }: { places: string[] }) {
  const [a, setA] = useState<Person>(EMPTY), [b, setB] = useState<Person>(EMPTY), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [done, setDone] = useState<{ id: number; body: { a: Person; b: Person }; view: CompatView } | null>(null);
  async function run(work: () => Promise<void>) { setBusy(true); setError(''); try { await work(); } catch (e) { setError((e as Error).message); } setBusy(false); }
  const alert = error && <p className="error" role="alert">{error}</p>;
  return (
    <>
      <form className="sheet" onSubmit={e => { e.preventDefault(); void run(async () => { const body = { a, b }, view = await post<CompatView>('/api/hop-doi', body); setDone({ id: Date.now(), body, view }); }); }}>
        <div className="pair"><PersonFields legend="Người thứ nhất" value={a} onChange={setA} places={places} /><PersonFields legend="Người thứ hai" value={b} onChange={setB} places={places} /></div>
        <button className="main" disabled={busy}>{busy ? 'Đang so hai lá số…' : 'Xem mức hợp'}</button>
        {!done && alert}
      </form>
      {done && <ReportPanel key={done.id} report={done.view} actions={<><button disabled={busy} onClick={() => run(() => download('/api/hop-doi', done.body, done.view.fileName))}>Tải bản Word</button>{alert}</>}>
        <p className="percent"><strong>{done.view.percent}%</strong> <span>{done.view.label}{done.view.low !== done.view.high && `. Tùy giờ sinh, từ ${done.view.low}% đến ${done.view.high}%`}</span></p>
      </ReportPanel>}
    </>
  );
}
