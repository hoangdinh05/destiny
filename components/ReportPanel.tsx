'use client';
import { useEffect, useRef } from 'react';
import type { DayCard, ReportView } from '@/lib/menhly/view';

function Bloc({ c }: { c: DayCard }) {
  return (
    <figure className={`bloc${c.weekday === 'Chủ Nhật' ? ' sunday' : ''}`}>
      <figcaption>{c.name}</figcaption>
      <p>Tháng {c.month} năm {c.year}</p>
      <strong>{c.day}</strong>
      <p className="weekday">{c.weekday}{c.time ? `, ${c.time}` : ''}</p>
      <p className="lunar">Âm lịch {c.lunar}</p>
      <p>{c.pillars}{c.time ? '' : ', chưa rõ giờ'}</p>
    </figure>
  );
}
/** `html` do máy chủ dựng từ báo cáo và đã thoát mọi ký tự HTML. */
export function ReportPanel({ report, actions, children }: { report: ReportView; actions: React.ReactNode; children?: React.ReactNode }) {
  const top = useRef<HTMLElement>(null);
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start' }); }, []);
  return (
    <section className="result" ref={top} tabIndex={-1} aria-label="Kết quả">
      <div className="summary">
        <div className="blocs">{report.cards.map((c, i) => <Bloc key={i} c={c} />)}</div>
        <div>{children}<h2>{report.title.charAt(0) + report.title.slice(1).toLocaleLowerCase('vi')}</h2>{report.warnings.map((w, i) => <p className="warn" key={i}>{w}</p>)}<div className="actions">{actions}</div></div>
      </div>
      <div className="reader">
        <nav className="toc" aria-label="Mục lục"><details open><summary>Mục lục</summary><ol>{report.toc.map((t, i) => <li key={i}><a href={`#muc-${i + 1}`}>{t}</a></li>)}</ol></details></nav>
        <article className="report" dangerouslySetInnerHTML={{ __html: report.html }} />
      </div>
    </section>
  );
}
