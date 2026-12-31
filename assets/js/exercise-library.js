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
  for(const e of guided) EX.push({...e,mode:'gym',lvl:1,pat:e.pat||'push',kind:'reps',base:[8,12,15],dose:['1–2 × 8','2–3 × 12','2–3 × 15'],met:3.8,tempo:'2-1-2-0',manualOnly:true,plannerReady:true,checks:{head:'Giữ cổ trung tính.',torso:'Giữ thân ổn định.',hip:'Không dùng đà.',base:e.steps[0]},breath:'Thở ra khi dùng lực, hít vào lúc trở về.'});
  Object.assign(EX.find(e => e.id === 'rear_delt_fly'), {aliases:['Reverse Dumbbell Fly','Reverse Fly','Rear Delt Fly']});
  Object.assign(EX.find(e => e.id === 'lateral_raise'), { en:'Dumbbell Lateral Raise' });
  // Studio 13. These are distinct written movements, never proxies for an interactive clip.
  // The first muscle is the intended emphasis. split regions are only for the library UI.
  const byId=new Map(EX.map(e=>[e.id,e]));
  function aliasesFor(id,...names) {
    const e=byId.get(id);
    e.aliases=[...new Set([...(e.aliases||[]),...names])];
  }
  aliasesFor('squat','Squat','Squat không tạ');
  aliasesFor('pushup','Push-Up','Hít đất','Chống đẩy');
  aliasesFor('dips','Chest Dip','Bodyweight Chest Dip','Nhúng xà kép thiên ngực');
  aliasesFor('lunge','Lunge','Split Squat','Static Lunge','Stationary Lunge','Chùng chân tại chỗ');
  aliasesFor('bulgarian_split','Rear-Foot-Elevated Split Squat','Chùng chân kê chân sau');
  aliasesFor('pec_deck','Pec Deck Fly','Peck Deck Fly');
  aliasesFor('goblet_squat','Goblet Squat');
  aliasesFor('incline_pushup','Incline Push-Up');
  aliasesFor('barbell_squat','Back Squat');
  aliasesFor('chest_press_machine','Chest Press Machine');
  Object.assign(byId.get('cable_crossover'),{
    name:'Ép ngực cáp từ cao xuống thấp',en:'High-to-Low Cable Fly',
    aliases:['High to Low Cable Crossover','High Cable Fly','Ép ngực cáp cao xuống thấp']
  });
  // Cues for movements with similar equipment are shared; setup and execution are per variation.
  const forms={
    press:['Đẩy','push','Giữ gáy thẳng tự nhiên.','Giữ vai ổn định, không nhô vai về trước.','Giữ mông tựa chắc, không hất hông.','Hít vào khi hạ, thở ra khi đẩy.'],
    fly:['Ép ngực','push','Thả lỏng cổ, không rướn cằm.','Giữ khuỷu hơi cong trong suốt cung tay.','Giữ thân vững, tránh ưỡn lưng.','Hít vào khi mở tay, thở ra khi khép.'],
    stand:['Đẩy','push','Giữ đầu thẳng với lưng.','Không nhún vai khi dùng lực.','Giữ xương sườn thẳng trên hông, tránh vặn người.','Thở ra khi đẩy, hít vào khi thu tay.'],
    pushup:['Hít đất','push','Nhìn xuống sàn, cổ thẳng.','Để bả vai di chuyển tự nhiên.','Giữ vai, hông và chân thành một đường.','Hít vào khi hạ ngực, thở ra khi đẩy sàn.'],
    dip:['Xà kép','push','Không rướn đầu qua trước.','Tránh nhún vai sát tai.','Giữ chân yên, tránh lấy đà.','Hít vào khi hạ người, thở ra khi đẩy lên.'],
    pull:['Kéo','pull','Giữ đầu tựa nhẹ, tránh gập cổ.','Di chuyển từ khớp vai, giữ góc khuỷu ổn định.','Không nâng sườn để kéo tay ra xa hơn.','Thở ra khi kéo, hít vào khi đưa tay trở lại.'],
    rotate:['Vai · Chóp xoay','pull','Nhìn thẳng, giữ cổ thư giãn.','Thả lỏng vai, giữ khuỷu gần sườn.','Giữ ngực và hông hướng thẳng về trước.','Thở ra khi xoay vào, hít vào khi trở lại.'],
    cardio:['Cardio · Toàn thân','cardio','Giữ cổ thẳng khi chống tay.','Đỡ thân bằng hai tay vững khi bật chân.','Siết nhẹ bụng để giữ hông ổn định khi duỗi chân.','Thở liên tục, không nín thở.'],
    legs:['Thân dưới','legs','Nhìn về trước theo hướng thân.','Giữ lưng ở tư thế tự nhiên, không gập người đột ngột.','Gập hông và gối phối hợp, giữ gối cùng hướng mũi chân.','Hít vào khi hạ người, thở ra khi đứng lên.'],
    lunge:['Thân dưới','legs','Giữ cổ theo trục lưng.','Giữ vai cân bằng hai bên.','Giữ chậu ổn định và gối chân trụ theo hướng mũi chân.','Hít vào khi hạ gối, thở ra khi đạp chân trụ.']
  };
  const rack='Tạ đòn, ghế phẳng và giá có thanh an toàn';
  const dbBench='Ghế phẳng và hai tạ đơn';
  const dual='Máy cáp đôi và hai tay cầm';
  const squatRack='Tạ đòn và giá squat có thanh an toàn';
  const bw='Không cần dụng cụ';
  const bar='Landmine cố định và tạ đòn';
  const light='Thử không tải hoặc dùng mức nhẹ hơn.';
  const chest='triceps shoulders';
  const thigh='quads glutes';
  const legHelp='hams calves abs';
  function guide(id,name,en,form,equip,level,target,support,setup,move,error,correction,options={}){
    const [cat,pat,head,torso,hip,breath]=forms[form];
    const {side=false,mode='gym',aliases=[],tempo='2-1-2-0',easy=light,hard='Giữ đúng kỹ thuật khi tăng nhẹ lực cản.'}=options;
    const regions=target.split(' '), secondaryRegions=support.split(' ');
    const base=options.base||(level===3?[3,5,6]:[6,8,10]);
    const dose=base.map((value,index)=>level===3&&index===0?'Chọn bài dễ hơn':(index===0?'1':'2')+' × '+value+' lần'+(side?' mỗi bên':''));
    EX.push({
      id,name,en,mode,equip,lvl:level,cat,pat,regions,secondaryRegions,pri:regions.map(baseKey),sec:secondaryRegions.map(baseKey),
      manualOnly:true,plannerReady:false,kind:'reps',side,tempo,met:3.5,base,dose,
      checks:{head,torso,hip,base:setup},steps:[setup,move],err:[{e:error,f:correction}],
      easy,hard,aliases,breath
    });
  }
  guide('pause_bench_press','Đẩy ngực tạ đòn dừng ở đáy','Pause Bench Press','press',rack,2,'chest_mid',chest,
    'Đặt chốt an toàn, tựa bả vai vào ghế và giữ chân vững. Có người hỗ trợ khi đưa đòn ra.',
    'Hạ đòn chạm nhẹ ngực, giữ yên một nhịp khi cơ còn căng, rồi đẩy lên trên vai.',
    'Thả lỏng hoặc nảy đòn trên ngực','Giảm tải và giữ lực đều suốt nhịp dừng.',{aliases:['Paused Bench Press','Pause Barbell Bench Press']});
  guide('larsen_press','Đẩy ngực Larsen duỗi chân','Larsen Press','press',rack,3,'chest_mid','triceps shoulders abs',
    'Giảm tải so với đẩy ghế thường, chỉnh chốt chặn và nhờ người đỡ đòn. Duỗi chân không chạm sàn.',
    'Giữ lưng trên và mông tựa ghế. Hạ đòn về ngực rồi đẩy thẳng lên mà không dùng lực chân.',
    'Đảo người trên ghế','Đặt lại chân xuống sàn và chuyển sang đẩy ghế thường.',{easy:'Đẩy ngực tạ đòn với cả hai bàn chân trên sàn.',aliases:['Larsen Bench Press']});
  guide('reverse_grip_bench_press','Đẩy ngực tạ đòn tay ngửa','Reverse-Grip Bench Press','press',rack,3,'chest_upper',chest,
    'Chỉnh chốt chặn và nhờ người hỗ trợ nhấc, trả đòn. Nắm ngửa chắc bằng cả ngón cái, thử với thanh rất nhẹ.',
    'Giữ cổ tay ổn định, khuỷu gần sườn. Hạ về phần dưới xương ức rồi đẩy lên trên vai.',
    'Cổ tay gập ngược hoặc tuột thanh','Dừng, nhờ đỡ và trả đòn vào giá. Đổi sang cách nắm thông thường nếu khó giữ.',{easy:'Đẩy ngực tay sấp trên ghế phẳng.',aliases:['Underhand Bench Press']});
  guide('dumbbell_fly','Ép ngực tạ đơn ghế phẳng','Dumbbell Fly','fly',dbBench,2,'chest_mid','shoulders biceps',
    'Nằm ngửa trên ghế phẳng, hai tạ nhẹ ở trên ngực, hai lòng bàn tay đối diện.',
    'Mở tay thành vòng cung đến khi cánh tay ngang thân hoặc sớm hơn nếu thấy căng, rồi khép về trên ngực.',
    'Gập khuỷu nhiều như đẩy ngực','Giảm tải, giữ một độ cong khuỷu nhỏ và đều.',{aliases:['Flat Dumbbell Fly','Dumbbell Flyes','Dumbbell Chest Fly','Bay ngực tạ đơn']});
  guide('incline_dumbbell_fly','Ép ngực trên tạ đơn ghế dốc','Incline Dumbbell Fly','fly','Ghế dốc lên và hai tạ đơn',2,'chest_upper','shoulders biceps',
    'Chỉnh ghế hơi dốc lên, lưng tựa đệm. Đưa tạ nhẹ lên trên ngực trên, lòng bàn tay hướng vào nhau.',
    'Mở hai tay sang hai bên trong tầm vai thoải mái. Khép tạ theo cung tròn về trên ngực trên.',
    'Tạ trôi lên quá đầu','Giảm độ dốc và hướng tạ về trên ngực.',{aliases:['Incline Dumbbell Flyes','Incline DB Fly']});
  guide('cable_fly','Ép ngực cáp ngang','Cable Fly','fly',dual,2,'chest_mid','shoulders abs',
    'Đặt hai ròng rọc ngang ngực. Đứng chân trước chân sau giữa hai cáp, mỗi tay cầm một bên.',
    'Khép hai tay theo đường ngang đến khi hai tay gặp nhau trước ngực rồi mở chậm về ngang thân.',
    'Ròng rọc lệch độ cao','Chỉnh hai bên ngang nhau và giữ cùng đường đi.',{aliases:['Chest Height Cable Fly','Horizontal Cable Fly','Mid Cable Fly','Cable Chest Fly','Cable Fly ngang','Ép ngực dây cáp ngang']});
  guide('low_to_high_cable_fly','Ép ngực cáp từ thấp lên cao','Low-to-High Cable Fly','fly',dual,2,'chest_upper','shoulders abs',
    'Hạ hai ròng rọc xuống thấp. Đứng hơi tiến về trước, hai tay ở hai bên hông.',
    'Khép tay theo hai cung chéo lên đến trước ngực trên, rồi mở dần xuống cạnh hông.',
    'Ngả lưng để nâng tay quá cao','Giảm tải, dừng hai tay trước ngực trên.',{aliases:['Low Cable Fly','Low to High Cable Crossover']});
  guide('barbell_floor_press','Đẩy ngực tạ đòn trên sàn','Barbell Floor Press','press','Tạ đòn, giá thấp có chốt chặn và thảm',2,'chest_mid',chest,
    'Nằm ngửa trong giá, co gối, nhờ người hỗ trợ đưa đòn ra trên vai. Kiểm tra chốt an toàn trước khi tập.',
    'Hạ đòn cho tới khi mặt sau hai cánh tay tựa nhẹ sàn, dừng rồi đẩy lên.',
    'Nện khuỷu xuống sàn','Hãm đòn trước khi cánh tay chạm sàn.',{aliases:['Floor Press']});
  guide('smith_bench_press','Đẩy ngực phẳng máy Smith','Smith Machine Bench Press','press','Máy Smith và ghế phẳng',2,'chest_mid',chest,
    'Đặt ghế sao cho thanh về ngang ngực khi hạ. Chỉnh chốt chặn và thử cơ cấu gài móc khi chưa thêm bánh tạ.',
    'Mở móc, hạ thanh theo ray trong tầm kiểm soát. Đẩy lên rồi gài chắc cả hai móc khi kết thúc.',
    'Thanh trượt về phía cổ','Gài đòn vào móc và chỉnh lại vị trí ghế.',{aliases:['Smith Bench Press','Smith Machine Flat Press']});
  guide('smith_incline_press','Đẩy ngực trên máy Smith','Smith Machine Incline Press','press','Máy Smith và ghế dốc lên',2,'chest_upper',chest,
    'Đặt ghế dốc nhẹ để thanh đi về ngực trên. Cài chốt chặn và thử đường ray khi chưa thêm tải.',
    'Tựa lưng vào đệm, mở móc. Hạ đòn về ngực trên, đẩy theo ray và gài móc cuối hiệp.',
    'Nhún vai về tai khi đẩy','Giảm độ dốc và chỉnh ghế để cẳng tay gần thẳng đứng.',{aliases:['Incline Smith Machine Press','Smith Machine Incline Bench Press']});
  guide('smith_decline_press','Đẩy ngực dưới máy Smith','Smith Machine Decline Press','press','Máy Smith và ghế dốc xuống có đệm giữ chân',3,'chest_lower',chest,
    'Gài chân vào đệm, căn ghế sao cho thanh về ngực dưới. Đặt chốt an toàn và nhờ người hỗ trợ.',
    'Mở móc, hạ có kiểm soát về ngực dưới rồi đẩy lên. Gài chắc móc trước khi rời ghế.',
    'Trượt người trên đệm','Ngừng hiệp, kiểm tra lại móc chân và độ dốc.',{aliases:['Decline Smith Machine Press','Smith Machine Decline Bench Press']});
  guide('db_floor_press','Đẩy ngực hai tạ đơn trên sàn','Dumbbell Floor Press','press','Hai tạ đơn và thảm',2,'chest_mid',chest,
    'Nằm ngửa, gối co và hai chân đặt chắc. Giữ hai tạ trên ngực với cổ tay nằm trên khuỷu.',
    'Hạ đến khi cánh tay trên chạm nhẹ thảm. Đẩy hai tạ lên đều nhau rồi lặp lại.',
    'Bật tạ nhờ lực nảy từ sàn','Chạm thảm thật nhẹ và dừng một nhịp trước khi đẩy.',{aliases:['DB Floor Press','Đẩy ngực tạ đơn trên sàn']});
  guide('single_arm_db_bench_press','Đẩy ngực tạ đơn một tay','Single-Arm Dumbbell Bench Press','press','Ghế phẳng và một tạ đơn',2,'chest_mid','triceps shoulders obliques',
    'Tựa lưng trên ghế, chân mở vững. Dùng hai tay đưa tạ lên rồi giữ một tay trên vai bên tập.',
    'Hạ tạ bên ngực, đẩy lên trong khi hai vai vẫn tựa ghế. Đổi bên sau khi hoàn thành một lượt.',
    'Thân xoay về phía tạ','Chọn tạ nhẹ hơn và giữ đều áp lực hai bàn chân.',{side:true,aliases:['One Arm Dumbbell Bench Press']});
  guide('alternating_db_bench_press','Đẩy ngực tạ đơn luân phiên','Alternating Dumbbell Bench Press','press',dbBench,2,'chest_mid','triceps shoulders obliques',
    'Nằm trên ghế, hai chân bám sàn. Giữ cả hai tạ ở vị trí trên vai.',
    'Giữ yên một tạ, hạ và đẩy tạ bên kia. Trở về vị trí trên rồi đổi bên.',
    'Hạ cả hai tạ cùng lúc','Đợi một tay đẩy xong trước khi hạ tay kia.',{side:true,aliases:['Alternating DB Press']});
  guide('neutral_grip_db_press','Đẩy ngực tạ đơn tay trung tính','Neutral-Grip Dumbbell Press','press',dbBench,2,'chest_mid',chest,
    'Nằm trên ghế, nâng hai tạ song song, lòng bàn tay đối diện nhau.',
    'Hạ tạ hai bên ngực với khuỷu hơi khép. Đẩy thẳng tạ lên, giữ nguyên hướng bàn tay.',
    'Xoay cổ tay khi gần đỉnh','Giảm tạ và giữ hai cán song song.',{aliases:['Neutral Grip Dumbbell Bench Press','Hammer Grip Bench Press']});
  guide('dumbbell_squeeze_press','Đẩy ngực ép sát hai tạ đơn','Dumbbell Squeeze Press','press','Ghế phẳng và đôi tạ đơn lục giác',2,'chest_mid',chest,
    'Nằm ngửa, hai tay cầm song song, áp hai mặt phẳng của tạ vào nhau phía trên ngực.',
    'Duy trì lực ép nhẹ giữa hai tạ khi hạ về giữa ngực và đẩy trở lên.',
    'Hai quả tạ trượt chồng lên nhau','Đổi sang tạ nhẹ có mặt tiếp xúc phẳng hoặc đẩy tay trung tính.',{aliases:['Hex Press','Dumbbell Crush Press']});
  guide('single_arm_cable_chest_press','Đẩy ngực cáp một tay','Single-Arm Cable Chest Press','stand','Máy cáp và một tay cầm',2,'chest_mid','triceps shoulders obliques',
    'Đứng quay lưng về ròng rọc ngang ngực, chân so le. Đặt tay cầm cạnh ngực.',
    'Đẩy tay thẳng ra trước rồi thu về, không để dây kéo vai xoay theo. Lặp lại bên kia.',
    'Vặn cả thân theo tay','Nhẹ tải, giữ hai hông hướng ra trước.',{side:true,aliases:['One Arm Cable Press']});
  guide('incline_cable_press','Đẩy ngực trên với cáp trên ghế dốc','Incline Cable Press','press','Ghế dốc lên và máy cáp đôi',2,'chest_upper',chest,
    'Đặt ghế dốc lên giữa hai ròng rọc thấp. Tựa lưng, đưa hai tay cầm sát ngực trên.',
    'Duỗi khuỷu đẩy hai tay lên phía trên ngực, rồi gập khuỷu để thu cáp chậm.',
    'Khép tay theo vòng cung thay vì đẩy','Giữ tay cầm thẳng hàng với khuỷu khi hạ.',{aliases:['Incline Cable Chest Press','Cable Incline Bench Press']});
  guide('decline_cable_press','Đẩy ngực dưới với cáp trên ghế dốc xuống','Decline Cable Press','press','Máy cáp đôi và ghế dốc xuống có đệm giữ chân',3,'chest_lower',chest,
    'Đặt ghế giữa hai cáp thấp. Cố định chân, nhờ người trao tay cầm và giữ hai tay ngang ngực dưới.',
    'Đẩy hai tay cầm lên trên phần ngực dưới. Gập khuỷu để đưa tay về hai bên ngực từ từ.',
    'Trượt trên ghế khi kéo cáp','Trả tay cầm với hỗ trợ và chỉnh lại đệm giữ chân.',{aliases:['Decline Cable Chest Press','Cable Decline Bench Press']});
  guide('single_arm_cable_fly','Ép ngực cáp ngang một tay','Single-Arm Cable Fly','fly','Máy cáp và một tay cầm',2,'chest_mid','shoulders obliques',
    'Đặt tay cầm ngang ngực. Đứng chếch trước ròng rọc, chân so le và khuỷu hơi cong.',
    'Đưa tay theo vòng cung ngang về giữa ngực. Giữ lồng ngực hướng trước khi mở lại rồi đổi bên.',
    'Nghiêng người để kéo thêm','Giảm lực cản và rút ngắn cung tay.',{side:true,aliases:['One-Arm Cable Fly','Unilateral Cable Fly']});
  guide('incline_cable_fly','Ép ngực cáp trên ghế dốc lên','Incline Cable Fly','fly','Máy cáp đôi và ghế dốc lên',2,'chest_upper','shoulders biceps',
    'Đặt ghế dốc lên giữa hai cáp thấp. Tựa lưng, cầm hai tay nắm với khuỷu hơi gập.',
    'Khép hai tay thành hình vòng cung phía trên ngực trên. Mở chậm đến tầm vai dễ chịu.',
    'Dùng đà nhấc lưng khỏi ghế','Giảm tải và giữ lưng tựa đệm.',{aliases:['Cable Incline Fly','Incline Cable Flyes']});
  guide('decline_cable_fly','Ép ngực cáp trên ghế dốc xuống','Decline Cable Fly','fly','Máy cáp đôi và ghế dốc xuống có đệm giữ chân',3,'chest_lower','shoulders biceps',
    'Nằm giữa hai cáp thấp, giữ chân trong đệm và nhờ người trao hai tay cầm.',
    'Giữ góc khuỷu, khép tay trên ngực dưới rồi mở lại từ từ. Nhờ hỗ trợ trả cáp cuối hiệp.',
    'Kéo khuỷu sâu quá mặt ghế','Giảm biên độ, dừng trước khi vai căng khó chịu.',{aliases:['Cable Decline Fly','Decline Cable Flyes']});
  guide('cable_crossover_horizontal','Ép ngực cáp ngang bắt chéo','Cable Crossover','fly',dual,2,'chest_mid','shoulders abs',
    'Chỉnh ròng rọc ngang ngực, tiến lên một bước, hai khuỷu mềm và hai chân so le.',
    'Ép ngang trước ngực, cho hai bàn tay đi qua nhau một chút. Mở tay chậm, đổi tay ở trên mỗi lần.',
    'Bắt chéo quá xa khiến vai cuộn vào trong','Thu ngắn đoạn cuối hoặc dừng khi hai tay gặp nhau.',{aliases:['Horizontal Cable Crossover','Mid Cable Crossover','Cable Crossover ngang']});
  guide('single_arm_landmine_press','Đẩy đòn neo một tay','Single-Arm Landmine Press','stand',bar,2,'shoulders','triceps chest_upper obliques',
    'Kiểm tra khớp neo. Đứng đối diện điểm neo, chân so le, đầu đòn tựa trong bàn tay cạnh vai.',
    'Đẩy đòn chéo lên trước theo vòng cung, để bả vai chuyển động tự nhiên rồi hạ về vai. Đổi bên.',
    'Xoay ngực hoặc ngả lưng theo đòn','Giảm tải và giữ hai hông cân bằng.',{side:true,aliases:['One Arm Landmine Press','Đẩy vai landmine một tay']});
  guide('burpee','Burpee bật nhảy','Burpee','cardio',bw,2,'quads glutes','abs shoulders calves',
    'Đứng chân rộng bằng hông, kiểm tra khoảng trống trên đầu và phía sau.',
    'Hạ người chống hai tay, đưa chân ra sau thành plank cao. Thu chân về, đứng bật nhẹ rồi tiếp đất mềm.',
    'Võng lưng khi bật chân ra sau','Thay bằng bước từng chân và đứng lên không nhảy.',{mode:'calisthenics',easy:'Bước từng chân, bỏ phần bật nhảy.',hard:'Thêm một lần hít đất có kiểm soát ở tư thế plank.',tempo:'Theo nhịp kiểm soát',aliases:['Burpees','Squat Thrust Jump']});
  guide('wide_grip_pushup','Hít đất tay rộng','Wide-Grip Push-Up','pushup',bw,2,'chest_mid','triceps shoulders abs',
    'Chống tay rộng hơn vai một chút. Chọn khoảng cách mà vai và cổ tay thấy thoải mái.',
    'Giữ thân thẳng, hạ ngực giữa hai tay với khuỷu chếch về sau rồi đẩy sàn.',
    'Dang ngang khuỷu và mở tay quá rộng','Thu tay vào gần hơn để vai dễ chịu.',{mode:'calisthenics',easy:'Hít đất chống gối hoặc kê cao tay.',hard:'Dừng một nhịp ở vị trí thấp.',aliases:['Wide Push-Up','Wide Hand Push Up']});
  guide('medicine_ball_pushup','Hít đất một tay kê bóng tạ','Medicine Ball Push-Up','pushup','Bóng tạ chắc, ít lăn trên mặt sàn chống trượt',3,'chest_mid','triceps shoulders obliques',
    'Đặt một tay lên bóng tạ thấp và tay kia lên sàn, mở chân để giữ thăng bằng.',
    'Gập hai khuỷu để hạ ngực với hông cân bằng. Đẩy lên, dừng hẳn trước khi đổi tay kê bóng.',
    'Bóng lăn khỏi tay','Dừng lại và đổi sang bục thấp cố định.',{side:true,mode:'calisthenics',easy:'Chống hai tay trên sàn.',hard:'Hạ chậm hơn mà vẫn giữ bóng đứng yên.',aliases:['Med Ball Push Up','Hít đất với bóng tạ']});
  guide('plyometric_pushup','Hít đất bật tay','Plyometric Push-Up','pushup','Sàn chắc, chống trượt',3,'chest_mid','triceps shoulders abs',
    'Bắt đầu ở tư thế hít đất vững, tay hơi rộng hơn vai. Bảo đảm khoảng tập trống.',
    'Hạ có kiểm soát rồi đẩy nhanh để hai tay vừa rời sàn. Tiếp đất với khuỷu mềm, ổn định lại trước lần sau.',
    'Tiếp đất với khuỷu khóa cứng','Chuyển sang đẩy nhanh nhưng không rời tay khỏi sàn.',{mode:'calisthenics',easy:'Hít đất thông thường.',hard:'Tăng nhẹ độ bật khi đã kiểm soát tốt phần tiếp đất.',tempo:'Hạ chậm, đẩy nhanh',base:[2,3,5],aliases:['Plyo Push-Up','Explosive Push Up']});
  guide('medicine_ball_chest_pass','Ném bóng tạ từ ngực','Medicine Ball Chest Pass','stand','Bóng tạ nhẹ và bạn tập sẵn sàng đón bóng',2,'chest_mid','triceps shoulders abs',
    'Đứng vững, cầm bóng trước ngực bằng hai tay. Xác nhận bạn tập đã sẵn sàng và đường ném không có người khác.',
    'Đẩy nhanh bóng về phía ngực bạn tập, duỗi tay theo hướng chuyền. Đón bóng trả lại với khuỷu mềm.',
    'Ném lên vùng mặt hoặc ném quá mạnh','Giảm lực, dùng bóng nhẹ hơn và hướng về giữa ngực.',{tempo:'Chuyền nhanh, đón mềm',base:[3,5,6],aliases:['Med Ball Chest Pass','Chuyền bóng tạ ngang ngực']});
  guide('weighted_chest_dip','Nhún xà kép đeo tạ thiên ngực','Weighted Chest Dip','dip','Xà kép và đai treo tạ có khóa chắc',3,'chest_lower','triceps shoulders abs',
    'Chỉ thêm tạ khi kiểm soát được nhún xà kép không tạ. Kiểm tra đai và lên xà từ bục vững.',
    'Nghiêng thân nhẹ về trước, hạ trong tầm vai thoải mái. Đẩy lên mà không để tạ đu đưa.',
    'Dùng đà từ tạ treo để bật lên','Bỏ tải ngoài và tập lại nhịp hạ.',{mode:'calisthenics',easy:'Nhún xà kép không treo tạ.',aliases:['Weighted Dip','Weighted Chest Dips']});
  guide('landmine_chest_press','Đẩy ngực đòn neo hai tay','Landmine Chest Press','stand',bar,2,'chest_upper','shoulders triceps abs',
    'Đứng đối diện điểm neo. Giữ chắc đầu đòn bằng cả hai tay ở giữa ngực, khuỷu hướng xuống.',
    'Ép hai tay vào đầu đòn và đẩy chéo lên trước theo cung của thanh. Thu lại về giữa ngực.',
    'Ưỡn thắt lưng khi đẩy đòn','Lùi chân một chút, giảm tải và giữ sườn ổn định.',{aliases:['Two Hand Landmine Press','Landmine Squeeze Press']});
  guide('machine_pullover','Kéo máy qua đầu','Machine Pullover','pull','Máy Pullover có đệm khuỷu',2,'lats','chest_mid triceps abs',
    'Chỉnh ghế để trục máy gần trục vai. Tựa lưng, đặt cánh tay lên đệm theo chỉ dẫn của máy.',
    'Kéo khuỷu theo cung xuống gần sườn rồi để tay trở lên trong tầm thoải mái của vai.',
    'Bật lưng khỏi đệm để kéo sâu hơn','Giảm tải và chỉnh điểm bắt đầu của máy.',{aliases:['Pullover Machine','Lat Pullover Machine']});
  guide('dumbbell_pullover','Kéo tạ đơn qua đầu','Dumbbell Pullover','pull','Ghế phẳng và một tạ đơn liền khối',2,'lats','chest_mid triceps abs',
    'Nằm dọc trên ghế, chân chắc trên sàn. Hai tay ôm chắc một đầu tạ nhẹ phía trên ngực.',
    'Đưa tạ theo cung về phía sau đầu đến trước khi lưng ưỡn. Kéo tạ về trên ngực, giữ khuỷu hơi cong.',
    'Đưa tạ quá sâu làm sườn bật lên','Rút ngắn cung tay và giữ lưng ổn định.',{aliases:['DB Pullover','Dumbbell Pull Over','Dumbbell Pullover Row']});
  guide('cable_internal_rotation','Xoay vai vào trong với cáp','Cable Internal Rotation','rotate','Máy cáp nhẹ và tay cầm đơn',2,'shoulders','chest_mid lats',
    'Đứng nghiêng, bên tập gần máy. Chỉnh cáp ngang khuỷu, gập khuỷu vuông góc và giữ sát sườn.',
    'Dùng nhóm chóp xoay vai đưa cẳng tay về phía bụng, rồi trở ra chậm. Đổi bên sau một lượt.',
    'Xoay cả thân hoặc để khuỷu trượt','Hạ lực cản, giữ phần cánh tay trên yên và chỉ xoay trong tầm dễ chịu.',{side:true,aliases:['Cable Shoulder Internal Rotation','Internal Shoulder Rotation','Chóp xoay','Cơ dưới vai','Rotator Cuff']});
  guide('machine_assisted_dip','Nhún xà kép máy trợ lực','Assisted Dip','dip','Máy nhún xà kép có bệ trợ lực',2,'triceps','chest_lower shoulders',
    'Chọn mức trợ lực theo hướng dẫn của máy. Giữ hai tay cầm, đặt gối lên bệ và giữ thân gần thẳng.',
    'Gập khuỷu ra sau, hạ chậm đến mức vai dễ chịu rồi đẩy tay trở lên. Bước khỏi bệ theo hướng dẫn của máy.',
    'Để bệ trợ lực bật lên khi xuống máy','Giữ tay cầm và kiểm soát bệ đến khi đã đứng vững.',{easy:'Tăng mức trợ lực theo máy.',hard:'Giảm nhẹ trợ lực khi đã kiểm soát được động tác.',aliases:['Machine Assisted Dip','Assisted Dip Machine','Assisted Dip máy','Assisted Triceps Dip']});
  guide('vertical_hack_squat','Hack squat máy trượt thẳng đứng','Vertical Hack Squat','legs','Máy Vertical Hack Squat có ray đứng',2,'quads','glutes hams calves',
    'Tựa lưng và vai vào đệm, đặt trọn hai chân trên bàn đạp. Chỉnh chốt an toàn và thử cách nhả khóa.',
    'Hạ thân dọc ray thẳng đứng, giữ gót và lưng tiếp xúc đệm. Đạp bàn chân để đứng lên, gài khóa khi xong.',
    'Nhấc gót hoặc cuộn hông khỏi đệm','Đặt lại chân và giới hạn độ sâu.',{aliases:['Vertical Hack Squat Machine','Máy hack squat đứng']});
  guide('front_squat','Squat tạ đòn trước vai','Front Squat','legs',squatRack,3,thigh,'abs lowback',
    'Chỉnh chốt an toàn. Đỡ thanh trên vai trước, nâng hai khuỷu và giữ đòn cân bằng khi bước ra khỏi giá.',
    'Ngồi xuống giữa hai chân trong khi giữ khuỷu hướng trước. Đạp sàn để vai và hông cùng đi lên.',
    'Khuỷu sụp làm thanh trượt về trước','Giảm tải, thử lại vị trí đỡ đòn hoặc tập goblet squat.',{aliases:['Barbell Front Squat','Gánh tạ trước']});
  guide('walking_lunge','Chùng chân bước đi','Walking Lunge','lunge',bw,2,thigh,legHelp,
    'Chọn lối đi phẳng, trống. Bước một chân về trước với khoảng cách ngang vừa đủ giữ thăng bằng.',
    'Hạ gối sau gần sàn, đạp chân trước để tiến người lên rồi đưa chân sau bước tiếp về trước.',
    'Bước trên một đường thẳng hẹp gây chao đảo','Giữ hai chân đi trên hai đường song song.',{mode:'calisthenics',side:true,easy:'Chùng chân tại chỗ có điểm tựa.',hard:'Dừng ngắn ở mỗi bước trước khi tiến tiếp.',aliases:['Walking Lunges']});
  guide('forward_lunge','Chùng chân bước tới','Forward Lunge','lunge',bw,2,thigh,legHelp,
    'Đứng thẳng với hai chân ngang hông. Bước một chân lên trước và đặt trọn bàn chân xuống sàn.',
    'Hạ hông giữa hai chân, sau đó đạp chân trước để trở về vị trí đứng ban đầu. Đổi chân.',
    'Mất thăng bằng khi thu chân','Giảm độ dài bước và dừng ở tư thế đứng trước lần sau.',{mode:'calisthenics',side:true,easy:'Chùng chân tại chỗ với biên độ nhỏ.',hard:'Dừng một nhịp khi hạ gối.',aliases:['Front Lunge','Chùng chân bước lên trước','Chùng chân tiến']});
  guide('smith_reverse_lunge','Chùng chân lùi máy Smith','Smith Machine Reverse Lunge','lunge','Máy Smith',2,thigh,legHelp,
    'Kiểm tra chốt chặn, đặt đòn tựa lên cơ lưng trên. Đặt chân trụ ở vị trí phù hợp với đường ray.',
    'Mở móc, bước lùi một chân rồi hạ gối sau. Đạp chân trụ, thu chân sau về và đổi bên. Gài móc sau hiệp.',
    'Gót chân trụ bị kéo lên khi xuống sâu','Gài thanh và điều chỉnh vị trí chân trụ theo ray.',{side:true,aliases:['Smith Reverse Lunge','Smith Machine Backward Lunge']});
  guide('curtsy_lunge','Chùng chân chéo ra sau','Curtsy Lunge','lunge',bw,2,'glutes quads','hams abs',
    'Đứng chân ngang hông, chuyển trọng lượng lên chân trụ và bước chân kia chéo nhẹ ra sau.',
    'Giữ chậu hướng trước, hạ nhẹ cả hai gối. Đạp chân trụ để về giữa rồi đổi bên.',
    'Bước chéo quá xa khiến gối trụ đổ vào trong','Giảm độ chéo hoặc đổi sang chùng chân lùi thẳng.',{mode:'calisthenics',side:true,easy:'Chùng chân lùi thẳng.',hard:'Dừng ngắn ở đáy khi vẫn giữ được thăng bằng.',aliases:['Curtsy Lunges','Cross Back Lunge']});
  guide('front_foot_elevated_split_squat','Chùng chân tại chỗ kê chân trước','Front-Foot-Elevated Split Squat','lunge','Bục thấp cố định, chống trượt',2,thigh,legHelp,
    'Đặt cả bàn chân trước lên bục thấp, mũi chân sau ở sàn và giữ hai chân cố định.',
    'Hạ gối sau khi hông đi xuống, rồi đạp qua bàn chân trên bục để đứng lên. Đổi bên sau một lượt.',
    'Nhón gót trước để xuống sâu','Hạ chiều cao bục hoặc giảm biên độ.',{mode:'calisthenics',side:true,easy:'Chùng chân tại chỗ trên sàn.',hard:'Hạ chậm hơn và giữ chân trước vững.',aliases:['FFESS','Front Foot Raised Split Squat']});
  guide('barbell_bulgarian_split_squat','Squat Bulgaria kê chân sau với tạ đòn','Barbell Bulgarian Split Squat','lunge','Tạ đòn, giá có chốt chặn và bục thấp cố định',3,thigh,legHelp,
    'Thử vị trí hai chân khi chưa có tạ. Đặt chốt chặn, đỡ đòn trên lưng trên và kê chân sau lên bục với hỗ trợ.',
    'Hạ hông từ từ, giữ đòn ngang. Đạp chân trước để đứng lên. Trả đòn vào giá trước khi đổi bên.',
    'Đòn nghiêng khi đứng dậy','Giảm tải, chọn bục thấp hơn và tập lại không tạ.',{side:true,easy:'Bulgarian split squat không tạ.',aliases:['Barbell Rear Foot Elevated Split Squat','Barbell RFESS']});
  guide('smith_bulgarian_split_squat','Squat Bulgaria kê chân sau máy Smith','Smith Machine Bulgarian Split Squat','lunge','Máy Smith và bục kê chân cố định',3,thigh,legHelp,
    'Cài chốt chặn, thử vị trí bục và chân trụ theo đường ray. Đỡ đòn trên lưng trên, kê chân sau và mở móc.',
    'Hạ thân theo ray, giữ bàn chân trước áp sàn. Đạp chân trước đứng lên và gài đòn trước khi đổi chân.',
    'Bục đặt quá xa làm hông xoay','Chỉnh bục và khoảng cách hai chân khi thanh đã khóa.',{side:true,easy:'Chùng chân tại chỗ trên sàn.',aliases:['Smith Bulgarian Split Squat','Smith Machine RFESS']});
  guide('lateral_lunge','Chùng chân sang ngang','Lateral Lunge','lunge',bw,2,thigh,'hams abs',
    'Đứng chân ngang hông. Bước rộng sang một bên, đặt trọn bàn chân xuống sàn.',
    'Đẩy hông ra sau và gập gối bên vừa bước, chân còn lại gần thẳng. Đạp ngang về vị trí cũ rồi đổi bên.',
    'Gối hoặc cổ chân đổ vào trong','Bước ngắn hơn và giữ bàn chân ổn định.',{mode:'calisthenics',side:true,easy:'Chuyển trọng lượng sang bên với hai chân cố định.',hard:'Dừng ngắn ở đáy trước khi đạp về.',aliases:['Side Lunge','Chùng chân ngang']});
  guide('dumbbell_sumo_squat','Squat sumo với tạ đơn','Dumbbell Sumo Squat','legs','Một tạ đơn liền khối',2,thigh,'hams abs',
    'Đứng rộng hơn vai một chút, mũi chân mở tự nhiên. Giữ chắc tạ bằng hai tay giữa hai đùi.',
    'Gập hông và gối để tạ hạ thẳng giữa hai chân, giữ lưng ổn định rồi đạp sàn đứng lên.',
    'Cúi gập lưng để tạ chạm đất','Dừng khi hông còn kiểm soát được, tạ không cần chạm sàn.',{aliases:['DB Sumo Squat']});
  guide('barbell_sumo_squat','Squat sumo gánh tạ đòn','Barbell Sumo Squat','legs',squatRack,3,thigh,'hams abs lowback',
    'Đặt chốt chặn, đỡ đòn trên phần cơ lưng trên. Bước ra và chọn thế chân rộng với mũi chân mở vừa phải.',
    'Hạ hông giữa hai chân, giữ trọng tâm giữa bàn chân. Đạp sàn, giữ đòn cân bằng suốt lúc đứng lên.',
    'Dang chân quá xa khiến bàn chân lật cạnh','Thu chân lại để gót và phần trước bàn chân đều bám sàn.',{aliases:['Wide Stance Barbell Squat','Squat sumo với tạ đòn']});
  guide('kettlebell_goblet_squat','Goblet squat ôm tạ ấm','Kettlebell Goblet Squat','legs','Một tạ ấm',2,thigh,'abs hams',
    'Giữ hai bên quai tạ ấm bằng hai tay, tạ sát trước ngực và khuỷu hướng xuống.',
    'Hạ người giữa hai hông, giữ tạ gần thân. Đạp đều cả hai chân đứng lên.',
    'Để tạ kéo thân ra trước','Đưa tạ sát ngực hơn và giảm trọng lượng.',{aliases:['KB Goblet Squat','Squat ôm tạ ấm']});
  guide('box_squat','Squat tạ đòn xuống hộp','Box Squat','legs','Giá có thanh an toàn, tạ đòn và hộp chịu lực',2,thigh,'hams abs lowback',
    'Thử vị trí hộp vững phía sau với trọng lượng cơ thể. Chỉnh thanh an toàn và đặt đòn trên lưng trên.',
    'Đưa hông về sau, ngồi chạm hộp nhẹ và giữ thân chắc. Đạp sàn đứng dậy không đung đưa.',
    'Thả rơi hông hoặc ngả lưng trên hộp','Nâng chiều cao hộp và giảm tải để kiểm soát điểm chạm.',{aliases:['Barbell Box Squat','Squat xuống bục']});
  guide('pause_squat','Squat tạ đòn dừng ở đáy','Pause Squat','legs',squatRack,2,thigh,'abs hams lowback',
    'Đặt chốt an toàn, đỡ đòn trên lưng trên. Chọn tải nhẹ hơn bài squat thường.',
    'Hạ đến tầm kiểm soát, giữ yên một nhịp với thân và chân vẫn căng. Đạp sàn đứng lên không nhún.',
    'Thả lỏng ở đáy rồi bật lên','Dừng nông hơn và giữ đều áp lực dưới cả hai bàn chân.',{aliases:['Paused Squat','Pause Back Squat']});
  guide('safety_bar_squat','Squat với đòn có đệm và tay cầm','Safety Bar Squat','legs','Đòn Safety Squat Bar (SSB) và giá có chốt an toàn',3,thigh,'abs lowback',
    'Đặt chốt an toàn, kê đệm của thanh lên hai vai, nắm hai tay cầm phía trước và bước ra.',
    'Hạ hông ổn định, giữ tay cầm gần vị trí ban đầu. Đạp hai chân đứng lên rồi trả đòn vào giá.',
    'Kéo tay cầm xuống mạnh khiến thân gập','Nắm vừa đủ giữ đòn ổn định và giảm tải.',{aliases:['Safety Squat Bar Squat','SSB Squat','Squat đòn an toàn']});
  guide('zercher_squat','Squat Zercher ôm tạ đòn ở khuỷu','Zercher Squat','legs',squatRack,3,thigh,'abs biceps lowback',
    'Chỉnh giá ngang khuỷu khi hơi chùng gối. Đặt thanh nhẹ vào nếp gấp hai khuỷu, giữ sát người rồi đứng lên khỏi giá.',
    'Hạ hông trong khi giữ thanh gần thân. Đạp sàn trở lại và đưa thanh vào giá sau hiệp.',
    'Để thanh kéo vai và lưng trôi về trước','Giảm tải. Trả đòn nếu khuỷu đau hoặc có cảm giác tê.',{easy:'Goblet squat ôm tạ trước ngực.'});
  guide('overhead_squat','Squat giữ đòn trên đầu','Overhead Squat','legs','Gậy kỹ thuật hoặc thanh đòn nhẹ, khu tập trống',3,thigh,'abs shoulders lowback',
    'Học với người hướng dẫn và gậy nhẹ trước. Nắm rộng vừa sức, giữ gậy ổn định trên đầu với hai tay duỗi.',
    'Hạ chậm trong khi gậy ở trên giữa bàn chân. Dừng trước khi mất thăng bằng, rồi đạp sàn đứng lên.',
    'Gậy trôi về trước hoặc thắt lưng ưỡn mạnh','Giảm độ sâu, quay lại luyện không tải và kiểm tra tư thế với người hướng dẫn.',{easy:'Squat không tạ, tay đưa ra trước.',hard:'Giữ gậy ổn định trong một nhịp dừng.',aliases:['Overhead Barbell Squat','OHS']});
  guide('landmine_squat','Squat ôm đầu đòn neo','Landmine Squat','legs',bar,2,thigh,'abs hams',
    'Đứng đối diện điểm neo chắc chắn. Hai tay giữ đầu đòn sát trước ngực, chân mở vừa phải.',
    'Hạ người theo cung đòn, giữ gót bám sàn. Đứng dậy bằng lực chân, giữ đầu đòn gần thân.',
    'Để đầu đòn trôi xa ngực','Điều chỉnh khoảng cách tới điểm neo khi đã đặt thanh xuống.',{aliases:['Landmine Goblet Squat']});
  guide('landmine_hack_squat','Hack squat tựa vai vào đòn neo','Landmine Hack Squat','legs','Đòn landmine neo chắc, đệm vai và giá đỡ đầu đòn',3,'quads glutes','abs hams',
    'Quay lưng về điểm neo, đặt đầu đòn có đệm trên một vai với người hỗ trợ. Giữ đầu đòn bằng hai tay, chân hơi tiến trước.',
    'Tựa nhẹ vào đệm, hạ người theo cung đòn rồi đạp sàn đứng lên. Đặt thanh lên giá trước khi đổi vai giữa các hiệp.',
    'Đệm trượt về cổ hoặc thân nghiêng','Dừng, trả đòn vào giá và chọn tải nhẹ hơn.',{easy:'Landmine squat hướng mặt về điểm neo.'});
  guide('belt_squat','Squat đeo đai tải ở hông','Belt Squat','legs','Máy Belt Squat và đai chuyên dụng',2,thigh,'hams abs',
    'Đeo đai đúng vị trí quanh hông. Gắn móc tải theo hướng dẫn máy và kiểm tra khóa trước khi nhả chốt.',
    'Vịn tay cầm để giữ thăng bằng, gập gối và hông rồi đứng lên bằng lực chân. Gài lại chốt trước khi tháo đai.',
    'Dùng tay kéo người lên','Giảm tải và chỉ tựa tay nhẹ lên tay cầm.',{aliases:['Hip Belt Squat','Belt Squat Machine']});
  aliasesFor('incline_chest_press_machine','Đẩy ngực trên bằng máy');
  // DK 17.6 • all twelve supported angle / implement pairs have separate IDs.
  aliasesFor('decline_chest_press_machine','Decline Ches Press Machine','Decline Machine Chest Press','Máy đẩy ngực dưới','Máy đẩy ngực dốc xuống','Đẩy ngực dưới máy','Decline chest machine');
  aliasesFor('incline_chest_press_machine','Incline Ches Press Machine','Incline Machine Chest Press','Máy đẩy ngực trên');
  aliasesFor('chest_press_machine','Ches Press Machine','Máy đẩy ngực ngang');
  Object.assign(byId.get('decline_chest_press_machine'),{
    equip:'Máy đẩy ngực dưới',
    steps:['Chỉnh chiều cao ghế để tay cầm nằm dưới đường ngang vai. Đặt chân vững, tựa lưng và hông vào đệm.',
      'Đẩy hai tay ra trước và chếch xuống theo cung máy. Giữ cổ tay thẳng hàng với cẳng tay.',
      'Thu tay chậm tới khi khuỷu gần ngang thân. Không để vai bị kéo ra sau quá mức.'],
    checks:{head:'Gáy tự nhiên, mắt nhìn trước.',torso:'Giữ lưng trên tựa đệm, hai vai không nhô lên.',hip:'Mông bám mặt ghế, không nhấc người khi đẩy.',base:'Hai bàn chân đặt chắc. Nắm tay cầm cân hai bên.'},
    err:[{e:'Vai nhô về trước khi đẩy',f:'Giảm tải, chỉnh ghế và dừng trước khi vai rời đệm.'},{e:'Tay cầm quá cao so với ngực',f:'Kiểm tra độ cao ghế và vị trí bắt đầu theo máy.'}],
    breath:'Thở ra khi đẩy chếch xuống, hít vào lúc thu tay.'
  });
  guide('incline_barbell_press','Đẩy ngực trên bằng thanh tạ đòn','Incline Barbell Bench Press','press','Tạ đòn, ghế dốc lên và giá có chốt an toàn',2,'chest_upper',chest,
    'Chỉnh ghế dốc lên khoảng 30°, đặt chốt an toàn và nhờ người hỗ trợ đưa đòn ra. Đặt chân chắc, hai tay nắm cân.',
    'Hạ đòn chậm về ngực trên, giữ cổ tay trên khuỷu. Đẩy lên trên vai, không nhấc mông hoặc nảy đòn.',
    'Hạ thanh về cổ','Giảm tải và đưa thanh về vùng ngực trên trong biên độ kiểm soát được.',{aliases:['Đẩy ngực trên tạ đòn','Barbell Incline Press','Incline Bench Press','Incline Barbell Press','Đẩy ngực ghế dốc lên tạ đòn']});
  guide('decline_db_press','Đẩy ngực dưới tạ đơn','Decline Dumbbell Bench Press','press','Hai tạ đơn và ghế dốc xuống có đệm giữ chân',3,'chest_lower',chest,
    'Cố định chân trên ghế dốc xuống nhẹ, tựa lưng và nhờ người hỗ trợ đưa từng tạ. Bắt đầu với hai tạ nhẹ ở trên vai.',
    'Mở tay có kiểm soát về hai bên ngực dưới. Đẩy hai tạ lên gần nhau, không va tạ. Nhờ hỗ trợ nhận lại tạ trước khi ngồi dậy.',
    'Hai tay lệch nhau hoặc hạ tạ quá sâu','Giảm tải, thu ngắn biên độ và giữ cẳng tay gần thẳng đứng.',{aliases:['Decline Dumbbell Press','Dumbbell Decline Press','Decline DB press','Đẩy ngực ghế dốc xuống tạ đơn']});
  const angles=[
    ['incline_chest_press_machine','incline_db_press','incline_barbell_press','smith_incline_press'],
    ['chest_press_machine','db_bench_press','bench_press','smith_bench_press'],
    ['decline_chest_press_machine','decline_db_press','decline_press','smith_decline_press']
  ];
  window.DKPressAngles=angles;
  // Studio 17.5 — curated manual-log movements. No inferred camera rules.
  byId.get('rdl').equip='Thanh tạ đòn';
  const points175={
    standing_hip_abduction:['Mắt nhìn thẳng, cằm ngang.','Hai vai ngang nhau, tránh nghiêng về chân trụ.','Giữ hai bên chậu ngang nhau khi dang chân.','Gối chân trụ mềm, mũi chân di chuyển hướng về trước.'],
    lying_leg_raise:['Đầu tựa sàn, cổ thư giãn.','Vai và lưng trên tựa đều trên thảm.','Thu ngắn pha hạ nếu thắt lưng nhấc lên.','Tay xuôi theo thân, giữ hai chân song song.'],
    flutter_kick:['Thả lỏng cổ, không nhấc cằm theo chân.','Giữ vai tựa thảm, tránh đẩy tay mạnh xuống sàn.','Giữ chậu yên, đá từ khớp hông.','Đầu gối hơi mềm, hai chân đổi chiều đồng thời.'],
    db_bent_row:['Nhìn xuống phía trước, cổ theo lưng.','Kéo khuỷu về sau, tránh nhún vai.','Gập tại hông, giữ góc nghiêng thân ổn định.','Hai chân bám sàn, cổ tay thẳng hàng cẳng tay.'],
    db_front_raise:['Mắt nhìn ngang, không rướn cằm.','Hạ vai xa tai, khuỷu hơi cong suốt đường nâng.','Siết bụng nhẹ, không đẩy hông lấy đà.','Cầm tạ trung tính, hai chân trụ vững.'],
    alternating_hammer_curl:['Giữ đầu ở chính giữa hai vai.','Cánh tay sát thân, tránh đưa khuỷu ra trước.','Không xoắn thân về phía tay đang cuốn.','Ngón cái hướng lên khi cuốn, không gập cổ tay.'],
    db_rdl:['Cổ nối dài tự nhiên theo lưng.','Hạ vai và giữ tạ gần chân.','Đưa hông ra sau, tránh ngồi xuống như squat.','Giữ lực đều trên bàn chân và gối hơi chùng.'],
    farmer_march:['Nhìn về một điểm cố định phía trước.','Giữ vai ngang, tạ không lắc theo bước.','Tránh nghiêng chậu khi một chân rời sàn.','Giữ chắc tay cầm, đặt bàn chân nhẹ dưới hông.']
  };
  function practical(id,name,en,pat,level,primary,support,aliases,steps,error,fix,breath,easy,options={}){
    const {free=false,side=false,tempo='2-1-2-0',base=[6,8,10]}=options;
    const regions=primary.split(' '),secondaryRegions=support.split(' ');
    const [head,torso,hip,baseCue]=points175[id];
    EX.push({id,name,en,pat,lvl:level,mode:free?'calisthenics':'gym',equip:free?bw:'Cặp tạ đơn',
      cat:({core:'Thân giữa',pull:'Kéo',push:'Vai',legs:'Thân dưới'})[pat],
      regions,secondaryRegions,pri:[...new Set(regions.map(baseKey))],sec:secondaryRegions.map(baseKey).filter(k=>!regions.map(baseKey).includes(k)),
      aliases,steps,err:[{e:error,f:fix}],breath,easy,hard:'Tăng dần số lần khi vẫn kiểm soát được toàn bộ biên độ.',
      manualOnly:true,plannerReady:false,studio175:true,kind:'reps',side,base,tempo,met:3.5,
      dose:base.map((v,i)=>(i?2:1)+' × '+v+' lần'+(side?' mỗi bên':'')),
      checks:{head,torso,hip,base:baseCue}});
  }
  practical('standing_hip_abduction','Đứng dang chân sang bên','Standing Hip Abduction','legs',1,'glutes','abs obliques',['Đứng dạng hông','Standing leg abduction','Đá chân ngang'],
    ['Đứng thẳng, hai bàn chân hướng tới trước. Nếu cần, chạm nhẹ tay vào tường để giữ thăng bằng.','Dồn lực vào chân trụ, giữ thân thẳng và hai bên hông ngang nhau.','Đưa chân kia sang bên trong tầm kiểm soát, mũi chân hướng trước. Thu về chậm rồi đổi bên.'],
    'Nghiêng thân để nâng chân cao','Giảm biên độ và giữ vai trên hông.','Thở ra khi dang chân, hít vào khi thu về.','Vịn điểm tựa chắc và dang chân thấp.',{free:true,side:true});
  practical('lying_leg_raise','Nằm nâng hai chân','Lying Leg Raise','core',2,'abs','obliques',['Nằm nâng chân','Leg raises','Nâng chân nằm ngửa'],
    ['Nằm ngửa, tay xuôi hai bên và hai gối hơi mềm.','Giữ lưng dưới ổn định. Nâng hai chân cùng lúc tới gần thẳng đứng.','Hạ chậm, dừng trước khi lưng dưới nhấc khỏi sàn rồi nâng lại.'],
    'Lưng võng khi chân gần sàn','Gập gối thêm và kết thúc pha hạ sớm hơn.','Thở ra khi nâng chân, hít vào khi hạ.','Nâng từng chân với gối gập.',{free:true,tempo:'2-0-3-0'});
  practical('flutter_kick','Nằm đá chân luân phiên','Flutter Kick','core',2,'abs','obliques',['Flutter kicks','Đá chân cắt kéo dọc'],
    ['Nằm ngửa, thả lỏng cổ, hai tay dọc thân. Nâng hai chân khỏi sàn.','Giữ bụng căng nhẹ và lưng dưới ổn định. Đá chân lên xuống ngược chiều nhau từ hông.','Đổi chân nhịp nhàng trong biên độ nhỏ. Một lượt trái và phải tính là một lần.'],
    'Đạp gối như đạp xe','Giữ góc gối gần như cố định và nâng cả hai chân cao hơn nếu lưng võng.','Thở đều suốt chuỗi đá chân.','Co nhẹ gối, giảm biên độ đá.',{free:true,tempo:'Luân phiên',base:[6,10,14]});
  practical('db_bent_row','Gập người chèo hai tạ đơn','Dumbbell Bent-Over Row','pull',2,'traps lats','biceps lowback',['Bent over dumbbell row','Chèo lưng hai tay','Double dumbbell row'],
    ['Đứng rộng bằng hông, cầm hai tạ với lòng bàn tay hướng vào nhau.','Chùng gối, đẩy hông ra sau, giữ lưng tự nhiên và thả hai tạ dưới vai.','Kéo hai khuỷu về sau cho tạ gần hai bên sườn, giữ thân yên rồi hạ chậm.'],
    'Nhổm thân lên để giật tạ','Giảm tải và giữ nguyên độ nghiêng thân suốt hiệp.','Thở ra khi kéo, hít vào khi hạ.','Chèo từng tay có ghế đỡ.');
  practical('db_front_raise','Nâng tạ đơn ra trước','Dumbbell Front Raise','push',1,'shoulders','chest_upper abs',['Front raise','Nâng vai trước tạ đơn'],
    ['Đứng vững, cầm hai tạ nhẹ dọc bên đùi, lòng bàn tay hướng vào nhau.','Giữ gối mềm và thân đứng yên. Nâng hai tạ ra trước với khuỷu hơi cong.','Đến ngang vai hoặc thấp hơn nếu cần, dừng một nhịp rồi hạ chậm.'],
    'Ngả người ra sau lấy đà','Chọn tạ nhẹ hơn và giữ xương sườn trên hông.','Thở ra khi nâng, hít vào khi hạ.','Thực hành nâng tay không tải.');
  practical('alternating_hammer_curl','Cuốn tạ búa luân phiên','Alternating Hammer Curl','pull',1,'biceps','shoulders',['Hammer curl luân phiên','Alternate hammer curl','Cuốn búa từng tay'],
    ['Đứng thẳng, hai tạ cạnh đùi, lòng bàn tay hướng vào nhau.','Giữ cánh tay sát thân và cổ tay thẳng. Gập một khuỷu, đưa tạ về phía vai cùng bên.','Hạ hết nhịp trong tầm kiểm soát rồi mới đổi tay. Ghi số lần của từng bên.'],
    'Vung vai và xoay thân khi đổi tay','Giữ vai ngang và để tay nghỉ yên cạnh đùi.','Thở ra khi cuốn, hít vào khi duỗi.','Dùng tạ nhẹ hơn và dừng giữa hai lần.',{side:true});
  practical('db_rdl','Romanian deadlift tạ đơn','Dumbbell Romanian Deadlift','legs',2,'hams glutes','lowback abs',['RDL tạ đơn','DB RDL','Dumbbell RDL'],
    ['Đứng rộng bằng hông, cầm hai tạ sát mép ngoài đùi.','Chùng gối nhẹ, đẩy hông ra sau và hạ tạ sát hai chân. Giữ lưng tự nhiên, cổ theo trục lưng.','Dừng khi cảm thấy đùi sau căng mà lưng vẫn ổn định. Đưa hông tới trước để đứng thẳng.'],
    'Hạ tạ xa chân hoặc cố chạm sàn','Giữ tay dài và tạ gần ống chân. Thu ngắn biên độ nếu lưng bắt đầu cong.','Hít vào khi gập hông, thở ra khi đứng lên.','Tập gập hông không tải trước.',{tempo:'3-1-2-0'});
  practical('farmer_march','Cầm tạ bước tại chỗ','Farmer Carry March','core',2,'abs obliques','glutes traps',['Farmer march','Farmer’s march','Xách tạ nâng gối'],
    ['Đứng thẳng với hai tạ vừa sức bên đùi, tay dài, cổ tay thẳng.','Giữ vai cân bằng, chuyển trọng lượng qua chân trụ rồi nâng gối kia lên trong tầm vững.','Đặt chân lại dưới hông trước khi đổi bên. Mỗi lần nâng gối tính một lần cho bên đó.'],
    'Đung đưa tạ và nghiêng người sang bên','Giảm tải và nâng gối thấp hơn để giữ thân ổn định.','Thở đều, thở ra lúc nâng gối.','Bước tại chỗ không tạ.',{side:true});
  // A family identifies a movement and its target. Equipment is an explicit
  // choice, never inferred from similar names or folded into the log key.
  const families=new Map(),book15=new Map(EX.map(e=>[e.id,e]));
  function group(title,entries){
    const family={title:title.split('/'),options:[]};
    for(const row of entries.split('|')){
      const [id,vi,en]=row.split('/');
      if(!book15.has(id)||families.has(id))throw Error('Unknown or repeated variant '+id);
      family.options.push({id,labels:[vi,en||vi]});families.set(id,family);
      const e=book15.get(id);e.aliases=[...(e.aliases||[]),...family.title];
    }
  }
  group('Đẩy ngực phẳng/Flat Chest Press','db_bench_press/Tạ đơn/Dumbbell|bench_press/Tạ đòn/Barbell|smith_bench_press/Smith/Smith Machine|chest_press_machine/Máy đẩy ngực/Chest Press Machine|single_arm_cable_chest_press/Cáp một tay/Single cable|pause_bench_press/Dừng đáy/Paused|larsen_press/Larsen|single_arm_db_bench_press/Tạ đơn một tay/Single arm|alternating_db_bench_press/Luân phiên/Alternating|neutral_grip_db_press/Tay trung tính/Neutral grip|dumbbell_squeeze_press/Ép sát tạ/Squeeze');
  group('Đẩy ngực trên/Upper Chest Press','incline_db_press/Tạ đơn/Dumbbell|incline_barbell_press/Tạ đòn/Barbell|smith_incline_press/Smith|incline_chest_press_machine/Máy/Machine|incline_cable_press/Cáp/Cable|reverse_grip_bench_press/Ghế phẳng tay ngửa/Flat reverse grip|landmine_chest_press/Đòn neo/Landmine');
  group('Đẩy ngực dưới/Decline Press','decline_press/Tạ đòn/Barbell|decline_db_press/Tạ đơn/Dumbbell|smith_decline_press/Smith|decline_chest_press_machine/Máy/Machine|decline_cable_press/Cáp/Cable');
  group('Đẩy trên sàn/Floor Press','barbell_floor_press/Tạ đòn/Barbell|db_floor_press/Tạ đơn/Dumbbell');
  group('Ép ngực ngang/Chest Fly','dumbbell_fly/Tạ đơn/Dumbbell|cable_fly/Cáp/Cable|pec_deck/Máy/Pec deck|single_arm_cable_fly/Cáp một tay/Single cable|cable_crossover_horizontal/Cáp chéo/Crossover');
  group('Ép ngực trên/Upper Chest Fly','incline_dumbbell_fly/Tạ đơn/Dumbbell|incline_cable_fly/Cáp trên ghế/Incline cable|low_to_high_cable_fly/Cáp từ thấp/Low to high');
  group('Ép ngực dưới/Lower Chest Fly','decline_cable_fly/Cáp trên ghế/Decline cable|cable_crossover/Cáp từ cao/High to low');
  group('Đẩy vai/Shoulder Press','ohp/Tạ đơn/Dumbbell|shoulder_press_machine/Máy/Machine|single_arm_landmine_press/Đòn neo một tay/Single landmine|pike_pushup/Chữ V/Pike|incline_pike_pushup/Chữ V kê tay/Incline pike');
  group('Chèo lưng/Row','barbell_row/Tạ đòn/Barbell|db_bent_row/Hai tạ đơn/Two dumbbells|seated_cable_row/Cáp ngồi/Seated cable|t_bar_row/T-bar|chest_supported_tbar_row/T-bar tựa ngực/Supported T-bar|inverted_row/Xà thấp/Inverted|high_inverted_row/Xà khuỷu mở/High row');
  group('Kéo xô/Lat Pulldown','lat_pulldown/Tay rộng/Wide|close_grip_lat_pulldown/Tay hẹp/Close grip|iliac_lat_pulldown/Một tay về hông/Iliac');
  group('Kéo qua đầu/Pullover','machine_pullover/Máy/Machine|dumbbell_pullover/Tạ đơn/Dumbbell');
  group('Bay vai sau/Rear Delt Fly','rear_delt_fly/Tạ đơn/Dumbbell|reverse_pec_deck/Máy/Machine');
  group('Nâng chữ Y/Y Raise','prone_y_raise/Nằm sấp/Prone|incline_db_y_raise/Tạ đơn ghế dốc/Incline dumbbell');
  group('Cuốn tay trước/Biceps Curl','bicep_curl/Tạ đơn/Dumbbell|barbell_curl/Tạ đòn/Barbell|hammer_curl/Tay búa/Hammer|alternating_hammer_curl/Búa luân phiên/Alternating hammer|incline_bicep_curl/Ghế dốc/Incline');
  group('Duỗi tay sau/Triceps Extension','overhead_tricep_ext/Tạ qua đầu/Overhead dumbbell|cable_overhead_triceps/Cáp qua đầu/Overhead cable|tricep_pushdown/Cáp kéo xuống/Pushdown');
  group('Đẩy thiên tay sau/Triceps Press','close_grip_bench/Tạ đòn tay hẹp/Close grip|diamond_pushup/Kim cương/Diamond|dip/Ghế/Bench dip|machine_assisted_dip/Máy trợ lực/Assisted dip');
  group('Gập hông/Hip Hinge','deadlift/Từ sàn/Conventional|rdl/RDL tạ đòn/Barbell RDL|db_rdl/RDL tạ đơn/Dumbbell RDL');
  group('Squat/Squat','squat/Tự thân/Bodyweight|barbell_squat/Tạ sau vai/Back squat|front_squat/Tạ trước vai/Front squat|goblet_squat/Tạ đơn/Dumbbell|kettlebell_goblet_squat/Tạ ấm/Kettlebell|box_squat/Hộp/Box|pause_squat/Dừng đáy/Paused|safety_bar_squat/Đòn đệm/Safety bar|zercher_squat/Zercher|overhead_squat/Qua đầu/Overhead|landmine_squat/Đòn neo/Landmine|belt_squat/Đai/Belt');
  group('Squat sumo/Sumo Squat','dumbbell_sumo_squat/Tạ đơn/Dumbbell|barbell_sumo_squat/Tạ đòn/Barbell');
  group('Hack squat/Hack Squat','vertical_hack_squat/Máy đứng/Vertical|landmine_hack_squat/Đòn neo/Landmine');
  group('Chùng chân/Lunge','forward_lunge/Tới trước/Forward|reverse_lunge/Lùi/Reverse|smith_reverse_lunge/Lùi Smith/Smith reverse|walking_lunge/Bước đi/Walking');
  group('Chùng chân tại chỗ/Split Squat','lunge/Tự thân/Bodyweight|front_foot_elevated_split_squat/Kê chân trước/Front elevated|bulgarian_split/Kê chân sau/Bulgarian|barbell_bulgarian_split_squat/Bulgaria tạ đòn/Barbell Bulgarian|smith_bulgarian_split_squat/Bulgaria Smith/Smith Bulgarian');
  group('Chùng ngang/Lateral Squat','lateral_lunge/Bước ngang/Lateral lunge|cossack_squat/Cossack');
  group('Gập gối/Leg Curl','leg_curl/Máy/Machine|sliding_leg_curl/Trượt gót/Sliding');
  group('Duỗi hông/Hip Extension','bridge/Cầu mông/Bridge|single_leg_bridge/Một chân/Single leg|hip_thrust/Tạ đòn/Barbell');
  group('Nhón gót/Calf Raise','calf/Hai chân/Bilateral|single_leg_calf_raise/Một chân/Single leg|calf_press/Máy/Machine');
  group('Hít đất/Push-Up','pushup/Chuẩn/Standard|incline_pushup/Kê tay/Incline|wall_pushup/Tường/Wall|knee_pushup/Chống gối/Knees|wide_grip_pushup/Tay rộng/Wide|staggered_pushup/Lệch tay/Staggered|archer_pushup/Cung thủ/Archer|medicine_ball_pushup/Bóng tạ/Medicine ball|plyometric_pushup/Bật tay/Plyometric');
  group('Nhún xà thiên ngực/Chest Dip','dips/Xà kép/Parallel bars|chest_dip_assisted/Dây trợ lực/Band|weighted_chest_dip/Đeo tạ/Weighted');
  group('Kéo xà/Pull-Up','pullup/Tay sấp/Overhand|neutral_grip_pullup/Trung tính/Neutral|negative_pullup/Pha hạ/Negative|band_assisted_pullup/Dây trợ lực/Band');
  group('Nâng chân treo xà/Hanging Raise','hanging_leg_raise/Thẳng chân/Straight|hanging_knee_raise/Co gối/Knees');
  group('Plank/Plank','plank/Cẳng tay/Forearm|knee_plank/Chống gối/Knees');
  group('Bật dang tay/Jumping Jack','jack/Bật nhảy/Jump|step_jack/Bước ngang/Step');
  function variantButtons(id,lang,disabled=[],context=''){
    const f=families.get(id),i=lang==='en'?1:0;
    if(!f)return '';
    return '<div class="dk-variants" role="group" lang="'+(i?'en':'vi')+'" aria-label="'+f.title[i]+'"><strong>'+f.title[i]+'</strong>'+
      f.options.map(o=>'<button type="button" data-variant="'+o.id+'" '+context+' aria-pressed="'+(id===o.id)+'" '+(disabled.includes(o.id)?'disabled':'')+' title="'+(i?book15.get(o.id).en:book15.get(o.id).name)+'">'+o.labels[i]+'</button>').join('')+'</div>';
  }
  window.DKVariants={get:id=>families.get(id),buttons:variantButtons,same:(a,b)=>families.has(a)&&families.get(a)===families.get(b)};

  const norm = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const searchIndex = new Map(EX.map(e => {
    const rawNames = [e.name,e.en,...(e.aliases || []),...(window.DK_SEARCH_NAMES?.[e.id] || [])];
    const names = rawNames.map(norm);
    const original = rawNames.map(s=>s.normalize('NFC').toLowerCase());
    const primaryGroups = primary(e);
    const tags = primaryGroups.flatMap(k => [label(k),regions[k]?.[1],...Object.keys(groups).filter(parent => groups[parent].includes(k)).map(parent => MUS[parent])]);
    return [e.id,{ names, original, fields:[...names,...[e.id,e.cat,e.equip,e.mode,...tags].map(norm)] }];
  }));
  function matches(e,key) {
    const p = primary(e);
    if (key === 'all') return true;
    if (key === 'cardio') return e.cat.startsWith('Cardio');
    if (groups[key]) return groups[key].some(k => p.includes(k));
    return p.includes(key);
  }
  function list(mode, filter, query) {
    const q = norm(query).replace(/\bches(?= press\b)/g,'chest'), tokens = q.split(' '), compact = q.replace(/ /g,'');
    const candidates = EX.filter(e => (mode === 'all' || (mode === 'beginner' ? e.lvl === 1 : mode === e.mode)) && matches(e,filter));
    if (!q) return candidates;
    // Vietnamese tone marks distinguish, for example, “tạ đơn” and “tạ đòn”.
    const input=String(query).trim().toLowerCase().normalize('NFC');
    const ranked = candidates.map(e => {
      const {names,original,fields} = searchIndex.get(e.id);
      const score = original.includes(input) ? 5 : names.some(x => x === q || x.replace(/ /g,'') === compact) ? 4
        : names.some(x => x.startsWith(q) || x.replace(/ /g,'').includes(compact)) ? 3
        : fields.some(x => x.replace(/ /g,'').includes(compact)) ? 2
        : tokens.every(t => fields.some(x => x.includes(t))) ? 1 : 0;
      return {e,score};
    }).filter(x => x.score).sort((a,b) => b.score-a.score);
    // Long exact names should not match unrelated descriptions with the same words.
    const exact = ranked[0]?.score>=4 && tokens.length>=4;
    return ranked.filter(x=>!exact||x.score===ranked[0].score).map(x=>x.e);
  }

  window.DK_EXERCISE_LIBRARY = { regions, groups, primary, secondary, label, category, list };
})();
