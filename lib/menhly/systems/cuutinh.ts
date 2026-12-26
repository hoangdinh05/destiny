/**
 * Cửu Tinh Khí Học (sao năm, sao tháng, sao khuynh hướng, vận năm) và cung phi Bát Trạch.
 *
 * Sao năm giống nhau cho nam và nữ. Công thức có phân biệt nam nữ là của cung phi Bát Trạch, một hệ khác; công thức
 * "nữ cộng 4" trong SPEC chính là cung phi, nên hai kết quả được trả riêng.
 */
import { mod } from '../core/canchi';
import { solarYear, toUt, yearMonthPillars } from '../core/calendar';
import { YEARS_AHEAD } from '../core/types';
import type { BirthInput, Element, SystemResult, ThemeCode } from '../core/types';

const STARS: { name: string; element: Element }[] = [
  { name: 'Nhất Bạch Thủy', element: 'Thủy' }, { name: 'Nhị Hắc Thổ', element: 'Thổ' }, { name: 'Tam Bích Mộc', element: 'Mộc' },
  { name: 'Tứ Lục Mộc', element: 'Mộc' }, { name: 'Ngũ Hoàng Thổ', element: 'Thổ' }, { name: 'Lục Bạch Kim', element: 'Kim' },
  { name: 'Thất Xích Kim', element: 'Kim' }, { name: 'Bát Bạch Thổ', element: 'Thổ' }, { name: 'Cửu Tử Hỏa', element: 'Hỏa' },
];
const STAR_THEMES: ThemeCode[] = ['noi_tam', 'nuoi_duong', 'sang_tao', 'ket_noi', 'lanh_dao', 'lanh_dao', 'ket_noi', 'ky_luat', 'tri_thuc'];
/** Đường bay Lạc Thư, bắt đầu từ trung cung. */
const FLIGHT: { palace: string; direction: string; score: number; note: string }[] = [
  { palace: 'Trung Cung', direction: 'Giữa', score: 3, note: 'Ở tâm điểm: nhiều việc dồn về, nên giữ vững, tránh đổi lớn' },
  { palace: 'Càn', direction: 'Tây Bắc', score: 4, note: 'Trách nhiệm, vị thế, người trên' },
  { palace: 'Đoài', direction: 'Tây', score: 4, note: 'Giao tiếp, niềm vui, thu hoạch; chú ý chi tiêu, lời nói' },
  { palace: 'Cấn', direction: 'Đông Bắc', score: 3, note: 'Bước ngoặt, dừng lại để đổi hướng' },
  { palace: 'Ly', direction: 'Nam', score: 4, note: 'Được chú ý, lộ diện; cũng dễ có chia tách' },
  { palace: 'Khảm', direction: 'Bắc', score: 2, note: 'Mùa đông của chu kỳ: lắng, chuẩn bị, giữ sức' },
  { palace: 'Khôn', direction: 'Tây Nam', score: 3, note: 'Gieo hạt, chăm chỉ, chuẩn bị nền' },
  { palace: 'Chấn', direction: 'Đông', score: 4, note: 'Khởi động, hành động, tin mới' },
  { palace: 'Tốn', direction: 'Đông Nam', score: 4, note: 'Phát triển, quan hệ, đi xa' },
];
const wrap9 = (n: number) => mod(n - 1, 9) + 1;

export const yearStar = (solarYearNumber: number): number => wrap9(11 - mod(solarYearNumber, 9));
/** Tháng Dần mở bằng 8 (năm Tý Ngọ Mão Dậu), 5 (Thìn Tuất Sửu Mùi), 2 (Dần Thân Tỵ Hợi) rồi lùi mỗi tháng một sao. */
export const monthStar = (yearBranch: number, monthOrder: number): number => wrap9([8, 5, 2][yearBranch % 3] - monthOrder);

/* Quẻ theo ba hào (dưới, giữa, trên) dùng cho Bát Trạch; chỉ số là số cung phi. */
const TRIGRAMS: Record<number, { name: string; direction: string; lines: [number, number, number] }> = {
  1: { name: 'Khảm', direction: 'Bắc', lines: [0, 1, 0] }, 2: { name: 'Khôn', direction: 'Tây Nam', lines: [0, 0, 0] },
  3: { name: 'Chấn', direction: 'Đông', lines: [1, 0, 0] }, 4: { name: 'Tốn', direction: 'Đông Nam', lines: [0, 1, 1] },
  6: { name: 'Càn', direction: 'Tây Bắc', lines: [1, 1, 1] }, 7: { name: 'Đoài', direction: 'Tây', lines: [1, 1, 0] },
  8: { name: 'Cấn', direction: 'Đông Bắc', lines: [0, 0, 1] }, 9: { name: 'Ly', direction: 'Nam', lines: [1, 0, 1] },
};
/** Hào nào đổi thì thành du niên nào. */
const CHANGES: [string, [number, number, number]][] = [
  ['Sinh Khí', [0, 0, 1]], ['Thiên Y', [1, 1, 0]], ['Diên Niên', [1, 1, 1]], ['Phục Vị', [0, 0, 0]],
  ['Tuyệt Mệnh', [0, 1, 0]], ['Ngũ Quỷ', [0, 1, 1]], ['Lục Sát', [1, 0, 1]], ['Họa Hại', [1, 0, 0]],
];

export interface Star { number: number; name: string; element: Element }
export interface CuutinhFacts {
  yearStar: Star; monthStar: Star; tendencyStar: Star;
  years: { year: number; centerStar: number; palace: string; direction: string }[];
  batTrach: { number: number; name: string; group: 'Đông tứ mệnh' | 'Tây tứ mệnh'; good: Record<string, string>; bad: Record<string, string> };
}
const star = (n: number): Star => ({ number: n, ...STARS[n - 1] });

export function lifeTrigram(solarYearNumber: number, gender: 'M' | 'F'): number {
  const n = wrap9(gender === 'M' ? 11 - mod(solarYearNumber, 9) : 4 + mod(solarYearNumber, 9));
  return n === 5 ? (gender === 'M' ? 2 : 8) : n;
}

export function computeCuutinh(input: BirthInput): SystemResult<CuutinhFacts> {
  const time = input.time ?? { hour: 12, minute: 0 };
  const ut = toUt(input, time.hour, time.minute, input.tz);
  const { year, monthOrder } = yearMonthPillars(ut), sy = solarYear(ut);
  const ys = yearStar(sy), ms = monthStar(year.branch, monthOrder);
  const placed = Array.from({ length: YEARS_AHEAD }, (_, i) => {
    const y = input.asOf.year + i, center = yearStar(y);
    return { year: y, center, spot: FLIGHT[mod(ys - center, 9)] };
  });
  const gua = lifeTrigram(sy, input.gender), base = TRIGRAMS[gua];
  const houses = CHANGES.map(([name, change]) => {
    const lines = base.lines.map((x, i) => x ^ change[i]).join();
    return [name, Object.values(TRIGRAMS).find(t => t.lines.join() === lines)!.direction];
  });
  return {
    system: 'cuutinh',
    facts: {
      yearStar: star(ys), monthStar: star(ms), tendencyStar: star(wrap9(5 - ms + ys)),
      years: placed.map(p => ({ year: p.year, centerStar: p.center, palace: p.spot.palace, direction: p.spot.direction })),
      batTrach: {
        number: gua, name: base.name, group: [1, 3, 4, 9].includes(gua) ? 'Đông tứ mệnh' : 'Tây tứ mệnh',
        good: Object.fromEntries(houses.slice(0, 4)), bad: Object.fromEntries(houses.slice(4)),
      },
    },
    confidence: 'certain', hourDependent: [], scenarios: [],
    themes: [...new Set([STAR_THEMES[ys - 1], STAR_THEMES[ms - 1], STAR_THEMES[gua - 1]])],
    timeline: placed.map(p => ({ year: p.year, score: p.spot.score, note: `Sao ${ys} đến ${p.spot.palace} (${p.spot.direction}): ${p.spot.note}` })),
  };
}
