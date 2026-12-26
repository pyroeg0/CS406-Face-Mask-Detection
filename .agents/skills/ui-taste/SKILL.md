---
name: ui-taste
description: Áp dụng trước khi thiết kế hoặc sửa UI của Face Mask Detection Showcase để giữ bố cục tối giản, ảnh nổi bật và lớp phủ dự đoán dễ đọc.
---

# Thiết kế giao diện Computer Vision

Đọc [DESIGN.md](../../../DESIGN.md) trước khi chọn bố cục, kiểu chữ, màu hoặc hành vi. Xác định vùng nào trong bốn vùng hiện có phục vụ thao tác cần thêm.

## Tổ chức sự chú ý

1. Đặt ảnh thật vào bố cục trước. Kiểm tra người xem có thể nhìn thấy kết quả và tìm cách đổi ảnh ngay khi mở trang. Thu gọn hero hoặc thanh công cụ nếu chúng đẩy canvas xuống quá xa.
2. Giữ nội dung trong `max-w-6xl` với `gap-6` đến `gap-8`. Dùng khoảng trắng và phân cấp tiêu đề, nội dung, nhãn phụ để chia nhóm. Căn số theo cột và dành đủ chỗ cho tên lớp dài.
3. Giảm phần khung giao diện quanh ảnh. Giữ một vùng upload và một CTA dẫn đến Demo. Trình bày ba chỉ số dưới dạng dòng chữ gọn. Loại bỏ bố cục ba card kèm icon sáo rỗng, bóng đổ nặng, glow, neon và gradient tím/xanh.

## Vẽ lớp phủ chính xác

- Dùng cùng phép co giãn, dịch chuyển và lật ngang cho ảnh và hộp. Tính lại sau khi đổi ảnh, thay kích thước, mở lightbox hoặc xoay thiết bị. Bỏ vùng đệm ngoài ảnh khi tính biên.
- Đo chiều rộng nhãn kể cả khoảng đệm. Ưu tiên đặt sát cạnh trên hộp, chuyển vào trong khi thiếu chỗ phía trên rồi dịch ngang để giữ toàn bộ nhãn trong ảnh. Nếu hộp hẹp, cho nhãn rộng hơn hộp trong giới hạn ảnh. Tránh che mặt hoặc chồng nhãn bằng cách thử cạnh khác.
- Dùng đúng màu lớp trong DESIGN.md. Đảm bảo tên lớp và điểm đọc được trên cả vùng ảnh sáng lẫn tối. Cập nhật lớp phủ và bảng đếm từ cùng kết quả lọc của một khung hình.

## Phản hồi tương tác

Phân biệt hover, focus, active và trạng thái đã chọn mà không làm xê dịch bố cục. Khi kéo slider hoặc đổi toggle, phản hồi ngay bằng giá trị, hộp và số đếm. Chỉ chuyển nhẹ màu hoặc viền khi cần. Tôn trọng tùy chọn giảm chuyển động và tránh hiệu ứng làm hộp chạy chậm hơn webcam.

Sau khi triển khai, chuyển sang [ui-audit](../ui-audit/SKILL.md).
