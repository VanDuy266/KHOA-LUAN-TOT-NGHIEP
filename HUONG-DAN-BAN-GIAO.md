# Bàn giao khóa luận Vincent D

**Đề tài** Phân tích và dự đoán tình trạng sức khỏe pin xe điện bằng các mô hình học máy

Giải nén toàn bộ thư mục trước khi chạy. Gói gồm phiên bản ứng dụng tại commit 0920a49, dữ liệu đã xử lý của dự án, tệp mô hình và báo cáo Word.

## Chạy notebook và xem Hình C.1, 4.3 và 4.4

Mở [notebook Vincent D](https://colab.research.google.com/github/VanDuy266/KHOA-LUAN-TOT-NGHIEP/blob/tai-vincent-d-day-du-colab/notebooks/Vincent-D-Chay-Colab-Ve-Hinh-4-3-4-4.ipynb) bằng Colab rồi chọn **Runtime → Run all**. Notebook tự tải các tệp từ phiên bản cố định của dự án và kiểm tra SHA-256. Nếu chạy bằng Jupyter từ thư mục đã giải nén, notebook dùng được các tệp dữ liệu có sẵn trong gói.

Thiết lập mặc định chạy Ridge, Random Forest, LightGBM và mốc SOH trung bình qua 5 vòng kiểm thử giữ riêng theo mã pin. Hình 4.3 và 4.4 lấy từ dự đoán kiểm thử Random Forest. Hình C.1 tính tương quan Pearson từ bảng đặc trưng SDU. Chọn **TAI_ZIP** và chạy ô cuối nếu muốn tải kết quả vừa tạo.

- Bỏ chọn **HUAN_LUYEN_LAI** để vẽ từ kết quả kiểm thử đã lưu.
- Bật **CHAY_GRU** hoặc **CHAY_RIDGE_RF** ở ô đầu để chạy thêm các mô hình đó trên cùng phân hoạch pin.

## Mở ứng dụng trên máy Windows

Cài Python 3.12, mở PowerShell tại thư mục đã giải nén rồi chạy lệnh dưới. Lần chạy đầu cần mạng để cài thư viện.

    powershell -ExecutionPolicy Bypass -File .\chay_windows.ps1

Mở http://localhost:8501 theo địa chỉ trong cửa sổ chạy. Dữ liệu mẫu, tệp mô hình và các bảng kiểm thử của ứng dụng có sẵn trong thư mục đã giải nén.

## Vẽ lại ba hình từ dữ liệu đã lưu trên máy

Chạy tại thư mục gốc của gói sau khi đã tạo môi trường Python bằng lệnh chạy web ở trên.

    .\.venv\Scripts\python.exe -m pip install -r requirements-research.txt
    .\.venv\Scripts\python.exe scripts\ve_hinh_4_3_4_4.py
    .\.venv\Scripts\python.exe scripts\ve_ma_tran_tuong_quan.py

Ảnh xuất vào thư mục **ket_qua_hinh**. Hình 4.3 đối chiếu SOH theo chu kỳ của bốn pin giữ riêng. Hình 4.4 biểu diễn sai số của 20.823 dự đoán kiểm thử Random Forest, tách màu theo giai đoạn.

## Vị trí các tệp chính

| Thư mục | Nội dung |
| --- | --- |
| webapp/ | Mã Flask, giao diện, điều hướng và tài nguyên trình diễn |
| src/battery_soh/, scripts/ | Mã tiền xử lý, tạo đặc trưng, huấn luyện, đánh giá, vẽ hình và kiểm tra tệp ứng dụng |
| data/clean/ | 172 tệp Parquet theo pin và giai đoạn, bảng đặc trưng và nhãn của 20.823 chu kỳ trên 86 pin, chuỗi cho GRU, tệp đo mẫu |
| data/bms/, data/xjtu/, data/fault/ | Dữ liệu đã xử lý đi kèm các phần đánh giá BAIC, XJTU và nhận diện lỗi |
| data/provenance/ | Nguồn, giấy phép và hồ sơ kiểm tra dữ liệu |
| artifacts/ | Tệp mô hình đã huấn luyện và thông số đi kèm |
| reports/ | Chỉ số, phân hoạch, dự đoán kiểm thử, ảnh thực nghiệm và kết quả theo bộ dữ liệu |
| notebooks/ | Các notebook phân tích và notebook Colab tái tạo Hình C.1, 4.3 và 4.4 |
| bao-cao/ | Bản Word có ma trận tương quan mang tên KLTN-Nguyen-Van-Duy-bo-sung-ma-tran-tuong-quan.docx |

Dữ liệu trong ZIP là bản dùng để chạy ứng dụng và các thực nghiệm lưu trong dự án. Thông tin và đường tải những bộ dữ liệu nguồn được ghi trong [hồ sơ dữ liệu](data/provenance/README.md).
