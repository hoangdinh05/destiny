import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const font = Be_Vietnam_Pro({ subsets: ['vietnamese', 'latin'], weight: ['400', '600', '800'], display: 'swap' });
export const metadata: Metadata = { title: { default: 'Mệnh lý 13 hệ thống', template: '%s | Mệnh lý 13 hệ thống' }, description: 'Lập báo cáo mệnh lý 16 phần từ 13 hệ thống, kể cả khi không biết giờ sinh.', robots: { index: false } };

/* AGPL yêu cầu người dùng trang tải được mã nguồn đang chạy. */
const source = process.env.NEXT_PUBLIC_SOURCE_URL || 'https://github.com/hoangdinh05/destiny';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={font.className}>
        <header className="top">
          <Link href="/" className="brand">Mệnh lý 13 hệ thống</Link>
          <nav aria-label="Chính"><Link href="/">Lá số</Link><Link href="/hop-doi">Hợp đôi</Link></nav>
        </header>
        <main>{children}</main>
        <footer className="foot">Kết quả để tham khảo và suy ngẫm, không thay cho lời khuyên y tế, pháp lý hay tài chính. Điểm số là thang tự đặt, không phải xác suất. Trang này không lưu dữ liệu bạn nhập. Phần mềm tự do theo giấy phép AGPL-3.0: <a href={source}>xem mã nguồn</a>.</footer>
      </body>
    </html>
  );
}
