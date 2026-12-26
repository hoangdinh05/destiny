/** Dựng báo cáo 16 phần. Có giờ sinh: bố cục đầy đủ. Không có giờ sinh: bố cục có nhãn mức chắc và 12 kịch bản. */
import type { MenhlyResult } from '../engine';
import { synthesize, type Synthesis } from '../synth';
import { Doc, slug, type Report } from './blocks';
import { areaEvidence } from './evidence';
import { appendixHours, opening, part14, part15, part16, type AiSections } from './synthesis';
import { systemParts } from './systems';

export type { AiSections };
export const synthesis = (r: MenhlyResult): Synthesis => synthesize(r, areaEvidence);
export function buildReport(r: MenhlyResult, ai: AiSections = {}): Report {
  const d = new Doc(), s = synthesis(r), { input } = r, known = input.time !== null, p2 = (n: number) => String(n).padStart(2, '0');
  opening(d, r, s); systemParts(d, r); part14(d, r, s, ai['14']); part15(d, r, s, ai['15']); part16(d, r, s, ai['16']);
  if (!known) appendixHours(d, r);
  return {
    title: 'PHÂN TÍCH MỆNH LÝ 13 HỆ THỐNG',
    subtitle: `${input.name} · ${input.gender === 'M' ? 'Nam' : 'Nữ'} · ${p2(input.day)}/${p2(input.month)}/${input.year}${known ? ` ${p2(input.time!.hour)}:${p2(input.time!.minute)}` : ' · chưa rõ giờ sinh'}${input.place ? ` · ${input.place.name}` : ''}`,
    fileName: `phan_tich_menh_ly_${slug(input.name)}_13HeThong`, blocks: d.blocks,
  };
}
