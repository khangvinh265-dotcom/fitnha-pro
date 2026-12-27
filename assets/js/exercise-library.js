/* Thư viện DK Fitness: vùng ưu tiên để lọc, tách khỏi nhóm cơ của mô hình 3D. */
(() => {
  const { EX, MUS } = window.FITNHA_DATA;
  const regions = {
    chest_upper: ['Ngực trên', 'Upper chest'],
    chest_mid: ['Ngực giữa', 'Mid chest'],
    chest_lower: ['Ngực dưới', 'Lower chest'],
    lats: ['Cơ xô (Lats)', 'Latissimus dorsi'],
    traps: ['Cơ thang (Traps)', 'Trapezius']
  };
  const groups = { chest: ['chest_upper', 'chest_mid', 'chest_lower'], back: ['lats', 'traps'] };
  const main = {
    chest_upper: ['incline_db_press'],
    chest_mid: ['pushup','diamond_pushup','bench_press','wall_pushup','incline_pushup','knee_pushup','db_bench_press','chest_press_machine','pec_deck','close_grip_bench'],
    chest_lower: ['dips','decline_press','cable_crossover'],
    lats: ['pullup','chinup','lat_pulldown','iliac_lat_pulldown','db_row'],
    traps: ['t_bar_row','barbell_row','seated_cable_row']
  };
  const regionalSecondary = {
    dip: ['chest_mid'], pike_pushup: ['chest_upper'], climber: ['chest_mid'],
    pullup: ['traps'], chinup: ['traps'], hanging_leg_raise: ['lats'],
    t_bar_row: ['lats'], barbell_row: ['lats'], seated_cable_row: ['lats'],
    deadlift: ['traps','lats'], rdl: ['traps','lats'], rear_delt_fly: ['traps']
  };
  const chestBack = new Set(Object.keys(groups));
  function primary(e) {
    return e.regions || e.pri.flatMap(k => groups[k] ? groups[k].filter(region => main[region].includes(e.id)) : [k]);
  }
  function secondary(e) {
    return (e.secondaryRegions || [...e.sec.filter(k => !chestBack.has(k)), ...(regionalSecondary[e.id] || [])]).filter(k => !primary(e).includes(k));
  }

  // Mỗi mục mới có hướng dẫn riêng. Không gắn mô hình/Camera của bài khác vào biến thể mới.
  const rows = [
    ['feet_elevated_pushup','Hít đất kê chân','Feet-Elevated Push-up',2,'Bục thấp chắc chắn','chest_upper','triceps shoulders abs','push','Đặt mũi chân lên bục; tay dưới hoặc hơi rộng hơn vai.','Giữ thân thẳng, hạ ngực giữa hai bàn tay rồi đẩy lên.','Võng thắt lưng|Hạ độ cao bục và siết mông.','Hít đất sàn','Dừng một nhịp ở đáy','Decline Push-up'],
    ['staggered_pushup','Hít đất lệch tay','Staggered Push-up',2,'Không cần dụng cụ','chest_mid','triceps shoulders abs','push','Đặt một tay hơi tiến trước tay còn lại.','Giữ hông vuông, hạ ngực chậm rồi đẩy lên; đổi tay sau mỗi hiệp.','Xoay hông theo tay|Giảm khoảng cách trước sau.','Hít đất sàn','Tăng độ lệch vừa phải','offset push-up'],
    ['archer_pushup','Hít đất cung thủ','Archer Push-up',3,'Không cần dụng cụ','chest_mid','triceps shoulders obliques','push','Chống tay rộng hơn vai, bàn chân tách vừa phải.','Dịch ngực về một tay và gập khuỷu bên đó; tay kia hỗ trợ, rồi đổi bên.','Dồn toàn bộ trọng lượng quá sớm|Giữ tay hỗ trợ hơi gập.','Cung thủ kê tay cao','Hít đất một tay có hỗ trợ',''],
    ['chest_dip_assisted','Nhún xà kép hỗ trợ, thiên ngực','Assisted Chest Dip',2,'Xà kép ổn định và dây hỗ trợ phù hợp','chest_lower','triceps shoulders','push','Giữ xà chắc, dùng hỗ trợ để kiểm soát đoạn hạ.','Nghiêng nhẹ thân về trước, hạ đến biên độ vai dễ chịu rồi đẩy lên.','Cố hạ sâu khi vai mất ổn định|Giảm biên độ và tăng hỗ trợ.','Giảm biên độ với nhiều hỗ trợ','Nhún xà kép không hỗ trợ','Band-Assisted Dip'],
    ['band_assisted_pullup','Kéo xà có dây hỗ trợ','Band-Assisted Pull-up',2,'Xà đơn cố định, dây kháng lực phù hợp','lats','biceps traps abs','pull','Cố định dây theo hướng dẫn nhà sản xuất; giữ một chân hoặc gối trong vòng dây.','Kéo khuỷu xuống sát sườn, lên đến mức kiểm soát rồi hạ chậm.','Dùng dây nảy để lấy đà|Dừng ngắn giữa các lần và kiểm tra dây trước khi tập.','Dùng hỗ trợ mạnh hơn','Kéo xà không hỗ trợ','Assisted Pull-up'],
    ['negative_pullup','Kéo xà pha hạ','Negative Pull-up',2,'Xà đơn cố định và bục chắc chắn','lats','biceps traps','pull','Bước lên bục để bắt đầu với cằm ngang hoặc trên xà, không nhảy.','Rời bục và duỗi tay có kiểm soát trong 3–5 giây; bước lên lại.','Rơi nhanh ở cuối|Rút ngắn thời gian hạ hoặc kê bục cao hơn.','Kéo xà có dây hỗ trợ','Kéo xà hoàn chỉnh','Eccentric Pull-up'],
    ['neutral_grip_pullup','Kéo xà tay cầm trung tính','Neutral-Grip Pull-up',2,'Xà có hai tay cầm song song','lats','biceps traps','pull','Nắm hai tay cầm, lòng bàn tay hướng vào nhau.','Kéo khuỷu xuống, giữ thân không đung đưa; trở về điểm treo có kiểm soát.','Rướn cằm|Dừng ở độ cao vẫn giữ được cổ trung tính.','Dùng dây hỗ trợ','Dừng một nhịp ở đỉnh','parallel grip pull-up'],
    ['inverted_row','Kéo người ngang dưới xà','Inverted Row',1,'Xà ngang thấp chịu lực','traps','lats biceps shoulders','pull','Nắm xà thấp, gối gập và gót bám sàn.','Kéo ngực về xà bằng cách đưa khuỷu về sau và khép bả vai; hạ từ từ.','Đẩy hông lên thay vì kéo|Giữ vai, hông và gối gần thành một đường.','Nâng xà cao hơn','Duỗi chân hoặc kê chân cao','Australian Pull-up, Bodyweight Row'],
    ['high_inverted_row','Kéo ngang khuỷu mở','Wide-Elbow Inverted Row',2,'Xà ngang thấp chịu lực','traps','shoulders biceps lats','pull','Nắm xà hơi rộng hơn vai, giữ hông thẳng.','Mở khuỷu vừa phải và kéo ngực trên về xà; hạ có kiểm soát.','Nhún vai sát tai|Giảm độ nghiêng và giữ cổ thư giãn.','Kéo người ngang gối gập','Tạm dừng khi bả vai khép','high inverted row'],
    ['prone_y_raise','Nằm sấp nâng tay chữ Y','Prone Y Raise',1,'Thảm tập','traps','shoulders','pull','Nằm sấp, tay duỗi chếch lên tạo chữ Y, ngón cái hướng lên.','Nâng tay khỏi sàn vài cm, giữ cổ và thân yên rồi hạ.','Ưỡn lưng để nâng cao|Giảm biên độ, giữ sườn gần thảm.','Nâng từng tay','Giữ nhẹ ở đỉnh 2 giây','lower trap raise'],
    ['prone_t_raise','Nằm sấp nâng tay chữ T','Prone T Raise',1,'Thảm tập','traps','shoulders','pull','Nằm sấp, hai tay dang ngang chữ T, trán tựa nhẹ.','Khép bả vai và nhấc tay nhẹ, rồi hạ chậm.','Ngẩng đầu hoặc vung tay|Nhìn xuống và nâng ít hơn.','Gập nhẹ khuỷu','Dừng 2 giây ở điểm nâng','middle trap raise'],
    ['scapular_pullup','Kéo bả vai trên xà','Scapular Pull-up',2,'Xà đơn cố định','traps','lats abs','pull','Treo trên xà với khuỷu thẳng nhưng không khóa cứng.','Không gập khuỷu: kéo vai xa tai để nâng thân nhẹ rồi thả chậm.','Biến thành một lần kéo xà|Giữ khuỷu ở cùng một góc.','Chống nhẹ chân lên bục','Giữ một nhịp ở điểm nâng','scap pull-up, active hang reps'],
    ['scapular_pushup','Hít đất bả vai','Scapular Push-up',1,'Thảm tập','shoulders','abs chest_mid','push','Vào tư thế plank cao, tay dưới vai và khuỷu duỗi.','Cho hai bả vai tiến gần nhau nhẹ, rồi đẩy sàn để tách bả vai.','Gập khuỷu hoặc võng lưng|Giảm biên độ hoặc tập chống gối.','Tập chống tường','Tập plank cao với nhịp chậm','push-up plus'],
    ['incline_pike_pushup','Hít đất chữ V kê tay','Hands-Elevated Pike Push-up',1,'Bục thấp không trượt','shoulders','triceps abs','push','Đặt tay lên bục, đẩy hông lên tạo chữ V ngược.','Gập khuỷu chếch nhẹ, hạ đầu về phía trước tay rồi đẩy lên.','Hạ đầu thẳng giữa hai cổ tay|Đưa đầu hơi ra trước để tạo thế chân kiềng.','Nâng mặt kê và giảm biên độ','Pike Push-up trên sàn','incline pike push-up'],
    ['hollow_hold','Giữ tư thế hollow','Hollow Body Hold',2,'Thảm tập','abs','obliques','core','Nằm ngửa, gập gối, thở ra để áp lưng dưới vào thảm.','Nhấc vai và duỗi chân đến độ cao vẫn giữ lưng dưới áp sàn; thở đều.','Lưng dưới bật lên|Thu gối về hoặc nâng chân cao hơn.','Tuck Hollow Hold','Duỗi tay qua đầu','hollow hold'],
    ['reverse_crunch','Gập bụng ngược','Reverse Crunch',1,'Thảm tập','abs','obliques','core','Nằm ngửa, nâng đùi gần thẳng đứng và gập gối.','Cuộn xương chậu để nhấc hông nhẹ khỏi sàn rồi hạ chậm.','Đá chân để lấy đà|Giữ góc gối và giảm biên độ.','Giảm độ nâng hông','Dừng một nhịp ở đỉnh',''],
    ['hanging_knee_raise','Nâng gối treo xà','Hanging Knee Raise',2,'Xà đơn cố định','abs','obliques lats','core','Treo người, siết nhẹ bụng để thân không lắc.','Kéo gối lên, cuộn nhẹ xương chậu rồi hạ chậm.','Đung đưa giữa các lần|Dừng lại ở đáy trước khi lặp.','Gập bụng ngược','Nâng chân thẳng treo xà',''],
    ['tuck_l_sit','Giữ chữ L co gối','Tuck L-Sit',2,'Hai thanh chống thấp ổn định','abs','triceps shoulders','core','Đặt tay lên thanh, chống thẳng tay và nâng hông nhẹ.','Co gối về phía ngực, nhấc chân nếu vẫn giữ được vai ổn định.','Nín thở hoặc đổ vai|Chạm nhẹ một bàn chân xuống sàn.','Nâng từng chân','Duỗi một chân rồi đổi bên','tuck sit'],
    ['bodyweight_stepup','Bước lên bục','Bodyweight Step-Up',1,'Bục thấp cố định','quads glutes','calves abs','legs','Đặt cả bàn chân lên một bục thấp chắc chắn.','Đạp bằng chân trên bục để đứng cao, sau đó bước xuống chậm.','Lấy đà bằng chân dưới|Giảm độ cao bục và chuyển lực vào chân trụ.','Bục thấp hơn, vịn nhẹ','Tạm dừng ở đỉnh','step up'],
    ['assisted_pistol','Squat một chân có hỗ trợ','Assisted Pistol Squat',3,'Điểm tựa vững hoặc dây treo chịu lực','quads glutes','abs calves','legs','Nắm điểm tựa, đứng một chân và đưa chân còn lại ra trước.','Gập hông và gối chân trụ, hạ trong tầm kiểm soát rồi đứng lên.','Gót nhấc hoặc đầu gối đổ vào|Giảm độ sâu và tăng hỗ trợ.','Ngồi xuống ghế cao bằng một chân','Bớt lực từ tay','pistol squat'],
    ['single_leg_bridge','Cầu mông một chân','Single-Leg Glute Bridge',2,'Thảm tập','glutes','hams abs','legs','Nằm ngửa gập gối, nhấc một chân khỏi sàn.','Đạp gót chân trụ, nâng hông ngang rồi hạ chậm.','Xoay hông về bên chân nhấc|Giảm biên độ và giữ hai bên hông cân.','Cầu mông hai chân','Dừng hai giây ở đỉnh','one leg bridge'],
    ['sliding_leg_curl','Cuốn đùi sau trượt gót','Sliding Hamstring Curl',2,'Sàn phẳng với đĩa trượt phù hợp','hams','glutes abs','legs','Nằm ngửa, gót chân trên đĩa trượt và nâng hông nhẹ.','Kéo gót về gần mông, sau đó duỗi chân từ từ khi vẫn giữ bụng chắc.','Hông rơi hoặc lưng ưỡn|Giảm tầm trượt.','Chỉ tập pha trượt ra','Trượt pha hạ bằng một chân','bodyweight leg curl'],
    ['single_leg_calf_raise','Nhón gót một chân','Single-Leg Calf Raise',1,'Tường hoặc điểm tựa vững','calves','abs','legs','Đứng một chân trên sàn, tay vịn nhẹ để giữ thăng bằng.','Nhón gót thẳng lên, dừng ngắn rồi hạ chậm.','Lắc cổ chân ra ngoài|Giảm biên độ và phân lực trước bàn chân.','Nhón gót hai chân','Hạ gót trong 3 giây','one leg calf raise'],
    ['cossack_squat','Squat ngang Cossack','Cossack Squat',2,'Không cần dụng cụ','quads glutes','hams abs','legs','Đứng rộng, dồn trọng lượng sang một bên.','Gập gối chân trụ, chân còn lại duỗi; đẩy về giữa rồi đổi bên.','Gót chân trụ nhấc lên|Giảm độ sâu hoặc vịn điểm tựa.','Chùng chân ngang nông','Dừng một nhịp ở đáy','side squat']
  ];
  const category = e => primary(e).some(k => regions[k]) ? (e.pat === 'push' ? 'Đẩy' : e.pat === 'pull' ? 'Kéo' : e.cat) : e.cat;
  const label = k => regions[k]?.[0] || MUS[k] || k;
  const baseKey = k => k.startsWith('chest_') ? 'chest' : ['lats','traps'].includes(k) ? 'back' : k;
  for (const [id,name,en,lvl,equip,p,s,pat,setup,move,err,easy,hard,aliases] of rows) {
    const pri = p.split(' '), sec = s.split(' ');
    const [e,f] = err.split('|');
    const isHold = ['hollow_hold','tuck_l_sit'].includes(id);
    const side = ['staggered_pushup','archer_pushup','bodyweight_stepup','assisted_pistol','single_leg_bridge','single_leg_calf_raise','cossack_squat'].includes(id);
    const base = isHold ? [10,15,25] : lvl === 3 ? [3,5,8] : lvl === 2 ? [5,8,12] : [6,10,15];
    const dose = base.map(value => `2 × ${value}${isHold ? ' giây' : ' lần'}${side ? ' mỗi bên' : ''}`);
    EX.push({
      id, mode:'calisthenics', name, en, lvl, equip, cat:({push:'Đẩy',pull:'Kéo',core:'Core',legs:'Thân dưới'})[pat], pat,
      pri:[...new Set(pri.map(baseKey))], sec:[...new Set(sec.map(baseKey))],
      regions:pri, secondaryRegions:sec, calisthenicsVariant:true,
      aliases:aliases ? aliases.split(', ') : [], kind:isHold ? 'time' : 'reps', side, base, met:3.5, tempo:isHold ? 'Giữ tĩnh' : id === 'negative_pullup' ? '0-0-4-0' : '2-1-2-0',
      checks:{head:'Giữ cổ tự nhiên, không rướn cằm.',torso:move,hip:'Giữ hông ổn định theo tư thế của bài.',base:setup},
      steps:[setup,move], err:[{e,f}], easy, hard, dose,
      breath:isHold ? 'Thở đều khi giữ tư thế.' : id === 'negative_pullup' ? 'Thở đều, không nín thở trong pha hạ.' : 'Thở ra khi dùng lực, hít vào khi trở về.'
    });
  }


  // Studio 12: new machine/cable movements have text guidance only, not borrowed 3D.
  const guided = [
    {id:'incline_chest_press_machine', name:'Đẩy ngực trên bằng máy nghiêng', en:'Incline Chest Press Machine', equip:'Máy đẩy ngực nghiêng', cat:'Thân trên · Ngực trên', pri:['chest'], sec:['shoulders','triceps'], regions:['chest_upper'], steps:['Chỉnh ghế để tay cầm ngang ngực trên; giữ lưng và mông tựa đệm.','Đẩy tay cầm lên và ra trước, rồi hạ có kiểm soát trong biên độ thoải mái.'], err:[{e:'Nhún vai hoặc rời lưng khỏi ghế',f:'Giảm tạ, giữ vai ổn định.'}], easy:'Giảm mức tạ.', hard:'Tăng tải từ từ khi kiểm soát tốt.', aliases:['Incline Machine Press']},
    {id:'shoulder_press_machine', name:'Đẩy vai bằng máy', en:'Machine Shoulder Press', equip:'Máy đẩy vai', cat:'Thân trên · Vai trước', pri:['shoulders'], sec:['triceps'], regions:['shoulders'], steps:['Chỉnh ghế để tay cầm ngang vai, tựa lưng, đặt chân chắc trên sàn.','Đẩy lên có kiểm soát, không khóa giật khuỷu; hạ về ngang vai.'], err:[{e:'Ưỡn lưng hoặc nhún vai',f:'Giảm tạ và giữ thân ổn định.'}], easy:'Giảm mức tạ.', hard:'Tăng tải từ từ.', aliases:['Seated Shoulder Press Machine']},
    {id:'cable_overhead_triceps', name:'Duỗi tay sau qua đầu bằng cáp', en:'Cable Overhead Triceps Extension', equip:'Máy cáp và dây thừng', cat:'Thân trên · Tay sau', pri:['triceps'], sec:['abs'], regions:['triceps'], steps:['Quay lưng về máy, cầm dây thừng, bước tới và đưa cánh tay lên gần tai; chọn mức tạ nhẹ.','Giữ cánh tay trên ổn định, duỗi khuỷu tay ra trước/trên đầu, sau đó gập khuỷu có kiểm soát.'], err:[{e:'Xòe khuỷu hoặc ưỡn lưng',f:'Giảm tải, gồng nhẹ bụng và giữ khuỷu trong biên độ dễ chịu.'}], easy:'Giảm mức tạ cáp.', hard:'Tăng tải từ từ.', aliases:['Overhead Rope Extension','Overhead Cable Rope Triceps Extension']},

    {id:'close_grip_lat_pulldown', name:'Kéo xô tay hẹp', en:'Close-Grip Lat Pulldown', equip:'Máy kéo xô, tay cầm chữ V hoặc tay cầm trung tính', cat:'Thân trên · Xô', pat:'pull', pri:['back'], sec:['biceps'], regions:['lats'], steps:['Chỉnh đệm đùi, ngồi chắc và nắm tay cầm hẹp bằng hai tay.','Kéo khuỷu xuống gần sườn, đưa tay cầm về phía ngực trên, rồi duỗi tay trở lại có kiểm soát.'], err:[{e:'Ngả người quá sâu hoặc giật tạ',f:'Giảm tải, giữ thân ổn định và không kéo ra sau gáy.'}], easy:'Dùng mức tạ nhẹ.', hard:'Tăng tải từ từ.', aliases:['V-Bar Lat Pulldown','Neutral Grip Lat Pulldown','Narrow Grip Lat Pulldown']},
    {id:'chest_supported_tbar_row', name:'Kéo T-bar có đệm tựa ngực', en:'Chest-Supported T-Bar Row', equip:'Máy T-bar Row có đệm ngực', cat:'Thân trên · Lưng giữa', pat:'pull', pri:['back'], sec:['biceps','shoulders'], regions:['traps'], secondaryRegions:['lats','biceps','shoulders'], steps:['Chỉnh đệm, tựa ngực, đặt chân chắc và nắm tay cầm.','Kéo khuỷu về sau, giữ ngực trên đệm; duỗi tay từ từ mà không thả rơi tạ.'], err:[{e:'Nhún vai hoặc nhấc ngực khỏi đệm',f:'Giảm tải, kéo có kiểm soát.'}], easy:'Dùng mức tạ nhẹ.', hard:'Tăng tải từ từ.', aliases:['Supported T-Bar Row']},
    {id:'reverse_pec_deck', name:'Bay vai sau bằng máy ép ngược', en:'Reverse Pec Deck Fly', equip:'Máy Pec Deck chỉnh chế độ ép ngược', cat:'Thân trên · Vai sau', pat:'pull', pri:['shoulders'], sec:['back'], regions:['shoulders'], secondaryRegions:['traps'], steps:['Ngồi quay mặt vào đệm, điều chỉnh tay cầm gần ngang vai và giữ khuỷu cong nhẹ.','Dang hai tay ra sau trong biên độ thoải mái rồi khép trở lại chậm.'], err:[{e:'Nhún vai hoặc vung thân',f:'Giảm tải, giữ thân ổn định.'}], easy:'Dùng mức tạ nhẹ.', hard:'Tăng tải từ từ.', aliases:['Machine Reverse Fly','Rear Delt Machine Fly']},
    {id:'incline_db_y_raise', name:'Nâng tạ chữ Y trên ghế nghiêng', en:'Incline Dumbbell Y Raise', equip:'Ghế nghiêng và tạ đơn nhẹ', cat:'Thân trên · Cơ thang dưới', pat:'pull', pri:['back'], sec:['shoulders'], regions:['traps'], secondaryRegions:['shoulders'], steps:['Nằm sấp trên ghế nghiêng, chân vững, cầm tạ rất nhẹ, ngón cái hướng lên.','Nâng hai tay chéo về trước tạo chữ Y; giữ cổ dài, không nhún vai hoặc ưỡn lưng.','Dừng trong biên độ thoải mái rồi hạ chậm. Ưu tiên kiểm soát bả vai, không cần nâng tạ nặng.'], err:[{e:'Nhún vai hoặc tạ quá nặng',f:'Giảm tạ và biên độ, giữ ngực tựa ghế.'}], easy:'Prone Y Raise không tạ.', hard:'Tăng tải rất nhẹ sau khi kiểm soát tốt.', aliases:['Incline Y Raise','Dumbbell Y Raise','Lower Trap Y Raise','Trap Y Raise']},
    {id:'decline_chest_press_machine', name:'Đẩy ngực dưới bằng máy', en:'Decline Chest Press Machine', equip:'Máy đẩy ngực nghiêng xuống', cat:'Thân trên · Ngực dưới', pat:'push', pri:['chest'], sec:['triceps','shoulders'], regions:['chest_lower'], steps:['Chỉnh ghế và tay cầm theo máy, tựa lưng và mông vào đệm, đặt chân chắc.','Đẩy tay cầm theo quỹ đạo máy hướng về phía ngực dưới; không khóa giật khuỷu.','Hạ chậm trong biên độ vai dễ chịu, giữ thân ổn định và không thả rơi tạ.'], err:[{e:'Rời lưng khỏi đệm hoặc hạ quá sâu gây cấn vai',f:'Giảm mức tạ, chỉnh ghế và giảm biên độ.'}], easy:'Chọn tải nhẹ, kiểm soát chuyển động.', hard:'Tăng mức tạ từ từ.', aliases:['Decline Machine Press','Machine Decline Press','Lower Chest Press Machine']},
  ];
  for(const e of guided) EX.push({...e,mode:'gym',lvl:1,pat:e.pat||'push',kind:'reps',base:[8,12,15],dose:['1–2 × 8','2–3 × 12','2–3 × 15'],met:3.8,tempo:'2-1-2-0',guideOnly:true,plannerReady:true,checks:{head:'Giữ cổ trung tính.',torso:'Giữ thân ổn định.',hip:'Không dùng đà.',base:e.steps[0]},breath:'Thở ra khi dùng lực, hít vào lúc trở về.'});
  Object.assign(EX.find(e => e.id === 'rear_delt_fly'), {aliases:['Reverse Dumbbell Fly','Reverse Fly','Rear Delt Fly']});
  Object.assign(EX.find(e => e.id === 'cable_crossover'), {en:'High-to-Low Cable Fly', aliases:['Cable Chest Fly','Cable Crossover','High to Low Cable Crossover']});
  Object.assign(EX.find(e => e.id === 'lateral_raise'), { en:'Dumbbell Lateral Raise' });
  const norm = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const searchIndex = new Map(EX.map(e => {
    const names = [e.name,e.en,...(e.aliases || []),...(window.DK_SEARCH_NAMES?.[e.id] || [])].map(norm);
    const primaryGroups = primary(e);
    const tags = primaryGroups.flatMap(k => [label(k),regions[k]?.[1],...Object.keys(groups).filter(parent => groups[parent].includes(k)).map(parent => MUS[parent])]);
    return [e.id,{ names, fields:[...names,...[e.id,e.cat,e.equip,e.mode,...tags].map(norm)] }];
  }));
  function matches(e,key) {
    const p = primary(e);
    if (key === 'all') return true;
    if (key === 'cardio') return e.cat.startsWith('Cardio');
    if (groups[key]) return groups[key].some(k => p.includes(k));
    return p.includes(key);
  }
  function list(mode, filter, query) {
    const q = norm(query), tokens = q.split(' '), compact = q.replace(/ /g,'');
    const candidates = EX.filter(e => (mode === 'all' || (mode === 'beginner' ? e.lvl === 1 : mode === e.mode)) && matches(e,filter));
    if (!q) return candidates;
    return candidates.map(e => {
      const {names,fields} = searchIndex.get(e.id);
      const score = names.some(x => x === q || x.replace(/ /g,'') === compact) ? 4
        : names.some(x => x.startsWith(q) || x.replace(/ /g,'').includes(compact)) ? 3
        : fields.some(x => x.replace(/ /g,'').includes(compact)) ? 2
        : tokens.every(t => fields.some(x => x.includes(t))) ? 1 : 0;
      return {e,score};
    }).filter(x => x.score).sort((a,b) => b.score-a.score).map(x => x.e);
  }

  window.DK_EXERCISE_LIBRARY = { regions, groups, primary, secondary, label, category, list };
})();
