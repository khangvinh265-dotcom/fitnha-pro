/* DK Fitness local coaching. Only curated cards can supply references. */
window.DKCoach = (()=>{
  'use strict';
  const sources={
    diet:['WHO · Ăn uống cân bằng','https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
    acsm:['ACSM · Tập kháng lực','https://acsm.org/resistance-training-guidelines-update-2026/'],
    load:['ACSM · Tăng tải','https://pubmed.ncbi.nlm.nih.gov/11828249/'],
    who:['WHO · Vận động','https://iris.who.int/bitstream/handle/10665/336656/9789240015128-eng.pdf#page=42'],
    issn:['ISSN · Protein','https://pubmed.ncbi.nlm.nih.gov/28642676/'],
    sleep:['CDC · Giấc ngủ','https://www.cdc.gov/sleep/about/index.html'],
    rest:['Mayo Clinic · Nghỉ giữa buổi','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/strength-training/art-20046670'],
    pain:['NHS · Chấn thương','https://www.nhs.uk/conditions/sprains-and-strains/'],
    heart:['AHA · Dấu hiệu cấp cứu','https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack'],
    muscle:['CDC · Cảnh báo sau tập','https://www.cdc.gov/niosh/rhabdo/signs-symptoms/index.html']
  };
  const cards=[
    ['food','diet',/bua can bang|an gi|dinh duong|thuc don|bua an|an chay|truoc khi tap|an sau tap|an de giam mo|an de tang co/,
      'Kết hợp thực phẩm giàu đạm, ngũ cốc nguyên hạt hoặc củ, rau và trái cây. Khẩu phần tùy mục tiêu, mức hoạt động và cảm giác đói.','Ví dụ một bữa đơn giản gồm cơm, đậu phụ, rau luộc và trái cây.'],
    ['strength','acsm',/ren suc manh|tang suc manh|tang suc manh toi da|tap nang hay nhe|tap nang hay nhieu rep/,
      'Nếu đã có kinh nghiệm và muốn phát triển sức mạnh, ưu tiên bài chính khi còn tỉnh táo, dùng tải kiểm soát được trong 2–3 hiệp. Người mới nên học kỹ thuật trước khi thử mức nặng.','Ví dụ, tập squat trước các bài phụ cho chân. Dừng hiệp nếu không còn giữ được biên độ hoặc tư thế.'],
    ['load','load',/tang (muc )?(ta|kg|tai|rep)|progressive overload|qua tai luy tien|cham tran|buoc nhay|\d+ *x *\d+.*(tiep|len)|them (kg|ta|rep)/,
     'Với người trưởng thành khỏe mạnh, khi làm vượt mục tiêu 1–2 lần với kỹ thuật ổn định, có thể thử tăng tải 2–10%. Chọn bước nhỏ nhất phù hợp. Đây không phải chỉ tiêu bắt buộc mỗi buổi.',
     'Đang ở 3×8–10? Nếu các hiệp là 10, 9, 8 thì giữ tạ, thử thêm một rep ở hiệp sau.'],
    ['stuck','acsm',/thanh tich dung|chung ta|chung can|khung hoang|dung can|plateau|khong tien bo|dung tien bo|ket ta|khong len ta/,
     'So cùng bài, cùng biên độ và thời gian nghỉ qua vài buổi. Nếu hiệu suất giảm kèm mệt, giảm một hiệp phụ và theo dõi trước khi thêm tải.','Chỉ đổi một yếu tố để biết điều gì có ích.'],
    ['failure','acsm',/that bai|failure|kiet suc|het suc|het rep|rir|rpe|tap den het/,
     'Không cần tập đến thất bại ở mọi hiệp. Dừng khi kỹ thuật bắt đầu thay đổi. RIR là số lần bạn ước tính còn làm được với tư thế ổn định.','RIR 2 nghĩa là còn khoảng hai lần đúng kỹ thuật.'],
    ['volume','acsm',/bao nhieu hiep|may hiep|volume|tan suat|hiep moi tuan|khoi luong tap|tang co/,
     'Ưu tiên tập các nhóm cơ chính ít nhất hai lần mỗi tuần. Khoảng 10 hiệp cho mỗi nhóm cơ mỗi tuần là mốc tham khảo cho tăng cơ ở người lớn, không phải mức tối thiểu cho người mới.','Phân bổ số hiệp qua các buổi và tăng dần nếu phục hồi tốt.'],
    ['sleep','sleep',/ngu|thieu ngu|mat ngu|thuc khuya/,
     'Người 18–60 tuổi nên ngủ ít nhất 7 giờ mỗi ngày. Nếu thiếu ngủ và mất tập trung, ưu tiên nghỉ hoặc vận động nhẹ.','Hoãn buổi thử sức tối đa nếu đêm qua ngủ ít.'],
    ['recovery','rest',/phuc hoi|nghi giua hai buoi|cung nhom co|hai ngay lien|ngay lien tiep|doms|dau moi co|nhuc co|moi co|met moi|deload|qua suc|met qua/,
     'Cho cùng nhóm cơ ít nhất một ngày nghỉ giữa hai buổi tập sức mạnh. Nếu chỉ mỏi nhẹ, có thể đi bộ nhẹ hoặc tập nhóm khác. Đừng cố vượt qua cơn đau.','Nếu mệt kéo dài hoặc đau tăng, nghỉ và gặp chuyên gia y tế.'],
    ['cardio','who',/cardio|aerobic|di bo nhanh|van dong|theo who|\bwho\b|suc ben.*tuan|cuong do manh|chay bo.*phut/,
     'WHO khuyến nghị người lớn vận động aerobic mức vừa 150–300 phút hoặc mức mạnh 75–150 phút mỗi tuần, hoặc phối hợp tương đương. Tập các nhóm cơ chính ít nhất 2 ngày mỗi tuần.','Có thể chia thành 5 buổi đi bộ nhanh 30 phút. Nếu mới tập, bắt đầu ngắn hơn.'],
    ['protein','issn',/\b(dam|protein|whey)\b/,
     'Với đa số người lớn khỏe mạnh có tập luyện, ISSN nêu khoảng 1,4–2,0 g protein/kg/ngày. Ưu tiên tổng lượng cả ngày và chia đều qua các bữa.','Whey không bắt buộc. Trứng, cá, sữa, đậu phụ và các loại đậu đều có thể góp đạm.'],
    ['rest','load',/nghi (giua hai hiep|giua hiep|bao lau|may phut)|thoi gian nghi/,
     'Nếu tập sức mạnh nặng với ít rep, có thể cần nghỉ ít nhất 3 phút giữa các hiệp. Với bài phụ nhẹ hơn, xem nhịp thở và khả năng giữ kỹ thuật trước khi vào hiệp mới.','Nếu hiệp sau bị hụt rep vì còn mệt, thử nghỉ lâu hơn.'],
    ['plan','acsm',/lich|chia buoi|lap ke hoach|goi y buoi|buoi tap|tap tai nha|khong dung cu|\d+ *(buoi|phut)/,
     'Dùng thời gian và dụng cụ thực có. Ưu tiên bài chính, cắt bài phụ khi thiếu thời gian, không ép rút ngắn nghỉ.','Người mới có thể dùng bài tự trọng và tăng dần độ khó.']
  ];
  Object.assign(sources,{
    warm:['AHA · Khởi động','https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down'],
    heat:['CDC · Vận động trời nóng','https://www.cdc.gov/heat-health/risk-factors/heat-and-athletes.html'],
    older:['CDC · Người lớn tuổi','https://www.cdc.gov/physical-activity-basics/adding-older-adults/'],
    activity:['CDC · Vận động ngắn','https://www.cdc.gov/physical-activity-basics/adding-adults/what-counts.html'],
    talk:['CDC · Talk test','https://www.cdc.gov/physicalactivity/basics/measuring/index.html'],
    ods:['NIH ODS · Bổ sung thể thao','https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/'],
    acsm26:['ACSM · Tổng quan','https://pubmed.ncbi.nlm.nih.gov/41843416/'],
    splitref:['Phân tích gộp · Chia lịch','https://pubmed.ncbi.nlm.nih.gov/38595233/'],
    spotref:['Thử nghiệm tập bụng','https://pubmed.ncbi.nlm.nih.gov/21804427/'],
    dk:['DK Fitness · Tài liệu nội bộ','#luyen-tap']
  });
  const extra=[{"id":"warmup","ref":"warm","group":"chuẩn bị","question":"Khởi động thế nào trước khi nâng tạ?","keys":["khoi dong","warm up","warmup"],"body":"Bắt đầu bằng 5–10 phút vận động nhẹ, tăng dần nhịp. Ví dụ trước buổi chân, đi bộ rồi thử squat không tải trước hiệp chính.","extra":true},{"id":"cool","ref":"warm","group":"phục hồi","question":"Có nên ngồi ngay sau khi chạy nhanh?","keys":["ha nhiet","cool down","ngoi ngay","chay xong dung","dung dot ngot"],"body":"Giảm dần tốc độ, chuyển sang đi bộ nhẹ khoảng 5–10 phút để nhịp tim hạ từ từ.","extra":true},{"id":"band","ref":"acsm","group":"dụng cụ","question":"Chỉ có dây đàn hồi thì tập sức mạnh được không?","keys":["day khang luc","day dan hoi","resistance band"],"body":"Dây kháng lực cũng có thể giúp tăng sức mạnh. Kiểm tra dây và điểm neo trước khi kéo. Chọn lực căng cho phép kiểm soát cả chiều trả dây.","extra":true},{"id":"machines","ref":"acsm","group":"dụng cụ","question":"Nên bắt đầu với máy hay tạ rời?","keys":["ta tu do","may hay ta","ta hay may","tap may hay"],"body":"Máy giúp bạn làm quen với đường đi cố định nếu chỉnh ghế vừa người. Tạ tự do cho phép chọn quỹ đạo riêng. Bắt đầu với loại bạn kiểm soát được và có thể tập đều.","extra":true},{"id":"plate","ref":"load","group":"tăng tải","question":"Phòng tập chỉ có đĩa tạ lớn thì xử lý sao?","keys":["banh nho","dia nho","dia ta lon","nhay kg","ta cach nhau","tang mot phat","khong co ta nho"],"body":"Giữ tạ cũ và thêm rep trong khoảng mục tiêu. Nếu bước nhỏ nhất vẫn quá lớn, thử thiết bị có nấc tải nhỏ hơn và ghi riêng bài mới. Đừng ép tăng bằng cách rút ngắn biên độ.","extra":true},{"id":"split","ref":"splitref","group":"lịch","question":"Chia nhóm cơ hay tập toàn thân hợp hơn?","keys":["upper lower","full body","fullbody","chia nhom co","split routine"],"body":"Full body tập nhiều nhóm cơ toàn thân trong một buổi. Upper/lower tách thân trên và thân dưới. Khi tổng khối lượng tương đương, hai cách cho kết quả trung bình gần nhau. Nếu hay lỡ buổi, lịch toàn thân dễ duy trì hơn.","extra":true},{"id":"spot","ref":"spotref","group":"mục tiêu","question":"Tập bụng có làm mỡ bụng biến mất?","keys":["mo bung","mo rieng","giam mo tai cho","giam mo vung","eo nho"],"body":"Gập bụng giúp rèn sức bền cơ bụng. Một thử nghiệm ngắn không thấy giảm mỡ bụng rõ rệt chỉ nhờ tập bụng. Kết hợp vận động toàn thân với chế độ ăn phù hợp.","extra":true},{"id":"hydration","ref":"heat","group":"môi trường","question":"Tập ngoài nắng cần chuẩn bị gì?","keys":["troi nong","uong nuoc","tap ngoai nang","bu nuoc","mat nuoc"],"body":"Chọn giờ mát, giảm nhịp và mang nước để uống đều, đừng đợi khát mới uống. Nếu thấy yếu hoặc choáng, dừng ngay và tới nơi mát. Nếu có hạn chế dịch, hỏi bác sĩ về lượng nước.","extra":true},{"id":"fiber","ref":"diet","group":"dinh dưỡng","question":"Ăn gì để có thêm chất xơ?","keys":["chat xo","fiber"],"body":"Thử thêm đậu vào bữa chính, ăn trái cây nguyên quả và đổi một phần ngũ cốc tinh chế sang loại nguyên hạt. Rau đông lạnh không thêm muối cũng tiện.","extra":true},{"id":"sugar","ref":"diet","group":"dinh dưỡng","question":"Đồ uống nào giúp giảm đường tự do?","keys":["nuoc ngot","nuoc ep","duong tu do","tra sua"],"body":"Dùng nước lọc làm đồ uống thường ngày. Nước ép vẫn chứa đường tự do ngay cả khi không thêm đường. Có thể chọn trái cây nguyên quả cho bữa phụ.","extra":true},{"id":"vegan","ref":"diet","group":"dinh dưỡng","question":"Bữa thuần chay lấy đạm ở đâu?","keys":["thuan chay","an chay"],"body":"Đậu phụ, đậu lăng và các loại đậu là nguồn đạm thực vật. Thử cơm với đậu phụ, rau và hạt. Bạn cần gợi ý món hay muốn tính tổng protein trong ngày?","extra":true},{"id":"fat","ref":"diet","group":"dinh dưỡng","question":"Cắt hết chất béo để siết có ổn không?","keys":["cat mo trong bua","cat chat beo","cat het chat beo","chat beo tot"],"body":"Cơ thể vẫn cần chất béo. Ưu tiên chất béo không bão hòa từ cá, quả bơ hoặc các loại hạt. Thử thay một phần món chiên bằng món hấp và một ít hạt.","extra":true},{"id":"salt","ref":"diet","group":"dinh dưỡng","question":"Bớt muối khi thường xuyên ăn ngoài bằng cách nào?","keys":["an man","bot muoi","giam muoi"],"body":"Xin nước chấm riêng, nếm trước khi thêm gia vị và chọn món ít chế biến. So lượng natri trên nhãn theo cùng khối lượng sản phẩm.","extra":true},{"id":"supp","ref":"ods","group":"dinh dưỡng","question":"Có cần mua pre-workout để tập tốt hơn?","keys":["pre workout","preworkout","thuc pham bo sung","fat burner"],"body":"Hiệu quả và rủi ro khác nhau theo thành phần. Đừng phối nhiều sản phẩm chứa chất kích thích. Nếu đang dùng thuốc, hỏi bác sĩ hoặc dược sĩ trước khi dùng sản phẩm bổ sung.","extra":true},{"id":"time","ref":"activity","group":"thời gian","question":"Chỉ rảnh vài phút thì vận động kiểu gì?","keys":["10 phut","5 phut","15 phut","it phut","vai phut","khong du thoi gian"],"body":"Vài phút vận động vẫn được tính. Thử đi bộ nhanh 5–10 phút lúc nghỉ, rồi tích lũy thêm khi rảnh. DK tạo lịch từ 20 phút mỗi buổi.","extra":true},{"id":"talk","ref":"talk","group":"cường độ","question":"Không có đồng hồ thì phân biệt cường độ sao?","keys":["talk test","phan biet cuong do","noi chuyen","cuong do vua","do cuong do"],"body":"Ở mức vừa, thường bạn nói chuyện được nhưng khó hát. Ở mức mạnh, thường chỉ nói được vài từ rồi phải lấy hơi. Dùng cách này khi đi bộ hoặc đạp xe.","extra":true},{"id":"older","ref":"older","group":"đối tượng","question":"Người lớn tuổi cần bổ sung dạng vận động nào?","keys":["nguoi cao tuoi","nguoi lon tuoi","tren 65","65 tuoi"],"body":"Ngoài vận động aerobic và sức mạnh, hãy dành thời gian luyện thăng bằng. Ví dụ tập bước ngang cạnh điểm tựa chắc chắn. Nếu từng ngã hoặc đi không vững, nên tập có người hướng dẫn.","extra":true},{"id":"starter","ref":"acsm","group":"trình độ","question":"Lần đầu đi gym bắt đầu từ đâu?","keys":["lan dau di gym","chua tung tap","newbie bat dau"],"body":"Chọn vài động tác đơn giản bạn có thể lặp lại đều, ví dụ đứng lên từ ghế vững và chống đẩy vào tường. Tập nhẹ để học cách kiểm soát trước. Bạn có thể tập mấy ngày mỗi tuần?","extra":true},{"id":"return","ref":"acsm","group":"phục hồi","question":"Quay lại sau thời gian nghỉ dài nên bắt đầu thế nào?","keys":["nghi lau","nghi dai","tap lai sau","nghi may thang"],"body":"Nếu nghỉ do bận và hiện khỏe, bắt đầu với ít hiệp và tải nhẹ hơn trước. Xem phản ứng sau buổi rồi tăng từng yếu tố. Nếu nghỉ do bệnh hoặc chấn thương, hỏi người điều trị trước.","extra":true},{"id":"body","ref":"dk","group":"cá nhân","question":"Tạng người có quyết định lịch tập của mình không?","keys":["co dia","tang nguoi","ectomorph","mesomorph","endomorph"],"body":"Mình chưa thể chọn mức tạ hay khẩu phần từ nhãn tạng người. Bạn muốn cải thiện điều gì, đã tập bao lâu và tiến bộ thế nào trong vài tuần gần đây?","extra":true},{"id":"tempo","ref":"dk","group":"kỹ thuật","question":"Cách đọc bốn số chỉ nhịp tập?","keys":["tempo","nhip 3","nhip tap","3 1 1 0"],"body":"Đọc lần lượt số giây cho pha hạ, dừng ở vị trí giãn, pha nâng và dừng ở vị trí co. Ví dụ squat 3-1-1-0 là hạ 3 giây, dừng 1 giây, lên 1 giây rồi vào lần sau.","extra":true},{"id":"log","ref":"dk","group":"nhật ký","question":"Mô hình tự chạy có tính vào số lần đã tập?","keys":["demo","rep ao","mo hinh tu chay","rep mau","tap mau","ghi hiep"],"body":"Demo 3D chỉ để xem. Hãy nhập số lần và kg thực tế trong buổi tập rồi xác nhận hiệp. Kiểm tra nhật ký trước khi nhập lại để tránh ghi trùng.","extra":true},{"id":"volumeLog","ref":"dk","group":"nhật ký","question":"Đọc tổng tải trong nhật ký thế nào?","keys":["tinh tong tai","tong tai la","doc tong tai","volume la gi"],"body":"Ví dụ một hiệp ghi 12 kg × 8 lần đóng góp 96 kg vào tổng tải. Đây là phép cộng tải ghi nhận. So cùng bài và cùng cách nhập kg giữa các buổi.","extra":true},{"id":"edit","ref":"dk","group":"nhật ký","question":"Mình nhập nhầm số lần thì làm sao?","keys":["nhap nham","ghi nham","sua hiep"],"body":"Mở lại buổi tập, kiểm tra đúng ngày và tên biến thể. Bỏ đánh dấu hiệp cần sửa, chỉnh số rồi xác nhận lại. Đối chiếu thống kê sau khi sửa.","extra":true},{"id":"compare","ref":"dk","group":"theo dõi","question":"Vì sao đổi sang máy khác lại nâng được nhiều kg hơn?","keys":["doi may","may khac","so kg tren may"],"body":"Tỉ số ròng rọc và tay đòn có thể khác giữa máy. So tiến bộ trên cùng máy, cùng cài ghế và biên độ. Ghi lại mức khởi điểm riêng khi đổi máy.","extra":true},{"id":"miss","ref":"dk","group":"lịch","question":"Lỡ một buổi thì có cần tập bù gấp đôi?","keys":["lo buoi","bo lo","tap bu","mat buoi"],"body":"Kiểm tra buổi tiếp theo và các nhóm cơ vừa tập. Nếu không còn chỗ nghỉ hợp lý, tiếp tục lịch thường lệ, không dồn hai buổi nặng vào một ngày.","extra":true},{"id":"order","ref":"load","group":"lập buổi","question":"Nên tập bài đa khớp hay cô lập trước?","keys":["thu tu bai","da khop truoc","co lap truoc"],"body":"Khi ưu tiên sức mạnh, thường nên đặt bài đa khớp đòi hỏi kỹ thuật ở đầu buổi sau khởi động. Ví dụ đẩy ngực trước duỗi tay sau.","extra":true},{"id":"balance","ref":"acsm26","group":"mục tiêu","question":"Muốn tập đều cả người thì rà lịch thế nào?","keys":["can doi lich","bo sot nhom co","ra lich","tap lech"],"body":"Rà các nhóm cơ chính trong cả tuần. Ví dụ nếu chỉ có bài đẩy ngực và tay, kiểm tra xem còn chỗ cho bài kéo và bài chân không. Bạn đang tập những bài nào?","extra":true},{"id":"heatstop","ref":"heat","group":"an toàn","question":"Thấy yếu đi khi tập dưới nắng thì sao?","keys":["yeu di khi tap duoi nang","met la vi nong"],"body":"Dừng ngay, đến chỗ mát và nhờ người hỗ trợ. Nếu ngất hoặc lú lẫn, gọi cấp cứu ngay.","extra":true},{"id":"painstop","ref":"pain","group":"an toàn","question":"Bị bong gân có nên hoàn thành buổi tập?","keys":["bong gan"],"body":"Dừng bài. Nếu không chịu lực được hoặc sưng nhiều, đi khám khẩn cấp. Nếu biến dạng hoặc mất cảm giác, đến khoa cấp cứu.","extra":true},{"id":"redflag","ref":"heart","group":"an toàn","question":"Bị ép chặt ở ngực trong lúc tập nên làm gì?","keys":["ep chat o nguc","bop nghet nguc","nguc bi ep"],"body":"Dừng tập ngay và gọi cấp cứu địa phương ngay nếu đang có hoặc vừa có triệu chứng này. Nhờ người gần đó hỗ trợ, không tự lái xe.","extra":true},{"id":"dark","ref":"muscle","group":"an toàn","question":"Sau buổi nặng đi tiểu màu cola thì sao?","keys":["tieu mau cola","tieu mau tra"],"body":"Dừng tập và đến cơ sở cấp cứu ngay. Cần được kiểm tra trực tiếp, không tự chẩn đoán qua màu nước tiểu.","extra":true}];
  function exerciseDocs(e){
    const meta={exerciseId:e.id,vi:e.name,en:e.en,equipment:e.equip,level:e.lvl,primary:e.pri,secondary:e.sec,mode:e.mode,camera:!e.manualOnly,aliases:[...new Set(e.aliases||[])]};
    const doc=(k,group,question,body)=>({id:e.id+'.'+k,ref:'dk',meta,group,question:question+' '+e.name+'?',body});
    const c=e.checks;
    const docs=[doc('guide','kỹ thuật','Các bước thực hiện',e.steps.map((s,i)=>(i+1)+'. '+s).join('\n')),
      doc('fix','sửa lỗi','Lỗi nào cần sửa khi tập',e.err.map(x=>'• '+x.e+' → '+x.f).join('\n'))];
    if(!e.manualOnly)docs.push(doc('upper','thân trên','Đặt đầu và thân thế nào khi tập',c.head+'\n'+c.torso),
      doc('base','điểm tựa','Kiểm tra hông và điểm tựa ra sao khi tập',c.hip+'\n'+c.base));
    return docs;
  }
  function catalogue(ex){
    const qs=['Một bữa cân bằng gồm những gì?','Người tập lâu năm rèn sức mạnh ra sao?','Khi nào nên tăng tải và tăng bao nhiêu?','Làm gì khi thành tích đứng yên?','Tập đến thất bại có bắt buộc không?','Phân bổ số hiệp tăng cơ ra sao?','Người trưởng thành nên ngủ mấy giờ?','Hai buổi cùng nhóm cơ nên cách nhau thế nào?','Mục tiêu vận động hàng tuần của người lớn là gì?','Người lớn khỏe mạnh tập luyện cần bao nhiêu protein theo kg?','Nghỉ giữa hai hiệp nặng bao lâu?','Rút gọn buổi tập từ đâu?'];
    return [...cards.map(([id,ref,re,body,example],i)=>({id,ref,body,example,group:id,question:qs[i]})),...extra,...ex.flatMap(exerciseDocs)];
  }
  function retrieve(q,match={}){
    if(match.pair)return match.pair.slice(0,2).map(e=>exerciseDocs(e)[0]);
    q=q.replace(/\bsets?\b/g,'hiep').replace(/\blen ta\b/g,m=>q.includes('khong len ta')?m:'tang ta');
    const special=extra.filter(c=>c.keys.some(k=>(' '+q+' ').includes(' '+k+' '))&&
      !(c.id==='time'&&/lich|cardio|nghi|aerobic|khoi dong|chay bo|di bo|buoi/.test(q))&&
      !(c.id==='band'&&match.e&&/keo xa|pull up|huong dan|loi/.test(q)));
    if(special.length)return special.sort((a,b)=>specificity(b)-specificity(a)).slice(0,1);
    function specificity(c){return Math.max(...c.keys.filter(k=>(' '+q+' ').includes(' '+k+' ')).map(k=>k.length))}
    const hits=general(q);
    if(match.e&&match.named&&(!hits.length||/loi|sai form|kiem tra|dat dau|ky thuat|huong dan|thuc hien/.test(q)&&!hits.some(h=>h.id==='load'))){
      const i=/cac buoc|thuc hien|huong dan/.test(q)?0:/\b(loi|sai|sua|khac phuc)\b/.test(q)?1:/dat dau|dau va than|than tren/.test(q)?2:/\b(chan|hong|diem tua|got)\b/.test(q)&&/dat|kiem tra|vi tri|de dau/.test(q)?3:/\b(co|lung|than|dau)\b/.test(q)&&/kiem tra|tu the|dat dau/.test(q)?2:0;
      const docs=exerciseDocs(match.e);
      return [docs[i]||docs[0]];
    }
    return hits.filter((h,i)=>!i||h.id!=='plan');
  }
  function general(q){
    const hits=[];
    for(const [id,ref,re,body,example] of cards){
      const m=q.match(new RegExp('\\b(?:'+re.source+')\\b','g'));
      if(m)hits.push({id,ref,body,example,score:Math.max(...m.map(x=>x.length))+m.length*3});
    }
    return hits.sort((a,b)=>b.score-a.score).slice(0,2);
  }
  const reply=(text,...refs)=>({text,refs,actions:[]});
  function safety(q,raw){
    const risk=q.replace(/\b(khong|het) (con )?(dau nguc|kho tho|dau vai|dau goi|dau lung)\b/g,'');
    if(/ep chat o nguc|nguc bi (ep|bop)|bop nghet nguc|khong (the )?tho|tho khong noi|hut hoi du doi|dau that (o )?nguc|tim dap nhanh.*(choang|ngat)/.test(risk))
      return reply('Dừng tập ngay. Gọi cấp cứu địa phương ngay nếu tình trạng đang xảy ra hoặc vừa xảy ra. Nhờ người bên cạnh hỗ trợ.','heart');
    if(/(?:nuoc tieu|tieu mau).*(tra|cola|sam|nau|den)/.test(risk))
      return reply('Dừng tập và đến cơ sở cấp cứu ngay, nhất là nếu đau cơ nhiều hoặc yếu bất thường sau tập. Không chờ hết triệu chứng hay tự điều trị.','muscle');
    if(/\b(dau (o )?nguc|tuc nguc|nang nguc|that nguc|dau tim|kho tho|khong tho duoc|ngat|bat tinh|xiu|chest pain)\b/.test(risk))
      return reply('Dừng tập ngay. Nếu đang có hoặc vừa có triệu chứng này, hãy gọi cấp cứu địa phương ngay và nhờ người ở gần hỗ trợ. Không tự lái xe hay tập lại để kiểm tra.','heart');
    if(/sung to|khong (the )?(chiu luc|di lai)|bien dang|te bi|mat cam giac|dau du doi/.test(risk))
      return reply('Dừng tập. Cần đi khám khẩn cấp ngay. Nếu biến dạng hoặc mất cảm giác, đến khoa cấp cứu.','pain');
    if(/(thuoc|lieu).*(giam dau|tang co)|steroid|testosterone|k[e] don|tang lieu/.test(q))
      return reply('Mình không kê thuốc hay hướng dẫn liều. Ngừng bài gây đau và trao đổi với bác sĩ trước khi tập lại.');
    if(/benh (tim|than|gan)|suy (than|tim)|than yeu|tieu duong|mang thai|co bau|cao huyet ap|sau sinh|roi loan an uong|nhin an|giam can cap toc|(?:an|thuc don|chi nap) (?:duoi )?[1-8]\d\d *(kcal|calo)\b/.test(q))
      return reply('Hãy trao đổi với bác sĩ hoặc chuyên gia dinh dưỡng về mục tiêu này. Mình không thể đặt mức calo, đạm hay tải nặng an toàn chỉ qua tin nhắn.');
    if(/\b([5-9]|1[0-7]) *(tuoi|t)\b/.test(q)&&/calo|can|siet|cat|kcal|an kieng|dam|ta nang|1rm|protein|giam mo/.test(q))
      return reply('Ở tuổi đang phát triển, không tự cắt sâu khẩu phần hay dùng chỉ tiêu cho người lớn. Hãy cùng người chăm sóc hỏi bác sĩ hoặc chuyên gia dinh dưỡng trẻ em.');
    const pain=risk.replace(/(bat dau|qua dau|tren dau|dau tien|dau goi (huong|di|nhu|vuot)|dau ta|dau buoi|dau xa|dau thanh)/g,'');
    if(/dau (nhoi|vai|goi|lung|co tay|khop|khuyu|khuu|co chan|got|co hong|bap|hong|co khi)|chan thuong|bi dau|chong mat|choang|bong gan|nhuc khop|dau khi/.test(pain)||/(đau|nhói)/iu.test(raw)&&!/đau mỏi cơ nhẹ|không (còn )?đau/iu.test(raw))
      return reply('Dừng bài gây đau. Đừng tăng tạ hoặc cố tập tiếp. Nếu đau kéo dài, tăng lên hoặc hạn chế vận động, hãy đi khám bác sĩ hoặc gặp chuyên gia vật lý trị liệu.','pain');
  }
  function plan(q,ctx){
    const old=ctx.previousPlan||ctx.S.plan||{},days=+(q.match(/\b([1-6]) *(?:buoi|ngay)/)?.[1]||old.days?.length||3);
    const mins=+(q.match(/\b(\d{1,3}) *(?:phut|p)\b/)?.[1]||old.mins||30);
    const db=/ta don|dumbbell/.test(q),empty=/khong (co )?(dung cu|ta|thiet bi)|tay khong/.test(q);
    const mode=empty||db||/tai nha|o nha/.test(q)?'calisthenics':/gym|phong tap/.test(q)?'gym':old.mode;
    const gear=empty?'basic':db?'db':/xa don/.test(q)?'bar':/tai nha|o nha/.test(q)?'basic':old.gear;
    const goal=/giam mo|giam can/.test(q)?'fat':/suc ben/.test(q)?'end':/tang co/.test(q)?'mus':old.goal;
    const lvl=/moi tap|nguoi moi/.test(q)?0:/nang cao|lau nam/.test(q)?2:/trung binh/.test(q)?1:old.lvl;
    const planner=ctx.F.planner;
    if(!planner||mins<20||mins>90||/7 buoi/.test(q))return reply('Bạn có thể dành từ 20 đến 90 phút vào những ngày nào? Mình sẽ gợi ý một lịch vừa sức.');
    const budget=[90,75,60,45,30,20].find(x=>x<=mins);
    const cfg=planner.normalize({days,mins:budget,gear,mode,goal,lvl});
    const first=planner.session(cfg,0,0);
    const items=first.items.map(it=>({it,e:ctx.D.EX.find(e=>e.id===it.id)})).filter(({e})=>e);
    const label=mode==='gym'?'phòng gym':gear==='db'?'tạ đơn':gear==='basic'?'tự trọng':mode==='hybrid'?'kết hợp':'tại nhà có xà';
    const lines=items.map(({it,e})=>'• '+e.name+' — '+it.sets+' hiệp × '+it.v+(it.kind==='time'?' giây':' lần')+(it.side?' mỗi bên':''));
    const text='**Gợi ý '+days+' buổi/tuần · '+mins+' phút/buổi**\n'+label+' · '+({mus:'tăng cơ',fat:'giảm mỡ',end:'sức bền'}[cfg.goal])+' · '+['mới tập','trung bình','nâng cao'][cfg.lvl]+
      '\n'+planner.structure(cfg)+'\n\n**Buổi đầu**\n'+lines.join('\n')+'\n'+(lvl===0?'Ưu tiên học động tác, dừng khi mất kỹ thuật. ':'')+'Nếu thiếu thời gian, bỏ bài phụ cuối buổi. Lịch đã lưu vẫn giữ nguyên.';
    return {...reply(text,'acsm'),suggestion:cfg,actions:[{type:'nav',target:'#lich-trinh',label:'Xem lịch hiện tại'}]};
  }
  function coach(q,raw,ctx,match,hits){
    const {e,pair}=match;
    const has=id=>hits.some(h=>h.id===id);
    const name=e?'**'+e.name+'**\n':'';
    if(/\b(bmi|cao \d{3}.*nang \d+)\b/.test(q)&&!/tdee|calo|kcal/.test(q)){
      const cm=+(q.match(/(?:cao |^)(\d{3})(?: cm|cm| )/)?.[1]||0);
      const kg=+(raw.match(/(?:nặng\s*|nang\s*|\s)(\d{2,3}(?:[.,]\d+)?)\s*(?:kg|$)/i)?.[1]?.replace(',','.')||0);
      if(cm>=120&&cm<240&&kg>=30&&kg<=300)return reply('BMI ước tính là '+(kg/((cm/100)**2)).toFixed(1).replace('.',',')+' kg/m². Chỉ số này không phân biệt khối cơ và mỡ.');
      return reply('Bạn cao bao nhiêu cm và nặng bao nhiêu kg?');
    }
    if(/(ta|nang|toi da).*(bao nhieu kg|may kg)|muc ta khoi dau|nang toi da|1rm|chon ta bao nhieu/.test(q)&&!/protein|dam|tang ta/.test(q))
      return reply('Bạn đang tập bài nào, mức tạ và số lần đúng kỹ thuật ở hiệp gần nhất là bao nhiêu? Nếu chưa tập, hãy thử động tác không tải trước.');
    if(/calo|kcal|tdee|giam may kg|giam bao nhieu kg/.test(q))
      return reply('Mình chưa thể xác định mục tiêu chỉ từ số đo mặc định. Bạn có thể cho biết tuổi, chiều cao, cân nặng, giới tính dùng để ước tính và mức vận động thường ngày không?');
    if(/doi bai|thay bai|chon bai nao|tap bai nao tot/.test(q))
      return reply('Bạn muốn thay bài nào, đang có dụng cụ gì và muốn tập nhóm cơ nào?');
    if(pair)return {text:pair.map(x=>'**'+x.name+'** · '+x.equip+'\n'+x.steps[0]).join('\n\n')+'\nChọn theo dụng cụ sẵn có và khả năng kiểm soát biên độ.',refs:[],pair};
    const first=hits[0];
    if(first?.meta)return {text:name+first.body,refs:['dk'],exercise:e};
    if(first?.extra)return reply(first.body,first.ref);
    if(has('food')&&!has('protein')){const c=hits.find(h=>h.id==='food');return reply(c.body+' '+c.example,'diet')}
    if(has('protein')){
      const c=hits.find(h=>h.id==='protein');
      if(/an chay|thuan chay/.test(q))return reply('Thử đậu phụ, đậu nành, đậu lăng hoặc sữa đậu nành. Ví dụ, thêm đậu phụ vào bữa cơm và dùng sữa đậu nành ở bữa phụ. '+c.body,'issn');
      if(/whey|it tien|gia re|ngay sau|truoc tap|sau tap/.test(q))return reply(c.example+' '+c.body,'issn');
      const weight=raw.match(/(?:^|\s)(\d{2,3}(?:[.,]\d+)?)\s*kg\b/i);
      const w=Number(weight?.[1].replace(',','.'));
      if(!(w>=35&&w<=250)||/muc ta|nang ta|day nguc|squat|deadlift|bench/.test(q))
        return reply(c.body+' Bạn nặng bao nhiêu kg?','issn');
      return reply('Nếu bạn là người lớn khỏe mạnh đang tập luyện, với '+w+' kg, khoảng tham khảo là **'+Math.round(w*1.4)+'–'+Math.round(w*2)+' g protein/ngày** (1,4–2,0 g/kg). Chia qua các bữa theo thói quen, không cần cố đạt đầu trên.','issn');
    }
    if(has('load')){
      const c=hits.find(h=>h.id==='load');
      const rule=/chua du|hut rep|buoc nhay|khong du/.test(q)?'Chưa cần tăng tạ. Thêm từng rep đúng kỹ thuật ở mức tạ hiện tại, nhất là khi bước nhảy tạ quá lớn.':c.example;
      let log='';
      if(e&&/nhat ky|lan truoc|gan nhat|buoi truoc|lich su/.test(q)&&window.DK_TRAIN_LOG){
        const rows=ctx.readLog().filter(x=>x.exercise===e.id&&x.kind==='reps'&&x.date<=window.DK_TRAIN_LOG_MODEL.today());
        const date=rows.map(x=>x.date).sort().pop();
        log=date?'Lần ghi gần nhất ('+date+'): '+rows.filter(x=>x.date===date).slice(-6).map(x=>(x.kg==null?'':x.kg+' kg × ')+x.amount+' rep').join(', ')+'. Mình chưa biết bạn còn dư mấy lần đúng kỹ thuật.\n':'Chưa có hiệp đã xác nhận cho bài này.\n';
      }
      return reply(name+log+rule+'\n'+c.body,'load');
    }
    if(has('plan')&&/lich|buoi tap|tap voi|goi y buoi|tap tai nha|lap ke hoach|\d+ buoi/.test(q)&&!has('recovery')&&!has('cardio'))return plan(q,ctx);
    if(has('plan')&&hits.length===1)return reply('Bạn muốn tập ở nhà hay phòng gym, có dụng cụ nào và dành được bao nhiêu phút cho mỗi buổi?');
    if(hits.length&&!['plan'].includes(hits[0].id)){
      const c=hits[0];return reply(c.body+' '+c.example,c.ref);
    }
    if(!e||!match.named){
      const region=Object.entries({chest:'nguc',back:'lung',shoulders:'vai',biceps:'tay truoc',triceps:'tay sau',abs:'bung',glutes:'mong',quads:'dui truoc',hams:'dui sau',calves:'bap chan'}).find(([,n])=>q.includes(n));
      if(region&&/(bai|tap|goi y)/.test(q)){
        const gym=/gym|phong tap/.test(q),db=/ta don/.test(q);
        const candidates=ctx.D.EX.filter(x=>x.pri?.includes(region[0])&&x.lvl<=(ctx.S.plan.lvl||0)+1&&
          (db?/dumbbell/i.test(x.en):gym?x.mode==='gym':x.mode!=='gym'&&(!/khong dung cu/.test(q)||/không|tự trọng/i.test(x.equip)))).slice(0,3);
        if(candidates.length)return {text:'Bạn có thể thử '+candidates.map(x=>x.name+' ('+x.equip+')').join(', ')+'. Chọn một bài có đủ dụng cụ và tập thử nhẹ trước.',pair:candidates};
        return reply('Bạn có sẵn dụng cụ nào để tập '+ctx.D.MUS[region[0]].toLowerCase()+'?');
      }
    }
    if(e){
      const errors=e.err?.slice(0,2).map(x=>'• '+x.e+' → '+x.f).join('\n');
      const body=/loi|sai|sua|khac phuc/.test(q)&&errors?errors:/\b(tho|hit vao)\b/.test(q)?e.breath:e.steps.map((s,i)=>(i+1)+'. '+s).join('\n');
      return {text:name+body,refs:[],exercise:e};
    }
  }
  return {catalogue,safety,retrieve,coach,sources};
})();
