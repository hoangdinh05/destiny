/** Bảng diễn giải dùng cho mẫu lời văn. Giọng: xưng "mình", gọi "bạn", nói xu hướng chứ không khẳng định số phận. */
import type { Element, ThemeCode } from '../core/types';

export const DAY_MASTER: Record<string, { image: string; text: string; care: string }> = {
  Giáp: { image: 'một cây lớn đang vươn thẳng', text: 'ngay thẳng, có chí tiến lên, thích làm trụ cho người khác', care: 'cứng quá thì dễ gãy: học cách uốn theo gió' },
  Ất: { image: 'một dây leo mềm mà bền', text: 'khéo léo, dễ thích nghi, biết tìm chỗ tựa để vươn', care: 'đừng để mình lệ thuộc vào chỗ tựa' },
  Bính: { image: 'mặt trời giữa trưa', text: 'nhiệt tình, rộng rãi, có mặt ở đâu là nơi đó ấm lên', care: 'sáng cả ngày thì mệt: cần giờ lặn' },
  Đinh: { image: 'ngọn đèn trong phòng', text: 'ấm, tinh tế, soi rõ những chỗ người khác bỏ qua', care: 'gió nhỏ cũng làm chao: chọn nơi yên để cháy lâu' },
  Mậu: { image: 'một ngọn núi', text: 'vững, đáng tin, chậm mà chắc', care: 'núi khó dời: thử đổi góc nhìn thường xuyên hơn' },
  Kỷ: { image: 'mảnh ruộng màu mỡ', text: 'bao dung, chịu khó, biết nuôi người và việc', care: 'ruộng cũng cần nghỉ vụ' },
  Canh: { image: 'khối kim loại chờ rèn', text: 'cương quyết, trọng lẽ phải, chịu được áp lực', care: 'đừng dùng cái cứng ấy với chính mình' },
  Tân: { image: 'viên ngọc cần mài', text: 'tinh tế, có gu, trọng phẩm chất', care: 'cầu toàn dễ thành tự trách' },
  Nhâm: { image: 'một dòng sông lớn', text: 'thông minh, phóng khoáng, nghĩ rộng', care: 'nước đầy cần có chỗ chảy: học rồi thì làm' },
  Quý: { image: 'giọt sương, mạch nước ngầm', text: 'nhạy cảm, sâu, thấm vào lòng người', care: 'giữ ranh giới để khỏi thấm hết buồn của người khác' },
};
export const ELEMENT_INFO: Record<Element, { direction: string; colors: string; jobs: string; organs: string; habits: string; much: string; little: string }> = {
  Mộc: { direction: 'Đông, Đông Nam', colors: 'xanh lá', jobs: 'giáo dục, xuất bản, thiết kế, nông lâm, chăm sóc sức khỏe', organs: 'gan, gân cơ, mắt', habits: 'đi bộ nơi có cây, giãn cơ, đọc sách', much: 'nhiều ý tưởng, dễ sốt ruột', little: 'khó khởi động việc mới' },
  Hỏa: { direction: 'Nam', colors: 'đỏ, cam, hồng', jobs: 'truyền thông, giảng dạy, công nghệ, biểu diễn, ẩm thực, năng lượng', organs: 'tim mạch, giấc ngủ', habits: 'vận động ra mồ hôi, ra nắng buổi sáng, trình bày trước người khác', much: 'nhiệt, nhanh, dễ kiệt sức', little: 'thiếu hứng khởi, ngại lộ diện' },
  Thổ: { direction: 'Tây Nam, Đông Bắc', colors: 'vàng, nâu', jobs: 'bất động sản, nhân sự, vận hành, kế toán, nông nghiệp', organs: 'dạ dày, tiêu hóa', habits: 'ăn đúng bữa, dọn nhà, giữ lịch cố định', much: 'chắc chắn, dễ ì', little: 'thiếu cảm giác an toàn, dễ dao động' },
  Kim: { direction: 'Tây, Tây Bắc', colors: 'trắng, bạc', jobs: 'tài chính, luật, kỹ thuật, cơ khí, kiểm soát chất lượng', organs: 'phổi, da, hô hấp', habits: 'tập thở, sắp xếp ngăn nắp, cam kết bằng văn bản', much: 'nguyên tắc, dễ khắt khe', little: 'khó dứt khoát, khó nói không' },
  Thủy: { direction: 'Bắc', colors: 'đen, xanh nước biển', jobs: 'nghiên cứu, dữ liệu, thương mại, vận tải, tư vấn', organs: 'thận, bàng quang, nội tiết', habits: 'uống đủ nước, bơi, viết nhật ký', much: 'nghĩ sâu, dễ nghĩ quá nhiều', little: 'khó thả lỏng, thiếu linh hoạt' },
};
export const GOD_GROUPS: Record<string, { meaning: string; much: string; little: string }> = {
  'Tỷ Kiếp': { meaning: 'bản thân, bạn bè, cạnh tranh', much: 'tự lực, nhiều bạn, cũng dễ hao tiền vì bạn', little: 'cần chủ động tìm đồng đội' },
  'Thực Thương': { meaning: 'biểu đạt, sáng tạo, sản phẩm làm ra', much: 'nhiều ý tưởng, nói thẳng', little: 'tập nói ra và làm ra sản phẩm, đừng chỉ học' },
  'Tài': { meaning: 'tiền, tài sản, thực tế', much: 'nhạy với tiền và cơ hội', little: 'tiền không tự đến: cần kế hoạch và người chỉ cách' },
  'Quan Sát': { meaning: 'kỷ luật, chức vụ, áp lực', much: 'gánh trách nhiệm sớm', little: 'tự đặt khuôn khổ cho mình' },
  'Ấn': { meaning: 'tri thức, thầy cô, sự che chở', much: 'ham học, được nâng đỡ, dễ học mãi mà chưa làm', little: 'nên chủ động tìm thầy, tìm người hướng dẫn' },
};
export const SPIRIT: Record<string, string> = {
  'Thiên Ất Quý Nhân': 'hay có người giúp đúng lúc', 'Thiên Đức Quý Nhân': 'dễ gặp may khi khó', 'Nguyệt Đức Quý Nhân': 'được lòng người, giảm va chạm', 'Văn Xương': 'thuận học hành, chữ nghĩa',
  'Lộc Thần': 'có nền để tự nuôi mình', 'Kình Dương': 'sức bật mạnh, cần kiềm nóng', 'Đào Hoa': 'có duyên, dễ gây thiện cảm', 'Dịch Mã': 'hợp đi xa, đổi môi trường', 'Hoa Cái': 'thích một mình, hợp nghệ thuật, tâm linh',
  'Tướng Tinh': 'có tố chất dẫn dắt', 'Hồng Loan': 'duyên tình, chuyện vui', 'Thiên Hỷ': 'tin vui, gặp gỡ', 'Cô Thần': 'có phần thích đứng riêng', 'Quả Tú': 'giữ kín chuyện lòng', 'Không Vong': 'chỗ này dễ thấy trống, hợp với tinh thần hơn vật chất', 'Khôi Cương': 'cương nghị, tự trọng cao, không thích bị ép',
};
export const TEN_GOD_YEAR: Record<string, string> = {
  'Tỷ Kiên': 'tự lực, gặp người cùng chí', 'Kiếp Tài': 'cạnh tranh, giữ tiền cẩn thận', 'Thực Thần': 'thoải mái, sáng tạo, ăn nói có duyên', 'Thương Quan': 'bứt phá, cẩn thận lời nói với cấp trên', 'Thiên Tài': 'cơ hội tiền bạc bất ngờ, giao thiệp rộng',
  'Chính Tài': 'thu nhập đều, thực tế, chuyện gắn bó', 'Thất Sát': 'áp lực lớn, buộc phải mạnh lên', 'Chính Quan': 'trách nhiệm, được ghi nhận qua đường chính thức', 'Thiên Ấn': 'học điều lạ, nghĩ nhiều, dễ cô đơn', 'Chính Ấn': 'được che chở, học hành, giấy tờ thuận',
};

export interface TuviStarText { self: string; work: string; money: string; love: string }
export const TUVI_STARS: Record<string, TuviStarText> = {
  'Tử Vi': { self: 'có phong thái, tự trọng, muốn đứng vững bằng năng lực', work: 'hợp vị trí quản lý, điều phối', money: 'tiền đi cùng vị thế, chi cho hình ảnh', love: 'người bạn đời có cá tính, thích được tôn trọng' },
  'Thiên Cơ': { self: 'nhanh trí, hay tính toán, thích học điều mới', work: 'hợp phân tích, kế hoạch, kỹ thuật, tư vấn', money: 'tiền từ trí óc, lên xuống theo ý tưởng', love: 'người bạn đời lanh lợi, cần nói chuyện nhiều' },
  'Thái Dương': { self: 'nhiệt tình, rộng rãi, muốn được công nhận', work: 'hợp việc công chúng, giảng dạy, tổ chức', money: 'danh trước lợi sau, rộng tay', love: 'người bạn đời ấm, chủ động, bận rộn' },
  'Vũ Khúc': { self: 'thẳng, thực tế, giỏi con số', work: 'hợp tài chính, kỹ thuật, điều hành', money: 'giỏi kiếm và quản tiền, làm bằng thực lực', love: 'yêu bằng hành động, ít lời ngọt' },
  'Thiên Đồng': { self: 'hiền, dễ gần, thích yên ổn', work: 'hợp dịch vụ, chăm sóc, sáng tạo nhẹ nhàng', money: 'đủ sống thoải mái, cần kỷ luật tích lũy', love: 'người bạn đời dịu, thích cùng tận hưởng' },
  'Liêm Trinh': { self: 'nguyên tắc nhưng nhiều cảm xúc, có sức hút', work: 'hợp luật, hành chính, công nghệ, nghệ thuật', money: 'tiền đến qua cạnh tranh, cần rõ giấy tờ', love: 'tình cảm sâu, dễ ghen, cần minh bạch' },
  'Thiên Phủ': { self: 'điềm đạm, biết giữ, lo xa', work: 'hợp quản trị, tài chính, vận hành', money: 'giữ tiền tốt, thích tài sản chắc', love: 'người bạn đời vững, biết vun vén' },
  'Thái Âm': { self: 'tinh tế, nhạy, sống nhiều bên trong', work: 'hợp nghiên cứu, thiết kế, bất động sản, việc cần tỉ mỉ', money: 'tích lũy dần, hợp tài sản dài hạn', love: 'người bạn đời dịu dàng, giàu cảm xúc' },
  'Tham Lang': { self: 'đa tài, ham vui, giao thiệp giỏi', work: 'hợp kinh doanh, sáng tạo, sự kiện, bán hàng', money: 'nhiều nguồn, cần biết dừng', love: 'có sức hút, cần rõ ràng về cam kết' },
  'Cự Môn': { self: 'suy nghĩ kỹ, hay đặt câu hỏi, giỏi lý lẽ', work: 'hợp luật, giảng dạy, truyền thông, nghiên cứu', money: 'tiền từ lời nói và chuyên môn', love: 'dễ cãi vì hiểu lầm, cần nói nhẹ và sớm' },
  'Thiên Tướng': { self: 'công bằng, biết giúp, giữ hình thức', work: 'hợp trợ lý cấp cao, hành chính, nhân sự', money: 'ổn định, nhờ uy tín', love: 'người bạn đời chỉn chu, tôn trọng nhau' },
  'Thiên Lương': { self: 'chín chắn, thích che chở, có nguyên tắc sống', work: 'hợp y tế, giáo dục, tư vấn, kiểm soát', money: 'không ham, tiền đến vì được tin', love: 'người bạn đời như bạn tri kỷ, chững chạc' },
  'Thất Sát': { self: 'dứt khoát, chịu áp lực, thích tự quyết', work: 'hợp khởi nghiệp, kỹ thuật, việc cần bản lĩnh', money: 'lên nhanh xuống nhanh, cần quỹ dự phòng', love: 'cần nhiều tự do, hợp kết hôn muộn' },
  'Phá Quân': { self: 'dám bỏ cũ làm mới, không ngại khó', work: 'hợp đổi mới, dự án, công nghệ, thị trường mới', money: 'tiêu để mở đường, cần hạn mức', love: 'nhiều thay đổi, cần người cùng thích lớn lên' },
};
export const PALACE_ABOUT: Record<string, string> = {
  Mệnh: 'bạn là ai', 'Phụ Mẫu': 'cha mẹ, thầy cô, cấp trên', 'Phúc Đức': 'tâm hồn, phúc nhà', 'Điền Trạch': 'nhà cửa, nơi ở', 'Quan Lộc': 'sự nghiệp', 'Nô Bộc': 'bạn bè, đồng nghiệp',
  'Thiên Di': 'ra ngoài xã hội', 'Tật Ách': 'sức khỏe, áp lực', 'Tài Bạch': 'tiền bạc', 'Tử Tức': 'con cái, tác phẩm', 'Phu Thê': 'tình cảm, hôn nhân', 'Huynh Đệ': 'anh chị em, bạn thân',
};
export const MINOR_STARS: Record<string, string> = {
  'Lộc Tồn': 'giữ của, an toàn', 'Kình Dương': 'sắc, cạnh tranh, va chạm', 'Đà La': 'chậm, dây dưa, rèn kiên nhẫn', 'Thiên Khôi': 'quý nhân thấy rõ', 'Thiên Việt': 'quý nhân âm thầm', 'Thiên Mã': 'di chuyển, thay đổi', 'Hồng Loan': 'duyên tình',
  'Thiên Hỷ': 'tin vui', 'Đào Hoa': 'sức hút', 'Cô Thần': 'thích một mình', 'Quả Tú': 'kín chuyện lòng', 'Thiên Khốc': 'dễ xúc động', 'Thiên Hư': 'hay thấy trống', 'Long Trì': 'khéo tay, có gu', 'Phượng Các': 'thẩm mỹ, danh dự',
  'Hoa Cái': 'nghệ thuật, tâm linh', 'Tả Phù': 'người giúp', 'Hữu Bật': 'người giúp', 'Thiên Hình': 'kỷ luật, pháp lý, y tế', 'Thiên Riêu': 'cảm xúc, thu hút', 'Văn Xương': 'học hành, giấy tờ', 'Văn Khúc': 'nghệ thuật, lời nói',
  'Hỏa Tinh': 'bùng nhanh, nóng', 'Linh Tinh': 'nóng ngầm, dai', 'Địa Không': 'trống, ý tưởng lạ', 'Địa Kiếp': 'hao hụt, làm lại', Tuần: 'chậm, giảm cả tốt lẫn xấu', Triệt: 'cắt ngang lúc trẻ, nhẹ dần sau 30',
};
/** Nghĩa ngắn của sao nhỏ, chỉ gồm những sao có thể được nhắc khi luận cung. */
const SMALL_STARS: Record<string, string> = {
  'Thiên Đức': 'được nâng đỡ, dễ hóa giải', 'Nguyệt Đức': 'hiền hòa, được thương', 'Phúc Đức (sao)': 'lòng tốt được đáp lại', 'Long Đức': 'gặp khó có lối ra', 'Thiên Quan': 'được người trên giúp', 'Thiên Phúc': 'phúc lành, được che chở',
  'Đại Hao': 'chi lớn, hao tán', 'Tiểu Hao': 'chi vặt nhiều', 'Thai Phụ': 'danh hiệu, bằng cấp', 'Phong Cáo': 'được ghi nhận', 'Tướng Quân': 'thích chỉ huy', 'Phục Binh': 'chuyện sau lưng, nên rõ ràng', 'Quan Phù': 'dễ tranh cãi, nên có giấy tờ',
  'Bệnh Phù': 'dễ mệt vặt, cần nghỉ đều', 'Giải Thần': 'giảm nhẹ điều xấu', 'Thiên Y': 'hợp chăm sóc, thuốc men', 'Bạch Hổ': 'gắng sức, giữ an toàn', 'Hỷ Thần': 'chuyện vui',
};
/** Cặp sao đi cùng cung thì đọc chung một ý. */
const STAR_PAIRS: [string, string, string][] = [
  ['Tả Phù', 'Hữu Bật', 'nhiều người giúp, hợp làm cùng đội'], ['Văn Xương', 'Văn Khúc', 'vừa giỏi chữ nghĩa vừa khéo diễn đạt'], ['Thiên Khôi', 'Thiên Việt', 'quý nhân cả công khai lẫn âm thầm'], ['Địa Không', 'Địa Kiếp', 'được mất nhanh, cần quỹ dự phòng'],
  ['Hỏa Tinh', 'Linh Tinh', 'nóng vội, dễ bùng'], ['Lộc Tồn', 'Thiên Mã', 'càng đi càng có lộc'], ['Đào Hoa', 'Hồng Loan', 'duyên mạnh, dễ được để ý'], ['Thiên Khốc', 'Thiên Hư', 'hay buồn, nghĩ nhiều'], ['Long Trì', 'Phượng Các', 'có gu, trọng vẻ đẹp và danh dự'], ['Tam Thai', 'Bát Tọa', 'có chỗ đứng, được nể'],
];
const STRONG = ['Lộc Tồn', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Khôi', 'Thiên Việt', 'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Tuần', 'Triệt'];
/** Sao nói đúng chuyện của từng cung nên được ưu tiên ở cung đó. */
const PALACE_STARS: Record<string, string[]> = {
  'Mệnh': ['Hoa Cái', 'Thiên Hình', 'Đào Hoa', 'Hồng Loan', 'Cô Thần'], 'Phụ Mẫu': ['Thiên Khôi', 'Thiên Việt', 'Thiên Đức', 'Nguyệt Đức'], 'Phúc Đức': ['Phúc Đức (sao)', 'Thiên Phúc', 'Thiên Đức', 'Nguyệt Đức', 'Cô Thần', 'Quả Tú'],
  'Điền Trạch': ['Lộc Tồn', 'Long Đức', 'Đại Hao', 'Tiểu Hao', 'Địa Không', 'Địa Kiếp'], 'Quan Lộc': ['Thiên Khôi', 'Thiên Việt', 'Thiên Quan', 'Thai Phụ', 'Phong Cáo', 'Tướng Quân', 'Thiên Hình', 'Thiên Mã'],
  'Nô Bộc': ['Tả Phù', 'Hữu Bật', 'Phục Binh', 'Quan Phù'], 'Thiên Di': ['Thiên Mã', 'Thiên Khôi', 'Thiên Việt', 'Bạch Hổ'], 'Tật Ách': ['Bệnh Phù', 'Thiên Hình', 'Giải Thần', 'Thiên Y', 'Bạch Hổ'],
  'Tài Bạch': ['Lộc Tồn', 'Đại Hao', 'Tiểu Hao', 'Địa Không', 'Địa Kiếp', 'Thiên Mã'], 'Tử Tức': ['Thiên Hỷ', 'Hỷ Thần', 'Hồng Loan', 'Cô Thần', 'Quả Tú'],
  'Phu Thê': ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Thiên Riêu', 'Cô Thần', 'Quả Tú', 'Thiên Hình'], 'Huynh Đệ': ['Tả Phù', 'Hữu Bật', 'Cô Thần', 'Thiên Đức'],
};
/** Tối đa `max` sao phụ đáng nói của một cung: cặp sao trước, rồi sao hợp chủ đề cung, rồi sao mạnh. */
export function notableStars(palace: string, names: string[], max = 3): string[] {
  const own = PALACE_STARS[palace] ?? [], weight = (n: string) => (STRONG.includes(n) ? 2 : 0) + (own.includes(n) ? 3 : 0);
  const pairs = STAR_PAIRS.filter(([a, b]) => names.includes(a) && names.includes(b)), paired = pairs.flatMap(([a, b]) => [a, b]);
  return [
    ...pairs.map(([a, b, text]) => ({ text: `${a} cùng ${b} (${text})`, w: 3 + Math.max(weight(a), weight(b)) })),
    ...names.filter(n => !paired.includes(n) && weight(n) > 0).map(n => ({ text: `${n} (${MINOR_STARS[n] ?? SMALL_STARS[n]})`, w: weight(n) })),
  ].sort((a, b) => b.w - a.w).slice(0, max).map(x => x.text);
}
export const HOA_TEXT = { Lộc: 'cơ hội, tiền, thuận lợi', Quyền: 'quyền quyết định, năng lực', Khoa: 'danh tiếng, học vấn, quý nhân', Kỵ: 'vướng mắc, điều hay bận tâm' } as const;

export const SIGN_TEXT = [
  'thẳng, nhanh, dám đi trước', 'bền, thực tế, thích sự ổn định và vẻ đẹp', 'tò mò, lanh lợi, thích trao đổi', 'giàu tình cảm, bảo vệ người thân', 'ấm, tự tin, thích sáng tạo và được thấy', 'kỹ, chu đáo, thích làm cho đúng',
  'hòa nhã, công bằng, giỏi nhìn hai phía', 'sâu, quyết liệt, trung thành', 'lạc quan, thích tự do và chân trời mới', 'kỷ luật, có tham vọng, đi đường dài', 'độc lập, nghĩ khác, quan tâm cộng đồng', 'nhạy, giàu tưởng tượng, dễ đồng cảm',
];
export const PLANET_TEXT: Record<string, string> = {
  sun: 'cốt lõi, điều làm bạn thấy mình sống', moon: 'cảm xúc, nhu cầu an toàn', mercury: 'cách nghĩ và nói', venus: 'cách yêu, gu thẩm mỹ, tiền', mars: 'cách hành động, sức bật', jupiter: 'nơi may mắn và mở rộng',
  saturn: 'nơi phải rèn và chín chắn', uranus: 'nơi muốn khác đi', neptune: 'nơi mơ mộng, lý tưởng', pluto: 'nơi biến đổi sâu', node: 'hướng lớn lên', southNode: 'thói quen cũ cần buông', lilith: 'phần hoang dã, khó thỏa hiệp',
};
export const HOUSE_TEXT = ['bản thân', 'tiền và giá trị', 'giao tiếp, học hỏi', 'gia đình, gốc rễ', 'sáng tạo, tình yêu, con cái', 'công việc hằng ngày, sức khỏe', 'bạn đời, đối tác', 'biến đổi, tài chính chung', 'đi xa, học cao', 'sự nghiệp, danh tiếng', 'bạn bè, cộng đồng', 'nội tâm, ẩn cư'];

export const NAKSHATRA_TEXT = ['khởi động nhanh, thích chữa lành và giúp đỡ', 'chịu trách nhiệm, sáng tạo qua giới hạn', 'sắc, thẳng, muốn làm cho sáng tỏ', 'có duyên, thích cái đẹp và sự nảy nở', 'tìm tòi, dịu, hay hỏi', 'trải qua xáo trộn để hiểu sâu', 'luôn quay lại được, lạc quan', 'nuôi dưỡng, đáng tin, có nguyên tắc',
  'nhìn thấu, tinh tế, cần học buông', 'tự hào về gốc gác, thích dẫn dắt', 'vui, sáng tạo, thích tận hưởng', 'hào hiệp, giữ lời, làm bạn tốt', 'khéo tay, thực tế, hài hước', 'có gu, thích thiết kế và làm đẹp', 'độc lập, mềm như gió, cần tự do', 'có mục tiêu, bền đến khi đạt',
  'biết kết bạn, trung thành', 'chín sớm, muốn bảo vệ người khác', 'tìm tận gốc, dám nhổ bỏ', 'tự tin, giàu cảm hứng', 'bền bỉ, thắng muộn mà chắc', 'biết lắng nghe, học bằng tai', 'nhịp nhàng, giỏi làm ra của cải', 'độc lập, thích chữa lành, giữ bí mật', 'lý tưởng mạnh, hai mặt nóng và lạnh', 'sâu, kiên nhẫn, sống có đạo', 'nhân hậu, che chở, hợp đưa đường'];
export const DASHA_TEXT: Record<string, string> = {
  'Mặt Trời': 'tìm vị trí, gặp người có quyền', 'Mặt Trăng': 'gia đình, cảm xúc, chăm sóc', 'Hỏa Tinh': 'hành động, cạnh tranh, nhà đất', 'Thủy Tinh': 'học, giao tiếp, buôn bán', 'Mộc Tinh': 'mở rộng, thầy giỏi, con cái', 'Kim Tinh': 'tình cảm, nghệ thuật, tiện nghi, tiền',
  'Thổ Tinh': 'kỷ luật, trách nhiệm, thành quả chậm', 'La Hầu': 'tham vọng, môi trường lạ, đột phá', 'Kế Đô': 'buông bớt, hướng vào trong, chuyên môn sâu',
};

export const NUMBER_TEXT: Record<number, { trait: string; lesson: string }> = {
  1: { trait: 'độc lập, khởi xướng, muốn đi đường riêng', lesson: 'học hợp tác mà không mất mình' }, 2: { trait: 'nhạy, khéo hòa giải, giỏi làm cùng người khác', lesson: 'nói rõ nhu cầu của mình' }, 3: { trait: 'biểu đạt, vui, giàu tưởng tượng', lesson: 'làm xong việc đã bắt đầu' },
  4: { trait: 'có hệ thống, chăm, đáng tin', lesson: 'mềm dẻo khi kế hoạch đổi' }, 5: { trait: 'tự do, linh hoạt, thích trải nghiệm', lesson: 'giữ một điểm neo' }, 6: { trait: 'chăm lo, có trách nhiệm, yêu cái đẹp', lesson: 'thương mình trước khi gánh người' },
  7: { trait: 'nghiên cứu, trầm, tìm bản chất', lesson: 'chia sẻ suy nghĩ thay vì giữ kín' }, 8: { trait: 'quản lý, thực tế, có tham vọng', lesson: 'cân bằng tiền và người' }, 9: { trait: 'nhân ái, nhìn rộng, muốn đóng góp', lesson: 'biết khép lại và buông' },
  11: { trait: 'trực giác mạnh, truyền cảm hứng', lesson: 'làm dịu hệ thần kinh, giữ nhịp nghỉ' }, 22: { trait: 'nhìn xa và dựng được thành thật', lesson: 'chia việc lớn thành bước nhỏ' }, 33: { trait: 'yêu thương và dạy dỗ', lesson: 'đặt giới hạn cho sự cho đi' },
};
export const YEAR_ADVICE: Record<number, string> = {
  1: 'Chọn một việc mới thật sự muốn làm và bắt đầu trong quý đầu.', 2: 'Đi chậm, tìm người đồng hành, lắng nghe nhiều hơn.', 3: 'Nói ra, viết ra, đưa sản phẩm cho người khác xem.', 4: 'Xây thói quen, làm nền, đừng nản vì chậm.', 5: 'Thử môi trường mới nhưng giữ một điểm neo về tiền.',
  6: 'Dành thời gian cho gia đình và quan hệ chính.', 7: 'Học sâu một thứ, giảm việc xã giao.', 8: 'Thương lượng thu nhập, nhận vai trò lớn hơn, soát giấy tờ.', 9: 'Kết thúc việc dang dở, dọn chỗ cho chu kỳ mới.',
};

export const CENTER_TEXT: Record<string, { defined: string; open: string }> = {
  'Đầu': { defined: 'câu hỏi và cảm hứng đến đều', open: 'dễ nghĩ hộ câu hỏi của người khác' }, 'Trí (Ajna)': { defined: 'cách nghĩ ổn định', open: 'linh hoạt quan điểm, đừng cố tỏ ra chắc chắn' }, 'Cổ Họng': { defined: 'cách nói nhất quán', open: 'đừng nói chỉ để được chú ý' },
  'Bản Sắc (G)': { defined: 'biết mình là ai, đi đâu', open: 'nơi chốn đúng quan trọng hơn kế hoạch đúng' }, 'Tim (Ý chí)': { defined: 'giữ lời hứa bằng ý chí', open: 'không cần chứng minh gì cả, hứa ít thôi' }, 'Xương Cùng': { defined: 'có nguồn sức làm việc đều', open: 'sức đến theo đợt, biết khi nào là đủ' },
  'Lá Lách': { defined: 'linh cảm về an toàn rõ', open: 'dễ giữ điều không tốt vì sợ' }, 'Cảm Xúc': { defined: 'cảm xúc có sóng, chờ lắng mới quyết', open: 'dễ hấp thụ cảm xúc người khác, hay né va chạm' }, 'Gốc': { defined: 'chịu áp lực theo nhịp riêng', open: 'hay vội để hết áp lực' },
};
export const LINE_TEXT = ['cần hiểu tận gốc mới yên tâm', 'có tài tự nhiên, cần thời gian một mình', 'học bằng thử và sai', 'cơ hội đến qua người quen', 'được kỳ vọng giải quyết việc, cần giữ danh tiếng', 'ba chặng: thử (đến 30), lùi quan sát (30–50), làm gương (sau 50)'];

export const STAR9_TEXT = ['mềm, sâu, biết xoay xở', 'chăm chỉ, nuôi dưỡng, làm hậu phương tốt', 'nhanh, lạc quan, khởi động giỏi', 'khéo quan hệ, thấm dần, hợp đi xa', 'mạnh, đứng ở trung tâm, dễ cực đoan', 'nguyên tắc, có tầm, thích đứng đầu', 'duyên, vui, giỏi thuyết phục', 'vững, kín, thích tích lũy', 'sáng, nhạy cái đẹp, ham hiểu biết'];

export const MAYA_SIGNS = ['Cá Sấu: khởi nguồn, nuôi dưỡng', 'Gió: lời nói, hơi thở, ý tưởng', 'Đêm: ngôi nhà bên trong, giấc mơ', 'Hạt giống: tiềm năng, chín dần', 'Rắn: sức sống, bản năng', 'Chuyển hóa: buông bỏ, nối kết', 'Hươu: bàn tay làm việc, chữa lành', 'Sao: vẻ đẹp, dồi dào', 'Nước: cảm xúc, dâng tặng', 'Chó: trung thành, trái tim',
  'Khỉ: chơi, dệt nên câu chuyện', 'Đường: phục vụ, hành trình', 'Lau sậy: cột trụ gia đình, uy tín', 'Báo đốm: trực giác, sức mạnh lặng', 'Đại bàng: nhìn xa, ước mơ', 'Cú: ký ức, tha thứ, khôn ngoan', 'Đất: đồng điệu, tư duy', 'Đá lửa: sự thật, gương soi', 'Bão: đổi mới, cộng đồng', 'Mặt trời: ánh sáng, làm trọn'];
export const MAYA_TONES = ['khởi ý', 'đối diện hai mặt', 'hành động', 'dựng nền', 'tập hợp nguồn lực', 'tạo nhịp cân bằng', 'lắng để cảm nhận', 'sống khớp với điều mình nói', 'bền chí', 'biến thành thật', 'gỡ bỏ, làm rõ', 'hợp tác, chia sẻ', 'vượt lên, khép vòng'];

export const DOOR_TEXT: Record<string, string> = { Khai: 'mở đường, sự nghiệp, bắt đầu', Hưu: 'nghỉ, hòa giải, quý nhân', Sinh: 'sinh lợi, tiền bạc, nảy nở', Thương: 'cạnh tranh, va chạm', Đỗ: 'kín đáo, kỹ thuật, chuyên sâu', Cảnh: 'danh tiếng, giấy tờ, trình bày', Tử: 'dừng lại, khép việc cũ', Kinh: 'lo lắng, tranh luận, kiện tụng' };
export const GOD_TEXT: Record<string, string> = { 'Trực Phù': 'được che chở', 'Đằng Xà': 'biến hóa, hay lo', 'Thái Âm': 'người giúp thầm lặng', 'Lục Hợp': 'hợp tác, kết đôi', 'Bạch Hổ': 'áp lực, thủ tục', 'Huyền Vũ': 'mơ hồ, cẩn thận lừa dối', 'Cửu Địa': 'bền, chậm, chắc', 'Cửu Thiên': 'bay cao, mở rộng' };
export const STAR_QM: Record<string, string> = { 'Thiên Bồng': 'mưu trí, gan', 'Thiên Nhậm': 'chăm, chắc', 'Thiên Xung': 'nhanh, quyết', 'Thiên Phụ': 'văn hóa, học tập', 'Thiên Anh': 'sáng, danh tiếng', 'Thiên Nhuế': 'nuôi dưỡng, để ý sức khỏe', 'Thiên Trụ': 'lời nói, giữ vững', 'Thiên Tâm': 'lãnh đạo, chữa lành' };
export const MANSION_GROUP: Record<string, string> = { 'Thanh Long (Đông, Mộc)': 'khởi đầu, vươn lên, nhân ái', 'Huyền Vũ (Bắc, Thủy)': 'chiều sâu, kiên nhẫn, trí tuệ', 'Bạch Hổ (Tây, Kim)': 'kỷ luật, văn chương, dứt khoát', 'Chu Tước (Nam, Hỏa)': 'biểu đạt, ấm áp, nuôi dưỡng' };

/** Mỗi chủ đề: câu mô tả, điểm mạnh, điều cần nhẹ tay, việc nên làm */
export const THEME_TEXT: Record<ThemeCode, { headline: string; strength: string; care: string; action: string }> = {
  nuoi_duong: { headline: 'Bạn là người giữ ấm cho những người quanh mình', strength: 'chu đáo, đáng tin, người khác yên tâm khi có bạn', care: 'dễ gánh hộ cho đến khi kiệt sức', action: 'Mỗi tuần từ chối một việc không thuộc phần mình.' },
  tri_thuc: { headline: 'Tri thức là chỗ dựa của bạn', strength: 'học nhanh, nghĩ kỹ, tìm được gốc vấn đề', care: 'học mãi mà chưa làm', action: 'Học xong một phần thì làm ngay một sản phẩm nhỏ.' },
  tu_chu: { headline: 'Bạn cần được tự quyết', strength: 'chủ động, có bản lĩnh, chịu trách nhiệm cho lựa chọn', care: 'ngại nhờ giúp, dễ cô độc', action: 'Chọn một người để hỏi ý kiến trước mỗi quyết định lớn.' },
  ky_luat: { headline: 'Bạn mạnh nhờ kỷ luật', strength: 'bền, đúng hẹn, làm đến nơi đến chốn', care: 'khắt khe với mình và người khác', action: 'Đặt mức "đủ tốt" trước khi bắt tay vào việc.' },
  sang_tao: { headline: 'Bạn cần chỗ để biểu đạt', strength: 'nhiều ý tưởng, có duyên, làm việc có hồn', care: 'bắt đầu nhiều, xong ít', action: 'Giữ tối đa hai dự án cùng lúc và công khai hạn hoàn thành.' },
  tai_loc: { headline: 'Con số và nguồn lực là sân nhà của bạn', strength: 'thực tế, biết quản và biết giữ', care: 'đo giá trị bản thân bằng tiền', action: 'Tách ba quỹ: sống, dự phòng, học tập.' },
  ket_noi: { headline: 'Cơ hội của bạn đến qua con người', strength: 'khéo giao tiếp, biết hợp tác, dễ được quý', care: 'ngại nói điều khó, sợ mất lòng', action: 'Nói điều không hài lòng trong vòng 48 giờ, bằng giọng nhẹ.' },
  thay_doi: { headline: 'Bạn lớn lên qua thay đổi', strength: 'linh hoạt, dám bỏ cái cũ, học nhanh từ va vấp', care: 'chán sớm, đổi trước khi kịp gặt', action: 'Trước khi đổi, viết ra ba lý do và chờ một tuần.' },
  lanh_dao: { headline: 'Bạn có tố chất đứng mũi chịu sào', strength: 'có tầm nhìn, dám nhận trách nhiệm, người khác nghe', care: 'ôm việc, khó chịu khi người khác chậm', action: 'Giao hẳn một việc cho người khác và không sửa lại.' },
  noi_tam: { headline: 'Bạn có một thế giới bên trong sâu', strength: 'trực giác tốt, thấu hiểu, chịu được yên lặng', care: 'giữ trong lòng, nghĩ quá nhiều', action: 'Viết nhật ký mười phút mỗi tối và nói với một người tin cậy.' },
};
