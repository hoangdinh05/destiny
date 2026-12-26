# Engine mệnh lý: quy ước tính

Mã nằm trong `lib/menhly/`. Điểm vào chung là `computeMenhly()` trong `engine.ts`; báo cáo dựng bằng `buildReport()`, hợp đôi bằng `computeCompat()`; CLI ở `scripts/menhly/cli.ts`.

Mỗi hệ trả `{ system, facts, confidence, hourDependent, scenarios, themes, timeline }`. Thiếu giờ sinh thì không có trụ giờ trong `facts`, chỉ có 12 kịch bản trong `scenarios`.

| Mục | Quy ước | Lý do |
| --- | --- | --- |
| Tiết khí | So sánh theo thời điểm tuyệt đối, đổi từ giờ Bắc Kinh | Dùng thẳng giờ Việt Nam sẽ lệch 1 tiếng |
| Trụ năm | Đổi tại Lập Xuân, chính xác tới phút | |
| Âm lịch | Múi giờ +7, thuật toán Hồ Ngọc Đức | Lịch Trung Quốc lệch ở một số năm (1985, 2007) |
| Nhập ngày sinh âm lịch | Đổi ngay sang dương lịch rồi mới tính; ngày âm hiểu theo tờ lịch, đổi ngày lúc 0 giờ | Sinh trước 1976 mà lịch múi +8 cho ngày khác thì có cảnh báo |
| Trụ giờ | Giờ đồng hồ; `trueSolarTime` để dùng giờ mặt trời thật | Khớp báo cáo mẫu; sát ranh giới thì có cảnh báo |
| 23:00–24:00 | Tính sang ngày hôm sau | Quy ước phổ biến của Tử Vi |
| Tỷ lệ ngũ hành | Can 1; tàng can 0,6/0,3/0,1, hoặc 0,7/0,3, hoặc 1 | Tái tạo đúng báo cáo có giờ sinh |
| Dụng thần | Nhược thì phù; còn lại đông/hè điều hầu; sau đó ức | Quy tắc tự đặt, khớp 6 ca mẫu; luôn là 🔶 |
| Điểm 1–5 | Theo dụng/hỷ/kỵ cộng hợp xung với trụ ngày | Tự chấm, không phải xác suất |
| Thần số | Y là phụ âm; giữ 11, 22, 33 | Có trả kèm phương án Y là nguyên âm |
| Kin Maya | GMT 584283 và Dreamspell (bỏ 29/2) | Mốc trong SPEC gốc không khớp cách nào |
| Cửu Tinh | Sao năm chung nam nữ; cung phi Bát Trạch tách riêng | "Nữ cộng 4" trong SPEC là công thức cung phi |
| Thiên văn | Swiss Ephemeris, chế độ Moshier | Không cần tệp dữ liệu; vì vậy không có Chiron |
| Chiêm tinh Tây | Hoàng đạo nhiệt đới, nhà Placidus, nút thật | Khớp báo cáo mẫu |
| Vệ Đà | Lahiri, nhà theo cung nguyên | |
| Human Design | Mặt Trời thiết kế ở trước đúng 88° | Khớp kênh và profile của năm ca mẫu |
| Tử Vi | `viet` hoặc `nghe`, chọn ở dòng lệnh hoặc API; trang web dùng `viet` | `nghe` trùng bộ tính cũ ở 247 lá số đã so |
| Sao nhỏ của Tử Vi | Đối chiếu `doanguyen/lasotuvi` và `SylarLong/iztro`; không cộng vào điểm | Hai nguồn an khác nhau: Phá Toái, Thiên Giải, Thiên Quý, Thiên Trù tuổi Quý. Khi đó theo nguồn của phái đang chọn, đánh dấu * và không luận |
| Hà Lạc, hậu thiên | Đảo hào chủ rồi đổi chỗ hai quẻ | Khác một báo cáo mẫu; xem mục dưới |
| Kỳ Môn | Bàn giờ, định cục theo phù đầu | Khớp bàn của báo cáo mẫu |
| Tổng hợp chéo | Mỗi hệ bỏ phiếu cho 10 chủ đề; đếm số hệ đồng ý | Tự đặt |

## Hợp đôi

Mức chung là trung bình có trọng số: Bát Tự 25, Tây 20, Vệ Đà 15 (Ashtakoota 36 điểm), Tử Vi, Thần số, Cửu Tinh và Human Design mỗi hệ 10. Trọng số tự đặt. Thiếu giờ sinh thì tính ở nhiều giờ trong ngày rồi đưa ra thấp nhất, trung bình, cao nhất; chỉ kể những điểm đúng ở mọi giờ.

Hai quy tắc Tử Vi lấy từ kho tài liệu cũ của dự án: đọc cung Phu Thê cùng cung Phúc Đức, và xem Tứ Hóa năm sinh của người này rơi vào cung nào của người kia.

## Khác với tài liệu gốc

- Kin Maya theo mốc trong SPEC không khớp cách tính nào; ở đây dùng GMT 584283 và Dreamspell.
- Một báo cáo mẫu ghi sai chính tinh ở cung Mệnh; cách an sao ở đây cho Mệnh Dậu có Thiên Đồng.
- Quẻ hậu thiên Hà Lạc của cùng ca đó là Thiên Hỏa Đồng Nhân, không phải Đại Hữu.

## Chưa làm

Chiron, biểu tượng Sabian, bản đồ địa chiêm tinh, Tử Khí, tên riêng của thập tự Human Design, đọc ảnh khuôn mặt hoặc bàn tay (hiện dùng mô tả do người dùng chọn).
