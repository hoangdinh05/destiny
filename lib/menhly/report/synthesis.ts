/** Phần mở đầu, bảng tra cứu nhanh, Phần 14–16 và phụ lục. */
import { BRANCHES } from '../core/canchi';
import * as T from '../data/text';
import { SYSTEMS, SYSTEM_NAMES, type MenhlyResult } from '../engine';
import type { Area, AreaKey, MasterYear, Synthesis } from '../synth';
import { Doc, bar, cap, stars, vnDate, type Block } from './blocks';
import { extremes, numText, palaceOf, palaceText, signOfPoint, signText, starsIn } from './evidence';

/** Đoạn văn do AI viết, chèn thêm vào các phần tổng hợp (xem ai.ts). */
export type AiSections = Partial<Record<'14' | '15' | '16', string>>;
const area = (s: Synthesis, k: AreaKey): Area => s.areas.find(a => a.key === k)!;
const lines = (a: Area, n: number) => a.evidence.slice(0, n).map(e => `${cap(e.text)} (${e.system}).`).join(' ');
const topThemes = (s: Synthesis, n: number) => s.votes.slice(0, n);
const isKnown = (r: MenhlyResult) => r.input.time !== null;
const year = (y: MasterYear) => `${y.year} (${y.age} tuổi)`;
const best = (ys: MasterYear[]) => [...ys].sort((a, b) => b.score - a.score || a.year - b.year);
/** Tên theme chỉ xuất hiện trong kết luận khi có từ hai hệ trở lên */
const agreed = (s: Synthesis) => s.votes.filter(v => v.systems.length >= 2);

function yearAdvice(y: MasterYear): string {
  const base = T.YEAR_ADVICE[y.personalYear];
  return y.stars >= 4 ? `${base} Năm có đà, nên chủ động.` : y.stars <= 2 ? `${base} Giữ sức, có quỹ dự phòng, tránh ký kết vội.` : base;
}
export function tempo(y: MasterYear): string { return ['thu mình, giữ sức', 'chậm, củng cố', 'đều, làm nền', 'thuận, nên tiến', 'rất thuận, nên quyết việc lớn'][y.stars - 1]; }

export function opening(d: Doc, r: MenhlyResult, s: Synthesis) {
  const k = isKnown(r), b = r.battu.facts, dm = T.DAY_MASTER[b.dayMaster.stem], x = extremes(b.elements), u = T.ELEMENT_INFO[b.usefulGod.useful], top = topThemes(s, 5), ten = s.years.slice(0, 10), peak = best(ten);
  const now = b.luck.pillars.find(l => l.startYear <= r.input.asOf.year && r.input.asOf.year < l.endYear);
  if (k) {
    d.h(1, 'LƯU Ý TRƯỚC KHI ĐỌC').ul(['Báo cáo ghép 13 hệ thống khác nhau. Mỗi hệ là một góc nhìn, không hệ nào là sự thật tuyệt đối.', 'Điểm số và số sao là thang tự đặt để so sánh các năm với nhau, không phải xác suất.', 'Phần sức khỏe chỉ nêu xu hướng. Khi có triệu chứng, hãy đi khám.', 'Không dùng báo cáo để quyết định thay bạn về pháp lý, y tế hay đầu tư.', ...r.input.warnings]);
  } else {
    d.h(1, '⚠ ĐỌC TRƯỚC: BÁO CÁO CHƯA CÓ GIỜ SINH').p('Không có giờ sinh thì một phần kết luận chưa chắc. Thay vì đoán, báo cáo ghi rõ mức chắc của từng mục và đưa ra cả 12 khả năng.')
      .table(['Ký hiệu', 'Nghĩa'], [['✅', 'Chắc: đúng với mọi giờ sinh trong ngày'], ['🔶', 'Gần như chắc: chỉ đổi ở một khoảng giờ ngắn'], ['⏳', 'Chờ giờ sinh: xem bảng 12 kịch bản']])
      .table(['Hệ', 'Mức chắc', 'Phần phụ thuộc giờ sinh'], SYSTEMS.map(q => [SYSTEM_NAMES[q], { certain: '✅', likely: '🔶', needs_hour: '⏳' }[r[q].confidence], r[q].hourDependent.join(', ') || 'không']))
      .ul(['Điểm số là thang tự đặt để so sánh, không phải xác suất.', 'Phần sức khỏe chỉ nêu xu hướng, không thay cho khám bệnh.', ...r.input.warnings]);
  }
  d.h(1, k ? '📖 TỔNG QUAN: ĐỌC PHẦN NÀY LÀ ĐỦ HIỂU' : '🌸 PHẦN MỞ ĐẦU: ĐỌC PHẦN NÀY LÀ ĐỦ HIỂU');
  d.h(2, k ? 'A. Chân dung của bạn' : 'Bạn là ai, nói bằng một hình ảnh');
  d.p(`Hãy tưởng tượng bạn là **${dm.image}**. Bạn thường ${dm.text}.`, `Hình ảnh ấy đến từ Bát Tự: chất ${x.most[0]} chiếm ${x.most[1]}%, còn ${x.least[0]} chỉ ${x.least[1]}%. Nghĩa là phần "${T.ELEMENT_INFO[x.most[0]].much}" rất rõ, và phần "${T.ELEMENT_INFO[x.least[0]].little}" là chỗ cần nuôi thêm. ${cap(dm.care)}.`);
  const sun = signOfPoint(r, 'sun'), moon = signOfPoint(r, 'moon');
  if (sun && moon) d.p(sun === moon ? `Theo chiêm tinh Tây, cả Mặt Trời và Mặt Trăng đều ở ${sun}: bên trong và bên ngoài khá thống nhất, ${signText(sun)}.` : `Theo chiêm tinh Tây, phần bạn thể hiện (Mặt Trời ${sun}) ${signText(sun)}; phần bạn cảm (Mặt Trăng ${moon}) lại ${signText(moon)}. Hai phần này cùng là bạn.`);
  if (!k) {
    d.h(2, 'Năm điều quan trọng nhất về bạn');
    top.forEach((v, i) => d.p(`**${i + 1}. ${T.THEME_TEXT[v.code].headline}.** ${v.systems.length} hệ cùng nhắc tới điều này: ${v.systems.join(', ')}. Mặt mạnh là ${T.THEME_TEXT[v.code].strength}.`));
    d.h(2, 'Điểm mạnh của bạn').ul(top.map(v => cap(T.THEME_TEXT[v.code].strength) + '.'));
    d.h(2, 'Vài điều nên nhẹ nhàng với bản thân').ul([...top.map(v => `${cap(T.THEME_TEXT[v.code].care)}: ${T.THEME_TEXT[v.code].action}`), `${cap(T.ELEMENT_INFO[x.least[0]].little)}: ${T.ELEMENT_INFO[x.least[0]].habits}.`]);
  }
  d.h(2, k ? 'B. Câu chuyện cuộc đời' : 'Hành trình cuộc đời, nói đơn giản');
  d.ul([`Trước ${Math.round(b.luck.startAge)} tuổi: tuổi thơ, sống theo nhịp gia đình.`, ...b.luck.pillars.slice(0, 7).map(l => `${Math.round(l.startAge)}–${Math.round(l.endAge)} tuổi (${l.startYear}–${l.endYear}), vận ${l.name}: ${T.TEN_GOD_YEAR[l.stemGod]}${l.branchGod !== l.stemGod ? `; về sau ${T.TEN_GOD_YEAR[l.branchGod]}` : ''}.${l === now ? ' **Bạn đang ở đây.**' : ''}`)]);
  if (k) {
    d.h(2, 'C. Năm thời điểm đáng chú ý sắp tới').table(['Năm', 'Mức', 'Vì sao'], [...peak.slice(0, 3), ...[...ten].sort((a, c) => a.score - c.score).slice(0, 2)].sort((a, c) => a.year - c.year).map(y => [year(y), `${stars(y.stars)} ${tempo(y)}`, y.stars >= 3 ? y.good.length ? `${y.good.join(', ')} cùng thuận` : 'mức khá hơn các năm quanh đó' : y.hard.length ? `${y.hard.join(', ')} báo năm chậm` : 'thấp hơn các năm quanh đó']));
    d.h(2, 'D. Năm điều quan trọng nhất');
    top.forEach((v, i) => d.p(`**${i + 1}. ${T.THEME_TEXT[v.code].headline}.** ${v.systems.length} hệ cùng nhắc: ${v.systems.join(', ')}. Mạnh ở chỗ ${T.THEME_TEXT[v.code].strength}; cần để ý ${T.THEME_TEXT[v.code].care}. ${T.THEME_TEXT[v.code].action}`));
  }
  d.h(2, 'Gia đình').p(lines(area(s, 'gia_dinh'), 3)).h(2, 'Tình cảm').p(lines(area(s, 'tinh_cam'), 3), `Những năm có nhiều dấu hiệu gặp gỡ, gắn bó: ${s.years.filter(y => y.romance.length >= 2).slice(0, 4).map(y => `${y.year} (${y.romance.join(', ')})`).join('; ') || 'rải đều, không dồn vào năm nào'}.`)
    .h(2, 'Tiền bạc').p(lines(area(s, 'tai_loc'), 3)).h(2, 'Sức khỏe').p(`${lines(area(s, 'suc_khoe'), 2)} Đây là xu hướng để chăm mình, không phải chẩn đoán.`).h(2, 'Con đường phù hợp').p(`Nhóm nghề hợp với chất cần bổ sung: ${u.jobs}. ${lines(area(s, 'su_nghiep'), 4).replace(/^.*?\)\. /, '')}`);
  d.h(2, k ? 'Lời cuối phần tổng quan' : 'Vài điều nên nhớ').ul([`Năm nên chủ động nhất trong mười năm tới: ${peak.slice(0, 2).map(year).join(' và ')}.`, `Bổ sung chất ${b.usefulGod.useful}: ${u.habits}.`, top[0] && T.THEME_TEXT[top[0].code].action, k ? 'Đối chiếu Phần 14.1 với những gì đã xảy ra để biết hệ nào đáng tin với riêng bạn.' : 'Nếu tìm được giờ sinh (hỏi người nhà, giấy khai sinh, sổ của bệnh viện), hãy lập lại báo cáo.']);

  d.h(1, '📋 MỤC LỤC').ul(['Phần 1. Bát Tự', 'Phần 2. Tử Vi', 'Phần 3. Chiêm tinh Tây', 'Phần 4. Vệ Đà', 'Phần 5. Nhân tướng', 'Phần 6. Thần số', 'Phần 7. Human Design', 'Phần 8. Kinh Dịch', 'Phần 9. Kỳ Môn', 'Phần 10. Gene Keys', 'Phần 11. Cửu Tinh và Bát Trạch', 'Phần 12. Maya', 'Phần 13. Thất Chính Tứ Dư', 'Phần 14. Tổng hợp chéo', 'Phần 15. Theo từng khía cạnh', 'Phần 16. Khuyến nghị', !k && 'Phụ lục A. Thu hẹp giờ sinh']);
  const hd = r.hd.facts, v = r.veda.facts, q = r.dich.facts, km = r.kymon.facts.board, tv = palaceOf(r, 'Mệnh'), wait = '⏳ chờ giờ sinh';
  d.h(1, '⚡ BẢNG TRA CỨU NHANH').table(['Hệ', 'Của bạn'], [
    ['Bát Tự', `${b.pillars.map(p => p.name).join(' · ')}; thân ${b.strength.label}; dụng thần ${b.usefulGod.useful}`], ['Tử Vi', tv ? `Mệnh ${tv.branchName}, ${starsIn(tv).join(', ')}; ${r.tuvi.facts.chart!.cucName}` : wait],
    ['Chiêm tinh Tây', `Mặt Trời ${sun ?? 'sát ranh giới'}; Mặt Trăng ${moon ?? 'sát ranh giới'}; Cung Mọc ${r.tay.facts.ascendant?.sign ?? wait}`], ['Vệ Đà', v.moonNakshatra ? `Mặt Trăng ${v.moonNakshatra.name} ${v.moonNakshatra.pada}; Lagna ${v.lagna?.sign ?? 'cần nơi sinh'}` : `Mặt Trăng ${[...new Set(v.moonWindows.map(w => w.value.nakshatra))].join(' hoặc ')}`],
    ['Nhân tướng', r.nhantuong.facts.given ? `${r.nhantuong.facts.readings.length} nét đã nhập` : 'chưa nhập mô tả'], ['Thần số', `Chủ đạo ${r.thanso.facts.lifePath.value}; sứ mệnh ${r.thanso.facts.expression.value}; linh hồn ${r.thanso.facts.soul.value}`],
    ['Human Design', `${hd.type?.name ?? [...new Set(hd.typeWindows.map(w => w.value))].join(' hoặc ')}; hồ sơ ${hd.profile ?? [...new Set(hd.profileWindows.map(w => w.value))].join(' hoặc ')}`], ['Kinh Dịch', q.natal ? `${q.natal.main.name}, hào ${q.natal.line}, biến ${q.natal.changed.name}` : `Nửa trên ${q.upper.name}; ${wait}`],
    ['Kỳ Môn', km ? `Hướng ${km.self.direction}, cửa ${km.self.door}` : wait], ['Gene Keys', r.genekeys.facts.keys.map(g => g.key ?? g.options.join('/')).join(' · ')], ['Cửu Tinh', `${r.cuutinh.facts.yearStar.name}; cung phi ${r.cuutinh.facts.batTrach.name}`], ['Maya', r.maya.facts.traditional.name],
    ['Thất Chính', r.thatchinh.facts.life ? `Mệnh ${r.thatchinh.facts.life.branch}, chủ ${r.thatchinh.facts.life.ruler}` : wait],
  ]);
  if (k) d.h(1, 'DỮ LIỆU NỀN').table(['Mục', 'Giá trị'], [['Dương lịch', `${r.input.day}/${r.input.month}/${r.input.year}, ${String(r.input.time!.hour).padStart(2, '0')}:${String(r.input.time!.minute).padStart(2, '0')} (múi giờ ${r.input.tz >= 0 ? '+' : ''}${r.input.tz})`], ['Âm lịch', `${r.lunar.day}/${r.lunar.month}${r.lunar.leap ? ' nhuận' : ''} năm ${r.lunar.yearName}`], ['Giờ', BRANCHES[r.input.hourBranch!]], ['Nơi sinh', r.input.place?.name ?? 'không nhập'], ['Ngày xem', vnDate(`${r.input.asOf.year}-${String(r.input.asOf.month).padStart(2, '0')}-${String(r.input.asOf.day).padStart(2, '0')}`)]]);
}

const TRUST: [string, string][] = [
  ['Tính cách gốc, chất thiếu và thừa', 'Bát Tự, Thần số'], ['Từng lĩnh vực (nghề, tiền, hôn nhân)', 'Tử Vi, Chiêm tinh Tây (khi có giờ sinh)'], ['Thời điểm trong vài tháng', 'Chuyển vận Chiêm tinh Tây, năm cá nhân'], ['Chặng dài mười năm', 'Đại vận Bát Tự, đại vận Vệ Đà, đại hạn Tử Vi'],
  ['Cách ra quyết định', 'Human Design'], ['Chuyển hóa bên trong', 'Gene Keys, Kinh Dịch, Maya'], ['Hướng nhà, chỗ ngồi', 'Bát Trạch, Kỳ Môn'],
];
const aiBlock = (d: Doc, text?: string) => {
  if (!text) return;
  d.h(2, 'Luận giải mở rộng (do AI viết từ số liệu ở trên)');
  d.blocks.push(...markdownBlocks(text), { t: 'note', tone: 'warn', text: 'Đoạn trên do AI diễn đạt lại. Nếu có chỗ khác với bảng số liệu, hãy tin bảng số liệu.' });
};
/** Đổi Markdown đơn giản của AI thành khối: gạch đầu dòng, tiêu đề, đoạn văn. */
export function markdownBlocks(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.split('\n')) {
    const l = raw.trim(), last = out[out.length - 1];
    if (!l || /^[-*_]{3,}$/.test(l)) continue;
    const item = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (/^#+\s/.test(l)) out.push({ t: 'h', level: 3, text: l.replace(/^#+\s*/, '').replace(/\*\*/g, '') });
    else if (item) { if (last?.t === 'ul') last.items.push(item[1]); else out.push({ t: 'ul', items: [item[1]] }); }
    else out.push({ t: 'p', text: l });
  }
  return out;
}

export function part14(d: Doc, r: MenhlyResult, s: Synthesis, ai?: string) {
  const k = isKnown(r), top = agreed(s), ten = s.years.slice(0, 10), later = s.years.slice(10), hd = r.hd.facts, b = r.battu.facts, x = extremes(b.elements);
  d.part(14, 'TỔNG HỢP CHÉO 13 HỆ THỐNG').simple(`Nếu mỗi hệ là một người bạn đứng ở một góc phòng kể về bạn, phần này xem họ đồng ý ở đâu và cãi nhau ở đâu. Điều được nhiều hệ nhắc nhất: ${top.slice(0, 3).map(v => v.label.toLowerCase()).join('; ')}.`);
  d.table(['Ký hiệu', 'Nghĩa là', 'Cách dùng'], [['⭐⭐⭐', 'Từ 7 hệ cùng chỉ về', 'Đáng cân nhắc khi lên kế hoạch'], ['⭐⭐', '4 đến 6 hệ', 'Nên lưu ý'], ['⭐', '2 đến 3 hệ', 'Gợi ý để tự kiểm chứng']]);
  if (!k) d.warn(`Mới có ${s.votingSystems}/13 hệ đủ dữ liệu để bỏ phiếu. Các hệ còn lại chờ giờ sinh hoặc mô tả nhân tướng.`);
  d.h(2, `14.0. Bảng 20 năm ${ten[0].year}–${s.years[s.years.length - 1].year}`).table(['Năm (tuổi)', 'Can Chi', 'Năm cá nhân', 'Hệ báo thuận', 'Hệ báo chậm', 'Xu hướng'], s.years.map(y => [year(y), y.name, `${y.personalYear}`, y.good.join(', ') || '–', y.hard.join(', ') || '–', `${stars(y.stars)} ${tempo(y)}`]))
    .p('Ba năm đầu tính nặng các hệ ngắn hạn (chuyển vận, năm cá nhân, sao năm); về sau tính nặng các hệ dài hạn (đại vận). Số sao chỉ so sánh các năm của riêng bạn với nhau.');
  d.h(2, '14.1. Các cột mốc đã qua, để bạn tự đối chiếu');
  if (s.past.length) d.p('Đọc lại các năm dưới đây và tự chấm: đúng, gần đúng hay sai. Hệ nào đúng nhiều với bạn thì nên nghe nhiều hơn.').table(['Năm (tuổi)', 'Dấu hiệu', 'Bạn tự ghi'], s.past.map(p => [`${p.year} (${p.age})`, p.events.join('; '), '']));
  else d.p('Chưa có đủ năm đã qua để đối chiếu.');
  d.h(2, '14.2. Mười năm tới, từng năm một');
  for (const y of ten) d.h(3, `Năm ${year(y)}: ${tempo(y)} ${stars(y.stars)}`).ul([...y.notes.map(n => `**${n.system}** (${n.score}/5): ${n.note}.`), y.romance.length > 0 && `**Duyên**: ${y.romance.join(', ')}.`, `**Nên làm**: ${yearAdvice(y)}`]);
  d.h(2, '14.3. Mười năm sau đó').p(`Càng xa càng ít chắc. Các năm khá hơn: ${best(later).slice(0, 3).map(year).join(', ')}. Các năm nên giữ sức: ${best(later).slice(-2).map(year).join(', ')}.`).table(['Năm', 'Mốc'], s.milestones.map(m => [`${m.year} (${m.age} tuổi)`, m.text]));
  const luck = [...b.luck.pillars].filter(l => l.endYear > r.input.asOf.year).sort((a, c) => c.score - a.score || a.startYear - c.startYear);
  d.h(2, '14.4. Tuổi đỉnh').p(`Theo Bát Tự, chặng mười năm thuận nhất từ nay là vận ${luck[0].name}, khoảng ${Math.round(luck[0].startAge)}–${Math.round(luck[0].endAge)} tuổi (${luck[0].startYear}–${luck[0].endYear}), mức ${luck[0].score}/5.`, `Trong 20 năm tới, ba năm có điểm cao nhất: ${best(s.years).slice(0, 3).map(year).join(', ')}.`, new Set(luck.map(l => l.score)).size <= 2 && 'Các vận chênh nhau không nhiều: đời bạn đi đều, không dồn vào một đỉnh duy nhất.');
  d.h(2, '14.5. Bảng đồng thuận').table(['Chủ đề', 'Số hệ', '', 'Các hệ', 'Độ tin'], s.votes.map(v => [v.label, `${v.systems.length}`, bar(v.systems.length, 13), v.systems.join(', '), v.stars ? stars(v.stars) : 'một hệ, chưa đủ']))
    .p('Mỗi hệ nêu từ một đến bốn chủ đề trong danh sách mười chủ đề, nên hai ba hệ trùng nhau có thể chỉ là ngẫu nhiên. Từ bốn hệ trở lên mới đáng để ý.');
  const sat = r.tay.facts.returns.find(q => q.planet === 'Thổ Tinh'), jup = r.tay.facts.returns.find(q => q.planet === 'Mộc Tinh');
  d.h(2, '14.6. Sao Thổ trở về').p(sat ? `Sao Thổ quay lại vị trí lúc sinh vào ${sat.dates.map(vnDate).join(', ')} (khoảng ${sat.age} tuổi). Đây là lúc người ta thường chốt lại nghề, nơi ở, cam kết. Chuẩn bị: bớt nợ, chọn một hướng chính, chăm sức khỏe trước đó một năm.` : 'Không có mốc nào trong khoảng đang xét.', jup && `Sao Mộc trở về lần gần nhất: ${jup.dates.map(vnDate).join(', ')}, hợp để học, mở rộng, đi xa.`);
  d.h(2, '14.7. Khi các hệ nói khác nhau').table(['Muốn biết', 'Nên ưu tiên'], TRUST);
  const split = ten.filter(y => y.good.length && y.hard.length);
  if (split.length) d.ul(split.slice(0, 5).map(y => `${y.year}: ${y.good.join(', ')} báo thuận còn ${y.hard.join(', ')} báo chậm. Nên tiến ở việc đã chuẩn bị, tránh mở thêm việc mới.`));
  d.h(2, '14.8. Những chỗ kéo co bên trong');
  if (s.tensions.length) d.table(['Cặp', 'Một bên', 'Bên kia', 'Cách sống chung'], s.tensions.map(t => [t.title, t.a, t.b, t.advice])); else d.p('Không có cặp đối lập nào được từ hai hệ trở lên cùng xác nhận ở cả hai phía.');
  d.h(2, '14.9. Bóng tối cần nhìn thẳng').ul([...top.slice(0, 3).map(v => `${cap(T.THEME_TEXT[v.code].care)} (mặt trái của "${v.label.toLowerCase()}").`), ...r.genekeys.facts.keys.slice(0, 2).map(g => g.key !== null && `Khóa ${g.key}: ${g.shadow}.`), hd.type && `Dấu hiệu đi lệch theo Human Design: ${hd.type.notSelf}.`, `${x.most[0]} nhiều: ${T.ELEMENT_INFO[x.most[0]].much}.`]);
  const pt = palaceOf(r, 'Phu Thê'), venus = signOfPoint(r, 'venus'), moon = signOfPoint(r, 'moon');
  d.h(2, '14.10. Người bạn đời sẽ thấy bạn thế nào').ul([venus && `Khi yêu, bạn ${signText(venus)} (Kim Tinh ${venus}).`, moon && `Lúc mệt, bạn cần được đối xử như một người ${signText(moon)} (Mặt Trăng ${moon}).`, pt && `Người hợp với bạn: ${palaceText(pt, 'love')} (Tử Vi, cung Phu Thê).`, `Điều bạn mong mà hay không nói: được ${numText(r.thanso.facts.soul.value).trait} (Số linh hồn).`, hd.defined.includes('Cảm Xúc') ? 'Đừng bắt bạn trả lời ngay lúc nóng; hãy hỏi lại sau một đêm (Human Design).' : hd.open.includes('Cảm Xúc') && 'Bạn dễ hấp thụ cảm xúc của người kia, nên cần khoảng riêng sau khi cãi nhau (Human Design).']);
  d.h(2, '14.11. Tài năng ẩn').ul([`Số lặp nhiều trong tên (${r.thanso.facts.hiddenPassion.join(', ')}): ${r.thanso.facts.hiddenPassion.map(n => numText(n).trait).join('; ')}.`, ...r.genekeys.facts.keys.slice(0, 2).map(g => g.key !== null && `${g.gift}: món quà của khóa ${g.key}.`), ...b.spiritStars.filter(q => q.foundIn.length && ['Văn Xương', 'Hoa Cái', 'Tướng Tinh', 'Dịch Mã', 'Khôi Cương'].includes(q.name)).map(q => `${q.name}: ${T.SPIRIT[q.name]}.`), ...r.veda.facts.yogas.slice(0, 2).map(y => `${y.name} (Vệ Đà): ${y.reason}.`)]);
  d.h(2, '14.12. Khi nào nên xem lại').ul([!k && 'Ngay khi biết giờ sinh.', 'Sau mỗi sinh nhật: đổi hồi quy Mặt Trời, tuổi và nhà được kích hoạt.', ...b.luck.pillars.filter(l => l.startYear > r.input.asOf.year).slice(0, 1).map(l => `Khi vào đại vận ${l.name}, năm ${l.startYear}.`), 'Sau một biến cố lớn: so lại với bảng 14.0 để biết hệ nào ứng với bạn.']);
  aiBlock(d, ai);
  d.h(2, '📌 TÓM TẮT PHẦN 14');
  d.blocks.push({ t: 'note', tone: 'summary', text: `Đồng thuận mạnh nhất: ${top.slice(0, 3).map(v => `${v.label.toLowerCase()} (${v.systems.length} hệ)`).join(', ')}. Năm nên tiến: ${best(ten).slice(0, 2).map(year).join(', ')}. Năm nên giữ sức: ${best(ten).slice(-1).map(year).join('')}.` });
}

const AREA_TIPS: Record<AreaKey, (r: MenhlyResult) => string[]> = {
  tinh_cach: r => [`Hình ảnh gốc: ${T.DAY_MASTER[r.battu.facts.dayMaster.stem].care}.`, `Bài học số chủ đạo: ${numText(r.thanso.facts.lifePath.value).lesson}.`],
  su_nghiep: r => [`Ưu tiên môi trường có chất ${r.battu.facts.usefulGod.useful}: ${T.ELEMENT_INFO[r.battu.facts.usefulGod.useful].jobs}.`, r.hd.facts.type ? `Khi nhận việc: ${r.hd.facts.type.strategy.toLowerCase()}.` : 'Thử việc ngắn trước khi cam kết dài.', 'Mỗi năm có một sản phẩm hoặc chứng chỉ đưa ra được cho người khác xem.'],
  tai_loc: r => ['Giữ quỹ dự phòng bằng 3 đến 6 tháng chi tiêu.', r.battu.facts.tenGodGroups['Tài'] < 10 ? 'Tài mỏng trong lá số: thu nhập từ chuyên môn chắc hơn là đầu cơ.' : 'Có duyên với tiền: đặt quy tắc chi trước khi tiền về.', 'Không vay để đầu tư trong các năm có xu hướng chậm ở Phần 14.0.'],
  tinh_cam: r => [`Nói thẳng nhu cầu: ${numText(r.thanso.facts.soul.value).lesson}.`, 'Quen đủ bốn mùa trước khi quyết định lớn.', 'Có người cụ thể thì dùng mục xem hợp đôi để so hai lá số.'],
  gia_dinh: () => ['Đặt một lịch cố định để gọi hoặc về nhà.', 'Tách chuyện giúp tiền và chuyện thương nhau.'],
  suc_khoe: r => { const x = extremes(r.battu.facts.elements); return [`Nuôi chất ${x.least[0]}: ${T.ELEMENT_INFO[x.least[0]].habits}.`, `Giảm quá tải chất ${x.most[0]}: để ý ${T.ELEMENT_INFO[x.most[0]].organs}.`, 'Khám tổng quát hằng năm. Báo cáo này không chẩn đoán bệnh.']; },
  hoc_van: r => [r.battu.facts.tenGodGroups['Ấn'] >= 28 ? 'Bạn đã nạp nhiều; cứ học một phần thì làm một phần.' : 'Tìm một người thầy hoặc một nhóm học cố định.', 'Dạy lại cho người khác là cách nhớ lâu nhất.'],
  tinh_than: r => [`Quẻ trên ${r.dich.facts.upper.name}: ${r.dich.facts.upper.trait}; dành thời gian cho phần này.`, 'Viết ba dòng mỗi tối: điều đã làm, điều biết ơn, điều buông.'],
};
export function part15(d: Doc, r: MenhlyResult, s: Synthesis, ai?: string) {
  d.part(15, 'THEO TỪNG KHÍA CẠNH CUỘC ĐỜI').simple('Phần này gom những gì các hệ nói về cùng một lĩnh vực. Mức trên thang 10 cho biết lĩnh vực nào đang có nhiều chỗ dựa hơn trong lá số, không phải lời hứa về kết quả.');
  d.table(['Khía cạnh', 'Mức', ''], s.areas.map(a => [a.title, `${a.level}/10`, bar(a.level, 10)]));
  for (const a of s.areas) {
    d.sub(`${a.title} (${a.level}/10)`).table(['Hệ', 'Nói gì'], a.evidence.map(e => [e.system, cap(e.text)]));
    if (a.key === 'tinh_cam') d.p(`Các năm có dấu hiệu duyên: ${s.years.filter(y => y.romance.length).slice(0, 8).map(y => `${y.year} (${y.romance.join(', ')})`).join('; ') || 'không nổi bật năm nào'}.`);
    d.ul(AREA_TIPS[a.key](r));
  }
  aiBlock(d, ai);
  const order = [...s.areas].sort((a, b) => b.level - a.level);
  d.summary(`Có nhiều chỗ dựa nhất: ${order.slice(0, 2).map(a => a.title.toLowerCase()).join(', ')}. Cần chăm thêm: ${order.slice(-2).map(a => a.title.toLowerCase()).join(', ')}.`);
}

export function part16(d: Doc, r: MenhlyResult, s: Synthesis, ai?: string) {
  const u = r.battu.facts.usefulGod, e = T.ELEMENT_INFO[u.useful], ten = s.years.slice(0, 10), low = [...ten].sort((a, b) => a.score - b.score).slice(0, 3).sort((a, b) => a.year - b.year), bt = r.cuutinh.facts.batTrach, now = r.input.asOf.year;
  d.part(16, 'KHUYẾN NGHỊ').simple('Nếu chỉ làm ba việc sau khi đọc xong, hãy làm ba việc đầu tiên ở mục "Nên làm".');
  d.sub('Nên làm').ul([...agreed(s).slice(0, 4).map(v => T.THEME_TEXT[v.code].action), `Bổ sung chất ${u.useful}: ${e.habits}.`, `Hướng bàn làm việc: ${bt.good['Sinh Khí']} (Bát Trạch) hoặc ${e.direction} (Bát Tự).`, `Màu dùng thường: ${e.colors}.`]);
  d.sub('Nên tránh').ul([...agreed(s).slice(0, 3).map(v => `Để thói quen "${T.THEME_TEXT[v.code].care}" kéo dài.`), `Môi trường quá nhiều chất ${u.unfavorable.join(' và ')}: ${u.unfavorable.map(q => T.ELEMENT_INFO[q].much).join('; ')}.`, r.hd.facts.type && `Quyết định khi đang ${r.hd.facts.type.notSelf}.`, 'Bỏ nhiều tiền cho lễ giải hạn, vật phẩm phong thủy hay lời hứa đổi số.']);
  d.sub('Hóa giải các năm chậm').table(['Năm', 'Hệ báo chậm', 'Chuẩn bị'], low.map(y => [year(y), y.hard.join(', ') || 'điểm chung thấp hơn các năm khác', `Dự phòng tiền từ ${y.year - 1}; khám sức khỏe; giảm việc mới. ${T.YEAR_ADVICE[y.personalYear]}`]));
  d.sub('Chiến lược sống').table(['Chặng', 'Trọng tâm'], [[`${now}–${now + 2}`, `${best(ten.slice(0, 3))[0].year} là năm nên đẩy việc chính. ${T.YEAR_ADVICE[ten[0].personalYear]}`], [`${now + 3}–${now + 6}`, `Củng cố thứ đã chạy được; ${best(ten.slice(3, 7))[0].year} là năm có đà hơn cả.`], [`${now + 7}–${now + 9}`, `${best(ten.slice(7))[0].year} hợp để chốt hướng dài hạn.`], ['Dài hạn', cap(agreed(s).slice(0, 2).map(v => T.THEME_TEXT[v.code].strength).join('; '))]]);
  aiBlock(d, ai);
  d.summary(`Giữ một hướng chính, bổ sung chất ${u.useful}, tiến mạnh vào ${best(ten).slice(0, 2).map(y => y.year).join(' và ')}, giữ sức vào ${low.map(y => y.year).join(', ')}.`);
  d.h(1, 'LỜI KẾT').p(`Lá số cho biết bạn được trao những gì, không cho biết bạn sẽ làm gì với chúng. Hãy giữ lại điều giúp bạn sống tốt hơn và bỏ qua phần còn lại.`);
}

export function appendixHours(d: Doc, r: MenhlyResult) {
  d.h(1, 'PHỤ LỤC A. ĐỐI CHIẾU ĐỂ THU HẸP GIỜ SINH').p('Cách dùng: hỏi người nhà bạn sinh sáng, trưa, chiều hay đêm; sau đó so các dòng còn lại. Dòng nào giống bạn ở nhiều cột nhất là ứng viên tốt. Cách này chỉ để tham khảo, giấy tờ vẫn đáng tin hơn.');
  d.table(['Giờ sinh', 'Mệnh (Tử Vi)', 'Người ngoài thấy bạn (Cung Mọc)', 'Hồ sơ Human Design', 'Trụ giờ', 'Quẻ', 'Đại hạn hiện tại'], BRANCHES.map((b, i) => {
    const tv = r.tuvi.scenarios[i].patch, asc = r.tay.scenarios[i].patch.ascendant?.replace(/ \d.*/, '') ?? null;
    return [`${b} (${r.tuvi.scenarios[i].hourRange})`, palaceText(tv.palaces[0], 'self'), asc ? `${asc}: ${signText(asc)}` : 'cần nơi sinh', r.hd.scenarios[i].patch.profile, r.battu.scenarios[i].patch.pillar, r.dich.scenarios[i].patch.name, tv.palaces[tv.currentDecade] ? T.PALACE_ABOUT[tv.palaces[tv.currentDecade].name] : '–'];
  }));
  d.h(2, 'Câu hỏi giúp nhớ lại').ul(['Lúc sinh trời sáng hay tối? Mẹ vào viện từ khi nào?', 'Có ai trong nhà nhớ bữa ăn, ca trực, chương trình truyền hình lúc đó không?', 'Giấy khai sinh, sổ khám thai, giấy chứng sinh có ghi giờ không?', 'Những năm đổi trường, đổi nhà, mất người thân có khớp với đại hạn ở cột cuối không?']);
}
