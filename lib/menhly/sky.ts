/** Bầu trời gần đúng để vẽ hình trên trang. Số liệu trong báo cáo lấy từ Swiss Ephemeris, không lấy từ đây. */
import { jdn, type Ymd } from './core/lunar';

const rad = Math.PI / 180, norm = (x: number) => ((x % 360) + 360) % 360;
/** Hoàng kinh Mặt Trời và góc pha Mặt Trăng (0 trăng non, 180 trăng tròn), tính bằng độ. `hour` là giờ Việt Nam. */
export function sky(d: Ymd, hour = 12): { sun: number; phase: number } {
  const n = jdn(d) - 2451545 + (hour - 19) / 24;
  const g = (357.528 + 0.9856003 * n) * rad, sun = 280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  const m = (134.963 + 13.064993 * n) * rad, mean = 218.316 + 13.176396 * n, e = (mean - sun) * rad;
  const moon = mean + 6.289 * Math.sin(m) + 1.274 * Math.sin(2 * e - m) + 0.658 * Math.sin(2 * e) - 0.186 * Math.sin(g);
  return { sun: norm(sun), phase: norm(moon - sun) };
}
export const todayInVietnam = (): string => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
