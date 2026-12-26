/** Bảng can chi, ngũ hành, tàng can, thập thần, nạp âm. Chỉ số can 0=Giáp, chi 0=Tý. */
import type { Element } from './types';

export const mod = (n: number, m: number) => ((n % m) + m) % m;

export const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
export const HOUR_RANGES = ['23:00-01:00', '01:00-03:00', '03:00-05:00', '05:00-07:00', '07:00-09:00', '09:00-11:00',
  '11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-19:00', '19:00-21:00', '21:00-23:00'] as const;

/** Thứ tự tương sinh: phần tử i sinh phần tử i+1, khắc phần tử i+2. */
export const ELEMENTS: Element[] = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
export const stemElement = (s: number): Element => ELEMENTS[s >> 1];
export const BRANCH_ELEMENTS: Element[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

/** Hành đứng cách `e` `n` bước trên vòng tương sinh. 1 = hành e sinh ra, 2 = hành e khắc, 3 = hành khắc e, 4 = hành sinh ra e. */
export const elementStep = (e: Element, n: number): Element => ELEMENTS[mod(ELEMENTS.indexOf(e) + n, 5)];
export const elementRelation = (from: Element, to: Element): number => mod(ELEMENTS.indexOf(to) - ELEMENTS.indexOf(from), 5);

/** Tàng can theo thứ tự chủ khí, trung khí, dư khí; kèm trọng số (tổng mỗi chi = 1). */
const HIDDEN: number[][] = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
const HIDDEN_WEIGHTS: Record<number, number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };
export const hiddenStems = (branch: number) =>
  HIDDEN[branch].map((stem, i) => ({ stem, weight: HIDDEN_WEIGHTS[HIDDEN[branch].length][i] }));

const TEN_GODS = [['Tỷ Kiên', 'Kiếp Tài'], ['Thực Thần', 'Thương Quan'], ['Thiên Tài', 'Chính Tài'], ['Thất Sát', 'Chính Quan'], ['Thiên Ấn', 'Chính Ấn']];
/** Thập thần của can `other` so với nhật chủ `day`. */
export const tenGod = (day: number, other: number): string =>
  TEN_GODS[elementRelation(stemElement(day), stemElement(other))][day % 2 === other % 2 ? 0 : 1];

const NAYIN = ['Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa', 'Giản Hạ Thủy',
  'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ', 'Tích Lịch Hỏa', 'Tùng Bách Mộc',
  'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạc Kim', 'Phú Đăng Hỏa',
  'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa',
  'Thạch Lựu Mộc', 'Đại Hải Thủy'];

export interface Pillar { stem: number; branch: number; name: string; nayin: string }

/** index 0–59 trong vòng lục thập hoa giáp, 0 = Giáp Tý. */
export function pillar(index: number): Pillar {
  const i = mod(index, 60);
  return { stem: i % 10, branch: i % 12, name: `${STEMS[i % 10]} ${BRANCHES[i % 12]}`, nayin: NAYIN[i >> 1] };
}
export function pillarIndex(stem: number, branch: number): number {
  if (mod(stem, 2) !== mod(branch, 2)) throw new Error('Can và chi phải cùng âm dương');
  return mod(6 * stem - 5 * branch, 60);
}
/** Can chi của một năm (năm Bát Tự tính từ Lập Xuân, năm âm lịch tính từ Tết). */
export const yearPillar = (year: number): Pillar => pillar(year - 4);
