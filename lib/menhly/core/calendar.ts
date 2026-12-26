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
import { jdn, type Ymd } from './lunar';

export * from './lunar';

const HOUR = 3_600_000;
const BEIJING = 8;

/* lunar-javascript là CommonJS: tùy trình nạp, export nằm ở gốc hoặc ở default. */
const lib = (LunarLib as any).Solar ? (LunarLib as any) : (LunarLib as any).default;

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
