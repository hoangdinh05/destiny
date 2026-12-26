import type { Metadata } from 'next';
import { Couple } from '@/components/Couple';
import { PLACE_NAMES } from '@/lib/menhly/core/input';

export const metadata: Metadata = { title: 'Hợp đôi' };
export default function Page() {
  return (
    <>
      <div className="intro"><h1>Hai người hợp nhau ở đâu</h1><p>Nhập như khi xem lá số, thiếu giờ sinh vẫn được. Kết quả gồm mức hợp theo bảy hệ và năm tới của hai người theo từng tháng.</p></div>
      <Couple places={PLACE_NAMES} />
    </>
  );
}
