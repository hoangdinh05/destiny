/**
 * Lịch Maya: hai cách đếm Tzolkin 260 ngày.
 *
 * - Truyền thống: hằng số GMT 584283 (13.0.0.0.0 = 21/12/2012 = 4 Ahau = Kin 160).
 * - Dreamspell (Argüelles, phổ biến ở Việt Nam): không đếm ngày 29/2, neo 26/07/2013 = Kin 164.
 * Mốc "26/07/1992 = Kin 1" trong SPEC không khớp cả hai cách nên không dùng.
 */
import { mod } from '../core/canchi';
import { jdn, type Ymd } from '../core/calendar';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';

const DAY_NAMES = ['Imix', 'Ik', 'Akbal', 'Kan', 'Chicchan', 'Cimi', 'Manik', 'Lamat', 'Muluc', 'Oc', 'Chuen', 'Eb', 'Ben', 'Ix', 'Men', 'Cib', 'Caban', 'Etznab', 'Cauac', 'Ahau'];
const SEALS = ['Rồng Đỏ', 'Gió Trắng', 'Đêm Xanh', 'Hạt Giống Vàng', 'Rắn Đỏ', 'Người Nối Thế Giới Trắng', 'Bàn Tay Xanh', 'Ngôi Sao Vàng', 'Mặt Trăng Đỏ', 'Chó Trắng',
  'Khỉ Xanh', 'Người Vàng', 'Người Đi Trên Trời Đỏ', 'Pháp Sư Trắng', 'Đại Bàng Xanh', 'Chiến Binh Vàng', 'Đất Đỏ', 'Gương Trắng', 'Bão Xanh', 'Mặt Trời Vàng'];
const TONES = ['Từ Tính', 'Mặt Trăng', 'Điện', 'Tự Tồn', 'Bội Âm', 'Nhịp Điệu', 'Cộng Hưởng', 'Ngân Hà', 'Mặt Trời', 'Hành Tinh', 'Quang Phổ', 'Pha Lê', 'Vũ Trụ'];
const SEAL_THEMES: ThemeCode[] = ['nuoi_duong', 'noi_tam', 'noi_tam', 'sang_tao', 'tu_chu', 'ket_noi', 'tri_thuc', 'sang_tao', 'noi_tam', 'ket_noi',
  'sang_tao', 'tu_chu', 'thay_doi', 'noi_tam', 'tri_thuc', 'tri_thuc', 'noi_tam', 'tri_thuc', 'thay_doi', 'lanh_dao'];

export interface Kin { kin: number; tone: number; /** 1–20 */ sign: number; name: string }
export interface MayaFacts {
  traditional: Kin;
  dreamspell: Kin & { /** sinh 29/2: Dreamspell không đếm ngày này, lấy theo 28/2 */ leapDay: boolean; oracle: { guide: string; analog: string; antipode: string; occult: string } };
}
const wrap = (n: number, m: number) => mod(n - 1, m) + 1;

export const traditionalKin = (d: Ymd): number => wrap(jdn(d) - 584283 + 160, 260);
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dayOfYear365 = ({ year, month, day }: Ymd): number =>
  jdn({ year, month, day }) - jdn({ year, month: 1, day: 1 }) - (isLeap(year) && (month > 2 || (month === 2 && day === 29)) ? 1 : 0);
export function dreamspellKin(d: Ymd): number {
  const anchor = { year: 2013, month: 7, day: 26 };
  return wrap(164 + (d.year - anchor.year) * 365 + dayOfYear365(d) - dayOfYear365(anchor), 260);
}

export function computeMaya(input: BirthInput): SystemResult<MayaFacts> {
  const t = traditionalKin(input), k = dreamspellKin(input);
  const tone = wrap(t, 13), sign = wrap(t, 20), dTone = wrap(k, 13), seal = wrap(k, 20);
  const sealName = (n: number) => SEALS[wrap(n, 20) - 1];
  return {
    system: 'maya',
    facts: {
      traditional: { kin: t, tone, sign, name: `${tone} ${DAY_NAMES[sign - 1]}` },
      dreamspell: {
        kin: k, tone: dTone, sign: seal, name: `${SEALS[seal - 1]} ${TONES[dTone - 1]}`, leapDay: input.month === 2 && input.day === 29,
        oracle: { guide: sealName(seal + [0, 12, 4, 16, 8][(dTone - 1) % 5]), analog: sealName(19 - seal), antipode: sealName(seal + 10), occult: sealName(21 - seal) },
      },
    },
    confidence: 'certain', hourDependent: [], scenarios: [], themes: [SEAL_THEMES[sign - 1]], timeline: [],
  };
}
