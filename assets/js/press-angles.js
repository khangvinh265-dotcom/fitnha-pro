/* DK – compare the intended emphasis across a fixed implement, then change only the implement. */
(()=>{
 const {S,EX}=window.fitnha,rows=window.DKPressAngles,gear=window.DKGear;
 const book=Object.fromEntries(EX.map(e=>[e.id,e]));
 const labels=['Ngực trên','Ngực giữa','Ngực dưới'],tools=['Máy','Tạ đơn','Tạ đòn','Smith'];
 const name=id=>S.exLang==='en'?book[id].en:book[id].name;
 const locationOf=id=>rows.findIndex(row=>row.includes(id));
 const missing=id=>gear.missing(book[id]);
 const img=id=>'<img alt="" src="assets/images/thumb/'+id+'.webp">';
 function open(initial){
   if(document.getElementById('pressSheet'))return;
   let angle=locationOf(initial);
   if(angle<0){angle=2;initial=rows[2][0]}
   let tool=rows[angle].indexOf(initial);
   const dlg=document.createElement('dialog');dlg.id='pressSheet';dlg.setAttribute('aria-labelledby','angleTitle');
   dlg.innerHTML='<header><div><small>SO SÁNH 3 GÓC ĐẨY NGỰC</small><h2 id="angleTitle">Chọn góc đẩy</h2></div><button aria-label="Đóng" data-close>×</button></header>'+
    '<section><p class="pressSub">Chọn dụng cụ bên dưới, rồi bấm từng góc để xem bài tập phù hợp và mở 3D.</p><div class="pressTools" role="group" aria-label="Chọn dụng cụ">'+tools.map((v,i)=>'<button data-tool="'+i+'">'+v+'</button>').join('')+'</div>'+
    '<div id="angleRows" role="group" aria-label="Vùng ngực ưu tiên">'+rows.map((v,i)=>'<button data-angle="'+i+'"></button>').join('')+'</div>'+
    '<div class="angleNote" aria-live="polite"></div></section>'+
    '<footer><button data-info>Kỹ thuật</button><button data-model>Xem 3D</button></footer>';
   document.body.appendChild(dlg);
   function draw(){
     for(const b of dlg.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',Number(b.dataset.tool)===tool);
     rows.forEach((row,i)=>{
       const id=row[tool],need=missing(id),b=dlg.querySelector('[data-angle="'+i+'"]');
       b.setAttribute('aria-pressed',angle===i);
       b.innerHTML=img(id)+'<span><b>'+labels[i]+'</b><span lang="'+S.exLang+'">'+name(id)+'</span><small>'+(need.length?'Thiếu '+need.join(', '):'Đủ dụng cụ')+'</small></span><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M5 18H30M22 10L30 18L22 26" transform="rotate('+[-29,0,23][i]+' 18 18)" /></svg>';
     });
     const row=rows[angle],id=row[tool];
     const targets=row.filter(x=>x!==id&&!missing(x).length).sort((a,b)=>book[a].lvl-book[b].lvl);
     const cue=tool===0?['Tay cầm đi lên và ra trước.','Đẩy ra trước ngang vùng giữa ngực.','Đẩy ra trước, chếch xuống theo cung máy.'][angle]:
       ['Ghế dốc lên, đầu cao hơn hông.','Ghế phẳng, giữ bả vai tựa đệm.','Ghế dốc xuống, cố định chân trước khi nhận tạ.'][angle];
     dlg.querySelector('.angleNote').innerHTML='<b>'+cue+'</b> '+(book[id].lvl===3?'Bài nâng cao. ':'')+
      (targets.length?'<p>Giữ góc, đổi dụng cụ</p><div>'+targets.map(x=>'<button data-alt="'+row.indexOf(x)+'">'+tools[row.indexOf(x)]+' ↗</button>').join('')+'</div>':
       missing(id).length?'<p>Chưa đủ dụng cụ cho góc này. Bạn vẫn có thể xem kỹ thuật.</p>':'<p>Đây là lựa chọn duy nhất đủ dụng cụ cho góc này.</p>');
   }
   dlg.onclose=()=>dlg.remove();
   dlg.onkeydown=e=>e.stopPropagation();
   dlg.onclick=ev=>{
     ev.stopPropagation();const b=ev.target.closest('button');if(!b)return;
     const key=b.dataset;
     if('close' in key)return dlg.close();
     if('angle' in key)angle=Number(key.angle);
     if('tool' in key||'alt' in key)tool=Number(key.tool??key.alt);
     if('model' in key||'info' in key){
       const id=rows[angle][tool];dlg.close();
       if('model' in key)window.fitnha.open3d(id);else window.fitnha.openExercise(id);
       return;
     }
     draw();
   };
   draw();dlg.showModal();
 }
 document.querySelector('#pressMapBtn').onclick=()=>open(S.ex);
 document.querySelector('#pressCompare').onclick=()=>open(S.ex);
 const requested=new URLSearchParams(location.search).get('press');
 if(locationOf(requested)>=0)open(requested);
})();
