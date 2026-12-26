'use client';
import { useState } from 'react';
import type { ReportView } from '@/lib/menhly/view';
import { download, post } from './api';
import { Ask } from './Ask';
import { Emblem, SYSTEMS } from './Emblem';
import { Left } from './Left';
import { EMPTY, PersonFields, type Person, type Trait } from './PersonFields';
import { ReportPanel } from './ReportPanel';
import { SkyWheel } from './Sky';

type Task = '' | 'report' | 'word' | 'ai';
type Sections = Record<string, string>;
export function Reading({ places, traits, hasAi, today, left: start }: { left: number | null; today: string; places: string[]; traits: Trait[]; hasAi: boolean }) {
  const [person, setPerson] = useState<Person>(EMPTY), [task, setTask] = useState<Task>(''), [left, setLeft] = useState(start), [error, setError] = useState(''), [editing, setEditing] = useState(false);
  /* `for` là dữ liệu đã dùng để lập báo cáo, nên sửa biểu mẫu không làm lệch tệp Word hay phần hỏi đáp. */
  const [done, setDone] = useState<{ id: number; for: Person; ai: Sections; view: ReportView } | null>(null);
  async function run(kind: Task, work: () => Promise<void>) { setTask(kind); setError(''); try { await work(); } catch (e) { setError((e as Error).message); } setTask(''); }
  const create = () => run('report', async () => { const view = await post<ReportView>('/api/bao-cao', { person }); setLeft(view.left ?? null); setDone({ id: Date.now(), for: person, ai: {}, view }); setEditing(false); });
  const expand = () => run('ai', async () => {
    const { sections, errors } = await post<{ sections: Sections; errors: string[] }>('/api/luan-giai', { person: done!.for });
    const view = await post<ReportView>('/api/bao-cao', { person: done!.for, ai: sections });
    setDone({ ...done!, ai: sections, view }); if (errors.length) setError(errors.join(' '));
  });
  const alert = error && <p className="error" role="alert">{error}</p>;
  return (
    <>
      {(!done || editing) && <div className="hero">
        <div className="hero-in">
          {!done && <div className="intro"><h1>Xem mệnh lý theo ngày sinh</h1><p>Tử Vi, Bát Tự, chiêm tinh, thần số và 9 hệ khác. Chưa biết giờ sinh vẫn xem được.</p></div>}
          <form className="sheet" onSubmit={e => { e.preventDefault(); void create(); }}>
            <PersonFields legend="Người được xem" value={person} onChange={setPerson} places={places} traits={traits} />
            <div className="actions"><button className="main" disabled={task !== ''}>{task === 'report' ? 'Đang lập lá số…' : 'Lập báo cáo'}</button>{done && <button type="button" className="quiet" onClick={() => { setPerson(done.for); setEditing(false); }}>Giữ báo cáo cũ</button>}{(!done || editing) && alert}<Left n={left} /></div>
          </form>
          <SkyWheel person={person} today={today} />
        </div>
        {!done && <section className="systems" aria-labelledby="systems"><h2 id="systems">Mười ba hệ được đọc cùng lúc</h2><ul>{SYSTEMS.map(([name, about], i) => <li key={name}><Emblem part={i + 1} /><div><h3>{name}</h3><p>{about}</p></div></li>)}</ul></section>}
      </div>}
      {done && <><ReportPanel key={done.id} report={done.view} actions={<>
        <button disabled={task !== ''} onClick={() => run('word', () => download('/api/bao-cao', { person: done.for, ai: done.ai }, done.view.fileName))}>{task === 'word' ? 'Đang tạo tệp…' : 'Tải bản Word'}</button>
        {!editing && <button className="quiet" disabled={task !== ''} onClick={() => { setError(''); setEditing(true); window.scrollTo(0, 0); }}>Sửa thông tin</button>}
        {hasAi && !Object.keys(done.ai).length && <button className="quiet" disabled={task !== ''} onClick={expand}>{task === 'ai' ? 'AI đang viết, khoảng một phút…' : 'Nhờ AI viết thêm phần 14 đến 16'}</button>}
        {hasAi && !Object.keys(done.ai).length && <small>Khi nhờ AI, nội dung lá số được gửi tới một dịch vụ bên ngoài, không kèm họ tên, ngày giờ và nơi sinh. Can chi và vị trí sao vẫn có thể giúp suy ra ngày sinh.</small>}
        {!editing && alert}
      </>} /><Ask key={`ask${done.id}`} person={done.for} hasAi={hasAi} /></>}
    </>
  );
}
