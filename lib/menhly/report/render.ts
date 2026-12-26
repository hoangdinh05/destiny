/** Xuất báo cáo ra Markdown, HTML và Word. */
import { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow, TextRun, WidthType } from 'docx';
import type { Block, Report } from './blocks';

export function toMarkdown(r: Report): string {
  const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const out = [`# ${r.title}`, r.subtitle];
  for (const b of r.blocks) {
    if (b.t === 'h') out.push(`${'#'.repeat(b.level + 1)} ${b.text}`);
    else if (b.t === 'p') out.push(b.text);
    else if (b.t === 'ul') out.push(b.items.map(i => `- ${i}`).join('\n'));
    else if (b.t === 'note') out.push(`> ${b.tone === 'simple' ? '📌 **NÓI ĐƠN GIẢN:** ' : ''}${b.text}`);
    else out.push([b.head, b.head.map(() => '---'), ...b.rows].map(x => `| ${x.map(cell).join(' | ')} |`).join('\n'));
  }
  return out.join('\n\n') + '\n';
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const inline = (s: string) => escape(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
/** Một khối thành HTML, mọi chữ đều đã thoát ký tự HTML. `text` cho phép trang web đổi cách vẽ chữ. */
export function blockHtml(b: Exclude<Block, { t: 'h' }>, text: (s: string) => string = inline): string {
  if (b.t === 'p') return `<p>${text(b.text)}</p>`;
  if (b.t === 'ul') return `<ul>${b.items.map(i => `<li>${text(i)}</li>`).join('')}</ul>`;
  if (b.t === 'note') return `<div class="note note-${b.tone}">${b.tone === 'simple' ? '<b>Nói đơn giản.</b> ' : ''}${text(b.text)}</div>`;
  return `<div class="tbl" tabindex="0"><table><thead><tr>${b.head.map(h => `<th scope="col">${text(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(row => `<tr>${row.map(c => `<td>${text(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
export function toHtmlBody(r: Report): string {
  let n = 0;
  return r.blocks.map(b => (b.t !== 'h' ? blockHtml(b) : b.level === 1 ? `<h2 id="muc-${++n}">${inline(b.text)}</h2>` : `<h${b.level + 1}>${inline(b.text)}</h${b.level + 1}>`)).join('\n');
}
export const toHtmlPage = (r: Report): string => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(`${r.title} - ${r.subtitle}`)}</title><style>
body{font:17px/1.65 system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;color:#1b2430}h1,h2,h3,h4{line-height:1.25;color:#1f4e79}h2{margin-top:3rem;border-top:2px solid #1f4e79;padding-top:1rem}
.tbl{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.92em}th,td{border:1px solid #ccd3da;padding:.4em .6em;text-align:left;vertical-align:top}th{background:#eef3f8}.note{border-left:4px solid #1f4e79;background:#f3f6f9;padding:.7em 1em;margin:1em 0}
</style></head><body><h1>${escape(r.title)}</h1><p>${escape(r.subtitle)}</p>${toHtmlBody(r)}</body></html>`;

/* ── Word ── */
const BLUE = '2E5C8A', WIDTH = 9638; // khổ A4 trừ lề 2 cm, đơn vị twip
const NOTE_FILL = { simple: 'FFF7E0', summary: 'E8F3EC', warn: 'FBEDE6', ai: 'F1EEF9' } as const;
const runs = (text: string, extra: { color?: string; bold?: boolean; size?: number } = {}) =>
  text.split(/(\*\*.+?\*\*)/).filter(Boolean).map(s => (s.startsWith('**') && s.endsWith('**') ? new TextRun({ ...extra, text: s.slice(2, -2), bold: true }) : new TextRun({ ...extra, text: s })));
/** Độ rộng cột theo lượng chữ, có mức sàn để cột ngắn không bị bóp gãy từ. */
function columnWidths(head: string[], rows: string[][]): number[] {
  const longestWord = (s: string) => Math.max(0, ...s.split(/\s+/).map(w => (/[█░]/.test(w) ? w.length * 1.6 : /[⭐★☆]/.test(w) ? [...w].length * 2.4 : w.length))), cells = head.map((h, i) => [h, ...rows.map(r => r[i] ?? '')]);
  const floor = cells.map(c => Math.max(...c.map(longestWord)) * 105 + 260), weight = cells.map(c => Math.min(44, Math.max(...c.map(x => x.length))));
  const rest = Math.max(0, WIDTH - floor.reduce((a, b) => a + b, 0)), total = weight.reduce((a, b) => a + b, 0), scale = Math.min(1, WIDTH / floor.reduce((a, b) => a + b, 0));
  const w = floor.map((f, i) => Math.floor(f * scale + (weight[i] / total) * rest));
  w[w.length - 1] += WIDTH - w.reduce((a, b) => a + b, 0);
  return w;
}
function wordTable(b: Extract<Block, { t: 'table' }>): Table {
  const widths = columnWidths(b.head, b.rows), line = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' }, size = b.head.length >= 6 ? 17 : 19;
  const cell = (text: string, i: number, fill: string | null, head: boolean) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 90, right: 90 }, ...(fill ? { shading: { type: ShadingType.CLEAR, fill, color: 'auto' } } : {}),
    children: [new Paragraph({ spacing: { after: 0 }, children: runs(text, head ? { bold: true, color: 'FFFFFF', size } : { size }) })],
  });
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, borders: { top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line },
    rows: [new TableRow({ tableHeader: true, cantSplit: true, children: b.head.map((h, i) => cell(h, i, BLUE, true)) }), ...b.rows.map((r, j) => new TableRow({ cantSplit: true, children: b.head.map((_, i) => cell(r[i] ?? '', i, j % 2 ? 'EEF3FA' : null, false)) }))],
  });
}
export async function toDocx(r: Report): Promise<Buffer> {
  const children: (Paragraph | Table)[] = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: r.compact ? 400 : 1200, after: 200 }, children: [new TextRun({ text: r.title, bold: true, size: 44, color: BLUE })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: r.subtitle, size: 24, color: '555555' })] }),
  ];
  const LEVEL = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];
  let first = true;
  for (const b of r.blocks) {
    if (b.t === 'h') { children.push(new Paragraph({ heading: LEVEL[b.level - 1], pageBreakBefore: b.level === 1 && !first && !r.compact, keepNext: true, children: [new TextRun(b.text)] })); if (b.level === 1) first = false; }
    else if (b.t === 'p') children.push(new Paragraph({ spacing: { after: 120 }, children: runs(b.text) }));
    else if (b.t === 'ul') for (const i of b.items) children.push(new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: runs(i) }));
    else if (b.t === 'note') children.push(new Paragraph({
      spacing: { before: 80, after: 160 }, indent: { left: 120, right: 120 }, shading: { type: ShadingType.CLEAR, fill: NOTE_FILL[b.tone], color: 'auto' }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: BLUE, space: 8 } },
      children: [...(b.tone === 'simple' ? [new TextRun({ text: '📌 NÓI ĐƠN GIẢN: ', bold: true })] : []), ...runs(b.text)],
    }));
    else children.push(wordTable(b), new Paragraph({ spacing: { after: 120 }, children: [] }));
  }
  const heading = (size: number, before: number, after: number) => ({ run: { font: 'Calibri', size, bold: true, color: BLUE }, paragraph: { spacing: { before, after } } });
  const doc = new Document({
    title: r.title, creator: 'Mệnh lý 13 hệ thống', styles: { default: { document: { run: { font: 'Calibri', size: 22 }, paragraph: { spacing: { line: 276 } } }, heading1: heading(32, 240, 160), heading2: heading(26, 220, 100), heading3: heading(23, 160, 80) } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ['Trang ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], size: 18, color: '777777' })] })] }) },
      children,
    }],
  });
  return Packer.toBuffer(doc);
}
