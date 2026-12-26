/** Kiểm tra dữ liệu gửi lên API và gom cách trả lỗi. */
import { AiError } from './ai';
import { InputError, type Place, type RawInput } from './core/types';
import { LimitError } from './limit';
import type { AiSections } from './report';

type Json = Record<string, unknown>;
const MAX_BODY = 200_000;
export const asObject = (v: unknown): Json => { if (!v || typeof v !== 'object' || Array.isArray(v)) throw new InputError('Dữ liệu gửi lên không hợp lệ'); return v as Json; };
export async function readBody(req: Request): Promise<Json> {
  const text = await req.text();
  if (text.length > MAX_BODY) throw new InputError('Dữ liệu gửi lên quá dài');
  let body: unknown;
  try { body = JSON.parse(text); } catch { throw new InputError('Dữ liệu gửi lên không hợp lệ'); }
  return asObject(body);
}
const str = (v: unknown, max: number): string => { const s = typeof v === 'string' ? v.trim() : ''; if (s.length > max) throw new InputError(`Nội dung quá dài (tối đa ${max} ký tự)`); return s; };
const num = (v: unknown, label: string): number | undefined => { if (v === '' || v == null) return undefined; const n = Number(v); if (!Number.isFinite(n)) throw new InputError(`${label} phải là số`); return n; };
export const text = str;

export function parsePerson(value: unknown): RawInput {
  const v = asObject(value), lat = num(v.lat, 'Vĩ độ'), lon = num(v.lon, 'Kinh độ'), name = str(v.place, 80);
  if ((lat === undefined) !== (lon === undefined)) throw new InputError('Vĩ độ và kinh độ phải nhập cùng nhau');
  const place: string | Place | null = lat !== undefined && lon !== undefined ? { name: name || 'Tọa độ nhập tay', lat, lon } : name || null;
  const face = v.face ? Object.fromEntries(Object.entries(asObject(v.face)).filter(([, x]) => typeof x === 'string' && x)) as Record<string, string> : null;
  return { name: str(v.name, 80), gender: str(v.gender, 5), dob: str(v.dob, 10), calendar: (str(v.calendar, 5) || undefined) as RawInput['calendar'], leapMonth: v.leapMonth === true, birthTime: str(v.birthTime, 5) || null, place, tz: num(v.tz, 'Múi giờ'), asOf: str(v.asOf, 10) || undefined, trueSolarTime: v.trueSolarTime === true, tuviSchool: (str(v.tuviSchool, 5) || undefined) as RawInput['tuviSchool'], face };
}
export function parseAi(value: unknown): AiSections {
  if (!value) return {};
  const v = asObject(value), out: AiSections = {};
  for (const k of ['14', '15', '16'] as const) if (v[k]) out[k] = str(v[k], 20_000);
  return out;
}
/** Lỗi nhập liệu và lỗi AI trả nguyên lời; lỗi khác ghi log và trả câu chung. */
export const handle = (run: (req: Request) => Promise<Response>) => async (req: Request): Promise<Response> => {
  try { return await run(req); } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    if (e instanceof LimitError) return Response.json({ error: e.message }, { status: 429 });
    if (e instanceof AiError) return Response.json({ error: e.message }, { status: 503 });
    console.error(e);
    return Response.json({ error: 'Có lỗi khi tính lá số. Hãy thử lại; nếu vẫn lỗi, xem nhật ký máy chủ.' }, { status: 500 });
  }
};
export const wordResponse = (data: Buffer, fileName: string): Response =>
  new Response(new Uint8Array(data), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="${fileName}.docx"`, 'Cache-Control': 'no-store' } });
