/** Bằng chứng cho tám khía cạnh cuộc đời, gom từ các hệ. Chỉ dùng dữ kiện chắc chắn với dữ liệu đang có. */
import { SIGNS } from '../core/ephemeris';
import { DOOR_TEXT, ELEMENT_INFO, GOD_GROUPS, LINE_TEXT, NAKSHATRA_TEXT, NUMBER_TEXT, SIGN_TEXT, STAR9_TEXT, TUVI_STARS, CENTER_TEXT, DAY_MASTER, MAYA_SIGNS, DASHA_TEXT } from '../data/text';
import type { MenhlyResult } from '../engine';
import type { AreaEvidence, AreaKey } from '../synth';
import { NAKSHATRAS } from '../systems/veda';
import type { PalaceName, TuviPalace } from '../systems/tuvi';
import type { Element } from '../core/types';

export const signText = (sign: string) => SIGN_TEXT[(SIGNS as readonly string[]).indexOf(sign)] ?? '';
export const nakText = (name: string) => NAKSHATRA_TEXT[NAKSHATRAS.indexOf(name)] ?? '';
export const numText = (n: number) => NUMBER_TEXT[n] ?? { trait: 'chưa đủ chữ cái trong tên để đọc', lesson: 'nhập đủ họ tên khai sinh để có số này' };
/** Cung theo hoàng đạo của một điểm; null nếu cung đổi trong ngày sinh. */
export const signOfPoint = (r: MenhlyResult, key: string): string | null => { const p = r.tay.facts.points.find(x => x.key === key); return p?.signCertain ? p.sign : null; };
export const palaceOf = (r: MenhlyResult, name: PalaceName): TuviPalace | null => r.tuvi.facts.chart?.palaces.find(p => p.name === name) ?? null;
export const starsIn = (p: TuviPalace) => p.major.length ? p.major.map(s => s.name) : p.borrowed ?? [];
export const palaceText = (p: TuviPalace, field: 'self' | 'work' | 'money' | 'love') => starsIn(p).map(s => `${s}: ${TUVI_STARS[s][field]}`).join('; ') || 'cung trống, nên đọc theo hoàn cảnh';
export const extremes = (shares: Record<Element, number>) => { const e = (Object.entries(shares) as [Element, number][]).sort((a, b) => b[1] - a[1]); return { most: e[0], least: e[e.length - 1] }; };

export function areaEvidence(r: MenhlyResult): Record<AreaKey, AreaEvidence[]> {
  const b = r.battu.facts, dm = DAY_MASTER[b.dayMaster.stem], t = r.tay.facts, v = r.veda.facts, n = r.thanso.facts, hd = r.hd.facts, km = r.kymon.facts.board, x = extremes(b.elements);
  const ev = (system: string, text: string | null | false | undefined) => (text ? [{ system, text }] : []);
  const pal = (name: PalaceName, field: 'self' | 'work' | 'money' | 'love') => { const p = palaceOf(r, name); return ev('Tử Vi', p && `cung ${name}: ${palaceText(p, field)}`); };
  const sign = (key: string, what: string) => { const s = signOfPoint(r, key); return ev('Chiêm tinh Tây', s && `${what} ở ${s}: ${signText(s)}`); };
  const god = (g: string) => `${g} ${b.tenGodGroups[g]}% (${GOD_GROUPS[g].meaning}): ${b.tenGodGroups[g] >= 28 ? GOD_GROUPS[g].much : b.tenGodGroups[g] < 10 ? GOD_GROUPS[g].little : 'ở mức vừa'}`;
  const star9 = r.cuutinh.facts.yearStar, karaka = (k: string) => { const e = Object.entries(v.karakas ?? {}).find(([name]) => name.includes(k)); return e?.[1]; };
  const maya = r.maya.facts.traditional, useful = ELEMENT_INFO[b.usefulGod.useful];
  return {
    tinh_cach: [
      ...ev('Bát Tự', `nhật chủ ${b.dayMaster.stem} như ${dm.image}: ${dm.text}`), ...pal('Mệnh', 'self'), ...sign('sun', 'Mặt Trời'), ...ev('Chiêm tinh Tây', t.ascendant && `Cung Mọc ${t.ascendant.sign}: ${signText(t.ascendant.sign)}`),
      ...ev('Vệ Đà', v.moonNakshatra && `Mặt Trăng ở ${v.moonNakshatra.name}: ${nakText(v.moonNakshatra.name)}`), ...ev('Thần số', `Số chủ đạo ${n.lifePath.value}: ${numText(n.lifePath.value).trait}`),
      ...ev('Human Design', hd.type && `${hd.type.name} (${hd.type.vi}): ${hd.type.strategy.toLowerCase()}`), ...ev('Cửu Tinh', `${star9.name}: ${STAR9_TEXT[star9.number - 1]}`),
    ],
    su_nghiep: [
      ...ev('Bát Tự', `dụng thần ${b.usefulGod.useful} hợp: ${useful.jobs}`), ...ev('Bát Tự', god('Quan Sát')), ...pal('Quan Lộc', 'work'), ...ev('Chiêm tinh Tây', t.midheaven && `Thiên Đỉnh ${t.midheaven.sign}: được biết đến là người ${signText(t.midheaven.sign)}`),
      ...sign('saturn', 'Thổ Tinh, nơi cần rèn,'), ...ev('Vệ Đà', karaka('Sự nghiệp') && `sao chỉ nghề là ${karaka('Sự nghiệp')}: ${DASHA_TEXT[karaka('Sự nghiệp')!]}`),
      ...ev('Thần số', `Số sứ mệnh ${n.expression.value}: ${numText(n.expression.value).trait}`), ...ev('Human Design', hd.type && `chiến lược khi nhận việc: ${hd.type.strategy.toLowerCase()}`), ...ev('Kỳ Môn', km && `cửa ${km.self.door}: ${DOOR_TEXT[km.self.door]}`),
    ],
    tai_loc: [
      ...ev('Bát Tự', god('Tài')), ...pal('Tài Bạch', 'money'), ...ev('Chiêm tinh Tây', t.cusps && `nhà 2 mở ở ${t.cusps[1].replace(/ \d.*/, '')}: kiếm tiền theo cách ${signText(t.cusps[1].replace(/ \d.*/, ''))}`), ...sign('jupiter', 'Mộc Tinh, nơi dễ mở rộng,'),
      ...ev('Vệ Đà', v.yogas.some(y => y.name.includes('Dhana')) && 'có Dhana Yoga, tổ hợp về của cải'), ...ev('Thần số', n.missingNumbers.includes(8) ? 'tên thiếu số 8: kỹ năng quản tiền cần học có chủ đích' : [n.lifePath, n.expression].some(k => k.root === 8 || k.root === 4) && 'có số 4 hoặc 8 ở vị trí chính: hợp quản lý nguồn lực'),
    ],
    tinh_cam: [
      ...ev('Bát Tự', `sao phối ngẫu: ${b.marriage.spouseStarAt.length ? b.marriage.spouseStarAt.join('; ') : 'không lộ trong các trụ đã biết, thường gặp duyên theo vận'}; cung phối ngẫu ở chi ${b.marriage.spousePalace}`), ...pal('Phu Thê', 'love'), ...ev('Tử Vi', palaceOf(r, 'Phúc Đức') && `cung Phúc Đức (độ bền của gắn bó, đọc cùng Phu Thê): ${palaceText(palaceOf(r, 'Phúc Đức')!, 'self')}`),
      ...sign('venus', 'Kim Tinh, cách yêu,'), ...sign('mars', 'Hỏa Tinh, cách theo đuổi,'), ...ev('Vệ Đà', karaka('Bạn đời') && `sao chỉ bạn đời là ${karaka('Bạn đời')}`), ...ev('Thần số', `Số linh hồn ${n.soul.value}: trong lòng cần được ${numText(n.soul.value).trait}`),
      ...ev('Human Design', hd.defined.includes('Cảm Xúc') ? CENTER_TEXT['Cảm Xúc'].defined : hd.open.includes('Cảm Xúc') && CENTER_TEXT['Cảm Xúc'].open),
    ],
    gia_dinh: [
      ...pal('Phụ Mẫu', 'self'), ...pal('Tử Tức', 'self'), ...pal('Điền Trạch', 'money'), ...sign('moon', 'Mặt Trăng, cảm giác về nhà,'), ...ev('Bát Tự', b.relations.filter(q => q.between.includes('Năm') && q.between.includes('Ngày') || q.between.includes('Tháng') && q.between.includes('Ngày')).map(q => `${q.type} ${q.detail} (${q.between})`).join('; ') || 'trụ ngày không xung hợp mạnh với trụ năm, tháng: quan hệ gia đình ít kéo đẩy'),
      ...ev('Cửu Tinh', `${star9.name}: trong nhà thường là người ${STAR9_TEXT[star9.number - 1]}`),
    ],
    suc_khoe: [
      ...ev('Bát Tự', `${x.most[0]} nhiều nhất (${x.most[1]}%): ${ELEMENT_INFO[x.most[0]].much}, để ý ${ELEMENT_INFO[x.most[0]].organs}`), ...ev('Bát Tự', `${x.least[0]} ít nhất (${x.least[1]}%): ${ELEMENT_INFO[x.least[0]].little}, nên nuôi ${ELEMENT_INFO[x.least[0]].organs}`),
      ...ev('Tử Vi', palaceOf(r, 'Tật Ách') && `cung Tật Ách có ${[...starsIn(palaceOf(r, 'Tật Ách')!), ...palaceOf(r, 'Tật Ách')!.minor.map(s => s.name)].join(', ')}`), ...ev('Human Design', hd.open.includes('Xương Cùng') ? CENTER_TEXT['Xương Cùng'].open : hd.defined.includes('Xương Cùng') && CENTER_TEXT['Xương Cùng'].defined),
      ...ev('Human Design', hd.open.includes('Gốc') && `trung tâm Gốc mở: ${CENTER_TEXT['Gốc'].open}`),
    ],
    hoc_van: [
      ...ev('Bát Tự', god('Ấn')), ...ev('Bát Tự', god('Thực Thương')), ...ev('Bát Tự', b.spiritStars.some(s => s.name === 'Văn Xương' && s.foundIn.length) && 'có Văn Xương trong trụ: thuận chữ nghĩa'), ...sign('mercury', 'Thủy Tinh, cách nghĩ,'),
      ...ev('Human Design', hd.defined.includes('Trí (Ajna)') ? CENTER_TEXT['Trí (Ajna)'].defined : hd.open.includes('Trí (Ajna)') && CENTER_TEXT['Trí (Ajna)'].open), ...ev('Kinh Dịch', `quẻ trên là ${r.dich.facts.upper.name} (${r.dich.facts.upper.image}): ${r.dich.facts.upper.trait}`),
    ],
    tinh_than: [
      ...pal('Phúc Đức', 'self'), ...ev('Maya', `${maya.name}, ${MAYA_SIGNS[maya.sign - 1]}`), ...sign('node', 'Bắc Đẩu, hướng lớn lên,'), ...sign('neptune', 'Hải Vương'), ...ev('Gene Keys', r.genekeys.facts.keys.map(k => (k.key ? `khóa ${k.key} từ ${k.shadow} sang ${k.gift}` : '')).filter(Boolean)[0]),
      ...ev('Human Design', (() => { const l = hd.profile ? Number(hd.profile[0]) : 0; return l > 0 && `hồ sơ ${hd.profile}: ${LINE_TEXT[l - 1]}`; })()),
    ],
  };
}
