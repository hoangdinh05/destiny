/**
 * Bát Tự (Tứ Trụ): tứ trụ, thập thần, ngũ hành, dụng thần, hợp xung, thần sát, đại vận, lưu niên.
 *
 * Phần tra bảng (trụ, thập thần, nạp âm, hợp xung, thần sát, đại vận) là chắc chắn. Độ vượng suy và dụng thần là
 * cách đọc có trường phái: xem `judgeUsefulGod`, luôn gắn mức "likely".
 */
import {
  BRANCH_ELEMENTS, BRANCHES, ELEMENTS, HOUR_RANGES, STEMS, elementRelation, elementStep, hiddenStems, mod, pillarIndex, stemElement,
  tenGod, pillar, yearPillar, type Pillar,
} from '../core/canchi';
import { dayPillar, formatLocal, hourPillar, surroundingTerms, toUt, yearMonthPillars } from '../core/calendar';
import { YEARS_AHEAD } from '../core/types';
import type { BirthInput, Element, Scenario, SystemResult, ThemeCode, TimelineEntry } from '../core/types';

export type PillarKey = 'year' | 'month' | 'day' | 'hour';
export const PILLAR_LABELS: Record<PillarKey, string> = { year: 'Năm', month: 'Tháng', day: 'Ngày', hour: 'Giờ' };
const KEYS: PillarKey[] = ['year', 'month', 'day', 'hour'];
type Pillars = Record<'year' | 'month' | 'day', Pillar> & { hour: Pillar | null };

export interface PillarDetail extends Pillar {
  key: PillarKey;
  stemName: string; branchName: string;
  stemElement: Element; branchElement: Element;
  /** Thập thần của can; trụ ngày là 'Nhật chủ' */
  tenGod: string;
  hidden: { stemName: string; element: Element; tenGod: string; weight: number }[];
  /** Vòng trường sinh của nhật chủ tại chi này */
  lifeStage: string;
}
export interface Strength { /** % phe mình (Tỷ Kiếp + Ấn) */ support: number; seasonal: string; score: number; label: 'vượng' | 'cân bằng' | 'nhược'; note: string }
export interface UsefulGod { useful: Element; favorable: Element; unfavorable: Element[]; method: string }
export interface Relation { type: string; between: string; detail: string }
export interface SpiritStar { name: string; basis: string; targets: string[]; foundIn: string[] }
export interface LuckPillar { name: string; startAge: number; endAge: number; startYear: number; endYear: number; stemGod: string; branchGod: string; score: number }

export interface BattuPatch {
  pillar: string; stemGod: string; hiddenGods: string[]; elements: Record<Element, number>;
  strength: Strength; usefulGod: UsefulGod; relations: Relation[]; spiritStars: string[]; /** độ cân bằng 1–5 */ score: number;
  /** Chỉ có khi ngày sinh trùng ngày đổi tiết */
  changedPillars?: { year: string; month: string };
}
export interface BattuFacts {
  pillars: PillarDetail[];
  dayMaster: { stem: string; element: Element; yinYang: 'dương' | 'âm' };
  solarTerm: { previous: string; previousAt: string; next: string; nextAt: string };
  elements: Record<Element, number>;
  tenGodGroups: Record<string, number>;
  strength: Strength; usefulGod: UsefulGod;
  relations: Relation[]; spiritStars: SpiritStar[];
  marriage: { spouseStars: string[]; spouseStarAt: string[]; spousePalace: string };
  luck: { forward: boolean; startAge: number; startDate: string; pillars: LuckPillar[] };
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const clampScore = (n: number) => Math.max(1, Math.min(5, Math.round(n)));

const LIFE_STAGES = ['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
const LIFE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
const lifeStage = (stem: number, branch: number) =>
  LIFE_STAGES[mod(stem % 2 === 0 ? branch - LIFE_START[stem] : LIFE_START[stem] - branch, 12)];

function describe(key: PillarKey, p: Pillar, day: number): PillarDetail {
  return {
    ...p, key, stemName: STEMS[p.stem], branchName: BRANCHES[p.branch], stemElement: stemElement(p.stem), branchElement: BRANCH_ELEMENTS[p.branch],
    tenGod: key === 'day' ? 'Nhật chủ' : tenGod(day, p.stem), lifeStage: lifeStage(day, p.branch),
    hidden: hiddenStems(p.branch).map(h => ({ stemName: STEMS[h.stem], element: stemElement(h.stem), tenGod: tenGod(day, h.stem), weight: h.weight })),
  };
}
const present = (p: Pillars): [PillarKey, Pillar][] => KEYS.filter(k => p[k]).map(k => [k, p[k]!]);

/** Tỷ lệ ngũ hành: mỗi can 1 điểm, mỗi chi 1 điểm chia theo tàng can. */
export function elementShares(p: Pillars): Record<Element, number> {
  const sum = Object.fromEntries(ELEMENTS.map(e => [e, 0])) as Record<Element, number>;
  const list = present(p);
  for (const [, x] of list) {
    sum[stemElement(x.stem)] += 1;
    for (const h of hiddenStems(x.branch)) sum[stemElement(h.stem)] += h.weight;
  }
  for (const e of ELEMENTS) sum[e] = (sum[e] / (list.length * 2)) * 100;
  return sum;
}

/* ── Vượng suy và dụng thần ── */
const SEASONAL: Record<number, [string, number]> = { 0: ['vượng', 10], 4: ['tướng', 5], 1: ['hưu', 0], 2: ['tù', -5], 3: ['tử', -10] };

function judgeStrength(me: Element, monthBranch: number, shares: Record<Element, number>): Strength {
  const support = round1(shares[me] + shares[elementStep(me, 4)]);
  // Quan hệ nhìn từ nhật chủ tới hành của tháng: 0 cùng hành, 4 tháng sinh mình, 1 mình sinh tháng, 2 mình khắc, 3 bị khắc.
  const [seasonal, bonus] = SEASONAL[elementRelation(me, BRANCH_ELEMENTS[monthBranch])];
  const score = round1(support + bonus);
  // Đắc lệnh (cùng hành với tháng) thì không xếp vào nhược dù số chữ cùng phe ít.
  const label = score >= 50 ? 'vượng' : score <= 45 && seasonal !== 'vượng' ? 'nhược' : 'cân bằng';
  const note = support < 15 ? 'Phe mình rất ít: có thể thuộc cách Tòng, dụng thần cần người có chuyên môn xem lại.'
    : support > 85 ? 'Phe mình gần như chiếm hết: có thể thuộc cách Chuyên Vượng, dụng thần cần người có chuyên môn xem lại.' : '';
  return { support, seasonal, score, label, note };
}

/**
 * Dụng thần. Thứ tự xét: thân nhược thì phù (Ấn, hoặc Tỷ Kiếp khi Ấn đã nhiều); còn lại, sinh mùa đông/hè thì điều hầu
 * (đông cần Hỏa, hè cần Thủy); không cần điều hầu thì ức (Ấn nhiều dùng Tài, Tỷ Kiếp nhiều dùng Quan).
 */
function judgeUsefulGod(me: Element, monthBranch: number, shares: Record<Element, number>, s: Strength): UsefulGod {
  const [self, , wealth, officer, resource] = [0, 1, 2, 3, 4].map(n => elementStep(me, n));
  const climate: Element | null = [11, 0, 1].includes(monthBranch) ? 'Hỏa' : [5, 6, 7].includes(monthBranch) ? 'Thủy' : null;

  const supportive = (useful: Element, method: string): UsefulGod => ({
    useful, favorable: useful === resource ? self : resource, unfavorable: [wealth, officer], method,
  });
  const draining = (useful: Element, method: string): UsefulGod => {
    const generator = elementStep(useful, 4);
    return { useful, favorable: generator === self ? wealth : generator, unfavorable: [resource, self], method };
  };

  if (s.label !== 'nhược' && climate) {
    const helpsMe = climate === self || climate === resource;
    if (!helpsMe) return draining(climate, `Điều hầu: sinh ${climate === 'Hỏa' ? 'mùa đông cần lửa ấm' : 'mùa hè cần nước mát'}`);
    if (s.label === 'cân bằng') return supportive(climate, `Điều hầu: sinh ${climate === 'Hỏa' ? 'mùa đông cần lửa ấm' : 'mùa hè cần nước mát'}`);
  }
  if (s.label === 'vượng') {
    return shares[resource] >= shares[self]
      ? draining(wealth, 'Ức: thân vượng do Ấn nhiều, dùng Tài chế Ấn')
      : draining(officer, 'Ức: thân vượng do Tỷ Kiếp nhiều, dùng Quan chế Tỷ Kiếp');
  }
  return shares[resource] > 35 && shares[resource] > shares[self] * 2
    ? supportive(self, 'Phù: Ấn đã nhiều mà gốc yếu, dùng Tỷ Kiếp')
    : supportive(resource, 'Phù: thân chưa đủ sức, dùng Ấn sinh thân');
}
const FAVOR = (u: UsefulGod, e: Element): number =>
  e === u.useful ? 1 : e === u.favorable ? 0.7 : e === u.unfavorable[0] ? -0.9 : e === u.unfavorable[1] ? -0.7 : 0;
/** Mức thuận của một trụ so với dụng thần, khoảng −1..1. Chi nặng hơn can. */
const pillarFavor = (u: UsefulGod, p: Pillar): number =>
  0.4 * FAVOR(u, stemElement(p.stem)) + 0.6 * hiddenStems(p.branch).reduce((t, h) => t + h.weight * FAVOR(u, stemElement(h.stem)), 0);

/* ── Hợp, xung, hình, hại, phá ── */
const TRINE_ELEMENTS: Element[] = ['Thủy', 'Kim', 'Hỏa', 'Mộc'];
const pairIn = (pairs: number[][], a: number, b: number) => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const BREAKS = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
const PUNISH = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
const SELF_PUNISH = [4, 6, 9, 11];

export function stemRelation(a: number, b: number): string | null {
  const d = Math.abs(a - b);
  return d === 5 ? 'Can hợp' : d === 6 ? 'Can xung' : null;
}
export function branchRelations(a: number, b: number): string[] {
  const out: string[] = [];
  if (a === b) return SELF_PUNISH.includes(a) ? ['Tự hình'] : [];
  if ((a + b) % 12 === 1) out.push('Lục hợp');
  if (Math.abs(a - b) === 6) out.push('Lục xung');
  if (a % 4 === b % 4) out.push(a % 3 === 0 || b % 3 === 0 ? 'Bán tam hợp' : 'Củng hợp');
  if ((a + b) % 12 === 7) out.push('Lục hại');
  if (pairIn(PUNISH, a, b)) out.push('Hình');
  if (pairIn(BREAKS, a, b)) out.push('Phá');
  return out;
}
export function relations(p: Pillars, only?: PillarKey): Relation[] {
  const list = present(p), out: Relation[] = [];
  const involves = (...ks: PillarKey[]) => !only || ks.includes(only);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [ka, a] = list[i], [kb, b] = list[j];
    if (!involves(ka, kb)) continue;
    const between = `${PILLAR_LABELS[ka]} – ${PILLAR_LABELS[kb]}`;
    const s = stemRelation(a.stem, b.stem);
    if (s) out.push({ type: s, between, detail: `${STEMS[a.stem]} – ${STEMS[b.stem]}` });
    for (const type of branchRelations(a.branch, b.branch)) {
      const element = type.includes('hợp') && type !== 'Lục hợp' ? ` (${TRINE_ELEMENTS[a.branch % 4]})` : '';
      out.push({ type, between, detail: `${BRANCHES[a.branch]} – ${BRANCHES[b.branch]}${element}` });
    }
  }
  const group = (type: string, match: (b: number) => number, name: (g: number) => Element) => {
    for (let g = 0; g < 4; g++) {
      const hit = list.filter(([, x]) => match(x.branch) === g);
      if (new Set(hit.map(([, x]) => x.branch)).size === 3 && involves(...hit.map(([k]) => k))) {
        out.push({ type, between: hit.map(([k]) => PILLAR_LABELS[k]).join(' – '), detail: `${hit.map(([, x]) => BRANCHES[x.branch]).join(' – ')} (${name(g)})` });
      }
    }
  };
  group('Tam hợp', b => b % 4, g => TRINE_ELEMENTS[g]);
  // Đã đủ Tam hợp thì không liệt kê thêm các cặp bán hợp của cùng cục.
  for (const full of out.filter(r => r.type === 'Tam hợp')) {
    const suffix = full.detail.slice(full.detail.indexOf('('));
    for (let i = out.length - 1; i >= 0; i--) if (['Bán tam hợp', 'Củng hợp'].includes(out[i].type) && out[i].detail.endsWith(suffix)) out.splice(i, 1);
  }
  group('Tam hội', b => Math.floor(mod(b - 2, 12) / 3), g => (['Mộc', 'Hỏa', 'Kim', 'Thủy'] as Element[])[g]);
  return out;
}

/* ── Thần sát ── */
const NOBLE = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
const WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
/** Xếp theo chi % 4: Thân Tý Thìn, Tỵ Dậu Sửu, Dần Ngọ Tuất, Hợi Mão Mùi */
const PEACH = [9, 6, 3, 0], HORSE = [2, 11, 8, 5], CANOPY = [4, 1, 10, 7], GENERAL = [0, 9, 6, 3], MONTH_VIRTUE = [8, 6, 2, 0];
/** Thiên Đức theo chi tháng (từ Tý): số âm n nghĩa là chi −n−1, còn lại là can */
const HEAVEN_VIRTUE = [-6, 6, 3, -9, 8, 7, -12, 0, 9, -3, 2, 1];

export function spiritStars(p: Pillars): SpiritStar[] {
  const list = present(p), out: SpiritStar[] = [];
  const branchStar = (name: string, basis: string, targets: number[]) => out.push({
    name, basis, targets: targets.map(b => BRANCHES[b]), foundIn: list.filter(([, x]) => targets.includes(x.branch)).map(([k]) => PILLAR_LABELS[k]),
  });
  const stemStar = (name: string, basis: string, stem: number) => out.push({
    name, basis, targets: [STEMS[stem]], foundIn: list.filter(([, x]) => x.stem === stem).map(([k]) => PILLAR_LABELS[k]),
  });
  const { year, month, day } = p;
  branchStar('Thiên Ất Quý Nhân', 'can ngày', NOBLE[day.stem]);
  if (NOBLE[year.stem] !== NOBLE[day.stem]) branchStar('Thiên Ất Quý Nhân', 'can năm', NOBLE[year.stem]);
  const hv = HEAVEN_VIRTUE[month.branch];
  if (hv < 0) branchStar('Thiên Đức Quý Nhân', 'chi tháng', [-hv - 1]); else stemStar('Thiên Đức Quý Nhân', 'chi tháng', hv);
  stemStar('Nguyệt Đức Quý Nhân', 'chi tháng', MONTH_VIRTUE[month.branch % 4]);
  branchStar('Văn Xương', 'can ngày', [WENCHANG[day.stem]]);
  branchStar('Lộc Thần', 'can ngày', [LU[day.stem]]);
  if (day.stem % 2 === 0) branchStar('Kình Dương', 'can ngày', [mod(LU[day.stem] + 1, 12)]);
  for (const [name, table] of [['Đào Hoa', PEACH], ['Dịch Mã', HORSE], ['Hoa Cái', CANOPY], ['Tướng Tinh', GENERAL]] as [string, number[]][]) {
    branchStar(name, 'chi năm', [table[year.branch % 4]]);
    if (year.branch % 4 !== day.branch % 4) branchStar(name, 'chi ngày', [table[day.branch % 4]]);
  }
  branchStar('Hồng Loan', 'chi năm', [mod(3 - year.branch, 12)]);
  branchStar('Thiên Hỷ', 'chi năm', [mod(9 - year.branch, 12)]);
  const season = Math.floor(mod(year.branch - 2, 12) / 3);
  branchStar('Cô Thần', 'chi năm', [[5, 8, 11, 2][season]]);
  branchStar('Quả Tú', 'chi năm', [[1, 4, 7, 10][season]]);
  const decadeStart = Math.floor(pillarIndex(day.stem, day.branch) / 10) * 10;
  branchStar('Không Vong', 'trụ ngày', [mod(decadeStart - 2, 12), mod(decadeStart - 1, 12)]);
  if (['Canh Thìn', 'Canh Tuất', 'Nhâm Thìn', 'Mậu Tuất'].includes(day.name)) out.push({ name: 'Khôi Cương', basis: 'trụ ngày', targets: [day.name], foundIn: ['Ngày'] });
  return out;
}

/* ── Tổng hợp ── */
const GROUPS = ['Tỷ Kiếp', 'Thực Thương', 'Tài', 'Quan Sát', 'Ấn'];
const GROUP_THEMES: ThemeCode[] = ['tu_chu', 'sang_tao', 'tai_loc', 'ky_luat', 'tri_thuc'];

function judge(p: Pillars) {
  const me = stemElement(p.day.stem), shares = elementShares(p);
  const strength = judgeStrength(me, p.month.branch, shares);
  return { me, shares, strength, usefulGod: judgeUsefulGod(me, p.month.branch, shares, strength) };
}
const roundShares = (s: Record<Element, number>) => Object.fromEntries(ELEMENTS.map(e => [e, round1(s[e])])) as Record<Element, number>;

function scoreYear(p: Pillars, u: UsefulGod, year: number, luck: Pillar | null): TimelineEntry {
  const y = yearPillar(year), notes: string[] = [];
  let score = 3 + 1.5 * pillarFavor(u, y) + (luck ? 0.6 * pillarFavor(u, luck) : 0);
  const s = stemRelation(p.day.stem, y.stem);
  if (s) { score += s === 'Can hợp' ? 0.3 : -0.2; notes.push(`${STEMS[y.stem]} ${s === 'Can hợp' ? 'hợp' : 'xung'} nhật chủ`); }
  for (const [k, x] of present(p)) {
    if (k === 'day' && x.name === y.name) notes.push('lặp lại trụ ngày (phục ngâm)');
    for (const r of branchRelations(x.branch, y.branch)) {
      if (r === 'Phá' || r === 'Củng hợp') continue;
      const weight = k === 'day' ? 1 : 0.5;
      score += weight * (r === 'Lục xung' ? -0.7 : r.includes('hợp') ? 0.2 : -0.3);
      notes.push(`${BRANCHES[y.branch]} ${r.toLowerCase()} ${BRANCHES[x.branch]} (trụ ${PILLAR_LABELS[k].toLowerCase()})`);
    }
  }
  const gods = `${tenGod(p.day.stem, y.stem)}, ${tenGod(p.day.stem, hiddenStems(y.branch)[0].stem)}`;
  return { year, score: clampScore(score), note: [`${y.name}: ${gods}`, ...notes].join('; ') };
}

export function computeBattu(input: BirthInput): SystemResult<BattuFacts, BattuPatch> {
  // Không biết giờ: lấy 12:00 để xác định tiết. Nếu ngày sinh trùng ngày đổi tiết, từng kịch bản giờ tính lại trụ năm/tháng.
  const time = input.time ?? { hour: 12, minute: 0 };
  const ut = toUt(input, time.hour, time.minute, input.tz);
  const day = dayPillar(input.pillarDay);
  const ym = yearMonthPillars(ut);
  const hour = input.hourBranch === null ? null : hourPillar(day.stem, input.hourBranch);
  const p: Pillars = { year: ym.year, month: ym.month, day, hour };
  const { me, shares, strength, usefulGod } = judge(p);

  const { prev, next } = surroundingTerms(ut);
  const forward = (ym.year.stem % 2 === 0) === (input.gender === 'M');
  const startAge = Math.abs((forward ? next.ut : prev.ut) - ut) / 86_400_000 / 3;
  const startUt = ut + startAge * 365.2425 * 86_400_000;
  const startYear = new Date(startUt + input.tz * 3_600_000).getUTCFullYear();
  const monthIndex = pillarIndex(ym.month.stem, ym.month.branch);
  const luckRaw = Array.from({ length: 8 }, (_, i) => pillar(monthIndex + (forward ? i + 1 : -i - 1)));
  const luck: LuckPillar[] = luckRaw.map((x, i) => ({
    name: x.name, startAge: round1(startAge + i * 10), endAge: round1(startAge + (i + 1) * 10), startYear: startYear + i * 10, endYear: startYear + (i + 1) * 10,
    stemGod: tenGod(day.stem, x.stem), branchGod: tenGod(day.stem, hiddenStems(x.branch)[0].stem),
    score: clampScore(3 + 2 * pillarFavor(usefulGod, x) + (branchRelations(day.branch, x.branch).includes('Lục xung') ? -0.5 : 0)),
  }));

  const details = present(p).map(([k, x]) => describe(k, x, day.stem));
  const spouseGroup = input.gender === 'M' ? ['Chính Tài', 'Thiên Tài'] : ['Chính Quan', 'Thất Sát'];
  const groups = Object.fromEntries(GROUPS.map((g, i) => [g, round1(shares[elementStep(me, i)])]));
  const themes = GROUP_THEMES.map((t, i) => ({ t, v: shares[elementStep(me, i)] })).sort((a, b) => b.v - a.v).slice(0, 2).map(x => x.t);

  const scenarios: Scenario<BattuPatch>[] = hour ? [] : BRANCHES.map((_, branch) => {
    const at = yearMonthPillars(toUt(input, branch * 2, 0, input.tz));
    const h = hourPillar(day.stem, branch);
    const q: Pillars = { year: at.year, month: at.month, day, hour: h };
    const j = judge(q);
    const moved = at.month.name !== ym.month.name;
    return {
      branch, hourRange: HOUR_RANGES[branch],
      patch: {
        pillar: h.name, stemGod: tenGod(day.stem, h.stem), hiddenGods: hiddenStems(branch).map(x => tenGod(day.stem, x.stem)),
        elements: roundShares(j.shares), strength: j.strength, usefulGod: j.usefulGod, relations: relations(q, 'hour'),
        spiritStars: [...new Set(spiritStars(q).filter(s => s.foundIn.includes('Giờ')).map(s => s.name))],
        score: clampScore(3 + 2 * pillarFavor(moved ? j.usefulGod : usefulGod, h)),
        ...(moved ? { changedPillars: { year: at.year.name, month: at.month.name } } : {}),
      },
    };
  });

  const birthLuck = (year: number) => (year < startYear ? null : luckRaw[Math.floor((year - startYear) / 10)] ?? null);
  return {
    system: 'battu',
    facts: {
      pillars: details,
      dayMaster: { stem: STEMS[day.stem], element: me, yinYang: day.stem % 2 === 0 ? 'dương' : 'âm' },
      solarTerm: { previous: prev.name, previousAt: formatLocal(prev.ut, input.tz), next: next.name, nextAt: formatLocal(next.ut, input.tz) },
      elements: roundShares(shares), tenGodGroups: groups, strength, usefulGod, relations: relations(p), spiritStars: spiritStars(p),
      marriage: {
        spouseStars: spouseGroup, spousePalace: BRANCHES[day.branch],
        spouseStarAt: details.flatMap(d => [
          ...(spouseGroup.includes(d.tenGod) ? [`${d.stemName} (${d.tenGod}) lộ ở trụ ${PILLAR_LABELS[d.key].toLowerCase()}`] : []),
          ...d.hidden.filter(h => spouseGroup.includes(h.tenGod)).map(h => `${h.stemName} (${h.tenGod}) ẩn trong ${d.branchName}, trụ ${PILLAR_LABELS[d.key].toLowerCase()}`),
        ]),
      },
      luck: { forward, startAge: round1(startAge), startDate: formatLocal(startUt, input.tz).slice(0, 7), pillars: luck },
    },
    confidence: 'likely',
    hourDependent: ['trụ giờ', 'tỷ lệ ngũ hành', 'độ vượng suy', 'dụng thần', 'ngày khởi đại vận (lệch tới 2 tháng)'],
    scenarios, themes,
    timeline: Array.from({ length: YEARS_AHEAD }, (_, i) => scoreYear(p, usefulGod, input.asOf.year + i, birthLuck(input.asOf.year + i))),
  };
}
