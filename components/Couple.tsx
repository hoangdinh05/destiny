'use client';
import { useState } from 'react';
import type { CompatView } from '@/lib/menhly/view';
import { download, post } from './api';
import { Left } from './Left';
import { EMPTY, PersonFields, type Person } from './PersonFields';
import { ReportPanel } from './ReportPanel';
import { TwoMoons } from './Sky';

export function Couple({ places, today, left: start }: { left: number | null; places: string[]; today: string }) {
  const [a, setA] = useState<Person>(EMPTY), [b, setB] = useState<Person>(EMPTY), [busy, setBusy] = useState(false), [left, setLeft] = useState(start), [error, setError] = useState(''), [editing, setEditing] = useState(false);
  const [done, setDone] = useState<{ id: number; body: { a: Person; b: Person }; view: CompatView } | null>(null);
  async function run(work: () => Promise<void>) { setBusy(true); setError(''); try { await work(); } catch (e) { setError((e as Error).message); } setBusy(false); }
  const alert = error && <p className="error" role="alert">{error}</p>;
  return (
    <>
      {(!done || editing) && <div className="hero"><div className="hero-in one">
        {!done && <div className="intro"><h1>Hai người hợp nhau ở đâu</h1><p>Kết quả gồm mức hợp theo bảy hệ và năm tới của hai người theo từng tháng. Thiếu giờ sinh vẫn xem được.</p></div>}
        {!done && <TwoMoons a={a} b={b} today={today} />}
      <form className="sheet" onSubmit={e => { e.preventDefault(); void run(async () => { const body = { a, b }, view = await post<CompatView>('/api/hop-doi', body); setLeft(view.left ?? null); setDone({ id: Date.now(), body, view }); setEditing(false); }); }}>
        <div className="pair"><PersonFields legend="Người thứ nhất" value={a} onChange={setA} places={places} /><PersonFields legend="Người thứ hai" value={b} onChange={setB} places={places} /></div>
        <div className="actions"><button className="main" disabled={busy}>{busy ? 'Đang so hai lá số…' : 'Xem mức hợp'}</button>{done && <button type="button" className="quiet" onClick={() => { setA(done.body.a); setB(done.body.b); setEditing(false); }}>Giữ kết quả cũ</button>}{alert}<Left n={left} /></div>
      </form>
      </div></div>}
      {done && <ReportPanel key={done.id} report={done.view} actions={<><button disabled={busy} onClick={() => run(() => download('/api/hop-doi', done.body, done.view.fileName))}>Tải bản Word</button>{!editing && <><button className="quiet" disabled={busy} onClick={() => { setError(''); setEditing(true); window.scrollTo(0, 0); }}>Sửa thông tin</button>{alert}</>}</>}>
        <p className="percent"><strong>{done.view.percent}%</strong> <span>{done.view.label}{done.view.low !== done.view.high && `. Tùy giờ sinh, từ ${done.view.low}% đến ${done.view.high}%`}</span></p>
      </ReportPanel>}
    </>
  );
}
