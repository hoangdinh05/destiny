/**
 * Giờ mặt trời thật = giờ đồng hồ + (kinh độ nơi sinh − kinh tuyến múi giờ) × 4 phút + phương trình thời gian.
 * Phương trình thời gian dùng công thức gần đúng của NOAA (https://gml.noaa.gov/grad/solcalc/solareqns.PDF), đủ để xét ranh giới hai giờ của giờ chi.
 */
import { mod } from './canchi';
import type { Ymd } from './calendar';

export interface SolarTime { hour: number; minute: number; branch: number; /** lệch ngày so với ngày đồng hồ */ dayOffset: number; minutes: number }

function equationOfTime(d: Ymd, hour: number): number {
  const start = Date.UTC(d.year, 0, 1), days = (Date.UTC(d.year + 1, 0, 1) - start) / 86_400_000, dayIndex = (Date.UTC(d.year, d.month - 1, d.day) - start) / 86_400_000;
  const g = (2 * Math.PI / days) * (dayIndex + (hour - 12) / 24);
  return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
}
export function solarTime(d: Ymd, hour: number, minute: number, lon: number, tz: number): SolarTime {
  const total = Math.round((hour * 60 + minute + (lon - tz * 15) * 4 + equationOfTime(d, hour + minute / 60)) * 60), minutes = mod(total, 86_400) / 60;
  return { hour: Math.floor(minutes / 60), minute: Math.floor(minutes % 60), minutes, dayOffset: Math.floor(total / 86_400), branch: Math.floor(mod(minutes + 60, 1440) / 120) };
}
/** Từ 23 giờ theo mặt trời là sang ngày mới. */
export const pillarDayOffset = (s: SolarTime): number => s.dayOffset + (s.minutes >= 1380 ? 1 : 0);
