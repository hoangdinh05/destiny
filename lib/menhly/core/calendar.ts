/**
 * Lịch: tiết khí, tứ trụ và âm lịch Việt Nam.
 *
 * - Tiết khí lấy từ lunar-javascript (giờ Bắc Kinh, chính xác tới giây) rồi đổi về UT, nên so sánh đúng thời điểm
 *   cho mọi múi giờ. Dùng thẳng giờ Việt Nam sẽ lệch 1 tiếng quanh ranh giới tiết.
 * - Âm lịch tính theo múi giờ +7 bằng thuật toán Hồ Ngọc Đức (điểm sóc và trung khí rút gọn theo Meeus). Không dùng
 *   lịch Trung Quốc vì có năm Tết lệch nhau (1985 lệch một tháng, 2007 lệch một ngày).
 */
import * as LunarLib from 'lunar-javascript';
import { mod, pillar, pillarIndex, yearPillar, type Pillar } from './canchi';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const BEIJING = 8;

/* lunar-javascript là CommonJS: tùy trình nạp, export nằm ở gốc hoặc ở default. */
const lib = (LunarLib as any).Solar ? (LunarLib as any) : (LunarLib as any).default;

export interface Ymd { year: number; month: number; day: number }

export function isValidDate({ year, month, day }: Ymd): boolean {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}
/** Số ngày Julius (JDN) của một ngày dương lịch. */
export const jdn = ({ year, month, day }: Ymd): number => Date.UTC(year, month - 1, day) / DAY + 2440588;
export function fromJdn(n: number): Ymd {
  const d = new Date((n - 2440588) * DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
/** Thời điểm tuyệt đối (ms UT) của giờ đồng hồ địa phương. */
export const toUt = (d: Ymd, hour: number, minute: number, tz: number): number =>
  Date.UTC(d.year, d.month - 1, d.day, hour, minute) - tz * HOUR;
/** Đọc lại một thời điểm UT theo múi giờ cho trước, dạng 'YYYY-MM-DD HH:MM'. */
export const formatLocal = (ut: number, tz: number): string =>
  new Date(ut + tz * HOUR).toISOString().slice(0, 16).replace('T', ' ');

function lunarAt(ut: number): any {
  const b = new Date(ut + BEIJING * HOUR);
  return lib.Solar.fromYmdHms(b.getUTCFullYear(), b.getUTCMonth() + 1, b.getUTCDate(),
    b.getUTCHours(), b.getUTCMinutes(), b.getUTCSeconds()).getLunar();
}

const JIE: Record<string, [string, number]> = {
  小寒: ['Tiểu Hàn', 1], 立春: ['Lập Xuân', 2], 惊蛰: ['Kinh Trập', 3], 清明: ['Thanh Minh', 4], 立夏: ['Lập Hạ', 5], 芒种: ['Mang Chủng', 6],
  小暑: ['Tiểu Thử', 7], 立秋: ['Lập Thu', 8], 白露: ['Bạch Lộ', 9], 寒露: ['Hàn Lộ', 10], 立冬: ['Lập Đông', 11], 大雪: ['Đại Tuyết', 0],
};
export interface SolarTerm { name: string; /** chi của tháng bắt đầu từ tiết này */ branch: number; ut: number }

function toTerm(jq: any): SolarTerm {
  const s = jq.getSolar();
  const [name, branch] = JIE[jq.getName()];
  return { name, branch, ut: Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - BEIJING * HOUR };
}
/** Tiết (không tính trung khí) ngay trước và ngay sau một thời điểm. */
export function surroundingTerms(ut: number): { prev: SolarTerm; next: SolarTerm } {
  const l = lunarAt(ut);
  return { prev: toTerm(l.getPrevJie()), next: toTerm(l.getNextJie()) };
}

/** Năm tiết khí (đổi tại Lập Xuân) chứa thời điểm `ut`. */
export function solarYear(ut: number): number {
  const { prev } = surroundingTerms(ut);
  const y = new Date(prev.ut + BEIJING * HOUR).getUTCFullYear();
  // Tháng Sửu mở bằng Tiểu Hàn (đầu tháng 1) nhưng vẫn thuộc năm trước.
  return prev.branch === 1 ? y - 1 : y;
}
export function yearMonthPillars(ut: number): { year: Pillar; month: Pillar; solarYear: number; monthOrder: number } {
  const y = solarYear(ut);
  const year = yearPillar(y);
  const branch = surroundingTerms(ut).prev.branch;
  const monthOrder = mod(branch - 2, 12); // 0 = tháng Dần
  const stem = mod((year.stem % 5) * 2 + 2 + monthOrder, 10); // ngũ hổ độn
  return { year, month: pillar(pillarIndex(stem, branch)), solarYear: y, monthOrder };
}
export const dayPillar = (d: Ymd): Pillar => pillar(jdn(d) + 49);
export const hourBranch = (hour: number): number => Math.floor(mod(hour + 1, 24) / 2);
/** Trụ giờ từ can ngày (ngũ thử độn). */
export const hourPillar = (dayStem: number, branch: number): Pillar =>
  pillar(pillarIndex(mod((dayStem % 5) * 2 + branch, 10), branch));

/* ── Âm lịch Việt Nam ── */
const RAD = Math.PI / 180;

/** Ngày (JDN địa phương) chứa điểm sóc thứ k kể từ 1/1/1900. */
function newMoonDay(k: number, tz: number): number {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
  let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
    + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const s = (deg: number) => Math.sin(deg * RAD);
  jd += (0.1734 - 0.000393 * T) * s(M) + 0.0021 * s(2 * M) - 0.4068 * s(Mp) + 0.0161 * s(2 * Mp) - 0.0004 * s(3 * Mp)
    + 0.0104 * s(2 * F) - 0.0051 * s(M + Mp) - 0.0074 * s(M - Mp) + 0.0004 * s(2 * F + M) - 0.0004 * s(2 * F - M)
    - 0.0006 * s(2 * F + Mp) + 0.0010 * s(2 * F - Mp) + 0.0005 * s(2 * Mp + M);
  const deltaT = T < -11
    ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
    : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(jd - deltaT + 0.5 + tz / 24);
}
/** Kinh độ Mặt Trời lúc 0h địa phương, chia theo 12 cung 30° (0 = Xuân phân). */
function sunSector(day: number, tz: number): number {
  const T = (day - 0.5 - tz / 24 - 2451545) / 36525, T2 = T * T;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L = 280.46645 + 36000.76983 * T + 0.0003032 * T2
    + (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(M * RAD)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M * RAD) + 0.00029 * Math.sin(3 * M * RAD);
  return Math.floor(mod(L, 360) / 30);
}
/** Ngày mùng 1 của tháng 11 âm lịch (tháng chứa Đông chí) trong năm dương `year`. */
function month11Start(year: number, tz: number): number {
  const k = Math.floor((jdn({ year, month: 12, day: 31 }) - 2415021) / 29.530588853);
  const nm = newMoonDay(k, tz);
  return sunSector(nm, tz) >= 9 ? newMoonDay(k - 1, tz) : nm;
}
function leapMonthOffset(a11: number, tz: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1, last: number, arc = sunSector(newMoonDay(k + i, tz), tz);
  do { last = arc; i++; arc = sunSector(newMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
  return i - 1;
}
export interface LunarDate { year: number; month: number; day: number; leap: boolean; yearName: string }

export function solarToLunar(d: Ymd, tz = 7): LunarDate {
  const n = jdn(d);
  const k = Math.floor((n - 2415021.076998695) / 29.530588853);
  let start = newMoonDay(k + 1, tz);
  if (start > n) start = newMoonDay(k, tz);
  let a11 = month11Start(d.year, tz), b11 = a11, year: number;
  if (a11 >= start) { year = d.year; a11 = month11Start(d.year - 1, tz); } else { year = d.year + 1; b11 = month11Start(d.year + 1, tz); }
  const diff = Math.floor((start - a11) / 29);
  let month = diff + 11, leap = false;
  if (b11 - a11 > 365) {
    const offset = leapMonthOffset(a11, tz);
    if (diff >= offset) { month = diff + 10; leap = diff === offset; }
  }
  if (month > 12) month -= 12;
  if (month >= 11 && diff < 4) year -= 1;
  return { year, month, day: n - start + 1, leap, yearName: yearPillar(year).name };
}
