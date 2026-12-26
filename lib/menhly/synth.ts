/**
 * Lớp tổng hợp: đếm đồng thuận giữa các hệ, cộng vận từng năm, tìm cặp đối lập, chấm tám khía cạnh cuộc đời.
 * Mọi điểm ở đây là thang tự đặt để so sánh nội bộ, không phải xác suất.
 */
import { ELEMENTS, elementStep, mod, yearPillar } from './core/canchi';
import { SYSTEMS, SYSTEM_NAMES, type MenhlyResult, type SystemKey } from './engine';
import { computeBattu } from './systems/battu';
import { palaceScore, type PalaceName } from './systems/tuvi';
import { THEMES, type ThemeCode } from './core/types';

export interface ThemeVote { code: ThemeCode; label: string; systems: string[]; stars: number }
export interface MasterYear { year: number; age: number; name: string; score: number; stars: number; good: string[]; hard: string[]; notes: { system: string; score: number; note: string }[]; personalYear: number; romance: string[] }
export interface Tension { title: string; a: string; b: string; advice: string }
export interface AreaEvidence { system: string; text: string }
export type AreaKey = 'tinh_cach' | 'su_nghiep' | 'tai_loc' | 'tinh_cam' | 'gia_dinh' | 'suc_khoe' | 'hoc_van' | 'tinh_than';
export interface Area { key: AreaKey; title: string; level: number; evidence: AreaEvidence[] }
export interface Synthesis {
  votes: ThemeVote[]; votingSystems: number; years: MasterYear[]; past: { year: number; age: number; name: string; events: string[] }[]; tensions: Tension[]; areas: Area[];
  milestones: { year: number; age: number; text: string }[];
}

const ageIn = (r: MenhlyResult, year: number) => year - r.input.year;
const starsFor = (n: number) => (n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0);

export function countThemes(r: MenhlyResult): { votes: ThemeVote[]; votingSystems: number } {
  const by = new Map<ThemeCode, string[]>();
  for (const k of SYSTEMS) for (const t of r[k].themes) by.set(t, [...(by.get(t) ?? []), SYSTEM_NAMES[k]]);
  const votes = [...by].map(([code, systems]) => ({ code, label: THEMES[code], systems, stars: starsFor(systems.length) })).sort((a, b) => b.systems.length - a.systems.length);
  return { votes, votingSystems: SYSTEMS.filter(k => r[k].themes.length).length };
}

/* ── Vận năm ── */
/** Trọng số: hệ ngắn hạn (năm cá nhân, sao năm) nặng ở ba năm đầu, hệ dài hạn nặng về sau. */
function weight(k: SystemKey, index: number, known: boolean): number {
  const near = index < 3;
  switch (k) {
    case 'battu': return 1.4;
    case 'tuvi': return known ? 1.2 : 0.4;
    case 'tay': return near ? 1.1 : 0.9;
    case 'veda': return known ? 1.1 : 0.6;
    case 'thanso': return near ? 0.9 : 0.5;
    case 'cuutinh': return near ? 0.8 : 0.5;
    default: return 0;
  }
}
const TIMED: SystemKey[] = ['battu', 'tuvi', 'tay', 'veda', 'thanso', 'cuutinh'];
/** Dấu hiệu duyên tình của một năm: Đào Hoa, Hồng Loan, Thiên Hỷ theo tuổi, sao phối ngẫu lộ can, hợp cung phối ngẫu. */
export function romanceSigns(r: MenhlyResult, year: number): string[] {
  const y = yearPillar(year), p = r.battu.facts.pillars, day = p.find(x => x.key === 'day')!, own = p.find(x => x.key === 'year')!, out: string[] = [];
  const peach = [9, 6, 3, 0];
  if (y.branch === peach[own.branch % 4] || y.branch === peach[day.branch % 4]) out.push('Đào Hoa');
  if (y.branch === mod(3 - own.branch, 12)) out.push('Hồng Loan');
  if (y.branch === mod(9 - own.branch, 12)) out.push('Thiên Hỷ');
  const me = ELEMENTS.indexOf(r.battu.facts.dayMaster.element), spouse = elementStep(ELEMENTS[me], r.input.gender === 'M' ? 2 : 3);
  if (ELEMENTS[y.stem >> 1] === spouse) out.push('sao phối ngẫu lộ ở can năm');
  if (mod(y.branch + day.branch, 12) === 1) out.push('năm hợp cung phối ngẫu');
  return out;
}
export function masterYears(r: MenhlyResult): MasterYear[] {
  const known = r.input.time !== null;
  return r.battu.timeline.map((b, i) => {
    let sum = 0, total = 0;
    const notes = TIMED.flatMap(k => {
      const t = r[k].timeline.find(x => x.year === b.year);
      if (!t) return [];
      const w = weight(k, i, known); sum += t.score * w; total += w;
      return [{ system: SYSTEM_NAMES[k], score: t.score, note: t.note }];
    });
    const score = sum / total;
    return {
      year: b.year, age: ageIn(r, b.year), name: yearPillar(b.year).name, score: Math.round(score * 10) / 10, stars: Math.max(1, Math.min(5, Math.round(3 + (score - 3.1) * 2))),
      good: notes.filter(n => n.score >= 4).map(n => n.system), hard: notes.filter(n => n.score <= 2).map(n => n.system), notes,
      personalYear: r.thanso.facts.personalYears.find(x => x.year === b.year)!.number.root, romance: romanceSigns(r, b.year),
    };
  });
}
function pastYears(r: MenhlyResult): Synthesis['past'] {
  const now = r.input.asOf.year, from = Math.max(r.input.year + 6, now - 8);
  if (from >= now) return [];
  const line = computeBattu({ ...r.input, asOf: { ...r.input.asOf, year: from } }).timeline;
  return line.filter(x => x.year < now).map(x => {
    const events = [x.note], y = x.year;
    for (const l of r.battu.facts.luck.pillars) if (l.startYear === y) events.push(`vào đại vận ${l.name} (Bát Tự)`);
    for (const d of r.veda.facts.dasha ?? []) if (d.from.startsWith(String(y)) && d.ageFrom > 0) events.push(`vào đại vận ${d.lord} (Vệ Đà)`);
    for (const p of r.tuvi.facts.chart?.palaces ?? []) if (p.decadeYears[0] === y) events.push(`vào đại hạn cung ${p.name} (Tử Vi)`);
    return { year: y, age: ageIn(r, y), name: yearPillar(y).name, events };
  });
}
function milestones(r: MenhlyResult): Synthesis['milestones'] {
  const now = r.input.asOf.year, out: Synthesis['milestones'] = [];
  const add = (year: number, text: string) => { if (year >= now && year <= now + 60) out.push({ year, age: ageIn(r, year), text }); };
  for (const l of r.battu.facts.luck.pillars) add(l.startYear, `Bát Tự: vào đại vận ${l.name} (${l.stemGod}/${l.branchGod}), mức ${l.score}/5`);
  for (const x of r.tay.facts.returns) if (x.dates.length) add(Number(x.dates[0].slice(0, 4)), `Chiêm tinh Tây: ${x.planet} trở về vị trí lúc sinh (${x.dates.map(d => d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4)).join(', ')})`);
  for (const d of r.veda.facts.dasha ?? []) add(Number(d.from.slice(0, 4)), `Vệ Đà: vào đại vận ${d.lord}`);
  for (const p of r.tuvi.facts.chart?.palaces ?? []) add(p.decadeYears[0], `Tử Vi: vào đại hạn cung ${p.name}`);
  for (const p of r.thanso.facts.phases) add(r.input.year + p.startAge, `Thần số: vào đỉnh cao ${p.index} (số ${p.pinnacle.value})`);
  return out.sort((a, b) => a.year - b.year);
}

/* ── Cặp kéo co ── */
const PAIRS: [ThemeCode, ThemeCode, string, string][] = [
  ['tu_chu', 'ket_noi', 'Tự do và gắn bó', 'Nói trước với người thân khi nào bạn cần ở riêng và khi nào quay lại.'], ['ky_luat', 'thay_doi', 'Ổn định và đổi mới', 'Giữ khung cố định (giờ ngủ, quỹ tiền) rồi thoải mái thử nghiệm bên trong khung đó.'],
  ['nuoi_duong', 'tu_chu', 'Chăm người và giữ mình', 'Hỏi "người kia có nhờ không?" trước khi giúp.'], ['lanh_dao', 'noi_tam', 'Đứng trước đám đông và sống bên trong', 'Sau mỗi đợt xuất hiện nhiều, xếp sẵn một khoảng lặng.'],
  ['tri_thuc', 'sang_tao', 'Hiểu cho kỹ và làm cho ra', 'Đặt hạn cho giai đoạn nghiên cứu, hết hạn thì làm bản đầu tiên.'], ['tai_loc', 'noi_tam', 'Kết quả và ý nghĩa', 'Chọn việc trả lương đủ sống mà vẫn trả lời được câu "vì sao mình làm".'],
];
function tensions(r: MenhlyResult, votes: ThemeVote[]): Tension[] {
  const out: Tension[] = [], v = (c: ThemeCode) => votes.find(x => x.code === c);
  for (const [a, b, title, advice] of PAIRS) {
    const x = v(a), y = v(b);
    if (x && y && x.systems.length >= 2 && y.systems.length >= 2) out.push({ title, a: `${x.label} (${x.systems.join(', ')})`, b: `${y.label} (${y.systems.join(', ')})`, advice });
  }
  const fireW = r.tay.facts.elements['Lửa'], fireE = r.battu.facts.elements['Hỏa'];
  if (fireW >= 4 && fireE < 10) out.push({ title: 'Lửa nhiều hay ít?', a: `Chiêm tinh Tây: ${fireW}/10 hành tinh thuộc Lửa`, b: `Bát Tự: Hỏa chỉ ${fireE}%`, advice: 'Tây nói về cách bạn thể hiện, Bát Tự nói về nền sức bên dưới: khởi động rất nhanh nhưng cần nạp lại thường xuyên.' });
  if (fireW <= 1 && fireE > 30) out.push({ title: 'Lửa nhiều hay ít?', a: `Bát Tự: Hỏa ${fireE}%`, b: `Chiêm tinh Tây: chỉ ${fireW}/10 hành tinh thuộc Lửa`, advice: 'Bên trong nóng mà bên ngoài bình thản: người khác không biết bạn đang gấp, hãy nói ra.' });
  return out;
}

/* ── Tám khía cạnh ── */
const AREA_DEF: { key: AreaKey; title: string; themes: ThemeCode[]; palace: PalaceName }[] = [
  { key: 'tinh_cach', title: 'Tính cách và bản chất', themes: ['tu_chu', 'noi_tam'], palace: 'Mệnh' }, { key: 'su_nghiep', title: 'Sự nghiệp và công việc', themes: ['lanh_dao', 'ky_luat'], palace: 'Quan Lộc' },
  { key: 'tai_loc', title: 'Tiền bạc', themes: ['tai_loc', 'ky_luat'], palace: 'Tài Bạch' }, { key: 'tinh_cam', title: 'Tình cảm và hôn nhân', themes: ['ket_noi', 'nuoi_duong'], palace: 'Phu Thê' },
  { key: 'gia_dinh', title: 'Gia đình và con cái', themes: ['nuoi_duong'], palace: 'Tử Tức' }, { key: 'suc_khoe', title: 'Sức khỏe và năng lượng', themes: [], palace: 'Tật Ách' },
  { key: 'hoc_van', title: 'Học vấn và trí tuệ', themes: ['tri_thuc', 'sang_tao'], palace: 'Phúc Đức' }, { key: 'tinh_than', title: 'Đời sống tinh thần', themes: ['noi_tam', 'nuoi_duong'], palace: 'Phúc Đức' },
];
export function synthesize(r: MenhlyResult, evidence: (r: MenhlyResult) => Record<AreaKey, AreaEvidence[]>): Synthesis {
  const { votes, votingSystems } = countThemes(r), chart = r.tuvi.facts.chart, ev = evidence(r);
  const areas = AREA_DEF.map((a): Area => {
    const v = a.themes.reduce((s, t) => s + (votes.find(x => x.code === t)?.systems.length ?? 0), 0) / Math.max(1, a.themes.length);
    let level = 5 + (a.themes.length ? 0.6 * (v - 2) : 0) + (chart ? 0.8 * palaceScore(chart, chart.palaces.find(p => p.name === a.palace)!.branch) : 0);
    if (a.key === 'suc_khoe') { const shares = Object.values(r.battu.facts.elements); level += 1.5 - (Math.max(...shares) - Math.min(...shares)) / 20; }
    return { key: a.key, title: a.title, level: Math.max(2, Math.min(9, Math.round(level))), evidence: ev[a.key] };
  });
  return { votes, votingSystems, years: masterYears(r), past: pastYears(r), tensions: tensions(r, votes), areas, milestones: milestones(r) };
}
