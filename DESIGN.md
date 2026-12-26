# Real-time Face Mask Detection & Validation Showcase

Trang trình diễn giúp người xem thử ảnh hoặc webcam, điều chỉnh ngưỡng và đối chiếu dự đoán với mẫu dữ liệu. Giữ trải nghiệm khám phá của Roboflow Universe, rút gọn điều hướng để ảnh và kết quả xuất hiện ngay đầu trang.

## Ngôn ngữ thị giác

Technical Minimalist / Precision AI Lab, lấy cảm hứng từ Vercel và Linear. Mặc định dùng nền sáng. Nếu hỗ trợ Dark mode, đổi toàn bộ bề mặt và chữ cùng lúc, giữ nguyên màu lớp.

| Vai trò | Light | Dark |
| --- | --- | --- |
| Canvas nền trang | `#F8FAFC` | `#09090B` |
| Surface của thanh điều hướng và vùng nội dung | `#FFFFFF` | `#18181B` |
| Viền phân vùng 1px | `#E2E8F0` | `#27272A` |
| Chữ chính và nền nút chính | `#0F172A` | `#FAFAFA` |
| Chữ trên nút chính | `#FFFFFF` | `#09090B` |

- Dùng Inter hoặc Geist cho giao diện và tiêu đề, tracking `-0.02em`. Giữ một H1, bốn vùng có tên rõ ràng và một cấp nhãn phụ. Chữ nội dung 16px, nhãn điều khiển 14px.
- Dùng JetBrains Mono hoặc Geist Mono với `tabular-nums` cho độ tin cậy, số liệu, code và BibTeX. Cố định độ rộng cột số để bảng không dịch khi webcam cập nhật.
- Căn giữa trong `max-w-6xl`, dùng `gap-6` đến `gap-8` giữa các nhóm. Chừa lề ngang 16px trên điện thoại. Dùng một thanh điều hướng mỏng phía trên, chỉ gồm tên rút gọn, liên kết đến các vùng và tùy chọn giao diện nếu có. Không có sidebar trái.

## Màu và ý nghĩa của lớp

| Nhãn chính xác | Màu chung cho badge và bounding box | Ý nghĩa |
| --- | --- | --- |
| `with_mask` | Emerald `#10B981` | Đeo khẩu trang đúng cách |
| `without_mask` | Rose `#F43F5E` | Không đeo khẩu trang |

Dùng một bảng màu chung cho viền hộp, nền nhãn, badge, bộ lọc và ký hiệu trong bảng đếm. Ghi tên lớp bằng chữ mực đậm trên nền màu đặc. Trên ảnh phức tạp, thêm viền trung tính mảnh phía sau nét màu. Luôn có nhãn chữ để nhận biết lớp khi không phân biệt được màu.

## Bố cục gồm đúng bốn khu vực

### 1. Compact Hero Header

Hiển thị tên đầy đủ của dự án, một câu mô tả ngắn và ba chỉ số trên cùng một hàng gọn. Dùng `853 images`, `2 classes`, `YOLO11n` cho bản thiết kế. Nút **Demo** cuộn tới Workbench. Cho phép xuống dòng tự nhiên trên màn hình hẹp và giữ phần đầu canvas gần đầu trang.

### 2. Interactive Detection Workbench

Trên desktop chia phần rộng khả dụng sau khoảng cách cột theo tỷ lệ 70% Canvas và 30% Controls. Khi cột điều khiển không đủ chỗ cho nhãn dài nhất, xếp dọc với Canvas trước Controls. Dùng cách xếp dọc trên mobile.

- **Canvas** mở sẵn một ảnh mẫu. Dùng chính vùng ảnh để kéo thả hoặc chọn tệp bằng bàn phím. Có nút bật và dừng Webcam. Vẽ bounding box kèm nhãn như `with_mask 96%`. Giữ tỷ lệ ảnh gốc, tính tọa độ theo vùng ảnh thực hiển thị sau khi co giãn và căn giữa.
- **Controls** có bốn ảnh mẫu chọn nhanh, đánh dấu ảnh đang chọn. Thanh Confidence Threshold hiển thị giá trị từ `0.1` đến `0.95`. Mỗi lớp có công tắc riêng và một dòng trong bảng đếm. Chỉ đếm các hộp thuộc lớp đang bật và có điểm gốc lớn hơn hoặc bằng ngưỡng. Làm tròn phần trăm sau khi lọc.
- **Phản hồi** giữ kích thước canvas khi tải, xóa kết quả cũ khi đổi nguồn. Nếu không có hộp phù hợp, giữ ảnh, hiển thị số 0 và gợi ý chỉnh ngưỡng. Nếu mất quyền webcam, giải thích cách thử lại và giữ lựa chọn dùng ảnh. Dừng luồng camera khi chuyển sang ảnh.

### 3. Dataset Sample Explorer

Đặt bộ lọc `All`, `with_mask`, `without_mask` cạnh nút bật/tắt annotation. Lọc theo nhãn dữ liệu gốc, độc lập với ngưỡng dự đoán. Lưới desktop bốn cột, mỗi ô `aspect-[4/3]`. Giảm số cột khi thiếu chỗ. Có thể mở ảnh trong lightbox, xem trọn ảnh và annotation, đóng bằng Escape và trả tiêu điểm về ô vừa mở.

### 4. Developer Quickstart & Project Info

Cột trái chứa Code Snippets với các tab `Python`, `JavaScript`, `cURL` và nút **Copy** cho tab hiện tại. Cột phải giải thích ngắn hai lớp và có khối BibTeX với nút **Copy** riêng. Phản hồi sao chép ngay tại nút tương ứng. Xếp dọc trên màn hình nhỏ và giới hạn cuộn ngang trong khối mã.

## Dữ liệu khi triển khai

Bộ dữ liệu gốc có 853 ảnh. Sau khi loại 97 ảnh có nhãn đeo sai cách và 3 ảnh trùng, còn 753 ảnh với 3.144 khuôn mặt. Explorer dùng annotation đã làm sạch. Workbench chạy best.pt với hai lớp with_mask và without_mask. Không suy diễn trạng thái đeo sai cách từ độ tin cậy.

## Anti-Patterns

Không dùng gradient tím/xanh, glow neon, bóng đổ nặng, ba thẻ biểu tượng trang trí, nhiều khung upload, CTA lặp lại hoặc phần giới thiệu cao chiếm hết màn hình. Không thêm khu vực chính thứ năm.
