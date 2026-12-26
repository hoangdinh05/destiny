/** Hình vẽ nét cho từng phần của báo cáo, lấy từ chính hình đồ của mỗi hệ: quẻ sáu hào, số Maya, đồ hình Vệ Đà… */
const dot = (x: number, y: number, r = 1.8) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0`;
const ring = (r: number, x = 0, y = 0) => dot(x, y, r);
const poly = (n: number, r: number, turn = 0) => `M${Array.from({ length: n }, (_, i) => { const a = ((i / n) * 360 + turn) * (Math.PI / 180); return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`; }).join('L')}Z`;
/** [nét, chấm đặc] */
const ART: Record<number, [string, string]> = {
  0: ['M6,-19A20,20 0 1 0 19,8A16,16 0 0 1 6,-19Z', 'M14,-16L15.6,-10.6L21,-9L15.6,-7.4L14,-2L12.4,-7.4L7,-9L12.4,-10.6Z'],
  1: ['M-18,-12V12M-6,-12V12M6,-12V12M18,-12V12M-22,20H22', [-18, -6, 6, 18].map(x => dot(x, -18, 2.6)).join('')],
  2: ['M-20,-20H20V20H-20ZM-10,-20V20M10,-20V20M-20,-10H20M-20,10H20', 'M0,-8L2,-2L8,0L2,2L0,8L-2,2L-8,0L-2,-2Z'],
  3: [ring(21) + ring(15) + poly(3, 15, 20) + 'M-12,9L9,-12', dot(5.1, -14.1) + dot(9.6, 11.5) + dot(-14.8, 2.6)],
  4: ['M-20,-20H20V20H-20ZL20,20M20,-20L-20,20M0,-20L20,0L0,20L-20,0Z', dot(0, -10)],
  5: ['M-22,2Q0,-20 22,2Q0,22-22,2Z' + ring(7, 0, 1) + 'M0,-14V-21M-11,-11L-15,-17M11,-11L15,-17', dot(0, 1, 2.6)],
  6: ['', [[0, -17], [-6, -6], [6, -6], [-12, 5], [0, 5], [12, 5], [-18, 16], [-6, 16], [6, 16], [18, 16]].map(([x, y]) => dot(x, y, 2.6)).join('')],
  7: ['M0,-23L6,-14H-6ZM-6,-12H6L0,-4ZM0,-2L6,4L0,10L-6,4ZM-5,14H5V22H-5ZM-20,8L-11,13L-20,18ZM20,8L11,13L20,18Z', dot(0, 4)],
  8: ['M-18,-18H18M-18,-11H-4M4,-11H18M-18,-4H18M-18,3H18M-18,10H-4M4,10H18M-18,17H18', ''],
  9: [[-14, 0, 14].flatMap(x => [-14, 0, 14].map(y => ring(5, x, y))).join('') + 'M0,-9V-5M0,5V9M-9,0H-5M5,0H9', dot(0, 0, 2.4)],
  10: ['M-9,-22C-9,-11 9,-11 9,0S-9,11-9,22M9,-22C9,-11-9,-11-9,0S9,11 9,22M-8,-18H8M-8,-4H8M-8,4H8M-8,18H8', ''],
  11: [poly(8, 22, 22.5) + poly(8, 15, 22.5) + 'M0,-12L4,0L0,12L-4,0Z', dot(0, 0)],
  12: ['M-18,4H18V10H-18ZM-18,14H18V20H-18Z', dot(-11, -7, 4) + dot(0, -7, 4) + dot(11, -7, 4)],
  13: [ring(22) + ring(15) + ring(8), dot(0, 0, 3) + dot(0, -22, 2.2) + dot(19, 11, 2.2) + dot(-13, 7.5, 2.2) + dot(13, -7.5, 2.2) + dot(-8, 0) + dot(-19, -11, 2.2)],
  14: [ring(12, 0, -8) + ring(12, -8, 6) + ring(12, 8, 6), dot(0, 1)],
  15: [Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, p = (t: number, r: number) => `${(Math.sin(a + t) * r).toFixed(1)},${(-Math.cos(a + t) * r).toFixed(1)}`; return `M0,0Q${p(-0.45, 14)} ${p(0, 22)}Q${p(0.45, 14)} 0,0`; }).join(''), ''],
  16: ['M-22,10H22M-13,10A13,13 0 0 1 13,10M0,-9V-18M-13,-3L-19,-9M13,-3L19,-9M-14,16H14M-7,21H7', ''],
};
export function Emblem({ part }: { part: number | null }) {
  const [line, solid] = ART[part ?? 0];
  return <svg className="emblem" viewBox="-25 -25 50 50" aria-hidden="true"><path d={line} /><path className="solid" d={solid} /></svg>;
}
export const SYSTEMS: [string, string][] = [
  ['Bát Tự', 'Bốn trụ can chi và ngũ hành'], ['Tử Vi', 'Mười hai cung và các sao'], ['Chiêm tinh Tây', 'Hành tinh, cung và góc chiếu'], ['Vệ Đà', 'Bầu trời theo chòm sao thật'], ['Nhân tướng', 'Khuôn mặt và bàn tay'],
  ['Thần số', 'Con số từ tên và ngày sinh'], ['Human Design', 'Kiểu năng lượng và cách quyết định'], ['Kinh Dịch', 'Quẻ sáu hào'], ['Kỳ Môn', 'Chín cung, tám cửa'], ['Gene Keys', 'Từ bóng tối tới món quà'],
  ['Cửu Tinh và Bát Trạch', 'Hướng hợp và năm vận'], ['Maya', 'Lịch thiêng 260 ngày'], ['Thất Chính Tứ Dư', 'Bảy thiên thể và bốn điểm ảo'],
];
