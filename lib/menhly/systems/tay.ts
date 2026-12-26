/**
 * Chiêm tinh Phương Tây: hoàng đạo nhiệt đới, nhà Placidus.
 * Không biết giờ sinh thì không trả cung Mọc, nhà hay góc chiếu của Mặt Trăng; chỉ trả các khoảng giờ.
 */
import { BRANCHES, HOUR_RANGES } from '../core/canchi';
import { formatLocal, toUt } from '../core/calendar';
import {
  CLASSICAL, EXALTATION, PLANETS, RULERS, SIGNS, ascendant, ayanamsa, bisect, bodyName, chartUt, crossings, dayBounds, formatLon, houseOf, houses, longitude,
  norm, position, signOf, signedDiff, windows, type Body, type TimeWindow,
} from '../core/ephemeris';
import { SIGN_THEMES, YEARS_AHEAD } from '../core/types';
import type { BirthInput, SystemResult, TimelineEntry } from '../core/types';

export interface Point {
  key: string; name: string; lon: number; position: string; sign: string;
  retrograde: boolean; dignity: string | null; house: number | null;
  /** Khoảng vị trí trong ngày, chỉ có khi không biết giờ sinh */
  range: [string, string] | null;
  /** false = cung đổi trong ngày sinh nên chưa kết luận được */
  signCertain: boolean;
}
export interface Aspect { a: string; b: string; type: string; symbol: string; orb: number; tone: 'hòa trộn' | 'hỗ trợ' | 'căng' }
export interface Transit { planet: string; aspect: string; target: string; dates: string[]; year: number; score: number }
export interface TayFacts {
  points: Point[];
  ascendant: { position: string; sign: string } | null; midheaven: { position: string; sign: string } | null; cusps: string[] | null;
  ascendantWindows: TimeWindow<string>[]; moonWindows: TimeWindow<string>[];
  aspects: Aspect[];
  /** Đếm trên 10 hành tinh; Mặt Trăng bị bỏ khỏi phép đếm nếu cung chưa chắc */
  elements: Record<string, number>; modalities: Record<string, number>;
  moonPhase: { angle: number; name: string };
  lots: { fortune: string; spirit: string } | null;
  fixedStars: { point: string; star: string; orb: number }[];
  profections: { year: number; age: number; house: number; sign: string; lord: string }[];
  progressed: { age: number; positions: Record<string, string> };
  solarReturn: { at: string; ascendant: string | null; moon: string };
  transits: Transit[];
  returns: { planet: string; dates: string[]; age: number }[];
}
export interface TayPatch { ascendant: string | null; moon: string; moonHouse: number | null; sunHouse: number | null }

const ASPECTS: [string, string, number, number, Aspect['tone']][] = [
  ['trùng', '☌', 0, 8, 'hòa trộn'], ['lục hợp', '⚹', 60, 4, 'hỗ trợ'], ['vuông', '□', 90, 6, 'căng'], ['tam hợp', '△', 120, 6, 'hỗ trợ'], ['đối', '☍', 180, 7, 'căng'],
];
/** Hoàng kinh J2000 của các định tinh sáng gần hoàng đạo thường dùng */
const STARS: [string, number][] = [
  ['Algol', 56.17], ['Alcyone', 60.0], ['Aldebaran', 69.79], ['Rigel', 76.83], ['Capella', 81.86], ['Betelgeuse', 88.75], ['Sirius', 104.08], ['Castor', 110.24], ['Pollux', 113.22],
  ['Procyon', 115.79], ['Regulus', 149.83], ['Spica', 203.84], ['Arcturus', 204.23], ['Antares', 249.76], ['Vega', 285.32], ['Altair', 301.78], ['Fomalhaut', 333.87], ['Markab', 353.48], ['Scheat', 359.37],
];

export function dignity(body: Body, sign: number): string | null {
  if (!CLASSICAL.includes(body)) return null;
  if (RULERS[sign] === body) return 'nhà';
  if (EXALTATION[body] === sign) return 'thăng';
  if (RULERS[(sign + 6) % 12] === body) return 'kỵ';
  if (EXALTATION[body] === (sign + 6) % 12) return 'hãm';
  return null;
}
type Spot = { name: string; lon: number };
function findAspects(list: Spot[]): Aspect[] {
  const out: Aspect[] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const sep = Math.abs(signedDiff(list[i].lon, list[j].lon));
    for (const [type, symbol, angle, orb, tone] of ASPECTS) {
      const off = Math.abs(sep - angle);
      if (off <= orb) out.push({ a: list[i].name, b: list[j].name, type, symbol, orb: Math.round(off * 10) / 10, tone });
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}
const PHASES = ['Trăng non', 'Trăng lưỡi liềm đầu tháng', 'Bán nguyệt đầu tháng', 'Trăng khuyết trước rằm', 'Trăng tròn', 'Trăng khuyết sau rằm', 'Bán nguyệt cuối tháng', 'Trăng lưỡi liềm cuối tháng'];

/* ── Transit của hành tinh chậm ── */
const SLOW: Body[] = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const PERSONAL: Body[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const TRANSIT_SCORE: Partial<Record<Body, Record<string, number>>> = {
  jupiter: { trùng: 0.8, vuông: -0.1, 'tam hợp': 0.4, đối: 0.1 }, saturn: { trùng: -0.6, vuông: -0.5, 'tam hợp': 0.3, đối: -0.5 },
  uranus: { trùng: -0.2, vuông: -0.4, 'tam hợp': 0.2, đối: -0.3 }, neptune: { trùng: -0.3, vuông: -0.4, 'tam hợp': 0.2, đối: -0.3 }, pluto: { trùng: -0.4, vuông: -0.5, 'tam hợp': 0.2, đối: -0.4 },
};

function transitsFor(targets: { key: string; name: string; lon: number }[], input: BirthInput): Transit[] {
  const out: Transit[] = [];
  const from = toUt({ year: input.asOf.year, month: 1, day: 1 }, 0, 0, input.tz), to = toUt({ year: input.asOf.year + YEARS_AHEAD, month: 1, day: 1 }, 0, 0, input.tz);
  // Lấy mẫu vị trí hành tinh một lần rồi dò mọi góc trên cùng bộ mẫu.
  const STEP = 4 * 86_400_000, times: number[] = [];
  for (let t = from; t < to; t += STEP) times.push(t);
  times.push(to);
  for (const planet of SLOW) {
    const lons = times.map(t => longitude(planet, t));
    for (const target of targets) for (const [type, , angle] of ASPECTS) {
      const score = TRANSIT_SCORE[planet]![type];
      if (score === undefined) continue;
      const hits: number[] = [];
      for (const point of angle === 0 || angle === 180 ? [angle] : [angle, -angle]) {
        const goal = norm(target.lon + point);
        for (let i = 1; i < times.length; i++) {
          const a = signedDiff(lons[i - 1], goal), b = signedDiff(lons[i], goal);
          if (a < 0 !== b < 0 && Math.abs(a) < 90) hits.push(bisect(t => signedDiff(longitude(planet, t), goal), times[i - 1], times[i], 3_600_000));
        }
      }
      const byYear = new Map<number, string[]>();
      for (const h of hits.sort((x, y) => x - y)) {
        const d = formatLocal(h, input.tz).slice(0, 10), y = Number(d.slice(0, 4));
        byYear.set(y, [...(byYear.get(y) ?? []), d]);
      }
      for (const [year, dates] of byYear) out.push({ planet: bodyName(planet), aspect: type, target: target.name, dates, year, score });
    }
  }
  return out.sort((x, y) => x.dates[0].localeCompare(y.dates[0]));
}

export function computeTay(input: BirthInput): SystemResult<TayFacts, TayPatch> {
  const ut = chartUt(input), known = input.time !== null, [dayStart, dayEnd] = dayBounds(input), { place } = input;
  const h = known && place ? houses(ut, place.lat, place.lon) : null;
  const asc = known && place ? ascendant(ut, place.lat, place.lon) : null;
  const mc = h?.mc ?? null;

  const make = (key: string, name: string, lon: number, speed: number, at: (t: number) => number): Point => {
    const range = known ? null : [at(dayStart), at(dayEnd)];
    return {
      key, name, lon, position: formatLon(lon), sign: SIGNS[signOf(lon)], retrograde: speed < 0 && key !== 'node' && key !== 'southNode',
      dignity: dignity(key as Body, signOf(lon)), house: h ? houseOf(lon, h.cusps) : null,
      range: range && [formatLon(range[0]), formatLon(range[1])], signCertain: !range || signOf(range[0]) === signOf(range[1]),
    };
  };
  const points = ([...PLANETS, 'node', 'lilith'] as Body[]).map(b => { const p = position(b, ut); return make(b, bodyName(b), p.lon, p.speed, t => longitude(b, t)); });
  points.splice(11, 0, make('southNode', 'Nam Đẩu', norm(points[10].lon + 180), 0, t => norm(longitude('node', t) + 180)));
  const get = (k: string) => points.find(p => p.key === k)!;

  // Góc chiếu: bỏ Nam Đẩu (luôn đối Bắc Đẩu); thiếu giờ thì bỏ Mặt Trăng vì nó đi khoảng 13° mỗi ngày.
  const spots: Spot[] = points.filter(p => p.key !== 'southNode' && p.key !== 'lilith' && (known || p.key !== 'moon'));
  const aspects = findAspects(spots);
  if (asc !== null) {
    const axes: Spot[] = [{ name: 'Cung Mọc', lon: asc }, ...(mc === null ? [] : [{ name: 'Thiên Đỉnh', lon: mc }])];
    for (const axis of axes) for (const s of spots) aspects.push(...findAspects([s, axis]).filter(x => x.orb <= 4));
    aspects.sort((x, y) => x.orb - y.orb);
  }

  const counted = points.filter(p => PLANETS.includes(p.key as Body) && p.signCertain).map(p => signOf(p.lon));
  const tally = (names: string[]) => Object.fromEntries(names.map((n, i) => [n, counted.filter(s => s % names.length === i).length]));
  const sun = get('sun').lon, moon = get('moon').lon, phase = norm(moon - sun);
  const night = asc !== null && norm(sun - asc) < 180; // Mặt Trời dưới chân trời
  const lot = (x: number, y: number) => formatLon(asc! + x - y);

  const age = input.asOf.year - input.year - ((input.asOf.month - input.month || input.asOf.day - input.day) < 0 ? 1 : 0);
  const profections = asc === null ? [] : Array.from({ length: 5 }, (_, i) => {
    const s = (signOf(asc) + age + i) % 12;
    return { year: input.year + age + i, age: age + i, house: ((age + i) % 12) + 1, sign: SIGNS[s], lord: bodyName(RULERS[s]) };
  });
  // Tiến trình thứ cấp: một ngày sau sinh ứng với một năm tuổi.
  const progUt = ut + ((toUt(input.asOf, 12, 0, input.tz) - ut) / 365.2422);
  const progressedBodies: Body[] = known ? ['sun', 'moon', 'mercury', 'venus', 'mars'] : ['sun', 'mercury', 'venus', 'mars'];
  const birthday = toUt({ year: input.year + age, month: input.month, day: input.day }, 12, 0, input.tz);
  const srAt = crossings('sun', sun, birthday - 3 * 86_400_000, birthday + 3 * 86_400_000, 1)[0];

  const starShift = ayanamsa(ut) - ayanamsa(Date.UTC(2000, 0, 1, 12));
  const starPoints = [...points.filter(p => p.key !== 'southNode' && p.key !== 'lilith' && (known || p.key !== 'moon')), ...(asc === null ? [] : [{ name: 'Cung Mọc', lon: asc }]), ...(mc === null ? [] : [{ name: 'Thiên Đỉnh', lon: mc }])];
  const fixedStars = starPoints.flatMap(p => STARS.map(([star, lon]) => ({ point: p.name, star, orb: Math.round(Math.abs(signedDiff(p.lon, lon + starShift)) * 10) / 10 })).filter(x => x.orb <= 1));

  const targets = [
    ...PERSONAL.filter(b => known || b !== 'moon').map(b => ({ key: b as string, name: bodyName(b), lon: get(b).lon })),
    ...(asc === null ? [] : [{ key: 'asc', name: 'Cung Mọc', lon: asc }]), ...(mc === null ? [] : [{ key: 'mc', name: 'Thiên Đỉnh', lon: mc }]),
  ];
  const transits = transitsFor(targets, input);
  const timeline: TimelineEntry[] = Array.from({ length: YEARS_AHEAD }, (_, i) => {
    const year = input.asOf.year + i, hits = transits.filter(t => t.year === year);
    const weight = (t: Transit) => (['Mặt Trời', 'Mặt Trăng', 'Cung Mọc', 'Thiên Đỉnh'].includes(t.target) ? 1 : 0.6);
    const score = 3 + hits.reduce((s, t) => s + t.score * weight(t), 0) * 0.8;
    const top = [...hits].sort((a, b) => Math.abs(b.score * weight(b)) - Math.abs(a.score * weight(a))).slice(0, 3);
    return { year, score: Math.max(1, Math.min(5, Math.round(score))), note: top.map(t => `${t.planet} ${t.aspect} ${t.target} gốc`).join('; ') || 'Không có góc lớn từ hành tinh chậm' };
  });

  const returns = ([['jupiter', 13], ['saturn', 32]] as [Body, number][]).map(([b, span]) => {
    const start = Math.max(toUt(input.asOf, 0, 0, input.tz), ut + 5 * 365.25 * 86_400_000);
    const all = crossings(b, get(b).lon, start, start + span * 365.25 * 86_400_000, 8);
    const first = all.filter(t => t - all[0] < 500 * 86_400_000); // gộp các lần chạm do nghịch hành
    return { planet: bodyName(b), dates: first.map(t => formatLocal(t, input.tz).slice(0, 10)), age: Math.round(((first[0] - ut) / 86_400_000 / 365.25) * 10) / 10 };
  });

  return {
    system: 'tay',
    facts: {
      points,
      ascendant: asc === null ? null : { position: formatLon(asc), sign: SIGNS[signOf(asc)] },
      midheaven: mc === null ? null : { position: formatLon(mc), sign: SIGNS[signOf(mc)] },
      cusps: h ? h.cusps.map(formatLon) : null,
      ascendantWindows: known || !place ? [] : windows(input, t => SIGNS[signOf(ascendant(t, place.lat, place.lon))] as string),
      moonWindows: known ? [] : windows(input, t => SIGNS[signOf(longitude('moon', t))] as string),
      aspects,
      elements: tally(['Lửa', 'Đất', 'Khí', 'Nước']), modalities: tally(['Tiên phong', 'Kiên định', 'Linh hoạt']),
      moonPhase: { angle: Math.round(phase), name: PHASES[Math.floor(((phase + 22.5) % 360) / 45)] },
      lots: asc === null ? null : { fortune: night ? lot(sun, moon) : lot(moon, sun), spirit: night ? lot(moon, sun) : lot(sun, moon) },
      fixedStars, profections,
      progressed: { age, positions: Object.fromEntries(progressedBodies.map(b => [bodyName(b), formatLon(longitude(b, progUt))])) },
      solarReturn: { at: formatLocal(srAt, input.tz), ascendant: known && place ? formatLon(ascendant(srAt, place.lat, place.lon)) : null, moon: formatLon(longitude('moon', srAt)) },
      transits, returns,
    },
    confidence: known ? 'certain' : 'likely',
    hourDependent: ['cung Mọc', '12 nhà', 'độ Mặt Trăng', 'góc chiếu của Mặt Trăng', 'Lot', 'profection'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => {
      const t = toUt(input, branch * 2, 0, input.tz), a = place && ascendant(t, place.lat, place.lon), hs = place && houses(t, place.lat, place.lon);
      return {
        branch, hourRange: HOUR_RANGES[branch],
        patch: { ascendant: a === null ? null : formatLon(a), moon: formatLon(longitude('moon', t)), moonHouse: hs ? houseOf(longitude('moon', t), hs.cusps) : null, sunHouse: hs ? houseOf(longitude('sun', t), hs.cusps) : null },
      };
    }),
    themes: [...new Set([SIGN_THEMES[signOf(sun)], ...(get('moon').signCertain ? [SIGN_THEMES[signOf(moon)]] : []), ...(asc === null ? [] : [SIGN_THEMES[signOf(asc)]])])],
    timeline,
  };
}
