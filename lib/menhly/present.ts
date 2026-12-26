/** Đổi báo cáo sang dạng giao diện cần. */
import type { MenhlyResult } from './engine';
import type { Report } from './report/blocks';
import { palaceReading } from './report/systems';
import { toSections } from './report/web';
import { PALACE_ABOUT } from './data/text';
import { BRIGHT_NAMES } from './systems/tuvi';
import type { ChartView, DayCard, ReportView } from './view';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
function card(r: MenhlyResult): DayCard {
  const i = r.input, l = r.lunar, p = r.battu.facts.pillars, p2 = (n: number) => String(n).padStart(2, '0');
  return {
    name: i.name, weekday: WEEKDAYS[new Date(Date.UTC(i.year, i.month - 1, i.day)).getUTCDay()], day: i.day, month: i.month, year: i.year, time: i.time ? `${p2(i.time.hour)}:${p2(i.time.minute)}` : null,
    lunar: `${l.day} tháng ${l.month}${l.leap ? ' nhuận' : ''} năm ${l.yearName}`, pillars: p.map(x => `${{ year: 'Năm', month: 'tháng', day: 'ngày', hour: 'giờ' }[x.key]} ${x.name}`).join(', '),
  };
}
function chart(r: MenhlyResult): ChartView | null {
  const c = r.tuvi.facts.chart;
  if (!c) return null;
  return {
    cuc: c.cucName, yearName: r.tuvi.facts.yearName, lifeRuler: c.lifeRuler, bodyRuler: c.bodyRuler, bodyIn: c.bodyIn,
    palaces: c.palaces.map((p, i) => ({
      name: p.name, branch: p.branch, stem: p.stemName, about: PALACE_ABOUT[p.name], isBody: p.isBody, current: i === c.currentDecade,
      major: p.major.map(s => ({ name: s.name, bright: s.bright && BRIGHT_NAMES[s.bright], hoa: s.hoa })), minor: p.minor.map(s => `${s.name}${s.hoa ? ` Hóa ${s.hoa}` : ''}`), others: [...p.others, p.lifeStage], borrowed: p.borrowed,
      ages: p.decadeAge.join('–'), years: p.decadeYears.join('–'), reading: palaceReading(p),
    })),
  };
}
export const present = (report: Report, people: MenhlyResult[]): ReportView => ({
  title: report.title, subtitle: report.subtitle, fileName: report.fileName, sections: toSections(report), chart: people.length === 1 ? chart(people[0]) : null,
  warnings: people.flatMap(p => p.input.warnings.map(w => (people.length > 1 ? `${p.input.name}: ${w}` : w))), cards: people.map(card),
});
