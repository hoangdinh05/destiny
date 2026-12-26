/**
 * Xem hợp đôi: so hai lá số theo bảy hệ, có khoảng thấp–cao khi một trong hai người thiếu giờ sinh, và xem năm tới theo từng tháng.
 * Tỷ lệ là thang tự đặt để so sánh các mặt với nhau, không phải xác suất ở bên nhau.
 */
import { BRANCHES, STEMS, elementRelation, mod, stemElement, yearPillar } from './core/canchi';
import { toUt, yearMonthPillars } from './core/calendar';
import { ascendant, ayanamsa, bodyName, chartUt, dayBounds, longitude, norm, signOf, signedDiff, type Body } from './core/ephemeris';
import type { BirthInput, Element } from './core/types';
import type { MenhlyResult } from './engine';
import { branchRelations, stemRelation } from './systems/battu';
import { monthStar } from './systems/cuutinh';
import { CHANNELS, hdChart } from './systems/hd';
import { reduce } from './systems/thanso';
import { palaceScore, type TuviChart } from './systems/tuvi';
import { NAKSHATRAS } from './systems/veda';
import { masterYears, type MasterYear } from './synth';

export interface CompatPart { system: string; weight: number; low: number; score: number; high: number; good: string[]; care: string[]; note: string }
export interface MonthOutlook { month: number; pillar: string; score: number; a: number; b: number; reasons: string[]; advice: string }
export interface KutaRow { name: string; max: number; low: number; high: number; about: string }
export interface CompatResult {
  a: MenhlyResult; b: MenhlyResult; percent: number; low: number; high: number; label: string; parts: CompatPart[]; kutas: KutaRow[]; kutaLow: number; kutaHigh: number;
  year: number; months: MonthOutlook[]; years: { year: number; a: MasterYear; b: MasterYear }[];
}
const HOUR = 3_600_000, clamp = (x: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, x)), round = Math.round;
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
/** Biết giờ: một thời điểm. Không biết: cứ hai giờ một mẫu, kèm hai đầu ngày. */
const samples = (i: BirthInput): number[] => { if (i.time) return [chartUt(i)]; const [s, e] = dayBounds(i); return [...Array.from({ length: 12 }, (_, k) => s + k * 2 * HOUR), e]; };
const spread = (scores: number[]) => ({ low: round(clamp(Math.min(...scores))), score: round(clamp(mean(scores))), high: round(clamp(Math.max(...scores))) });

/* ── Bát Tự ── */
interface BtView { useful: Element; elements: Record<Element, number> }
const btViews = (r: MenhlyResult): BtView[] => (r.battu.scenarios.length ? r.battu.scenarios.map(s => ({ useful: s.patch.usefulGod.useful, elements: s.patch.elements })) : [{ useful: r.battu.facts.usefulGod.useful, elements: r.battu.facts.elements }]);
const RELATION_SCORE: [RegExp, number, string][] = [[/Lục hợp/, 14, 'hợp, dễ gắn bó'], [/Bán tam hợp|Củng hợp/, 9, 'cùng nhóm tam hợp, dễ đồng lòng'], [/Lục xung/, -13, 'xung, hay kéo ngược nhau'], [/Lục hại/, -7, 'hại, dễ hờn ngầm'], [/^Hình$/, -6, 'hình, dễ cọ xát'], [/^Phá$/, -3, 'phá nhẹ']];
function branchScore(a: number, b: number, what: string, k: number, good: string[], care: string[]): number {
  let s = 0;
  for (const rel of branchRelations(a, b)) { const m = RELATION_SCORE.find(([re]) => re.test(rel)); if (!m) continue; s += m[1] * k; (m[1] > 0 ? good : care).push(`${what} ${BRANCHES[a]} và ${BRANCHES[b]}: ${m[2]}`); }
  return s;
}
function battuPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const good: string[] = [], care: string[] = [], pick = (r: MenhlyResult, k: string) => r.battu.facts.pillars.find(p => p.key === k)!;
  const da = pick(a, 'day'), db = pick(b, 'day'), ya = pick(a, 'year'), yb = pick(b, 'year'), sr = stemRelation(da.stem, db.stem), er = elementRelation(stemElement(da.stem), stemElement(db.stem));
  let base = 50;
  if (sr === 'Can hợp') { base += 16; good.push(`Hai nhật chủ ${da.stemName} và ${db.stemName} hợp nhau: có lực hút tự nhiên`); }
  else if (er === 1 || er === 4) { base += 9; good.push(`Nhật chủ ${da.stemName} và ${db.stemName} ở thế tương sinh: một người nuôi, một người lớn lên`); }
  else if (er === 0) { base += 4; good.push(`Hai nhật chủ cùng hành ${stemElement(da.stem)}: dễ hiểu nhau, cũng dễ giống nhau ở điểm yếu`); }
  else { base -= 5; care.push(`Nhật chủ ${da.stemName} và ${db.stemName} ở thế tương khắc: cần thỏa thuận ai quyết việc gì`); }
  base += branchScore(da.branch, db.branch, 'Cung phối ngẫu', 1, good, care) + branchScore(ya.branch, yb.branch, 'Tuổi', 0.6, good, care);
  const va = btViews(a), vb = btViews(b), give = (from: BtView, to: BtView) => { const v = from.elements[to.useful]; return v >= 28 ? 11 : v >= 18 ? 7 : v >= 10 ? 2 : -4; };
  const scores = va.flatMap(x => vb.map(y => base + give(x, y) + give(y, x)));
  const ua = a.battu.facts.usefulGod.useful, ub = b.battu.facts.usefulGod.useful, eb = b.battu.facts.elements[ua], ea = a.battu.facts.elements[ub];
  (eb >= 18 ? good : care).push(`Người thứ nhất cần ${ua}; người thứ hai có ${eb}%`); (ea >= 18 ? good : care).push(`Người thứ hai cần ${ub}; người thứ nhất có ${ea}%`);
  return { system: 'Bát Tự', weight: 25, ...spread(scores), good, care, note: 'Xét nhật chủ, chi ngày, tuổi và việc bù chất còn thiếu cho nhau.' };
}

/* ── Chiêm tinh Tây ── */
const SYN: Body[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'saturn'];
const PAIR_WEIGHT = (a: string, b: string) => { const k = [a, b].sort().join('-'); return ({ 'moon-sun': 9, 'mars-venus': 9, 'moon-moon': 8, 'moon-venus': 8, 'sun-venus': 7, 'asc-sun': 6, 'asc-moon': 6, 'asc-venus': 6, 'mercury-mercury': 5, 'venus-venus': 6, 'sun-sun': 5, 'mercury-moon': 4, 'mars-moon': 4, 'mars-sun': 4, 'saturn-sun': 4, 'moon-saturn': 4, 'saturn-venus': 4 } as Record<string, number>)[k] ?? 0; };
const SYN_ASPECTS: [string, number, number][] = [['trùng', 0, 7], ['lục hợp', 60, 4], ['vuông', 90, 5], ['tam hợp', 120, 6], ['đối', 180, 6]];
const pointName = (k: string) => (k === 'asc' ? 'Cung Mọc' : bodyName(k as Body));
interface SynAspect { key: string; text: string; value: number }
function synastry(pa: Record<string, number>, pb: Record<string, number>): SynAspect[] {
  const out: SynAspect[] = [];
  for (const [ka, la] of Object.entries(pa)) for (const [kb, lb] of Object.entries(pb)) {
    const w = PAIR_WEIGHT(ka, kb); if (!w) continue;
    const gap = Math.abs(signedDiff(la, lb)), hit = SYN_ASPECTS.find(([, angle, orb]) => Math.abs(gap - angle) <= orb); if (!hit) continue;
    const saturn = ka === 'saturn' || kb === 'saturn', sign = hit[0] === 'tam hợp' || hit[0] === 'lục hợp' ? 1 : hit[0] === 'trùng' ? (saturn ? -0.2 : 1) : hit[0] === 'đối' && !saturn ? -0.2 : -0.7;
    out.push({ key: `${ka}-${hit[0]}-${kb}`, text: `${pointName(ka)} người thứ nhất ${hit[0]} ${pointName(kb)} người thứ hai`, value: w * sign * (1 - (0.4 * Math.abs(gap - hit[1])) / hit[2]) });
  }
  return out;
}
function points(i: BirthInput, ut: number): Record<string, number> {
  return { ...Object.fromEntries(SYN.map(b => [b, longitude(b, ut)])), ...(i.time && i.place ? { asc: ascendant(ut, i.place.lat, i.place.lon) } : {}) };
}
function tayPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const pa = samples(a.input).map(t => points(a.input, t)), pb = samples(b.input).map(t => points(b.input, t)), runs = pa.flatMap(x => pb.map(y => synastry(x, y)));
  const count = new Map<string, { n: number; x: SynAspect }>();
  for (const run of runs) for (const x of run) count.set(x.key, { n: (count.get(x.key)?.n ?? 0) + 1, x });
  // Chỉ kể những góc đúng ở mọi giờ sinh có thể.
  const sure = [...count.values()].filter(c => c.n === runs.length).map(c => c.x).sort((x, y) => Math.abs(y.value) - Math.abs(x.value));
  return { system: 'Chiêm tinh Tây', weight: 20, ...spread(runs.map(run => 52 + run.reduce((t, x) => t + x.value, 0) * 1.3)), good: sure.filter(x => x.value > 0).slice(0, 5).map(x => x.text), care: sure.filter(x => x.value < 0).slice(0, 4).map(x => x.text), note: 'So góc giữa Mặt Trời, Mặt Trăng, Thủy, Kim, Hỏa, Thổ và Cung Mọc của hai người.' };
}

/* ── Vệ Đà: Ashtakoota 36 điểm ── */
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];
const vashya = (lon: number) => { const s = signOf(lon), d = norm(lon) % 30; return s === 4 ? 'thú dữ' : s === 7 ? 'côn trùng' : s === 0 || s === 1 || (s === 8 && d >= 15) || (s === 9 && d < 15) ? 'bốn chân' : s === 3 || s === 11 || s === 9 ? 'dưới nước' : 'người'; };
const VASHYA: Record<string, number> = { 'bốn chân-người': 1, 'bốn chân-dưới nước': 1, 'bốn chân-thú dữ': 0, 'bốn chân-côn trùng': 1, 'dưới nước-người': 0.5, 'người-thú dữ': 0, 'côn trùng-người': 1, 'dưới nước-thú dữ': 1, 'côn trùng-dưới nước': 1, 'côn trùng-thú dữ': 0 };
const YONI = ['Ngựa', 'Voi', 'Cừu', 'Rắn', 'Rắn', 'Chó', 'Mèo', 'Cừu', 'Mèo', 'Chuột', 'Chuột', 'Bò', 'Trâu', 'Hổ', 'Trâu', 'Hổ', 'Nai', 'Nai', 'Chó', 'Khỉ', 'Cầy', 'Khỉ', 'Sư tử', 'Ngựa', 'Sư tử', 'Bò', 'Voi'];
const FOES = ['Bò-Hổ', 'Sư tử-Voi', 'Ngựa-Trâu', 'Chó-Nai', 'Cầy-Rắn', 'Cừu-Khỉ', 'Chuột-Mèo'];
const LORDS: Body[] = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
/** [bạn, thù]; còn lại là trung tính */
const NATURE: Partial<Record<Body, [Body[], Body[]]>> = { sun: [['moon', 'mars', 'jupiter'], ['venus', 'saturn']], moon: [['sun', 'mercury'], []], mars: [['sun', 'moon', 'jupiter'], ['mercury']], mercury: [['sun', 'venus'], ['moon']], jupiter: [['sun', 'moon', 'mars'], ['mercury', 'venus']], venus: [['mercury', 'saturn'], ['sun', 'moon']], saturn: [['mercury', 'venus'], ['sun', 'moon', 'mars']] };
/** 0 Deva (dịu), 1 Manushya (đời thường), 2 Rakshasa (mạnh) */
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const NADI = [0, 1, 2, 2, 1, 0];
const KUTAS: [string, number, string][] = [['Varna', 1, 'thái độ với công việc, vai trò'], ['Vashya', 2, 'ảnh hưởng lên nhau'], ['Tara', 3, 'sức khỏe, vận khí chung'], ['Yoni', 4, 'thân mật, bản năng'], ['Graha Maitri', 5, 'tình bạn, cách nghĩ'], ['Gana', 6, 'khí chất'], ['Bhakoot', 7, 'gia đình, tài chính'], ['Nadi', 8, 'thể chất, con cái theo truyền thống']];
/** `groom`, `bride` là kinh độ Mặt Trăng sidereal của hai vai trong phép tính cổ. */
export function ashtakoota(groom: number, bride: number): number[] {
  const nak = (l: number) => Math.floor(norm(l) / (360 / 27)), ng = nak(groom), nb = nak(bride), sg = signOf(groom), sb = signOf(bride);
  const tara = (from: number, to: number) => ([3, 5, 7].includes((mod(to - from, 27) + 1) % 9) ? 0 : 1.5), feel = (x: Body, y: Body) => (x === y || NATURE[x]![0].includes(y) ? 2 : NATURE[x]![1].includes(y) ? 0 : 1);
  const vg = vashya(groom), vb = vashya(bride), yg = YONI[ng], yb = YONI[nb], fs = [feel(LORDS[sg], LORDS[sb]), feel(LORDS[sb], LORDS[sg])].sort().join(''), gap = mod(sb - sg, 12);
  return [
    VARNA[sg] >= VARNA[sb] ? 1 : 0, vg === vb ? 2 : VASHYA[[vg, vb].sort((x, y) => x.localeCompare(y, 'vi')).join('-')] ?? VASHYA[`${vg}-${vb}`] ?? VASHYA[`${vb}-${vg}`], tara(nb, ng) + tara(ng, nb),
    yg === yb ? 4 : FOES.includes(`${yg}-${yb}`) || FOES.includes(`${yb}-${yg}`) ? 0 : 2, ({ '22': 5, '12': 4, '11': 3, '02': 1, '01': 0.5, '00': 0 } as Record<string, number>)[fs],
    [[6, 6, 1], [5, 6, 0], [1, 0, 6]][GANA[ng]][GANA[nb]], [1, 11, 4, 8, 5, 7].includes(gap) ? 0 : 7, NADI[ng % 6] === NADI[nb % 6] ? 0 : 8,
  ];
}
function vedaPart(a: MenhlyResult, b: MenhlyResult): { part: CompatPart; kutas: KutaRow[]; low: number; high: number } {
  const moons = (i: BirthInput) => samples(i).map(t => norm(longitude('moon', t) - ayanamsa(t))), swap = a.input.gender === 'F' && b.input.gender === 'M';
  const ma = moons(a.input), mb = moons(b.input), runs = ma.flatMap(x => mb.map(y => (swap ? ashtakoota(y, x) : ashtakoota(x, y)))), totals = runs.map(r => r.reduce((p, q) => p + q, 0));
  const kutas = KUTAS.map(([name, max, about], i) => ({ name, max, about, low: Math.min(...runs.map(r => r[i])), high: Math.max(...runs.map(r => r[i])) })), low = Math.min(...totals), high = Math.max(...totals);
  const names = (l: number[]) => [...new Set(l.map(x => NAKSHATRAS[Math.floor(x / (360 / 27))]))].join(' hoặc ');
  return {
    kutas, low, high, part: {
      system: 'Vệ Đà', weight: 15, ...spread(totals.map(t => (t / 36) * 100)), good: kutas.filter(k => k.low >= k.max * 0.75).map(k => `${k.name} ${k.low}/${k.max}: ${k.about}`), care: kutas.filter(k => k.high <= k.max * 0.25).map(k => `${k.name} ${k.high}/${k.max}: ${k.about}`),
      note: `Ashtakoota ${low === high ? low : `${low}–${high}`}/36, từ Mặt Trăng ${names(ma)} và ${names(mb)}. Truyền thống coi 18 là mức đủ.${a.input.gender === b.input.gender ? ' Phép này vốn phân vai nam nữ; ở đây người thứ nhất giữ vai chú rể.' : ''}`,
    },
  };
}

/* ── Thần số, Cửu Tinh, Human Design, Tử Vi ── */
const TRIADS = [[1, 5, 7], [2, 4, 8], [3, 6, 9]], EASY = ['1-3', '1-9', '2-6', '2-9', '3-5', '4-6', '4-7', '6-8', '2-3', '1-2'], HARD = ['1-8', '4-5', '5-6', '7-8', '3-4', '1-4', '8-9'];
const numberScore = (x: number, y: number) => { const k = [x, y].sort().join('-'); return x === y ? 72 : TRIADS.some(t => t.includes(x) && t.includes(y)) ? 85 : EASY.includes(k) ? 72 : HARD.includes(k) ? 38 : 55; };
function thansoPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const good: string[] = [], care: string[] = [], x = a.thanso.facts, y = b.thanso.facts;
  const s = ([['Số chủ đạo', 'lifePath', 0.5], ['Số linh hồn', 'soul', 0.3], ['Số sứ mệnh', 'expression', 0.2]] as const).reduce((t, [name, k, w]) => { const v = numberScore(x[k].root, y[k].root); (v >= 70 ? good : v < 45 ? care : []).push(`${name} ${x[k].value} và ${y[k].value}: ${v >= 70 ? 'cùng nhịp' : 'khác nhịp, cần thống nhất cách sống'}`); return t + v * w; }, 0);
  return { system: 'Thần số', weight: 10, ...spread([s]), good, care, note: 'So nhóm số tự nhiên của số chủ đạo, linh hồn và sứ mệnh.' };
}
function cuutinhPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const good: string[] = [], care: string[] = [], x = a.cuutinh.facts, y = b.cuutinh.facts;
  const cmp = (p: { name: string; element: Element }, q: { name: string; element: Element }, what: string) => { const e = elementRelation(p.element, q.element), v = e === 0 ? 70 : e === 1 || e === 4 ? 85 : 38; (v > 60 ? good : care).push(`${what}: ${p.name} và ${q.name} ${e === 0 ? 'cùng hành' : v > 60 ? 'tương sinh' : 'tương khắc'}`); return v; };
  const s = 0.55 * cmp(x.yearStar, y.yearStar, 'Sao năm') + 0.3 * cmp(x.monthStar, y.monthStar, 'Sao tháng') + 0.15 * (x.batTrach.group === y.batTrach.group ? 85 : 45);
  (x.batTrach.group === y.batTrach.group ? good : care).push(`Bát Trạch: ${x.batTrach.group === y.batTrach.group ? `cùng ${x.batTrach.group}, dễ chọn hướng nhà chung` : 'khác nhóm, chọn hướng cửa theo một người và hướng giường theo người kia'}`);
  return { system: 'Cửu Tinh', weight: 10, ...spread([s]), good, care, note: 'So ngũ hành của sao năm, sao tháng và nhóm hướng nhà.' };
}
function hdPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const gates = (r: MenhlyResult) => samples(r.input).map(t => { const c = hdChart(t); return { type: c.type, gates: new Set([...c.personality, ...c.design].map(x => x.gate)) }; });
  const ga = gates(a), gb = gates(b), seen = new Map<string, number>();
  const runs = ga.flatMap(x => gb.map(y => {
    let spark = 0, same = 0;
    for (const [p, q, name] of CHANNELS) {
      const ax = x.gates.has(p), aq = x.gates.has(q), bx = y.gates.has(p), bq = y.gates.has(q);
      if ((ax && !aq && bq && !bx) || (aq && !ax && bx && !bq)) { spark++; seen.set(`${p}–${q}: ${name}`, (seen.get(`${p}–${q}: ${name}`) ?? 0) + 1); } else if (ax && aq && bx && bq) same++;
    }
    return 45 + Math.min(4, spark) * 9 + Math.min(3, same) * 4 + (x.type === 'Projector' !== (y.type === 'Projector') ? 4 : 0);
  }));
  const sure = [...seen].filter(([, n]) => n === ga.length * gb.length).map(([k]) => k);
  return { system: 'Human Design', weight: 10, ...spread(runs), good: sure.slice(0, 4).map(k => `Hai người cùng làm trọn kênh ${k}`), care: sure.length ? [] : ['Không có kênh nào chắc chắn được hai người ghép trọn: sức hút đến từ nơi khác'], note: 'Đếm các kênh mà mỗi người giữ một nửa.' };
}
/** Hai nguyên tắc rút từ kho tài liệu cũ của dự án: hôn nhân phải xem cung Phu Thê cùng cung Phúc Đức; và xem Tứ Hóa năm sinh của người này rơi vào cung nào của người kia. */
function tuviPart(a: MenhlyResult, b: MenhlyResult): CompatPart {
  const good: string[] = [], care: string[] = [], year = (r: MenhlyResult) => yearPillar(r.tuvi.facts.lunar.year).branch, charts = (r: MenhlyResult) => (r.tuvi.facts.chart ? [r.tuvi.facts.chart] : r.tuvi.scenarios.map(s => s.patch));
  const base = 55 + 1.2 * branchScore(year(a), year(b), 'Tuổi', 1, good, care), seen = new Map<string, { n: number; good: boolean }>();
  const stars = (p: TuviChart['palaces'][number]) => (p.major.length ? p.major.map(x => x.name) : p.borrowed ?? []);
  const runs = charts(a).flatMap(ca => charts(b).map(cb => {
    let s = base;
    const say = (text: string, v: number) => { s += v; seen.set(text, { n: (seen.get(text)?.n ?? 0) + 1, good: v > 0 }); };
    const g: string[] = [], c: string[] = [], life = branchScore(ca.life, cb.life, 'Cung Mệnh', 1, g, c);
    s += life; for (const t of g) say(t, 0.001); for (const t of c) say(t, -0.001);
    for (const [x, y, from, who, other] of [[ca, cb, a, 'thứ nhất', 'thứ hai'], [cb, ca, b, 'thứ hai', 'thứ nhất']] as const) {
      const hit = stars(x.palaces[10]).filter(z => y.palaces[0].major.some(m => m.name === z));
      if (hit.length) say(`Cung Phu Thê của người ${who} có ${hit.join(', ')}, đúng sao ở Mệnh người ${other}`, 12);
      for (const [star, h] of Object.entries(from.tuvi.facts.yearHoa)) {
        const at = y.palaces.find(p => [...p.major, ...p.minor].some(m => m.name === star))?.name;
        if (h === 'Lộc' && at && ['Mệnh', 'Phu Thê', 'Tài Bạch', 'Phúc Đức'].includes(at)) say(`Hóa Lộc của người ${who} (${star}) vào cung ${at} người ${other}: có mặt nhau thì thuận hơn`, 7);
        if (h === 'Kỵ' && at && ['Mệnh', 'Phu Thê'].includes(at)) say(`Hóa Kỵ của người ${who} (${star}) vào cung ${at} người ${other}: dễ vô tình gây áp lực`, -8);
      }
      const home = palaceScore(x, x.palaces[10].branch) + palaceScore(x, x.palaces[2].branch);
      s += 2.5 * home;
      if (home >= 1.2) say(`Phu Thê và Phúc Đức của người ${who} đều khá: có nền để đi lâu`, 0.001); else if (home <= -1.2) say(`Phu Thê và Phúc Đức của người ${who} đều cần chăm: nên đi chậm trước khi cam kết`, -0.001);
    }
    return s;
  }));
  for (const [text, v] of seen) if (v.n === runs.length) (v.good ? good : care).push(text);
  return { system: 'Tử Vi', weight: 10, ...spread(runs), good, care, note: `So tuổi, cung Mệnh, Phu Thê cùng Phúc Đức, và Tứ Hóa của người này vào lá số người kia.${runs.length > 1 ? ' Thiếu giờ sinh nên xét mọi khả năng và chỉ kể điều đúng ở tất cả.' : ''}` };
}

/* ── Năm tới theo từng tháng ── */
/** Tháng ở mức giữa thì gợi ý theo dấu hiệu nổi nhất của tháng đó. */
function middleAdvice(reasons: string[]): string {
  const has = (re: RegExp) => reasons.some(x => re.test(x));
  if (has(/xung cung/)) return 'Dễ cãi chuyện nhỏ: hỏi lại cho rõ trước khi trách.';
  if (has(/khoảng riêng/)) return 'Cho nhau khoảng riêng, giữ một cuộc hẹn chắc chắn mỗi tuần.';
  if (has(/chuyện đôi lứa|hợp cung/)) return 'Hợp hẹn hò và nói về dự định gần của hai người.';
  if (has(/Thổ Tinh/)) return 'Bàn chuyện thực tế: tiền, lịch làm việc, trách nhiệm.';
  if (has(/Mộc Tinh/)) return 'Cùng học hoặc cùng đi một nơi mới.';
  if (has(/Kim Tinh/)) return 'Làm điều đẹp cùng nhau: ăn ngon, chụp ảnh, tặng quà nhỏ.';
  return MONTH_ADVICE[3];
}
const MONTH_ADVICE: Record<number, string> = { 1: 'Tháng dễ căng: bớt quyết định chung, giữ lịch nghỉ, nói chuyện khi cả hai đã nguội.', 2: 'Đi chậm: ưu tiên việc nhà, tiền bạc rõ ràng, tránh hứa lớn.', 3: 'Nhịp đều: giữ hẹn cố định mỗi tuần.', 4: 'Tháng ấm: hợp gặp gia đình, đi chơi xa, nói chuyện nghiêm túc.', 5: 'Tháng đẹp: hợp cam kết, ra mắt, khởi sự việc chung.' };
function personMonth(r: MenhlyResult, year: number, month: number): { score: number; reasons: string[] } {
  const f = r.battu.facts, day = f.pillars.find(p => p.key === 'day')!, mid = toUt({ year, month, day: 15 }, 12, 0, r.input.tz), mp = yearMonthPillars(mid), reasons: string[] = [];
  let s = 3;
  const el = stemElement(mp.month.stem);
  s += el === f.usefulGod.useful ? 0.6 : el === f.usefulGod.favorable ? 0.35 : f.usefulGod.unfavorable.includes(el) ? -0.35 : 0;
  if (stemRelation(day.stem, mp.month.stem) === 'Can hợp') { s += 0.4; reasons.push(`can tháng ${STEMS[mp.month.stem]} hợp nhật chủ`); }
  for (const rel of branchRelations(day.branch, mp.month.branch)) { if (rel === 'Lục hợp') { s += 0.6; reasons.push('tháng hợp cung phối ngẫu'); } else if (/tam hợp/.test(rel)) { s += 0.35; reasons.push('tháng tam hợp cung phối ngẫu'); } else if (rel === 'Lục xung') { s -= 0.8; reasons.push('tháng xung cung phối ngẫu'); } else if (rel === 'Lục hại') { s -= 0.35; reasons.push('tháng hại cung phối ngẫu'); } }
  const py = reduce([...`${r.input.day}`, ...`${r.input.month}`, ...`${year}`].reduce((t, c) => t + Number(c), 0)).root, pm = reduce(py + month).root;
  if ([2, 6].includes(pm)) { s += 0.4; reasons.push(`tháng cá nhân ${pm}: hợp chuyện đôi lứa`); } else if ([7, 9].includes(pm)) { s -= 0.25; reasons.push(`tháng cá nhân ${pm}: cần khoảng riêng`); }
  const house = mod(r.cuutinh.facts.yearStar.number - monthStar(mp.year.branch, mp.monthOrder), 9);
  if ([2, 8].includes(house)) { s += 0.2; } else if (house === 5) { s -= 0.25; reasons.push('sao tháng vào cung Khảm: dễ mệt'); }
  const from = toUt({ year, month, day: 1 }, 0, 0, r.input.tz), noon = chartUt(r.input), days = new Date(Date.UTC(year, month, 0)).getUTCDate(), best = new Map<string, number>();
  // Mặt Trăng bị bỏ khi không biết giờ sinh vì có thể lệch tới 7 độ.
  for (const target of (r.input.time ? ['sun', 'moon', 'venus'] : ['sun', 'venus']) as Body[]) {
    const t = longitude(target, noon);
    for (const [mover, w] of [['venus', 0.35], ['jupiter', 0.5], ['mars', 0.3], ['saturn', -0.4]] as [Body, number][]) for (let d = 0; d < days; d += 2) {
      const gap = Math.abs(signedDiff(longitude(mover, from + d * 24 * HOUR), t)), hit = ([[0, 1], [120, 0.8], [60, 0.5], [90, -0.7], [180, -0.6]] as const).find(([angle]) => Math.abs(gap - angle) <= 1.2);
      if (hit) best.set(`${bodyName(mover)} ${{ 0: 'trùng', 60: 'lục hợp', 90: 'vuông', 120: 'tam hợp', 180: 'đối' }[hit[0]]} ${bodyName(target)}`, w < 0 ? w * (hit[1] < 0 || hit[0] === 0 ? 1 : -0.5) : w * hit[1]);
    }
  }
  const top = [...best].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
  for (const [text, v] of top) { s += v; reasons.push(text); }
  return { score: Math.max(1, Math.min(5, s)), reasons };
}
export function monthlyOutlook(a: MenhlyResult, b: MenhlyResult, year: number): MonthOutlook[] {
  return Array.from({ length: 12 }, (_, i) => {
    const x = personMonth(a, year, i + 1), y = personMonth(b, year, i + 1), score = Math.max(1, Math.min(5, round((x.score + y.score) / 2 - 0.15 * Math.abs(x.score - y.score)))), one = (v: number) => round(v * 10) / 10;
    return { month: i + 1, pillar: yearMonthPillars(toUt({ year, month: i + 1, day: 15 }, 12, 0, 7)).month.name, score, a: one(x.score), b: one(y.score), reasons: [x.reasons.length ? `Người thứ nhất: ${x.reasons.join('; ')}` : '', y.reasons.length ? `Người thứ hai: ${y.reasons.join('; ')}` : ''].filter(Boolean), advice: score === 3 ? middleAdvice([...x.reasons, ...y.reasons]) : MONTH_ADVICE[score] };
  });
}

export function computeCompat(a: MenhlyResult, b: MenhlyResult): CompatResult {
  const v = vedaPart(a, b), parts = [battuPart(a, b), tayPart(a, b), v.part, tuviPart(a, b), thansoPart(a, b), cuutinhPart(a, b), hdPart(a, b)], total = parts.reduce((t, p) => t + p.weight, 0);
  const sum = (k: 'low' | 'score' | 'high') => round(parts.reduce((t, p) => t + p[k] * p.weight, 0) / total), percent = sum('score'), year = a.input.asOf.year + 1, ya = masterYears(a), yb = masterYears(b);
  return {
    a, b, percent, low: sum('low'), high: sum('high'), parts, kutas: v.kutas, kutaLow: v.low, kutaHigh: v.high, year, months: monthlyOutlook(a, b, year),
    label: percent >= 75 ? 'rất hợp nhịp' : percent >= 62 ? 'khá hợp' : percent >= 50 ? 'hợp ở vài mặt, cần học cách của nhau' : 'khác nhịp nhiều, cần nỗ lực có ý thức',
    years: ya.slice(0, 10).map((y, i) => ({ year: y.year, a: y, b: yb[i] })),
  };
}
