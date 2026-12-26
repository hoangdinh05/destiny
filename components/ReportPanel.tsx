'use client';
import { useEffect, useRef, useState } from 'react';
import type { DayCard, ReportView } from '@/lib/menhly/view';
import { sky } from '@/lib/menhly/sky';
import { PalaceBoard } from './Board';
import { Emblem } from './Emblem';
import { Moon } from './Sky';

function BirthMoon({ c }: { c: DayCard }) {
  return (
    <figure className="birth-moon">
      <Moon phase={sky(c, c.time ? Number(c.time.split(':')[0]) : 12).phase} />
      <figcaption><b>{c.weekday}, {c.day}/{c.month}/{c.year}</b>{c.time && <span>{c.time}</span>}<span>Âm lịch {c.lunar}</span></figcaption>
    </figure>
  );
}
const GROUPS: [string, (part: number | null, i: number, firstPart: number) => boolean][] = [
  ['Đọc trước', (p, i, f) => p === null && i < f], ['Từng hệ thống', p => p !== null && p <= 13], ['Ghép lại', (p, i, f) => (p !== null ? p > 13 : i >= f)],
];
/** `html` do máy chủ dựng từ báo cáo và đã thoát mọi ký tự HTML. */
export function ReportPanel({ report, actions, children }: { report: ReportView; actions: React.ReactNode; children?: React.ReactNode }) {
  const top = useRef<HTMLElement>(null), reader = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [all, setAll] = useState(false);
  const { sections, cards } = report, n = sections.length, firstPart = sections.findIndex(s => s.part !== null);
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); }, []);
  function go(i: number) {
    setAt(i);
    requestAnimationFrame(() => (all ? document.getElementById(`muc-${i}`) : reader.current)?.scrollIntoView({ block: 'start' }));
  }
  const link = (i: number) => <li key={i}><button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>{sections[i].part && <span>{sections[i].part}</span>}{sections[i].label}</button></li>;
  return (
    <section className="result" ref={top} tabIndex={-1} aria-label="Kết quả">
      <div className="summary">
        <div className="blocs">{cards.map((c, i) => <BirthMoon key={i} c={c} />)}</div>
        <div>
          <h1>{cards.map(c => c.name).join(' và ')}</h1>
          {children}
          {cards.map((c, i) => <p className="pillars" key={i}>{cards.length > 1 && <b>{c.name}: </b>}{c.pillars}{c.time ? '' : ', chưa rõ giờ'}</p>)}
          {cards.length === 1 && !report.chart && <p className="warn">Chưa có giờ sinh nên chưa dựng được lá số Tử Vi 12 cung. Nếu biết khoảng giờ, bấm Sửa thông tin để thêm.</p>}
          {report.warnings.map((w, i) => <p className="warn" key={i}>{w}</p>)}
          <div className="actions">{actions}</div>
        </div>
      </div>
      {report.chart && <PalaceBoard chart={report.chart} />}
      <div className={`reader${all ? ' all' : ''}`} ref={reader}>
        <nav className="toc" aria-label="Các mục của báo cáo">
          {firstPart < 0 ? <ol>{sections.map((_, i) => link(i))}</ol> : GROUPS.map(([title, has]) => <div key={title}><h2>{title}</h2><ol>{sections.map((s, i) => (has(s.part, i, firstPart) ? link(i) : null))}</ol></div>)}
          <label className="check"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} />Hiện tất cả trên một trang</label>
        </nav>
        <div className="jump"><label htmlFor="jump">Đang đọc</label><select id="jump" value={at} onChange={e => go(Number(e.target.value))}>{sections.map((s, i) => <option key={i} value={i}>{s.part ? `${s.part}. ` : ''}{s.label}</option>)}</select></div>
        <div className="report">
          {sections.map((s, i) => (
            <article key={i} id={`muc-${i}`} className={i === at || all ? undefined : 'off'}>
              <header><Emblem part={s.part} /><h2>{s.label}</h2></header>
              <div dangerouslySetInnerHTML={{ __html: s.html }} />
            </article>
          ))}
          {!all && <div className="pager">{at > 0 && <button type="button" className="quiet" onClick={() => go(at - 1)}>Trước: {sections[at - 1].label}</button>}{at < n - 1 && <button type="button" onClick={() => go(at + 1)}>Tiếp: {sections[at + 1].label}</button>}</div>}
        </div>
      </div>
    </section>
  );
}
