/**
 * Thần số học Pythagoras. Không phụ thuộc giờ sinh.
 *
 * Quy ước: cộng thẳng mọi chữ số/chữ cái rồi mới rút gọn; giữ 11, 22, 33. Y tính là phụ âm (đa số báo cáo mẫu dùng cách
 * này); kết quả khi coi Y là nguyên âm được trả kèm để người đọc đối chiếu.
 */
import { stripDiacritics } from '../core/input';
import { YEARS_AHEAD } from '../core/types';
import { InputError } from '../core/types';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';

export interface NumberValue {
  /** Tổng trước khi rút gọn */ sum: number;
  /** Đã rút gọn, giữ số chủ đạo 11/22/33 */ value: number;
  /** Rút gọn hẳn về 1–9 */ root: number;
  /** 13/14/16/19 nếu là số nợ nghiệp */ karmicDebt: number | null;
}
const digitSum = (n: number): number => [...String(n)].reduce((t, d) => t + Number(d), 0);
const MASTERS = [11, 22, 33];

export function reduce(sum: number): NumberValue {
  let n = sum, karmicDebt: number | null = null;
  while (n > 9 && !MASTERS.includes(n)) {
    if ([13, 14, 16, 19].includes(n)) karmicDebt = n;
    n = digitSum(n);
  }
  let root = n;
  while (root > 9) root = digitSum(root);
  return { sum, value: n, root, karmicDebt };
}
export const letterValue = (c: string): number => ((c.charCodeAt(0) - 65) % 9) + 1;
export const cleanLetters = (s: string): string => stripDiacritics(s).toUpperCase().replace(/[^A-Z]/g, '');

export interface ThansoFacts {
  lifePath: NumberValue; expression: NumberValue; soul: NumberValue; personality: NumberValue;
  birthday: NumberValue; attitude: NumberValue; maturity: NumberValue;
  /** Linh hồn và nhân cách nếu coi Y là nguyên âm; null khi tên không có Y */
  yAsVowel: { soul: NumberValue; personality: NumberValue } | null;
  nameParts: { text: string; number: NumberValue }[];
  missingNumbers: number[]; hiddenPassion: number[];
  phases: { index: number; startAge: number; endAge: number | null; pinnacle: NumberValue; challenge: number }[];
  /** Số lần xuất hiện của 1–9 trong ngày sinh (dùng cho bảng Pythagoras và Lạc Thư) */
  birthGrid: Record<number, number>; fullLines: string[]; emptyLines: string[];
  personalYears: { year: number; number: NumberValue }[];
  /** 12 tháng của năm đang xem */
  personalMonths: { month: number; number: NumberValue }[];
}

const LINES: [string, number[]][] = [
  ['1-2-3', [1, 2, 3]], ['4-5-6', [4, 5, 6]], ['7-8-9', [7, 8, 9]], ['1-4-7', [1, 4, 7]],
  ['2-5-8', [2, 5, 8]], ['3-6-9', [3, 6, 9]], ['1-5-9', [1, 5, 9]], ['3-5-7', [3, 5, 7]],
];
const NUMBER_THEMES: Record<number, ThemeCode> = {
  1: 'tu_chu', 2: 'ket_noi', 3: 'sang_tao', 4: 'ky_luat', 5: 'thay_doi', 6: 'nuoi_duong', 7: 'tri_thuc', 8: 'tai_loc', 9: 'nuoi_duong',
  11: 'noi_tam', 22: 'ky_luat', 33: 'nuoi_duong',
};
const YEAR_NOTES: Record<number, [number, string]> = {
  1: [4, 'Khởi đầu chu kỳ mới, tự quyết'], 2: [3, 'Hợp tác, kiên nhẫn, quan hệ'], 3: [4, 'Sáng tạo, giao tiếp, vui'],
  4: [3, 'Làm việc chăm, xây nền, kỷ luật'], 5: [3, 'Thay đổi, tự do, đi lại'], 6: [4, 'Gia đình, tình cảm, trách nhiệm'],
  7: [3, 'Lắng lại, học sâu, suy ngẫm'], 8: [4, 'Công việc, tiền bạc, thành tựu'], 9: [3, 'Hoàn tất, buông bỏ, khép chu kỳ'],
};

export const personalYear = (d: { month: number; day: number }, year: number): NumberValue =>
  reduce(digitSum(d.day) + digitSum(d.month) + digitSum(year));

export function computeThanso(input: BirthInput): SystemResult<ThansoFacts> {
  const letters = cleanLetters(input.name);
  if (!letters) throw new InputError('Họ tên phải có chữ cái Latinh');
  const total = (test: (c: string) => boolean) => [...letters].filter(test).reduce((t, c) => t + letterValue(c), 0);
  const split = (vowels: string) => ({ soul: reduce(total(c => vowels.includes(c))), personality: reduce(total(c => !vowels.includes(c))) });

  const lifePath = reduce(digitSum(input.year) + digitSum(input.month) + digitSum(input.day));
  const expression = reduce(total(() => true));
  const { soul, personality } = split('AEIOU');

  const counts = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, 0])) as Record<number, number>;
  for (const c of letters) counts[letterValue(c)]++;
  const top = Math.max(...Object.values(counts));
  const NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const m = reduce(input.month).root, d = reduce(input.day).root, y = reduce(digitSum(input.year)).root;
  const p1 = reduce(m + d), p2 = reduce(d + y), p3 = reduce(p1.value + p2.value), p4 = reduce(m + y);
  const c1 = Math.abs(m - d), c2 = Math.abs(d - y);
  const firstEnd = 36 - lifePath.root;
  const starts = [0, firstEnd, firstEnd + 9, firstEnd + 18];
  const challenges = [c1, c2, Math.abs(c1 - c2), Math.abs(m - y)];

  const digits = `${input.year}${input.month}${input.day}`;
  const birthGrid = Object.fromEntries(NUMS.map(n => [n, [...digits].filter(x => Number(x) === n).length])) as Record<number, number>;
  const years = Array.from({ length: YEARS_AHEAD }, (_, i) => input.asOf.year + i);
  const currentYear = personalYear(input, input.asOf.year);

  return {
    system: 'thanso',
    facts: {
      lifePath, expression, soul, personality, birthday: reduce(input.day),
      attitude: reduce(digitSum(input.day) + digitSum(input.month)), maturity: reduce(lifePath.value + expression.value),
      yAsVowel: letters.includes('Y') ? split('AEIOUY') : null,
      nameParts: input.name.split(/\s+/).map(cleanLetters).filter(Boolean)
        .map(text => ({ text, number: reduce([...text].reduce((t, c) => t + letterValue(c), 0)) })),
      missingNumbers: NUMS.filter(n => counts[n] === 0), hiddenPassion: NUMS.filter(n => counts[n] === top),
      phases: [p1, p2, p3, p4].map((pinnacle, i) => ({ index: i + 1, startAge: starts[i], endAge: starts[i + 1] ?? null, pinnacle, challenge: challenges[i] })),
      birthGrid,
      fullLines: LINES.filter(([, l]) => l.every(n => birthGrid[n] > 0)).map(([name]) => name),
      emptyLines: LINES.filter(([, l]) => l.every(n => birthGrid[n] === 0)).map(([name]) => name),
      personalYears: years.map(year => ({ year, number: personalYear(input, year) })),
      personalMonths: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, number: reduce(currentYear.root + i + 1) })),
    },
    confidence: 'certain', hourDependent: [], scenarios: [],
    themes: [...new Set([NUMBER_THEMES[lifePath.value], NUMBER_THEMES[expression.value], NUMBER_THEMES[soul.value]].filter(Boolean))],
    timeline: years.map(year => {
      const n = personalYear(input, year), [score, note] = YEAR_NOTES[n.root];
      return { year, score, note: `Năm cá nhân ${n.value === n.root ? n.root : `${n.value}/${n.root}`}: ${note}` };
    }),
  };
}
