# Kết quả thực nghiệm

Các đường dẫn dưới đây dẫn đến kết quả đã lưu. Không chạy lại huấn luyện hoặc suy luận khi trích xuất.

| Nội dung | Tệp hoặc thư mục |
| --- | --- |
| Chia dữ liệu | [split_summary.csv](metrics/splits/split_summary.csv) |
| Log huấn luyện | [results.csv](metrics/runs/main_yolo11n/results.csv) |
| Đường học | [learning_curves.png](plots/analysis/main_yolo11n/learning_curves.png) |
| Validation của best.pt | [main_summary.json](metrics/runs/main_yolo11n/main_summary.json) |
| Biểu đồ validation | [best_val](plots/runs/main_yolo11n/best_val/) |
| Nhãn và dự đoán validation | [best_val](predictions/runs/main_yolo11n/best_val/) |
| Đánh giá test trong notebook | [Log](metrics/notebook/cell39_00.txt), [ma trận nhầm lẫn](metrics/notebook/cell40_00.html), [chỉ số theo lớp](metrics/notebook/cell41_00.html) |
| 13 hình so sánh trên ảnh ngoài | [external](predictions/external/) |

Các tệp có tên `cellNN_MM` lấy từ phần tử `cells[NN].outputs[MM]` của notebook, đếm từ 0. Đây là chỉ số trong JSON, khác với tên các bước trong bài. Các tệp còn lại lấy từ bản sao lưu Kaggle. Tra cứu nguồn và SHA-256 trong `../../archive/extracted-files.csv`.
