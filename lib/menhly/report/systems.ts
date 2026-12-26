/** Phần 1–13: mỗi hệ một phần. Lời văn theo mẫu cố định, số liệu lấy từ facts. */
import { BRANCHES } from '../core/canchi';
import * as T from '../data/text';
import type { MenhlyResult } from '../engine';
import { FACE_TRAITS } from '../systems/nhantuong';
import { BRIGHT_NAMES, isDisputed, smallStars, type TuviPalace, type TuviStar } from '../systems/tuvi';
import { Doc, bar, cap, list, vnDate } from './blocks';
import { extremes, nakText, numText, palaceText, signText, starsIn } from './evidence';

const OK = '✅', MOST = '🔶', WAIT = '⏳';
const known = (r: MenhlyResult) => r.input.time !== null;
const windowsText = (w: { from: string; to: string; value: string }[]) => (w.length === 1 ? w[0].value : w.map(x => `${x.value} (${x.from}–${x.to})`).join('; '));
const star = (s: TuviStar) => `${s.name}${s.bright ? ` (${BRIGHT_NAMES[s.bright]})` : ''}${s.hoa ? ` Hóa ${s.hoa}` : ''}`;

function part1(d: Doc, r: MenhlyResult) {
  const b = r.battu.facts, dm = T.DAY_MASTER[b.dayMaster.stem], x = extremes(b.elements), k = known(r), u = b.usefulGod;
  d.part(1, 'BÁT TỰ TỨ TRỤ').simple(`Bát Tự đổi năm, tháng, ngày, giờ sinh thành bốn cặp chữ rồi xem năm chất Mộc, Hỏa, Thổ, Kim, Thủy cân hay lệch. Bạn là ${dm.image}: ${dm.text}. ${cap(dm.care)}.`);
  if (!k) d.warn(`${OK} Ba trụ năm, tháng, ngày đã chắc. ${WAIT} Trụ giờ và các con số phần trăm sẽ đổi khi có giờ sinh; bảng 12 kịch bản ở cuối phần cho biết đổi thế nào.`);
  d.sub('Các trụ').table(['Trụ', 'Can Chi', 'Nạp âm', 'Thập thần của can', 'Can ẩn trong chi', 'Vòng trường sinh'], b.pillars.map(p => [{ year: 'Năm', month: 'Tháng', day: 'Ngày', hour: 'Giờ' }[p.key], p.name, p.nayin, p.tenGod, p.hidden.map(h => `${h.stemName} (${h.tenGod})`).join(', '), p.lifeStage]));
  d.p(`Ngày sinh nằm giữa tiết ${b.solarTerm.previous} (${vnDate(b.solarTerm.previousAt)}) và ${b.solarTerm.next} (${vnDate(b.solarTerm.nextAt)}); trụ tháng tính theo tiết khí chứ không theo tháng âm lịch.`);
  d.sub('Nhật chủ: bạn là ai').p(`Can ngày là **${b.dayMaster.stem} ${b.dayMaster.element}** (${b.dayMaster.yinYang}), hình ảnh ${dm.image}. Người thuộc nhóm này thường ${dm.text}. Điều cần để ý: ${dm.care}.`);
  d.sub('Ngũ hành').table(['Hành', 'Tỷ lệ', '', 'Gợi ý'], Object.entries(b.elements).map(([e, v]) => { const i = T.ELEMENT_INFO[e as keyof typeof T.ELEMENT_INFO]; return [e, `${v}%`, bar(v, 50), v >= 28 ? `Nhiều: ${i.much}` : v < 10 ? `Ít: ${i.little}` : 'Vừa phải']; }));
  d.p(`${x.most[0]} chiếm nhiều nhất, ${x.least[0]} ít nhất. Tỷ lệ này tính theo can lộ, can ẩn và mùa sinh; mỗi trường phái có cách cân hơi khác nhau nên đừng đọc như số đo tuyệt đối.`);
  d.sub('Thân vượng hay nhược, và dụng thần').p(`Phe trợ giúp nhật chủ (Tỷ Kiếp và Ấn) chiếm ${b.strength.support}%, theo mùa ở thế "${b.strength.seasonal}". Kết luận: thân **${b.strength.label}**. ${b.strength.note}`,
    `Dụng thần (chất nên bổ sung): **${u.useful}**. Hỷ thần (chất hỗ trợ): **${u.favorable}**. Nên bớt: ${list(u.unfavorable)}. Lý do: ${u.method}.`);
  const i = T.ELEMENT_INFO[u.useful], f = T.ELEMENT_INFO[u.favorable];
  d.ul([`Hướng: ${i.direction}; phụ: ${f.direction}`, `Màu: ${i.colors}; phụ: ${f.colors}`, `Nhóm nghề: ${i.jobs}`, `Thói quen: ${i.habits}`]);
  d.sub('Thập thần: các mối quan hệ trong lá số').table(['Nhóm', 'Tỷ lệ', 'Nói về', 'Với bạn'], Object.entries(b.tenGodGroups).map(([g, v]) => [g, `${v}%`, T.GOD_GROUPS[g].meaning, v >= 28 ? T.GOD_GROUPS[g].much : v < 10 ? T.GOD_GROUPS[g].little : 'vừa phải, dùng được khi cần']));
  d.sub('Hợp, xung, hình, hại');
  if (b.relations.length) d.table(['Loại', 'Giữa', 'Chi tiết'], b.relations.map(q => [q.type, q.between, q.detail])).p('Hợp là lực kéo lại gần, xung là lực đẩy cho chuyển động. Trụ ngày là bản thân và hôn nhân, trụ tháng là cha mẹ và công việc, trụ năm là gốc gia đình, trụ giờ là con cái và về sau.');
  else d.p('Các trụ không có hợp, xung đáng kể: nền khá yên, biến động chủ yếu đến từ năm vận.');
  d.sub('Thần sát').table(['Sao', 'Tính theo', 'Có ở trụ', 'Ý nghĩa'], b.spiritStars.filter(s => s.foundIn.length).map(s => [s.name, s.basis, s.foundIn.join(', '), T.SPIRIT[s.name] ?? '']))
    .p(`Không có trong trụ, sẽ được kích hoạt khi gặp năm mang chi hoặc can này: ${b.spiritStars.filter(s => !s.foundIn.length).map(s => `${s.name} (${s.targets.join(', ')})`).join('; ') || 'không có'}. Thần sát chỉ là gia vị, không quyết định thay ngũ hành.`);
  d.sub('Tình cảm trong Bát Tự').p(`Sao phối ngẫu của bạn là ${b.marriage.spouseStars.join(' và ')}. ${b.marriage.spouseStarAt.length ? `Vị trí: ${b.marriage.spouseStarAt.join('; ')}.` : 'Sao này không lộ trong các trụ đã biết, nên duyên thường đến theo đại vận hoặc năm vận.'} Cung phối ngẫu là chi ngày ${b.marriage.spousePalace}.`);
  d.sub('Đại vận mười năm').p(`Vận đi ${b.luck.forward ? 'thuận' : 'nghịch'}, bắt đầu khoảng ${b.luck.startAge} tuổi (${vnDate(b.luck.startDate)}).${k ? '' : ` ${MOST} Mốc này có thể lệch vài tháng vì chưa biết giờ sinh.`}`)
    .table(['Đại vận', 'Tuổi', 'Năm', 'Thập thần', 'Mức', 'Gợi ý'], b.luck.pillars.map(l => [l.name, `${Math.round(l.startAge)}–${Math.round(l.endAge)}`, `${l.startYear}–${l.endYear}`, `${l.stemGod} / ${l.branchGod}`, `${l.score}/5`, T.TEN_GOD_YEAR[l.stemGod] ?? '']));
  if (!k) d.sub(`Mười hai trụ giờ có thể có ${WAIT}`).table(['Giờ sinh', 'Trụ giờ', 'Thập thần', 'Thân', 'Dụng thần', 'Cân bằng', 'Điểm riêng'], r.battu.scenarios.map(s => [`${BRANCHES[s.branch]} (${s.hourRange})`, s.patch.pillar, `${s.patch.stemGod}; ẩn ${s.patch.hiddenGods.join(', ')}`, s.patch.strength.label, s.patch.usefulGod.useful, `${s.patch.score}/5`, [...s.patch.relations.map(q => `${q.type} ${q.detail}`), ...(s.patch.changedPillars ? [`trụ tháng thành ${s.patch.changedPillars.month}`] : [])].slice(0, 3).join('; ') || 'yên']));
  d.summary(`${cap(dm.image)}, thân ${b.strength.label}, ${x.most[0]} mạnh và ${x.least[0]} yếu. Cần thêm ${u.useful}, được ${u.favorable} hỗ trợ. ${!k ? `Trong 12 giờ, dụng thần ${new Set(r.battu.scenarios.map(s => s.patch.usefulGod.useful)).size === 1 ? 'không đổi nên kết luận này khá chắc' : 'có thể đổi nên đây là kết luận tạm'}.` : ''}`);
}

const smallNames = (names: string[], lunarYear: number) => names.map(n => (isDisputed(n, lunarYear) ? `${n}*` : n)).join(', ') || '–';
const DISPUTED_NOTE = 'Dấu * là sao mà các nguồn an khác nhau, nên không dùng để luận.';
/** Lời đọc một cung; trang web dùng lại khi bấm vào cung trên lá số. */
export function palaceReading(p: TuviPalace): string {
  const field = ({ 'Quan Lộc': 'work', 'Tài Bạch': 'money', 'Điền Trạch': 'money', 'Phu Thê': 'love' } as const)[p.name as 'Quan Lộc'] ?? 'self';
  const minor = T.notableStars(p.name, [...p.minor.map(s => s.name), ...p.others]), hoa = [...p.major, ...p.minor].filter(s => s.hoa).map(s => `${s.name} Hóa ${s.hoa}: ${T.HOA_TEXT[s.hoa!]}`);
  return `${p.major.length ? '' : 'Cung không có chính tinh nên đọc theo sao cung đối diện. '}${cap(palaceText(p, field))}.${hoa.length ? ` ${hoa.join('; ')}.` : ''}${minor.length ? ` Đáng chú ý: ${minor.join('; ')}.` : ''}`;
}
function part2(d: Doc, r: MenhlyResult) {
  const t = r.tuvi.facts, c = t.chart, school = t.school === 'viet' ? 'phái Việt Nam' : 'phái Nghê Hải Hạ';
  const m = c?.palaces[0];
  d.part(2, 'TỬ VI ĐẨU SỐ').simple(c && m ? `Tử Vi chia cuộc đời thành 12 "căn phòng". Phòng chính (Mệnh) của bạn ở ${m.branchName}, có ${starsIn(m).join(' và ') || 'không sao chính nào'}${m.borrowed ? ' (mượn từ phòng đối diện)' : ''}. ${cap(palaceText(m, 'self'))}.` : 'Tử Vi chia cuộc đời thành 12 "căn phòng". Căn phòng nào của bạn có sao nào phụ thuộc hoàn toàn vào giờ sinh, nên phần này đưa ra 12 khả năng để bạn tự đối chiếu.');
  d.p(`Âm lịch: ngày ${t.lunar.day} tháng ${t.lunar.month}${t.lunar.leap ? ' nhuận' : ''} năm ${t.yearName}. Cách an sao: ${school}.`);
  d.sub(`Tứ Hóa năm sinh ${OK}`).table(['Hóa', 'Sao', 'Ý nghĩa', c ? 'Nằm ở cung' : 'Cung'], Object.entries(t.yearHoa).map(([s, h]) => [`Hóa ${h}`, s, T.HOA_TEXT[h], c ? c.palaces.filter(p => [...p.major, ...p.minor].some(z => z.name === s)).map(p => p.name).join('') : `${WAIT} theo giờ sinh`]));
  if (c && m) {
    const tail = (p: typeof m) => p.minor.map(s => `${s.name}${s.hoa ? ` Hóa ${s.hoa}` : ''}`).join(', ') || '–';
    d.sub('Lá số 12 cung').p(`${c.cucName}, vận đi ${c.forward ? 'thuận' : 'nghịch'}. Mệnh chủ ${c.lifeRuler}, Thân chủ ${c.bodyRuler}, Thân cư ${c.bodyIn}.`)
      .table(['Cung', 'Chi', 'Chính tinh', 'Phụ tinh', 'Đại hạn (tuổi mụ)'], c.palaces.map(p => [p.name + (p.isBody ? ' (Thân)' : ''), `${p.stemName} ${p.branchName}`, p.major.map(star).join(', ') || `trống${p.borrowed ? `, mượn ${p.borrowed.join(', ')}` : ''}`, tail(p), `${p.decadeAge.join('–')} (${p.decadeYears.join('–')})`]));
    d.sub('Đọc từng cung');
    for (const p of c.palaces) d.p(`**${p.name}, ${T.PALACE_ABOUT[p.name]}.** ${palaceReading(p)}`);
    d.sub('Cách cục');
    if (c.patterns.length) d.table(['Cách', 'Tính chất', 'Vì sao', 'Ý nghĩa'], c.patterns.map(p => [p.name, p.tone, p.reason, p.meaning])); else d.p('Không rơi vào cách cục lớn nào trong danh sách kiểm tra; lá số đọc theo từng cung.');
    const now = c.palaces[c.currentDecade];
    if (now) d.sub('Đại hạn đang đi').p(`Mười năm ${now.decadeYears.join('–')} (tuổi mụ ${now.decadeAge.join('–')}) đi qua cung **${now.name}**: trọng tâm là ${T.PALACE_ABOUT[now.name]}. ${cap(palaceText(now, 'self'))}.`);
    d.sub('Lưu niên mười năm tới').table(['Năm', 'Tuổi mụ', 'Tiểu hạn qua cung', 'Hóa Lộc', 'Hóa Kỵ', 'Mức'], t.years.slice(0, 10).map((y, i) => { const at = (h: string) => { const s = Object.entries(y.hoa).find(([, q]) => q === h)![0]; return `${s} (${c.palaces.find(p => [...p.major, ...p.minor].some(z => z.name === s))?.name ?? ''})`; }; return [`${y.year} ${y.name}`, `${y.age}`, c.palaces.find(p => p.branch === y.smallLimit)!.name, at('Lộc'), at('Kỵ'), `${r.tuvi.timeline[i].score}/5`]; }));
    d.sub('Bảng tra các sao còn lại').p('Bảng này để đối chiếu với lá số khác. Các sao nhỏ ở đây không tính vào điểm; sao nào ảnh hưởng rõ đã được nhắc ở phần đọc từng cung.')
      .table(['Cung', 'Vòng Tràng Sinh', 'Sao nhỏ'], c.palaces.map(p => [p.name, p.lifeStage, smallNames(p.others, t.lunar.year)])).p(DISPUTED_NOTE);
    d.summary(`Mệnh ${m.branchName}, ${c.cucName}, sao chính ${starsIn(m).join(', ') || 'mượn cung đối'}; Thân cư ${c.bodyIn}. Hóa Lộc ở ${Object.entries(t.yearHoa).find(([, h]) => h === 'Lộc')![0]}, Hóa Kỵ ở ${Object.entries(t.yearHoa).find(([, h]) => h === 'Kỵ')![0]}.`);
    return;
  }
  d.sub(`Các sao đã biết chắc vị trí ${OK}`).table(['Sao', 'Chi', 'Ý nghĩa'], Object.entries(t.fixedStars).map(([s, br]) => [s, BRANCHES[br], T.MINOR_STARS[s] ?? ''])).p(`Tuần ở ${t.tuan.map(x => BRANCHES[x]).join(', ')}; Triệt ở ${t.triet.map(x => BRANCHES[x]).join(', ')}. Các sao này nằm ở chi nào đã rõ, nhưng thuộc cung nào thì phải chờ giờ sinh.`);
  const small = Object.entries(smallStars(t.lunar, r.input.gender, t.school));
  d.sub(`Các sao nhỏ đã biết chắc vị trí ${OK}`).table(['Chi', 'Sao nhỏ'], BRANCHES.map((b, i) => [b, smallNames(small.filter(([, at]) => at === i).map(([n]) => n), t.lunar.year)])).p(DISPUTED_NOTE);
  d.sub(`Mười hai lá số có thể có ${WAIT}`).table(['Giờ sinh', 'Mệnh', 'Cục', 'Sao chính ở Mệnh', 'Thân cư', 'Cách cục', 'Đại hạn đang đi'], r.tuvi.scenarios.map(s => { const q = s.patch, a = q.palaces[0]; return [`${BRANCHES[s.branch]} (${s.hourRange})`, a.branchName, q.cucName, a.major.map(star).join(', ') || `trống, mượn ${(a.borrowed ?? []).join(', ')}`, q.bodyIn, q.patterns.map(p => p.name).join(', ') || '–', q.palaces[q.currentDecade]?.name ?? '–']; }));
  d.sub('Tự đối chiếu: bạn giống mô tả nào nhất?').table(['Giờ sinh', 'Tính cách theo Mệnh', 'Công việc theo Quan Lộc', 'Tình cảm theo Phu Thê'], r.tuvi.scenarios.map(s => { const p = s.patch.palaces; return [BRANCHES[s.branch], palaceText(p[0], 'self'), palaceText(p[4], 'work'), palaceText(p[10], 'love')]; }));
  d.sub(`Tứ Hóa lưu niên ${OK}`).table(['Năm', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'], t.years.slice(0, 10).map(y => [`${y.year} ${y.name}`, ...(['Lộc', 'Quyền', 'Khoa', 'Kỵ'] as const).map(h => Object.entries(y.hoa).find(([, q]) => q === h)![0])]));
  d.summary('Tứ Hóa và sao theo năm đã chắc. Mệnh, Thân, Cục và 12 cung chờ giờ sinh; bảng đối chiếu ở trên là cách tốt nhất để thu hẹp.');
}

function part3(d: Doc, r: MenhlyResult) {
  const t = r.tay.facts, k = known(r), pt = (key: string) => t.points.find(p => p.key === key)!, say = (key: string) => { const p = pt(key); return p.signCertain ? `${p.sign} (${signText(p.sign)})` : `đổi cung trong ngày: ${p.range?.join(' đến ')}`; };
  const fire = Object.entries(t.elements).sort((a, b) => b[1] - a[1]);
  d.part(3, 'CHIÊM TINH TÂY').simple(`Chiêm tinh Tây chụp bầu trời lúc bạn sinh. Mặt Trời (cốt lõi) ở ${say('sun')}. Mặt Trăng (cảm xúc) ở ${say('moon')}.${t.ascendant ? ` Cung Mọc (ấn tượng ban đầu) ở ${t.ascendant.sign}: ${signText(t.ascendant.sign)}.` : ''}`);
  if (!k) d.warn(`${OK} Cung của các hành tinh đã chắc trừ khi bảng ghi khác. ${WAIT} Cung Mọc và 12 nhà cần giờ sinh${r.input.place ? '' : ' và nơi sinh'}.`);
  d.sub('Vị trí các thiên thể').table(['Thiên thể', 'Vị trí', ...(k && t.cusps ? ['Nhà'] : k ? [] : ['Khoảng trong ngày']), 'Trạng thái', 'Ý nghĩa'], t.points.map(p => [p.name, p.position, ...(k && t.cusps ? [String(p.house ?? '')] : k ? [] : [p.range?.join(' – ') ?? '']), [p.retrograde ? 'nghịch hành' : '', p.dignity ?? ''].filter(Boolean).join(', ') || '–', T.PLANET_TEXT[p.key] ?? '']));
  d.sub('Đọc các điểm chính').ul(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'node'].map(key => { const p = pt(key); return `**${p.name}** (${T.PLANET_TEXT[key]}): ${say(key)}${p.house ? `; ở nhà ${p.house}, lĩnh vực ${T.HOUSE_TEXT[p.house - 1]}` : ''}${p.retrograde && !['node', 'southNode'].includes(key) ? '; nghịch hành nên thể hiện hướng vào trong trước' : ''}.`; }));
  if (t.ascendant && t.midheaven && t.cusps) {
    d.sub('Cung Mọc, Thiên Đỉnh và 12 nhà').p(`Cung Mọc ${t.ascendant.position}: người mới gặp thấy bạn ${signText(t.ascendant.sign)}. Thiên Đỉnh ${t.midheaven.position}: trong công việc, bạn được biết đến là người ${signText(t.midheaven.sign)}.`)
      .table(['Nhà', 'Mở ở', 'Lĩnh vực', 'Thiên thể trong nhà'], t.cusps.map((c, i) => [`${i + 1}`, c, T.HOUSE_TEXT[i], t.points.filter(p => p.house === i + 1).map(p => p.name).join(', ') || '–']));
    if (t.lots) d.p(`Điểm May Mắn ở ${t.lots.fortune}; Điểm Tinh Thần ở ${t.lots.spirit}.`);
  } else if (t.ascendantWindows.length) d.sub(`Cung Mọc theo giờ sinh ${WAIT}`).table(['Khoảng giờ', 'Cung Mọc', 'Người khác thấy bạn'], t.ascendantWindows.map(w => [`${w.from}–${w.to}`, w.value, signText(w.value)]));
  if (t.moonWindows.length > 1) d.p(`${MOST} Mặt Trăng đổi cung trong ngày: ${windowsText(t.moonWindows)}.`);
  d.sub('Nguyên tố và nhịp').table(['Nhóm', 'Số hành tinh', ''], [...Object.entries(t.elements), ...Object.entries(t.modalities)].map(([n, v]) => [n, `${v}`, bar(v, 6)])).p(`Nổi nhất là ${fire[0][0]}; ít nhất là ${fire[fire.length - 1][0]}. Pha Mặt Trăng lúc sinh: ${t.moonPhase.name}.`);
  d.sub('Góc chiếu').table(['Cặp', 'Góc', 'Lệch', 'Tính chất'], t.aspects.slice(0, 14).map(a => [`${a.a} ${a.symbol} ${a.b}`, a.type, `${a.orb}°`, a.tone])).p('Góc căng tạo động lực, góc hỗ trợ tạo sự dễ dàng; cả hai đều cần.');
  if (t.fixedStars.length) d.sub('Định tinh sát điểm gốc').ul(t.fixedStars.map(f => `${f.star} cạnh ${f.point} (lệch ${f.orb}°)`));
  if (t.profections.length) d.sub('Nhà được kích hoạt theo tuổi').table(['Năm', 'Tuổi', 'Nhà', 'Trọng tâm', 'Chủ năm'], t.profections.map(p => [`${p.year}`, `${p.age}`, `${p.house} (${p.sign})`, T.HOUSE_TEXT[p.house - 1], p.lord]));
  d.sub('Bản đồ tiến trình và hồi quy Mặt Trời').p(`Tiến trình tuổi ${t.progressed.age}: ${Object.entries(t.progressed.positions).map(([n, v]) => `${n} ${v}`).join(', ')}.`, `Hồi quy Mặt Trời ${vnDate(t.solarReturn.at)}${t.solarReturn.ascendant ? `: Cung Mọc ${t.solarReturn.ascendant}` : ''}, Mặt Trăng ${t.solarReturn.moon}.`);
  const y0 = r.input.asOf.year;
  d.sub('Các chuyển vận nổi bật ba năm tới').table(['Năm', 'Chuyển vận', 'Ngày đúng góc'], t.transits.filter(q => q.year < y0 + 3).sort((a, b) => a.year - b.year || Math.abs(b.score) - Math.abs(a.score)).filter((q, i, all) => all.filter(z => z.year === q.year).indexOf(q) < 6).map(q => [`${q.year}`, `${q.planet} ${q.aspect} ${q.target} gốc`, q.dates.map(vnDate).join(', ')]));
  d.ul(t.returns.map(q => `${q.planet} trở về vị trí lúc sinh: ${q.dates.map(vnDate).join(', ')} (khoảng ${q.age} tuổi).`));
  d.summary(`Mặt Trời ${pt('sun').signCertain ? pt('sun').sign : 'gần ranh giới hai cung'}, Mặt Trăng ${pt('moon').signCertain ? pt('moon').sign : 'chưa chắc cung'}${t.ascendant ? `, Cung Mọc ${t.ascendant.sign}` : ''}. Chất ${fire[0][0]} trội.`);
}

function part4(d: Doc, r: MenhlyResult) {
  const v = r.veda.facts, k = known(r), moon = v.points.find(p => p.key === 'moon')!, nk = v.moonNakshatra;
  const w = v.moonWindows.map(x => ({ ...x, value: `${x.value.sign}, ${x.value.nakshatra} pada ${x.value.pada}` })), names = [...new Set(v.moonWindows.map(x => x.value.nakshatra))];
  d.part(4, 'CHIÊM TINH VỆ ĐÀ').simple(`Vệ Đà cũng xem bầu trời nhưng đo theo các chòm sao thật nên lệch khoảng ${Math.round(v.ayanamsa)}° so với phương Tây; vì vậy cung có thể khác Phần 3. Trọng tâm là Mặt Trăng: của bạn ở ${nk ? `${moon.sign}, chòm ${nk.name}: ${nakText(nk.name)}` : names.map(n => `${n} (${nakText(n)})`).join(' hoặc ')}.`);
  d.sub('Vị trí các hành tinh').table(['Hành tinh', 'Vị trí', 'Nakshatra', ...(k ? ['Navamsha (D9)', 'Nhà'] : ['Khoảng trong ngày']), 'Trạng thái'], v.points.map(p => [p.name, p.position, `${p.nakshatra} ${p.pada}`, ...(k ? [p.navamsha, String(p.house ?? '–')] : [p.range?.join(' – ') ?? '']), [p.dignity ?? '', p.vargottama ? 'vargottama (mạnh gấp đôi)' : '', p.combust ? 'gần Mặt Trời' : '', p.retrograde ? 'nghịch hành' : ''].filter(Boolean).join(', ') || '–']));
  if (v.lagna) d.p(`Lagna (Cung Mọc Vệ Đà): **${v.lagna.position}**, chủ là ${v.lagna.lord}. Người ngoài thấy bạn ${signText(v.lagna.sign)}.`);
  if (!k) {
    d.sub(`Mặt Trăng trong ngày sinh ${w.length > 1 ? MOST : OK}`).table(['Khoảng giờ', 'Vị trí', 'Tính chất'], v.moonWindows.map(x => [`${x.from}–${x.to}`, `${x.value.sign}, ${x.value.nakshatra} pada ${x.value.pada}`, nakText(x.value.nakshatra)]));
    d.sub(`Mười hai kịch bản ${WAIT}`).table(['Giờ sinh', 'Lagna', 'Đại vận hiện tại', 'Đến', 'Yoga'], r.veda.scenarios.map(s => [`${BRANCHES[s.branch]} (${s.hourRange})`, s.patch.lagna ?? 'cần nơi sinh', `${s.patch.currentDasha} / ${s.patch.currentSub}`, vnDate(s.patch.dashaUntil), s.patch.yogas.slice(0, 3).join(', ') || '–']));
  }
  d.sub('Yoga và cảnh báo').ul(v.yogas.map(y => `**${y.name}**: ${y.reason}.`)).ul(v.warnings.map(y => `${y.name}: ${y.present ? 'có' : 'không'} (${y.reason}).`)).p('Các cảnh báo truyền thống chỉ nói về nhịp cảm xúc và cách sống cùng nhau, không phải điềm xấu.');
  if (v.karakas) d.sub('Bảy vai trò (Karaka)').table(['Vai', 'Hành tinh', 'Gợi ý'], Object.entries(v.karakas).map(([a, b]) => [a, b, T.DASHA_TEXT[b] ?? '']));
  if (v.dasha) {
    d.sub('Đại vận Vimshottari').table(['Đại vận', 'Từ', 'Đến', 'Tuổi bắt đầu', 'Trọng tâm'], v.dasha.map(x => [x.lord, vnDate(x.from), vnDate(x.to), `${Math.round(x.ageFrom)}`, T.DASHA_TEXT[x.lord]]));
    const today = `${r.input.asOf.year}-${String(r.input.asOf.month).padStart(2, '0')}-${String(r.input.asOf.day).padStart(2, '0')}`, cur = v.dasha.find(x => x.from <= today && today < x.to);
    if (cur) d.p(`Bạn đang ở đại vận **${cur.lord}**: ${T.DASHA_TEXT[cur.lord]}.`).table(['Tiểu vận', 'Từ', 'Đến', 'Sắc thái'], cur.sub.map(x => [x.lord, vnDate(x.from), vnDate(x.to), T.DASHA_TEXT[x.lord]]));
  }
  d.sub('Gochara: hành tinh chậm đổi cung').table(['Hành tinh', 'Cung', 'Từ', 'Đến', 'Tính từ Mặt Trăng'], v.gochara.map(g => [g.planet, g.sign, vnDate(g.from), vnDate(g.to), g.fromMoon ? `cung ${g.fromMoon}` : `${WAIT}`]));
  d.summary(nk ? `Mặt Trăng ${moon.sign}, ${nk.name} pada ${nk.pada}; Lagna ${v.lagna?.sign ?? 'cần nơi sinh'}. ${v.yogas.length} tổ hợp yoga được nhận ra.` : `Mặt Trăng ở ${names.join(' hoặc ')} tùy giờ. Lagna và đại vận chờ giờ sinh.`);
}

function part5(d: Doc, r: MenhlyResult) {
  const f = r.nhantuong.facts;
  d.part(5, 'NHÂN TƯỚNG HỌC').simple(f.given ? 'Nhân tướng đọc nét mặt và bàn tay như một lời nhắc về thói quen tính cách. Phần này chỉ dựa trên các nét bạn đã chọn, không xem ảnh.' : 'Phần này cần mô tả nét mặt và bàn tay. Bạn chưa nhập nên không có kết luận; bảng dưới giúp bạn tự soi gương và đọc.');
  if (f.given) {
    for (const g of ['Khuôn mặt', 'Bàn tay']) { const rows = f.readings.filter(x => x.group === g); if (rows.length) d.sub(g).table(['Nét', 'Của bạn', 'Nói về', 'Xu hướng'], rows.map(x => [x.label, x.choice, x.meaning, x.reading])); }
  } else d.sub('Bảng tự soi').table(['Nét', 'Nếu là', 'Xu hướng'], FACE_TRAITS.flatMap(t => t.options.map((o, i) => [i ? '' : t.label, o[1], o[2]])));
  d.p('Nét mặt đổi theo tuổi, sức khỏe và thói quen. Tướng học không dùng để đoán bệnh, giàu nghèo hay phẩm chất của ai.');
  d.summary(f.given ? `Đã đọc ${f.readings.length} nét. ${f.readings.slice(0, 3).map(x => `${x.label.replace(/ \(.*/, '')}: ${x.reading}`).join('; ')}.` : 'Chưa có dữ liệu, không tham gia vào bảng đồng thuận ở Phần 14.');
}

function part6(d: Doc, r: MenhlyResult) {
  const n = r.thanso.facts, show = (x: { value: number; root: number }) => (x.value === x.root ? `${x.value}` : `${x.value}/${x.root}`), lp = numText(n.lifePath.value);
  d.part(6, 'THẦN SỐ HỌC PYTHAGORAS').simple(`Cộng các chữ số trong ngày sinh được số chủ đạo ${show(n.lifePath)}: ${lp.trait}. Bài học đi kèm: ${lp.lesson}. Phần này không cần giờ sinh.`);
  d.sub('Các con số chính').table(['Chỉ số', 'Số', 'Tính chất', 'Bài học'], ([['Đường đời (chủ đạo)', n.lifePath], ['Sứ mệnh (tên)', n.expression], ['Linh hồn (nguyên âm)', n.soul], ['Nhân cách (phụ âm)', n.personality], ['Ngày sinh', n.birthday], ['Thái độ', n.attitude], ['Trưởng thành (rõ sau 35)', n.maturity]] as const).map(([a, x]) => [a, show(x) + (x.karmicDebt ? ` (nợ nghiệp ${x.karmicDebt})` : ''), numText(x.value).trait, numText(x.value).lesson]));
  if (n.yAsVowel) d.p(`Tên bạn có chữ Y. Bảng trên coi Y là phụ âm; nếu coi Y là nguyên âm thì Linh hồn ${show(n.yAsVowel.soul)}, Nhân cách ${show(n.yAsVowel.personality)}.`);
  d.sub('Từng chữ trong tên').table(['Chữ', 'Số', 'Sắc thái'], n.nameParts.map(p => [p.text, show(p.number), numText(p.number.value).trait]));
  d.sub('Số thiếu và số lặp').p(`Số không có trong tên: ${list(n.missingNumbers.map(String))}. ${n.missingNumbers.map(x => `Thiếu ${x}: nên tập ${numText(x).trait.split(',')[0]}`).join('. ')}${n.missingNumbers.length ? '.' : ''}`, `Số lặp nhiều nhất: ${n.hiddenPassion.join(', ')}, tức sở trường ẩn: ${n.hiddenPassion.map(x => numText(x).trait).join('; ')}.`);
  d.sub('Biểu đồ ngày sinh').table(['', '', ''], [[3, 6, 9], [2, 5, 8], [1, 4, 7]].map(row => row.map(x => String(x).repeat(n.birthGrid[x]) || `(${x} trống)`))).p(`Trục đủ: ${list(n.fullLines)}. Trục trống: ${list(n.emptyLines)}.`);
  d.sub('Bốn đỉnh cao và thử thách').table(['Chặng', 'Tuổi', 'Số đỉnh', 'Trọng tâm', 'Thử thách'], n.phases.map(p => [`${p.index}`, `${p.startAge}–${p.endAge ?? 'về sau'}`, show(p.pinnacle), numText(p.pinnacle.value).trait, `${p.challenge}: ${p.challenge ? numText(p.challenge).lesson : 'tự chọn bài học cho mình'}`]));
  d.sub('Năm cá nhân').table(['Năm', 'Số', 'Nên làm'], n.personalYears.slice(0, 10).map(y => [`${y.year}`, show(y.number), T.YEAR_ADVICE[y.number.root]]));
  d.summary(`Số chủ đạo ${show(n.lifePath)}, sứ mệnh ${show(n.expression)}, linh hồn ${show(n.soul)}. ${cap(lp.trait)}.`);
}

function part7(d: Doc, r: MenhlyResult) {
  const h = r.hd.facts, k = known(r), gate = (x: { gate: number | null; line: number | null }) => (x.gate === null ? `đổi trong ngày` : `${x.gate}${x.line ? `.${x.line}` : ''}`);
  const types = [...new Set(h.typeWindows.map(w => w.value))];
  d.part(7, 'HUMAN DESIGN').simple(h.type ? `Human Design nói cách cơ thể bạn ra quyết định. Bạn là **${h.type.name}** (${h.type.vi}). Chiến lược: ${h.type.strategy.toLowerCase()}. Khi đúng đường bạn thấy ${h.type.signature}, khi lệch thì ${h.type.notSelf}.` : `Human Design nói cách cơ thể bạn ra quyết định. Loại của bạn là ${types.join(' hoặc ')} tùy giờ sinh.`);
  d.sub('Các chỉ số chính').table(['Mục', 'Của bạn'], [['Loại', h.type ? `${h.type.name} (${h.type.vi})` : windowsText(h.typeWindows)], ['Thẩm quyền', h.authority ?? `${WAIT} theo giờ sinh`], ['Hồ sơ', h.profile ? `${h.profile} ${h.profileName ?? ''}` : windowsText(h.profileWindows)], ['Kiểu nối', h.definition ?? WAIT], ['Thập tự', `${h.crossAngle ?? WAIT}; cổng ${h.crossGates ?? WAIT}`], ['Ngày Thiết kế', vnDate(h.designDate)]]);
  if (h.profile) d.p(`Hồ sơ ${h.profile}: mặt có ý thức ${T.LINE_TEXT[Number(h.profile[0]) - 1]}; mặt vô thức ${T.LINE_TEXT[Number(h.profile[2]) - 1]}.`);
  d.sub('Chín trung tâm').table(['Trung tâm', 'Trạng thái', 'Nghĩa là'], Object.entries(T.CENTER_TEXT).map(([c, x]) => h.defined.includes(c) ? [c, 'Có màu (ổn định)', x.defined] : h.open.includes(c) ? [c, 'Mở (dễ thấm)', x.open] : [c, `${WAIT} tùy giờ`, `có màu: ${x.defined}; mở: ${x.open}`]));
  d.sub('Kênh năng lượng').ul(h.channels.map(c => `**${c.gates}**: ${c.name}${k ? '' : ` ${OK}`}`)).ul(h.possibleChannels.map(c => `${c.gates}: ${c.name} ${WAIT}`));
  if (!h.channels.length && !h.possibleChannels.length) d.p('Không có kênh nào: bạn là người phản chiếu môi trường, nơi chốn rất quan trọng.');
  d.sub('26 kích hoạt').table(['Thiên thể', 'Ý thức', 'Vô thức'], h.activations.map(a => [a.body, gate(a.conscious), gate(a.unconscious)]));
  if (h.hangingGates.length) d.p(`Cổng treo, dễ được người khác làm trọn: ${h.hangingGates.slice(0, 8).map(g => `${g.gate} chờ ${g.needs} (${g.channel.toLowerCase()})`).join('; ')}.`);
  if (!k) d.sub(`Mười hai kịch bản ${WAIT}`).table(['Giờ sinh', 'Loại', 'Hồ sơ', 'Thẩm quyền', 'Kênh'], r.hd.scenarios.map(s => [`${BRANCHES[s.branch]} (${s.hourRange})`, s.patch.type, s.patch.profile, s.patch.authority.split(':')[0], s.patch.channels.join(', ') || '–']));
  d.summary(h.type ? `${h.type.name} ${h.profile ?? ''}, thẩm quyền ${h.authority?.split(':')[0] ?? 'chờ giờ sinh'}. Tín hiệu lệch hướng là cảm giác ${h.type.notSelf}.` : `${types.join(' hoặc ')}; các kênh ${h.channels.map(c => c.gates).join(', ') || 'chờ giờ sinh'} luôn có.`);
}

function part8(d: Doc, r: MenhlyResult) {
  const f = r.dich.facts, q = f.natal, hl = f.haLac, draw = (p: number[]) => [...p].reverse().map(x => (x ? '▅▅▅▅▅' : '▅▅ ▅▅')).join(' / ');
  d.part(8, 'KINH DỊCH').simple(q ? `Quẻ của bạn là **${q.main.name}**: ${q.main.meaning.toLowerCase()}. Lời khuyên: ${q.main.advice.toLowerCase()}. Quẻ này đang chuyển sang ${q.changed.name}.` : `Nửa trên quẻ của bạn đã rõ: ${f.upper.name} (${f.upper.image}), chất ${f.upper.trait}. Nửa dưới cần giờ sinh.`);
  d.sub('Cách lập quẻ').p(`Mai Hoa Dịch Số theo âm lịch. ${q ? q.formula : `Thượng quái: ${f.upperFormula}.`}`);
  if (q) {
    d.sub('Quẻ bổn mệnh').table(['Quẻ', 'Số', 'Trên / dưới', 'Hình (hào 6 đến hào 1)', 'Ý nghĩa'], ([['Chính', q.main], ['Hỗ (bên trong)', q.mutual], ['Biến (về sau)', q.changed]] as const).map(([a, x]) => [`${a}: ${x.name}`, `${x.number}`, `${x.upper} / ${x.lower}`, draw(x.pattern), x.meaning]));
    d.p(`Hào động: **hào ${q.line}**. Gợi ý: ${q.lineText.toLowerCase()}.`, `Thể (bạn) là ${q.the}, Dụng (hoàn cảnh) là ${q.dung}: ${q.relation}.`, `Lời khuyên từ quẻ chính: ${q.main.advice}. Từ quẻ hỗ: ${q.mutual.advice}. Từ quẻ biến: ${q.changed.advice}.`);
    if (hl) {
      d.sub('Bát Tự Hà Lạc').p(`Tổng số lẻ (trời) ${hl.odd}, tổng số chẵn (đất) ${hl.even}. Quẻ Tiên thiên: **${hl.early.name}**, Nguyên Đường hào ${hl.earlyLine}: ${hl.early.meaning.toLowerCase()}. Quẻ Hậu thiên: **${hl.late.name}**, Nguyên Đường hào ${hl.lateLine}: ${hl.late.meaning.toLowerCase()}.`)
        .table(['Giai đoạn (tuổi mụ)', 'Từ năm', 'Quẻ, hào', 'Gợi ý'], hl.periods.map(p => [`${p.fromAge}–${p.toAge}`, `${p.fromYear}`, `${p.hexagram}, hào ${p.line}`, p.text]))
        .p('Quẻ Hậu thiên lập bằng cách đổi hào Nguyên Đường rồi hoán vị hai nửa quẻ. Có người chỉ đổi hào mà không hoán vị; hai cách cho kết quả khác nhau.');
    } else d.p('Bát Tự Hà Lạc: quẻ Tiên thiên rơi vào Thuần Càn hoặc Thuần Khôn, trường hợp các sách không thống nhất cách tìm Nguyên Đường, nên không kết luận.');
  } else {
    d.sub(`Nửa quẻ đã chắc ${OK}`).p(`${f.upper.name}, hành ${f.upper.element}, hình ảnh ${f.upper.image}: ${f.upper.trait}. Dù sinh giờ nào, chất này vẫn có.`);
    d.sub(`Mười hai quẻ có thể có ${WAIT}`).table(['Giờ sinh', 'Quẻ', 'Hào động', 'Quẻ biến', 'Ý nghĩa', 'Thể và Dụng'], r.dich.scenarios.map(s => [`${BRANCHES[s.branch]} (${s.hourRange})`, s.patch.name, `${s.patch.line}`, s.patch.changed, s.patch.meaning, s.patch.relation.split(':')[0]]));
  }
  d.summary(q ? `${q.main.name}, hào ${q.line} động, biến thành ${q.changed.name}. ${q.main.advice}.` : `Thượng quái ${f.upper.name}: ${f.upper.trait}.`);
}

function part9(d: Doc, r: MenhlyResult) {
  const f = r.kymon.facts, b = f.board;
  d.part(9, 'KỲ MÔN ĐỘN GIÁP').simple(b ? `Kỳ Môn là bản đồ chín hướng của giờ sinh. Bạn đứng ở hướng **${b.self.direction}** với cửa ${b.self.door}: ${T.DOOR_TEXT[b.self.door]}.` : 'Kỳ Môn lập bản đồ chín hướng của đúng giờ sinh, nên thiếu giờ thì chỉ biết khung chung của ngày.');
  d.p(`Tiết ${f.day.term}, ${f.day.yuan.toLowerCase()}, ${f.juWindows.length > 1 ? windowsText(f.juWindows) : `${f.day.yin ? 'Âm' : 'Dương'} độn cục ${f.day.ju}`}. Phép chuyển bàn, định cục theo sách bổ.`);
  if (b) {
    const s = b.self, starName = s.star.replace(/ \(.*/, '');
    d.sub('Bàn chín ô').table(['Hướng', 'Cung', 'Thiên bàn', 'Địa bàn', 'Sao', 'Cửa', 'Thần'], b.palaces.map(p => [p.direction + (p === s ? ' (bạn)' : ''), p.name, p.heaven.join(' '), p.earth.join(' '), p.star, p.door, p.god])).p(`Giờ ${b.hourPillar}; Trực Phù ${b.leadStar}, Trực Sử cửa ${b.leadDoor}.${b.still ? ' Sao và cửa đều đứng yên (phục ngâm): hợp bền bỉ hơn là xoay chuyển nhanh.' : ''}`);
    d.sub('Vị trí của bạn').ul([`Cửa ${s.door}: ${T.DOOR_TEXT[s.door]}`, `Sao ${starName}: ${T.STAR_QM[starName] ?? ''}`, `Thần ${s.god}: ${T.GOD_TEXT[s.god]}`, `Mức thuận tự đặt: ${b.score}/5`]);
    const find = (door: string) => b.palaces.find(p => p.door === door)!.direction;
    d.sub('Dùng hướng').ul([`Mở việc, gặp người quyết định: ${find('Khai')}`, `Tiền bạc, bán hàng: ${find('Sinh')}`, `Nghỉ, hòa giải: ${find('Hưu')}`, `Học, thi, trình bày: ${find('Cảnh')}`]).p('Hướng tính từ nơi bạn ở. Đây là gợi ý tâm thế, không thay cho chuẩn bị thực tế.');
  } else d.sub(`Mười hai kịch bản ${WAIT}`).table(['Giờ sinh', 'Hướng của bạn', 'Cửa', 'Sao', 'Thần', 'Mức'], r.kymon.scenarios.map(s => [`${BRANCHES[s.branch]} (${s.hourRange})`, s.patch.direction, `${s.patch.door}: ${T.DOOR_TEXT[s.patch.door]}`, s.patch.star, s.patch.god, `${s.patch.score}/5${s.patch.still ? ', phục ngâm' : ''}`]));
  d.summary(b ? `Hướng ${b.self.direction}, cửa ${b.self.door}, thần ${b.self.god}.` : `${f.day.yin ? 'Âm' : 'Dương'} độn; vị trí riêng chờ giờ sinh.`);
}

function part10(d: Doc, r: MenhlyResult) {
  const g = r.genekeys.facts, first = g.keys.find(k => k.key !== null);
  d.part(10, 'GENE KEYS').simple(`Gene Keys lấy cùng các cổng với Human Design và đọc mỗi cổng thành ba nấc: bóng tối, món quà, tinh hoa.${first && first.key !== null ? ` Cánh cửa chính của bạn đi từ ${first.shadow} sang ${first.gift}.` : ''}`);
  d.sub('Bốn khóa chính').table(['Vai trò', 'Khóa', 'Bóng tối', 'Món quà', 'Tinh hoa'], g.keys.map(k => (k.key !== null ? [k.role, `${k.key}${k.line ? `.${k.line}` : ''}`, k.shadow, k.gift, k.siddhi] : [k.role, `${k.options.join(' hoặc ')} ${WAIT}`, '–', '–', '–'])));
  d.sub('Cách dùng').ul(g.keys.flatMap(k => (k.key !== null ? [`Khóa ${k.key}: khi thấy mình rơi vào ${k.shadow.replace(/ \(.*/, '').toLowerCase()}, hãy hỏi hành động nhỏ nào mang chất ${k.gift.replace(/ \(.*/, '').toLowerCase()}.`] : [])));
  if (g.windows.length > 1) d.p(`${MOST} Hào của khóa đổi theo giờ: ${windowsText(g.windows)}.`);
  d.summary(g.keys.map(k => (k.key !== null ? `${k.key} ${k.gift.replace(/ \(.*/, '')}` : k.options.join('/'))).join('; ') + '.');
}

function part11(d: Doc, r: MenhlyResult) {
  const c = r.cuutinh.facts, x = (n: number) => T.STAR9_TEXT[n - 1];
  d.part(11, 'CỬU TINH KHÍ HỌC VÀ BÁT TRẠCH').simple(`Sao năm sinh của bạn là **${c.yearStar.name}**: ${x(c.yearStar.number)}. Phần này cho biết vận từng năm và hướng nhà hợp với bạn.`);
  d.sub('Ba sao').table(['Sao', 'Tên', 'Nói về', 'Tính chất'], [['Sao năm', c.yearStar.name, 'bản chất', x(c.yearStar.number)], ['Sao tháng', c.monthStar.name, 'cảm xúc, tuổi nhỏ', x(c.monthStar.number)], ['Sao khuynh hướng', c.tendencyStar.name, 'cách thể hiện ra ngoài', x(c.tendencyStar.number)]]);
  d.sub('Vận mười năm tới').table(['Năm', 'Sao trung cung', 'Bạn ở cung', 'Mức', 'Gợi ý'], c.years.slice(0, 10).map((y, i) => [`${y.year}`, `${y.centerStar}`, `${y.palace} (${y.direction})`, `${r.cuutinh.timeline[i].score}/5`, r.cuutinh.timeline[i].note.split(': ').slice(1).join(': ')]));
  d.sub('Hướng nhà theo Bát Trạch').p(`Cung phi ${c.batTrach.name} (số ${c.batTrach.number}), thuộc ${c.batTrach.group}. Cung phi có phân biệt nam nữ, khác với sao năm ở trên.`)
    .table(['Loại', 'Hướng', 'Nên dùng cho'], [...Object.entries(c.batTrach.good).map(([a, b]) => [a, b, ({ 'Sinh Khí': 'cửa chính, bàn làm việc', 'Thiên Y': 'giường, nghỉ dưỡng', 'Diên Niên': 'phòng ngủ, quan hệ', 'Phục Vị': 'thờ, học, tĩnh' } as Record<string, string>)[a]]), ...Object.entries(c.batTrach.bad).map(([a, b]) => [a, b, 'kho, bếp, vệ sinh; tránh kê giường'])]);
  d.summary(`${c.yearStar.name}, tháng ${c.monthStar.name}; ${c.batTrach.group}, hướng tốt nhất ${c.batTrach.good['Sinh Khí']}.`);
}

function part12(d: Doc, r: MenhlyResult) {
  const { traditional: t, dreamspell: s } = r.maya.facts;
  d.part(12, 'LỊCH MAYA').simple(`Theo vòng 260 ngày của người Maya, ngày sinh của bạn là **${t.name}**. ${T.MAYA_SIGNS[t.sign - 1]}. Con số ${t.tone}: ${T.MAYA_TONES[t.tone - 1]}. Phần này không cần giờ sinh.`);
  d.sub('Cách đếm truyền thống').p(`Kin ${t.kin} trong 260, âm điệu ${t.tone}, dấu hiệu thứ ${t.sign}. Dùng hằng số quy đổi GMT 584283, phù hợp với cách đếm của người Maya hiện nay.`);
  d.sub('Cách đếm Dreamspell').p(`Dreamspell là hệ hiện đại, phổ biến ở Việt Nam, cho kết quả khác: Kin ${s.kin}, **${s.name}**. Hai hệ không quy đổi cho nhau; báo cáo lấy cách truyền thống để tổng hợp.${s.leapDay ? ' Bạn sinh 29/2, ngày Dreamspell không đếm, nên tính như 28/2.' : ''}`).table(['Vị trí', 'Dấu ấn'], [['Dẫn đường', s.oracle.guide], ['Hỗ trợ', s.oracle.analog], ['Thử thách', s.oracle.antipode], ['Ẩn', s.oracle.occult]]);
  d.summary(`${t.name} (truyền thống); ${s.name} (Dreamspell).`);
}

function part13(d: Doc, r: MenhlyResult) {
  const f = r.thatchinh.facts, k = known(r), top = Object.entries(f.groups).sort((a, b) => b[1] - a[1])[0];
  d.part(13, 'THẤT CHÍNH TỨ DƯ').simple(`Đây là chiêm tinh cổ phương Đông, xếp Mặt Trời, Mặt Trăng, năm hành tinh và các điểm phụ vào 28 chòm sao (tú). Nhóm nổi nhất của bạn là ${top[0]}: ${T.MANSION_GROUP[top[0]]}.`);
  d.sub('Sao và tú').table(['Sao', 'Vị trí (hoàng đạo sao)', 'Cung', 'Tú', 'Nhóm', ...(k ? ['Thuộc cung'] : [])], f.stars.map(s => [s.name, s.position, s.branch, s.mansionFull + (s.certain ? '' : ` ${MOST}`), s.group, ...(k ? [s.palace ?? '–'] : [])]));
  if (f.moonWindows.length > 1) d.p(`${MOST} Mặt Trăng đổi tú trong ngày: ${windowsText(f.moonWindows)}.`);
  if (f.life && f.palaces) d.sub('Mệnh cung').p(`Mệnh ở ${f.life.branch} (${f.life.position}), tú ${f.life.mansion}, chủ mệnh ${f.life.ruler}.`).table(['Cung', 'Chi', 'Sao'], f.palaces.map(p => [p.name, p.branch, p.stars.join(', ') || '–']));
  else if (f.lifeWindows.length) d.sub(`Mệnh cung theo giờ ${WAIT}`).table(['Khoảng giờ', 'Mệnh cung'], f.lifeWindows.map(w => [`${w.from}–${w.to}`, w.value]));
  d.p('Độ rộng của 28 tú khác nhau giữa các sách, nên sao nằm sát ranh giới có thể lệch một tú.');
  d.summary(`Nhóm ${top[0]} trội.${f.life ? ` Mệnh ${f.life.branch}, chủ ${f.life.ruler}.` : ' Mệnh cung chờ giờ sinh.'}`);
}

export function systemParts(d: Doc, r: MenhlyResult) { for (const f of [part1, part2, part3, part4, part5, part6, part7, part8, part9, part10, part11, part12, part13]) f(d, r); }
