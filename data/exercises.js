/* FitNhà Pro — Kho dữ liệu 32 bài tập (18 Calisthenics + 14 Gym), 12 nhóm cơ & quy tắc chuẩn hóa form */
window.FITNHA_DATA = (() => {
const MUS = {
  chest: 'Ngực',
  back: 'Lưng xô',
  lowback: 'Lưng dưới',
  shoulders: 'Vai',
  biceps: 'Tay trước',
  triceps: 'Tay sau',
  abs: 'Cơ bụng',
  obliques: 'Bụng chéo',
  glutes: 'Mông',
  quads: 'Đùi trước',
  hams: 'Đùi sau',
  calves: 'Bắp chân'
};

const MUS_INFO = {
  chest: {
    side: 'front',
    role: 'Đẩy ngang, khép cánh tay và tạo độ dày thân trên.',
    goldenRule: 'Luôn ép nhẹ hai xương bả vai về sau (retract scapula), hạ khuỷu tay chếch 45° thay vì bè ngang 90° để bảo vệ khớp vai.',
    combo: ['pushup', 'bench_press', 'dips']
  },
  back: {
    side: 'back',
    role: 'Kéo dọc/ngang, giữ tư thế lưng thẳng và tạo khung chữ V.',
    goldenRule: 'Khởi phát động tác bằng cách kéo bả vai xuống và ép vào giữa lưng trước khi gập khuỷu tay; tránh nhún vai lên tai.',
    combo: ['pullup', 'barbell_row', 'lat_pulldown']
  },
  lowback: {
    side: 'back',
    role: 'Ổn định cột sống thắt lưng và truyền lực giữa thân trên – thân dưới.',
    goldenRule: 'Giữ cột sống trung tính (neutral spine), gồng bụng trước khi chịu tải; tuyệt đối không gù lưng dưới khi kéo tạ.',
    combo: ['deadlift', 'superman', 'birddog']
  },
  shoulders: {
    side: 'front',
    role: 'Nâng và xoay cánh tay theo mọi phương, tạo bờ vai rộng và khỏe.',
    goldenRule: 'Siết mông và bụng để lưng không bị ưỡn khi đẩy qua đầu; dang vai không nâng vượt quá ngang vai nếu thấy cấn khớp.',
    combo: ['pike_pushup', 'ohp', 'lateral_raise']
  },
  biceps: {
    side: 'front',
    role: 'Gập khuỷu tay và xoay ngửa cẳng tay.',
    goldenRule: 'Khóa cố định khuỷu tay sát hai bên sườn, không đánh lưng lấy đà; hạ tạ chậm 2–3 giây để tối ưu kích thích cơ.',
    combo: ['chinup', 'bicep_curl', 'hammer_curl']
  },
  triceps: {
    side: 'back',
    role: 'Duỗi khuỷu tay, chiếm khoảng 2/3 kích thước cánh tay.',
    goldenRule: 'Cố định cánh tay trên song song thân người, chỉ di chuyển cẳng tay quanh bản lề khuỷu tay.',
    combo: ['diamond_pushup', 'dip', 'tricep_pushdown']
  },
  abs: {
    side: 'front',
    role: 'Gập thân, chống võng lưng và bảo vệ cột sống trong mọi bài tập nặng.',
    goldenRule: 'Thở ra mạnh khi siết bụng, cuộn nhẹ xương chậu (posterior pelvic tilt) thay vì chỉ gập cổ hay gập hông.',
    combo: ['plank', 'hanging_leg_raise', 'crunch']
  },
  obliques: {
    side: 'front',
    role: 'Xoay thân, chống nghiêng hông và tạo đường nét eo săn chắc.',
    goldenRule: 'Kiểm soát chuyển động chậm rãi, giữ hông cố định không lắc lư theo quán tính.',
    combo: ['side_plank', 'climber', 'plank']
  },
  glutes: {
    side: 'back',
    role: 'Duỗi hông, tạo lực bùng nổ khi đứng lên, chạy nhảy và bảo vệ lưng dưới.',
    goldenRule: 'Đạp lực qua gót chân và cạnh ngoài bàn chân, siết chặt mông ở điểm khóa hông mà không ưỡn quá mức thắt lưng.',
    combo: ['hip_thrust', 'bridge', 'bulgarian_split']
  },
  quads: {
    side: 'front',
    role: 'Duỗi gối, chịu tải chính trong Squat, Lunge và leo cầu thang.',
    goldenRule: 'Đầu gối luôn đi thẳng theo hướng mũi chân (không sụp vào trong), gót chân bám chặt xuống sàn suốt chuyển động.',
    combo: ['squat', 'barbell_squat', 'leg_press']
  },
  hams: {
    side: 'back',
    role: 'Gập gối, duỗi hông và bảo vệ dây chằng đầu gối.',
    goldenRule: 'Ưu tiên bản lề hông (đẩy hông ra sau hết cỡ với gối chỉ hơi chùng nhẹ) để cảm nhận độ căng sâu dọc mặt sau đùi.',
    combo: ['rdl', 'deadlift', 'bridge']
  },
  calves: {
    side: 'back',
    role: 'Nhón gót, bật nhảy và ổn định cổ chân.',
    goldenRule: 'Đi hết biên độ từ căng sâu ở đáy đến nhón cao nhất và dừng 1 giây trên đỉnh; không nảy nhanh nhờ gân Achilles.',
    combo: ['calf', 'jack', 'knees']
  }
};

const EX = [
  /* ==================== CALISTHENICS (18 BÀI) ==================== */
  {
    id:'squat', mode:'calisthenics', name:'Squat cơ bản', en:'Bodyweight Squat', cat:'Thân dưới', lvl:1,
    equip:'Không cần dụng cụ', tempo:'3-1-1-0', aiPat:'squat', prop:'none',
    pri:['quads','glutes'], sec:['hams','abs','lowback'], kind:'reps', base:[12,16,22], met:5, pat:'legs',
    checks:{head:'Mắt nhìn thẳng phía trước, cổ trung tính', torso:'Mở ngực, gồng nhẹ bụng, lưng giữ thẳng tự nhiên', hip:'Đẩy hông ra sau trước khi gập gối, xuống tới đùi song song sàn', base:'Hai chân rộng bằng vai, mũi chân chếch 15°, gót bám chặt sàn'},
    steps:['Đứng hai chân rộng bằng vai, mũi chân hơi xoay ra ngoài 15°.','Hít sâu, gồng nhẹ bụng và mở ngực.','Đẩy hông ra sau như sắp ngồi xuống ghế, gập gối theo hướng mũi chân.','Hạ tới khi đùi song song sàn (hoặc sâu nhất mà lưng dưới không cong).','Đạp đều cả bàn chân đứng lên, thở ra và siết mông nhẹ ở đỉnh.'],
    err:[
      {e:'Đầu gối sụp vào trong (Knee Valgus)', f:'Chủ động tách nhẹ hai gối ra ngoài theo đúng hướng mũi chân.'},
      {e:'Nhón gót khi xuống sâu', f:'Đặt lại trọng tâm vào giữa bàn chân; có thể kê miếng lót mỏng dưới gót nếu cổ chân cứng.'},
      {e:'Cong lưng dưới (Butt Wink quá mức)', f:'Dừng độ sâu ngay trước điểm xương chậu cuộn vào và tăng độ linh hoạt khớp hông.'}
    ],
    breath:'Hít vào giữ hơi khi hạ xuống, thở ra mạnh khi đứng lên.',
    dose:['3 × 12','3 × 16','4 × 22'], easy:'Box Squat (ngồi chạm nhẹ mép ghế rồi đứng lên).', hard:'Pause Squat (dừng 3 giây ở đáy) hoặc Jump Squat.'
  },
  {
    id:'pushup', mode:'calisthenics', name:'Hít đất chuẩn', en:'Standard Push-up', cat:'Thân trên · Đẩy', lvl:2,
    equip:'Không cần dụng cụ', tempo:'2-1-1-0', aiPat:'pushup', prop:'mat',
    pri:['chest','triceps','shoulders'], sec:['abs'], kind:'reps', base:[8,12,18], met:3.8, pat:'push',
    checks:{head:'Nhìn xuống sàn phía trước tay 30cm, không gục cổ', torso:'Siết chặt bụng và mông, vai – hông – gót thẳng hàng', hip:'Không để hông võng xuống hoặc chổng mông lên cao', base:'Bàn tay ngay dưới vai, khuỷu tay khép góc ~45° so với thân'},
    steps:['Chống hai tay rộng hơn vai một chút, ngón tay xòe bám sàn.','Duỗi thẳng chân, siết bụng và mông tạo thành một khối thẳng cứng.','Hít vào, gập khuỷu tay góc ~45° hạ cả ngực xuống gần chạm sàn.','Đẩy mạnh sàn thẳng tay lên về vị trí đầu, thở ra.'],
    err:[
      {e:'Khuỷu tay bè ngang 90° hình chữ T', f:'Xoay nhẹ hốc khuỷu tay về trước, hạ khuỷu chếch 45° để bảo vệ khớp vai.'},
      {e:'Võng thắt lưng, rơi hông', f:'Siết cơ bụng như sắp bị đấm và siết chặt hai bên mông suốt bài.'},
      {e:'Hạ đầu xuống trước thay vì hạ ngực', f:'Giữ cằm thu nhẹ, đưa phần giữa ngực hướng về khoảng giữa hai bàn tay.'}
    ],
    breath:'Hít vào khi hạ ngực xuống, thở ra khi đẩy lên.',
    dose:['3 × 8 (chống gối)','3 × 12–15','4 × 20'], easy:'Chống tay lên mép bàn/tường (Incline Push-up) hoặc chống gối.', hard:'Kê chân lên ghế (Decline Push-up) hoặc Archer Push-up.'
  },
  {
    id:'diamond_pushup', mode:'calisthenics', name:'Hít đất kim cương', en:'Diamond Push-up', cat:'Thân trên · Tay sau', lvl:3,
    equip:'Thảm tập', tempo:'2-1-1-0', aiPat:'pushup', prop:'mat',
    pri:['triceps','chest'], sec:['shoulders','abs'], kind:'reps', base:[5,10,15], met:4.2, pat:'push',
    checks:{head:'Cổ thẳng hàng cột sống', torso:'Khóa chặt thân người như tư thế Plank cao', hip:'Không xoay vặn hông khi mỏi tay', base:'Hai ngón cái và ngón trỏ chạm nhau tạo hình thoi ngay dưới xương ức'},
    steps:['Vào tư thế chống đẩy, khép hai bàn tay lại tạo hình kim cương ngay dưới giữa ngực.','Siết bụng, mông và đùi để giữ thân thẳng.','Gập khuỷu tay ép sát sườn, hạ ngực chạm gần mu bàn tay.','Siết cơ tay sau đẩy mạnh người trở về vị trí đầu.'],
    err:[
      {e:'Đặt tay quá cao ngang mặt gây đau cổ tay', f:'Lùi tay xuống đúng vị trí dưới giữa ngực.'},
      {e:'Khuỷu tay mở quá rộng ra hai bên', f:'Giữ khuỷu tay đi dọc gần thân để dồn lực tối đa vào tay sau.'}
    ],
    breath:'Hít vào khi hạ người, thở ra khi đẩy lên.',
    dose:['3 × 5 (chống gối)','3 × 10','4 × 15'], easy:'Chống gối hoặc mở tay rộng hơn 1 bàn tay.', hard:'Hít đất kim cương kê chân cao.'
  },
  {
    id:'pike_pushup', mode:'calisthenics', name:'Hít đất chữ V (Vai)', en:'Pike Push-up', cat:'Thân trên · Vai', lvl:2,
    equip:'Thảm tập', tempo:'2-1-1-0', aiPat:'pushup', prop:'mat',
    pri:['shoulders','triceps'], sec:['chest','abs'], kind:'reps', base:[6,10,14], met:4.0, pat:'push',
    checks:{head:'Đỉnh đầu hướng chếch về trước bàn tay tạo thành tam giác', torso:'Lưng thẳng, đẩy hông cao thành chữ V ngược', hip:'Chống mũi chân, giữ chân gần thẳng hoặc hơi chùng gối', base:'Hai tay rộng bằng vai, khuỷu tay gập về sau 45°'},
    steps:['Bắt đầu từ tư thế chống đẩy rồi bước chân gần tay hơn, đẩy hông cao thành hình chữ V ngược.','Gập khuỷu tay, đưa đỉnh đầu hướng xuống phía trước đường nối hai bàn tay.','Dừng nhẹ khi đầu gần chạm sàn, giữ khuỷu tay không bè ngang.','Đẩy mạnh qua lòng bàn tay trở lại tư thế chữ V, đẩy vai mở hết cỡ ở đỉnh.'],
    err:[
      {e:'Hạ đầu thẳng xuống giữa hai tay khiến lưng gù', f:'Hơi đổ trọng tâm về trước để đầu chạm phía trước đường nối hai tay tạo thành hình tam giác.'},
      {e:'Khuỷu tay bè ngang 90°', f:'Khép khuỷu tay hướng về phía bàn chân.'}
    ],
    breath:'Hít vào khi hạ đầu xuống, thở ra khi đẩy vai lên.',
    dose:['3 × 6','3 × 10','4 × 14'], easy:'Mở rộng khoảng cách chân-tay để giảm góc nghiêng.', hard:'Đặt chân lên ghế (Elevated Pike Push-up) tiến tới Handstand Push-up.'
  },
  {
    id:'pullup', mode:'calisthenics', name:'Kéo xà đơn', en:'Pull-up', cat:'Thân trên · Kéo', lvl:3,
    equip:'Xà đơn', tempo:'2-1-3-0', aiPat:'pull', prop:'pullupbar',
    pri:['back','biceps'], sec:['shoulders','abs'], kind:'reps', base:[3,7,12], met:5.5, pat:'back',
    checks:{head:'Cằm vượt nhẹ qua thanh xà, không rướn cổ quá mức', torso:'Mở ngực hướng lên xà, kéo bả vai xuống trước khi gập tay', hip:'Siết nhẹ bụng và mông (Hollow body), không đung đưa chân', base:'Tay nắm sấp rộng hơn vai khoảng 1,2 lần'},
    steps:['Treo người trên xà đơn, lòng bàn tay hướng ra ngoài, rộng hơn vai một chút.','Kéo hai bả vai xuống và ép nhẹ ra sau (khởi phát lưng xô).','Kéo khuỷu tay xuống hướng về hông cho đến khi cằm vượt thanh xà.','Hạ người chậm 2–3 giây có kiểm soát cho tới khi tay gần duỗi thẳng hoàn toàn.'],
    err:[
      {e:'Giật chân lấy đà (Kipping) khi tập tăng cơ', f:'Bắt chéo cổ chân hoặc duỗi thẳng chân hơi đưa ra trước, siết bụng giữ người yên.'},
      {e:'Không xuống hết biên độ (nửa rep)', f:'Hạ thẳng tay có kiểm soát sau mỗi lần để cơ xô được giãn tối đa.'},
      {e:'Nhún vai gồng cổ', f:'Hạ vai xa khỏi tai trước khi bắt đầu kéo.'}
    ],
    breath:'Thở ra khi kéo lên qua xà, hít vào khi hạ xuống chậm.',
    dose:['3 × 3–5 (hoặc Negative)','3 × 6–8','4 × 10–12'], easy:'Negative Pull-up (nhảy lên xà rồi hạ chậm 5 giây) hoặc dùng dây kháng lực.', hard:'Chest-to-bar Pull-up hoặc đeo thêm tạ.'
  },
  {
    id:'chinup', mode:'calisthenics', name:'Kéo xà tay ngửa', en:'Chin-up', cat:'Thân trên · Kéo & Tay trước', lvl:2,
    equip:'Xà đơn', tempo:'2-1-3-0', aiPat:'pull', prop:'pullupbar',
    pri:['biceps','back'], sec:['abs','shoulders'], kind:'reps', base:[4,8,12], met:5.2, pat:'back',
    checks:{head:'Giữ cổ tự nhiên, đưa ngực trên gần chạm xà', torso:'Mở ngực, siết cơ lõi chống đung đưa', hip:'Chân giữ ổn định, không đá văng', base:'Tay nắm ngửa (lòng bàn tay hướng về mặt), rộng bằng vai'},
    steps:['Nắm xà đơn với lòng bàn tay hướng về phía bạn, độ rộng bằng vai.','Hạ vai xuống xa tai, siết cơ tay trước và lưng xô kéo người lên.','Kéo tới khi cằm qua xà và ngực trên sát thanh xà.','Hạ chậm 3 giây về vị trí treo thẳng tay.'],
    err:[
      {e:'Cuộn vai về trước ở đỉnh bài', f:'Ưỡn nhẹ ngực lên phía xà và ép bả vai về sau.'},
      {e:'Thả rơi tự do khi hạ xuống', f:'Kiểm soát pha hạ 2–3 giây để tránh chấn thương khớp khuỷu.'}
    ],
    breath:'Thở ra khi kéo lên, hít vào khi hạ chậm.',
    dose:['3 × 4–6','3 × 8','4 × 12'], easy:'Chin-up với dây kháng lực hoặc giữ đỉnh (Flexed Arm Hang).', hard:'L-sit Chin-up (nâng chân vuông góc khi kéo).'
  },
  {
    id:'dips', mode:'calisthenics', name:'Chống đẩy xà kép', en:'Parallel Bar Dips', cat:'Thân trên · Đẩy', lvl:3,
    equip:'Xà kép / 2 ghế chắc', tempo:'2-1-1-0', aiPat:'pushup', prop:'dipbars',
    pri:['chest','triceps'], sec:['shoulders','abs'], kind:'reps', base:[5,10,15], met:4.8, pat:'push',
    checks:{head:'Cổ thẳng, hơi nghiêng người 15° về trước nếu muốn ăn ngực nhiều hơn', torso:'Ép vai xuống (depress scapula), tuyệt đối không rụt cổ', hip:'Gập nhẹ gối, gồng bụng giữ thân ổn định', base:'Cổ tay thẳng hàng cẳng tay, hạ tới khi vai ngang khuỷu (90°)'},
    steps:['Chống thẳng tay trên thanh xà kép, đẩy vai xuống xa tai.','Hơi đổ thân trên về trước 10–15°, gập khuỷu tay hướng ra sau.','Hạ người chậm tới khi bắp tay song song sàn (góc khuỷu ~90°).','Đẩy thẳng tay trở lại vị trí đầu, siết ngực và tay sau.'],
    err:[
      {e:'Rụt vai lên sát tai gây đau khớp vai trước', f:'Luôn chủ động đẩy vai xuống thấp suốt toàn bộ động tác.'},
      {e:'Hạ quá sâu khi khớp vai chưa đủ linh hoạt', f:'Dừng ngay khi bắp tay song song sàn (90°).'}
    ],
    breath:'Hít vào khi hạ người, thở ra khi đẩy lên.',
    dose:['3 × 5–6','3 × 10','4 × 15'], easy:'Dips hỗ trợ dây kháng lực hoặc Bench Dip trên ghế.', hard:'Weighted Dips (kẹp tạ ở chân) hoặc Ring Dips.'
  },
  {
    id:'lunge', mode:'calisthenics', name:'Chùng chân', en:'Split Squat / Lunge', cat:'Thân dưới', lvl:2,
    equip:'Không cần dụng cụ', tempo:'2-1-1-0', aiPat:'lunge', prop:'none',
    pri:['quads','glutes'], sec:['hams','calves','abs'], kind:'reps', side:true, base:[8,12,15], met:4, pat:'legs',
    checks:{head:'Mắt nhìn thẳng về trước giữ thăng bằng', torso:'Thân trên thẳng đứng (hoặc hơi nghiêng 10° nếu ưu tiên mông)', hip:'Hông cân bằng ngang nhau, không lệch sang một bên', base:'Hai bàn chân rộng bằng hông như đứng trên 2 đường ray song song'},
    steps:['Bước một chân lên trước 0,7–0,9 m, giữ độ rộng ngang bằng hông.','Gót chân sau nhấc lên, giữ thân trên thẳng và siết bụng.','Hạ thẳng trọng tâm xuống tới khi cả hai gối gập khoảng 90°, gối sau cách sàn vài cm.','Đạp lực đều qua gót chân trước đứng thẳng lên, đổi bên sau khi đủ lần.'],
    err:[
      {e:'Đứng hai chân trên một đường thẳng dễ mất thăng bằng', f:'Tách nhẹ hai bàn chân sang hai bên rộng bằng hông.'},
      {e:'Gối trước đổ vào trong', f:'Khóa hướng gối trước thẳng theo ngón chân thứ 2–3.'},
      {e:'Đập mạnh gối sau xuống sàn', f:'Kiểm soát tốc độ hạ và dừng cách sàn 2–3 cm.'}
    ],
    breath:'Hít vào khi hạ người, thở ra khi đạp đứng lên.',
    dose:['3 × 8 mỗi chân','3 × 12 mỗi chân','4 × 15 mỗi chân'], easy:'Vịn nhẹ tường/ghế để giữ thăng bằng.', hard:'Walking Lunge hoặc Jump Lunge đổi chân.'
  },
  {
    id:'bulgarian_split', mode:'calisthenics', name:'Squat một chân kê ghế', en:'Bulgarian Split Squat', cat:'Thân dưới', lvl:3,
    equip:'Ghế chắc chắn', tempo:'3-1-1-0', aiPat:'lunge', prop:'chair',
    pri:['quads','glutes'], sec:['hams','abs'], kind:'reps', side:true, base:[6,10,12], met:4.6, pat:'legs',
    checks:{head:'Nhìn thẳng, giữ cổ thẳng hàng lưng', torso:'Hơi đổ nhẹ thân trên 15° về trước để tối ưu lực mông – đùi', hip:'Không xoay vặn hông khi hạ xuống', base:'Mu bàn chân sau đặt thả lỏng trên mép ghế, chân trước bám chắc sàn'},
    steps:['Đứng quay lưng về phía ghế cách khoảng 2 bàn chân, gác mu bàn chân sau lên ghế.','Gồng bụng, dồn 85% trọng lượng lên chân trụ phía trước.','Hạ hông xuống sâu và hơi lùi nhẹ ra sau đến khi đùi trước song song sàn.','Đạp mạnh gót chân trước đứng lên, giữ thăng bằng.'],
    err:[
      {e:'Đứng quá gần ghế làm gót trước bị nhấc lên', f:'Bước chân trước lên thêm nửa bàn chân sao cho cẳng chân gần vuông góc sàn ở đáy.'},
      {e:'Dùng chân sau đẩy thay vì chân trước', f:'Thả lỏng chân sau, chỉ xem ghế là điểm tựa thăng bằng.'}
    ],
    breath:'Hít vào khi hạ xuống, thở ra khi đứng lên.',
    dose:['3 × 6 mỗi chân','3 × 10 mỗi chân','4 × 12 mỗi chân'], easy:'Split Squat hai chân chạm sàn.', hard:'Cầm thêm cặp tạ đơn hai tay.'
  },
  {
    id:'plank', mode:'calisthenics', name:'Plank cẳng tay', en:'Forearm Plank', cat:'Core', lvl:1,
    equip:'Thảm tập', tempo:'Giữ tĩnh', aiPat:'plank', prop:'mat',
    pri:['abs'], sec:['obliques','shoulders','glutes'], kind:'time', base:[30,45,65], met:3, pat:'core',
    checks:{head:'Mắt nhìn sàn giữa hai bàn tay, không ngửa cổ', torso:'Siết chặt bụng, đẩy nhẹ lưng trên đầy lên (không sập bả vai)', hip:'Cuộn nhẹ xương chậu về rốn, siết chặt mông', base:'Khuỷu tay đặt thẳng ngay dưới khớp vai, cẳng tay song song'},
    steps:['Chống hai cẳng tay xuống thảm, khuỷu tay thẳng ngay dưới vai.','Duỗi thẳng hai chân, chống mũi chân rộng bằng hông.','Siết chặt bụng, siết mông và đùi tạo thành một đường thẳng từ đầu tới gót.','Thở đều bằng mũi – miệng, dừng ngay khi thấy lưng dưới bắt đầu võng.'],
    err:[
      {e:'Võng thắt lưng, đau lưng dưới', f:'Siết mông, cuộn nhẹ xương chậu vào trong và nâng hông lên 2–3 cm.'},
      {e:'Đẩy mông lên quá cao thành hình chữ V', f:'Hạ hông xuống ngang hàng vai để cơ bụng thực sự chịu tải.'},
      {e:'Nín thở khi gồng', f:'Tập hít thở nông nhưng đều đặn trong khi vẫn giữ cứng thành bụng.'}
    ],
    breath:'Thở đều, tuyệt đối không nín thở.',
    dose:['3 × 30 giây','3 × 45 giây','3 × 60–90 giây'], easy:'Plank chống gối trên thảm.', hard:'Plank nhấc luân phiên từng chân hoặc Plank kéo dài tay (Long-lever Plank).'
  },
  {
    id:'side_plank', mode:'calisthenics', name:'Plank nghiêng', en:'Side Plank', cat:'Core · Bụng chéo', lvl:2,
    equip:'Thảm tập', tempo:'Giữ tĩnh', aiPat:'plank', prop:'mat',
    pri:['obliques','abs'], sec:['shoulders','glutes'], kind:'time', side:true, base:[20,30,45], met:3.2, pat:'core',
    checks:{head:'Đầu thẳng hàng cột sống, không nghiêng rũ xuống vai', torso:'Vai trên xếp chồng thẳng trên vai dưới, không đổ ngực về trước', hip:'Đẩy hông lên cao tạo đường thẳng từ vai tới cổ chân', base:'Khuỷu tay chống thẳng dưới khớp vai'},
    steps:['Nằm nghiêng một bên, chống cẳng tay dưới vuông góc sàn ngay dưới vai.','Xếp chồng hai bàn chân (hoặc đặt chân trên hơi trước chân dưới cho dễ).','Siết bụng chéo và mông, nâng hông rời khỏi sàn tạo một đường thẳng.','Giữ đủ thời gian, hít thở đều rồi đổi bên.'],
    err:[
      {e:'Hông bị xệ xuống sàn', f:'Chủ động đẩy phần eo phía dưới lên cao hướng trần nhà.'},
      {e:'Xoay vai trên úp xuống sàn', f:'Mở ngực thẳng về trước, tay trên chống hông hoặc vươn thẳng lên trời.'}
    ],
    breath:'Thở đều nhịp nhàng trong suốt thời gian giữ.',
    dose:['3 × 20s mỗi bên','3 × 30s mỗi bên','3 × 45s mỗi bên'], easy:'Gập gối chân dưới chống xuống sàn.', hard:'Nâng hạ hông (Hip Dip) hoặc nâng chân trên lên.'
  },
  {
    id:'hanging_leg_raise', mode:'calisthenics', name:'Nâng chân treo xà', en:'Hanging Leg Raise', cat:'Core', lvl:3,
    equip:'Xà đơn', tempo:'2-1-2-0', aiPat:'pull', prop:'pullupbar',
    pri:['abs'], sec:['obliques','back'], kind:'reps', base:[6,10,15], met:4.2, pat:'core',
    checks:{head:'Cổ thẳng, nhìn về trước', torso:'Kéo nhẹ bả vai xuống giữ thân yên, không đung đưa', hip:'Cuộn xương chậu lên trên để cơ bụng thực sự co (không chỉ gập hông)', base:'Tay nắm chắc xà, rộng bằng vai'},
    steps:['Treo người thẳng trên xà đơn, siết nhẹ lưng xô để triệt tiêu đà lắc.','Thở ra, siết bụng nâng hai chân thẳng (hoặc gập gối) lên cao qua ngang hông.','Chủ động cuộn nhẹ xương chậu về phía ngực ở điểm cao nhất.','Hạ chân chậm 2 giây có kiểm soát, không thả rơi văng người ra sau.'],
    err:[
      {e:'Đung đưa người mạnh như quả lắc', f:'Dừng nửa giây ở đáy mỗi lần lặp và hạ chân thật chậm.'},
      {e:'Chỉ đá chân bằng cơ gập hông mà lưng dưới vẫn phẳng', f:'Tập trung cuộn phần mông lên khỏi phương thẳng đứng ở cuối động tác.'}
    ],
    breath:'Thở ra mạnh khi nâng chân lên, hít vào khi hạ xuống.',
    dose:['3 × 6 (gập gối)','3 × 10','4 × 15'], easy:'Hanging Knee Raise (co gối lên ngực) hoặc Lying Leg Raise nằm sàn.', hard:'Toes-to-bar (đưa mũi chân chạm thanh xà).'
  },
  {
    id:'bridge', mode:'calisthenics', name:'Cầu mông', en:'Glute Bridge', cat:'Thân dưới · Mông', lvl:1,
    equip:'Thảm tập', tempo:'2-2-2-0', aiPat:'bridge', prop:'mat',
    pri:['glutes'], sec:['hams','lowback','abs'], kind:'reps', base:[14,18,24], met:3, pat:'legs',
    checks:{head:'Gáy áp nhẹ trên thảm, mắt nhìn trần', torso:'Khóa khung sườn xuống (không ưỡn ngực quá mức)', hip:'Vai – hông – gối thẳng hàng ở đỉnh, siết chặt mông 2 giây', base:'Gót cách mông 1 gang tay, đạp lực hoàn toàn vào gót chân'},
    steps:['Nằm ngửa, gập gối, bàn chân đặt phẳng rộng bằng hông.','Siết bụng, đạp mạnh gót chân xuống sàn nâng hông lên cao.','Dừng 1–2 giây ở đỉnh khi vai – hông – gối tạo đường thẳng, siết tối đa cơ mông.','Hạ chậm hông xuống gần chạm sàn rồi lặp lại.'],
    err:[
      {e:'Ưỡn cong thắt lưng đẩy hông quá cao gây đau lưng', f:'Thu nhẹ khung sườn, chỉ nâng tới khi thân thẳng và cảm nhận lực ở mông.'},
      {e:'Bị căng đùi sau thay vì mông', f:'Thu gót chân lại gần mông hơn một chút.'}
    ],
    breath:'Thở ra khi đẩy hông lên, hít vào khi hạ xuống.',
    dose:['3 × 14','3 × 18','4 × 24'], easy:'Giảm biên độ đẩy hông.', hard:'Cầu mông 1 chân (Single-leg Glute Bridge).'
  },
  {
    id:'crunch', mode:'calisthenics', name:'Gập bụng chuẩn', en:'Abdominal Crunch', cat:'Core', lvl:1,
    equip:'Thảm tập', tempo:'2-1-2-0', aiPat:'bridge', prop:'mat',
    pri:['abs'], sec:['obliques'], kind:'reps', base:[12,18,25], met:2.8, pat:'core',
    checks:{head:'Cằm cách ngực 1 nắm tay, tay chỉ chạm nhẹ sau tai không kéo cổ', torso:'Cuộn bả vai rời sàn, lưng dưới luôn dán sát thảm', hip:'Hông cố định hoàn toàn trên thảm', base:'Gối gập 90°, bàn chân đặt phẳng'},
    steps:['Nằm ngửa, gập gối, lưng dưới áp sát sàn.','Đặt nhẹ đầu ngón tay sau tai hoặc trượt tay dọc đùi.','Thở hết hơi, siết bụng cuộn phần ngực và bả vai rời khỏi sàn vài cm.','Giữ 1 giây cảm nhận bụng co cứng, sau đó hạ xuống chậm.'],
    err:[
      {e:'Dùng tay kéo gập cổ gây đau gáy', f:'Tách tay khỏi gáy, vươn thẳng tay về phía gối để loại bỏ thói quen kéo cổ.'},
      {e:'Bật mạnh cả lưng lên bằng quán tính', f:'Chỉ cần nhấc bả vai rời sàn 15–20cm là bụng đã co tối đa.'}
    ],
    breath:'Thở mạnh ra khi cuộn lên, hít vào khi hạ xuống.',
    dose:['3 × 12','3 × 18','4 × 25'], easy:'Chỉ nhấc nhẹ vai và giữ 2 giây.', hard:'Bicycle Crunch hoặc Crunch chân nâng 90°.'
  },
  {
    id:'superman', mode:'calisthenics', name:'Superman (Lưng dưới)', en:'Superman Hold / Raise', cat:'Lưng dưới', lvl:1,
    equip:'Thảm tập', tempo:'2-2-2-0', aiPat:'bridge', prop:'mat',
    pri:['lowback','glutes'], sec:['back','hams','shoulders'], kind:'reps', base:[10,14,18], met:2.8, pat:'back',
    checks:{head:'Mắt nhìn thẳng xuống thảm giữ cổ thẳng hàng lưng', torso:'Nâng nhẹ ngực và tay, không giật mạnh', hip:'Siết chặt mông bảo vệ thắt lưng', base:'Chân duỗi thẳng, nâng vừa phải vài cm khỏi sàn'},
    steps:['Nằm sấp trên thảm, tay vươn thẳng qua đầu, chân duỗi thẳng.','Siết mông và lưng dưới, đồng thời nâng nhẹ tay, ngực và chân rời sàn.','Giữ 2 giây ở đỉnh, mắt luôn nhìn xuống sàn.','Hạ chậm xuống thảm, thả lỏng nửa giây rồi lặp lại.'],
    err:[
      {e:'Ngửa đầu nhìn về trước gây mỏi đốt sống cổ', f:'Giữ cằm thu nhẹ, hướng ánh mắt thẳng xuống sàn.'},
      {e:'Giật nâng quá cao làm chèn ép đĩa đệm thắt lưng', f:'Chỉ cần nâng chân và ngực rời sàn 8–12cm với tốc độ chậm.'}
    ],
    breath:'Thở ra khi nâng lên, hít vào khi hạ xuống.',
    dose:['3 × 10','3 × 14','4 × 18'], easy:'Nâng chéo tay trái – chân phải luân phiên.', hard:'Giữ tĩnh 5 giây mỗi lần hoặc bơi tay (Swimmers).'
  },
  {
    id:'birddog', mode:'calisthenics', name:'Bird Dog ổn định lưng', en:'Bird Dog', cat:'Core · Lưng dưới', lvl:1,
    equip:'Thảm tập', tempo:'2-2-2-0', aiPat:'plank', prop:'mat',
    pri:['lowback','abs'], sec:['glutes','shoulders'], kind:'reps', side:true, base:[8,10,12], met:2.8, pat:'back',
    checks:{head:'Nhìn xuống thảm, cổ thẳng tự nhiên', torso:'Lưng phẳng như mặt bàn, gồng nhẹ bụng chống võng', hip:'Hai bên hông ngang bằng nhau, không xoay lệch khi duỗi chân', base:'Tay chống thẳng dưới vai, gối thẳng dưới hông'},
    steps:['Quỳ 4 điểm: bàn tay ngay dưới vai, đầu gối ngay dưới hông.','Gồng bụng giữ lưng phẳng, duỗi đồng thời tay phải ra trước và chân trái ra sau.','Dừng 2 giây khi tay – thân – chân tạo đường thẳng song song sàn.','Thu về chậm rãi, giữ hông không lắc rồi đổi bên.'],
    err:[
      {e:'Đá chân sau quá cao làm võng lưng dưới', f:'Chỉ nâng chân ngang bằng chiều cao hông, đạp gót chân về sau.'},
      {e:'Nghiêng đổ trọng tâm sang một bên', f:'Thực hiện chậm rãi và siết chặt bụng chéo.'}
    ],
    breath:'Thở ra khi duỗi tay chân, hít vào khi thu về.',
    dose:['3 × 8 mỗi bên','3 × 10 mỗi bên','3 × 12 mỗi bên'], easy:'Chỉ duỗi từng tay hoặc từng chân riêng lẻ.', hard:'Chạm khuỷu tay vào gối dưới bụng giữa các lần lặp.'
  },
  {
    id:'dip', mode:'calisthenics', name:'Chống đẩy ghế (Tay sau)', en:'Bench Dip', cat:'Thân trên · Tay sau', lvl:2,
    equip:'Ghế chắc chắn sát tường', tempo:'2-1-1-0', aiPat:'pushup', prop:'chair',
    pri:['triceps'], sec:['chest','shoulders'], kind:'reps', base:[10,14,18], met:3.8, pat:'push',
    checks:{head:'Nhìn thẳng, giữ cổ thư giãn', torso:'Lưng trượt sát mép ghế, mở ngực không rụt vai', hip:'Hông hạ thẳng xuống gần sàn', base:'Hai tay bám mép ghế sát hông, ngón tay hướng về trước'},
    steps:['Ngồi mép ghế chắc chắn kê sát tường, chống hai tay sát cạnh hông.','Trượt mông ra khỏi mép ghế, gối gập 90°, bàn chân bám sàn.','Gập khuỷu tay hướng thẳng ra sau, hạ người tới góc khuỷu 90°.','Đẩy thẳng tay lên siết cơ tay sau, không khóa giật khuỷu.'],
    err:[
      {e:'Xuống quá sâu quá 90° làm kéo căng mặt trước khớp vai', f:'Dừng khi cánh tay trên song song sàn.'},
      {e:'Nhún vai lên gần tai', f:'Giữ ngực mở và đẩy vai xuống thấp.'}
    ],
    breath:'Hít vào khi hạ xuống, thở ra khi đẩy lên.',
    dose:['3 × 10','3 × 14','4 × 18'], easy:'Thu bàn chân gần ghế hơn.', hard:'Duỗi thẳng chân hoàn toàn hoặc kê chân lên ghế thứ hai.'
  },
  {
    id:'calf', mode:'calisthenics', name:'Nhón gót bắp chân', en:'Standing Calf Raise', cat:'Thân dưới · Bắp chân', lvl:1,
    equip:'Không cần dụng cụ', tempo:'2-2-3-0', aiPat:'squat', prop:'none',
    pri:['calves'], sec:[], kind:'reps', base:[16,22,28], met:2.8, pat:'legs',
    checks:{head:'Đứng thẳng tự nhiên', torso:'Giữ thân thẳng đứng, tay vịn nhẹ tường nếu cần', hip:'Không đung đưa hông tạo đà', base:'Dồn lực lên phần đệm ngón cái & ngón trỏ, không lật cổ chân ra ngoài'},
    steps:['Đứng thẳng, hai chân rộng bằng hông.','Nhón gót lên cao nhất có thể, dồn lực vào mũi bàn chân trong.','Dừng siết chặt bắp chân 1–2 giây trên đỉnh.','Hạ gót chậm trong 2–3 giây rồi lặp lại.'],
    err:[
      {e:'Nảy quá nhanh không cảm nhận được bắp chân', f:'Dừng 1 giây trên đỉnh và hạ thật chậm trong 3 giây.'},
      {e:'Lật cổ chân ra phía ngón út', f:'Tập trung nhấn mạnh đệm ngón chân cái xuống sàn.'}
    ],
    breath:'Thở ra khi nhón lên, hít vào khi hạ xuống.',
    dose:['3 × 16','3 × 22','4 × 28'], easy:'Vịn tường bằng hai tay.', hard:'Đứng trên bậc thang nhón 1 chân (Single-leg Calf Raise).'
  },
  {
    id:'jack', mode:'calisthenics', name:'Jumping Jack', en:'Jumping Jack', cat:'Cardio', lvl:1,
    equip:'Không cần dụng cụ', tempo:'Nhịp đều', aiPat:'squat', prop:'none',
    pri:['calves','shoulders'], sec:['quads','glutes'], kind:'time', base:[30,45,60], met:8, pat:'cardio',
    checks:{head:'Nhìn thẳng, giữ cổ thả lỏng', torso:'Thân thẳng, siết nhẹ bụng', hip:'Hông ổn định không đánh nghiêng', base:'Tiếp đất êm bằng nửa trước bàn chân, gối hơi chùng giảm chấn'},
    steps:['Đứng thẳng khép chân, tay xuôi theo thân.','Bật nhảy nhẹ dang chân rộng hơn vai đồng thời vung hai tay vòng lên chạm nhau qua đầu.','Bật nhảy khép chân và hạ tay về vị trí ban đầu.','Duy trì nhịp thở đều và tiếp đất thật nhẹ nhàng.'],
    err:[
      {e:'Tiếp đất cứng bằng gót dễ đau gối và gây ồn', f:'Luôn tiếp đất bằng mũi bàn chân và hơi chùng gối.'},
      {e:'Vung tay nửa vời', f:'Đưa thẳng cánh tay chạm nhẹ trên đỉnh đầu để đốt calo hiệu quả hơn.'}
    ],
    breath:'Thở nhịp nhàng theo tốc độ bật nhảy.',
    dose:['3 × 30 giây','3 × 45 giây','4 × 60 giây'], easy:'Step Jack (bước chân sang ngang không nhảy — hợp chung cư).', hard:'Star Jump (bật nhảy cao dang rộng hình sao).'
  },
  {
    id:'climber', mode:'calisthenics', name:'Leo núi tại chỗ', en:'Mountain Climber', cat:'Cardio · Core', lvl:2,
    equip:'Thảm tập', tempo:'Nhanh kiểm soát', aiPat:'plank', prop:'mat',
    pri:['abs','shoulders'], sec:['quads','obliques','chest'], kind:'time', base:[25,35,45], met:8, pat:'cardio',
    checks:{head:'Nhìn sàn phía trước hai tay', torso:'Vai luôn khóa thẳng ngay trên cổ tay', hip:'Giữ hông thấp ngang hàng vai, không nhấp nhô lên xuống', base:'Kéo gối sát về ngực bằng cơ bụng'},
    steps:['Vào tư thế Plank cao (hít đất), hai tay thẳng ngay dưới vai.','Siết bụng, kéo nhanh gối phải hướng về phía ngực.','Đưa chân phải về đồng thời kéo gối trái lên liên tục như chạy tại chỗ.','Giữ vai ổn định và hông không nhảy cao lên trời.'],
    err:[
      {e:'Nhấp mông cao lên làm mất lực vào bụng', f:'Giảm tốc độ một chút và giữ hông ngang vai suốt bài.'},
      {e:'Vai bị lùi ra sau cổ tay', f:'Đổ nhẹ trọng tâm về trước giữ vai vuông góc cổ tay.'}
    ],
    breath:'Thở nhanh và đều theo từng nhịp kéo gối.',
    dose:['3 × 25 giây','3 × 35 giây','4 × 45 giây'], easy:'Bước chậm từng gối hoặc chống tay lên mép ghế.', hard:'Cross-body Mountain Climber (kéo gối chéo sang khuỷu đối diện).'
  },
  {
    id:'knees', mode:'calisthenics', name:'Chạy nâng cao gối', en:'High Knees', cat:'Cardio', lvl:2,
    equip:'Không cần dụng cụ', tempo:'Nhịp nhanh', aiPat:'squat', prop:'none',
    pri:['quads','calves'], sec:['abs','glutes'], kind:'time', base:[20,30,45], met:8, pat:'cardio',
    checks:{head:'Nhìn thẳng về trước', torso:'Thân trên thẳng đứng, không ngả lưng ra sau', hip:'Nâng gối đạt ngang mức hông', base:'Tiếp đất bằng nửa trước bàn chân, đánh tay ngược chân nhịp nhàng'},
    steps:['Đứng thẳng, hai chân rộng bằng hông.','Chạy tại chỗ, chủ động siết bụng nâng gối lên ngang hông.','Đánh tay mạnh theo nhịp chạy (tay trái – chân phải).','Tiếp đất nhanh và êm bằng nửa trước bàn chân.'],
    err:[
      {e:'Ngả người ra sau khi cố nâng gối cao', f:'Siết bụng giữ thân thẳng đứng hoặc hơi đổ nhẹ 5° về trước.'},
      {e:'Đập mạnh gót chân xuống sàn', f:'Duy trì tiếp đất trên đệm mũi bàn chân.'}
    ],
    breath:'Thở đều, nhịp nhanh.',
    dose:['3 × 20 giây','3 × 30 giây','4 × 45 giây'], easy:'Marching High Knees (đi bộ nâng cao gối không nhảy).', hard:'Tăng tối đa tần số bước kết hợp vung tay nhanh.'
  },

  /* ==================== GYM (14 BÀI) ==================== */
  {
    id:'barbell_squat', mode:'gym', name:'Gánh tạ đòn (Back Squat)', en:'Barbell Back Squat', cat:'Thân dưới · Compound', lvl:2,
    equip:'Thanh tạ đòn & Rack', tempo:'3-1-1-0', aiPat:'squat', prop:'barbell',
    pri:['quads','glutes'], sec:['hams','lowback','abs'], kind:'reps', base:[6,8,10], met:6.0, pat:'legs',
    checks:{head:'Cổ thẳng hàng cột sống, mắt nhìn điểm cố định phía trước', torso:'Gồng bụng 360° (Bracing), thanh tạ đặt chắc lên cơ cầu vai (High-bar) không đè đốt sống cổ', hip:'Đẩy hông xuống sâu tới khi nếp gấp hông thấp hơn hoặc ngang gối', base:'Đường đi thanh tạ thẳng đứng qua giữa bàn chân, cả lòng bàn chân bám sàn'},
    steps:['Đặt thanh đòn lên phần thịt cơ cầu vai trên, nắm tay chắc kéo khuỷu nhẹ xuống thân.','Hít sâu vào bụng (Valsalva/Bracing), nhấc tạ và lùi 2 bước chuẩn bị.','Mở nhẹ hông và gối cùng lúc, hạ tạ theo đường thẳng đứng qua giữa bàn chân.','Xuống tới khi đùi song song sàn, giữ lưng chắc không cong.','Đạp mạnh cả bàn chân đẩy tạ thẳng lên, thở ra ở 1/3 cuối hành trình.'],
    err:[
      {e:'Thanh tạ đổ về trước mũi chân (Good Morning Squat)', f:'Mở ngực, siết lưng trên chặt hơn và đẩy gối – hông lên đồng tốc.'},
      {e:'Gối chụm vào trong khi lên tạ nặng', f:'Chủ động "xé sàn" bằng hai bàn chân và giữ gối đi theo hướng mũi chân.'},
      {e:'Nín hơi ở ngực thay vì gồng bụng', f:'Hít sâu làm căng phồng bụng và hông trước mỗi lần hạ.'}
    ],
    breath:'Hít sâu gồng cứng bụng ở đỉnh → giữ hơi suốt đáy → thở ra khi gần đứng thẳng.',
    dose:['3 × 8–10 (tạ nhẹ học form)','4 × 6–8','4 × 5–6 (tạ nặng)'], easy:'Goblet Squat (ôm 1 tạ đơn trước ngực).', hard:'Pause Barbell Squat hoặc Front Squat.'
  },
  {
    id:'bench_press', mode:'gym', name:'Đẩy ngực tạ đòn', en:'Barbell Bench Press', cat:'Thân trên · Ngực', lvl:2,
    equip:'Ghế phẳng & Thanh tạ đòn', tempo:'2-1-1-0', aiPat:'pushup', prop:'bench_barbell',
    pri:['chest','triceps'], sec:['shoulders'], kind:'reps', base:[8,10,12], met:5.0, pat:'push',
    checks:{head:'Đầu áp cố định trên ghế, mắt ngay dưới thanh tạ khi chuẩn bị', torso:'Ép chặt hai bả vai xuống ghế (retract & depress), tạo độ võng lưng sinh lý nhẹ', hip:'Mông luôn dán chặt xuống mặt ghế, không nhấc mông khi đẩy', base:'Hai bàn chân đạp chắc xuống sàn (Leg Drive), cổ tay thẳng không bẻ ngửa'},
    steps:['Nằm trên ghế phẳng, ép bả vai xuống ghế, nắm thanh tạ rộng hơn vai khoảng 1,5 lần.','Giữ cổ tay thẳng đứng, nhấc tạ ra ngay phía trên khớp vai.','Hít sâu, hạ tạ có kiểm soát theo đường hơi chéo xuống ngang phần dưới ngực, khuỷu khép ~45°–60°.','Chạm nhẹ ngực (không nảy), đạp nhẹ chân và đẩy tạ ngược lên vị trí ban đầu.'],
    err:[
      {e:'Bè khuỷu tay ngang 90° gây đau khớp vai', f:'Hạ thanh tạ chạm phần dưới ngực (gần chân ngực) thay vì gần cổ.'},
      {e:'Bẻ gập cổ tay ra sau', f:'Đặt thanh tạ nằm sát phần thịt gốc lòng bàn tay thẳng trên xương cẳng tay.'},
      {e:'Nhấc mông rời ghế để ăn gian tạ nặng', f:'Giảm tạ và dùng lực đạp chân đẩy ngang về phía vai thay vì đẩy lên trời.'}
    ],
    breath:'Hít sâu gồng thân khi hạ tạ, thở ra khi đẩy qua điểm khó.',
    dose:['3 × 10','4 × 8','4 × 6'], easy:'Đẩy ngực với máy Chest Press hoặc tạ đơn nhẹ.', hard:'Pause Bench Press (dừng 2 giây trên ngực).'
  },
  {
    id:'incline_db_press', mode:'gym', name:'Đẩy ngực trên tạ đơn', en:'Incline Dumbbell Press', cat:'Thân trên · Ngực trên', lvl:2,
    equip:'Ghế dốc 30° & Tạ đơn', tempo:'3-1-1-0', aiPat:'pushup', prop:'bench_db',
    pri:['chest','shoulders'], sec:['triceps'], kind:'reps', base:[8,10,12], met:4.6, pat:'push',
    checks:{head:'Đầu tựa thoải mái trên đệm ghế', torso:'Ghế chỉnh góc 30° (không quá dốc 45° dễ ăn hết vào vai)', hip:'Mông và lưng trên áp chắc ghế, bàn chân bám sàn', base:'Cẳng tay vuông góc mặt sàn ở điểm thấp nhất, khuỷu chếch 45°'},
    steps:['Chỉnh ghế nghiêng 30°, cầm cặp tạ đơn đặt lên đùi rồi ngả người ra sau tựa ghế.','Ép bả vai xuống đệm, đẩy tạ thẳng lên phía trên ngực trên.','Hạ tạ chậm 3 giây sang hai bên ngực trên, khuỷu tay hơi chếch về phía hông.','Đẩy tạ hội tụ nhẹ lên trên nhưng không đập hai đầu tạ vào nhau.'],
    err:[
      {e:'Dựng ghế quá cao 45°–60° biến thành bài đẩy vai', f:'Hạ chốt ghế xuống đúng nấc 30° để ưu tiên bó cơ ngực trên.'},
      {e:'Đập tạ vào nhau trên đỉnh làm mất độ căng cơ', f:'Dừng khi hai quả tạ cách nhau khoảng 5–10 cm ngay trên ngực.'}
    ],
    breath:'Hít vào khi hạ tạ chậm, thở ra khi đẩy lên.',
    dose:['3 × 10','4 × 8–10','4 × 10–12'], easy:'Dùng tạ đơn nhẹ tập kiểm soát đường đi cân bằng hai tay.', hard:'Hạ sâu dừng 2 giây ở điểm căng nhất.'
  },
  {
    id:'deadlift', mode:'gym', name:'Deadlift kéo tạ từ sàn', en:'Conventional Deadlift', cat:'Toàn thân · Chuỗi sau', lvl:3,
    equip:'Thanh tạ đòn', tempo:'1-1-2-1', aiPat:'hinge', prop:'barbell',
    pri:['hams','glutes','lowback'], sec:['back','quads','abs'], kind:'reps', base:[5,6,8], met:6.5, pat:'legs',
    checks:{head:'Cổ thẳng hàng cột sống, nhìn xuống sàn cách mũi chân 1,5 m', torso:'Kéo căng thanh tạ trước khi nhấc (Pull the slack), siết chặt lưng xô như kẹp quả cam dưới nách', hip:'Hông cao hơn gối nhưng thấp hơn vai — tuyệt đối không Squat khi Deadlift', base:'Thanh tạ nằm đúng trên giữa bàn chân (cách ống đồng 2–3 cm) và trượt sát chân suốt hành trình'},
    steps:['Đứng chân rộng bằng hông, thanh đòn cắt ngang chính giữa bàn chân.','Đẩy hông ra sau, cúi nắm thanh tạ ngay sát ngoài ống đồng.','Đưa ống đồng chạm nhẹ thanh tạ, mở ngực, siết cứng lưng xô và hít sâu gồng bụng.','Đạp mạnh sàn bằng cả bàn chân để nhấc tạ trượt sát ống đồng lên, khóa hông thẳng đứng và siết mông.','Đẩy hông ra sau trước rồi mới gập gối để hạ tạ thẳng xuống sàn.'],
    err:[
      {e:'Gù lưng dưới (Cat Back) khi nhấc tạ', f:'Giảm tạ ngay lập tức; tập mở ngực, kéo căng thanh tạ và gồng bụng trước khi kéo.'},
      {e:'Thanh tạ trôi xa khỏi ống đồng làm tăng áp lực lưng dưới', f:'Siết lưng xô ép thanh tạ luôn trượt sát ống đồng và đùi.'},
      {e:'Ngửa lưng ra sau quá mức ở đỉnh bài', f:'Chỉ cần đứng thẳng đứng và siết chặt mông, không ưỡn ngửa cột sống.'}
    ],
    breath:'Hít sâu gồng bụng trước khi nhấc → giữ hơi khi kéo lên → thở ra khi khóa đỉnh hoặc hạ xong.',
    dose:['3 × 6 (tạ nhẹ)','4 × 5','4 × 3–5'], easy:'Kettlebell Deadlift hoặc Trap Bar Deadlift.', hard:'Deficit Deadlift (đứng trên bục thấp tăng biên độ).'
  },
  {
    id:'rdl', mode:'gym', name:'Romanian Deadlift (RDL)', en:'Romanian Deadlift', cat:'Thân dưới · Đùi sau & Mông', lvl:2,
    equip:'Thanh tạ đòn hoặc Tạ đơn', tempo:'3-1-1-0', aiPat:'hinge', prop:'barbell',
    pri:['hams','glutes'], sec:['lowback','back'], kind:'reps', base:[8,10,12], met:5.2, pat:'legs',
    checks:{head:'Cổ đi theo lưng, không ngửa đầu nhìn gương khi cúi sâu', torso:'Lưng thẳng như thước kẻ từ cổ tới xương cụt, siết lưng xô giữ tạ sát đùi', hip:'Chủ động đẩy hông thẳng ra sau hết cỡ (Hip Hinge) cho tới khi đùi sau căng tối đa', base:'Gối chỉ chùng nhẹ cố định ~15°, không gập sâu thêm thành Squat'},
    steps:['Đứng thẳng cầm thanh tạ trước đùi, chân rộng bằng hông, gối hơi mở khóa nhẹ.','Siết lưng xô kéo tạ áp sát đùi, bắt đầu đẩy hông thẳng ra sau trong 3 giây.','Hạ tạ trượt sát mặt trước đùi tới ngang giữa ống đồng (dừng ngay khi hông không đẩy sau được nữa).','Siết mạnh mông và đùi sau đẩy hông về trước trở lại tư thế đứng thẳng.'],
    err:[
      {e:'Cố hạ tạ chạm sàn khiến lưng dưới bị cong', f:'Biên độ RDL phụ thuộc độ dẻo đùi sau — dừng ngay dưới gối nếu lưng sắp cong.'},
      {e:'Gập gối quá nhiều biến thành Squat', f:'Giữ góc gập gối cố định ~15°, tập trung di chuyển hông theo phương ngang (trước – sau).'}
    ],
    breath:'Hít vào gồng bụng khi đẩy hông ra sau, thở ra khi đứng thẳng lên.',
    dose:['3 × 10','4 × 8–10','4 × 10–12'], easy:'RDL không tạ (tập chạm mông vào tường phía sau).', hard:'Single-leg RDL (RDL một chân với tạ đơn).'
  },
  {
    id:'barbell_row', mode:'gym', name:'Chèo tạ đòn cúi người', en:'Bent-over Barbell Row', cat:'Thân trên · Lưng dày', lvl:2,
    equip:'Thanh tạ đòn', tempo:'1-1-2-0', aiPat:'hinge', prop:'barbell',
    pri:['back','lowback'], sec:['biceps','shoulders','hams'], kind:'reps', base:[8,10,12], met:5.0, pat:'back',
    checks:{head:'Nhìn chéo xuống sàn giữ cổ thẳng hàng lưng', torso:'Gập thân góc 45° so với sàn, khóa cứng lưng thẳng không nhấp nhô', hip:'Đẩy hông ra sau, gối hơi chùng giữ trụ chắc chắn', base:'Kéo thanh tạ về phía rốn/bụng dưới, khuỷu tay ép góc 45°'},
    steps:['Đứng rộng bằng vai, nắm tạ rộng hơn vai một chút.','Đẩy hông ra sau, gập thân trên góc khoảng 45°, giữ lưng phẳng tuyệt đối.','Thở ra, kéo khuỷu tay ra sau hướng về hông đưa thanh tạ chạm nhẹ bụng dưới.','Siết bả vai 1 giây ở đỉnh rồi hạ tạ chậm 2 giây về thẳng tay.'],
    err:[
      {e:'Đứng quá thẳng và nhún lưng giật tạ nặng', f:'Giảm tạ để giữ góc gập thân 45° ổn định suốt cả hiệp.'},
      {e:'Kéo tạ lên sát ngực trên làm mỏi cầu vai/cổ', f:'Đưa quỹ đạo kéo hướng về phía rốn để ăn sâu vào lưng xô.'}
    ],
    breath:'Thở ra khi kéo tạ vào bụng, hít vào khi hạ tạ chậm.',
    dose:['3 × 10','4 × 8–10','4 × 10–12'], easy:'Chest-supported Dumbbell Row (nằm úp trên ghế dốc chống mỏi lưng dưới).', hard:'Pendlay Row (đặt tạ chạm sàn dừng hẳn sau mỗi lần).'
  },
  {
    id:'lat_pulldown', mode:'gym', name:'Kéo xô cáp cao', en:'Lat Pulldown', cat:'Thân trên · Lưng xô', lvl:1,
    equip:'Máy kéo cáp xô', tempo:'1-1-3-0', aiPat:'pull', prop:'cable',
    pri:['back'], sec:['biceps','shoulders'], kind:'reps', base:[10,12,15], met:4.2, pat:'back',
    checks:{head:'Giữ đầu thẳng, hơi ngả lưng 10°–15° ra sau khi thanh chạm ngực trên', torso:'Mở ngực lên phía thanh kéo, tuyệt đối không gù vai kéo bằng tay', hip:'Khóa chắc đùi dưới đệm giữ gối', base:'Tay nắm rộng hơn vai 1,3 lần, kéo khuỷu tay thẳng xuống sàn'},
    steps:['Chỉnh đệm gối khóa chặt đùi, nắm thanh kéo rộng hơn vai một chút.','Ngồi thẳng, hơi ngả nhẹ 10°, hạ vai xuống xa tai để kích hoạt cơ xô.','Kéo khuỷu tay hướng xuống hông cho đến khi thanh kéo chạm nhẹ phần ngực trên (dưới cằm).','Siết lưng 1 giây, sau đó thả tạ lên chậm 3 giây cho tới khi tay duỗi thẳng giãn hết xô.'],
    err:[
      {e:'Ngả hẳn người ra sau 45° để dùng trọng lượng cơ thể kéo tạ', f:'Giữ góc lưng cố định khoảng 10°–15° và giảm tạ vừa sức.'},
      {e:'Kéo thanh tạ vòng ra sau gáy dễ chấn thương vai', f:'Luôn kéo trước mặt về phía xương đòn / ngực trên.'}
    ],
    breath:'Thở ra khi kéo thanh xuống, hít vào khi thả lên chậm.',
    dose:['3 × 12','4 × 10–12','4 × 12–15'], easy:'Giảm mức tạ tập cảm nhận kéo bằng khuỷu tay.', hard:'Single-arm Cable Pulldown (kéo xô từng tay).'
  },
  {
    id:'ohp', mode:'gym', name:'Đẩy vai tạ đơn qua đầu', en:'Dumbbell Overhead Press', cat:'Thân trên · Vai', lvl:2,
    equip:'Cặp tạ đơn', tempo:'2-1-2-0', aiPat:'ohp', prop:'dumbbells',
    pri:['shoulders'], sec:['triceps','abs'], kind:'reps', base:[8,10,12], met:4.5, pat:'push',
    checks:{head:'Cổ thẳng, nhìn về trước không rướn cằm', torso:'Siết cứng bụng và mông để cột sống thắt lưng không bị ưỡn cong', hip:'Khóa khung chậu thẳng đứng', base:'Khuỷu tay hơi đưa về trước thân 20°–30° (mặt phẳng xương bả vai), cẳng tay vuông góc sàn'},
    steps:['Đứng chân rộng bằng vai (hoặc ngồi ghế có tựa), đưa hai tạ đơn ngang tai.','Xoay nhẹ khuỷu tay hơi chếch về trước 25° thay vì mở ngang hoàn toàn.','Siết bụng và mông, đẩy thẳng hai tạ lên trên đầu cho tới khi cánh tay gần thẳng.','Hạ chậm 2 giây về vị trí ngang tai có kiểm soát.'],
    err:[
      {e:'Ưỡn cong thắt lưng ra sau khi đẩy tạ nặng', f:'Gồng chặt bụng (kéo xương sườn xuống) và siết mông; nếu vẫn ưỡn hãy ngồi tựa ghế.'},
      {e:'Bè khuỷu tay hoàn toàn sang ngang gây cấn khớp vai', f:'Đưa khuỷu tay về phía trước khoảng 25°–30° sẽ êm khớp vai hơn nhiều.'}
    ],
    breath:'Thở ra khi đẩy tạ lên đỉnh, hít vào khi hạ xuống.',
    dose:['3 × 10','4 × 8–10','4 × 10–12'], easy:'Ngồi ghế tựa lưng 80° đẩy tạ đơn nhẹ.', hard:'Standing Barbell Overhead Press hoặc Arnold Press.'
  },
  {
    id:'lateral_raise', mode:'gym', name:'Dang vai tạ đơn', en:'Dumbbell Lateral Raise', cat:'Thân trên · Vai giữa', lvl:1,
    equip:'Cặp tạ đơn nhẹ', tempo:'1-1-3-0', aiPat:'raise', prop:'dumbbells',
    pri:['shoulders'], sec:['abs'], kind:'reps', base:[12,15,18], met:3.5, pat:'push',
    checks:{head:'Nhìn thẳng, giữ cổ và cơ cầu vai thư giãn (không nhún vai)', torso:'Hơi đổ nhẹ thân trên 10° về trước, không đánh lưng lấy đà', hip:'Khóa hông đứng vững', base:'Khuỷu tay hơi gập mềm ~15°, nâng chếch về trước 20° tới đúng ngang vai'},
    steps:['Đứng thẳng cầm cặp tạ đơn nhẹ hai bên hông, khuỷu tay hơi chùng nhẹ.','Hơi nghiêng thân trên 5–10° về trước, giữ vai thả thấp xa tai.','Nâng hai cánh tay sang hai bên (hơi chếch trước 20°) bằng lực vai giữa cho tới khi ngang bằng vai.','Dừng 1 giây rồi hạ chậm 3 giây, không thả rơi tạ đập vào đùi.'],
    err:[
      {e:'Nhún vai lên tai khiến cơ cầu vai (traps) gánh thay vai giữa', f:'Chọn tạ nhẹ hơn và tưởng tượng đang "đẩy tạ ra xa hai bức tường" thay vì nhấc lên trời.'},
      {e:'Đung đưa lưng vung tạ lên', f:'Tựa nhẹ lưng vào tường hoặc ngồi trên ghế để triệt tiêu đà.'}
    ],
    breath:'Thở ra khi dang tạ lên, hít vào khi hạ chậm.',
    dose:['3 × 12–15','4 × 15','4 × 15–20'], easy:'Tập từng tay một, tay kia bám ghế giữ cố định thân.', hard:'Cable Lateral Raise (dang vai bằng cáp giữ căng liên tục).'
  },
  {
    id:'bicep_curl', mode:'gym', name:'Cuốn tay trước tạ đơn', en:'Dumbbell Bicep Curl', cat:'Thân trên · Tay trước', lvl:1,
    equip:'Cặp tạ đơn', tempo:'1-1-3-0', aiPat:'curl', prop:'dumbbells',
    pri:['biceps'], sec:['abs'], kind:'reps', base:[10,12,15], met:3.2, pat:'back',
    checks:{head:'Đứng thẳng, mắt nhìn trước', torso:'Siết bụng, lưng đứng yên không ngả ra sau lấy đà', hip:'Hông cố định', base:'Khuỷu tay khóa sát hai bên sườn suốt chuyển động, lòng bàn tay xoay ngửa lên trên'},
    steps:['Đứng thẳng cầm tạ đơn hai tay, lòng bàn tay hướng về trước, khuỷu tay sát sườn.','Cố định bắp tay trên, chỉ gập khuỷu tay cuốn tạ lên phía vai.','Siết chặt bắp tay trước 1 giây ở điểm cao nhất.','Hạ chậm 3 giây về gần thẳng tay để kéo giãn cơ tối đa.'],
    err:[
      {e:'Vung khuỷu tay ra trước quá nhiều hoặc ngả lưng lấy đà', f:'Đứng tựa lưng và mông vào tường khi cuốn tạ để khóa chặt kỹ thuật.'},
      {e:'Bẻ cong cổ tay quá mức', f:'Giữ cổ tay thẳng hàng cẳng tay suốt bài.'}
    ],
    breath:'Thở ra khi cuốn tạ lên, hít vào khi hạ chậm.',
    dose:['3 × 12','3 × 12–15','4 × 12–15'], easy:'Cuốn luân phiên từng tay một.', hard:'Incline Dumbbell Curl (ngồi ghế dốc 45° kéo giãn tối đa bắp tay).'
  },
  {
    id:'hammer_curl', mode:'gym', name:'Cuốn tạ kiểu búa', en:'Hammer Curl', cat:'Thân trên · Tay trước & Cẳng tay', lvl:1,
    equip:'Cặp tạ đơn', tempo:'1-1-3-0', aiPat:'curl', prop:'dumbbells',
    pri:['biceps'], sec:['shoulders'], kind:'reps', base:[10,12,15], met:3.2, pat:'back',
    checks:{head:'Cổ thẳng, vai thả lỏng không nhún', torso:'Giữ thân thẳng đứng cố định', hip:'Không đung đưa hông', base:'Hai lòng bàn tay hướng vào nhau (trung tính), khuỷu tay ghìm sát sườn'},
    steps:['Cầm tạ đơn hai bên thân với lòng bàn tay úp vào nhau như cầm búa.','Khóa chặt khuỷu tay sát sườn, gập cẳng tay đưa đầu tạ lên hướng về vai.','Siết chặt cẳng tay và bắp tay ngoài 1 giây ở đỉnh.','Hạ chậm 3 giây về vị trí ban đầu.'],
    err:[
      {e:'Dùng lực vai giật tạ lên', f:'Giảm tạ xuống mức có thể hạ chậm 3 giây không rung lắc.'}
    ],
    breath:'Thở ra khi cuốn lên, hít vào khi hạ chậm.',
    dose:['3 × 12','3 × 12–15','4 × 12'], easy:'Cuốn từng tay luân phiên.', hard:'Cross-body Hammer Curl hoặc Cable Rope Hammer Curl.'
  },
  {
    id:'tricep_pushdown', mode:'gym', name:'Kéo cáp tay sau', en:'Cable Tricep Pushdown', cat:'Thân trên · Tay sau', lvl:1,
    equip:'Máy kéo cáp cao', tempo:'1-1-2-0', aiPat:'curl', prop:'cable',
    pri:['triceps'], sec:['abs'], kind:'reps', base:[12,15,18], met:3.4, pat:'push',
    checks:{head:'Nhìn thẳng về trước', torso:'Hơi đổ nhẹ thân 10° về trước, siết bụng giữ thân bất động', hip:'Hông cố định', base:'Khuỷu tay ép cố định sát hai bên sườn, chỉ mở khớp khuỷu duỗi thẳng tay xuống'},
    steps:['Đứng trước máy cáp cao, nắm thanh thẳng hoặc dây thừng, khuỷu tay gập 90° ép sát sườn.','Thở ra, dùng lực cơ tay sau duỗi thẳng cẳng tay xuống hết biên độ.','Dừng 1 giây siết cứng tay sau ở điểm thấp nhất.','Hít vào, thả tay lên chậm có kiểm soát tới góc khuỷu khoảng 90° (không để khuỷu trôi lên).'],
    err:[
      {e:'Bè khuỷu tay ra trước và đè cả trọng lượng vai xuống thanh cáp', f:'Khóa cứng cánh tay trên dọc theo thân người như bị dán keo.'},
      {e:'Đưa cẳng tay lên quá cao làm mất lực căng tay sau', f:'Chỉ thả lên tới khi cẳng tay hơi cao hơn phương ngang một chút.'}
    ],
    breath:'Thở ra khi ấn cáp xuống, hít vào khi đưa lên chậm.',
    dose:['3 × 12','4 × 12–15','4 × 15'], easy:'Dùng dây thừng (Rope) nhẹ để dễ tách nhẹ hai đầu dây ở đáy.', hard:'Overhead Cable Tricep Extension (kéo cáp tay sau qua đầu).'
  },
  {
    id:'hip_thrust', mode:'gym', name:'Đẩy hông tạ đòn', en:'Barbell Hip Thrust', cat:'Thân dưới · Mông', lvl:2,
    equip:'Ghế tập & Thanh tạ đòn (có đệm)', tempo:'1-2-2-0', aiPat:'bridge', prop:'bench_barbell',
    pri:['glutes'], sec:['hams','quads','abs'], kind:'reps', base:[8,12,15], met:4.8, pat:'legs',
    checks:{head:'Cằm hơi thu về ngực, mắt nhìn thẳng về phía đầu gối suốt động tác', torso:'Khóa chặt khung sườn, xoay cả thân trên như một khối bản lề quanh mép ghế', hip:'Đẩy hông lên thẳng hàng vai – gối, không ưỡn lưng dưới', base:'Ở đỉnh, ống đồng vuông góc 90° với mặt sàn, bàn chân bám chắc'},
    steps:['Tựa phần dưới xương bả vai lên mép ghế tập, đặt thanh tạ có đệm lên nếp gấp hông.','Đặt bàn chân sao cho khi nâng hông lên, cẳng chân vuông góc với sàn.','Thu cằm nhìn về gối, đạp mạnh gót chân đẩy hông lên thẳng hàng thân.','Siết chặt cơ mông 2 giây ở đỉnh, sau đó hạ hông có kiểm soát.'],
    err:[
      {e:'Ngửa đầu ra sau ghế gây ưỡn cong và đau thắt lưng', f:'Luôn giữ mắt nhìn về phía đầu gối (Posterior Tilt).'},
      {e:'Đặt chân quá xa ghế (ăn hết vào đùi sau) hoặc quá gần (ăn vào đùi trước)', f:'Chỉnh khoảng cách bàn chân sao cho cẳng chân tạo góc đúng 90° với sàn ở điểm cao nhất.'}
    ],
    breath:'Thở ra mạnh khi đẩy hông lên đỉnh, hít vào khi hạ xuống.',
    dose:['3 × 12','4 × 10–12','4 × 12–15'], easy:'Bodyweight Hip Thrust hoặc đặt 1 tạ đơn trên hông.', hard:'B-Stance Hip Thrust hoặc Pause 3 giây ở đỉnh.'
  },
  {
    id:'leg_press', mode:'gym', name:'Đạp đùi máy nghiêng', en:'45° Leg Press', cat:'Thân dưới · Đùi trước', lvl:1,
    equip:'Máy đạp đùi 45°', tempo:'3-1-1-0', aiPat:'squat', prop:'none',
    pri:['quads','glutes'], sec:['hams','calves'], kind:'reps', base:[10,12,15], met:4.8, pat:'legs',
    checks:{head:'Đầu và lưng tựa phẳng hoàn toàn vào ghế đệm', torso:'Hai tay nắm chặt tay cầm hai bên để ghìm chặt mông xuống ghế', hip:'Mông và lưng dưới KHÔNG BAO GIỜ được nhấc cuộn lên khỏi ghế ở đáy', base:'Bàn chân rộng bằng vai đặt giữa bàn đạp; KHÔNG khóa cứng khớp gối ở đỉnh'},
    steps:['Ngồi tựa trọn lưng và mông vào đệm ghế, đặt bàn chân rộng bằng vai giữa bàn đạp.','Đẩy nhẹ bàn đạp, mở chốt an toàn hai bên.','Hít sâu, hạ bàn đạp chậm 3 giây tới khi gối gập khoảng 90° (dừng ngay trước khi mông bị nhấc khỏi đệm).','Đạp đều cả bàn chân đẩy lên, giữ gối hơi mềm 5° ở đỉnh (tuyệt đối không khóa cứng khớp gối).'],
    err:[
      {e:'Khóa thẳng cứng khớp gối ở đỉnh chịu tải nặng (rất nguy hiểm)', f:'Luôn dừng khi đầu gối còn hơi chùng nhẹ một chút.'},
      {e:'Hạ quá sâu làm mông và lưng dưới cuộn rời khỏi đệm', f:'Giới hạn độ sâu ở mức mông vẫn dán chặt xuống ghế.'}
    ],
    breath:'Hít vào khi hạ bàn đạp, thở ra khi đạp lên.',
    dose:['3 × 12','4 × 10–12','4 × 12–15'], easy:'Tập mức tạ nhẹ học kiểm soát biên độ không nhấc mông.', hard:'Single-leg Press (đạp từng chân).'
  }
];

/* Mô tả chi tiết các mẫu phân tích Camera AI theo nhóm chuyển động sinh cơ học */
const AI_PATTERNS = {
  squat: {
    label: 'Mẫu Squat / Gập gối',
    mode: 'reps',
    tip: 'Xoay người góc ngang 90° hoặc chéo 45° so với camera, thấy rõ từ vai, hông, gối tới cổ chân.',
    m1: ['Góc gối', 'Chuẩn: ≤ 95°'],
    m2: ['Độ nghiêng lưng', 'Chuẩn: < 42°']
  },
  hinge: {
    label: 'Mẫu Hip Hinge (Deadlift / RDL / Row)',
    mode: 'reps',
    tip: 'Đặt camera ngang hông góc 90° để AI đo chính xác góc gập hông và độ thẳng của lưng dưới.',
    m1: ['Góc gập hông', 'Chuẩn: 70°–110°'],
    m2: ['Độ thẳng lưng', 'Chuẩn: ổn định']
  },
  pushup: {
    label: 'Mẫu Đẩy ngang (Hít đất / Bench / Dips)',
    mode: 'reps',
    tip: 'Quay góc ngang 90° thấy trọn cánh tay, vai, hông và mắt cá chân để AI bắt lỗi võng lưng & độ sâu khuỷu.',
    m1: ['Góc khuỷu tay', 'Chuẩn: ≤ 95°'],
    m2: ['Độ thẳng thân', 'Chuẩn: 160°–195°']
  },
  pull: {
    label: 'Mẫu Kéo (Pull-up / Pulldown / Hanging)',
    mode: 'reps',
    tip: 'Quay góc chéo 45° hoặc chính diện để AI đo góc gập khuỷu tay và độ ổn định thân người.',
    m1: ['Góc khuỷu tay', 'Chuẩn: ≤ 75°'],
    m2: ['Độ ổn định thân', 'Chuẩn: < 18°']
  },
  ohp: {
    label: 'Mẫu Đẩy vai qua đầu (OHP)',
    mode: 'reps',
    tip: 'Đứng góc ngang hoặc chéo 45° để AI kiểm tra độ duỗi thẳng tay trên đỉnh và chống ưỡn lưng dưới.',
    m1: ['Góc khuỷu tay', 'Đỉnh: ≥ 160°'],
    m2: ['Độ nghiêng lưng', 'Chuẩn: < 18°']
  },
  raise: {
    label: 'Mẫu Dang vai (Lateral Raise)',
    mode: 'reps',
    tip: 'Đứng chính diện camera để AI đo góc nâng cánh tay ngang vai (~85°) và kiểm tra chống nhún vai.',
    m1: ['Góc nâng vai', 'Đỉnh: 75°–95°'],
    m2: ['Cân bằng hai vai', 'Chuẩn: < 10°']
  },
  curl: {
    label: 'Mẫu Cô lập Tay (Curl / Pushdown)',
    mode: 'reps',
    tip: 'Đứng góc ngang 90° để AI đo biên độ gập/duỗi khuỷu tay và kiểm tra bắp tay trên có bị vung ra trước không.',
    m1: ['Góc khuỷu tay', 'Biên độ đầy đủ'],
    m2: ['Độ vung bắp tay', 'Chuẩn: < 20°']
  },
  lunge: {
    label: 'Mẫu Chùng chân (Lunge / Split Squat)',
    mode: 'reps',
    tip: 'Đứng góc ngang 90°, bước chân lên trước để AI đo góc gối trước (~90°) và độ thẳng thân trên.',
    m1: ['Góc gối trước', 'Chuẩn: ≤ 100°'],
    m2: ['Độ thẳng thân', 'Chuẩn: < 25°']
  },
  plank: {
    label: 'Mẫu Giữ Core tĩnh (Plank / Bird Dog)',
    mode: 'hold',
    tip: 'Đặt máy ngang sàn góc 90°. AI tính thời gian thực tế bạn giữ được đường thẳng vai–hông–gót chuẩn.',
    m1: ['Độ thẳng thân', 'Chuẩn: 165°–192°'],
    m2: ['Lệch vai–khuỷu', 'Chuẩn: < 12%']
  },
  bridge: {
    label: 'Mẫu Đẩy hông / Nằm sàn (Bridge / Hip Thrust / Crunch)',
    mode: 'reps',
    tip: 'Quay góc ngang 90° tầm thấp để AI đo góc mở hông thẳng hàng vai – hông – gối ở đỉnh.',
    m1: ['Góc mở hông', 'Đỉnh: ≥ 162°'],
    m2: ['Kiểm soát thân', 'Chuẩn: ổn định']
  }
};

return { MUS, MUS_INFO, EX, AI_PATTERNS };
})();
