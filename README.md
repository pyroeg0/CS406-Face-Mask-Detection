# CS406 Lab 05 · Phát hiện đeo khẩu trang

Notebook [LAB05.ipynb](notebooks/LAB05.ipynb) giữ nguyên mã, đường dẫn Kaggle và kết quả đã chạy. Mô hình YOLO11n dự đoán hai lớp `with_mask` và `without_mask`.

| Thư mục | Nội dung |
| --- | --- |
| [data](data/README.md) | Dataset và ảnh thử ngoài, lưu cục bộ |
| [models](models/README.md) | Checkpoint tốt nhất của lần huấn luyện chính |
| [results](results/README.md) | Số liệu, biểu đồ và hình dự đoán |
| [app](app/) | MaskLab, ứng dụng Flask chạy YOLO11n trên máy cục bộ |

## Chạy MaskLab trên Windows

Trong thư mục gốc của repo, kiểm tra đã có `models/best.pt`, `data/test_data/` và `data/MaskFaceDataset/images/`. Các tệp này được lưu riêng theo hướng dẫn trong [models](models/README.md) và [data](data/README.md). Giữ cả `results/metrics/prepared/clean_annotations.json` để tra cứu nhãn.

Lần đầu cài trên máy mới, dùng PowerShell với Python 3.13.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Mỗi lần chạy, dùng lệnh sau rồi mở [MaskLab](http://127.0.0.1:5050).

```powershell
.\.venv\Scripts\python.exe app/server.py
```

Chọn một trong bốn ảnh mẫu, kéo ảnh vào khung hoặc bật Webcam. Máy chủ chỉ lắng nghe trên loopback. Ảnh và khung hình được gửi đến máy chủ cục bộ để suy luận. Ứng dụng không lưu lịch sử tải lên. Tốc độ webcam phụ thuộc vào phần cứng. Nút Stop hoặc chọn ảnh sẽ dừng luồng camera.

API `POST /api/predict` nhận trường multipart `image` dạng JPEG, PNG hoặc WebP. Giới hạn 12 MiB cho cả yêu cầu và 24 megapixel cho ảnh. Mỗi hộp có `label`, `score` và `xy` theo thứ tự trái, trên, phải, dưới, chuẩn hóa về [0, 1]. API dùng ngưỡng 0,10. Thanh trượt áp dụng ngưỡng hiển thị mà không chạy lại mô hình. Thời gian hiển thị là thời gian xử lý mô hình phía máy chủ.

Dataset Explorer hiển thị 753 ảnh đã làm sạch từ 853 ảnh gốc, gồm 527 ảnh train, 113 ảnh validation và 113 ảnh test. Hộp trong Explorer lấy từ annotation đã làm sạch, độc lập với dự đoán trong Playground.

Trước khi công khai, kiểm tra quyền chia sẻ hình ảnh trong cả notebook và kết quả xuất ra. Các hình nhúng trong notebook vẫn còn nguyên khi Git bỏ qua thư mục dữ liệu.
