/**
 * Phần nền: lịch, Bát Tự, Thần số, Maya, Cửu Tinh.
 * Mọi người trong tệp này là bịa. Ca đối chiếu với báo cáo thật nằm ở tệp *.private.test.ts, không đưa lên git.
 */
import assert from 'node:assert/strict';
import * as LunarLib from 'lunar-javascript';
import { computeMenhly } from '../../lib/menhly/engine';
import { parseInput } from '../../lib/menhly/core/input';
import { dayPillar, fromJdn, jdn, lunarToSolar, solarToLunar, yearMonthPillars } from '../../lib/menhly/core/calendar';
import { branchRelations } from '../../lib/menhly/systems/battu';
import { reduce } from '../../lib/menhly/systems/thanso';
import { dreamspellKin, traditionalKin } from '../../lib/menhly/systems/maya';
import { lifeTrigram, yearStar } from '../../lib/menhly/systems/cuutinh';

let passed = 0;
const eq = (name: string, actual: unknown, expected: unknown) => { assert.deepEqual(actual, expected, `❌ ${name}`); passed++; };
const lib = (LunarLib as any).Solar ? (LunarLib as any) : (LunarLib as any).default;
const run = (gender: string, dob: string, birthTime: string | null = null, name = 'Nguyễn Văn A') =>
  computeMenhly({ name, gender, dob, birthTime, place: 'Hải Phòng', asOf: '2026-12-26' });

/* ── 1. Bát Tự ── */
eq('Hợp xung đối xứng', Array.from({ length: 144 }, (_, i) => branchRelations(i % 12, Math.floor(i / 12)).join() === branchRelations(Math.floor(i / 12), i % 12).join()).every(Boolean), true);
eq('Ngày đổi tiết: kịch bản giờ đổi cả trụ năm, tháng', [...new Set(run('nữ', '2005-02-04').battu.scenarios.map(s => s.patch.changedPillars?.year ?? 'giữ'))], ['Giáp Thân', 'giữ']);

/* ── 3. Lịch ── */
let lunarBad = 0;
for (let j = jdn({ year: 1920, month: 1, day: 1 }); j < jdn({ year: 2099, month: 12, day: 1 }); j += 3) {
  const d = fromJdn(j), a = solarToLunar(d, 8), l = lib.Solar.fromYmd(d.year, d.month, d.day).getLunar();
  if (a.year !== l.getYear() || (a.leap ? -a.month : a.month) !== l.getMonth() || a.day !== l.getDay()) lunarBad++;
}
// Thuật toán rút gọn lệch vài tháng có điểm sóc sát nửa đêm; đo được dưới 0,3% số ngày.
assert.ok(lunarBad < 65, `❌ âm lịch múi +8 lệch thư viện ${lunarBad} ngày`); passed++;
eq('Tết Việt Nam 1985, 2007 khác Trung Quốc', [solarToLunar({ year: 1985, month: 1, day: 21 }), solarToLunar({ year: 2007, month: 2, day: 17 })].map(l => [l.day, l.month]), [[1, 1], [1, 1]]);
let back = 0;
for (let j = jdn({ year: 1900, month: 2, day: 1 }); j < jdn({ year: 2100, month: 12, day: 31 }); j += 5) { const s = lunarToSolar(solarToLunar(fromJdn(j))); if (!s || jdn(s) !== j) back++; }
eq('Đổi dương sang âm rồi đổi lại ra đúng ngày cũ', back, 0);
const born = (dob: string, leapMonth = false) => { const i = parseInput({ name: 'A', gender: 'nam', dob, calendar: 'lunar', leapMonth }); return [i.year, i.month, i.day]; };
eq('Tết 1985, 2007 nhập theo âm lịch', [born('1985-01-01'), born('2007-01-01')], [[1985, 1, 21], [2007, 2, 17]]);
eq('Tháng 2 nhuận 2023', [born('2023-02-01'), born('2023-02-01', true)], [[2023, 2, 20], [2023, 3, 22]]);
eq('Nhập âm hay dương ra cùng lá số', computeMenhly({ name: 'A', gender: 'nam', dob: '1990-10-19', calendar: 'lunar', birthTime: '09:30', asOf: '2026-12-26' }), computeMenhly({ name: 'A', gender: 'nam', dob: '1990-12-05', birthTime: '09:30', asOf: '2026-12-26' }));
assert.throws(() => born('2024-02-01', true), /không có tháng 2 nhuận/); assert.throws(() => born('2025-02-30'), /chỉ có 29 ngày/); assert.throws(() => born('2000-13-01')); passed += 3;
const HAN = ['甲乙丙丁戊己庚辛壬癸', '子丑寅卯辰巳午未申酉戌亥'];
let pillarBad = 0;
for (let i = 0; i < 4000; i++) {
  const ut = Date.UTC(1900, 2, 1) + i * 436.5 * 3_600_000, b = new Date(ut + 8 * 3_600_000);
  const ymd = { year: b.getUTCFullYear(), month: b.getUTCMonth() + 1, day: b.getUTCDate() };
  const e = lib.Solar.fromYmdHms(ymd.year, ymd.month, ymd.day, b.getUTCHours(), b.getUTCMinutes(), 0).getLunar().getEightChar();
  const han = (p: { stem: number; branch: number }) => HAN[0][p.stem] + HAN[1][p.branch], ym = yearMonthPillars(ut);
  if (han(ym.year) !== e.getYear() || han(ym.month) !== e.getMonth() || (b.getUTCHours() < 23 && han(dayPillar(ymd)) !== e.getDay())) pillarBad++;
}
eq('Trụ năm, tháng, ngày khớp thư viện trên 4000 thời điểm', pillarBad, 0);
eq('Trước và sau Lập Xuân 2005 (00:43 giờ Việt Nam)', ['00:30', '01:00'].map(t => run('nam', '2005-02-04', t).battu.facts.pillars.slice(0, 2).map(p => p.name).join(' ')), ['Giáp Thân Đinh Sửu', 'Ất Dậu Mậu Dần']);

eq('Từ 23:00 tính sang ngày sau', run('nam', '1990-12-04', '23:30').battu.facts.pillars[2].name, run('nam', '1990-12-05', '09:30').battu.facts.pillars[2].name);
eq('Giờ mặt trời thật đổi giờ Tỵ thành Thìn', [false, true].map(trueSolarTime => parseInput({ name: 'A', gender: 'nam', dob: '1995-02-10', birthTime: '09:05', place: 'Hà Nội', trueSolarTime }).hourBranch), [5, 4]);

/* ── 4. Thần số, Maya, Cửu Tinh ── */
const T = run('nữ', '1995-03-21', null, 'Nguyễn Thu Đào').thanso.facts;
eq('Đ tính như D', T.nameParts.map(p => [p.text, p.number.sum]), [['NGUYEN', 32], ['THU', 13], ['DAO', 11]]);
eq('Y là phụ âm, có phương án nguyên âm', [T.soul.sum, T.yAsVowel!.soul.sum], [18, 25]);
eq('Linh hồn + nhân cách = sứ mệnh', T.soul.sum + T.personality.sum, T.expression.sum);
eq('Nợ nghiệp 19', reduce(19), { sum: 19, value: 1, root: 1, karmicDebt: 19 });
eq('GMT 21/12/2012 = 4 Ahau', traditionalKin({ year: 2012, month: 12, day: 21 }), 160);
eq('Dreamspell bỏ 29/2', [28, 29].map(day => dreamspellKin({ year: 2024, month: 2, day })), Array(2).fill(dreamspellKin({ year: 2024, month: 2, day: 28 })));
eq('Dreamspell sau 28/2 tăng 1', dreamspellKin({ year: 2024, month: 3, day: 1 }) - dreamspellKin({ year: 2024, month: 2, day: 28 }), 1);
eq('Sao trung cung 2026–2028', [2026, 2027, 2028].map(yearStar), [1, 9, 8]);
eq('Cung phi số 5', [lifeTrigram(2004, 'M'), lifeTrigram(1990, 'F')], [2, 8]);

/* ── 5. Đầu vào sai ── */
const bad = (over: object) => () => parseInput({ name: 'A', gender: 'nam', dob: '1990-12-05', ...over });
for (const over of [{ dob: '2005-02-30' }, { birthTime: '25:00' }, { gender: 'x' }, { name: ' ' }, { tz: 99 }, { asOf: '1980-01-01' }]) { assert.throws(bad(over)); passed++; }

console.log(`[menhly-foundation] ${passed} kiểm tra đạt`);
