'use client';
import { useId } from 'react';
import { BRANCHES } from '@/lib/menhly/core/canchi';
import { isValidDate, lunarToSolar, solarToLunar, type Ymd } from '@/lib/menhly/core/lunar';
import { sky } from '@/lib/menhly/sky';
import { BACKDROP, ZODIAC, type Constellation } from './constellations';
import type { Person } from './PersonFields';

const f = (n: number) => Number(n.toFixed(2));
const hourNumber = (time: string): number | null => (/^\d{2}:\d{2}$/.test(time) ? Number(time.slice(0, 2)) + Number(time.slice(3)) / 60 : null);
const branchOf = (h: number) => Math.floor(((Math.floor(h) + 1) % 24) / 2);
export const hourLabel = (time: string): string | null => { const n = hourNumber(time); if (n === null) return null; const h = branchOf(n); return `Giờ ${BRANCHES[h]}, từ ${(h * 2 + 23) % 24}:00 đến ${h * 2}:59.`; };

/** Ngày dương lịch của người đang nhập; null khi chưa nhập đủ. */
export function solarDate(p: Pick<Person, 'dob' | 'calendar' | 'leapMonth'>): Ymd | null {
  const [year, month, day] = p.dob.split('-').map(Number);
  if (!(year >= 1900 && year <= 2100) || !month || !day) return null;
  if (p.calendar === 'lunar') return lunarToSolar({ year, month, day, leap: p.leapMonth });
  return isValidDate({ year, month, day }) ? { year, month, day } : null;
}
export const parseDay = (s: string): Ymd => { const [year, month, day] = s.split('-').map(Number); return { year, month, day }; };

/** Mặt trăng đúng pha của một ngày. */
export function Moon({ phase, className = '' }: { phase: number; className?: string }) {
  const id = useId().replace(/\W/g, ''), k = Math.cos((phase * Math.PI) / 180), R = 100, light = (1 - k) / 2;
  const lit = `M0,${-R}A${R},${R} 0 0 1 0,${R}A${f(Math.abs(k) * R)},${R} 0 0 ${k > 0 ? 0 : 1} 0,${-R}Z`;
  return (
    <svg className={`moon ${className}`} viewBox="-160 -160 320 320" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}h`}><stop offset=".55" stopColor="#ffe3b8" stopOpacity=".55" /><stop offset=".72" stopColor="#ffb894" stopOpacity=".2" /><stop offset="1" stopColor="#ffb894" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}s`} cx=".42" cy=".38" r=".7"><stop offset="0" stopColor="#fffaf0" /><stop offset=".65" stopColor="#f6e3c4" /><stop offset="1" stopColor="#d9b99b" /></radialGradient>
        <filter id={`${id}t`} x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency=".021" numOctaves="5" seed="11" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 .42  0 0 0 0 .34  0 0 0 0 .42  2.6 0 0 0 -1.12" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={`${id}r`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".075" numOctaves="5" seed="4" result="n" />
          <feDiffuseLighting in="n" surfaceScale="1.7" diffuseConstant="1.27" lightingColor="#fff"><feDistantLight azimuth="215" elevation="52" /></feDiffuseLighting>
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={`${id}b`} x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id={`${id}c`}><circle r={R} /></clipPath>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220"><path d={lit} fill="#fff" filter={`url(#${id}b)`} transform={phase > 180 ? 'scale(-1 1)' : undefined} /></mask>
      </defs>
      <circle r="158" fill={`url(#${id}h)`} opacity={f(0.25 + light * 0.75)} />
      <g clipPath={`url(#${id}c)`}>
        <circle r={R} fill="#252a57" />
        <g opacity=".16"><circle r={R} fill="#cfd3ff" filter={`url(#${id}t)`} /></g>
        <g mask={`url(#${id}m)`}>
          <circle r={R} fill={`url(#${id}s)`} />
          <circle r={R} fill="#fff" filter={`url(#${id}t)`} />
          <circle r={R} fill="#fff" filter={`url(#${id}r)`} style={{ mixBlendMode: 'multiply' }} opacity=".55" />
        </g>
      </g>
    </svg>
  );
}

export const SIGN_NAMES = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
const GLYPHS = [
  'M-7,-4C-7,-10-1,-9 0,0V8M0,0C1,-9 7,-10 7,-4', 'M-5,3a5,5 0 1 0 10,0a5,5 0 1 0-10,0M-7,-8C-5,-1 5,-1 7,-8', 'M-7,-8Q0,-5 7,-8M-7,8Q0,5 7,8M-3,-6.6V6.6M3,-6.6V6.6',
  'M-6.5,-2.5a2.5,2.5 0 1 0 5,0a2.5,2.5 0 1 0-5,0C-6,-8 4,-8 8,-5M6.5,2.5a2.5,2.5 0 1 0-5,0a2.5,2.5 0 1 0 5,0C6,8-4,8-8,5', 'M-7,3a2.8,2.8 0 1 0 5.6,0a2.8,2.8 0 1 0-5.6,0M-1.6,2C-8,-9 6,-11 4,-3C3,2 1,8 7,7',
  'M-8,-7Q-6,-7-6,-4V6M-6,-4Q-4,-9-2,-4V6M-2,-4Q0,-9 2,-4V4Q2,8 7,9M2,-2Q7,-6 7,-1Q7,5-1,9', 'M-8,7H8M-8,3H-3C-8,-8 8,-8 3,3H8', 'M-8,-7Q-6,-7-6,-4V6M-6,-4Q-4,-9-2,-4V6M-2,-4Q0,-9 2,-4V4Q2,8 8,6M5.5,3.5L8,6L6,9',
  'M-7,7L7,-7M0,-7H7V0M-5,-1L1,5', 'M-8,-7Q-5,-7-5,0V5M-5,-1Q-2,-9 0,-3V4Q0,9-4,9M0,3a3.4,3.4 0 1 1 3.4,3.4Q1,6.4 0,3', 'M-8,-1L-4,-5L-1,-1L3,-5L6,-1L8,-3M-8,5L-4,1L-1,5L3,1L6,5L8,3', 'M-6,-8Q0,0-6,8M6,-8Q0,0 6,8M-7,0H7',
];
function Figure({ c, on, transform, dot = 1 }: { c: Constellation; on?: boolean; transform: string; dot?: number }) {
  return <g className={`figure${on ? ' on' : ''}`} transform={transform}><path d={c.path} />{c.stars.map(([x, y], i) => { const size = (i % 3 ? 1.4 : 2.1) * dot; return <g key={i}>{dot < 1 && <circle className="halo" cx={x} cy={y} r={f(size * 3.4)} />}<circle cx={x} cy={y} r={f(size)} /></g>; })}</g>;
}
const ticks = (count: number, from: number, to: (i: number) => number) => Array.from({ length: count }, (_, i) => { const a = (i / count) * 2 * Math.PI, r = to(i); return `M${f(Math.sin(a) * from)},${f(-Math.cos(a) * from)}L${f(Math.sin(a) * r)},${f(-Math.cos(a) * r)}`; }).join('');

/** Bánh xe trời: vòng ngoài là 12 cung hoàng đạo xoay theo Mặt Trời, bên trong là 12 chòm sao cùng tên, ở giữa là trăng của ngày ấy. */
export function SkyWheel({ person, today }: { person: Person; today: string }) {
  const born = solarDate(person), day = born ?? parseDay(today), h = hourNumber(person.birthTime);
  const { sun, phase } = sky(day, h ?? 12), lunar = solarToLunar(day), sign = Math.floor(sun / 30), edge = sun % 30;
  const near = edge < 0.6 ? (sign + 11) % 12 : edge > 29.4 ? (sign + 1) % 12 : null;
  return (
    <div className="wheel">
      <div className="dial" aria-hidden="true">
        <svg viewBox="-300 -300 600 600">
          <g className="ring" style={{ transform: `rotate(${f(-sun)}deg)` }}>
            <circle r="292" /><circle r="236" />
            <path className="fine" d={ticks(72, 292, i => (i % 6 ? 286 : 236))} />
            {ZODIAC.map((c, i) => <Figure key={`c${i}`} c={c} on={i === sign} transform={`rotate(${i * 30 + 15}) translate(0 -194) scale(.72)`} />)}
            {GLYPHS.map((d, i) => <path key={i} className={`glyph${i === sign ? ' on' : ''}`} d={d} transform={`rotate(${i * 30 + 15}) translate(0 -262) scale(1.45)`} />)}
          </g>
          <path className="hand" d="M0,-300L6,-314H-6Z" />
        </svg>
        <Moon phase={phase} />
      </div>
      <p className="tonight" aria-live="polite">
        {born ? <><b>Bầu trời ngày {day.day}/{day.month}/{day.year}</b>Trăng {lunar.day} âm lịch, Mặt Trời ở {near === null ? SIGN_NAMES[sign] : `ranh giới ${SIGN_NAMES[sign]} và ${SIGN_NAMES[near]}`}.</>
          : <><b>Bầu trời hôm nay</b>Trăng {lunar.day} âm lịch. Nhập ngày sinh để xoay về hôm bạn ra đời.</>}
      </p>
    </div>
  );
}

/** Hai mặt trăng của hai ngày sinh, chồng lên nhau. */
export function TwoMoons({ a, b, today }: { a: Person; b: Person; today: string }) {
  const phase = (p: Person) => sky(solarDate(p) ?? parseDay(today), hourNumber(p.birthTime) ?? 12).phase;
  return <div className="moons" aria-hidden="true"><Moon phase={phase(a)} /><Moon phase={phase(b)} /></div>;
}

/* Vị trí sao cố định để máy chủ và trình duyệt vẽ giống nhau. */
const STARS = (() => { let s = 20; const next = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: 150 }, () => ({ x: f(next() * 100), y: f(next() * 100), r: f(0.5 + next() ** 4 * 1.5), o: f(0.2 + next() * 0.6) })); })();
export function Stars() {
  return (
    <svg className="stars-bg" aria-hidden="true">
      <g className="dust">{STARS.map((s, i) => <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} opacity={s.o} />)}</g>
      {BACKDROP.map(([c, x, y, size, turn], i) => <svg key={i} x={`${x}%`} y={`${y}%`} overflow="visible"><Figure c={c} dot={100 / size} transform={`rotate(${turn}) scale(${size / 100})`} /></svg>)}
    </svg>
  );
}
