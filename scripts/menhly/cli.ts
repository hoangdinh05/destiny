/**
 * CLI mệnh lý. Chạy `npm run menhly -- --help` để xem hướng dẫn.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { writeSections } from '../../lib/menhly/ai';
import { computeCompat } from '../../lib/menhly/compat';
import type { RawInput } from '../../lib/menhly/core/types';
import { computeMenhly } from '../../lib/menhly/engine';
import { buildReport } from '../../lib/menhly/report';
import type { Report } from '../../lib/menhly/report/blocks';
import { buildCompatReport } from '../../lib/menhly/report/compat';
import { toDocx, toHtmlPage, toMarkdown } from '../../lib/menhly/report/render';

const HELP = `Lập báo cáo mệnh lý 13 hệ thống, 16 phần.

  npm run menhly -- --name "Nguyễn Văn A" --gender nam --dob 2000-01-31 --time 07:30 --place "Hà Nội"

Người được xem
  --name, --gender (nam|nữ), --dob YYYY-MM-DD   bắt buộc
  --lunar             ngày sinh ở --dob là âm lịch; thêm --leap nếu sinh tháng nhuận
  --time HH:MM        bỏ trống nếu không biết giờ sinh
  --place "Tỉnh"      hoặc --lat và --lon
  --tz 7              múi giờ lúc sinh
  --true-solar        lập giờ theo mặt trời thật
  --school viet|nghe  phái Tử Vi: Việt Nam hoặc Nghê Hải Hạ
  --face "tran=cao_rong,mat=sau"   mô tả nhân tướng (mã ở lib/menhly/systems/nhantuong.ts)
  --as-of YYYY-MM-DD  ngày xem, mặc định hôm nay

Xem hợp đôi: thêm thông tin người thứ hai
  --name2 --gender2 --dob2 --time2 --place2 --lat2 --lon2 --tz2 --lunar2 --leap2

Kết quả
  --format docx|md|html|json   mặc định docx
  --out tệp           mặc định bao-cao/<tên>.<đuôi>
  --ai                nhờ AI viết thêm phần 14 đến 16 (cần AI_API_KEY trong .env.local)`;

const text = { type: 'string' } as const, flag = { type: 'boolean' } as const;
async function main() {
  const { values: v } = parseArgs({ options: {
    help: flag, name: text, gender: text, dob: text, time: text, place: text, lat: text, lon: text, tz: text, name2: text, gender2: text, dob2: text, time2: text, place2: text, lat2: text, lon2: text, tz2: text,
    lunar: flag, leap: flag, lunar2: flag, leap2: flag, 'as-of': text, 'true-solar': flag, school: text, face: text, format: text, out: text, ai: flag,
  } });
  if (v.help) return console.log(HELP);
  try { process.loadEnvFile('.env.local'); } catch { /* không có tệp thì dùng biến môi trường sẵn có */ }
  const person = (s: '' | '2'): RawInput => {
    const name = v[`name${s}`], gender = v[`gender${s}`], dob = v[`dob${s}`], lat = v[`lat${s}`], lon = v[`lon${s}`], place = v[`place${s}`], tz = v[`tz${s}`];
    if (!name || !gender || !dob) throw new Error(`Cần --name${s}, --gender${s} và --dob${s}. Gõ --help để xem hướng dẫn.`);
    if (v[`leap${s}`] && !v[`lunar${s}`]) throw new Error(`--leap${s} chỉ dùng cùng --lunar${s}`);
    if (!lat !== !lon) throw new Error(`--lat${s} và --lon${s} phải đi cùng nhau`);
    return {
      name, gender, dob, calendar: v[`lunar${s}`] ? 'lunar' : 'solar', leapMonth: v[`leap${s}`], birthTime: v[`time${s}`] ?? null, asOf: v['as-of'], trueSolarTime: v['true-solar'], tuviSchool: v.school as RawInput['tuviSchool'], tz: tz === undefined ? undefined : Number(tz),
      place: lat && lon ? { name: place ?? 'Tọa độ nhập tay', lat: Number(lat), lon: Number(lon) } : place ?? null, face: !s && v.face ? Object.fromEntries(v.face.split(',').map(x => x.split('=').map(y => y.trim()))) : null,
    };
  };
  const format = v.format ?? /\.(docx|md|html|json)$/.exec(v.out ?? '')?.[1] ?? 'docx';
  if (!['docx', 'md', 'html', 'json'].includes(format)) throw new Error(`Định dạng không hỗ trợ: ${format} (chọn docx, md, html hoặc json)`);
  const a = computeMenhly(person('')), pair = v.name2 || v.dob2 || v.gender2 ? computeCompat(a, computeMenhly(person('2'))) : null;
  for (const w of [...a.input.warnings, ...(pair?.b.input.warnings ?? [])]) console.error(`Lưu ý: ${w}`);
  let report: Report;
  if (pair) report = buildCompatReport(pair);
  else {
    const ai = v.ai ? await writeSections(a) : { sections: {}, errors: [] };
    for (const e of ai.errors) console.error(`AI: ${e}`);
    report = buildReport(a, ai.sections);
  }
  const out = v.out ?? join('bao-cao', `${report.fileName}.${format}`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, format === 'docx' ? await toDocx(report) : format === 'md' ? toMarkdown(report) : format === 'html' ? toHtmlPage(report) : JSON.stringify(pair ?? a, null, 2));
  console.log(`Đã ghi ${out}`);
}
main().catch(e => { console.error(`Lỗi: ${(e as Error).message}`); process.exitCode = 1; });
