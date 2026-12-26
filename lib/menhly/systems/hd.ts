/**
 * Human Design: 26 điểm kích hoạt từ lúc sinh (Ý thức) và lúc Mặt Trời lùi 88° (Vô thức), rồi suy ra kênh, trung tâm,
 * kiểu, thẩm quyền, profile. Không cần nơi sinh, chỉ cần thời điểm.
 */
import { BRANCHES, HOUR_RANGES } from '../core/canchi';
import { formatLocal, toUt } from '../core/calendar';
import { PLANETS, bisect, bodyName, chartUt, longitude, norm, signedDiff, windows, type Body, type TimeWindow } from '../core/ephemeris';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';

/** Thứ tự cổng trên vòng hoàng đạo, bắt đầu từ 2°00′ Bảo Bình; mỗi cổng 5,625°, mỗi hào 0,9375°. */
const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
export const gateOf = (lon: number): { gate: number; line: number } => {
  const d = norm(lon - 302);
  return { gate: WHEEL[Math.floor(d / 5.625)], line: Math.floor((d % 5.625) / 0.9375) + 1 };
};

export const CENTERS = {
  head: ['Đầu', [64, 61, 63]], ajna: ['Trí (Ajna)', [47, 24, 4, 17, 43, 11]], throat: ['Cổ Họng', [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16]],
  g: ['Bản Sắc (G)', [7, 1, 13, 25, 46, 2, 15, 10]], heart: ['Tim (Ý chí)', [21, 40, 26, 51]], sacral: ['Xương Cùng', [5, 14, 29, 59, 9, 3, 42, 27, 34]],
  spleen: ['Lá Lách', [48, 57, 44, 50, 32, 28, 18]], solar: ['Cảm Xúc', [6, 37, 22, 36, 30, 55, 49]], root: ['Gốc', [58, 38, 54, 53, 60, 52, 19, 39, 41]],
} as const;
type Center = keyof typeof CENTERS;
const CENTER_KEYS = Object.keys(CENTERS) as Center[];
const centerOf = (gate: number): Center => CENTER_KEYS.find(c => (CENTERS[c][1] as readonly number[]).includes(gate))!;

export const CHANNELS: [number, number, string, ThemeCode][] = [
  [1, 8, 'Cảm hứng', 'sang_tao'], [2, 14, 'Nhịp điệu', 'tai_loc'], [3, 60, 'Đột biến', 'thay_doi'], [4, 63, 'Logic', 'tri_thuc'], [5, 15, 'Nhịp sống', 'ky_luat'], [6, 59, 'Gần gũi', 'ket_noi'],
  [7, 31, 'Người dẫn dắt', 'lanh_dao'], [9, 52, 'Tập trung', 'ky_luat'], [10, 20, 'Thức tỉnh', 'tu_chu'], [10, 34, 'Khám phá (theo niềm tin riêng)', 'tu_chu'], [10, 57, 'Hình dáng hoàn thiện', 'sang_tao'],
  [11, 56, 'Tò mò, kể chuyện', 'sang_tao'], [12, 22, 'Cởi mở', 'sang_tao'], [13, 33, 'Người lắng nghe, nhân chứng', 'tri_thuc'], [16, 48, 'Tài năng', 'sang_tao'], [17, 62, 'Chấp nhận, tổ chức', 'tri_thuc'],
  [18, 58, 'Phán đoán, hoàn thiện', 'ky_luat'], [19, 49, 'Tổng hợp, nhạy cảm', 'ket_noi'], [20, 34, 'Sức hút hành động', 'tu_chu'], [20, 57, 'Sóng não, trực giác tức thời', 'noi_tam'], [21, 45, 'Quản lý tiền bạc', 'tai_loc'],
  [23, 43, 'Cấu trúc, ý tưởng riêng', 'tri_thuc'], [24, 61, 'Nhận thức', 'noi_tam'], [25, 51, 'Khởi xướng', 'tu_chu'], [26, 44, 'Chuyển giao, thuyết phục', 'tai_loc'], [27, 50, 'Gìn giữ, chăm sóc', 'nuoi_duong'],
  [28, 38, 'Đấu tranh vì ý nghĩa', 'tu_chu'], [29, 46, 'Khám phá, dấn thân', 'thay_doi'], [30, 41, 'Nhận diện khát khao', 'thay_doi'], [32, 54, 'Chuyển hóa, tham vọng', 'tai_loc'], [34, 57, 'Sức mạnh bản năng', 'tu_chu'],
  [35, 36, 'Trải nghiệm', 'thay_doi'], [37, 40, 'Cộng đồng', 'ket_noi'], [39, 55, 'Cảm xúc dâng trào', 'noi_tam'], [42, 53, 'Trưởng thành theo chu kỳ', 'ky_luat'], [47, 64, 'Trừu tượng', 'tri_thuc'],
];
const LINE_NAMES = ['Người Nghiên Cứu', 'Ẩn Sĩ', 'Người Thử Nghiệm', 'Người Kết Nối', 'Người Giải Quyết', 'Hình Mẫu'];
const TYPES: Record<string, { vi: string; strategy: string; signature: string; notSelf: string }> = {
  Generator: { vi: 'Người Kiến Tạo', strategy: 'Chờ để phản hồi', signature: 'thỏa mãn', notSelf: 'bực bội' },
  'Manifesting Generator': { vi: 'Người Kiến Tạo Đa Nhiệm', strategy: 'Chờ để phản hồi, rồi báo cho người liên quan', signature: 'thỏa mãn', notSelf: 'bực bội' },
  Projector: { vi: 'Người Dẫn Đường', strategy: 'Chờ được mời', signature: 'thành công', notSelf: 'cay đắng' },
  Manifestor: { vi: 'Người Khởi Xướng', strategy: 'Báo trước khi hành động', signature: 'bình yên', notSelf: 'tức giận' },
  Reflector: { vi: 'Người Phản Chiếu', strategy: 'Chờ trọn một chu kỳ trăng', signature: 'ngạc nhiên', notSelf: 'thất vọng' },
};

export interface Activation { body: string; gate: number; line: number }
export interface HdChart {
  personality: Activation[]; design: Activation[]; designUt: number;
  channels: { gates: string; name: string }[]; defined: string[]; open: string[];
  type: string; authority: string; profile: string; definition: string; crossAngle: string; crossGates: string;
}
/** Lúc Mặt Trời ở trước vị trí khi sinh đúng 88°. */
export function designTime(ut: number): number {
  const goal = norm(longitude('sun', ut) - 88), day = 86_400_000;
  return bisect(t => signedDiff(longitude('sun', t), goal), ut - 95 * day, ut - 82 * day, 1000);
}
const HD_BODIES: Body[] = [...PLANETS, 'node'];
function activate(ut: number): Activation[] {
  const out: Activation[] = [];
  for (const b of HD_BODIES) {
    const lon = longitude(b, ut);
    out.push({ body: bodyName(b), ...gateOf(lon) });
    if (b === 'sun') out.push({ body: 'Trái Đất', ...gateOf(lon + 180) });
    if (b === 'node') out.push({ body: 'Nam Đẩu', ...gateOf(lon + 180) });
  }
  return out;
}
export function hdChart(ut: number): HdChart {
  const designUt = designTime(ut), personality = activate(ut), design = activate(designUt);
  const gates = new Set([...personality, ...design].map(a => a.gate));
  const channels = CHANNELS.filter(([a, b]) => gates.has(a) && gates.has(b));

  // Gom các trung tâm nối nhau bằng kênh thành từng khối.
  const group = new Map<Center, number>();
  channels.forEach(([a, b], i) => {
    const ca = centerOf(a), cb = centerOf(b), ga = group.get(ca), gb = group.get(cb), id = ga ?? gb ?? i;
    for (const [c, g] of group) if (g === ga || g === gb) group.set(c, id);
    group.set(ca, id); group.set(cb, id);
  });
  const has = (c: Center) => group.has(c), linked = (a: Center, b: Center) => has(a) && group.get(a) === group.get(b);
  const motorToThroat = (['heart', 'solar', 'root', 'sacral'] as Center[]).some(m => linked(m, 'throat'));
  const type = !group.size ? 'Reflector' : has('sacral') ? (motorToThroat ? 'Manifesting Generator' : 'Generator') : motorToThroat ? 'Manifestor' : 'Projector';
  const authority = has('solar') ? 'Cảm Xúc: chờ sóng cảm xúc lắng rồi quyết' : has('sacral') ? 'Xương Cùng: nghe phản ứng "có/không" của bụng' : has('spleen') ? 'Lá Lách: linh cảm tức thời'
    : has('heart') ? 'Ý Chí: điều mình thật sự muốn cam kết' : linked('g', 'throat') ? 'Bản Sắc: nghe chính mình nói ra' : group.size ? 'Bên ngoài: nói chuyện với người tin cậy, chọn đúng môi trường' : 'Chu kỳ trăng: chờ khoảng 28 ngày';
  const parts = new Set(group.values()).size;
  const p = personality[0], d = design[0], profile = `${p.line}/${d.line}`;
  return {
    personality, design, designUt, type, authority, profile,
    channels: channels.map(([a, b, name]) => ({ gates: `${a}–${b}`, name })),
    defined: CENTER_KEYS.filter(has).map(c => CENTERS[c][0]), open: CENTER_KEYS.filter(c => !has(c)).map(c => CENTERS[c][0]),
    definition: ['Không định hình', 'Một khối', 'Hai khối (Split)', 'Ba khối', 'Bốn khối'][parts],
    crossAngle: profile === '4/1' ? 'Thập tự giao thoa (Juxtaposition)' : p.line >= 5 ? 'Thập tự góc trái (Left Angle)' : 'Thập tự góc phải (Right Angle)',
    crossGates: `${p.gate}/${personality[1].gate} | ${d.gate}/${design[1].gate}`,
  };
}

export interface HdFacts {
  /** null khi mục đó thay đổi theo giờ sinh */
  type: (typeof TYPES)[string] & { name: string } | null; authority: string | null; profile: string | null; profileName: string | null; definition: string | null;
  crossAngle: string | null; crossGates: string | null; designDate: string;
  defined: string[]; open: string[]; undecidedCenters: string[];
  channels: { gates: string; name: string }[]; possibleChannels: { gates: string; name: string }[];
  /** gate/line null = đổi trong ngày sinh */
  activations: { body: string; conscious: { gate: number | null; line: number | null }; unconscious: { gate: number | null; line: number | null } }[];
  /** Cổng có sẵn đang chờ cổng kia để thành kênh */
  hangingGates: { gate: number; needs: number; channel: string }[];
  typeWindows: TimeWindow<string>[]; profileWindows: TimeWindow<string>[]; channelWindows: TimeWindow<string>[];
}
export interface HdPatch { type: string; authority: string; profile: string; channels: string[]; defined: string[]; crossGates: string }

export function computeHd(input: BirthInput): SystemResult<HdFacts, HdPatch> {
  const ut = chartUt(input), known = input.time !== null;
  const cache = new Map<number, HdChart>();
  const at = (t: number) => { let c = cache.get(t); if (!c) cache.set(t, (c = hdChart(t))); return c; };
  const main = at(ut);
  const typeWindows = known ? [] : windows(input, t => at(t).type), profileWindows = known ? [] : windows(input, t => at(t).profile);
  const channelWindows = known ? [] : windows(input, t => at(t).channels.map(c => c.gates).join(', '));
  if (!known) windows(input, t => at(t).personality[1].gate + at(t).design[1].gate); // bảo đảm bộ mẫu phủ cả ngày
  const all = known ? [main] : [...cache.values()];

  const same = <T>(f: (c: HdChart) => T): T | null => (all.every(c => f(c) === f(main)) ? f(main) : null);
  const always = (f: (c: HdChart) => string[]) => f(main).filter(x => all.every(c => f(c).includes(x)));
  const defined = always(c => c.defined), open = always(c => c.open);
  const channels = main.channels.filter(x => all.every(c => c.channels.some(y => y.gates === x.gates)));
  const possible = new Map(all.flatMap(c => c.channels).filter(x => !channels.some(y => y.gates === x.gates)).map(x => [x.gates, x]));
  const spot = (side: 'personality' | 'design', i: number) => ({ gate: same(c => c[side][i].gate), line: same(c => c[side][i].gate * 10 + c[side][i].line) === null ? null : main[side][i].line });

  const activations = main.personality.map((a, i) => ({ body: a.body, conscious: spot('personality', i), unconscious: spot('design', i) }));
  const sure = new Set(activations.flatMap(a => [a.conscious.gate, a.unconscious.gate]).filter((g): g is number => g !== null));
  const maybe = new Set(all.flatMap(c => [...c.personality, ...c.design]).map(a => a.gate));
  const hangingGates = CHANNELS.flatMap(([a, b, name]) => (sure.has(a) && !maybe.has(b) ? [{ gate: a, needs: b, channel: name }] : sure.has(b) && !maybe.has(a) ? [{ gate: b, needs: a, channel: name }] : []));
  const type = same(c => c.type), profile = same(c => c.profile);

  return {
    system: 'hd',
    facts: {
      type: type === null ? null : { name: type, ...TYPES[type] }, authority: same(c => c.authority), profile,
      profileName: profile && profile.split('/').map(n => LINE_NAMES[Number(n) - 1]).join(' – '), definition: same(c => c.definition),
      crossAngle: same(c => c.crossAngle), crossGates: same(c => c.crossGates), designDate: formatLocal(main.designUt, input.tz).slice(0, known ? 16 : 10),
      defined, open, undecidedCenters: CENTER_KEYS.map(c => CENTERS[c][0] as string).filter(c => !defined.includes(c) && !open.includes(c)),
      channels, possibleChannels: [...possible.values()], activations, hangingGates, typeWindows, profileWindows, channelWindows,
    },
    confidence: known ? 'certain' : type ? 'likely' : 'needs_hour',
    hourDependent: ['kiểu', 'thẩm quyền', 'profile', 'một số kênh', 'cổng Mặt Trăng'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => {
      const c = hdChart(toUt(input, branch * 2, 0, input.tz));
      return { branch, hourRange: HOUR_RANGES[branch], patch: { type: c.type, authority: c.authority, profile: c.profile, channels: c.channels.map(x => x.gates), defined: c.defined, crossGates: c.crossGates } };
    }),
    themes: [...new Set(channels.map(c => CHANNELS.find(([a, b]) => `${a}–${b}` === c.gates)![3]))],
    timeline: [],
  };
}
