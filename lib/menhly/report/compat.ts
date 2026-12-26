/** Báo cáo hợp đôi: tỷ lệ theo từng hệ, điểm mạnh, điểm cần để ý và năm tới theo tháng. */
import type { CompatResult } from '../compat';
import { DAY_MASTER } from '../data/text';
import { Doc, bar, cap, slug, stars, type Report } from './blocks';
import { numText, signOfPoint, signText } from './evidence';

const range = (lo: number, hi: number) => (lo === hi ? `${lo}` : `${lo}–${hi}`);
export function buildCompatReport(c: CompatResult): Report {
  const d = new Doc(), { a, b } = c, na = a.input.name, nb = b.input.name, missing = [a, b].filter(r => !r.input.time).map(r => r.input.name);
  const named = (s: string) => s.replace(/[Nn]gười thứ nhất/g, na).replace(/[Nn]gười thứ hai/g, nb), day = (r: typeof a) => r.battu.facts.dayMaster.stem;
  d.h(1, `Mức hợp: ${c.percent}%, ${c.label}`).p(c.low === c.high ? 'Cả hai đều có giờ sinh nên kết quả là một con số.' : `Vì chưa có giờ sinh của ${missing.join(' và ')}, kết quả nằm trong khoảng **${c.low}%–${c.high}%** tùy giờ; ${c.percent}% là mức trung bình.`)
    .warn('Tỷ lệ này là thang tự đặt để thấy mặt nào thuận, mặt nào cần học. Nó không phải xác suất ở bên nhau và không thể thay cho cách hai người đối xử với nhau.');
  const order = [...c.parts].sort((x, y) => y.score - x.score);
  d.simple(`${na} giống ${DAY_MASTER[day(a)].image}, ${nb} giống ${DAY_MASTER[day(b)].image}. Hợp nhất theo ${order[0].system}; cần để ý nhất theo ${order[order.length - 1].system}.`);
  d.h(1, 'Từng hệ nói gì').table(['Hệ', 'Trọng số', 'Mức', '', 'Cách xét'], c.parts.map(p => [p.system, `${p.weight}%`, p.low === p.high ? `${p.score}%` : `${p.score}% (${range(p.low, p.high)})`, bar(p.score, 100), p.note]));
  d.h(2, 'Điều giúp hai người gần nhau').ul(c.parts.flatMap(p => p.good.map(g => `${cap(named(g))} (${p.system}).`))).h(2, 'Điều cần học cách sống chung');
  const care = c.parts.flatMap(p => p.care.map(g => `${cap(named(g))} (${p.system}).`)); if (care.length) d.ul(care); else d.p('Không hệ nào nêu điểm vướng rõ rệt.');
  d.h(2, `Ashtakoota: ${range(c.kutaLow, c.kutaHigh)}/36`).table(['Mục', 'Điểm', 'Nói về'], c.kutas.map(k => [k.name, `${range(k.low, k.high)}/${k.max}`, k.about])).p('Bảng Yoni, Vashya và Gana có vài dị bản giữa các sách; ở đây dùng bản rút gọn phổ biến. Điểm 0 ở một mục không có nghĩa là điềm xấu.');
  d.h(1, 'Hai cách yêu');
  for (const r of [a, b]) { const venus = signOfPoint(r, 'venus'), mars = signOfPoint(r, 'mars'), soul = r.thanso.facts.soul.value; d.h(3, r.input.name).ul([venus && `Khi yêu: ${signText(venus)} (Kim Tinh ${venus}).`, mars && `Khi giận hoặc theo đuổi: ${signText(mars)} (Hỏa Tinh ${mars}).`, `Trong lòng cần: ${numText(soul).trait} (Số linh hồn ${soul}).`, `Bài học: ${numText(soul).lesson}.`]); }
  d.h(1, `Năm ${c.year} theo từng tháng`).p('Mỗi tháng gộp vận của cả hai: can chi tháng với cung phối ngẫu, tháng cá nhân, sao tháng và chuyển vận Kim, Mộc, Hỏa, Thổ. Tháng tính theo dương lịch; can chi lấy ở giữa tháng.')
    .table(['Tháng', 'Can Chi', 'Chung', na, nb, 'Nên làm'], c.months.map(m => [`${m.month}/${c.year}`, m.pillar, stars(m.score), `${m.a}/5`, `${m.b}/5`, m.advice]));
  for (const m of c.months) d.h(3, `Tháng ${m.month}: ${m.score}/5`).ul([...m.reasons.map(named), `Gợi ý: ${m.advice}`]);
  const best = [...c.months].sort((x, y) => y.a + y.b - x.a - x.b);
  d.p(`Tháng thuận nhất: ${best.slice(0, 3).map(m => m.month).sort((x, y) => x - y).join(', ')}. Tháng nên nhẹ nhàng: ${best.slice(-2).map(m => m.month).sort((x, y) => x - y).join(', ')}.`);
  d.h(1, 'Mười năm của hai người').table(['Năm', na, nb, 'Đọc chung'], c.years.map(y => { const s = y.a.stars + y.b.stars; return [`${y.year}`, stars(y.a.stars), stars(y.b.stars), Math.abs(y.a.stars - y.b.stars) >= 2 ? 'Lệch nhịp: người đang thuận đỡ người kia' : s >= 8 ? 'Cùng thuận: hợp việc lớn' : s <= 4 ? 'Cùng chậm: giữ tiền, giữ sức' : 'Đều: xây nền']; }));
  d.h(1, 'Gợi ý sống cùng').ul([`${na} cần thêm chất ${a.battu.facts.usefulGod.useful}, ${nb} cần thêm chất ${b.battu.facts.usefulGod.useful}: chọn hoạt động chung có cả hai.`, a.cuutinh.facts.batTrach.group === b.cuutinh.facts.batTrach.group ? `Hướng nhà chung: ${Object.values(a.cuutinh.facts.batTrach.good).filter(x => Object.values(b.cuutinh.facts.batTrach.good).includes(x)).join(', ')}.` : `Khác nhóm hướng nhà: giường theo hướng ${b.cuutinh.facts.batTrach.good['Diên Niên']}, bàn làm việc của ${na} theo hướng ${a.cuutinh.facts.batTrach.good['Sinh Khí']}.`, 'Mỗi tháng dành một buổi nói ba điều biết ơn và một điều mong đổi.', missing.length > 0 && `Tìm được giờ sinh của ${missing.join(' và ')} thì khoảng kết quả sẽ hẹp lại.`]);
  return { title: 'XEM HỢP ĐÔI THEO MỆNH LÝ', subtitle: `${na} và ${nb}`, fileName: `hop_doi_${slug(na)}_${slug(nb)}`, blocks: d.blocks, compact: true };
}
