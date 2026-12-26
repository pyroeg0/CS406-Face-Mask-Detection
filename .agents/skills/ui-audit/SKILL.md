---
name: ui-audit
description: Chạy sau khi triển khai hoặc chỉnh sửa UI của Face Mask Detection Showcase để kiểm tra DESIGN.md, responsive, bounding box, trạng thái tương tác và WCAG AA.
---

# Kiểm tra UI sau triển khai

Đọc [DESIGN.md](../../../DESIGN.md), mở trang đang chạy trong trình duyệt và kiểm tra trực tiếp. Ghi lại chiều rộng, nguồn ảnh, thao tác, kết quả mong đợi và kết quả thực tế khi phát hiện lỗi.

## 1. Đối chiếu thiết kế

- [ ] Đúng thứ tự Hero, Workbench, Explorer, Quickstart & Project Info. Chỉ một navbar mỏng, không sidebar. Đối chiếu từng mục Anti-Patterns trong DESIGN.md.
- [ ] Kiểm tra màu hiển thị trên badge và nét hộp cho `with_mask` (#10B981), `without_mask` (#F43F5E). Dùng annotation hoặc dữ liệu kiểm thử có nhãn rõ ràng để kiểm màu nếu model thiếu lớp. Xác nhận UI ghi đúng khả năng của model thật.
- [ ] Đối chiếu nền, viền, typography, nút chính và các chỉ số với DESIGN.md. Kiểm tra giao diện sáng và cả giao diện tối nếu có.

## 2. Kiểm tra responsive và hình học

Chạy các tình huống ở mục 3 tại từng chiều rộng dưới đây theo CSS pixel.

| Chiều rộng | Tiêu chí quan sát |
| --- | --- |
| 375px · mobile | Canvas trước Controls, bộ lọc xuống dòng, không cuộn ngang toàn trang. |
| 768px · tablet | Nhãn dài và số đếm không đè nhau. Hai cột chuyển thành một nếu thiếu chỗ. |
| 1440px · desktop | Workbench 70/30, Explorer bốn cột 4:3, Quickstart hai cột. |

- [ ] Thử ảnh dọc, ảnh ngang và nhiều mặt sát bốn cạnh. Thử nhãn dài nhất kèm `100%`. Kiểm tra cả vùng nền nhãn nằm trong biên ảnh thực, không tràn vào khoảng đệm, mất chữ hoặc bị cắt.
- [ ] Đổi kích thước khi đang có kết quả. Xác nhận hộp bám đúng mặt sau khi co giãn, mở lightbox và khi webcam hiển thị ảnh lật.

## 3. Trạng thái và tương tác

- [ ] **Mặc định** có ảnh được chọn. Thử cả bốn ảnh mẫu và kiểm tra hình, nhãn, số đếm thay đổi đồng bộ.
- [ ] **Kéo thả** thay ảnh cũ, thử thêm thao tác chọn tệp bằng bàn phím. Trên thiết bị cảm ứng kiểm tra bộ chọn tệp.
- [ ] **Loading** thử với phản hồi chậm và đổi ảnh liên tiếp. Canvas không nhảy kích thước, kết quả đến muộn không ghi đè ảnh mới.
- [ ] **Empty** dùng ảnh không có mặt. Ảnh còn hiển thị, không còn hộp cũ, số đếm lớp đang hỗ trợ về 0 và có hướng dẫn thử lại.
- [ ] **Webcam** thử cấp quyền rồi dừng luồng. Thử từ chối quyền, kiểm tra thông báo lỗi, khả năng thử lại và chuyển sang ảnh mẫu.
- [ ] Thử ngưỡng 0.1, 0.95 và điểm đúng bằng ngưỡng. Bật/tắt từng lớp hỗ trợ. Đối chiếu số đếm với từng hộp nhìn thấy.
- [ ] Thử ba bộ lọc, ẩn/hiện annotation, mở/đóng lightbox, đổi ba tab và kiểm tra nội dung sao chép của cả hai nút Copy.

## 4. Khả năng tiếp cận và sửa lỗi

- [ ] Đo tương phản theo WCAG AA trên nền thực tế, kể cả nhãn trên ảnh và thông báo. Đạt ít nhất 4.5:1 cho chữ thường, 3:1 cho chữ lớn và 3:1 cho dấu hiệu đồ họa thiết yếu của điều khiển. Kiểm tra trạng thái không phụ thuộc riêng vào màu.
- [ ] Dùng bàn phím đi qua các điều khiển, xác nhận focus rõ, slider dùng được phím mũi tên, Escape đóng lightbox và trả focus.
- [ ] Tự sửa lỗi trong phạm vi UI, chạy lại trường hợp lỗi và kiểm tra hồi quy ở cả ba chiều rộng. Báo kết quả đã thử, lỗi đã sửa và mục chưa thể xác minh cùng lý do. Không đánh dấu đạt khi chưa quan sát được.
