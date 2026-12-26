# Dữ liệu cục bộ

- `MaskFaceDataset/images/` chứa 853 ảnh PNG. Mỗi ảnh có một tệp Pascal VOC XML cùng tên trong `MaskFaceDataset/annotations/`.
- `test_data/` chứa 13 ảnh JPG để thử trên dữ liệu ngoài. Tập test nội bộ được xác định riêng trong `../results/metrics/splits/test.csv`.

Hai bộ dữ liệu có bản ZIP trong `../../archive/backups/`. Khi khôi phục, kiểm tra cấu trúc thư mục trong ZIP để tránh lồng thư mục trùng tên. Git bỏ qua dữ liệu trong thư mục này và chỉ giữ README.
