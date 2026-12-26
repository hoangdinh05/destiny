/**
 * Các hệ dùng vị trí thiên văn, Tử Vi, Kinh Dịch, Kỳ Môn, báo cáo, hợp đôi và phần AI.
 * Mọi người trong tệp này là bịa. `golden.json` là kết quả của engine sau khi đã khớp các ca thật (tệp *.private.test.ts, không đưa lên git);
 * chạy lại với GHI_MAU=1 chỉ khi cố ý đổi cách tính. Bảng `nghe` lấy từ bộ tính của dự án gốc.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { aiConfig, answer, anonymousSections, writeSections } from '../../lib/menhly/ai';
import { ashtakoota, computeCompat } from '../../lib/menhly/compat';
import { computeMenhly } from '../../lib/menhly/engine';
import { buildReport } from '../../lib/menhly/report';
import { buildCompatReport } from '../../lib/menhly/report/compat';
import { present } from '../../lib/menhly/present';
import { toDocx, toHtmlBody, toMarkdown } from '../../lib/menhly/report/render';
import { Counter, chartsLeft, limitAi, takeCharts } from '../../lib/menhly/limit';
import { handle, parsePerson } from '../../lib/menhly/request';
import { notableStars } from '../../lib/menhly/data/text';
import { PALACES, tuviChart } from '../../lib/menhly/systems/tuvi';
import fixtures from './fixtures-tuvi-nghe.json';

let passed = 0;
const eq = (name: string, actual: unknown, expected: unknown) => { assert.deepEqual(actual, expected, `❌ ${name}`); passed++; };
const ok = (name: string, value: unknown) => { assert.ok(value, `❌ ${name}`); passed++; };
const run = (gender: string, dob: string, birthTime: string | null, name = 'Nguyễn Văn Thử', extra = {}) => computeMenhly({ name, gender, dob, birthTime, place: 'Hải Phòng', asOf: '2026-12-26', ...extra });
const A = run('nữ', '1995-03-21', null, 'Lê Thị Mẫu'), B = run('nam', '1990-12-05', '09:30'), C = run('nữ', '1988-07-14', '21:15'), D = run('nam', '2001-10-02', null);

async function main() {
  /* ── Kết quả mẫu ── */
  const windows = (l: { from: string; value: unknown }[]) => l.map(w => `${w.from} ${JSON.stringify(w.value)}`);
  const digest = (r: typeof A) => ({
    batTu: [r.battu.facts.pillars.map(p => p.name), r.battu.facts.elements, r.battu.facts.usefulGod.useful, r.battu.facts.luck.startAge], amLich: r.lunar,
    tay: [r.tay.facts.points.map(p => `${p.name} ${p.position}`), r.tay.facts.ascendant, r.tay.facts.midheaven, windows(r.tay.facts.ascendantWindows), windows(r.tay.facts.moonWindows), r.tay.facts.returns],
    veda: [r.veda.facts.lagna, r.veda.facts.moonNakshatra, windows(r.veda.facts.moonWindows), r.veda.facts.dasha?.map(d => `${d.lord} ${d.from}`) ?? null], thatChinh: r.thatchinh.facts.life,
    hd: [r.hd.facts.type?.name ?? null, r.hd.facts.profile, r.hd.facts.crossGates, r.hd.facts.channels.map(c => c.gates), windows(r.hd.facts.typeWindows), windows(r.hd.facts.profileWindows)], geneKeys: r.genekeys.facts.keys.map(k => k.key),
    tuVi: (r.tuvi.facts.chart ? [r.tuvi.facts.chart] : r.tuvi.scenarios.map(s => s.patch)).map(c => `${c.cucName} ${c.palaces.map(p => `${p.branchName}:${p.major.map(m => m.name + (m.hoa ?? '')).join('+')}`).join(' ')}`),
    dich: r.dich.facts.natal ? [r.dich.facts.natal.main.name, r.dich.facts.natal.line, r.dich.facts.natal.changed.name, r.dich.facts.haLac!.early.name, r.dich.facts.haLac!.late.name] : r.dich.scenarios.map(s => `${s.patch.name} ${s.patch.line}`),
    kyMon: [r.kymon.facts.day, r.kymon.scenarios.map(s => `${s.patch.direction} ${s.patch.door}`)], maya: [r.maya.facts.traditional.kin, r.maya.facts.dreamspell.kin], cuuTinh: [r.cuutinh.facts.yearStar.number, r.cuutinh.facts.monthStar.number, r.cuutinh.facts.batTrach.name],
  });
  const goldenFile = join(__dirname, 'golden.json'), now = JSON.parse(JSON.stringify({ A: digest(A), B: digest(B), C: digest(C), D: digest(D) }));
  if (process.env.GHI_MAU) writeFileSync(goldenFile, JSON.stringify(now, null, 1) + '\n');
  const golden = JSON.parse(readFileSync(goldenFile, 'utf8'));
  for (const id of ['A', 'B', 'C', 'D']) for (const k of Object.keys(golden[id])) eq(`${id} ${k}`, now[id][k], golden[id][k]);

  /* ── Tử Vi ── */
  eq('A có 12 lá số Tử Vi', [A.tuvi.facts.chart, A.tuvi.scenarios.length], [null, 12]);
  for (const [date, branch, gender, l, body, cuc, palaces] of fixtures as [string, number, string, number, number, number, string][]) {
    const dob = date.split('-').map(x => x.padStart(2, '0')).join('-'), chart = computeMenhly({ name: 'A', gender, dob, birthTime: `${String(branch * 2).padStart(2, '0')}:00`, asOf: '2026-12-26', tuviSchool: 'nghe' }).tuvi.facts.chart!;
    eq(`Phái Nghê ${date}`, [chart.life, chart.body, chart.cuc], [l, body, cuc]);
    const have = new Map(chart.palaces.map(p => [p.branch, { ages: p.decadeAge.join(','), stars: new Set([...p.major, ...p.minor].map(s => s.name + (s.hoa ?? ''))) }]));
    for (const text of palaces.split('|')) { const [b, , ages, stars] = text.split(':'), p = have.get(Number(b))!; eq(`Đại hạn ${date} cung ${b}`, p.ages, ages); eq(`Sao ${date} cung ${b}`, stars.split(',').filter(s => s && !p.stars.has(s)), []); }
  }

  // Giáp Tý, 1 tháng 1, giờ Tý, nam: đếm tay theo quy tắc an sao
  const jia = tuviChart({ gender: 'M', asOf: { year: 2026, month: 1, day: 1 }, tuviSchool: 'viet' }, { year: 1984, month: 1, day: 1, leap: false, yearName: 'Giáp Tý' }, 0);
  const seat = (n: string) => jia.palaces.find(p => p.others.includes(n))?.branchName;
  eq('Sao nhỏ Giáp Tý', ['Thái Tuế', 'Tuế Phá', 'Bạch Hổ', 'Bác Sĩ', 'Lực Sĩ', 'Quan Phủ', 'Thiên Quan', 'Thiên Phúc', 'Tam Thai', 'Bát Tọa', 'Quốc Ấn', 'Thai Phụ', 'Phong Cáo', 'Ân Quang', 'Thiên Quý', 'Đẩu Quân', 'Thiên Tài'].map(seat),
    ['Tý', 'Ngọ', 'Thân', 'Dần', 'Mão', 'Sửu', 'Mùi', 'Dậu', 'Thìn', 'Tuất', 'Tuất', 'Ngọ', 'Dần', 'Dậu', 'Tỵ', 'Tý', 'Dần']);
  const all = jia.palaces.flatMap(p => [...p.major, ...p.minor].map(s => s.name).filter(n => n !== 'Tuần' && n !== 'Triệt').concat(p.others));
  eq('Mỗi sao chỉ an một lần', new Set(all).size, all.length); ok(`Đủ sao (${all.length + 14})`, all.length + 14 >= 100);
  const notes = PALACES.flatMap(p => notableStars(p, all));
  ok('Sao đáng nói đều có nghĩa, tối đa 3 mỗi cung', notes.length <= 36 && !notes.some(n => n.includes('undefined')) && all.every(n => PALACES.every(p => !notableStars(p, [n]).join().includes('undefined'))));

  /* ── Nhân tướng ── */
  ok('Nhân tướng đọc theo mô tả', run('nam', '2000-01-31', '07:30', 'Trần Thử', { face: { tran: 'cao_rong' } }).nhantuong.facts.readings.length === 1);
  assert.throws(() => run('nam', '2000-01-31', null, 'Trần Thử', { face: { tran: 'sai' } }), /nhân tướng/); passed++;

  /* ── Báo cáo ── */
  const parts = (md: string) => [...md.matchAll(/^## PHẦN (\d+)\./gm)].map(m => Number(m[1]));
  for (const [id, r] of [['A', A], ['B', B], ['phái Nghê', run('nam', '1990-12-05', '09:30', 'Vy', { tuviSchool: 'nghe' })], ['không nơi sinh', run('nữ', '1985-02-04', '23:30', 'Ái', { place: null })]] as const) {
    const report = buildReport(r), md = toMarkdown(report);
    eq(`Báo cáo ${id} đủ 16 phần`, parts(md), Array.from({ length: 16 }, (_, i) => i + 1));
    ok(`Báo cáo ${id} không lộ giá trị rỗng`, !/undefined|NaN|\bnull\b|\[object/.test(md));
    ok(`Word ${id}`, (await toDocx(report)).subarray(0, 2).toString() === 'PK');
  }
  ok('Báo cáo thiếu giờ có nhãn chờ giờ', toMarkdown(buildReport(A)).includes('⏳'));
  const evil = run('nam', '2000-01-31', null, '<img src=x onerror=alert(1)> An');
  ok('HTML thoát ký tự', !/<img|<script/.test(toHtmlBody(buildReport(evil, { 14: '<script>alert(1)</script>' }))));

  /* ── Bản cho trang web ── */
  for (const [id, r, hasChart] of [['A', A, false], ['B', B, true]] as const) {
    const v = present(buildReport(r), [r]), html = v.sections.map(s => s.html).join('');
    eq(`Web ${id} đủ 16 phần, mở đầu bằng Tổng quan`, [v.sections[0].label, ...v.sections.flatMap(s => s.part ?? [])], ['Tổng quan', ...Array.from({ length: 16 }, (_, i) => i + 1)]);
    ok(`Web ${id} không mục nào rỗng, không còn thanh ký tự`, v.sections.every(s => s.html && s.label) && !/[█░⭐]/.test(html));
    ok(`Web ${id} thang đồng thuận 3 bậc, thang năm 5 bậc`, html.includes('aria-label="3 trên 3"') && html.includes('aria-label="3 trên 5"'));
    eq(`Web ${id} có lá số 12 cung khi biết giờ`, v.chart?.palaces.length ?? 0, hasChart ? 12 : 0);
  }
  ok('Web thoát ký tự', !/<img|<script/.test(JSON.stringify(present(buildReport(evil, { 14: '<script>alert(1)</script>' }), [evil]).sections)));

  /* ── Hợp đôi ── */
  // Cùng nakshatra, cùng cung: mất trọn Nadi, còn lại đủ điểm.
  eq('Ashtakoota cùng Mặt Trăng', ashtakoota(100, 100), [1, 2, 3, 4, 5, 6, 7, 0]);
  const both = computeCompat(B, C), partial = computeCompat(A, B), swapped = computeCompat(B, A);
  ok('Đủ giờ thì một con số', both.low === both.percent && both.high === both.percent);
  ok('Thiếu giờ thì có khoảng', partial.low < partial.percent && partial.percent < partial.high);
  ok('Đổi thứ tự hai người gần như không đổi mức', Math.abs(partial.percent - swapped.percent) <= 1);
  ok('Mức nằm trong 0–100', partial.parts.every(p => p.low >= 0 && p.low <= p.score && p.score <= p.high && p.high <= 100));
  eq('Năm tới đủ 12 tháng', [partial.year, partial.months.map(m => m.month)], [2027, Array.from({ length: 12 }, (_, i) => i + 1)]);
  eq('Can chi tháng 2027', partial.months.slice(1, 4).map(m => m.pillar), ['Nhâm Dần', 'Quý Mão', 'Giáp Thìn']);
  ok('Báo cáo hợp đôi', !/undefined|NaN|\bnull\b/.test(toMarkdown(buildCompatReport(partial))));
  ok('Đọc theo tháng chỉ có ở hợp đôi', !toMarkdown(buildReport(A)).includes('theo từng tháng'));

  /* ── AI: không gọi ra ngoài, dùng máy chủ giả ── */
  const sent = anonymousSections(run('nam', '1990-12-05', '09:30', 'Kwyzz Olpax')).map(s => s.text).join('\n');
  ok('Dữ liệu gửi AI không kèm tên, ngày, nơi sinh', !/Kwyzz|Olpax|0?5\/12\/1990|1990-12-05|Hải Phòng/i.test(sent));
  eq('Chưa có khóa', aiConfig({ AI_API_KEY: 'your-key' }), null);
  eq('Tên biến cũ', aiConfig({ MIMO_API_KEY: 'k', MIMO_BASE_URL: 'https://x/v1/', MIMO_MODEL: 'm' }), { key: 'k', baseUrl: 'https://x/v1', model: 'm' });
  let mode = 'ok'; const bodies: any[] = [];
  const server = createServer((req, res) => { let raw = ''; req.on('data', c => (raw += c)); req.on('end', () => { bodies.push(JSON.parse(raw)); res.statusCode = mode === 'ok' ? 200 : mode === 'busy' && bodies.at(-1).model === 'du-phong' ? 200 : mode === 'busy' ? 503 : 401; res.end(JSON.stringify({ choices: [{ message: { content: 'Nội dung **thử**.' } }] })); }); });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  for (const k of ['MIMO_API_KEY', 'DEEPSEEK_API_KEY']) delete process.env[k];
  Object.assign(process.env, { AI_API_KEY: 'khoa-thu', AI_BASE_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`, AI_MODEL: 'thu' });
  const written = await writeSections(B);
  eq('AI viết ba phần', [Object.keys(written.sections).sort(), written.errors], [['14', '15', '16'], []]);
  ok('Đoạn AI vào báo cáo', toMarkdown(buildReport(B, written.sections)).split('Nội dung **thử**.').length === 4);
  eq('Hỏi đáp', await answer(B, 'Mình hợp nghề nào?', [{ role: 'user', content: 'Chào' }]), 'Nội dung **thử**.');
  eq('Hỏi đáp gửi đúng vai', bodies.at(-1).messages.map((m: any) => m.role), ['system', 'user', 'user']);
  mode = 'busy'; process.env.AI_MODEL = 'thu,du-phong';
  eq('Mô hình đầu bận thì dùng mô hình sau', await answer(B, 'Chào'), 'Nội dung **thử**.');
  mode = 'fail';
  eq('Khóa sai thì báo lỗi, không làm hỏng báo cáo', (await writeSections(B)).errors.length, 3);
  delete process.env.AI_API_KEY;
  eq('Không khóa', [(await writeSections(B)).sections, (await writeSections(B)).errors.length], [{}, 1]);
  server.close();

  /* ── API ── */
  const c = new Counter(1000);
  eq('Bộ đếm lượt', [c.take('a', 3, 2, 0), c.take('a', 3, 2, 1), c.take('a', 3, 1, 2), c.take('b', 3, 1, 2), c.take('a', 3, 3, 1000)], [true, false, true, true, true]);
  const from = (ip: string) => new Request('http://x', { headers: { 'x-forwarded-for': `gia-mao-${Math.random()}, ${ip}` } });
  process.env.AI_CALLS_PER_PERSON = '4'; process.env.AI_CALLS_PER_DAY = '6';
  limitAi(from('1.1.1.1'), 3); assert.throws(() => limitAi(from('1.1.1.1'), 3), /hôm nay/); limitAi(from('2.2.2.2'), 3);
  assert.throws(() => limitAi(from('3.3.3.3'), 1), /Trang đã hết/); passed += 2;

  // Giới hạn số người mỗi máy trong một ngày
  const noon = Date.UTC(2030, 0, 1, 5), born = (day: number) => ({ day, month: 1, year: 2000, gender: 'nam' });
  const visit = (cookie: string, ip = '9.9.9.9') => new Request('http://x', { headers: { cookie: `a=b; luot=${cookie}`, 'x-forwarded-for': ip } });
  const next = (q: ReturnType<typeof takeCharts>) => /^luot=([^;]*)/.exec(q.stamp(new Response()).headers.get('set-cookie')!)![1];
  delete process.env.CHARTS_PER_DEVICE; delete process.env.VERCEL;
  assert.equal(takeCharts(visit(''), [born(1)], 0, noon).left, null);
  process.env.CHARTS_PER_DEVICE = '3';
  let jar = next(takeCharts(visit(''), [born(1)], 0, noon));
  assert.equal(chartsLeft(jar, noon), 2);
  assert.equal(takeCharts(visit(jar), [born(1)], 0, noon).left, 2);
  jar = next(takeCharts(visit(jar), [born(1), born(2)], 0, noon));
  assert.equal(chartsLeft(jar, noon), 1);
  assert.throws(() => takeCharts(visit(jar), [born(3), born(4)], 0, noon), /còn 1 lượt.*cần 2/);
  jar = next(takeCharts(visit(jar), [born(3)], 0, noon));
  assert.throws(() => takeCharts(visit(jar), [born(4)], 0, noon), /đã xem đủ 3 người/);
  assert.equal(takeCharts(visit(jar), [born(2)], 0, noon).left, 0);
  assert.equal(chartsLeft(jar, noon + 12 * 3_600_000 + 1), 3);
  assert.equal(chartsLeft('linh tinh', noon), 3);
  assert.throws(() => takeCharts(visit(jar), [born(1)], 9999, noon), /hết lượt AI/);
  process.env.CHARTS_PER_NETWORK = '2';
  for (const d of [5, 6]) takeCharts(visit('', '8.8.8.8'), [born(d)], 0, noon);
  assert.throws(() => takeCharts(visit('', '8.8.8.8'), [born(7)], 0, noon), /Mạng bạn/);
  delete process.env.CHARTS_PER_DEVICE; delete process.env.CHARTS_PER_NETWORK; passed += 12;
  const call = (body: string) => handle(async r => Response.json(parsePerson(await r.json())))(new Request('http://x', { method: 'POST', body }));
  eq('API báo lỗi nhập', (await call('{"lat":"20"}')).status, 400);
  assert.throws(() => parsePerson({ name: 'a'.repeat(81) }), /quá dài/); passed++;

  console.log(`✅ menhly-systems: ${passed} kiểm tra đạt`);
}
main().catch(e => { console.error(e.message ?? e); process.exitCode = 1; });
