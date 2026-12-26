/**
 * Thất Chính Tứ Dư: bảy chính tinh, La Hầu, Kế Đô, Nguyệt Bột đặt vào 28 tú và 12 cung địa chi.
 *
 * Hoàng đạo sidereal Lahiri. Độ rộng 28 tú theo cổ độ Hán (tổng 365,25 độ), Giác bắt đầu ở 0° Thiên Bình sidereal (sao Spica);
 * cách neo này khớp các vị trí tú trong báo cáo mẫu, trừ điểm nằm sát ranh giới (sai số cách neo khoảng ±1°). La Hầu là nút Bắc, Kế Đô là nút Nam như báo cáo mẫu (có phái đảo lại).
 * Tử Khí không an vì các phái dùng công thức khác nhau.
 */
import { BRANCHES, HOUR_RANGES } from '../core/canchi';
import { toUt } from '../core/calendar';
import { CLASSICAL, RULERS, ascendant, ayanamsa, bodyName, chartUt, formatLon, norm, sidereal, signOf, windows, type Body, type TimeWindow } from '../core/ephemeris';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';

const MANSIONS: [string, string, number][] = [
  ['Giác', 'Giác Mộc Giao (cá sấu)', 12], ['Cang', 'Cang Kim Long (rồng)', 9], ['Đê', 'Đê Thổ Lạc (lạc)', 15], ['Phòng', 'Phòng Nhật Thố (thỏ)', 5], ['Tâm', 'Tâm Nguyệt Hồ (cáo)', 5], ['Vĩ', 'Vĩ Hỏa Hổ (hổ)', 18], ['Cơ', 'Cơ Thủy Báo (báo)', 11],
  ['Đẩu', 'Đẩu Mộc Giải (giải trãi)', 26.25], ['Ngưu', 'Ngưu Kim Ngưu (trâu)', 8], ['Nữ', 'Nữ Thổ Bức (dơi)', 12], ['Hư', 'Hư Nhật Thử (chuột)', 10], ['Nguy', 'Nguy Nguyệt Yến (én)', 17], ['Thất', 'Thất Hỏa Trư (lợn)', 16], ['Bích', 'Bích Thủy Du (du)', 9],
  ['Khuê', 'Khuê Mộc Lang (sói)', 16], ['Lâu', 'Lâu Kim Cẩu (chó)', 12], ['Vị', 'Vị Thổ Trĩ (trĩ)', 14], ['Mão', 'Mão Nhật Kê (gà)', 11], ['Tất', 'Tất Nguyệt Ô (quạ)', 16], ['Chủy', 'Chủy Hỏa Hầu (khỉ)', 2], ['Sâm', 'Sâm Thủy Viên (vượn)', 9],
  ['Tỉnh', 'Tỉnh Mộc Hãn (chó rừng)', 33], ['Quỷ', 'Quỷ Kim Dương (dê)', 4], ['Liễu', 'Liễu Thổ Chương (hoẵng)', 15], ['Tinh', 'Tinh Nhật Mã (ngựa)', 7], ['Trương', 'Trương Nguyệt Lộc (hươu)', 18], ['Dực', 'Dực Hỏa Xà (rắn)', 18], ['Chẩn', 'Chẩn Thủy Dẫn (giun)', 17],
];
/** Điểm đầu tú Giác; 180,1° (Spica) khớp các lần đổi tú ghi trong báo cáo mẫu */
const ANCHOR = 180.1;
const GROUPS = ['Thanh Long (Đông, Mộc)', 'Huyền Vũ (Bắc, Thủy)', 'Bạch Hổ (Tây, Kim)', 'Chu Tước (Nam, Hỏa)'];
const TOTAL = MANSIONS.reduce((s, m) => s + m[2], 0);
export function mansionOf(lon: number): { name: string; fullName: string; group: string; degree: number } {
  let left = (norm(lon - ANCHOR) * TOTAL) / 360;
  for (let i = 0; i < 28; i++) { if (left < MANSIONS[i][2]) return { name: MANSIONS[i][0], fullName: MANSIONS[i][1], group: GROUPS[Math.floor(i / 7)], degree: Math.round(left * 10) / 10 }; left -= MANSIONS[i][2]; }
  return { name: 'Chẩn', fullName: MANSIONS[27][1], group: GROUPS[3], degree: MANSIONS[27][2] };
}
/** Cung hoàng đạo sidereal ứng với địa chi: Bạch Dương = Tuất, đi ngược chiều chi. */
export const branchOfSign = (sign: number): number => (10 - sign + 12) % 12;
const PALACES = ['Mệnh', 'Tài Bạch', 'Huynh Đệ', 'Điền Trạch', 'Nam Nữ', 'Nô Bộc', 'Phu Thê', 'Tật Ách', 'Thiên Di', 'Quan Lộc', 'Phúc Đức', 'Tướng Mạo'];
/** Chủ đề theo nhóm tú (bốn phương) của Mặt Trăng */
const GROUP_THEMES: Record<string, ThemeCode> = { 'Thanh Long (Đông, Mộc)': 'tu_chu', 'Huyền Vũ (Bắc, Thủy)': 'noi_tam', 'Bạch Hổ (Tây, Kim)': 'ky_luat', 'Chu Tước (Nam, Hỏa)': 'nuoi_duong' };
const RULER_THEMES: Partial<Record<Body, ThemeCode>> = { sun: 'lanh_dao', moon: 'nuoi_duong', mercury: 'tri_thuc', venus: 'ket_noi', mars: 'tu_chu', jupiter: 'tri_thuc', saturn: 'ky_luat' };

export interface TcStar { name: string; position: string; branch: string; mansion: string; mansionFull: string; group: string; palace: string | null; /** false = tú đổi trong ngày sinh */ certain: boolean }
export interface ThatchinhFacts {
  stars: TcStar[]; groups: Record<string, number>;
  life: { position: string; branch: string; mansion: string; ruler: string } | null;
  palaces: { name: string; branch: string; stars: string[] }[] | null;
  moonWindows: TimeWindow<string>[]; lifeWindows: TimeWindow<string>[];
}

export function computeThatchinh(input: BirthInput): SystemResult<ThatchinhFacts, { life: string | null; ruler: string | null; moonMansion: string }> {
  const ut = chartUt(input), known = input.time !== null, { place } = input;
  const ascAt = (t: number) => (place ? norm(ascendant(t, place.lat, place.lon) - ayanamsa(t)) : null);
  const asc = known ? ascAt(ut) : null, ascSign = asc === null ? null : signOf(asc);
  const list: [string, (t: number) => number][] = [
    ...CLASSICAL.map(b => [bodyName(b), (t: number) => sidereal(b, t)] as [string, (t: number) => number]),
    ['La Hầu', t => sidereal('node', t)], ['Kế Đô', t => norm(sidereal('node', t) + 180)], ['Nguyệt Bột', t => sidereal('lilith', t)],
  ];
  const stars: TcStar[] = list.map(([name, at]) => {
    const lon = at(ut), m = mansionOf(lon), sign = signOf(lon);
    return {
      name, position: formatLon(lon), branch: BRANCHES[branchOfSign(sign)], mansion: m.name, mansionFull: m.fullName, group: m.group,
      palace: ascSign === null ? null : PALACES[(sign - ascSign + 12) % 12], certain: known || windows(input, t => mansionOf(at(t)).name).length === 1,
    };
  });
  const seven = stars.slice(0, 7).filter(s => s.certain);
  const moonWindows = known ? [] : windows(input, t => mansionOf(sidereal('moon', t)).name);
  const moonGroups = known ? [mansionOf(sidereal('moon', ut)).group] : windows(input, t => mansionOf(sidereal('moon', t)).group).map(w => w.value);
  const rulerOf = (lon: number) => RULERS[signOf(lon)];
  return {
    system: 'thatchinh',
    facts: {
      stars, groups: Object.fromEntries(GROUPS.map(g => [g, seven.filter(s => s.group === g).length])),
      life: asc === null ? null : { position: formatLon(asc), branch: BRANCHES[branchOfSign(ascSign!)], mansion: mansionOf(asc).fullName, ruler: bodyName(rulerOf(asc)) },
      palaces: ascSign === null ? null : PALACES.map((name, i) => ({ name, branch: BRANCHES[branchOfSign((ascSign + i) % 12)], stars: stars.filter(s => s.palace === name).map(s => s.name) })),
      moonWindows, lifeWindows: known || !place ? [] : windows(input, t => BRANCHES[branchOfSign(signOf(ascAt(t)!))] as string),
    },
    confidence: known ? 'certain' : 'likely', hourDependent: ['Mệnh cung', '12 cung', 'Mệnh chủ', 'tú của Mặt Trăng'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => {
      const t = toUt(input, branch * 2, 0, input.tz), a = ascAt(t);
      return { branch, hourRange: HOUR_RANGES[branch], patch: { life: a === null ? null : BRANCHES[branchOfSign(signOf(a))], ruler: a === null ? null : bodyName(rulerOf(a)), moonMansion: mansionOf(sidereal('moon', t)).name } };
    }),
    // Có giờ thì lấy theo Mệnh chủ; thiếu giờ thì chưa đủ căn cứ để gán chủ đề.
    themes: [...new Set([...(asc === null ? [] : [RULER_THEMES[rulerOf(asc)]!]), ...(moonGroups.length === 1 ? [GROUP_THEMES[moonGroups[0]]] : [])])], timeline: [],
  };
}
