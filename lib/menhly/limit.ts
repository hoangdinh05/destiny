/**
 * Giới hạn lượt gọi khi trang mở cho nhiều người, gồm hai lớp:
 * - Cookie trên máy người dùng: đúng qua mọi máy chủ, nhưng xóa cookie hay mở cửa sổ ẩn danh là mất.
 * - Bộ đếm theo địa chỉ mạng trong bộ nhớ một tiến trình: khởi động lại là về không, nhiều máy chủ thì mỗi máy đếm riêng.
 */
import { createHash } from 'node:crypto';

export class LimitError extends Error {}
const DAY = 86_400_000, MINUTE = 60_000;
export class Counter {
  private seen = new Map<string, { n: number; until: number }>();
  constructor(private span: number) {}
  /** Cộng `cost` nếu còn hạn mức; hết thì trả false và không cộng. */
  take(key: string, max: number, cost = 1, now = Date.now()): boolean {
    if (this.seen.size > 5000) for (const [k, v] of this.seen) if (v.until <= now) this.seen.delete(k);
    let e = this.seen.get(key);
    if (!e || e.until <= now) { e = { n: 0, until: now + this.span }; this.seen.set(key, e); }
    if (e.n + cost > max) return false;
    e.n += cost;
    return true;
  }
}
const perMinute = new Counter(MINUTE), perDay = new Counter(DAY), everyone = new Counter(DAY);
/** Địa chỉ do proxy gần nhất ghi (mục cuối); các mục trước đó người gọi tự đặt được. */
const caller = (req: Request) => req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'khong-ro';
const setting = (name: string, fallback: number) => { const n = Number(process.env[name]); return process.env[name] && Number.isFinite(n) && n >= 0 ? n : fallback; };

export function limitCompute(req: Request): void {
  if (!perMinute.take(caller(req), setting('REPORTS_PER_MINUTE', 20))) throw new LimitError('Bạn thao tác hơi nhanh. Đợi một phút rồi thử lại.');
}
/** Trên Vercel mặc định 5 người mỗi máy. Chạy ở máy riêng thì không giới hạn, trừ khi tự đặt CHARTS_PER_DEVICE. */
const perDevice = (): number => setting('CHARTS_PER_DEVICE', process.env.VERCEL ? 5 : Infinity);
const HOUR = 3_600_000, COOKIE = 'luot';
/** Ngày theo giờ Việt Nam, và số giây tới nửa đêm. */
const clock = (now: number) => ({ day: new Date(now + 7 * HOUR).toISOString().slice(0, 10), rest: Math.ceil((DAY - ((now + 7 * HOUR) % DAY)) / 1000) });
interface Used { people: string[]; ai: number }
/** Nội dung cookie: `ngày.số lượt AI.mã người-mã người`. Cookie lạ hoặc của hôm trước coi như chưa dùng gì. */
function readUsed(cookie: string | null | undefined, now: number): Used {
  const m = /^(\d{4}-\d\d-\d\d)\.(\d{1,4})\.([\w-]{0,2000})$/.exec(cookie ?? '');
  return m && m[1] === clock(now).day ? { ai: Number(m[2]), people: [...new Set(m[3].split('-').filter(Boolean))] } : { ai: 0, people: [] };
}
const cookieOf = (req: Request) => req.headers.get('cookie')?.split(/;\s*/).find(c => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
/** Số người mới còn xem được hôm nay; null khi không giới hạn. */
export function chartsLeft(cookie: string | null | undefined, now = Date.now()): number | null {
  const max = perDevice();
  return max === Infinity ? null : Math.max(0, max - readUsed(cookie, now).people.length);
}
export const LIMIT_COOKIE = COOKIE;

interface Born { day: number; month: number; year: number; gender: string }
const networks = new Counter(DAY);
/**
 * Tính lượt cho những người được xem. Một người là một ngày sinh và giới tính, nên sửa tên, thử giờ sinh khác,
 * tải Word hay hỏi AI về người đã xem trong ngày đều không tốn thêm. Trả về hàm gắn cookie vào phản hồi.
 */
export function takeCharts(req: Request, people: Born[], aiCalls = 0, now = Date.now()): { left: number | null; stamp: (res: Response) => Response } {
  const max = perDevice();
  if (max === Infinity) return { left: null, stamp: res => res };
  const { day, rest } = clock(now), used = readUsed(cookieOf(req), now), ip = caller(req);
  const ids = [...new Set(people.map(p => createHash('sha256').update(`${day}|${p.year}-${p.month}-${p.day}|${p.gender}`).digest('hex').slice(0, 12)))];
  const fresh = ids.filter(id => !used.people.includes(id)), left = Math.max(0, max - used.people.length);
  if (fresh.length > left) throw new LimitError(`${left ? `Hôm nay máy này còn ${left} lượt, mà lần xem này cần ${fresh.length} lượt` : `Hôm nay máy này đã xem đủ ${max} người`}. Lượt mới có sau 0 giờ đêm. Những người đã xem hôm nay vẫn mở lại được.`);
  if (used.ai + aiCalls > setting('AI_CALLS_PER_PERSON', 15)) throw new LimitError(AI_SPENT);
  if (fresh.length && !networks.take(ip, setting('CHARTS_PER_NETWORK', 40), fresh.length, now)) throw new LimitError('Mạng bạn đang dùng đã xem quá nhiều lá số trong hôm nay. Hãy quay lại vào ngày mai.');
  const value = `${day}.${used.ai + aiCalls}.${[...used.people, ...fresh].join('-')}`, secure = process.env.VERCEL ? '; Secure' : '';
  return { left: left - fresh.length, stamp: res => { res.headers.append('Set-Cookie', `${COOKIE}=${value}; Path=/; Max-Age=${rest}; HttpOnly; SameSite=Lax${secure}`); return res; } };
}
const AI_SPENT = 'Bạn đã dùng hết lượt AI của hôm nay. Báo cáo của những người đã xem vẫn mở được.';
/** `calls` là số lượt gọi AI mà yêu cầu này sẽ tốn. */
export function limitAi(req: Request, calls: number): void {
  limitCompute(req);
  if (!perDay.take(caller(req), setting('AI_CALLS_PER_PERSON', 15), calls)) throw new LimitError(AI_SPENT);
  if (!everyone.take('all', setting('AI_CALLS_PER_DAY', 200), calls)) throw new LimitError('Trang đã hết lượt AI miễn phí của hôm nay. Báo cáo và hợp đôi vẫn dùng bình thường.');
}
