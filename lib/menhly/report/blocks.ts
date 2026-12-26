/** Báo cáo là một danh sách khối đơn giản; mỗi định dạng xuất (Markdown, HTML, Word) tự dựng từ đây. Trong chữ, **...** là in đậm. */
export type Block =
  | { t: 'h'; level: 1 | 2 | 3; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  /** simple: nói đơn giản; summary: tóm tắt; warn: lưu ý; ai: đoạn do AI viết */
  | { t: 'note'; tone: 'simple' | 'summary' | 'warn' | 'ai'; text: string };
export interface Report { title: string; subtitle: string; fileName: string; blocks: Block[]; /** true = các mục lớn chạy liền, không sang trang */ compact?: boolean }

export class Doc {
  blocks: Block[] = [];
  private partNo = 0;
  private subNo = 0;
  h(level: 1 | 2 | 3, text: string) { this.blocks.push({ t: 'h', level, text }); return this; }
  part(n: number, title: string) { this.partNo = n; this.subNo = 0; return this.h(1, `PHẦN ${n}. ${title}`); }
  sub(title: string) { return this.h(2, `${this.partNo}.${++this.subNo}. ${title}`); }
  p(...texts: (string | null | undefined | false)[]) { for (const text of texts) if (text) this.blocks.push({ t: 'p', text }); return this; }
  ul(items: (string | null | undefined | false)[]) { const list = items.filter((x): x is string => !!x); if (list.length) this.blocks.push({ t: 'ul', items: list }); return this; }
  table(head: string[], rows: string[][]) { if (rows.length) this.blocks.push({ t: 'table', head, rows }); return this; }
  simple(text: string) { this.blocks.push({ t: 'note', tone: 'simple', text }); return this; }
  warn(text: string) { this.blocks.push({ t: 'note', tone: 'warn', text }); return this; }
  summary(text: string) { this.h(2, `📌 TÓM TẮT PHẦN ${this.partNo}`); this.blocks.push({ t: 'note', tone: 'summary', text }); return this; }
}
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const bar = (value: number, max: number, width = 10) => { const n = Math.max(0, Math.min(width, Math.round((value / max) * width))); return '█'.repeat(n) + '░'.repeat(width - n); };
export const stars = (n: number) => '⭐'.repeat(n) || 'không có';
/** 2026-12-05 → 05/12/2026; 2026-12 → 12/2026 */
export const vnDate = (iso: string) => iso.replace(/(\d{4})-(\d{2})(?:-(\d{2}))?/g, (_, y, m, d) => (d ? `${d}/${m}/${y}` : `${m}/${y}`));
export const list = (items: string[], empty = 'không có') => (items.length ? items.join(', ') : empty);
export const slug = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').split(/[^A-Za-z0-9]+/).filter(Boolean).map(cap).join('');
