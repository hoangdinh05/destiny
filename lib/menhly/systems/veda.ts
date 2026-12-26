/**
 * Chiêm tinh Vệ Đà (Jyotish): hoàng đạo sidereal Lahiri, nhà theo cung (whole sign), Vimshottari Dasha với năm 365,25 ngày.
 */
import { BRANCHES, HOUR_RANGES } from '../core/canchi';
import { formatLocal, toUt } from '../core/calendar';
import {
  CLASSICAL, EXALTATION, RULERS, SIGNS, ascendant, ayanamsa, bodyName, chartUt, dayBounds, formatLon, norm, position, sidereal, signOf, signedDiff, windows,
  type Body, type TimeWindow,
} from '../core/ephemeris';
import { SIGN_THEMES, YEARS_AHEAD } from '../core/types';
import type { BirthInput, SystemResult, ThemeCode, TimelineEntry } from '../core/types';

export const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra',
  'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
type Lord = 'ketu' | 'venus' | 'sun' | 'moon' | 'mars' | 'rahu' | 'jupiter' | 'saturn' | 'mercury';
const DASHA: [Lord, number][] = [['ketu', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7], ['rahu', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17]];
const lordName = (l: Lord): string => (l === 'ketu' ? 'Kế Đô' : l === 'rahu' ? 'La Hầu' : bodyName(l));
const YEAR = 365.25 * 86_400_000, NAK = 360 / 27;

export const nakshatraOf = (lon: number) => {
  const i = Math.floor(norm(lon) / NAK), pada = Math.floor((norm(lon) % NAK) / (NAK / 4)) + 1;
  return { index: i, name: NAKSHATRAS[i], pada, lord: lordName(DASHA[i % 9][0]) };
};
export const navamsha = (lon: number): number => Math.floor(norm(lon) / (30 / 9)) % 12;

export interface VedaPoint {
  key: string; name: string; lon: number; position: string; sign: string; nakshatra: string; pada: number; navamsha: string;
  vargottama: boolean; dignity: string | null; combust: boolean; retrograde: boolean; house: number | null; signCertain: boolean; range: [string, string] | null;
}
export interface DashaPeriod { lord: string; from: string; to: string; ageFrom: number; sub: { lord: string; from: string; to: string }[] }
export interface VedaFacts {
  ayanamsa: number; points: VedaPoint[];
  lagna: { position: string; sign: string; lord: string } | null;
  moonNakshatra: { name: string; pada: number; lord: string } | null;
  lagnaWindows: TimeWindow<string>[]; moonWindows: TimeWindow<{ sign: string; nakshatra: string; pada: number }>[];
  /** null khi không biết giờ sinh */
  dasha: DashaPeriod[] | null;
  yogas: { name: string; reason: string }[]; warnings: { name: string; present: boolean; reason: string }[];
  /** 7 vai Jaimini, chỉ khi thứ tự độ không phụ thuộc giờ sinh */
  karakas: Record<string, string> | null;
  /** Thổ Tinh, Mộc Tinh, La Hầu đổi cung trong 3 năm kể từ năm đang xem */
  gochara: { planet: string; sign: string; from: string; to: string; fromMoon: number | null }[];
}
export interface VedaPatch {
  lagna: string | null; moonSign: string; nakshatra: string; pada: number; currentDasha: string; currentSub: string; dashaUntil: string; birthDashaLeft: number; yogas: string[]; sadeSati: boolean;
}

function vedicDignity(b: Body, sign: number): string | null {
  if (EXALTATION[b] === sign) return 'thăng';
  if (EXALTATION[b] === (sign + 6) % 12) return 'hãm';
  return RULERS[sign] === b ? 'nhà' : null;
}
const COMBUST: Partial<Record<Body, [number, number]>> = { moon: [12, 12], mars: [17, 17], mercury: [14, 12], jupiter: [11, 11], venus: [10, 8], saturn: [15, 15] };
const houseFrom = (sign: number, base: number) => ((sign - base + 12) % 12) + 1;
const KENDRA = [1, 4, 7, 10];

export function dashaPeriods(moonLon: number, birthUt: number, tz: number): (DashaPeriod & { fromUt: number; toUt: number; subUt: number[] })[] {
  const n = Math.floor(norm(moonLon) / NAK), done = (norm(moonLon) % NAK) / NAK, date = (t: number) => formatLocal(t, tz).slice(0, 10);
  let t = birthUt - done * DASHA[n % 9][1] * YEAR;
  return Array.from({ length: 9 }, (_, i) => {
    const k = (n + i) % 9, [lord, years] = DASHA[k], start = t, end = t + years * YEAR;
    let s = start;
    const subUt: number[] = [];
    const sub = Array.from({ length: 9 }, (_, j) => {
      const [sl, sy] = DASHA[(k + j) % 9], a = s;
      s += (years * sy / 120) * YEAR; subUt.push(a);
      return { lord: lordName(sl), from: date(a), to: date(s) };
    }).filter((_, j) => (subUt[j + 1] ?? end) > birthUt);
    t = end;
    return { lord: lordName(lord), from: date(Math.max(start, birthUt)), to: date(end), ageFrom: Math.max(0, Math.round(((start - birthUt) / YEAR) * 10) / 10), sub, fromUt: start, toUt: end, subUt };
  });
}
function dashaAt(moonLon: number, birthUt: number, at: number): { maha: Lord; antar: Lord; until: number } {
  const n = Math.floor(norm(moonLon) / NAK);
  let t = birthUt - ((norm(moonLon) % NAK) / NAK) * DASHA[n % 9][1] * YEAR;
  for (let i = 0; ; i++) {
    const [maha, years] = DASHA[(n + i) % 9], end = t + years * YEAR;
    if (at < end) {
      let s = t;
      for (let j = 0; ; j++) { const [antar, sy] = DASHA[(n + i + j) % 9]; s += (years * sy / 120) * YEAR; if (at < s || j === 8) return { maha, antar, until: end }; }
    }
    t = end;
  }
}

type Signs = Record<Body, number>;
function yogasOf(s: Signs, lagna: number | null): { name: string; reason: string }[] {
  const out: { name: string; reason: string }[] = [], add = (name: string, reason: string) => out.push({ name, reason });
  const moonHouse = (b: Body) => houseFrom(s[b], s.moon);
  if (KENDRA.includes(moonHouse('jupiter'))) add('Gaja-Kesari', `Mộc Tinh ở cung ${moonHouse('jupiter')} tính từ Mặt Trăng`);
  if (s.sun === s.mercury) add('Budha-Aditya', 'Mặt Trời và Thủy Tinh cùng cung');
  if (s.moon === s.mars) add('Chandra-Mangala', 'Mặt Trăng và Hỏa Tinh cùng cung');
  if (s.jupiter === s.mars) add('Guru-Mangala', 'Mộc Tinh và Hỏa Tinh cùng cung');
  const around: Body[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const second = around.filter(b => moonHouse(b) === 2), twelfth = around.filter(b => moonHouse(b) === 12);
  if (second.length && twelfth.length) add('Durudhara', 'Có hành tinh ở cả hai bên Mặt Trăng');
  else if (second.length) add('Sunapha', `${second.map(bodyName).join(', ')} ở cung 2 tính từ Mặt Trăng`);
  else if (twelfth.length) add('Anapha', `${twelfth.map(bodyName).join(', ')} ở cung 12 tính từ Mặt Trăng`);
  for (const [b, name] of [['mars', 'Ruchaka'], ['mercury', 'Bhadra'], ['jupiter', 'Hamsa'], ['venus', 'Malavya'], ['saturn', 'Sasa']] as [Body, string][]) {
    if (!vedicDignity(b, s[b]) || vedicDignity(b, s[b]) === 'hãm') continue;
    if (lagna !== null && KENDRA.includes(houseFrom(s[b], lagna))) add(`${name} (Mahapurusha)`, `${bodyName(b)} mạnh, ở góc tính từ Lagna`);
    else if (KENDRA.includes(moonHouse(b))) add(`${name} (Mahapurusha, tính từ Mặt Trăng)`, `${bodyName(b)} mạnh, ở góc tính từ Mặt Trăng`);
  }
  for (const b of CLASSICAL) {
    if (vedicDignity(b, s[b]) !== 'hãm') continue;
    const exaltedHere = CLASSICAL.find(x => EXALTATION[x] === s[b]);
    const savior = [RULERS[s[b]], exaltedHere].find(x => x && x !== b && (KENDRA.includes(moonHouse(x)) || (lagna !== null && KENDRA.includes(houseFrom(s[x], lagna)))));
    if (savior) add('Neecha Bhanga', `${bodyName(b)} hãm được ${bodyName(savior)} ở góc hóa giải`);
  }
  if (lagna !== null) {
    const lords = (hs: number[]) => hs.map(h => RULERS[(lagna + h - 1) % 12]);
    const both = lords([1, 4, 7, 10]).find(b => lords([5, 9]).includes(b));
    if (both) add('Yogakaraka', `${bodyName(both)} vừa là chủ góc vừa là chủ tam hợp`);
    for (const k of new Set(lords([4, 7, 10]))) for (const t of new Set(lords([5, 9]))) if (k !== t && s[k] === s[t]) add('Raja Yoga', `${bodyName(k)} (chủ góc) và ${bodyName(t)} (chủ tam hợp) cùng cung`);
    for (const a of new Set(lords([2, 11]))) for (const t of new Set(lords([5, 9]))) if (a !== t && s[a] === s[t]) add('Dhana Yoga', `${bodyName(a)} (chủ tài) và ${bodyName(t)} (chủ tam hợp) cùng cung`);
  }
  return out;
}

const isSadeSati = (moonSign: number, at: number) => [12, 1, 2].includes(houseFrom(signOf(sidereal('saturn', at)), moonSign));
const NATURE: Record<Lord, number> = { jupiter: 0.7, venus: 0.6, mercury: 0.4, moon: 0.3, sun: 0, mars: -0.2, rahu: -0.3, ketu: -0.4, saturn: -0.3 };
function scoreYear(moonLon: number, birthUt: number, year: number, signs: Signs, tz: number) {
  const mid = toUt({ year, month: 7, day: 1 }, 0, 0, tz), d = dashaAt(moonLon, birthUt, mid), moonSign = signOf(moonLon);
  const strength = (l: Lord) => {
    if (l === 'rahu' || l === 'ketu') return 0;
    const g = vedicDignity(l, signs[l]);
    return g === 'hãm' ? -0.5 : g ? 0.5 : 0;
  };
  const jup = houseFrom(signOf(sidereal('jupiter', mid)), moonSign), sat = houseFrom(signOf(sidereal('saturn', mid)), moonSign);
  const score = 3 + 0.6 * (NATURE[d.maha] + strength(d.maha)) + 0.4 * (NATURE[d.antar] + strength(d.antar))
    + ([2, 5, 7, 9, 11].includes(jup) ? 0.5 : -0.2) + ([3, 6, 11].includes(sat) ? 0.5 : [1, 2, 4, 8, 12].includes(sat) ? -0.5 : 0);
  return { score, dasha: d };
}

const NAK_THEMES: ThemeCode[] = ['tu_chu', 'sang_tao', 'ky_luat', 'sang_tao', 'tri_thuc', 'thay_doi', 'nuoi_duong', 'nuoi_duong', 'noi_tam', 'lanh_dao', 'sang_tao', 'ket_noi', 'sang_tao', 'sang_tao',
  'tu_chu', 'tu_chu', 'ket_noi', 'lanh_dao', 'noi_tam', 'tu_chu', 'lanh_dao', 'tri_thuc', 'tai_loc', 'noi_tam', 'noi_tam', 'noi_tam', 'nuoi_duong'];

export function computeVeda(input: BirthInput): SystemResult<VedaFacts, VedaPatch> {
  const ut = chartUt(input), known = input.time !== null, [dayStart, dayEnd] = dayBounds(input), { place } = input;
  const ay = ayanamsa(ut), lagnaAt = (t: number) => (place ? norm(ascendant(t, place.lat, place.lon) - ayanamsa(t)) : null);
  const lagnaLon = known ? lagnaAt(ut) : null, lagna = lagnaLon === null ? null : signOf(lagnaLon);
  const sun = sidereal('sun', ut), bodies: Body[] = [...CLASSICAL, 'node'];
  const signsAt = (t: number) => Object.fromEntries(bodies.map(b => [b, signOf(sidereal(b, t))])) as Signs;

  const make = (key: string, name: string, at: (t: number) => number, speed: number, body: Body | null): VedaPoint => {
    const lon = at(ut), s = signOf(lon), n = nakshatraOf(lon), range = known ? null : [at(dayStart), at(dayEnd)];
    const limit = body && COMBUST[body];
    return {
      key, name, lon, position: formatLon(lon), sign: SIGNS[s], nakshatra: n.name, pada: n.pada, navamsha: SIGNS[navamsha(lon)], vargottama: navamsha(lon) === s,
      dignity: body && vedicDignity(body, s), combust: !!limit && Math.abs(signedDiff(lon, sun)) <= limit[speed < 0 ? 1 : 0], retrograde: speed < 0 && body !== null,
      house: lagna === null ? null : houseFrom(s, lagna), signCertain: !range || signOf(range[0]) === signOf(range[1]), range: range && [formatLon(range[0]), formatLon(range[1])],
    };
  };
  const points = [
    ...CLASSICAL.map(b => make(b, bodyName(b), t => sidereal(b, t), position(b, ut).speed, b)),
    make('rahu', 'La Hầu (Rahu)', t => sidereal('node', t), 0, null), make('ketu', 'Kế Đô (Ketu)', t => norm(sidereal('node', t) + 180), 0, null),
  ];
  const moonLon = points[1].lon, signs = signsAt(ut);
  const moonState = (t: number) => { const l = sidereal('moon', t), n = nakshatraOf(l); return { sign: SIGNS[signOf(l)] as string, nakshatra: n.name, pada: n.pada }; };

  const roles = ['Linh hồn (Atmakaraka)', 'Sự nghiệp (Amatyakaraka)', 'Anh chị em (Bhratrikaraka)', 'Mẹ (Matrikaraka)', 'Con cái (Putrakaraka)', 'Họ hàng, trở ngại (Gnatikaraka)', 'Bạn đời (Darakaraka)'];
  const order = (t: number) => [...CLASSICAL].sort((a, b) => (sidereal(b, t) % 30) - (sidereal(a, t) % 30));
  const rank = order(ut), stable = known || windows(input, t => order(t).join()).length === 1;

  const now = toUt(input.asOf, 12, 0, input.tz);
  const moonSignKnown = points[1].signCertain ? signs.moon : null;
  const gochara = (['saturn', 'jupiter', 'node'] as Body[]).flatMap(b => {
    const from = toUt({ year: input.asOf.year, month: 1, day: 1 }, 0, 0, input.tz), days = 3 * 365;
    const segs: { sign: number; a: number; b: number }[] = [];
    for (let d = 0; d <= days; d++) {
      const t = from + d * 86_400_000, s = signOf(sidereal(b, t)), last = segs[segs.length - 1];
      if (!last || last.sign !== s) segs.push({ sign: s, a: t, b: t }); else last.b = t;
    }
    return segs.map(x => ({ planet: b === 'node' ? 'La Hầu' : bodyName(b), sign: SIGNS[x.sign] as string, from: formatLocal(x.a, input.tz).slice(0, 10), to: formatLocal(x.b, input.tz).slice(0, 10), fromMoon: moonSignKnown === null ? null : houseFrom(x.sign, moonSignKnown) }));
  });

  const manglik = lagna !== null && [1, 2, 4, 7, 8, 12].includes(houseFrom(signs.mars, lagna));
  const rahu = points[7].lon, sides = CLASSICAL.filter(b => b !== 'moon' || known).map(b => norm(sidereal(b, ut) - rahu) < 180);
  const kalaSarpa = sides.every(Boolean) || sides.every(x => !x);

  const hours = known ? [ut] : BRANCHES.map((_, b) => toUt(input, b * 2, 0, input.tz));
  const timeline: TimelineEntry[] = Array.from({ length: YEARS_AHEAD }, (_, i) => {
    const year = input.asOf.year + i, all = hours.map(t => scoreYear(sidereal('moon', t), t, year, signsAt(t), input.tz));
    const avg = all.reduce((s, x) => s + x.score, 0) / all.length;
    const mahas = [...new Set(all.map(x => lordName(x.dasha.maha)))];
    const note = known ? `Đại vận ${mahas[0]}, tiểu vận ${lordName(all[0].dasha.antar)}` : `Đại vận ${mahas.join(' hoặc ')} tùy giờ sinh (điểm trung bình 12 khung giờ)`;
    return { year, score: Math.max(1, Math.min(5, Math.round(avg))), note };
  });

  const moonSigns = known ? [signOf(moonLon)] : windows(input, t => String(signOf(sidereal('moon', t)))).map(w => Number(w.value)), moonSignTheme = moonSigns.length === 1 ? [SIGN_THEMES[moonSigns[0]]] : [];
  return {
    system: 'veda',
    facts: {
      ayanamsa: Math.round(ay * 1000) / 1000, points,
      lagna: lagnaLon === null ? null : { position: formatLon(lagnaLon), sign: SIGNS[lagna!], lord: bodyName(RULERS[lagna!]) },
      moonNakshatra: known ? (({ name, pada, lord }) => ({ name, pada, lord }))(nakshatraOf(moonLon)) : null,
      lagnaWindows: known || !place ? [] : windows(input, t => SIGNS[signOf(lagnaAt(t)!)] as string),
      moonWindows: known ? [] : windows(input, moonState),
      dasha: known ? dashaPeriods(moonLon, ut, input.tz).map(({ lord, from, to, ageFrom, sub }) => ({ lord, from, to, ageFrom, sub })) : null,
      // Thiếu giờ: chỉ giữ yoga xuất hiện ở mọi khung giờ.
      yogas: known ? yogasOf(signs, lagna) : yogasOf(signs, null).filter(y => hours.every(t => yogasOf(signsAt(t), null).some(z => z.name === y.name && z.reason === y.reason))),
      warnings: [
        ...(lagna === null ? [] : [{ name: 'Manglik', present: manglik, reason: `Hỏa Tinh ở nhà ${houseFrom(signs.mars, lagna)}` }]),
        ...(known ? [{ name: 'Kala Sarpa', present: kalaSarpa, reason: kalaSarpa ? 'Bảy hành tinh nằm về một phía trục La Hầu – Kế Đô' : 'Hành tinh nằm cả hai phía trục' }] : []),
        ...(moonSignKnown === null ? [] : [{ name: 'Sade Sati', present: isSadeSati(moonSignKnown, now), reason: `Thổ Tinh ở cung ${houseFrom(signOf(sidereal('saturn', now)), moonSignKnown)} tính từ Mặt Trăng` }]),
      ],
      karakas: stable ? Object.fromEntries(roles.map((r, i) => [r, bodyName(rank[i])])) : null,
      gochara,
    },
    confidence: known ? 'certain' : 'likely',
    hourDependent: ['Lagna', '12 nhà', 'Nakshatra và Pada của Mặt Trăng', 'Dasha', 'Raja/Dhana Yoga'],
    scenarios: known ? [] : hours.map((t, branch) => {
      const lon = sidereal('moon', t), n = nakshatraOf(lon), d = dashaAt(lon, t, now), l = lagnaAt(t), first = DASHA[n.index % 9][1];
      return {
        branch, hourRange: HOUR_RANGES[branch],
        patch: {
          lagna: l === null ? null : formatLon(l), moonSign: SIGNS[signOf(lon)], nakshatra: n.name, pada: n.pada, currentDasha: lordName(d.maha), currentSub: lordName(d.antar),
          dashaUntil: formatLocal(d.until, input.tz).slice(0, 7), birthDashaLeft: Math.round((1 - (norm(lon) % NAK) / NAK) * first * 10) / 10,
          yogas: yogasOf(signsAt(t), l === null ? null : signOf(l)).map(y => y.name), sadeSati: isSadeSati(signOf(lon), now),
        },
      };
    }),
    themes: [...new Set([...moonSignTheme, ...(known || windows(input, t => nakshatraOf(sidereal('moon', t)).name).length === 1 ? [NAK_THEMES[nakshatraOf(moonLon).index]] : hours.map(t => NAK_THEMES[nakshatraOf(sidereal('moon', t)).index]).filter((x, _, a) => a.filter(y => y === x).length >= 8))])],
    timeline,
  };
}
