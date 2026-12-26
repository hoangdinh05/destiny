/**
 * Tử Vi Đẩu Số, hai trường phái chọn bằng cấu hình:
 *
 * - `viet`: lối an sao phổ biến ở Việt Nam (dòng Vân Đằng Thái Thứ Lang), theo bảng trong phần mềm mã mở doanguyen/lasotuvi:
 *   Hỏa Linh đi thuận nghịch theo âm dương nam nữ, có Tuần Triệt chiếm hai cung, Mệnh chủ theo năm sinh.
 * - `nghe`: lối Nghê Hải Hạ, khớp engine cũ của repo (iztro): Hỏa Linh đều đi thuận, Mệnh chủ theo cung Mệnh, chỉ dùng Tứ Hóa năm sinh.
 *
 * Sao phụ ít ảnh hưởng nằm riêng ở `others`: chỉ để tra và làm rõ lời luận, không cộng vào điểm. Cách an đối chiếu hai nguồn mã mở
 * (doanguyen/lasotuvi và SylarLong/iztro); chỗ hai nguồn khác nhau thì theo nguồn của phái đang chọn, xem `DISPUTED`.
 *
 * Cả hai dùng âm lịch Việt Nam. Tháng nhuận: nửa đầu tính tháng trước, từ ngày 16 tính sang tháng sau.
 */
import { BRANCHES, HOUR_RANGES, STEMS, mod, pillar, pillarIndex, yearPillar } from '../core/canchi';
import { solarToLunar, type LunarDate } from '../core/calendar';
import { YEARS_AHEAD } from '../core/types';
import type { BirthInput, SystemResult, ThemeCode, TimelineEntry, TuviSchool } from '../core/types';

export type Hoa = 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ';
const HOA: Hoa[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
export const PALACES = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'] as const;
export type PalaceName = (typeof PALACES)[number];

const SI_HUA: Record<TuviSchool, string[][]> = {
  viet: [
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'], ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
    ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'], ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Thái Âm'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'], ['Thiên Lương', 'Tử Vi', 'Thiên Phủ', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
  ],
  nghe: [],
};
SI_HUA.nghe = SI_HUA.viet.map((r, i) => (i === 6 ? ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'] : i === 8 ? ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'] : r));
export const yearHoa = (stem: number, school: TuviSchool): Record<string, Hoa> => Object.fromEntries(SI_HUA[school][stem].map((s, i) => [s, HOA[i]]));

/* Độ sáng theo chi Tý → Hợi. M miếu, V vượng, Đ đắc, L lợi, B bình, N nhàn (bất đắc), H hãm. */
const table = (rows: Record<string, string>): Record<string, string[]> => Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.split(' ')]));
const BRIGHT: Record<TuviSchool, Record<string, string[]>> = {
  viet: table({
    'Tử Vi': 'B Đ M B V M M Đ M B V B', 'Liêm Trinh': 'V Đ V H M H V Đ V H M H', 'Thiên Đồng': 'V H M Đ H Đ H H M H H Đ', 'Vũ Khúc': 'V M V Đ M H V M V Đ M H',
    'Thái Dương': 'H Đ V V V M M Đ H H H H', 'Thiên Cơ': 'Đ Đ H M M V Đ Đ V M M H', 'Thiên Phủ': 'M B M B V Đ M Đ M B V Đ', 'Thái Âm': 'V Đ H H H H H Đ V M M M',
    'Tham Lang': 'H M Đ H V H H M Đ H V H', 'Cự Môn': 'V H V M H H V H Đ M H Đ', 'Thiên Tướng': 'V Đ M H V Đ V Đ M H V Đ', 'Thiên Lương': 'V Đ V V M H M Đ V H M H',
    'Thất Sát': 'M Đ M H H V M Đ M H H V', 'Phá Quân': 'M V H H Đ H M V H H Đ H', 'Kình Dương': 'H Đ H H Đ H H Đ H H Đ H', 'Đà La': 'H Đ H H Đ H H Đ H H Đ H',
    'Hỏa Tinh': 'H H Đ Đ Đ Đ Đ H H H H H', 'Linh Tinh': 'H H Đ Đ Đ Đ Đ H H H H H', 'Địa Không': 'H H Đ H H Đ H H Đ H H Đ', 'Địa Kiếp': 'H H Đ H H Đ H H Đ H H Đ',
    'Văn Xương': 'H Đ H Đ H Đ H Đ H H Đ Đ', 'Văn Khúc': 'H Đ H Đ H Đ H Đ H H Đ Đ',
  }),
  nghe: table({
    'Tử Vi': 'B M V V Đ V M M V V Đ V', 'Thiên Cơ': 'M H Đ V L B M H Đ V L B', 'Thái Dương': 'H N V M V V V Đ Đ B N H', 'Vũ Khúc': 'V M Đ L M B V M Đ L M B',
    'Thiên Đồng': 'V N L B B M H N V B B M', 'Liêm Trinh': 'B L M B L H B L M B L H', 'Thiên Phủ': 'M M M Đ M Đ V M Đ V M Đ', 'Thái Âm': 'M M V H H H N N L V V M',
    'Tham Lang': 'V M B L M H V M B L M H', 'Cự Môn': 'V N M M H V V N M M H V', 'Thiên Tướng': 'M M M H Đ Đ M Đ M H Đ Đ', 'Thiên Lương': 'M V M M M Đ M V H Đ M H',
    'Thất Sát': 'V M M V M B V M M V M B', 'Phá Quân': 'M V Đ H V B M V Đ H V B', 'Văn Xương': 'Đ M H L Đ M H L Đ M H L', 'Văn Khúc': 'Đ M B V Đ M H V Đ M H V',
    'Hỏa Tinh': 'H Đ M L H Đ M L H Đ M L', 'Linh Tinh': 'H Đ M L H Đ M L H Đ M L', 'Kình Dương': 'H M - H M - H M - H M -', 'Đà La': '- M H - M H - M H - M H',
  }),
};
export const BRIGHT_NAMES: Record<string, string> = { M: 'miếu', V: 'vượng', Đ: 'đắc', L: 'lợi', B: 'bình', N: 'nhàn', H: 'hãm' };

export interface TuviStar { name: string; bright: string | null; hoa: Hoa | null }
export interface TuviPalace {
  name: PalaceName; branch: number; branchName: string; stemName: string; isBody: boolean;
  major: TuviStar[]; minor: TuviStar[];
  /** Các sao nhỏ còn lại, không tính vào điểm */
  others: string[];
  /** Cung không có chính tinh thì xem chính tinh cung đối diện */
  borrowed: string[] | null;
  lifeStage: string; decadeAge: [number, number]; decadeYears: [number, number];
}
export interface Pattern { name: string; tone: 'tốt' | 'thử thách'; reason: string; meaning: string }
export interface TuviChart {
  life: number; body: number; bodyIn: PalaceName; cuc: number; cucName: string; forward: boolean;
  lifeRuler: string; bodyRuler: string; palaces: TuviPalace[]; patterns: Pattern[]; currentDecade: number;
}

const STAGES = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
const CUC: Record<string, [number, string, number]> = { Thủy: [2, 'Thủy nhị cục', 8], Mộc: [3, 'Mộc tam cục', 11], Kim: [4, 'Kim tứ cục', 5], Thổ: [5, 'Thổ ngũ cục', 8], Hỏa: [6, 'Hỏa lục cục', 2] };
const RULER_BY_BRANCH = ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'];
const BODY_RULER = ['Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ', 'Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'];
export const SHA = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];
export const LUCKY = ['Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn'];

/** Tháng và ngày dùng để an sao sau khi xử lý tháng nhuận. */
export const effectiveMonth = (l: LunarDate): number => (l.leap && l.day > 15 ? (l.month % 12) + 1 : l.month);

function zivi(cuc: number, day: number): number {
  const q = Math.ceil(day / cuc), r = q * cuc - day;
  return mod(2 + q - 1 + (r % 2 ? -r : r), 12);
}
/** Các sao chỉ phụ thuộc năm (và tháng), đúng với mọi giờ sinh. */
export function fixedStars(l: LunarDate, school: TuviSchool): Record<string, number> {
  const { stem: s, branch: y } = yearPillar(l.year), m = effectiveMonth(l) - 1;
  const loc = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][s];
  const khoi = (school === 'viet' ? [1, 0, 11, 9, 7, 0, 7, 6, 5, 3] : [1, 0, 11, 11, 1, 0, 1, 2, 3, 3])[s];
  const viet = (school === 'viet' ? [7, 8, 9, 11, 1, 8, 1, 2, 3, 5] : [7, 8, 9, 9, 7, 8, 7, 6, 5, 5])[s];
  const ma = [2, 11, 8, 5][y % 4], loan = mod(3 - y, 12), co = [2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11, 2][y];
  const out: Record<string, number> = {
    'Lộc Tồn': loc, 'Kình Dương': mod(loc + 1, 12), 'Đà La': mod(loc - 1, 12), 'Thiên Khôi': khoi, 'Thiên Việt': viet, 'Thiên Mã': ma,
    'Hồng Loan': loan, 'Thiên Hỷ': mod(loan + 6, 12), 'Đào Hoa': mod(ma + 7, 12), 'Cô Thần': co, 'Quả Tú': mod(co - 4, 12), 'Thiên Khốc': mod(6 - y, 12), 'Thiên Hư': mod(6 + y, 12),
    'Long Trì': mod(4 + y, 12), 'Phượng Các': mod(10 - y, 12), 'Hoa Cái': [4, 1, 10, 7][y % 4], 'Tả Phù': mod(4 + m, 12), 'Hữu Bật': mod(10 - m, 12), 'Thiên Hình': mod(9 + m, 12), 'Thiên Riêu': mod(1 + m, 12),
  };
  return out;
}
const THAI_TUE = ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức (sao)', 'Điếu Khách', 'Trực Phù'];
const BAC_SI = ['Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'];
/** Sao mà hai nguồn đối chiếu an khác nhau. Thiên Trù chỉ khác ở tuổi Quý. */
export const DISPUTED = ['Phá Toái', 'Thiên Giải', 'Thiên Quý', 'Thiên Trù'];
export const isDisputed = (name: string, lunarYear: number): boolean => DISPUTED.includes(name) && (name !== 'Thiên Trù' || yearPillar(lunarYear).stem === 9);

/** Sao nhỏ an theo năm, tháng, ngày và giới tính: biết chắc dù thiếu giờ sinh. */
export function smallStars(l: LunarDate, gender: BirthInput['gender'], school: TuviSchool): Record<string, number> {
  const { stem: s, branch: y } = yearPillar(l.year), m = effectiveMonth(l) - 1, d = l.day - 1, viet = school === 'viet';
  const f = fixedStars(l, school), loc = f['Lộc Tồn'], dir = (s % 2 === 0) === (gender === 'M') ? 1 : -1;
  const raw: Record<string, number> = {
    ...Object.fromEntries(THAI_TUE.map((n, i) => [n, y + i])), ...Object.fromEntries(BAC_SI.map((n, i) => [n, loc + dir * i])),
    'Thiên Không': y + 1, 'Nguyệt Đức': y + 5, 'Thiên Đức': y + 9, 'Giải Thần': f['Phượng Các'], 'Thiên Y': f['Thiên Riêu'], 'Kiếp Sát': f['Thiên Mã'] + 3,
    'Thiên Quan': [7, 4, 5, 2, 3, 9, 11, 9, 10, 6][s], 'Thiên Phúc': [9, 8, 0, 11, 3, 2, 6, 5, 6, 5][s],
    'Thiên Trù': [5, 6, 0, 5, 6, 8, 2, 6, 9, viet ? 10 : 11][s], 'Phá Toái': (viet ? [9, 1, 5] : [5, 1, 9])[y % 3],
    'Tam Thai': f['Tả Phù'] + d, 'Bát Tọa': f['Hữu Bật'] - d, 'Thiên Giải': viet ? 8 + 2 * m : 8 + 2 * Math.floor(m / 2),
    'Thiên La': 4, 'Địa Võng': 10,
    // Năm sao này chỉ có trong nguồn Việt Nam
    ...(viet ? { 'Lưu Hà': [9, 10, 7, 4, 5, 6, 8, 3, 11, 2][s], 'Văn Tinh': loc + 3, 'Đường Phù': loc + 5, 'Quốc Ấn': loc + 8, 'Địa Giải': 7 + m } : {}),
  };
  return Object.fromEntries(Object.entries(raw).map(([n, b]) => [n, mod(b, 12)]));
}
export const voids = (lunarYear: number): { tuan: [number, number]; triet: [number, number] } => {
  const { stem, branch } = yearPillar(lunarYear), e = mod(branch - stem - 2, 12), t = [8, 6, 4, 2, 0][stem % 5];
  return { tuan: [e, mod(e + 1, 12)], triet: [t, t + 1] };
};

export function tuviChart(input: Pick<BirthInput, 'gender' | 'asOf' | 'tuviSchool'>, l: LunarDate, hour: number): TuviChart {
  const school = input.tuviSchool, { stem: s, branch: y } = yearPillar(l.year), month = effectiveMonth(l);
  const life = mod(2 + month - 1 - hour, 12), body = mod(2 + month - 1 + hour, 12);
  const stemAt = (b: number) => mod((s % 5) * 2 + 2 + mod(b - 2, 12), 10);
  const element = pillar(pillarIndex(stemAt(life), life)).nayin.split(' ').pop()!;
  const [cuc, cucName, cucStart] = CUC[element], forward = (s % 2 === 0) === (input.gender === 'M');
  const bright = (n: string, b: number) => BRIGHT[school][n]?.[b] ?? null, hoa = yearHoa(s, school);

  const z = zivi(cuc, l.day), f = mod(4 - z, 12);
  const major: Record<string, number> = {
    'Tử Vi': z, 'Thiên Cơ': z - 1, 'Thái Dương': z - 3, 'Vũ Khúc': z - 4, 'Thiên Đồng': z - 5, 'Liêm Trinh': z - 8,
    'Thiên Phủ': f, 'Thái Âm': f + 1, 'Tham Lang': f + 2, 'Cự Môn': f + 3, 'Thiên Tướng': f + 4, 'Thiên Lương': f + 5, 'Thất Sát': f + 6, 'Phá Quân': f + 10,
  };
  const group = y % 4; // 0: Thân Tý Thìn, 1: Tỵ Dậu Sửu, 2: Dần Ngọ Tuất, 3: Hợi Mão Mùi
  const fire = (school === 'viet' ? [2, 10, 1, 9] : [2, 3, 1, 9])[group], bell = (school === 'viet' ? [10, 3, 3, 10] : [10, 10, 3, 10])[group];
  const minor: Record<string, number> = {
    ...fixedStars(l, school), 'Văn Xương': 10 - hour, 'Văn Khúc': 4 + hour, 'Địa Kiếp': 11 + hour, 'Địa Không': 11 - hour,
    'Hỏa Tinh': fire + (school === 'nghe' || forward ? hour : -hour), 'Linh Tinh': bell + (school === 'nghe' || !forward ? hour : -hour),
  };
  const small: Record<string, number> = {
    ...smallStars(l, input.gender, school), 'Thai Phụ': 6 + hour, 'Phong Cáo': 2 + hour, 'Ân Quang': 8 - hour + l.day, 'Thiên Quý': school === 'viet' ? 6 + hour - l.day : 2 + hour + l.day,
    'Thiên Tài': life + y, 'Thiên Thọ': body + y, 'Thiên Thương': life + PALACES.indexOf('Nô Bộc'), 'Thiên Sứ': life + PALACES.indexOf('Tật Ách'), 'Đẩu Quân': y - (month - 1) + hour,
  };
  const { tuan, triet } = voids(l.year);
  const star = (name: string, b: number): TuviStar => ({ name, bright: bright(name, b), hoa: hoa[name] ?? null });
  const at = (set: Record<string, number>, b: number) => Object.keys(set).filter(n => mod(set[n], 12) === b).map(n => star(n, b));

  const palaces = PALACES.map((name, i): TuviPalace => {
    const b = mod(life + i, 12), step = forward ? i : mod(-i, 12), from = cuc + step * 10;
    const extra: TuviStar[] = [...(tuan.includes(b) ? ['Tuần'] : []), ...(triet.includes(b) ? ['Triệt'] : [])].map(n => ({ name: n, bright: null, hoa: null }));
    const majors = at(major, b);
    return {
      name, branch: b, branchName: BRANCHES[b], stemName: STEMS[stemAt(b)], isBody: b === body, major: majors, minor: [...at(minor, b), ...extra], others: at(small, b).map(x => x.name),
      borrowed: majors.length ? null : at(major, mod(b + 6, 12)).map(x => x.name),
      lifeStage: STAGES[mod(forward ? b - cucStart : cucStart - b, 12)], decadeAge: [from, from + 9], decadeYears: [l.year + from - 1, l.year + from + 8],
    };
  });
  const age = input.asOf.year - l.year + 1;
  return {
    life, body, bodyIn: palaces.find(p => p.isBody)!.name, cuc, cucName, forward, lifeRuler: RULER_BY_BRANCH[school === 'viet' ? y : life], bodyRuler: BODY_RULER[y],
    palaces, patterns: findPatterns(palaces), currentDecade: palaces.findIndex(p => age >= p.decadeAge[0] && age <= p.decadeAge[1]),
  };
}

/* ── Cách cục: rút từ bộ nhận diện của repo cũ, giữ những cách có điều kiện rõ ràng ── */
function findPatterns(palaces: TuviPalace[]): Pattern[] {
  const out: Pattern[] = [], life = palaces[0], b = life.branch;
  const byBranch = (x: number) => palaces.find(p => p.branch === mod(x, 12))!;
  const names = (p: TuviPalace) => [...p.major, ...p.minor].map(s => s.name);
  const trio = [life, byBranch(b + 4), byBranch(b + 8), byBranch(b + 6)], trioNames = trio.flatMap(names);
  const inLife = (...n: string[]) => n.every(x => names(life).includes(x)), inTrio = (...n: string[]) => n.every(x => trioNames.includes(x));
  const flank = (x: string, y: string) => { const p = names(byBranch(b - 1)), q = names(byBranch(b + 1)); return (p.includes(x) && q.includes(y)) || (p.includes(y) && q.includes(x)); };
  const shaIn = trio.flatMap(names).filter(n => SHA.includes(n)).length;
  const find = (n: string) => [...life.major, ...life.minor].find(s => s.name === n), bright = (n: string) => ['M', 'V', 'Đ'].includes(find(n)?.bright ?? '');
  const hoaIn = trio.flatMap(p => [...p.major, ...p.minor]).filter(s => s.hoa).map(s => s.hoa!);
  const add = (tone: Pattern['tone'], name: string, reason: string, meaning: string) => out.push({ name, tone, reason, meaning });

  if (inLife('Tử Vi') && inTrio('Tả Phù', 'Hữu Bật')) add('tốt', 'Quân thần khánh hội', 'Tử Vi thủ Mệnh, có Tả Phù Hữu Bật hội chiếu', 'có uy tín và có người phò tá, hợp vai trò dẫn dắt');
  if (inTrio('Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng')) add('tốt', 'Tử Phủ Vũ Tướng', 'bốn sao cùng hội ở tam phương tứ chính', 'nền tảng ổn định, hợp quản lý, tài chính, tổ chức');
  else if (inTrio('Thiên Phủ', 'Thiên Tướng') && !inLife('Thiên Phủ') && !inLife('Thiên Tướng')) add('tốt', 'Phủ Tướng triều viên', 'Thiên Phủ, Thiên Tướng cùng chiếu Mệnh', 'được che chở, có chỗ dựa về vật chất');
  if (inTrio('Thái Dương', 'Thiên Lương', 'Văn Xương', 'Lộc Tồn')) add('tốt', 'Dương Lương Xương Lộc', 'bốn sao hội chiếu Mệnh', 'thuận học hành, thi cử, danh vị');
  if (inTrio('Thất Sát', 'Phá Quân', 'Tham Lang')) add(shaIn >= 3 ? 'thử thách' : 'tốt', 'Sát Phá Tham', 'ba sao hội ở tam phương', 'đời nhiều chuyển động, thành công nhờ dám đổi; cần kỷ luật để không đốt sức');
  if (inTrio('Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương')) add('tốt', 'Cơ Nguyệt Đồng Lương', 'bốn sao cùng hội', 'hợp công việc chuyên môn, giảng dạy, tư vấn, hành chính');
  if (inLife('Tham Lang') && (inTrio('Hỏa Tinh') || inTrio('Linh Tinh'))) add('tốt', inTrio('Hỏa Tinh') ? 'Hỏa Tham' : 'Linh Tham', 'Tham Lang ở Mệnh gặp Hỏa/Linh', 'có cơ hội bật nhanh; đến nhanh thì cũng cần giữ');
  if (inLife('Vũ Khúc', 'Tham Lang')) add('tốt', 'Vũ Tham đồng hành', 'Vũ Khúc, Tham Lang cùng ở Mệnh', 'giỏi kiếm tiền, thường thành muộn sau 30');
  if (inLife('Thiên Đồng', 'Thiên Lương')) add('tốt', 'Đồng Lương', 'Thiên Đồng, Thiên Lương cùng ở Mệnh', 'hiền hậu, hợp chăm sóc và tư vấn');
  if (inLife('Thái Dương', 'Thái Âm')) add('tốt', 'Nhật Nguyệt đồng cung', 'Thái Dương, Thái Âm cùng ở Mệnh', 'có cả hai mặt chủ động và nhạy cảm, dễ phân vân');
  if (flank('Thái Dương', 'Thái Âm')) add('tốt', 'Nhật Nguyệt giáp Mệnh', 'Mặt Trời và Mặt Trăng kẹp hai bên Mệnh', 'được nâng đỡ từ hai phía');
  if (inLife('Cự Môn', 'Thái Dương')) add('tốt', 'Cự Nhật đồng cung', 'Cự Môn, Thái Dương cùng ở Mệnh', 'có tiếng nói, hợp nghề dùng lời');
  if (inLife('Cự Môn') && (b === 0 || b === 6) && hoaIn.some(h => h !== 'Kỵ')) add('tốt', 'Thạch trung ẩn ngọc', 'Cự Môn ở Tý/Ngọ có Lộc, Quyền hoặc Khoa hội', 'tài năng giấu kín, càng rèn càng lộ');
  if (inLife('Thái Âm') && b === 11) add('tốt', 'Nguyệt lãng thiên môn', 'Thái Âm ở Hợi', 'trí tuệ dịu, cảm nhận tốt, hợp học thuật và nghệ thuật');
  if (inLife('Thái Dương') && b === 3) add('tốt', 'Nhật chiếu lôi môn', 'Thái Dương ở Mão', 'sáng sủa, nhiệt, dễ có danh');
  if (flank('Tả Phù', 'Hữu Bật')) add('tốt', 'Tả Hữu giáp Mệnh', 'Tả Phù, Hữu Bật kẹp Mệnh', 'được bạn bè nâng đỡ');
  if (flank('Văn Xương', 'Văn Khúc')) add('tốt', 'Xương Khúc giáp Mệnh', 'Văn Xương, Văn Khúc kẹp Mệnh', 'môi trường thuận cho học hành');
  if (flank('Thiên Khôi', 'Thiên Việt')) add('tốt', 'Khôi Việt giáp Mệnh', 'hai sao quý nhân kẹp Mệnh', 'hay gặp người giúp đúng lúc');
  if (inTrio('Lộc Tồn') && hoaIn.includes('Lộc')) add('tốt', 'Song Lộc triều viên', 'Lộc Tồn và Hóa Lộc cùng hội', 'nguồn tiền có gốc, biết giữ');
  if (['Lộc', 'Quyền', 'Khoa'].every(h => hoaIn.includes(h as Hoa))) add('tốt', 'Tam Kỳ gia hội', 'Hóa Lộc, Hóa Quyền, Hóa Khoa cùng hội Mệnh', 'cơ hội, năng lực và danh tiếng hỗ trợ nhau');
  if (inTrio('Tả Phù', 'Hữu Bật')) add('tốt', 'Tả Hữu hội Mệnh', 'hai sao trợ giúp cùng hội', 'nên làm cùng đội');
  if (inTrio('Văn Xương', 'Văn Khúc')) add('tốt', 'Xương Khúc hội Mệnh', 'hai sao văn cùng hội', 'có khiếu học, viết, trình bày');
  if (inTrio('Thiên Khôi', 'Thiên Việt')) add('tốt', 'Khôi Việt hội Mệnh', 'hai sao quý nhân cùng hội', 'nên chủ động hỏi thầy, hỏi người đi trước');
  if (flank('Kình Dương', 'Đà La') && [...life.major, ...life.minor].some(s => s.hoa === 'Kỵ')) add('thử thách', 'Kình Đà giáp Kỵ', 'Mệnh có Hóa Kỵ, hai bên là Kình Dương và Đà La', 'dễ thấy bị ép từ hai phía; nên đi chậm, chọn việc chắc');
  if (flank('Hỏa Tinh', 'Linh Tinh')) add('thử thách', 'Hỏa Linh giáp Mệnh', 'Hỏa Tinh, Linh Tinh kẹp Mệnh', 'dễ nóng ruột; cần khoảng nghỉ');
  if (flank('Địa Không', 'Địa Kiếp')) add('thử thách', 'Không Kiếp giáp Mệnh', 'Địa Không, Địa Kiếp kẹp Mệnh', 'tiền bạc nên có quỹ dự phòng');
  if (inLife('Kình Dương') && b === 6) add('thử thách', 'Mã đầu đới kiếm', 'Kình Dương ở Ngọ', 'dám làm, nhưng phải giữ an toàn khi đi lại');
  if (inTrio('Linh Tinh', 'Văn Xương', 'Đà La', 'Vũ Khúc')) add('thử thách', 'Linh Xương Đà Vũ', 'bốn sao cùng hội', 'tránh liều trong tiền bạc và giấy tờ');
  if (!life.major.length) add('thử thách', 'Mệnh vô chính diệu', `Mệnh không có chính tinh, mượn ${life.borrowed!.join(', ')}`, 'thích nghi tốt nhưng dễ bị môi trường cuốn; chọn môi trường là chọn nửa cuộc đời');
  if (life.major.some(s => s.bright === 'H') && !life.major.some(s => bright(s.name))) add('thử thách', 'Chính tinh Mệnh hãm', life.major.map(s => s.name).join(', '), 'thế mạnh cần thời gian và rèn luyện mới lộ');
  return out;
}

const STAR_THEME: Record<string, ThemeCode> = {
  'Tử Vi': 'lanh_dao', 'Thiên Cơ': 'tri_thuc', 'Thái Dương': 'lanh_dao', 'Vũ Khúc': 'tai_loc', 'Thiên Đồng': 'nuoi_duong', 'Liêm Trinh': 'ky_luat', 'Thiên Phủ': 'tai_loc', 'Thái Âm': 'noi_tam',
  'Tham Lang': 'sang_tao', 'Cự Môn': 'tri_thuc', 'Thiên Tướng': 'ket_noi', 'Thiên Lương': 'nuoi_duong', 'Thất Sát': 'tu_chu', 'Phá Quân': 'thay_doi',
};

/** Điểm một cung −2..+2 so với trung bình lá số: độ sáng chính tinh, cát tinh, sát tinh, tứ hóa; tính cả tam phương với nửa trọng số. */
export function palaceScore(chart: TuviChart, branch: number): number {
  const one = (p: TuviPalace) => {
    let s = 0;
    for (const x of p.major) s += ({ M: 0.7, V: 0.6, Đ: 0.4, L: 0.2, B: 0, N: -0.2, H: -0.6 } as Record<string, number>)[x.bright ?? 'B'];
    for (const x of p.minor) { if (LUCKY.includes(x.name)) s += 0.4; if (SHA.includes(x.name)) s -= x.bright === 'Đ' ? 0.1 : 0.4; }
    for (const x of [...p.major, ...p.minor]) if (x.hoa) s += { Lộc: 0.7, Quyền: 0.5, Khoa: 0.5, Kỵ: -0.7 }[x.hoa];
    return s;
  };
  const at = (b: number) => one(chart.palaces.find(p => p.branch === mod(b, 12))!);
  const mean = chart.palaces.reduce((t, p) => t + one(p), 0) / 12; // trừ mức trung bình để cung khá thì dương, cung yếu thì âm
  return Math.max(-2, Math.min(2, at(branch) + 0.3 * (at(branch + 4) + at(branch + 8) + at(branch + 6)) - 1.9 * mean));
}

export interface YearFlow { year: number; name: string; age: number; hoa: Record<string, Hoa>; /** cung (theo chi) tiểu hạn đi qua */ smallLimit: number; /** cung lưu Thái Tuế */ taiSui: number }
export function yearFlow(input: Pick<BirthInput, 'gender' | 'tuviSchool'>, l: LunarDate, year: number): YearFlow {
  const p = yearPillar(year), y = yearPillar(l.year).branch, age = year - l.year + 1, start = [10, 7, 4, 1][y % 4];
  return { year, name: p.name, age, hoa: yearHoa(p.stem, input.tuviSchool), smallLimit: mod(start + (input.gender === 'M' ? 1 : -1) * (age - 1), 12), taiSui: p.branch };
}
export interface TuviFacts {
  school: TuviSchool; lunar: LunarDate; yearName: string; yearHoa: Record<string, Hoa>;
  fixedStars: Record<string, number>; tuan: [number, number]; triet: [number, number]; forward: boolean;
  /** null khi không biết giờ */
  chart: TuviChart | null; years: YearFlow[];
}
export type TuviPatch = TuviChart;

function scoreYear(chart: TuviChart, flow: YearFlow): number {
  const decade = chart.palaces.find(p => flow.age >= p.decadeAge[0] && flow.age <= p.decadeAge[1]);
  let s = 3 + (decade ? 0.45 * palaceScore(chart, decade.branch) : 0) + 0.3 * palaceScore(chart, flow.smallLimit);
  const trio = [0, 4, 6, 8].map(d => mod(flow.taiSui + d, 12));
  for (const p of chart.palaces) for (const x of [...p.major, ...p.minor]) {
    const h = flow.hoa[x.name];
    if (h && (trio.includes(p.branch) || p.name === 'Mệnh')) s += { Lộc: 0.4, Quyền: 0.25, Khoa: 0.25, Kỵ: -0.45 }[h];
  }
  return s;
}

export function computeTuvi(input: BirthInput): SystemResult<TuviFacts, TuviPatch> {
  const l = solarToLunar(input.pillarDay, 7), year = yearPillar(l.year), known = input.hourBranch !== null;
  const forward = (year.stem % 2 === 0) === (input.gender === 'M');
  // Sinh đầu giờ Tý (23:00) đã sang ngày âm hôm sau, nên hourBranch và pillarDay luôn khớp nhau.
  const charts = known ? [tuviChart(input, l, input.hourBranch!)] : BRANCHES.map((_, h) => tuviChart(input, l, h));
  const years = Array.from({ length: YEARS_AHEAD }, (_, i) => yearFlow(input, l, input.asOf.year + i));
  const timeline: TimelineEntry[] = years.map(f => {
    const avg = charts.reduce((s, c) => s + scoreYear(c, f), 0) / charts.length, loc = Object.keys(f.hoa).find(k => f.hoa[k] === 'Lộc')!, ky = Object.keys(f.hoa).find(k => f.hoa[k] === 'Kỵ')!;
    const where = (n: string) => charts[0].palaces.find(p => [...p.major, ...p.minor].some(s => s.name === n))!.name;
    const note = known
      ? `Tiểu hạn ở ${charts[0].palaces.find(p => p.branch === f.smallLimit)!.name}; ${loc} Hóa Lộc tại ${where(loc)}, ${ky} Hóa Kỵ tại ${where(ky)}`
      : `${loc} Hóa Lộc, ${ky} Hóa Kỵ (điểm trung bình 12 khung giờ)`;
    return { year: f.year, score: Math.max(1, Math.min(5, Math.round(avg))), note };
  });
  const starsOf = (p: TuviPalace) => (p.major.length ? p.major.map(s => s.name) : p.borrowed!);
  const lifeStars = known ? starsOf(charts[0].palaces[0]) : [], bodyStars = known ? starsOf(charts[0].palaces.find(p => p.isBody)!) : [];
  return {
    system: 'tuvi',
    facts: { school: input.tuviSchool, lunar: l, yearName: year.name, yearHoa: yearHoa(year.stem, input.tuviSchool), fixedStars: fixedStars(l, input.tuviSchool), ...voids(l.year), forward, chart: known ? charts[0] : null, years },
    confidence: known ? 'certain' : 'needs_hour', hourDependent: ['cung Mệnh, Thân', 'cục số', '12 cung và chính tinh', 'đại hạn'],
    scenarios: known ? [] : charts.map((patch, branch) => ({ branch, hourRange: HOUR_RANGES[branch], patch })),
    themes: [...new Set([...lifeStars, ...bodyStars].map(s => STAR_THEME[s]))], timeline,
  };
}
