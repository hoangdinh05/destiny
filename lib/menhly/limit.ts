/**
 * Giới hạn lượt gọi khi trang mở cho nhiều người.
 * Đếm trong bộ nhớ của một tiến trình: khởi động lại là về không, và chạy nhiều máy chủ thì mỗi máy đếm riêng.
 */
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
/** `calls` là số lượt gọi AI mà yêu cầu này sẽ tốn. */
export function limitAi(req: Request, calls: number): void {
  limitCompute(req);
  if (!perDay.take(caller(req), setting('AI_CALLS_PER_PERSON', 15), calls)) throw new LimitError('Bạn đã dùng hết lượt AI của hôm nay. Báo cáo và hợp đôi vẫn dùng bình thường.');
  if (!everyone.take('all', setting('AI_CALLS_PER_DAY', 200), calls)) throw new LimitError('Trang đã hết lượt AI miễn phí của hôm nay. Báo cáo và hợp đôi vẫn dùng bình thường.');
}
