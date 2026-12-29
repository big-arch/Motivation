'use strict';

// Entries stay on the device. Dates are proposals in the local time zone and require confirmation.
function workWhen(text,planner,day=planner.dateKey()) {
  const s=text.toLocaleLowerCase('ru').replaceAll('ё','е');
  const two=n=>String(n).padStart(2,'0'),now=planner.dateOf(day);
  const clock=/(?:^|[^\d])([01]?\d|2[0-3])[:ч]([0-5]\d)(?!\d)/u.exec(s);
  const time=clock?two(clock[1])+':'+clock[2]:'';
  const units=['январ','феврал','март','апрел','мая','июн','июл','август','сентябр','октябр','ноябр','декабр'];
  const numeric=/(?:^|[^\d./-])([0-3]?\d)[./](0?[1-9]|1[0-2])(?:[./]((?:19|20|21)?\d\d))?(?![\d./])/u.exec(s);
  const words=/(?:^|\D)([0-3]?\d)\s+(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?:\s+((?:19|20|21)\d\d))?/u.exec(s);
  const iso=/(?:^|\D)((?:19|20|21)\d\d-\d\d-\d\d)(?!\d)/u.exec(s);
  let date='';
  if(iso)date=iso[1];
  else if(numeric||words){
    const m=words&&(!numeric||words.index<numeric.index)?words:numeric;
    const month=m===words?units.findIndex(name=>m[2].startsWith(name))+1:Number(m[2]);
    const short=two(month)+'-'+two(m[1]);
    const yr=(!m[3]?now.getFullYear()+(short<day.slice(5)?1:0):m[3].length===2?'20'+m[3]:m[3]);
    date=yr+'-'+short;
  }else if(/послезавтра/u.test(s))date=planner.offset(day,2);
  else if(/завтра/u.test(s))date=planner.offset(day,1);
  else if(/сегодня/u.test(s))date=day;
  else {
    const relative=/через\s+(\d{1,3})\s+(день|дня|дней|недел)/u.exec(s);
    if(relative)date=planner.offset(day,Number(relative[1])*(relative[2]==='недел'?7:1));
    else {
      const dow=['воскресен','понедельник','вторник','сред[ауеы]','четверг','пятниц','суббот'].findIndex(fragment=>
        new RegExp('(?:^|[^а-я])'+fragment,'u').test(s));
      if(dow>=0)date=planner.offset(day,(dow-now.getDay()+7)%7||7);
    }
  }
  return {day:planner.dateOf(date)?date:'',time};
}
function workClues(text,planner) {
  const lines=[...new Set(text.split(/\n+|[!?]\s+|\.\s+(?=[А-ЯA-Z])/u).map(s=>s.trim()).filter(Boolean))];
  return lines.map(line=>{
    const {day,time}=workWhen(line,planner);
    const s=line.toLowerCase();
    const idea=/(иде[яиюй]|давайте|что если|гипотез|возможно|попроб|предложени|можно бы)/u.test(s);
    const action=/^(?:[•*□☐-]|\[ \]|надо|нужно|не забыть|задач|план|срок|сделат|пора |[а-яё]{2,}(?:ть|ти|чь)(?:ся)?(?:\s|$))|(?:встреча|созвон|позвонить|проверить|дедлайн|подготовить|договориться|обсудить)/u.test(s);
    const kind=idea?'Идея':action?'Задача':day||time?'Срок':'Заметка';
    return {line,kind,day,time};
  }).filter(v=>v.kind!=='Заметка').slice(0,25);
}
function workWords(text){
  const skip=new Set('это этот этим что эта было будет буду быть мне моя мой мои тебя как ещё уже или для тут где над под нет про его кто кого идея идеи задача нужно надо сегодня завтра послезавтра чтобы потом сделать день время когда может наделе очень можно если встреча меня только пока'.split(' '));
  return (String(text).toLowerCase().replaceAll('ё','е').match(/[\p{L}]{3,}/gu)||[]).filter(w=>!skip.has(w));
}
function workRelated(text,entries){
  const stem=w=>w.length<5?w:w.replace(/(?:ями|ами|ему|ого|ому|ов|ая|ым|ые|ую|ый|ий|ом|ах|ях|а|и|ы|е|у|ю|я)$/u,'');
  const keys=new Set(workWords(text).map(stem));
  if(!keys.size)return [];
  const counts=new Map();
  const rows=entries.map(row=>{
    const terms=new Set(workWords([row.title,row.body,row.book,row.next,...(Array.isArray(row.tags)?row.tags:[])].join(' ')).map(stem));
    const hits=[...terms].filter(t=>keys.has(t));
    hits.forEach(k=>counts.set(k,(counts.get(k)||0)+1));
    return {row,hits,len:terms.size};
  });
  return rows.filter(r=>r.hits.length).map(r=>({...r,weight:r.hits.reduce((n,k)=>n+1+Math.log((entries.length+1)/(counts.get(k)+1)),0)/Math.sqrt(4+r.len)}))
    .sort((a,b)=>b.weight-a.weight).slice(0,4).map(v=>v.row);
}
function workEntryButton(row,{planner,esc,notebook,icon}){
  return `<button type="button" class="wr-row" data-entry-edit="${esc(row.id)}"><span>${esc(planner.dayLabel(row.day,{day:'numeric',month:'short'}))}</span><b>${esc(String(notebook.heading(row)||row.body).slice(0,86))}</b>${icon('chevron')}</button>`;
}
function workWeek(ctx,anchor) {
  const {planner,notebook,icon,esc}=ctx;
  const today=planner.dateKey(),end=anchor||today,start=planner.offset(end,-6);
  const rows=notebook.entries().filter(r=>r.day>=start&&r.day<=end);
  const topics=new Map(),next=[],ideas=rows.filter(r=>r.kind==='idea');
  for(const r of rows){
    const tags=Array.isArray(r.tags)?r.tags:[];
    const words=new Set([...tags.map(t=>String(t).toLowerCase()),...workWords([r.title,r.body].join(' '))]);
    for(const w of words)topics.set(w,(topics.get(w)||0)+1);
    if(r.next)next.push({row:r,step:r.next});
  }
  const weekly=[...topics.entries()].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const label=d=>planner.dayLabel(d,{day:'numeric',month:'short',year:'numeric'});
  const stats=[[rows.length,'Записей'],[ideas.length,'Идей'],[rows.filter(r=>['quote','book'].includes(r.kind)).length,'Цитат'],[next.length,'Шагов']];
  const days=Array.from({length:7},(_,i)=>planner.offset(start,i));
  const amounts=days.map(d=>rows.filter(r=>r.day===d).length),max=Math.max(1,...amounts);
  return `<section class="wr-week"><div class="wr-week-top"><h3>Семь дней в дневнике</h3>
    <div class="wr-proof-bar"><button data-week="-7" aria-label="На неделю назад">${icon('chevron')}</button><span role="status">${label(start)} — ${label(end)}</span>
      <button data-week="7" aria-label="На неделю вперёд" ${end>=today?'disabled':''}>${icon('chevron')}</button></div></div>
    <div class="wr-week-grid"><div><div class="wr-stats">${stats.map(([n,k])=>`<div><b>${n}</b>${k}</div>`).join('')}</div>
      <div class="wr-histogram">${days.map((day,i)=>`<a href="#saved/diary/${day}" aria-label="${label(day)} · записей ${amounts[i]}"><b>${amounts[i]}</b><span style="--value:${amounts[i]/max}"></span>${planner.dayLabel(day,{weekday:'short',day:'numeric'})}</a>`).join('')}</div></div>
      <div><h4>${rows.length?'К чему вы возвращались':'Начните с одной записи'}</h4>
      <p>${!rows.length?'За этот период нет записей. Добавьте заметку в дневник или выберите другую неделю.':weekly.length?'Слова и теги, которые встретились минимум в двух записях. Цифра показывает число записей.':'За эти дни пока нет повторяющихся слов и тегов. Сравните период с прошлой неделей.'}</p>
      <div class="wr-tags">${weekly.map(([word,n])=>`<span>${esc(word)} · ${n}</span>`).join('')}</div>
      ${ideas.length?`<h4>Идея, к которой можно вернуться</h4>${workEntryButton(ideas[0],ctx)}`:''}
      ${next.length?`<h4>Намеченные шаги</h4>${next.slice(0,5).map(({step,row})=>`<button class="wr-row" data-entry-edit="${esc(row.id)}"><b>${esc(step)}</b>${icon('arrow')}</button>`).join('')}`:''}
      <div class="paper-actions"><button type="button" class="button secondary" data-sheet-new="week">${icon('write')} Подвести итоги</button>
      <a href="#saved/diary" class="text-link">Дневник ${icon('arrow')}</a></div></div></div>
    ${rows.length?`<details class="wr-more"><summary>Все записи за период · ${rows.length}</summary>${rows.map(row=>workEntryButton(row,ctx)).join('')}</details>`:''}</section>`;
}
function workReview(mode,ctx,text){
  const {esc,icon}=ctx,weekly=mode==='week';
  return `<section class="wr-page wr-review">
    <header class="wr-heading"><h2>${weekly?'Обзор недели':'Из блокнота в дневник'}</h2><p>${weekly?'Посмотрите, что вы записали, какие темы повторялись и что стоит сделать дальше.':'Сфотографируйте лист сверху при ровном свете. Для точности можно выделить одну строку или набрать текст вручную.'}</p></header>
    <nav class="wr-subnav" aria-label="Разбор дневника"><a href="#stationery/scan" ${!weekly?'aria-current="page"':''}>Текст с фото</a><a href="#stationery/scan/week" ${weekly?'aria-current="page"':''}>Обзор недели</a></nav>
    ${weekly?`<div class="wr-week-mount">${workWeek(ctx)}</div>`:`<div class="wr-scan-grid">
      <div class="wr-scan-start">
        <label class="wr-drop"><input type="file" accept="image/jpeg,image/png,image/webp" id="wr-file">
          <svg aria-hidden="true" viewBox="0 0 96 70"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M8 22V6h16M72 6h16v16M8 48v16h16m64-16v16H72"/><path d="M28 20h40M28 35h40M28 50h23" stroke-opacity=".6"/><path d="M3 32h90" stroke="var(--gold)"/></g></svg>
          <b>Выбрать фото</b><span>JPEG, PNG или WebP до 20 МБ</span></label>
        <div class="wr-crop" hidden>
          <canvas aria-label="Фотография. Проведите по нужному участку, чтобы выделить его."></canvas>
          <p>Протяните рамку по тексту, чтобы оставить нужную часть снимка.</p>
          <div class="wr-crop-tools"><button data-rotate="left">↶ На 90°</button><button data-rotate="right">↷ На 90°</button>
          <button data-uncrop>Целый лист</button></div>
          <label class="wr-tilt">Наклон <input type="range" value="0" min="-12" max="12" step=".5" aria-label="Выровнять строки"><output>0°</output></label>
          <label class="wr-field">Как написан текст<select name="recognizer"><option value="hand">Слитный почерк · около 37 МБ</option><option value="print">Печатные буквы · около 17 МБ</option></select></label>
          <label class="wr-check"><input type="checkbox" name="single"> В рамке одна строка</label>
          <div class="paper-actions"><button type="button" class="button primary" data-recognize>Распознать текст</button>
          <button class="text-link" data-stop hidden>Остановить</button><button class="text-link" data-discard>Убрать снимок</button></div>
        </div>
        <p role="status" class="wr-feedback" data-ocr-status></p>
        <p class="wr-privacy">Распознавание на устройстве. При первом запуске загрузится только выбранная модель и общий модуль. Снимок остаётся в памяти вкладки до ухода со страницы. Для слитного почерка возможны ошибки.</p>
      </div>
      <div class="wr-scan-end">
        <label class="wr-field">Черновик<textarea maxlength="12000" id="wr-transcript" rows="9" placeholder="Позвонить поставщику завтра в 11:30&#10;Идея — собрать образцы на одном листе">${esc(text)}</textarea></label>
        <div class="paper-actions"><button class="button primary" data-transcript>${icon('write')} В дневник</button><button class="text-link" data-export-text>${icon('download')} Скачать TXT</button>
        <button class="text-link" data-example>Пример</button></div>
        <p class="wr-privacy">Проверьте текст перед сохранением. Новые строки с фото добавятся в конец. Черновик доступен до перезагрузки страницы.</p>
        <div data-insights></div>
      </div></div>`}
    </section>`;
}

function workReviewMount(root,ctx,signal,onDraft) {
  const {planner,notebook,esc,calendar,icon,onPlan}=ctx;
  const pick=s=>root.querySelector(s);
  const weekly=pick('.wr-week-mount');
  const modal=document.getElementById('notebook-dialog')||document.getElementById('notebook-title')?.closest('dialog');
  let end=planner.dateKey();
  if(weekly){
    const refresh=()=>{weekly.innerHTML=workWeek(ctx,end);};
    weekly.addEventListener('click',e=>{
      const b=e.target.closest('[data-week]');
      if(!b||b.disabled)return;
      end=planner.offset(end,Number(b.dataset.week));
      if(end>planner.dateKey())end=planner.dateKey();
      refresh();
      const target=pick('[data-week="'+b.dataset.week+'"]');
      (target.disabled?pick('[data-week="-7"]'):target).focus({preventScroll:true});
    });
    modal?.addEventListener('close',refresh,{signal});
    return;
  }
  const field=pick('#wr-transcript');
  if(!field)return;
  const input=pick('#wr-file'),crop=pick('.wr-crop'),drop=pick('.wr-drop'),canvas=pick('.wr-crop canvas');
  const tilt=pick('.wr-tilt input'),feedback=pick('[data-ocr-status]'),result=pick('[data-insights]');
  const start=pick('[data-recognize]'),stop=pick('[data-stop]');
  const page=document.createElement('canvas');
  let tips=[],timer,bitmap,worker,angle=0,box,down=null,job=0;
  const message=text=>{feedback.textContent=text;};
  function analyze(){
    const text=field.value.trim();
    const rows=text?workRelated(text,notebook.entries()):[];
    tips=workClues(text,planner);
    pick('[data-transcript]').disabled=pick('[data-export-text]').disabled=!text;
    result.innerHTML=!text?'':`<section class="wr-insights">
      <h3>Что можно сделать</h3>
      <p>${tips.length?'Предложения по словам и датам. Проверьте день и время. Ничего не добавляется автоматически.':'Для подсказки начните строку со слова «Идея», с действия или укажите дату.'}</p>
      ${tips.map(({line,day,time,kind},i)=>`<div><small>${[kind,day&&planner.dayLabel(day),time].filter(Boolean).map(esc).join(' · ')}</small>
        <p>${esc(line)}</p><div class="paper-actions">
        ${kind==='Идея'?`<button type="button" class="text-link" data-tip="${i}" data-action="idea">${icon('bulb')} Сохранить идею</button>`:
        `<button type="button" class="text-link" data-tip="${i}" data-action="task">${icon('check')} В мой путь</button>`}
        <button type="button" class="text-link" data-tip="${i}" data-action="date">${icon('calendar')} В календарь</button></div></div>`).join('')}
      ${rows.length?`<h3>Похожее в дневнике</h3><p>По совпадающим словам в записях.</p>${rows.map(row=>workEntryButton(row,ctx)).join('')}`:''}
    </section>`;
  }
  function update(){
    onDraft(field.value);
    clearTimeout(timer);analyze();
  }
  field.addEventListener('input',()=>{
    onDraft(field.value);
    clearTimeout(timer);timer=setTimeout(analyze,240);
    const empty=!field.value.trim();
    pick('[data-transcript]').disabled=pick('[data-export-text]').disabled=empty;
    result.replaceChildren();
  });
  modal?.addEventListener('close',analyze,{signal});
  function busy(value){
    start.disabled=value;stop.hidden=!value;input.disabled=value;pick('[name=recognizer]').disabled=value;
    crop.querySelectorAll('button:not([data-stop]),input').forEach(b=>b.disabled=value);
    canvas.style.pointerEvents=value?'none':'';
  }
  function abort(){
    job++;worker?.terminate();worker=null;busy(false);
  }
  function discard(){
    abort();bitmap?.close();bitmap=null;input.value='';
    drop.hidden=false;crop.hidden=true;angle=0;tilt.value='0';pick('.wr-tilt output').textContent='0°';
    page.width=page.height=canvas.width=canvas.height=1;box=down=null;
    message('');
  }
  function paint(){
    const context=canvas.getContext('2d');
    context.drawImage(page,0,0);
    if(!box)return;
    const {x,y,w,h}=box;
    context.fillStyle='#1615128e';
    context.fillRect(0,0,page.width,page.height);
    context.drawImage(page,x,y,w,h,x,y,w,h);
    context.lineWidth=Math.max(2,page.width/240);
    context.strokeStyle='#ff692d';context.strokeRect(x,y,w,h);
  }
  function rotate(){
    if(!bitmap)return;
    const radians=(angle+Number(tilt.value))*Math.PI/180;
    const {width:w,height:h}=bitmap,cos=Math.abs(Math.cos(radians)),sin=Math.abs(Math.sin(radians));
    const size=Math.min(1,2200/Math.max(w*cos+h*sin,w*sin+h*cos));
    page.width=canvas.width=Math.max(1,Math.round(size*(w*cos+h*sin)));
    page.height=canvas.height=Math.max(1,Math.round(size*(w*sin+h*cos)));
    const context=page.getContext('2d',{willReadFrequently:true});
    context.fillStyle='#fff';context.fillRect(0,0,page.width,page.height);
    context.translate(page.width/2,page.height/2);context.rotate(radians);
    context.imageSmoothingQuality='high';
    context.drawImage(bitmap,-w*size/2,-h*size/2,w*size,h*size);
    box=down=null;paint();
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [Math.max(0,Math.min(page.width,Math.round((e.clientX-r.x)*page.width/r.width))),
      Math.max(0,Math.min(page.height,Math.round((e.clientY-r.y)*page.height/r.height)))];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||start.disabled)return;
    canvas.setPointerCapture(e.pointerId);down=point(e);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!down||!e.isPrimary)return;
    const [x,y]=point(e);
    box={x:Math.min(x,down[0]),y:Math.min(y,down[1]),w:Math.abs(x-down[0]),h:Math.abs(y-down[1])};
    paint();
  });
  canvas.addEventListener('lostpointercapture',()=>{
    down=null;
    if(box&&(box.h<12||box.w<16))box=null;
    paint();
  });
  tilt.addEventListener('input',()=>{pick('.wr-tilt output').textContent=tilt.value+'°';rotate();});
  async function load(file){
    if(!file||start.disabled)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024){
      message('Нужна фотография JPEG, PNG или WebP размером до 20 МБ.');return;
    }
    discard();
    const token=job;
    try{
      message('Открываем фотографию…');
      const source=await createImageBitmap(file);
      if(signal.aborted||token!==job){source.close();return;}
      bitmap=source;crop.hidden=false;drop.hidden=true;rotate();message('');
    }catch{message('Снимок не открылся. Выберите другую фотографию или введите текст справа.');}
  }
  input.addEventListener('change',()=>load(input.files[0]));
  drop.addEventListener('dragover',e=>{e.preventDefault();});
  drop.addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0]);});
  function recognize(){
    if(!bitmap||start.disabled)return;
    const capacity=field.maxLength-field.value.length;
    if(capacity<2){message('В черновике нет места. Сначала сохраните его.');return;}
    busy(true);message('Ищем строки на листе…');
    try{
      const {x,y,w,h}=box||{x:0,y:0,w:page.width,h:page.height};
      const pixels=page.getContext('2d').getImageData(x,y,w,h).data.buffer;
      worker=worker||new Worker('./js/work-ocr.js',{type:'module'});
      worker.onerror=e=>{e.preventDefault();abort();message('Не удалось открыть модуль. Проверьте интернет при первом запуске или введите текст вручную.');};
      worker.onmessage=({data})=>{
        if(signal.aborted)return;
        if(data.kind==='loading'){message('Загружаем модель для чтения на устройстве…');return;}
        if(data.kind==='progress'){message('Читаем строку '+data.now+' из '+data.count);return;}
        busy(false);
        if(data.kind==='error'){abort();message('Модуль недоступен. Проверьте подключение при первой загрузке или введите текст вручную.');return;}
        if(!data.lines?.length){message('Не удалось выделить строки. Уточните рамку, выровняйте лист или отметьте «В рамке одна строка».');return;}
        const value=data.lines.map(line=>line.value).join('\n');
        const noisy=data.lines.filter(line=>line.score<.8).length;
        const combined=[field.value.trimEnd(),value].filter(Boolean).join('\n');
        if(combined.length>field.maxLength){
          planner.download('Черновик FOUNDER.txt',value);
          message('Для черновика текст слишком длинный. Распознанный фрагмент скачан в TXT, прежний текст сохранён.');
          return;
        }
        field.value=combined;
        update();
        message(`Добавлено строк · ${data.lines.length}. ${noisy?'Проверьте особенно внимательно. Модель не уверена в части слов.':'Сверьте слова, даты и числа со снимком.'}${data.limit?' Обработаны первые 80 фрагментов. Выделите продолжение.':''}`);
      };
      worker.postMessage({width:w,height:h,pixels,recognizer:pick('[name=recognizer]').value,single:pick('[name=single]').checked},[pixels]);
    }catch{abort();message('Браузер не смог прочитать фото. Попробуйте файл поменьше или введите текст вручную.');}
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.rotate){angle+=d.rotate==='left'?-90:90;rotate();}
    else if(d.uncrop!==undefined){box=null;paint();}
    else if(d.discard!==undefined)discard();
    else if(d.recognize!==undefined)recognize();
    else if(d.stop!==undefined){abort();message('Распознавание остановлено.');}
    else if(d.example!==undefined){
      const sample='Идея — сделать набор образцов для заказчика\nПозвонить поставщику завтра в 11:30\nПодготовить макет к пятнице';
      const appended=[field.value.trimEnd(),sample].filter(Boolean).join('\n');
      if(appended.length<=field.maxLength&&!field.value.includes(sample)){field.value=appended;update();}
      field.focus();
    }else if(d.exportText!==undefined)planner.download('Черновик FOUNDER.txt',field.value);
    else if(d.transcript!==undefined&&field.value.trim())notebook.fromScan(field.value,'Из блокнота');
    else if(d.tip!==undefined){
      const t=tips[Number(d.tip)];if(!t)return;
      if(d.action==='date')calendar.suggest(t.line,t.day,t.time);
      else if(d.action==='task')onPlan({text:t.line,sourceTitle:'Из блокнота',sourceId:'workroom',href:'#stationery/scan'});
      else if(d.action==='idea')notebook.fromScan(t.line,'Идея из блокнота','idea');
    }
  },{signal});
  signal.addEventListener('abort',()=>{clearTimeout(timer);abort();bitmap?.close();bitmap=null;},{once:true});
  analyze();
}
