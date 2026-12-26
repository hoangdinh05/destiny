/** Chia báo cáo thành từng mục cho trang web. Nội dung giữ nguyên, chỉ đổi cách trình bày. */
import type { Section } from '../view';
import type { Block, Report } from './blocks';
import { blockHtml, inline } from './render';

const plain = (s: string) => s.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim();
const LABELS: [RegExp, string][] = [[/ĐỌC PHẦN NÀY LÀ ĐỦ HIỂU/, 'Tổng quan'], [/CHƯA CÓ GIỜ SINH/, 'Khi chưa có giờ sinh'], [/^PHỤ LỤC A/, 'Phụ lục: thu hẹp giờ sinh'], [/^Mức hợp:/, 'Mức hợp']];
const sentence = (s: string) => LABELS.find(([re]) => re.test(s))?.[1] ?? (s === s.toLocaleUpperCase('vi') ? s.charAt(0) + s.slice(1).toLocaleLowerCase('vi') : s);
/** Thanh ký tự và dãy ngôi sao thành hình vẽ có nhãn cho trình đọc màn hình. */
const drawer = (max: number) => (s: string) => inline(s)
  .replace(/[█░]{4,}/g, m => { const n = m.split('█').length - 1; return `<span class="meter" role="img" aria-label="${n} trên ${m.length}"><i style="width:${(n / m.length) * 100}%"></i></span>`; })
  .replace(/⭐+/g, m => { const n = Math.min(max, m.length); return `<span class="pips" role="img" aria-label="${n} trên ${max}" title="${n}/${max}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(max - n)}</span>`; });
const web = drawer(5), agreement = drawer(3);
/** Mức đồng thuận giữa các hệ có 3 bậc, còn mức của năm và tháng có 5 bậc. */
const isAgreement = (b: Block) => b.t === 'table' && (b.head.includes('Ký hiệu') || b.head.includes('Độ tin'));

export function toSections(r: Report): Section[] {
  // Mục lục của bản Word có sẵn tên ngắn, viết hoa đúng, của từng phần.
  const names = new Map<number, string>();
  for (const b of r.blocks) if (b.t === 'ul') for (const i of b.items) { const m = /^Phần (\d+)\. (.+)$/.exec(i); if (m) names.set(Number(m[1]), m[2]); }
  const out: Section[] = [];
  for (const b of r.blocks) {
    if (b.t !== 'h') { if (out.length) out[out.length - 1].html += blockHtml(b, isAgreement(b) ? agreement : web); continue; }
    const text = plain(b.text);
    if (b.level > 1) { out[out.length - 1].html += `<h${b.level + 1}>${web(/^TÓM TẮT/.test(text) ? 'Tóm tắt' : b.level === 3 ? b.text : text)}</h${b.level + 1}>`; continue; }
    const m = /^PHẦN (\d+)\. (.+)$/.exec(text), part = m ? Number(m[1]) : null;
    out.push({ part, label: part ? names.get(part) ?? sentence(m![2]) : sentence(text), html: '' });
  }
  const kept = out.filter(s => s.label !== 'Mục lục'), first = kept.findIndex(s => s.label === 'Tổng quan');
  return first > 0 ? [kept[first], ...kept.filter((_, i) => i !== first)] : kept;
}
