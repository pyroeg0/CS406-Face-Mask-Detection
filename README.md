# MaskLab · Phát hiện đeo khẩu trang với YOLO11n

**CS406 · Bài thực hành 05** — Tải ảnh lên hoặc bật webcam để định vị từng khuôn mặt và phân loại `with_mask` (có đeo) hoặc `without_mask` (không đeo).

Repo đã kèm [mô hình đã huấn luyện](models/best.pt) và 4 ảnh mẫu. Có thể chạy demo trên CPU mà không cần tải dataset, mở notebook hay huấn luyện lại.

## Chạy web trên Windows

Cài [Git](https://git-scm.com/downloads/win) và [Python 3.13 bản 64-bit](https://www.python.org/downloads/windows/). Mở **PowerShell** tại thư mục muốn lưu dự án. Nếu repo đang ở chế độ riêng tư, hãy đăng nhập bằng tài khoản GitHub có quyền truy cập.

### 1. Clone và cài đặt lần đầu

```powershell
git clone https://github.com/pyroeg0/CS406-Face-Mask-Detection.git
cd CS406-Face-Mask-Detection
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Lần cài đầu cần Internet để tải PyTorch và các thư viện liên quan. Nếu máy không có lệnh `py`, kiểm tra `python --version`. Với Python 3.13, dùng `python -m venv .venv` thay cho lệnh tạo môi trường ở trên.

### 2. Khởi động

Từ thư mục `CS406-Face-Mask-Detection`, chạy lệnh sau mỗi lần dùng web.

```powershell
.\.venv\Scripts\python.exe app/server.py
```

Khi terminal hiện `Running on http://127.0.0.1:5050`, mở **[http://127.0.0.1:5050](http://127.0.0.1:5050)** trong trình duyệt. Giữ cửa sổ PowerShell mở khi sử dụng. Nhấn **Ctrl+C** để dừng máy chủ.

<details>
<summary>Chạy trên macOS hoặc Linux với Python 3.13</summary>

```bash
git clone https://github.com/pyroeg0/CS406-Face-Mask-Detection.git
cd CS406-Face-Mask-Detection
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app/server.py
```

Mở [MaskLab](http://127.0.0.1:5050) sau khi máy chủ khởi động.

</details>

### 3. Thử nhận diện

1. Chọn một trong 4 **Sample images** hoặc dùng **Upload image** để thử ảnh JPG, PNG hay WebP. Khung xanh biểu thị có đeo khẩu trang, khung đỏ biểu thị không đeo.
2. Kéo **Confidence threshold** để lọc dự đoán theo độ tin cậy. Chọn **Original** để so sánh với ảnh gốc.
3. Chọn **Webcam** và cấp quyền camera cho trình duyệt để thử video. Chọn **Stop** để dừng.

Ảnh và khung hình được xử lý trên máy cục bộ. Ứng dụng không lưu lịch sử tải lên. Nếu ảnh bị từ chối, hãy thử ảnh dưới 12 MiB và không quá 24 megapixel.

## Dataset Explorer (tùy chọn)

Để xem thư viện ảnh kèm nhãn thật, tải [masklab-gallery.zip từ GitHub Releases](https://github.com/pyroeg0/CS406-Face-Mask-Detection/releases/download/masklab-gallery-v1/masklab-gallery.zip) (khoảng 342 MiB). Đặt tệp ZIP cạnh `requirements.txt`, mở PowerShell tại đó rồi chạy một lần.

```powershell
Expand-Archive -LiteralPath .\masklab-gallery.zip -DestinationPath .
```

Kiểm tra thư mục `data/MaskFaceDataset/images/` chứa 753 ảnh PNG rồi tải lại trang. Nếu chưa giải nén, ảnh trong Dataset Explorer sẽ không hiển thị. Các chức năng tải ảnh, webcam và xem kết quả đánh giá vẫn dùng được.

## Dữ liệu và kết quả

Bộ dữ liệu gốc có 853 ảnh và 3 lớp. Sau khi loại 97 ảnh chứa nhãn `mask_weared_incorrect` và 3 ảnh trùng, bộ dữ liệu còn 753 ảnh thuộc 2 lớp. Tập huấn luyện gồm 527 ảnh, tập xác thực 113 ảnh và tập kiểm thử 113 ảnh.

| Tập kiểm thử | Precision | Recall | mAP@50 | mAP@50–95 |
| --- | ---: | ---: | ---: | ---: |
| YOLO11n | 93,44% | 91,90% | 95,37% | 68,03% |

- [Notebook huấn luyện trên Kaggle](notebooks/LAB05.ipynb) · [Kết quả thực nghiệm](results/README.md)
- [Mã nguồn web](app/) · [Thông tin mô hình](models/README.md) · [Cấu trúc dữ liệu](data/README.md)

<details>
<summary>API dự đoán cục bộ</summary>

`POST /api/predict` nhận ảnh qua trường multipart `image`. Giới hạn toàn bộ yêu cầu là 12 MiB. Mỗi phần tử trong `boxes` chứa `label`, `score` và `xy` (trái, trên, phải, dưới) chuẩn hóa về [0, 1]. Trường `ms` cho biết thời gian xử lý mô hình trên máy chủ. API dùng ngưỡng 0,10. Thanh trượt lọc kết quả hiển thị mà không chạy lại mô hình.

</details>
