/**
 * Nhân tướng: đọc từ mô tả do người dùng chọn, không đọc ảnh. Mỗi nét có vài lựa chọn; bỏ trống nét nào thì không nói về nét đó.
 * Lời đọc chỉ nói xu hướng tính cách theo tướng học cổ, không phán đẹp xấu, bệnh tật hay sang hèn.
 */
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';
import { InputError } from '../core/types';

type Option = [code: string, label: string, reading: string, theme: ThemeCode];
export interface FaceTrait { key: string; label: string; group: 'Khuôn mặt' | 'Bàn tay'; meaning: string; options: Option[] }
export const FACE_TRAITS: FaceTrait[] = [
  { key: 'dang_mat', label: 'Dáng mặt', group: 'Khuôn mặt', meaning: 'khí chất chung theo ngũ hành', options: [
    ['dai', 'Dài, thanh', 'hình Mộc: ham học, có lý tưởng, hợp phát triển đường dài', 'tri_thuc'], ['nhon', 'Trán rộng, cằm nhọn', 'hình Hỏa: nhanh, nhiệt, giàu ý tưởng, cần nhịp nghỉ', 'sang_tao'], ['vuong', 'Vuông, xương hàm rõ', 'hình Kim: quyết đoán, giữ nguyên tắc', 'ky_luat'],
    ['tron', 'Tròn, đầy', 'hình Thủy: linh hoạt, dễ gần, khéo giao tiếp', 'ket_noi'], ['day', 'Đầy đặn, chắc nịch', 'hình Thổ: vững vàng, đáng tin, chậm mà chắc', 'nuoi_duong']] },
  { key: 'tran', label: 'Trán (thượng đình, trước 30 tuổi)', group: 'Khuôn mặt', meaning: 'học hành, tư duy, giai đoạn đầu đời', options: [
    ['cao_rong', 'Cao và rộng', 'thích suy nghĩ, thuận đường học, hay nhìn xa', 'tri_thuc'], ['vua', 'Vừa phải', 'cân bằng giữa nghĩ và làm', 'ky_luat'], ['thap', 'Thấp hoặc hẹp', 'học bằng thực hành tốt hơn lý thuyết, thường bứt lên từ trung vận', 'tu_chu']] },
  { key: 'long_may', label: 'Lông mày', group: 'Khuôn mặt', meaning: 'cảm xúc, bạn bè, anh chị em', options: [
    ['dam_ro', 'Đậm, nét rõ', 'có chính kiến, trọng tình nghĩa', 'tu_chu'], ['thanh_cong', 'Thanh, cong nhẹ', 'tinh tế, mềm mỏng, dễ hòa hợp', 'ket_noi'], ['thua', 'Thưa, nhạt', 'giữ cảm xúc trong lòng, độc lập trong quan hệ', 'noi_tam'], ['giao', 'Hai mày gần nhau', 'tập trung cao, hay nghĩ nhiều, nên tập thả lỏng', 'noi_tam']] },
  { key: 'mat', label: 'Mắt', group: 'Khuôn mặt', meaning: 'tinh thần, cách nhìn đời (35–40 tuổi)', options: [
    ['to_sang', 'To, sáng', 'cởi mở, giàu cảm xúc, học nhanh qua quan sát', 'sang_tao'], ['dai_hep', 'Dài, hẹp', 'kín đáo, quan sát kỹ, tính đường dài', 'tri_thuc'], ['sau', 'Sâu', 'nội tâm, nghĩ kỹ trước khi nói', 'noi_tam'], ['cup', 'Đuôi mắt hơi cụp', 'hiền, dễ đồng cảm, cần biết từ chối', 'nuoi_duong']] },
  { key: 'mui', label: 'Mũi (trung đình, 41–50 tuổi)', group: 'Khuôn mặt', meaning: 'cái tôi, tiền bạc trung vận', options: [
    ['cao_thang', 'Cao, thẳng', 'tự trọng cao, có trách nhiệm, thích tự quyết', 'tu_chu'], ['dau_tron', 'Đầu mũi tròn, cánh mũi đầy', 'biết giữ tiền, thực tế', 'tai_loc'], ['nho', 'Nhỏ, gọn', 'khéo thích nghi, hợp làm cùng người khác', 'ket_noi'], ['go', 'Sống mũi có gờ', 'cá tính mạnh, cần học cách nhường', 'tu_chu']] },
  { key: 'go_ma', label: 'Gò má', group: 'Khuôn mặt', meaning: 'quyền lực, cách đứng trước đám đông', options: [
    ['cao', 'Cao, rõ', 'có khả năng đứng mũi chịu sào', 'lanh_dao'], ['day', 'Đầy, tròn', 'được người khác ủng hộ', 'ket_noi'], ['phang', 'Phẳng', 'thích làm chuyên môn hơn tranh vị trí', 'tri_thuc']] },
  { key: 'mieng', label: 'Miệng', group: 'Khuôn mặt', meaning: 'lời nói, hưởng thụ (51–60 tuổi)', options: [
    ['rong_day', 'Rộng, môi đầy', 'nói năng ấm, hào phóng', 'ket_noi'], ['nho_mong', 'Nhỏ, môi mỏng', 'nói chọn lọc, chính xác, giữ lời', 'ky_luat'], ['can', 'Cân đối, khóe hơi hướng lên', 'lạc quan, dễ tạo thiện cảm', 'ket_noi']] },
  { key: 'tai', label: 'Tai', group: 'Khuôn mặt', meaning: 'nền tảng tuổi nhỏ (1–14 tuổi)', options: [
    ['day_dai', 'Dày, dái tai rõ', 'nền tảng tốt, biết lắng nghe', 'nuoi_duong'], ['mong', 'Mỏng', 'nhạy, tiếp thu nhanh, cần giữ sức', 'noi_tam'], ['venh', 'Hơi vểnh', 'độc lập, thích làm theo cách riêng', 'tu_chu']] },
  { key: 'cam', label: 'Cằm (hạ đình, sau 50 tuổi)', group: 'Khuôn mặt', meaning: 'ý chí, hậu vận', options: [
    ['day_tron', 'Đầy, tròn', 'hậu vận ấm, biết chăm nhà', 'nuoi_duong'], ['vuong', 'Vuông', 'bền bỉ, theo việc đến cùng', 'ky_luat'], ['nhon', 'Nhọn, nhỏ', 'thiên về trí hơn sức, nên lo sớm cho tuổi già', 'tri_thuc'], ['che', 'Cằm chẻ', 'có sức hút, thích được công nhận', 'sang_tao']] },
  { key: 'dang_tay', label: 'Dáng bàn tay', group: 'Bàn tay', meaning: 'cách làm việc', options: [
    ['dat', 'Lòng vuông, ngón ngắn', 'tay Đất: thực tế, chắc tay, thích kết quả cụ thể', 'ky_luat'], ['khi', 'Lòng vuông, ngón dài', 'tay Khí: phân tích, thích trao đổi ý tưởng', 'tri_thuc'], ['lua', 'Lòng dài, ngón ngắn', 'tay Lửa: nhiệt, hành động nhanh', 'tu_chu'], ['nuoc', 'Lòng dài, ngón dài', 'tay Nước: nhạy cảm, giàu tưởng tượng', 'sang_tao']] },
  { key: 'duong_tam', label: 'Đường tim', group: 'Bàn tay', meaning: 'cách yêu thương', options: [
    ['cong', 'Cong lên giữa ngón trỏ và ngón giữa', 'bộc lộ tình cảm, ấm áp', 'ket_noi'], ['thang', 'Thẳng, ngang', 'yêu bằng lý trí, thể hiện qua việc làm', 'ky_luat'], ['ngan', 'Ngắn', 'cần không gian riêng trong tình cảm', 'tu_chu'], ['nhanh', 'Nhiều nhánh', 'nhiều cảm xúc, nhiều mối quan tâm', 'noi_tam']] },
  { key: 'duong_tri', label: 'Đường trí', group: 'Bàn tay', meaning: 'cách suy nghĩ', options: [
    ['dai_thang', 'Dài, thẳng', 'tư duy logic, có hệ thống', 'tri_thuc'], ['cong_xuong', 'Cong xuống', 'tư duy hình ảnh, sáng tạo', 'sang_tao'], ['ngan', 'Ngắn', 'quyết nhanh, thực tế', 'tu_chu'], ['tach', 'Tách xa đường đời ở đầu', 'độc lập sớm, dám thử', 'tu_chu']] },
  { key: 'duong_doi', label: 'Đường đời', group: 'Bàn tay', meaning: 'nhịp sống, sức bền (không nói tuổi thọ)', options: [
    ['cong_rong', 'Cong rộng, rõ', 'nhiều sức sống, thích vận động', 'thay_doi'], ['sat', 'Đi sát gò ngón cái', 'giữ sức, thích nhịp sống yên', 'noi_tam'], ['dut_noi', 'Có đoạn đứt nối', 'đời có những lần đổi hướng rõ', 'thay_doi']] },
];
export interface NhantuongFacts { given: boolean; readings: { key: string; label: string; group: string; choice: string; meaning: string; reading: string }[] }

export function computeNhantuong(input: BirthInput): SystemResult<NhantuongFacts> {
  const readings: NhantuongFacts['readings'] = [], themes: ThemeCode[] = [];
  for (const [key, code] of Object.entries(input.face ?? {})) {
    if (!code) continue;
    const t = FACE_TRAITS.find(x => x.key === key), o = t?.options.find(x => x[0] === code);
    if (!t || !o) throw new InputError(`Mô tả nhân tướng không hợp lệ: ${key}=${code}`);
    readings.push({ key, label: t.label, group: t.group, choice: o[1], meaning: t.meaning, reading: o[2] }); themes.push(o[3]);
  }
  // Chủ đề chỉ tính khi có ít nhất hai nét cùng nói tới, để một nét lẻ không làm lệch bảng đồng thuận.
  return { system: 'nhantuong', facts: { given: readings.length > 0, readings }, confidence: 'likely', hourDependent: [], scenarios: [], themes: [...new Set(themes.filter((t, i) => themes.indexOf(t) !== i))], timeline: [] };
}
