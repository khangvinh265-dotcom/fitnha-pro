# DK Fitness Studio 17.6 · Góc đẩy DK

Mở index.html → Bài tập → Góc đẩy DK hoặc mở Nguc-duoi.html để tới thẳng bảng so sánh. Chọn nhóm cơ trước rồi đổi dụng cụ, hoặc giữ dụng cụ và so sánh ba góc đẩy. Phương án thay thế cùng góc được lọc theo trang bị đã chọn. Mũi tên minh họa hướng đẩy tương đối so với thân người, không mô tả hướng trọng lực. Nhãn nhóm cơ là vùng ưu tiên.

- 160 bài 3D, 86 bài hỗ trợ Camera AI. Bổ sung Incline Barbell Bench Press và Decline Dumbbell Bench Press, nâng tổng số biến thể trong bảng lên 12. Hai bài mới cần ghi thủ công, không chèn tự động vào lịch. Nhóm 10 bài mới tính cả 8 bài thêm ở 17.5.
- Giữ mã decline_chest_press_machine cũ. Đổi mô phỏng máy dốc lên và xuống sang tay đòn quay quanh trục cố định với bánh tạ và tay nắm đồng bộ. Đây là minh họa 3D, chưa được thẩm định sinh cơ học.
- Tìm “decline ches press machine” trong thư viện. Nếu bị lọc, xem gợi ý ngoài bộ lọc. Trong buổi tập, có thể mở tạm bài thiếu dụng cụ khi chọn bài. Thao tác không làm mất danh sách trang bị đã lưu.
- Kiểm tra node --test tests/*.test.cjs đạt 108/108. Chạy node qa/press176.cjs và node qa/gear175.cjs với Chrome và Playwright trên máy phát triển. Đã kiểm tra trên viewport 320, 390, 1366 px, gồm chọn bài, xem mô hình, ghi 12,5 kg và hoàn tác trên hồ sơ tạm. Chưa thử iPhone thật. node qa/render176.cjs tạo ảnh qa/press176.jpg. Tài liệu và kết quả QA có số phiên bản trước là mốc lịch sử.
- Bản thử cục bộ, chưa phát hành. Giữ cơ chế bảo vệ chatbot ngoại tuyến.

## Ghi chú kế thừa từ Studio 17.5 · Bài tập theo dụng cụ

Mở index.html, vào Bài tập → 10 bài mới. Chọn Dụng cụ để đặt bộ lọc. Các lựa chọn Đầy đủ, Gym nhỏ, Ở nhà và Không dụng cụ là điểm bắt đầu. Bạn có thể bật hoặc tắt từng món trước khi áp dụng. Bộ lọc được lưu tại dk.equipment.v1 trên thiết bị. Nếu không cho trình duyệt lưu dữ liệu, lựa chọn có thể mất khi tải lại.

- Thư viện có 160 bài với mô hình DK 3D, 86 bài có Camera AI. Có 40 bài không yêu cầu dụng cụ, tính thảm là tùy chọn. Thẻ thiếu đồ nằm cuối danh sách kèm tên dụng cụ còn thiếu hoặc được ẩn theo lựa chọn. Bộ lọc cũng dùng trong Thêm bài và Đổi bài ở buổi tập. Có thể mở trực tiếp chi tiết một bài để tham khảo thiết bị còn thiếu.
- Lịch tự động vẫn dùng cài đặt riêng của lịch. Bộ lọc không tự xóa bài đang tập, không thay đổi lịch hay lịch sử cũ. 8 bài mới có thể thêm thủ công và ghi hiệp. Chưa dùng các bài này cho Camera AI hoặc tự xếp lịch. Biến thể tạ đơn và tạ đòn ghi theo ID riêng. Bản RDL cũ vẫn có ID rdl. Không suy đoán dụng cụ của các hiệp cũ.
- Tham khảo thao tác và tên bài từ video người dùng cung cấp. Tất cả ảnh bài mới được render từ rig DK. Không nhúng clip hoặc tài sản app mẫu. Chuyển động chỉ là minh họa, chưa được chuyên gia thẩm định. Kiểm tra đầy đủ phụ kiện, độ ổn định và điểm tựa theo hướng dẫn từng bài.
- Đối chiếu thêm cách gập hông khi chèo tạ với [ACE](https://www.acefitness.org/resources/everyone/blog/5241/4-upper-body-movements-for-beginners/?authorScope=31).

| Vị trí gần đúng trong video | Bài mới | Mã ghi hiệp |
|---|---|---|
| 01:06 | Đứng dang chân sang bên | standing_hip_abduction |
| 01:14 | Nằm nâng hai chân | lying_leg_raise |
| 01:14 | Nằm đá chân luân phiên | flutter_kick |
| 02:01 | Gập người chèo hai tạ đơn | db_bent_row |
| 02:21 | Nâng tạ đơn ra trước | db_front_raise |
| 02:36 | Cuốn tạ búa luân phiên | alternating_hammer_curl |
| 02:42 | Romanian deadlift tạ đơn | db_rdl |
| 03:03 | Cầm tạ bước tại chỗ | farmer_march |

## Kiểm tra tại máy

- node --test tests/*.test.cjs kiểm tra thư viện, nhóm cơ, tìm kiếm, thiết bị, chuyển động, lịch, nhật ký và trợ lý. Kiểm tra 33 tư thế mỗi bài mới cho chuyển động, vòng lặp, điểm tựa và tạ.
- node qa/render175.cjs tạo ảnh WebGL ở bốn pha mỗi bài trong qa/motion175.jpg và ảnh webp tại assets/images/thumb.
- node qa/gear175.cjs dùng Chrome ở 320, 390 và 1366 px, với hồ sơ tạm. Thử chọn dụng cụ, tải lại, tra bài, mở 3D, bắt đầu từ lịch, thêm bài, ghi và hoàn tác. Ảnh kiểm tra trong qa/gear390.jpg và qa/missing390.jpg. Đây là mô phỏng viewport, chưa phải iPhone thật.
- Phiên bản thử riêng, chưa phát hành.

## Ghi chú kế thừa về quyền riêng tư từ 17.4

Mở index.html bằng Chrome, chọn bong bóng chat. Đây là bản thử trên máy từ 17.3. Không tải thư mục này lên web. Không kèm khóa API hay địa chỉ Worker trong mã chatbot. Không kết nối dịch vụ AI. Bộ dựng prompt 17.3 chỉ còn trong tests/offline-prompt.cjs phục vụ kiểm thử. Mã và tài liệu đi kèm thuộc dữ liệu có thể đọc được nếu phân phối.

## Dữ liệu

- Chat không truy vấn nội dung hoặc tiêu đề ghi chú. Ghi chú cũ chỉ được tải vào bảng Ghi chú khi mở thẻ đó. Xuất JSON phải xác nhận. Tệp xuất chứa nội dung dạng văn bản. Ghi chú nhập chỉ dùng để xem, không dùng làm lệnh hoặc nguồn trả lời.
- Xem lịch đã lưu, số liệu nhật ký và tăng tải dựa vào lần trước đều cần xác nhận riêng cho mỗi câu. Từ chối sẽ dừng lượt đọc. Gợi ý lịch mới dùng dữ kiện hội thoại và giá trị mặc định. Đừng nhập bí mật vào ô chat.
- Khi đóng chat, chuyển sang trang khác hoặc ẩn tab, nội dung chat, ngữ cảnh và phần gõ dở bị xóa khỏi giao diện. Chuyển khỏi Ghi chú cũng bỏ bản nháp chưa lưu. Lịch, nhật ký và ghi chú đã lưu không bị xóa. Người dùng chung trình duyệt vẫn có thể tự mở các phần này, đồng ý hộp thoại hoặc đọc localStorage. Chưa có xác thực chủ thiết bị hoặc mã hóa kho lưu trữ.
- Chỉ các liên kết nguồn được định trước mới hiện trong trả lời. Nếu bấm, trình duyệt mở trang bên ngoài. Camera AI vẫn hoạt động theo cơ chế của DK và có thể tải thư viện qua mạng. Cam kết xử lý ngoại tuyến chỉ áp dụng cho phần trả lời chat của bản thử.
- Khi tích hợp sau này, cần bảo vệ dữ liệu và phân quyền tại máy chủ trước mọi thao tác. Không đóng gói bí mật trong JavaScript hoặc dựa vào lọc từ khóa để cấp quyền. Bản này chưa đánh giá máy chủ, trang live, model hay iPhone thật.

## Kiểm thử

Chạy node qa/privacy.cjs để thử từ chối, cho phép một lần, đoán tiêu đề, bí mật giả, không đọc URL đã lưu, không gọi mạng và đóng chat ở 390/1366 px. Chạy node qa/follow.cjs, node qa/bench.cjs và node qa/evaluate.cjs cho bộ thử chức năng với xác nhận tự động trên hồ sơ giả. Chạy node --test tests/*.test.cjs cho hồi quy. QA dùng Playwright và Chrome trên máy phát triển. Tệp qa/17.5.json ghi lại 90 ca kiểm thử chức năng. Báo cáo HTML trong qa là mốc lịch sử của bản 17.3.

Kho dữ liệu kế thừa có 535 đoạn khác nhau và 536 câu mẫu. Chạy node knowledge/build.cjs nếu cập nhật nguồn. Không đưa thư mục knowledge, tests, qa hoặc dữ liệu người dùng vào nội dung web.


## Ghi chú kế thừa của Studio 17.1

## Camera AI 17.1

- Soi form và buổi tập dùng chung vòng nhận diện. Nếu trình duyệt không báo khung hình mới sau 950 ms, ứng dụng chuyển sang kiểm tra thời gian phát bằng requestAnimationFrame. Camera bị đứng được thử kết nối lại một lần, sau đó dừng nếu không khôi phục được.
- Nếu GPU lỗi trong khi xử lý hoặc trả kết quả rỗng liên tục 8 giây, thử lại bằng CPU qua canvas. Khi mất hình, đổi camera hoặc quay lại tab, ứng dụng cần tìm lại người trước khi tiếp tục đếm. Không thay ngưỡng đo khớp hay tự ghi hiệp.
- Mô hình MediaPipe và thư viện vẫn tải qua mạng. Cần HTTPS hoặc localhost, quyền camera và mạng cho lần tải đầu.
- Kiểm thử bằng Chrome với video tạo từ ảnh thử pose.jpg của MediaPipe, không phân phối ảnh thử. Kiểm thử tự động trong tests/render-idle.test.cjs giả lập các lỗi luồng và mô hình. Chưa xác nhận trên iPhone thật.

## Mô hình Studio 17

- Toàn bộ 150 bài dùng bộ dựng Three.js với ánh sáng viền, bóng tiếp xúc, hình khối cơ bắp và trang phục mới. Ảnh thu nhỏ trong thư viện, lịch và buổi tập được dựng từ chính mô hình từng bài.
- Mô phỏng biến dạng cơ bắp tay và đùi theo góc khớp. Màu đỏ chỉ nhóm cơ chính, hồng là cơ phụ. Đây không phải phép đo kích hoạt cơ. Điểm tiếp xúc tay, chân và thiết bị là mô phỏng gần đúng.
- Các bài đẩy ngực, ép ngực tạ đơn và Pullover có tư thế ngón tay theo loại tay cầm. Dùng nút Cận tay khi có. Vùng 3D tách khỏi thanh chọn góc và tốc độ.
- Giữ 32 họ động tác, 86 bộ quy tắc Camera AI, trợ lý 16.1, định dạng nhật ký và chế độ tải 3D khi mở bài. Mã nguồn dùng Three.js cục bộ. Không cần Blender để chạy.
- Chạy kiểm thử bằng node --test tests/*.test.cjs. Mở index.html để sử dụng ứng dụng.

## Chọn biến thể

- 123 bài thuộc 32 họ động tác. 27 bài còn lại có mục tiêu hoặc cách tập riêng và vẫn tìm được theo tên như trước. Tại **Bài tập**, chọn tên dụng cụ hoặc kỹ thuật dưới tiêu đề. Ví dụ, **Đẩy ngực phẳng** có tạ đơn, tạ đòn, máy Smith và máy đẩy ngực. Tìm theo tiếng Việt, tiếng Việt không dấu hoặc tiếng Anh.
- Trong **Lịch tập**, mở **Biến thể** tại dòng bài. Lựa chọn áp dụng cho vị trí đó trong chu kỳ 4 tuần. Nhấn **Hoàn tác** để trở về bài cũ. Kiểm tra dụng cụ, độ khó và thời lượng trước khi đổi. Các biến thể nâng cao chỉ chọn thủ công.
- Trong **Buổi tập**, mở thẻ bài để đổi riêng buổi đó. Khi có hiệp đã xác nhận, ứng dụng khóa thao tác đổi bài để bảo toàn kết quả. Muốn sửa bài đã ghi nhầm, bỏ dấu hoàn thành trước. Lịch sử theo mã từng bài, bao gồm từng bên nếu cần. Buổi đang làm dở được ưu tiên khi mở lại trong ngày.
- Giữ các khóa dữ liệu trên trình duyệt của Studio 14. Nhật ký sức mạnh dùng JSON phiên bản 1 như trước. Nhập lại cùng một tệp sẽ bỏ qua hiệp đã có.
- Các mô hình Three.js dùng chung khung xương, phép giải khớp và thiết bị theo tham số. Mỗi biến thể có cấu hình tư thế, quỹ đạo hoặc dụng cụ riêng. Các khung hình chỉ minh họa kỹ thuật. Tỷ lệ máy, chuyển động bàn tay và điểm tiếp xúc có thể khác thực tế. Một số bài một bên minh họa một phía, đổi bên theo hướng dẫn. Camera không đo khối lượng tạ. Các bộ đếm chỉ gợi ý, cần xác nhận để ghi.
- Studio 15 tiếp tục tải Three.js khi mở 3D hoặc mô phỏng. Menu biến thể của lịch chỉ dựng nút sau khi mở. Giữ bản quyền và giấy phép các thư viện đi kèm.

## Kiểm thử Studio 15

Chạy `node --test tests/*.test.cjs` trong thư mục vừa giải nén. Bản phát hành có 84 ca kiểm thử, bao gồm kiểm tra tọa độ và pháp tuyến của 150 mô hình tại nhiều pha, 64 chuyển động mới, phạm vi Camera AI, lịch, bộ lọc và lưu dữ liệu. Hình kết xuất mẫu đã được đối chiếu trong Chrome headless dùng WebGL SwiftShader. Kích thước khung nhìn mô phỏng thiết bị di động và máy tính. Chưa kiểm thử trên iPhone vật lý hoặc webcam thật. Hình 3D chưa được chuyên gia xác nhận về sinh cơ học.

## Thay đổi trong Studio 14

- Chọn ngày trong tuần trên **Hôm nay** để xem buổi tập. Mở **Tạo lịch** để chọn mục tiêu, dụng cụ và ngày rảnh. Trên màn hình nhỏ, nút trò chuyện nằm trên thanh đầu trang.
- Tìm tên bài bằng tiếng Việt có dấu, không dấu hoặc tiếng Anh. Chọn **Lọc chi tiết** để xem từng vùng cơ. Khi thêm hoặc thay bài trong buổi, dùng bộ lọc cơ chính, cơ phụ hoặc toàn bộ thư viện.
- Trang chỉ tải bộ dựng hình khi mở 3D, buổi có hướng dẫn hoặc mô phỏng camera. Lần đầu có thể phải đợi tải. Nếu gặp lỗi kết nối, bấm **Thử lại**. Cần WebGL để xem 3D.
- Thao tác nghỉ tính theo thời điểm kết thúc, kể cả khi tab ở nền. Qua ngày mới, kiểm tra lại buổi hôm nay để ghi hiệp mới. Hiệp cũ vẫn thuộc ngày tập ban đầu.
- Studio 14 đọc tiếp kế hoạch, phiên trong ngày, điểm, nhật ký sức mạnh và ăn uống của Studio 13 khi dùng cùng trang web và hồ sơ trình duyệt. Để chuyển các hiệp đã ghi, vào **Bấm giờ → Nhật ký sức mạnh**, xuất tệp JSON rồi nhập trên thiết bị đích. Tệp này không chứa toàn bộ hồ sơ hoặc phiên tập dở.
- Tên và email nhập thủ công chỉ tạo hồ sơ trên thiết bị. Tùy chọn đăng nhập Google dùng Client ID riêng và không tự chuyển nhật ký lên đám mây.

## Kiểm tra phát hành

Chạy `node --test tests/*.test.cjs` tại thư mục này. Bộ kiểm thử bao gồm lịch, thư viện, chuyển động, lưu hiệp và các tình huống đóng camera khi đang tải.

Các số lịch sử của Studio 13 và 14 dưới đây là trung vị của ba lượt trên mỗi kích thước. Hai phiên bản đều chạy trên Chrome headless, WebGL bằng SwiftShader, hồ sơ trình duyệt mới, máy chủ nội bộ nén gzip HTML, CSS và JS. Chặn dịch vụ ngoài. Trang Hôm nay dùng lịch mặc định. Đo sau khi tải trang, phông chữ và chờ thêm 1,25 giây sau lần vẽ đầu. Dung lượng tính tổng encodedBodySize của trang và các tệp nội bộ đã tải, không gồm header hoặc phần 3D tải sau. Thời gian DOMContentLoaded tính từ lúc bắt đầu điều hướng đến cuối sự kiện. Phép thử tìm kiếm gõ chín giá trị liên tiếp, gồm từ khóa tiếng Anh, “keo xa” và xóa nội dung, yêu cầu tính bố cục sau mỗi lần.

| Chiều rộng (px) | Chỉ số | Studio 13 | Studio 14 |
|---:|---|---:|---:|
| 375 | Dung lượng truyền, byte | 959267 | 509870 |
| 375 | Số yêu cầu nội bộ | 55 | 41 |
| 375 | Số phần tử trang | 10766 | 4282 |
| 375 | DOMContentLoaded, ms | 3738 | 968 |
| 375 | Lần vẽ nội dung đầu, ms | 908 | 752 |
| 375 | Lần vẽ nội dung lớn nhất, ms | 908 | 752 |
| 375 | Thời gian chạy JavaScript, ms | 2391 | 244 |
| 375 | Chuỗi tìm kiếm, ms | 610 | 187 |
| 1366 | Dung lượng truyền, byte | 959267 | 565004 |
| 1366 | Số yêu cầu nội bộ | 55 | 46 |
| 1366 | Số phần tử trang | 10766 | 4602 |
| 1366 | DOMContentLoaded, ms | 6047 | 992 |
| 1366 | Lần vẽ nội dung đầu, ms | 1300 | 1044 |
| 1366 | Lần vẽ nội dung lớn nhất, ms | 1300 | 1044 |
| 1366 | Thời gian chạy JavaScript, ms | 4282 | 410 |
| 1366 | Chuỗi tìm kiếm, ms | 655 | 386 |

Riêng phép đo lưu và hiển thị nhật ký với 3.000 hiệp giả, thời gian trung vị của chín lần cập nhật sau ba lần chạy khởi động giảm từ 34,9 ms xuống 3,6 ms. Hai bản hiển thị cùng 61 hiệp, 612 rep và 15.300 kg × rep của tuần thử nghiệm.

Kết quả phụ thuộc vào máy, trạng thái bộ nhớ đệm và cách trình duyệt dựng WebGL. Đây là đo cục bộ với kích thước màn hình mô phỏng. Camera được thử bằng mô phỏng và tình huống từ chối quyền. Chưa đo tốc độ trên iPhone thật hoặc độ chính xác khi tập trước camera.

## Dùng buổi tập

Từ Hôm nay hoặc Lịch tập, bấm **Bắt đầu**. Chỉnh kg và số rep hoặc giây rồi bấm ✓ để ghi hiệp và bắt đầu nghỉ. Chạm số đã ghi để sửa, bấm **Lưu** để xác nhận hoặc bỏ dấu ✓ để hoàn tác. Video mẫu và bộ đếm 3D không tự ghi kết quả. Bấm **Hoàn tất** để đánh dấu buổi tập theo ngày thực tế.

Đổi bài và chỉnh hiệp trong buổi chỉ ảnh hưởng tới buổi đó. Bấm **Tiếp tục** để mở lại buổi đang tập trong ngày trên cùng trình duyệt. Xem **Nhật ký sức mạnh** để kiểm tra hoặc sửa hiệp đã ghi.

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
- **Trợ lý PT AI (`assets/js/chatbot.js`)**: Hybrid RAG đọc trực tiếp 86 bài tập + chỉ số BMI/TDEE cá nhân + tab **Dạy Bot** tự nạp kiến thức (hỗ trợ xuất/nhập JSON & kết nối AI qua Worker).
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
- Chọn bài rồi mở **Xem mô hình 3D mẫu** hoặc **Kiểm tra tư thế với camera**. Chọn **Xem mô phỏng** để xem cách phân tích mà không bật webcam. Camera thật cần quyền truy cập, localhost hoặc HTTPS và kết nối mạng để tải MediaPipe. Three.js r149 được đóng gói cùng ứng dụng.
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
