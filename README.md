# Mệnh lý 13 hệ thống

Nhập ngày sinh, nhận báo cáo 16 phần bằng tiếng Việt: Bát Tự, Tử Vi, chiêm tinh Tây, Vệ Đà, Nhân tướng, Thần số, Human Design, Kinh Dịch, Kỳ Môn, Gene Keys, Cửu Tinh, Maya, Thất Chính Tứ Dư, rồi tổng hợp chéo, từng khía cạnh cuộc đời và khuyến nghị.

- **Không biết giờ sinh vẫn dùng được.** Mỗi mục có nhãn ✅ chắc, 🔶 gần như chắc, ⏳ chờ giờ sinh, kèm 12 kịch bản.
- **Xem hợp đôi** theo bảy hệ, có khoảng thấp đến cao khi thiếu giờ sinh, và năm tới theo từng tháng.
- **Hỏi đáp** dựa trên báo cáo (cần khóa AI).

## Chạy

Cần Node 22 trở lên.

```
npm install
npm run dev
```

Mở http://localhost:3000. Tạo báo cáo từ dòng lệnh:

```
npm run menhly -- --name "Nguyễn Văn A" --gender nam --dob 2000-01-31 --time 07:30 --place "Hà Nội"
# ngày sinh âm lịch: thêm --lunar (và --leap nếu sinh tháng nhuận)
npm run menhly -- --help
```

Tệp Word nằm trong `bao-cao/` (đã được git bỏ qua vì có thông tin cá nhân).

## AI

Sao chép `.env.example` thành `.env.local` và điền khóa. AI viết thêm vào phần 14 đến 16 và trả lời câu hỏi. Nội dung lá số được gửi tới dịch vụ bạn chọn, không kèm họ tên, ngày giờ và nơi sinh; can chi và vị trí sao vẫn có thể giúp suy ngược ra ngày sinh.

## Mở cho mọi người dùng

1. Đẩy đúng bản đang chạy lên kho công khai; chân trang có sẵn liên kết tới [mã nguồn](https://github.com/hoangdinh05/destiny), theo yêu cầu của AGPL. Dùng kho khác thì đặt `NEXT_PUBLIC_SOURCE_URL`.
2. Chỉnh `AI_CALLS_PER_PERSON` và `AI_CALLS_PER_DAY` thấp hơn hạn mức của dịch vụ AI.
3. `CHARTS_PER_DEVICE` là số người mới mỗi máy xem được trong một ngày (trên Vercel mặc định 5), `CHARTS_PER_NETWORK` là mức cho mỗi địa chỉ mạng (mặc định 40).

Lượt của từng máy đếm bằng cookie, nên xóa cookie là đếm lại. Bộ đếm theo mạng và bộ đếm AI chung nằm trong bộ nhớ của một tiến trình và nhận người dùng theo địa chỉ mạng do proxy gửi. Chạy nhiều máy chủ hoặc kiểu serverless thì cần chuyển bộ đếm sang kho dùng chung.

## Mã nguồn

| Chỗ | Việc |
| --- | --- |
| `lib/menhly/core` | lịch, can chi, thiên văn, kiểm tra dữ liệu nhập |
| `lib/menhly/systems` | 13 hệ, mỗi hệ một tệp |
| `lib/menhly/synth.ts`, `compat.ts`, `ai.ts` | tổng hợp chéo, hợp đôi, AI |
| `lib/menhly/report` | dựng báo cáo, xuất Word, Markdown, HTML |
| `app`, `components` | giao diện và API |

Quy ước tính và các giới hạn: [docs/menhly.md](docs/menhly.md). Kiểm tra: `npm test`.

## Giấy phép

Dự án phát hành theo [AGPL-3.0](LICENSE) vì dùng thư viện thiên văn `sweph` (Swiss Ephemeris, AGPL-3.0). Ai cũng được dùng, sửa và chia sẻ miễn phí; nếu phát hành hoặc mở dịch vụ mạng từ bản sửa thì phải công khai mã nguồn theo cùng giấy phép.

Một phần mã phát triển từ [ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu), giấy phép MIT: giữ nguyên tệp [LICENSE-MIT](LICENSE-MIT).

Kết quả để tham khảo, không phải lời khuyên y tế, pháp lý hay tài chính.
