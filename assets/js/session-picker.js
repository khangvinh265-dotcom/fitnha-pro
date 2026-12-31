/* DK Studio 14 — session exercise chooser. Only the caller changes the draft. */
(() => {
  'use strict';
  const icons = {
    find: '<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    close: '<path d="M6 6 18 18M6 18 18 6"/>',
    add: '<path d="M5 12h14M12 5v14"/>',
    swap: '<path d="M3 7h17l-4-4M21 17H4l4 4"/>',
    book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => '&#'+ch.charCodeAt(0)+';');
  const uniq = keys => [...new Set(keys)];
  const level = ['','Dễ','Vừa','Nâng cao'];
  window.DKPickExercise = ({items=[], replaceId, lang='vi', onPick}) => {
    if (document.getElementById('dkPicker')) return;
    const library = window.DK_EXERCISE_LIBRARY;
    const all = window.FITNHA_DATA.EX;
    const byId = new Map(all.map(e => [e.id,e]));
    const used = new Set(items.map(item => typeof item==='string' ? item : item.id));
    if (replaceId) used.add(replaceId);
    const original = byId.get(replaceId);
    const name = e => (lang==='en' && e.en) || e.name;
    const beginner = Number(window.fitnha?.S?.plan?.lvl)===0;
    const parent = new Map(Object.entries(library.groups).flatMap(([key,parts]) => parts.map(p => [p,key])));
    const family = k => parent.get(k) || k;
    const label = k => ({back:'Lưng',lats:'Cơ xô',traps:'Cơ thang'})[k] || library.label(k);
    const describe = keys => escape(keys.map(label).join(', ') || '—');
    // Regional keys still appear on each row. Compare parent groups for matching,
    // so an incline press can be offered as an alternative to a flat press.
    const session = [...used].map(id => byId.get(id)).filter(Boolean);
    // A bench press also trains triceps. Its first target anchors the chest group.
    // Keep conditioning finishers from changing the whole session into a calf/shoulder day.
    const strength = session.filter(e => e.pat!=='cardio');
    const basis = original ? [original,...strength] : (strength.length ? strength : session);
    const targets = uniq(basis.map(e => family(library.primary(e)[0])).filter(Boolean));
    const modes = new Set((original ? [original] : basis).map(e => e.mode));
    let focus = original ? family(library.primary(original)[0]) : '';
    let reveal=false;
    let scope = targets.length ? 'main' : 'all';
    const dialog = document.createElement('dialog');
    dialog.id = 'dkPicker';
    dialog.setAttribute('aria-labelledby','dkPickerTitle');
    dialog.innerHTML = `
      <div class="dp-filters">
        <div class="dp-header">
          <div><h2 id="dkPickerTitle">${original ? 'Đổi bài tập' : 'Thêm bài tập'}</h2>
          ${original ? '<div class="dp-origin">Thay cho '+escape(name(original))+'</div>' : ''}</div>
          <button type="button" autofocus data-dismiss aria-label="Đóng danh sách bài tập">${icon('close')}</button>
        </div>
        <label class="dp-find">${icon('find')}<input type="search" id="dkPickerSearch" placeholder="Tìm bài tập, cơ hoặc dụng cụ" aria-label="Tìm bài tập, cơ hoặc dụng cụ" autocomplete="off" enterkeyhint="search"></label>
        <div class="dp-scopes" role="group" aria-label="Phạm vi tìm kiếm">
          <button type="button" data-scope="main">Cơ chính</button>
          <button type="button" data-scope="secondary">Cơ phụ</button>
          <button type="button" data-scope="all">Tất cả</button>
        </div>
        <div class="dp-meta">
          <select id="dkPickerFocus" aria-label="Nhóm cơ trong buổi">
            <option value="">Theo buổi tập</option>
            ${targets.map(k => '<option value="'+escape(k)+'">'+escape(label(k))+'</option>').join('')}
          </select>
          <button type="button" id="dpGear" aria-haspopup="dialog">Dụng cụ</button><span id="dkPickerCount" role="status"></span>
        </div>
      </div>
      <div id="dkPickerList"></div>`;
    const $ = selector => dialog.querySelector(selector);
    const select = $('#dkPickerFocus'), list = $('#dkPickerList'), input = $('#dkPickerSearch');
    select.value = focus || '';
    const gear=window.DKGear;
    const cache = new Map();
    $('#dpGear').onclick=gear.open;
    const refreshGear=()=>{reveal=false;cache.clear();previous=null;render()};
    window.addEventListener('dk-gear',refreshGear);
    dialog.addEventListener('close',()=>window.removeEventListener('dk-gear',refreshGear),{once:true});
    const row = e => {
      if(cache.has(e.id))return cache.get(e.id);
      const id = escape(e.id),missing=gear.missing(e);
      const main = describe(library.primary(e)), support = describe(library.secondary(e));
      const media = e.guideOnly
        ? '<span class="dp-guide">'+icon('book')+'Hướng dẫn chữ</span>'
        : '<img loading="lazy" src="assets/images/thumb/'+id+'.webp" alt="">';
      const markup = `<button type="button" data-pick="${id}">
        <span class="dp-media">${media}<span>${level[e.lvl] || ''}</span></span>
        <span class="dp-copy"><strong lang="${lang==='en' ? 'en' : 'vi'}">${escape(name(e))}</strong>
          <span><b>Cơ chính</b> ${main}</span><span><b>Cơ phụ</b> ${support}</span>
          <span><b>Dụng cụ</b> ${escape(e.equip)}</span>${missing.length?'<span class="dpMissing">Thiếu '+escape(missing.join(', '))+'</span>':''}
        </span>
        <span class="dp-choose">${icon(original?'swap':'add')}${original?'Đổi':'Thêm'}</span>
      </button>`;
      const template=document.createElement('template');
      template.innerHTML=markup;
      const button=template.content.firstElementChild;
      cache.set(e.id,button);
      return button;
    };
    let previous;
    function render() {
      const query = input.value.trim();
      const selected = new Set(focus ? [focus] : targets);
      const hits = library.list('all','all',query);
      const matches = keys => keys.some(k => selected.has(family(k)));
      const buckets = {main:[],secondary:[],all:[]};
      for (const e of hits) {
        if (used.has(e.id)) continue;
        buckets.all.push(e);
        if (beginner && e.lvl===3) continue;
        if (e.pat==='cardio' && basis.every(x => x.pat!=='cardio')) continue;
        if (matches(library.primary(e))) buckets.main.push(e);
        else if (matches(library.secondary(e))) buckets.secondary.push(e);
      }
      let visible = buckets[scope];
      if (!query && scope!=='all') {
        // Prefer the same movement family and equipment setting. Keep search relevance intact.
        const rank = e => {
          const familyKey = family(library.primary(e)[0]);
          const first = focus ? (familyKey===focus ? 0 : -1) : targets.indexOf(familyKey);
          return (first < 0 ? targets.length : first)*10 + (modes.has(e.mode) ? 0 : 4) + e.lvl;
        };
        visible.sort((a,b)=>rank(a)-rank(b));
      }
      const hidden=visible.length-gear.apply(visible).length;
      if(!reveal)visible=gear.apply(visible);
      $('#dpGear').textContent=gear.summary();
      $('#dpGear').setAttribute('aria-label','Dụng cụ · '+gear.summary());
      for (const button of dialog.querySelectorAll('[data-scope]')) {
        button.disabled = !targets.length && button.dataset.scope!=='all';
        button.setAttribute('aria-pressed',String(button.dataset.scope===scope));
      }
      select.hidden = scope==='all' || targets.length<2;
      const prefix = scope==='all' ? 'Toàn thư viện · ' : targets.length===1 ? label(targets[0])+' · ' : '';
      $('#dkPickerCount').textContent = prefix+visible.length+' bài';
      const total=reveal?buckets.all.length:gear.apply(buckets.all).length;
      const outside=total-visible.length;
      let note = '';
      if (!visible.length) {
        const already = hits.filter(e=>used.has(e.id)).map(name);
        const reason = !buckets.all.length && already.length
          ? 'Đã có trong buổi tập · '+escape(already.join(', '))
          : 'Không có bài phù hợp. Thử đổi bộ lọc hoặc từ khóa.';
        note = '<p class="dp-note">'+reason+'</p>';
      }
      if (outside && (query || !visible.length)) {
        note += '<button type="button" data-everywhere>Tìm trong tất cả · '+total+' kết quả ↗</button>';
      }
      if(hidden)note+='<button type="button" data-reveal>'+ (reveal?'Ẩn lại bài thiếu dụng cụ':'Xem thêm '+hidden+' bài thiếu dụng cụ')+'</button>';
      const signature = note+'|'+visible.map(e=>e.id).join(',');
      if(previous===signature)return;
      previous=signature;
      list.innerHTML=note;
      list.append(...visible.map(row));
      list.scrollTop = 0;
    }
    function dismiss() {
      dialog.close();
      dialog.remove();
    }
    input.addEventListener('input',()=>{reveal=false;render()});
    select.addEventListener('change',()=>{focus=select.value;render();});
    dialog.addEventListener('keydown',event=>event.stopPropagation());
    dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
    dialog.addEventListener('click',event=>{
      event.stopPropagation();
      const button = event.target.closest('button');
      if (!button) return;
      const {dismiss:close,scope:next,everywhere,pick} = button.dataset;
      if ('reveal' in button.dataset){reveal=!reveal;render()}
      else if (close!==undefined) dismiss();
      else if (next || everywhere!==undefined) {
        scope = next || 'all';
        render();
        if (!next) $('[data-scope="all"]').focus({preventScroll:true});
      } else if (pick && byId.has(pick) && !used.has(pick)) {
        dismiss();
        onPick(pick);
      }
    });
    render();
    document.body.appendChild(dialog);
    dialog.showModal();
  };
})();
