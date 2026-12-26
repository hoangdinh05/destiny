/**
 * Kỳ Môn Độn Giáp: thời bàn theo lối chuyển bàn, định cục theo phép sách bổ (tiết khí thật và phù đầu của ngày).
 * Cung 5 ký ở cung 2. Bàn bổn mệnh chính là thời bàn của giờ sinh.
 */
import { BRANCHES, HOUR_RANGES, STEMS, mod, pillarIndex } from '../core/canchi';
import { dayPillar, hourPillar, toUt } from '../core/calendar';
import { chartUt, longitude, norm, windows } from '../core/ephemeris';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';

/** 24 tiết khí từ Xuân Phân (0°), mỗi tiết 15°: tên và cục thượng, trung, hạ nguyên */
const TERMS: [string, [number, number, number]][] = [
  ['Xuân Phân', [3, 9, 6]], ['Thanh Minh', [4, 1, 7]], ['Cốc Vũ', [5, 2, 8]], ['Lập Hạ', [4, 1, 7]], ['Tiểu Mãn', [5, 2, 8]], ['Mang Chủng', [6, 3, 9]],
  ['Hạ Chí', [9, 3, 6]], ['Tiểu Thử', [8, 2, 5]], ['Đại Thử', [7, 1, 4]], ['Lập Thu', [2, 5, 8]], ['Xử Thử', [1, 4, 7]], ['Bạch Lộ', [9, 3, 6]],
  ['Thu Phân', [7, 1, 4]], ['Hàn Lộ', [6, 9, 3]], ['Sương Giáng', [5, 8, 2]], ['Lập Đông', [6, 9, 3]], ['Tiểu Tuyết', [5, 8, 2]], ['Đại Tuyết', [4, 7, 1]],
  ['Đông Chí', [1, 7, 4]], ['Tiểu Hàn', [2, 8, 5]], ['Đại Hàn', [3, 9, 6]], ['Lập Xuân', [8, 5, 2]], ['Vũ Thủy', [9, 6, 3]], ['Kinh Trập', [1, 7, 4]],
];
/** Tam kỳ lục nghi theo thứ tự rải: Mậu Kỷ Canh Tân Nhâm Quý Đinh Bính Ất */
const ORDER = [4, 5, 6, 7, 8, 9, 3, 2, 1];
/** Tám cung theo chiều kim đồng hồ từ Khảm */
const RING = [1, 8, 3, 4, 9, 2, 7, 6];
const STARS = ['Thiên Bồng', 'Thiên Nhậm', 'Thiên Xung', 'Thiên Phụ', 'Thiên Anh', 'Thiên Nhuế', 'Thiên Trụ', 'Thiên Tâm'];
export const DOORS = ['Hưu', 'Sinh', 'Thương', 'Đỗ', 'Cảnh', 'Tử', 'Kinh', 'Khai'];
const GODS = ['Trực Phù', 'Đằng Xà', 'Thái Âm', 'Lục Hợp', 'Bạch Hổ', 'Huyền Vũ', 'Cửu Địa', 'Cửu Thiên'];
export const DIRECTIONS: Record<number, string> = { 1: 'Bắc', 2: 'Tây Nam', 3: 'Đông', 4: 'Đông Nam', 5: 'Trung tâm', 6: 'Tây Bắc', 7: 'Tây', 8: 'Đông Bắc', 9: 'Nam' };
const PALACE_NAMES: Record<number, string> = { 1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn', 5: 'Trung cung', 6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly' };
const DOOR_SCORE: Record<string, number> = { Khai: 5, Hưu: 4, Sinh: 5, Cảnh: 3, Đỗ: 3, Kinh: 2, Thương: 2, Tử: 1 };

export interface QmPalace { palace: number; name: string; direction: string; heaven: string[]; earth: string[]; star: string; door: string; god: string }
export interface QmBoard {
  yin: boolean; ju: number; yuan: string; term: string; leadStar: string; leadDoor: string; hourPillar: string; palaces: QmPalace[]; center: string;
  /** Cung của can ngày trên thiên bàn */
  self: QmPalace; selfStem: string; score: number; still: boolean;
}
export interface DayJu { term: string; yin: boolean; yuan: string; ju: number }
export function dayJu(dayIndex: number, ut: number): DayJu {
  const [term, set] = TERMS[Math.floor(norm(longitude('sun', ut)) / 15)], t = TERMS.findIndex(x => x[0] === term);
  const lead = dayIndex - (dayIndex % 5), which = [0, 2, 1][(lead % 12) % 3]; // Tý Ngọ Mão Dậu thượng, Dần Thân Tỵ Hợi trung, Thìn Tuất Sửu Mùi hạ
  return { term, yin: t >= 6 && t < 18, yuan: ['Thượng nguyên', 'Trung nguyên', 'Hạ nguyên'][which], ju: set[which] };
}
/** `dayIndex`, `hourIndex`: vị trí trong lục thập hoa giáp. */
export function board(dayIndex: number, hourIndex: number, ut: number): QmBoard {
  const { term, yin, yuan, ju } = dayJu(dayIndex, ut), dir = yin ? -1 : 1, wrap9 = (n: number) => mod(n - 1, 9) + 1, host = (p: number) => (p === 5 ? 2 : p);
  const earth = new Map<number, number>(); // cung → can
  ORDER.forEach((s, i) => earth.set(wrap9(ju + dir * i), s));
  const palaceOf = (stem: number) => [...earth].find(([, s]) => s === stem)![0];
  const hidden = (index: number) => ORDER[Math.floor(index / 10)]; // Giáp ẩn dưới nghi của tuần
  const xunPalace = palaceOf(hidden(hourIndex)), hourStem = hourIndex % 10 === 0 ? hidden(hourIndex) : hourIndex % 10;
  const from = RING.indexOf(host(xunPalace)), to = RING.indexOf(host(palaceOf(hourStem))), turn = to - from;
  const doorTo = RING.indexOf(host(wrap9(xunPalace + dir * (hourIndex % 10)))), doorTurn = doorTo - from;
  const earthAt = (p: number) => [earth.get(p)!, ...(p === 2 ? [earth.get(5)!] : [])];
  const palaces = RING.map((p, i): QmPalace => {
    const src = mod(i - turn, 8);
    return {
      palace: p, name: PALACE_NAMES[p], direction: DIRECTIONS[p], heaven: earthAt(RING[src]).map(s => STEMS[s]), earth: earthAt(p).map(s => STEMS[s]),
      star: STARS[src] + (RING[src] === 2 ? ' (kèm Thiên Cầm)' : ''), door: DOORS[mod(i - doorTurn, 8)], god: GODS[mod((i - to) * dir, 8)],
    };
  });
  const selfStem = STEMS[dayIndex % 10 === 0 ? hidden(dayIndex) : dayIndex % 10], self = palaces.find(p => p.heaven.includes(selfStem))!;
  return {
    yin, ju, yuan, term, leadStar: STARS[from], leadDoor: DOORS[from], hourPillar: `${STEMS[hourIndex % 10]} ${BRANCHES[hourIndex % 12]}`, palaces, center: STEMS[earth.get(5)!], self, selfStem,
    score: DOOR_SCORE[self.door], still: turn === 0 && doorTurn === 0,
  };
}
/** Thời bàn cho một thời điểm bất kỳ; từ 23:00 tính sang ngày sau. */
export function boardAt(d: { year: number; month: number; day: number }, hour: number, ut: number): QmBoard {
  const day = dayPillar(d), h = hourPillar(day.stem, hour);
  return board(pillarIndex(day.stem, day.branch), pillarIndex(h.stem, h.branch), ut);
}

const DOOR_THEMES: Record<string, ThemeCode> = { Khai: 'lanh_dao', Hưu: 'ket_noi', Sinh: 'tai_loc', Thương: 'tu_chu', Đỗ: 'noi_tam', Cảnh: 'sang_tao', Tử: 'ky_luat', Kinh: 'tri_thuc' };
export interface KymonFacts { day: DayJu; juWindows: { from: string; to: string; value: string }[]; board: QmBoard | null }
export interface KymonPatch { direction: string; door: string; star: string; god: string; score: number; still: boolean }

export function computeKymon(input: BirthInput): SystemResult<KymonFacts, KymonPatch> {
  const ut = chartUt(input), known = input.hourBranch !== null, day = dayPillar(input.pillarDay), di = pillarIndex(day.stem, day.branch);
  const b = known ? boardAt(input.pillarDay, input.hourBranch!, ut) : null, desc = (t: number) => { const j = dayJu(di, t); return `${j.yin ? 'Âm' : 'Dương'} độn cục ${j.ju}`; };
  return {
    system: 'kymon', facts: { day: dayJu(di, ut), juWindows: known ? [] : windows(input, desc), board: b },
    confidence: known ? 'certain' : 'needs_hour', hourDependent: ['bàn chín ô bổn mệnh', 'hướng cá nhân'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => {
      const x = boardAt(input.pillarDay, branch, toUt(input, branch * 2, 0, input.tz));
      return { branch, hourRange: HOUR_RANGES[branch], patch: { direction: x.self.direction, door: x.self.door, star: x.self.star, god: x.self.god, score: x.score, still: x.still } };
    }),
    themes: b ? [DOOR_THEMES[b.self.door]] : [], timeline: [],
  };
}
