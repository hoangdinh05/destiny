import { Reading } from '@/components/Reading';
import { aiConfig } from '@/lib/menhly/ai';
import { PLACE_NAMES } from '@/lib/menhly/core/input';
import { FACE_TRAITS } from '@/lib/menhly/systems/nhantuong';

export const dynamic = 'force-dynamic';
export default function Page() {
  return (
    <>
      <div className="intro"><h1>Một ngày sinh, mười ba cách đọc</h1><p>Nhập thông tin để có báo cáo 16 phần. Không biết giờ sinh vẫn xem được: báo cáo sẽ ghi rõ điều nào chắc, điều nào còn chờ giờ.</p></div>
      <Reading places={PLACE_NAMES} hasAi={aiConfig() !== null} traits={FACE_TRAITS.map(t => ({ key: t.key, label: t.label, group: t.group, options: t.options.map(o => [o[0], o[1]] as [string, string]) }))} />
    </>
  );
}
