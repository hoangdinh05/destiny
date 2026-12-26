/**
 * Kinh Dịch: quẻ bổn mệnh theo Mai Hoa Dịch Số (âm lịch) và cặp quẻ Tiên thiên, Hậu thiên theo Bát Tự Hà Lạc.
 * Mai Hoa: thượng quái = (chi năm + tháng + ngày) mod 8; hạ quái và hào động cộng thêm chi giờ.
 */
import { BRANCHES, HOUR_RANGES, elementRelation, mod, yearPillar, type Pillar } from '../core/canchi';
import { dayPillar, hourPillar, solarToLunar, yearMonthPillars } from '../core/calendar';
import { chartUt } from '../core/ephemeris';
import type { BirthInput, Element, SystemResult, ThemeCode } from '../core/types';
import { QUE, type QueInfo } from '../data/quedich';

/** Theo số Tiên thiên 1–8; lines: ba hào từ dưới lên, 1 = dương */
export const TRIGRAMS: { name: string; image: string; element: Element; lines: [number, number, number]; trait: string; theme: ThemeCode }[] = [
  { name: 'Càn', image: 'Trời', element: 'Kim', lines: [1, 1, 1], trait: 'mạnh mẽ, chủ động, muốn dẫn đầu', theme: 'lanh_dao' }, { name: 'Đoài', image: 'Đầm', element: 'Kim', lines: [1, 1, 0], trait: 'vui vẻ, duyên nói, thích kết nối', theme: 'ket_noi' },
  { name: 'Ly', image: 'Lửa', element: 'Hỏa', lines: [1, 0, 1], trait: 'sáng rõ, thích học và biểu đạt', theme: 'sang_tao' }, { name: 'Chấn', image: 'Sấm', element: 'Mộc', lines: [1, 0, 0], trait: 'khởi động nhanh, thích hành động', theme: 'tu_chu' },
  { name: 'Tốn', image: 'Gió', element: 'Mộc', lines: [0, 1, 1], trait: 'mềm mà thấm, kiên trì, khéo léo', theme: 'ket_noi' }, { name: 'Khảm', image: 'Nước', element: 'Thủy', lines: [0, 1, 0], trait: 'sâu, nhạy, vượt khó bằng trí', theme: 'noi_tam' },
  { name: 'Cấn', image: 'Núi', element: 'Thổ', lines: [0, 0, 1], trait: 'vững, tĩnh, biết dừng đúng chỗ', theme: 'ky_luat' }, { name: 'Khôn', image: 'Đất', element: 'Thổ', lines: [0, 0, 0], trait: 'bao dung, nuôi dưỡng, bền bỉ', theme: 'nuoi_duong' },
];
/** Hàng = thượng quái, cột = hạ quái, theo thứ tự TRIGRAMS */
const KING_WEN = [[1, 10, 13, 25, 44, 6, 33, 12], [43, 58, 49, 17, 28, 47, 31, 45], [14, 38, 30, 21, 50, 64, 56, 35], [34, 54, 55, 51, 32, 40, 62, 16],
  [9, 61, 37, 42, 57, 59, 53, 20], [5, 60, 63, 3, 48, 29, 39, 8], [26, 41, 22, 27, 18, 4, 52, 23], [11, 19, 36, 24, 46, 7, 15, 2]];
const triOf = (l: number[]) => TRIGRAMS.findIndex(t => t.lines.every((x, i) => x === l[i]));
export interface Hexagram extends QueInfo { upper: string; lower: string; pattern: number[] }
export function hexagram(upper: number, lower: number): Hexagram {
  return { ...QUE[KING_WEN[upper][lower] - 1], upper: TRIGRAMS[upper].name, lower: TRIGRAMS[lower].name, pattern: [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines] };
}
const fromLines = (l: number[]) => hexagram(triOf(l.slice(3)), triOf(l.slice(0, 3)));
const flip = (l: number[], line: number) => l.map((x, i) => (i === line - 1 ? 1 - x : x));

const RELATIONS: [string, number][] = [['Tỷ hòa: êm, ít xáo trộn', 0.5], ['Thể sinh Dụng: bỏ ra nhiều hơn nhận', -0.5], ['Thể khắc Dụng: chủ động được, nhưng tốn sức', 0.5], ['Dụng khắc Thể: hoàn cảnh thử thách, nhờ đó mà trưởng thành', -1], ['Dụng sinh Thể: được hoàn cảnh nâng đỡ', 1]];
export interface MaiHoa { main: Hexagram; line: number; lineText: string; mutual: Hexagram; changed: Hexagram; the: string; dung: string; relation: string; relationScore: number; formula: string }
/** `yearNo` là số thứ tự chi năm (Tý = 1), `hourNo` là số thứ tự chi giờ. */
export function maiHoa(yearNo: number, month: number, day: number, hourNo: number): MaiHoa {
  const a = yearNo + month + day, b = a + hourNo;
  const up = mod(a - 1, 8), low = mod(b - 1, 8), line = mod(b - 1, 6) + 1, main = hexagram(up, low);
  const l = main.pattern, [the, dung] = line <= 3 ? [up, low] : [low, up], [relation, relationScore] = RELATIONS[elementRelation(TRIGRAMS[the].element, TRIGRAMS[dung].element)];
  return {
    main, line, lineText: main.lines[line - 1], mutual: fromLines([l[1], l[2], l[3], l[2], l[3], l[4]]), changed: fromLines(flip(l, line)),
    the: `${TRIGRAMS[the].name} (${TRIGRAMS[the].element})`, dung: `${TRIGRAMS[dung].name} (${TRIGRAMS[dung].element})`, relation, relationScore,
    formula: `Thượng quái: ${yearNo} + ${month} + ${day} = ${a}, chia 8 dư ${a % 8}. Hạ quái: ${a} + ${hourNo} = ${b}, chia 8 dư ${b % 8}. Hào động: ${b} chia 6 dư ${b % 6}.`,
  };
}

/* ── Bát Tự Hà Lạc ── */
const STEM_NO = [6, 2, 8, 7, 1, 9, 3, 4, 6, 2], BRANCH_NO = [[1, 6], [5, 10], [3, 8], [3, 8], [5, 10], [2, 7], [2, 7], [5, 10], [4, 9], [4, 9], [5, 10], [1, 6]];
const LO_SHU: Record<number, number> = { 1: 5, 2: 7, 3: 3, 4: 4, 6: 0, 7: 1, 8: 6, 9: 2 }; // số Lạc Thư → chỉ số TRIGRAMS
export interface HaLac {
  odd: number; even: number; early: Hexagram; earlyLine: number; late: Hexagram; lateLine: number;
  periods: { hexagram: string; line: number; yang: boolean; fromAge: number; toAge: number; fromYear: number; text: string }[];
}
function reduceSum(sum: number, base: number): number {
  let r = sum > base ? sum - base : sum;
  while (r > base) r -= base;
  if (r === base) return base === 25 ? 5 : 3;
  return r % 10 || Math.floor(r / 10);
}
/** null với quẻ Thuần Càn/Thuần Khôn vì phép tìm Nguyên Đường của hai quẻ này không thống nhất giữa các sách. */
export function haLac(pillars: Pillar[], gender: 'M' | 'F', hour: number, year: number): HaLac | null {
  const nums = pillars.flatMap(p => [STEM_NO[p.stem], ...BRANCH_NO[p.branch]]);
  const odd = nums.filter(n => n % 2).reduce((a, b) => a + b, 0), even = nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0);
  const yangYear = pillars[0].stem % 2 === 0, male = gender === 'M';
  const five = year >= 1984 ? (male ? 2 : 1) : year >= 1924 ? (male === yangYear ? 6 : 7) : male ? 6 : 7;
  const tri = (n: number) => LO_SHU[n] ?? five, sky = tri(reduceSum(odd, 25)), earth = tri(reduceSum(even, 30));
  const early = male === yangYear ? hexagram(sky, earth) : hexagram(earth, sky);
  const want = hour < 6 ? 1 : 0, own = early.pattern.flatMap((x, i) => (x === want ? [i + 1] : [])), other = early.pattern.flatMap((x, i) => (x !== want ? [i + 1] : []));
  if (own.length === 0 || own.length === 6) return null;
  const order = own.length <= 3 ? [...own, ...own, ...other] : [...own, ...other];
  const earlyLine = order[hour % 6];
  // Hậu thiên: đổi hào Nguyên Đường rồi hoán vị nội quái và ngoại quái.
  const turned = flip(early.pattern, earlyLine), late = fromLines([...turned.slice(3), ...turned.slice(0, 3)]), lateLine = ((earlyLine + 2) % 6) + 1;
  const periods: HaLac['periods'] = [];
  let age = 1;
  for (const [h, start] of [[early, earlyLine], [late, lateLine]] as [Hexagram, number][]) for (let i = 0; i < 6; i++) {
    const line = ((start - 1 + i) % 6) + 1, yang = h.pattern[line - 1] === 1, len = yang ? 9 : 6;
    periods.push({ hexagram: h.name, line, yang, fromAge: age, toAge: age + len - 1, fromYear: year + age - 1, text: h.lines[line - 1] });
    age += len;
  }
  return { odd, even, early, earlyLine, late, lateLine, periods };
}

export interface DichFacts { upper: { name: string; image: string; element: Element; trait: string }; upperFormula: string; natal: MaiHoa | null; haLac: HaLac | null }
export interface DichPatch { name: string; line: number; changed: string; relation: string; meaning: string; lineText: string }

export function computeDich(input: BirthInput): SystemResult<DichFacts, DichPatch> {
  const l = solarToLunar(input.pillarDay, 7), y = yearPillar(l.year).branch + 1, known = input.hourBranch !== null, sum = y + l.month + l.day;
  const t = TRIGRAMS[mod(sum - 1, 8)], natal = known ? maiHoa(y, l.month, l.day, input.hourBranch! + 1) : null;
  let hl: HaLac | null = null;
  if (known) {
    const { year, month } = yearMonthPillars(chartUt(input)), day = dayPillar(input.pillarDay);
    hl = haLac([year, month, day, hourPillar(day.stem, input.hourBranch!)], input.gender, input.hourBranch!, l.year);
  }
  return {
    system: 'dich',
    facts: { upper: { name: t.name, image: t.image, element: t.element, trait: t.trait }, upperFormula: `${y} (năm ${BRANCHES[y - 1]}) + ${l.month} (tháng) + ${l.day} (ngày) = ${sum}; chia 8 dư ${sum % 8}`, natal, haLac: hl },
    confidence: known ? 'certain' : 'likely', hourDependent: ['quẻ dưới', 'hào động', 'quẻ biến', 'Hà Lạc'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => {
      const q = maiHoa(y, l.month, l.day, branch + 1);
      return { branch, hourRange: HOUR_RANGES[branch], patch: { name: q.main.name, line: q.line, changed: q.changed.name, relation: q.relation, meaning: q.main.meaning, lineText: q.lineText } };
    }),
    themes: [...new Set([t.theme, ...(natal ? [TRIGRAMS.find(x => x.name === natal.main.lower)!.theme] : [])])], timeline: [],
  };
}
