# DK Fitness Studio 15

[DK Fitness trên GitHub Pages](https://khangvinh265-dotcom.github.io/fitnha-pro/?v=15)

Thư viện gồm 150 bài có mô hình 3D và ảnh thu nhỏ. 86 bài có Camera AI. 64 bài bổ sung mô hình trong bản này dùng cách ghi hiệp thủ công, chưa có bộ quy tắc camera riêng.

## Chọn biến thể

- 123 bài thuộc 32 họ động tác. 27 bài còn lại có mục tiêu hoặc cách tập riêng và vẫn tìm được theo tên như trước. Tại **Bài tập**, chọn tên dụng cụ hoặc kỹ thuật dưới tiêu đề. Ví dụ, **Đẩy ngực phẳng** có tạ đơn, tạ đòn, máy Smith và máy đẩy ngực. Tìm theo tiếng Việt, tiếng Việt không dấu hoặc tiếng Anh.
- Trong **Lịch tập**, mở **Biến thể** tại dòng bài. Lựa chọn áp dụng cho vị trí đó trong chu kỳ 4 tuần. Nhấn **Hoàn tác** để trở về bài cũ. Kiểm tra dụng cụ, độ khó và thời lượng trước khi đổi. Các biến thể nâng cao chỉ chọn thủ công.
- Trong **Buổi tập**, mở thẻ bài để đổi riêng buổi đó. Khi có hiệp đã xác nhận, ứng dụng khóa thao tác đổi bài để bảo toàn kết quả. Muốn sửa bài đã ghi nhầm, bỏ dấu hoàn thành trước. Lịch sử theo mã từng bài, bao gồm từng bên nếu cần. Buổi đang làm dở được ưu tiên khi mở lại trong ngày.
- Giữ các khóa dữ liệu trên trình duyệt của Studio 14. Nhật ký sức mạnh dùng JSON phiên bản 1 như trước. Nhập lại cùng một tệp sẽ bỏ qua hiệp đã có.
- Các mô hình Three.js dùng chung khung xương, phép giải khớp và thiết bị theo tham số. Mỗi biến thể có cấu hình tư thế, quỹ đạo hoặc dụng cụ riêng. Các khung hình chỉ minh họa kỹ thuật. Tỷ lệ máy, chuyển động bàn tay và điểm tiếp xúc có thể khác thực tế. Một số bài một bên minh họa một phía, đổi bên theo hướng dẫn. Camera không đo khối lượng tạ. Các bộ đếm chỉ gợi ý, cần xác nhận để ghi.
- Studio 15 tiếp tục tải Three.js khi mở 3D hoặc mô phỏng. Menu biến thể của lịch chỉ dựng nút sau khi mở. Giữ bản quyền và giấy phép các thư viện đi kèm.

Mở `index.html` để xem trang Hôm nay. Chọn một ngày trong tuần, mở buổi tập hoặc bấm Tạo lịch. Khi chọn Tại nhà, bạn có thể chọn thêm đôi tạ đơn. Ảnh trong thư viện được kết xuất từ 150 mô hình bài tập của DK Fitness.

Dấu tích ghi nhận buổi được đánh dấu đã tập. Mục Nhóm cơ vừa tập lấy nhóm cơ chính từ các bài trong buổi đã ghi, không đo mức phục hồi. Nhật ký lưu theo ngày trên trình duyệt và không tự đồng bộ khi chuyển thiết bị hoặc đổi đường dẫn tệp. Bấm dấu cộng để thêm hoặc xóa khẩu phần, chỉnh lượng nước. Camera đếm lần tập mặc định tắt và có thể bật trong buổi tập.

## Tự xếp lịch 4 tuần

Mở [Lịch tập](index.html#lich-trinh) để chỉnh trực tiếp. Để xem thử trước khi thay đổi, vào **Luyện tập → Tự xếp lịch**. Chọn mục tiêu, nơi tập, trình độ, ngày rảnh và số phút tối đa. Bấm **Xem lịch đề xuất** rồi **Áp dụng vào Lịch tập 4 tuần** để bắt đầu lại ở tuần 1. Bộ xếp lịch chạy ngay trên trình duyệt.

- Lịch mặc định cho người mới gồm ba buổi toàn thân vào thứ Hai, Tư, Sáu. Chọn đúng dụng cụ đang có. Khi chỉ có tường và sàn, bài lưng trên nhẹ chưa thể thay thế hoàn toàn bài kéo có tải.
- Thời gian dự kiến gồm 5 phút khởi động, các hiệp tập, nghỉ và 2 phút thả lỏng. Có thể nghỉ thêm nếu cần. Nút **Giảm tải buổi này** có hiệu lực tạm thời cho ngày đã chọn và được đặt lại khi tải lại trang.
- Tuần 2–3 chỉ tăng khi bạn bật tùy chọn và buổi tập còn đủ thời gian. Tuần 4 giảm khối lượng. Lịch dành cho người lớn khỏe mạnh. Dừng nếu đau và hỏi chuyên gia khi đang chấn thương hoặc bị hạn chế vận động.

Xem các nguồn tham khảo trong **Cách xếp lịch và lưu ý khi tập**. Chạy `node --test tests/planner.test.cjs` để kiểm tra bộ xếp lịch.

## Xem chuyển động 3D

Mở `index.html`, chọn **Luyện tập** và mở bài muốn xem. Chọn **Sau** và **0,5×** để theo dõi khuỷu khi hạ người. Chọn **Cận tay** để xem tay nắm thanh xà, cán tạ hoặc tay cầm máy. Kéo thanh tua để dừng ở một tư thế. Chọn **Góc chuẩn** để xem toàn thân.

Các liên kết mở trực tiếp gồm [Kéo xà đơn](index.html#3d-pullup), [Cuốn tạ búa](index.html#3d-hammer_curl), [Đẩy ngực máy ngồi](index.html#3d-chest_press_machine) và [Pec Deck](index.html#3d-pec_deck).

Ứng dụng web luyện tập **Calisthenics & Gym** toàn diện, chạy 100% trên trình duyệt:

- **86 bài tập Calisthenics & Gym** (có bộ lọc riêng cho **Người mới**), checklist 4 điểm khóa form, lỗi sai & cách sửa, nhịp thở và biến thể dễ/khó.
- **Mô hình 3D tương tác** mở mặc định ở chế độ **Giải phẫu**. Màu đỏ chỉ cơ chính, màu hồng chỉ cơ phụ. Bật **Nhãn cơ** để xem tên nhóm cơ. Nhấn **Giải phẫu** để lần lượt đổi sang VĐV, Sứ Titan, Đồng KKP, Carbon và trở về kiểu ban đầu.
- **Camera AI soi form (`assets/js/ai-coach.js`)**: xử lý 100% cục bộ bằng MediaPipe Pose (không tải video lên mạng), khung căn góc đứng cho người mới, bắt lỗi nhún cầu vai (Shoulder Shrug), chụp ảnh khoảnh khắc sai tư thế và tính rep công bằng khi đẩy/kéo nặng chậm.
- **Trợ lý PT AI (`assets/js/chatbot.js`)**: Hybrid RAG đọc trực tiếp 86 bài tập + chỉ số BMI/TDEE cá nhân + tab **Dạy Bot** tự nạp kiến thức (hỗ trợ xuất/nhập JSON & tùy chọn Gemini API).
- **Lịch tập 4 tuần**, **Dinh dưỡng (BMI/TDEE + 32 thực phẩm)**, **Động lực (32 thẻ lật + thở 64s)**, **Bấm giờ & tích điểm (tượng đồng 6 cấp)**.

## Giao diện đen, trắng, đỏ

- **Màu:** đen và trắng là nền. Đỏ (`#C8102E`) chỉ dùng cho nút, liên kết, tên bài tập, nhóm cơ đang tập và tiến độ.
- **Chữ:** tiêu đề dùng Noto Serif Display, nội dung và nút dùng Mona Sans. Cả hai theo giấy phép OFL, để sẵn trong `assets/fonts`.
- **Ảnh** trong `assets/images/studio` được dựng từ chính mô hình 3D của web, không dùng ảnh ngoài.
- **Hoa văn** (`assets/js/dk-patterns.js`): các vành đồng tâm của trống đồng Đông Sơn, vẽ lại bằng động tác gym với nét khắc mảnh như mặt đồng hồ. Tất cả là vector do mã vẽ ra.
- **Kiểu dáng** nằm trong `assets/css/dk-noir.css`. `style.css` được nạp làm lớp nền cho bố cục.
- Nút hình tròn nửa đen nửa trắng trên thanh điều hướng dùng để đổi nền sáng hoặc tối.

### Sửa phần giới thiệu nhà sáng lập

Mở `assets/js/dk-founders.js` rồi điền `anh`, `vaiTro`, `gioiThieu`, `lienHe` cho từng người. Mục để trống sẽ tự ẩn.

## Thư viện bài tập
- Trong **Xem mô hình 3D mẫu**, kéo thanh **Tua động tác** để dừng tại một thời điểm. Kéo trên nhân vật để xoay, chọn **Phát** để tiếp tục. Đồng hồ hiển thị thời gian của một chu kỳ ở tốc độ chuẩn.
- **Đạp đùi máy nghiêng 45°** và **Đạp bắp chân máy** dùng chung khung ray, với vị trí bàn đạp riêng cho từng bài. **Kéo xô cáp cao** và **Kéo xô một tay về hông** sử dụng thanh ngang hoặc tay cầm đơn. Chồng tạ di chuyển theo độ dài đoạn cáp kéo ra.
- Các tên tìm kiếm bổ sung được chọn lọc từ [MoveKit](https://movekit.com) theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Danh mục tham khảo và cách cập nhật](reference/movekit/README.md). Mô hình và hoạt ảnh chạy bằng Three.js cục bộ.
- Cả 24 biến thể Calisthenics mới đều có chuyển động 3D và Camera AI. 22 bài đếm lần, Hollow Hold và Tuck L-Sit tính thời gian giữ. Với Archer Push-up và Cossack Squat, mỗi lần trở về giữa tính một lần. Negative Pull-up tính khi kết thúc pha hạ.
- Chọn bài rồi mở **Xem mô hình 3D mẫu** hoặc **Quét camera chỉnh form**. Chọn **Chạy mô phỏng thử** để xem cách phân tích mà không bật webcam. Camera thật cần quyền truy cập, localhost hoặc HTTPS và kết nối mạng để tải MediaPipe. Three.js r149 được đóng gói cùng ứng dụng.
- Đặt máy cố định theo góc gợi ý, giữ tư thế đầu đến hết đếm ngược. Các chỉ số dựa trên hình chiếu 2D và có thể nhiễu, nhất là khi khớp bị che hoặc biên độ nhỏ. Camera không đo trực tiếp chuyển động xương bả vai, lực dây hỗ trợ hoặc tiếp xúc lưng với thảm.
- Chạy `node --test` để kiểm tra thư viện, mô phỏng 24 bài mới và tình huống mất dấu khớp. Các kiểm thử này chưa xác nhận độ chính xác trên người tập thật.
- Chọn hiển thị tên bài bằng **Tiếng Việt** hoặc **English**. Tìm kiếm vẫn nhận cả hai ngôn ngữ, từ khóa không dấu và tên gọi khác như “Australian Pull-up”.
- Bộ lọc tách ngực trên/giữa/dưới và xô/cơ thang theo vùng ưu tiên; cơ phụ được ghi trong chi tiết nhưng không dùng để đưa bài vào kết quả lọc. Đây là các nhãn nhấn mạnh tương đối, không phải bài nào cũng cô lập được một vùng.

## Cấu trúc thư mục

- `index.html` là trang chính.
- `assets/` chứa giao diện (`css`), mã ứng dụng và dữ liệu (`js`), ảnh (`images`) và Three.js (`vendor`).
- `tests/` chứa kiểm thử tự động.
- `releases/` chứa các bản ZIP khi đóng gói.

Khi triển khai web, giữ `index.html` và thư mục `assets/` cạnh nhau.

## Chạy cục bộ

```powershell
python -m http.server 8765
```

Sau đó mở `http://localhost:8765/` trên trình duyệt (mặc định vào mục **Tổng quan**).

## Nhà đồng sáng lập
- Phạm Trần Quốc Khánh
- Trương Ngọc Vĩnh Khang

## Studio 12: chia lịch theo số buổi
- 3: Full Body A/B/A; 4: Upper/Lower/Upper/Lower; 5: Push/Pull/Leg/Upper/Lower; 6: Push/Pull/Leg × 2.
- Push Gym ưu tiên Chest Press Machine hoặc Flat Bench, Incline Machine Press hoặc Incline Dumbbell, Pec Deck, Machine Shoulder Press hoặc Dumbbell Press, Lateral Raise, Triceps Pushdown, Cable Overhead Triceps Extension. High-to-Low Cable Fly tùy thời lượng từ 75 phút, nếu còn thời gian.
- Ba biến thể máy/cáp mới có hướng dẫn bằng chữ và hoàn thành hiệp thủ công; chưa có hoạt hình 3D hoặc Camera AI riêng. Giữ 86 mô hình cũ. Người mới có 5–6 buổi và lịch Full Body sát ngày được giảm tải.

## Studio 12.1: Pull và Leg
- Pull Gym: Lat Pulldown, Close-Grip Lat Pulldown, T-Bar Row (người mới dùng bản có đệm ngực), Seated Cable Row, Reverse Dumbbell Fly (đổi sang Reverse Pec Deck), Incline Dumbbell Curl (người mới có thể dùng curl thường). Tối đa 2 hiệp/bài Pull; người mới tập nhiều ngày giảm tải.
- Leg Gym: Leg Press, Leg Curl, Hip Thrust/Glute Bridge, Leg Extension, Calf Press, Core nếu đủ thời gian. Lower và Calisthenics vẫn thích nghi dụng cụ, thời lượng, trình độ.
- Ba bài hướng dẫn chữ mới: Close-Grip Lat Pulldown, Chest-Supported T-Bar Row, Reverse Pec Deck. Tổng 92 bài, giữ 86 bài có 3D/Camera AI.

## Studio 12.2: Nhật ký rep, tạ và sức mạnh
- Trong buổi tập, nhập rep hoặc giây thực tế và tổng kg tạ ngoài, bấm Lưu hiệp & tiếp. Camera AI điền số đếm khi hỗ trợ; số rep mô phỏng 3D chỉ là mục tiêu, không tự ghi vào lịch sử. Nếu tự tập, ghi hiệp trực tiếp ở mục Thành tích.
- Tuần tính từ thứ Hai đến Chủ nhật. Hiện số ngày tập đã ghi, hiệp, rep, giây, tổng kg × rep của những hiệp có kg; xem từng bài, sửa/xóa hiệp. Không suy đoán khối lượng calisthenics từ cân nặng cơ thể.
- Nhật ký lưu trên trình duyệt, không đồng bộ máy khác. Xuất nhật ký JSON trước khi chuyển phiên bản/máy, rồi nhập vào bản mới; bản nhập chỉ thêm hiệp chưa có, không ghi đè.

## Studio 12.3
- Incline Dumbbell Y Raise: ưu tiên cơ thang dưới, có hướng dẫn chữ (chưa có mô hình riêng); buổi Pull Gym từ 45 phút trở lên thêm bài này nếu còn thời gian. Prone Y Raise không tạ vẫn có mô hình 3D. Tổng 94 bài. Incline Dumbbell Y Raise và Decline Chest Press Machine có hướng dẫn chữ; máy đẩy ngực dưới là tùy chọn đổi từ Cable Fly trong buổi dài.
