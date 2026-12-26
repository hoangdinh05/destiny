import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Unbounded } from 'next/font/google';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Stars } from '@/components/Sky';
import './globals.css';

const font = Be_Vietnam_Pro({ subsets: ['vietnamese', 'latin'], weight: ['400', '600'], display: 'swap' });
const display = Unbounded({ subsets: ['vietnamese', 'latin'], weight: ['300', '500'], display: 'swap', variable: '--display' });
export const metadata: Metadata = { title: { default: 'Mệnh lý 13 hệ thống', template: '%s | Mệnh lý 13 hệ thống' }, description: 'Lập báo cáo mệnh lý 16 phần từ 13 hệ thống, kể cả khi không biết giờ sinh.', robots: { index: false } };

export const viewport: Viewport = { themeColor: '#0c1430', colorScheme: 'dark' };

/* AGPL yêu cầu người dùng trang tải được mã nguồn đang chạy. */
const source = process.env.NEXT_PUBLIC_SOURCE_URL || 'https://github.com/hoangdinh05/destiny';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={display.variable}>
      <body className={font.className}>
        <Stars />
        <header className="bar"><div className="top">
          <Link href="/" className="brand">Mệnh lý 13 hệ thống</Link>
          <Nav />
        </div></header>
        <main>{children}</main>
        <footer className="foot">Kết quả để tham khảo và suy ngẫm, không thay cho lời khuyên y tế, pháp lý hay tài chính. Điểm số là thang tự đặt, không phải xác suất. Trang này không lưu dữ liệu bạn nhập, chỉ dùng một cookie để đếm lượt xem trong ngày, tự hết hạn lúc nửa đêm. Phần mềm tự do theo giấy phép AGPL-3.0: <a href={source}>xem mã nguồn</a>.</footer>
      </body>
    </html>
  );
}
