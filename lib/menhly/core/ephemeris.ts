/**
 * Lớp duy nhất gọi Swiss Ephemeris (sweph, chế độ Moshier nên không cần tải tệp dữ liệu; vì vậy không có Chiron).
 * Đây là mô-đun native: chỉ chạy ở Node, không import vào mã phía trình duyệt.
 */
import * as sweph from 'sweph';
import { mod } from './canchi';
import { formatLocal, toUt } from './calendar';
import type { BirthInput } from './types';

/* sweph là CommonJS: tùy trình nạp, export nằm ở gốc hoặc ở default. */
const swe: typeof sweph = (sweph as any).calc_ut ? sweph : (sweph as any).default;
const MOSEPH = 4, SPEED = 256, SIDM_LAHIRI = 1;
const DAY = 86_400_000;

export const BODIES = {
  sun: ['Mặt Trời', 0], moon: ['Mặt Trăng', 1], mercury: ['Thủy Tinh', 2], venus: ['Kim Tinh', 3], mars: ['Hỏa Tinh', 4],
  jupiter: ['Mộc Tinh', 5], saturn: ['Thổ Tinh', 6], uranus: ['Thiên Vương', 7], neptune: ['Hải Vương', 8], pluto: ['Diêm Vương', 9],
  /* Nút Bắc thật (true node), giống báo cáo mới nhất và phần mềm Human Design */
  node: ['Bắc Đẩu', 11],
  /* Viễn điểm Mặt Trăng trung bình */
  lilith: ['Hắc Nguyệt', 12],
} as const;
export type Body = keyof typeof BODIES;
export const bodyName = (b: Body): string => BODIES[b][0];
export const CLASSICAL: Body[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
export const PLANETS: Body[] = [...CLASSICAL, 'uranus', 'neptune', 'pluto'];

export const SIGNS = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'] as const;
/** Chủ tinh cổ điển của 12 cung */
export const RULERS: Body[] = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
/** Cung thăng (exaltation); cung đối diện là hãm */
export const EXALTATION: Partial<Record<Body, number>> = { sun: 0, moon: 1, mercury: 5, venus: 11, mars: 9, jupiter: 3, saturn: 6 };

export const norm = (deg: number): number => mod(deg, 360);
export const signOf = (lon: number): number => Math.floor(norm(lon) / 30);
/** Hiệu a − b đưa về (−180, 180] */
export const signedDiff = (a: number, b: number): number => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
export const formatLon = (lon: number): string => {
  const total = Math.floor(norm(lon) * 60 + 1e-6), inSign = total % 1800;
  return `${SIGNS[Math.floor(total / 1800) % 12]} ${Math.floor(inSign / 60)}°${String(inSign % 60).padStart(2, '0')}′`;
};

const jd = (ut: number) => ut / DAY + 2440587.5;

export function position(body: Body, ut: number): { lon: number; speed: number } {
  const r = swe.calc_ut(jd(ut), BODIES[body][1], MOSEPH | SPEED);
  if (r.flag < 0) throw new Error(`Không tính được vị trí ${bodyName(body)}: ${r.error}`);
  return { lon: r.data[0], speed: r.data[3] };
}
export const longitude = (body: Body, ut: number): number => position(body, ut).lon;

export function ayanamsa(ut: number): number {
  swe.set_sid_mode(SIDM_LAHIRI, 0, 0);
  const r = swe.get_ayanamsa_ex_ut(jd(ut), MOSEPH);
  if (r.flag < 0) throw new Error(`Không tính được ayanamsa: ${r.error}`);
  return r.data;
}
/** Hoàng kinh sidereal Lahiri */
export const sidereal = (body: Body, ut: number): number => norm(longitude(body, ut) - ayanamsa(ut));

/** Nhà Placidus; vĩ độ quá cao thì Placidus không xác định và trả về null. */
export function houses(ut: number, lat: number, lon: number): { cusps: number[]; asc: number; mc: number } | null {
  const r = swe.houses(jd(ut), lat, lon, 'P');
  return r.flag < 0 ? null : { cusps: r.data.houses as number[], asc: r.data.points[0], mc: r.data.points[1] };
}
/** Cung Mọc luôn tính được, kể cả khi Placidus không dùng được. */
export const ascendant = (ut: number, lat: number, lon: number): number => swe.houses(jd(ut), lat, lon, 'W').data.points[0];
export function houseOf(lon: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  return 12;
}

/** Tìm nghiệm của f trong [a, b] bằng chia đôi, biết f(a) và f(b) trái dấu. */
export function bisect(f: (t: number) => number, a: number, b: number, precision = 30_000): number {
  const rising = f(a) < 0;
  while (b - a > precision) { const m = (a + b) / 2; if (f(m) < 0 === rising) a = m; else b = m; }
  return (a + b) / 2;
}

/** Thời điểm lá số; không biết giờ thì lấy 12:00 địa phương. */
export const chartUt = (i: BirthInput): number => toUt(i, i.time?.hour ?? 12, i.time?.minute ?? 0, i.tz);
export const dayBounds = (i: BirthInput): [number, number] => { const s = toUt(i, 0, 0, i.tz); return [s, s + DAY - 60_000]; };

export interface TimeWindow<T> { from: string; to: string; minutes: number; value: T }
/** Chia ngày sinh thành các khoảng giờ mà `f` không đổi, chính xác tới phút. */
export function windows<T>(input: BirthInput, f: (ut: number) => T): TimeWindow<T>[] {
  const start = toUt(input, 0, 0, input.tz), MIN = 60_000, STEP = 10;
  const cuts: { at: number; value: T; key: string }[] = [];
  const probe = (m: number) => { const value = f(start + m * MIN); return { value, key: JSON.stringify(value) }; };
  let prev = probe(0);
  cuts.push({ at: 0, ...prev });
  for (let m = STEP; m <= 1440; m += STEP) {
    const cur = probe(Math.min(m, 1439));
    if (cur.key !== prev.key) {
      // Trong 10 phút có thể đổi nhiều lần: dò từng phút.
      for (let k = m - STEP + 1; k <= Math.min(m, 1439); k++) {
        const p = probe(k);
        if (p.key !== cuts[cuts.length - 1].key) cuts.push({ at: k, ...p });
      }
    }
    prev = cur;
  }
  const hm = (m: number) => (m === 1440 ? '24:00' : formatLocal(start + m * MIN, input.tz).slice(11));
  return cuts.map((c, i) => { const end = cuts[i + 1]?.at ?? 1440; return { from: hm(c.at), to: hm(end), minutes: end - c.at, value: c.value }; });
}
/** Các thời điểm hiệu `body − target` bằng 0 trong [from, to]. */
export function crossings(body: Body, target: number, from: number, to: number, stepDays = 4): number[] {
  const f = (t: number) => signedDiff(longitude(body, t), target), out: number[] = [];
  let a = from, fa = f(a);
  while (a < to) {
    const b = Math.min(a + stepDays * DAY, to), fb = f(b);
    if (fa < 0 !== fb < 0 && Math.abs(fa) < 90) out.push(bisect(f, a, b, 3_600_000));
    a = b; fa = fb;
  }
  return out;
}
