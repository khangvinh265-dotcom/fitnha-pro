# FitNhà Pro — Nền tảng Chuẩn hóa Form Tập Calisthenics & Gym với AI 3D + Camera

Ứng dụng web tập luyện toàn diện giúp người mới và người tự tập chuẩn hóa kỹ thuật (form) cho cả **Calisthenics** và **Gym** — không cần thuê PT tốn kém, không cần server AI.

## Tính năng nổi bật

1. **Thư viện 35 bài tập Calisthenics (21) & Gym (14) trên Mô hình AI 3D giải phẫu**
   - Mô hình AI Athlete 3D chi tiết có kính visor, các nhóm cơ điêu khắc rõ nét (6 múi bụng, ngực, vai 3 đầu, lưng xô, tay trước/sau, đùi trước/sau, mông, bắp chân).
   - Tự động hiển thị đạo cụ 3D tương ứng từng bài: **Thanh tạ đòn Olympic**, **Tạ đơn**, **Xà đơn**, **Xà kép**, **Ghế phẳng/dốc 30°**, **Trụ kéo cáp**, **Thảm tập**.
   - **Bấm trực tiếp vào bất kỳ nhóm cơ nào trên cơ thể 3D** (Three.js Raycaster) để gợi ý ngay bộ bài tập cho nhóm cơ đó.
   - Mỗi bài đều có **Checklist 4 điểm khóa form**, **Tempo chuẩn**, **Lỗi sai → Cách khắc phục**, **Nhịp thở**, **Liều lượng theo 3 trình độ** và **Biến thể Dễ/Khó**.

2. **Bản đồ cơ 2 mặt tương tác & Gợi ý bài tập thông minh**
   - Sơ đồ giải phẫu Mặt trước & Mặt sau cho phép click vào 12 nhóm cơ, đồng bộ trực tiếp với mô hình AI 3D.
   - Gợi ý tách biệt top bài **Calisthenics** và **Gym** + nguyên tắc vàng chống chấn thương cho từng nhóm cơ.

3. **Camera AI Soi Form (MediaPipe Pose Landmarker — 100% cục bộ)**
   - Hỗ trợ phân tích kỹ thuật toàn bộ 35 bài tập theo 10 mô hình sinh cơ học (`Squat`, `Hip Hinge / Deadlift / RDL`, `Push-up / Bench / Dips`, `Pull-up / Pulldown`, `OHP`, `Lateral Raise`, `Bicep Curl / Pushdown`, `Lunge`, `Plank`, `Bridge / Hip Thrust`).
   - Xử lý trực tiếp trên trình duyệt — **không tải video lên mạng**.
   - Đếm rep thật theo góc khớp, đọc nhắc lỗi bằng **giọng nói tiếng Việt (Web Speech API)**, **tự động chụp lại ảnh khoảnh khắc sai tư thế** và xuất báo cáo **Điểm form / 100 + Ưu điểm + Lỗi sai cần sửa**.
   - Tích hợp sẵn **Chế độ mô phỏng thử** để trải nghiệm ngay cả khi không bật webcam.

4. **Tính chỉ số BMI (Chuẩn Châu Á & WHO), BMR, TDEE & Dinh dưỡng**

5. **Lịch tập Chu kỳ 4 tuần (Calisthenics / Gym / Kết hợp)**
   - Tự động chia lịch Push / Pull / Legs hoặc Full Body, có tuần giảm tải (Deload) và trình chạy buổi tập hướng dẫn trực tiếp.

## Chạy cục bộ (Local)

Do trình duyệt yêu cầu `localhost` hoặc `HTTPS` để bật Camera (`getUserMedia`), hãy chạy bằng bất kỳ static server nào:

```bash
python -m http.server 8799
```

Sau đó mở trình duyệt truy cập: `http://localhost:8799`

## Cấu trúc mã nguồn

```text
fitnha/
├── index.html          # Giao diện chính 5 khu vực + Modal chạy buổi tập
├── styles.css          # Hệ thống thiết kế Responsive & Light/Dark Mode
├── data/
│   └── exercises.js    # 35 bài tập Calisthenics & Gym, 12 nhóm cơ, 10 mẫu AI
├── js/
│   ├── mannequin3d.js  # Mô hình AI 3D giải phẫu, đạo cụ 3D & Raycaster chọn cơ
│   ├── ai-coach.js     # MediaPipe Pose, phân tích góc khớp, TTS & Chụp lỗi sai
│   └── app.js          # Điều phối thư viện, bản đồ cơ, BMI, lịch 4 tuần & Player
└── README.md
```
