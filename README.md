# KKP Fitness

Ứng dụng web luyện tập **Calisthenics & Gym** toàn diện, chạy 100% trên trình duyệt:

- **58 bài tập Calisthenics & Gym** (có bộ lọc riêng cho **Người mới**), checklist 4 điểm khóa form, lỗi sai & cách sửa, nhịp thở và biến thể dễ/khó.
- **Mô hình 3D giải phẫu tương tác (`mannequin3d-pro.js`)**: dựng khối mượt với ánh sáng Studio PBR, dụng cụ thật (tạ đòn, tạ đơn, xà đơn, xà kép, ghế, cáp), 3 chất liệu (`Sứ Titan`, `Đồng KKP`, `Carbon`), mở theo yêu cầu khi cần.
- **Camera AI soi form (`ai-coach.js`)**: xử lý 100% cục bộ bằng MediaPipe Pose (không tải video lên mạng), khung căn góc đứng cho người mới, bắt lỗi nhún cầu vai (Shoulder Shrug), chụp ảnh khoảnh khắc sai tư thế và tính rep công bằng khi đẩy/kéo nặng chậm.
- **Trợ lý PT AI (`chatbot.js`)**: Hybrid RAG đọc trực tiếp 58 bài tập + chỉ số BMI/TDEE cá nhân + tab **Dạy Bot** tự nạp kiến thức (hỗ trợ xuất/nhập JSON & tùy chọn Gemini API).
- **Lịch tập 4 tuần**, **Dinh dưỡng (BMI/TDEE + 32 thực phẩm)**, **Động lực (32 thẻ lật + thở 64s)**, **Bấm giờ & tích điểm (tượng đồng 6 cấp)** và **Mô phỏng 10 ngày**.

## Chạy cục bộ

```powershell
python -m http.server 8765
```

Sau đó mở `http://localhost:8765/#luyen-tap` trên trình duyệt.

## Nhóm thực hiện
- Phạm Trần Quốc Khánh
- Trương Ngọc Vĩnh Khang
- Trần Đức Hồng Phúc
