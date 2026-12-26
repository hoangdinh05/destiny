/** Đổi báo cáo sang dạng giao diện cần. */
import type { MenhlyResult } from './engine';
import type { Report } from './report/blocks';
import { toHtmlBody } from './report/render';
import type { DayCard, ReportView } from './view';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
function card(r: MenhlyResult): DayCard {
  const i = r.input, l = r.lunar, p = r.battu.facts.pillars, p2 = (n: number) => String(n).padStart(2, '0');
  return {
    name: i.name, weekday: WEEKDAYS[new Date(Date.UTC(i.year, i.month - 1, i.day)).getUTCDay()], day: i.day, month: i.month, year: i.year, time: i.time ? `${p2(i.time.hour)}:${p2(i.time.minute)}` : null,
    lunar: `${l.day} tháng ${l.month}${l.leap ? ' nhuận' : ''} năm ${l.yearName}`, pillars: p.map(x => `${{ year: 'Năm', month: 'tháng', day: 'ngày', hour: 'giờ' }[x.key]} ${x.name}`).join(', '),
  };
}
export const present = (report: Report, people: MenhlyResult[]): ReportView => ({
  title: report.title, subtitle: report.subtitle, fileName: report.fileName, html: toHtmlBody(report), toc: report.blocks.flatMap(b => (b.t === 'h' && b.level === 1 ? [b.text] : [])),
  warnings: people.flatMap(p => p.input.warnings.map(w => (people.length > 1 ? `${p.input.name}: ${w}` : w))), cards: people.map(card),
});
