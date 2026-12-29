'use strict';

const workSizes={A4:[210,297],A5:[148,210],A6:[105,148],B5:[176,250]};
const workColors={
  sienna:['Терракота','#ad4321','#ffe4bc'],navy:['Чернильный','#16324f','#f3d39d'],
  leaf:['Оливковый','#3e4d32','#f8ebc8'],port:['Бордо','#70283d','#ffe2be'],
  black:['Графит','#212221','#eadabe'],white:['Без заливки','#fffdf8','#252320']
};
const workLayouts={dot:'В точку',grid:'Клетка',line:'Линейка',plain:'Чистый лист'};
const workSections={notes:'Заметки',sketch:'Лист для эскиза',month:'Календарь месяца',week:'План недели',money:'Финансы',habits:'Привычки',ideas:'Банк идей',reading:'Чтение',review:'Итоги месяца',meeting:'Встречи',decision:'Дневник решений'};
const workMaxPages=160;
const workPages=config=>config.sections.reduce((sum,s)=>sum+s.count,config.cover?1:0);
function workConfig(source={},today=new Date()) {
  const take=(obj,key,other)=>Object.hasOwn(obj,key)?key:other;
  const month=String(today.getMonth()+1).padStart(2,'0');
  const sections=[];
  let left=workMaxPages-(source.cover!==false?1:0);
  for (const item of Array.isArray(source.sections)?source.sections.slice(0,24):[]) {
    if (!item||!Object.hasOwn(workSections,item.type)||!left) continue;
    const count=Math.min(left,Math.max(1,Math.trunc(Number(item.count))||1));
    sections.push({type:item.type,count}); left-=count;
  }
  const start=/^(19|20|21)\d\d-(0[1-9]|1[0-2])$/.test(source.start)?source.start:today.getFullYear()+'-'+month;
  return {name:String(source.name??'Мой рабочий блокнот').replace(/[\r\n\t]/g,' ').slice(0,60),
    size:take(workSizes,source.size,'A5'),color:take(workColors,source.color,'sienna'),
    layout:take(workLayouts,source.layout,'dot'),cover:source.cover!==false,start,
    sections:sections.length?sections:[{type:'month',count:1},{type:'week',count:5},{type:'ideas',count:2},{type:'notes',count:4}]};
}
function workPageAt(config,num) {
  let pos=num-(config.cover?1:0);
  if(pos<0) return {type:'cover',title:'Обложка',ix:-1,offset:0};
  const counts={};
  for (const [ix,{type,count}] of config.sections.entries()) {
    if (pos<count) return {type,title:workSections[type],ix,offset:(counts[type]||0)+pos};
    pos-=count; counts[type]=(counts[type]||0)+count;
  }
  return null;
}

// A single drawing in millimetres drives the preview and the PDF.
// Positions follow the page size. Writing pitch stays physical across formats.
function workDrawing(config,num) {
  const [w,h]=workSizes[config.size],s=w/148;
  const info=workPageAt(config,num);
  const {type,offset}=info;
  const [,base,light]=workColors[config.color];
  const accent=config.color==='white'?'#383832':base;
  const ops=[],ink='#252626',muted='#595956',rule='#c1c3be';
  const box=(x,y,width,height,col)=>ops.push(['rect',x,y,width,height,col]);
  const line=(x,y,end,bottom,col=rule,stroke=.18,dots=false)=>ops.push(['line',x,y,end,bottom,col,stroke,dots]);
  const text=(str,x,y,mm=3.6,bold=false,col=ink,align='left',max=w-2*left)=>ops.push(['text',String(str),x,y,Math.max(2.6,mm*s),bold,col,align,max]);
  const left=13*s,right=w-left,span=right-left;
  const x=f=>left+span*f;
  const title=(config.name.trim()||'Мой блокнот').replace(/[^\u0020-\u007e\u00a0-\u00ff\u0400-\u04FF\u2010-\u2026№₽]/gu,'·');
  const [year,month]=config.start.split('-').map(Number);
  const date=new Date(year,month-1+(type==='week'?0:offset),1,12);
  const monthName=d=>d.toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(/\s*г\.$/,'');
  const format=d=>d.toLocaleDateString('ru-RU',{month:'short',day:'numeric'}).replace(/\.$/,'');
  const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const hr=y=>line(left,y,right,y);
  if(type==='cover'){
    if(config.color!=='white') box(0,0,w,h,base);
    text('FOUNDER.',left,23*s,5,true,light);text(config.size,right,23*s,4,false,light,'right');
    line(left,29*s,right,29*s,light,.26);
    const rows=[]; let buf='';
    for (const word of title.split(/\s+/).flatMap(v=>v.match(/.{1,18}/gu)||[])) {
      if (buf&&buf.length+word.length>17) {rows.push(buf); buf='';}
      buf+=(buf?' ':'')+word;
    }
    if(buf) rows.push(buf);
    rows.forEach((row,i)=>text(row,left,h*.51+(i-(rows.length-1)/2)*16.5*s,11.8,true,light));
    for (let i=0;i<10;i++) line(left+i*3.9*s,h-49*s,left+i*3.9*s+13*s,h-36*s,light,.38*s);
    text('Принадлежит',left,h-20*s,3.3,false,light);
    line(left+30*s,h-19*s,right,h-19*s,light,.25);
    return {w,h,ops,info};
  }
  const top=36*s,bottom=h-21*s;
  function writing(a,b,style=config.layout,from=left,to=right) {
    const pitch=style==='line'?7:5;
    if(style==='plain') return;
    for(let y=a;y<=b+.01;y+=pitch) line(from,y,to,y,style==='dot'?'#9da19e':rule,style==='dot'?.42:.14,style==='dot');
    if(style==='grid')for(let c=from;c<=to+.01;c+=pitch)line(c,a,c,a+Math.floor((b-a+.01)/pitch)*pitch,rule,.14);
  }
  text('FOUNDER.',left,13*s,3.3,true,accent);
  text(title,right,13*s,3.2,false,muted,'right',span*.67);
  text(info.title,left,26*s,7.2,true,ink,'left',span*.6);
  let how='';
  if (['month','habits','money','review'].includes(type)) how=monthName(date);
  if(type==='week'){
    date.setDate(1-(date.getDay()+6)%7+7*offset);
    const end=new Date(date);end.setDate(end.getDate()+6);
    how=format(date)+' — '+format(end)+' '+end.getFullYear();
  }
  if(how)text(how,right,26*s,3.7,true,accent,'right',span*.39);
  else line(x(.74),26*s,right,26*s);
  line(left,30*s,right,30*s,accent,.4);
  const step=(bottom-top)/6;
  if(type==='month'){
    const dow=(date.getDay()+6)%7;
    const total=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
    const pitch=(bottom-top-33*s)/6;
    for(let i=0;i<7;i++)text(days[i],x((i+.5)/7),top+2*s,3.6,true,i>=5?accent:muted,'center');
    for(let i=0;i<=7;i++)line(x(i/7),top+6*s,x(i/7),top+6*s+6*pitch);
    for(let j=0;j<=6;j++)hr(top+6*s+j*pitch);
    for(let i=0;i<total;i++) {
      const ix=i+dow,weekDay=ix%7;
      text(i+1,x(weekDay/7)+1.9*s,top+11*s+Math.floor(ix/7)*pitch,3.2,true,weekDay>=5?accent:ink);
    }
    text('Главное на месяц',left,bottom-19*s,4,true,accent);
    writing(bottom-16*s,bottom,'line');
  } else if(type==='week'){
    for(let i=0;i<8;i++) {
      const y=top+i*(bottom-top)/8;
      const d=new Date(date);d.setDate(d.getDate()+i);
      text(i===7?'Итог':days[i],left,y+5*s,4.3,true,i>4?accent:ink);
      if(i<7)text(format(d),left,y+11*s,3.1,false,muted);
      writing(y+3*s,y+(bottom-top)/8-3*s,config.layout,x(.19),right);
      hr(y+(bottom-top)/8);
    }
  } else if(type==='money'){
    const cols=[0,.14,.51,.68,.85,1],labels=['Дата','Статья','Доход','Расход','Итог'];
    const end=bottom-22*s;
    labels.forEach((v,i)=>text(v,x(cols[i])+s,top+3*s,3.55,true,accent,'left',span*(cols[i+1]-cols[i])-2*s));
    for (const f of cols.slice(1,-1)) line(x(f),top+6*s,x(f),end);
    const rows=Math.max(7,Math.floor((end-top-6*s)/8));
    for(let j=0;j<=rows;j++)hr(top+6*s+j*(end-top-6*s)/rows);
    text('Остаток на начало',left,end+10*s,3.4,true);line(x(.4),end+10*s,right,end+10*s);
    text('Остаток на конец',left,bottom-2*s,3.4,true);line(x(.4),bottom-2*s,right,bottom-2*s);
  } else if(type==='habits'){
    const total=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
    for(let k=0;k<2;k++){
      const y=top+5*s+k*2.4*step;
      const cols=k?total-16:16;
      const p=i=>x(.28+.72*i/16);
      text('Привычка',left,y,3.4,true,accent);
      for(let i=0;i<cols;i++)text(k*16+i+1,p(i+.5),y,3.1,true,ink,'center');
      for(let i=0;i<=cols;i++)line(p(i),y+2*s,p(i),y+2*s+step*1.95);
      for(let i=0;i<=6;i++)hr(y+2*s+i*step*1.95/6);
    }
    text('Что помогало продолжать?',left,bottom-step*.85,3.8,true,accent);
    writing(bottom-step*.6,bottom,'line');
  } else if(type==='sketch'){
    const end=top+step*4.25;
    text('Объект',left,top+3*s,4.1,true,accent);
    line(left+20*s,top+4*s,right,top+4*s);
    const start=top+10*s;
    line(left,start,right,start);line(left,start,left,end);line(right,start,right,end);hr(end);
    writing(start+4*s,end-4*s,config.layout,left+4*s,right-4*s);
    text('Детали и размеры',left,end+8*s,4.1,true,accent);
    text('Что нужно проверить',x(.52),end+8*s,4.1,true,accent);
    writing(end+15*s,bottom,'line',left,x(.48));
    writing(end+15*s,bottom,'line',x(.52),right);
  } else if(type==='notes'){
    writing(top,bottom);
  } else {
    const prompts={
      ideas:['Что заметил','Кому это поможет','Как проверить за неделю','Первый шаг'],
      reading:['Книга, автор, страница','Цитата','Моя мысль','Где это применю'],
      review:['Что получилось','Что помешало','От чего откажусь','Главный шаг следующего месяца'],
      meeting:['Дата и участники','Что обсудили','О чём договорились','Кто, что и к какому сроку сделает'],
      decision:['Выбор и альтернатива','Факты и допущения','Прогноз и уверенность','Когда сверю с результатом']
    }[type];
    prompts.forEach((p,i)=>{
      const y=top+i*(bottom-top)/4;
      text(p,left,y+4*s,4.1,true,accent);
      writing(y+11*s,y+(bottom-top)/4-3*s);
    });
  }
  line(left,h-15*s,right,h-15*s,accent,.23);
  text(info.title,left,h-9*s,3.25,false,muted);
  text(String(num+(config.cover?0:1)).padStart(2,'0'),right,h-9*s,3.6,true,accent,'right');
  return {w,h,ops,info};
}

function workCanvas(canvas,config,num,pixels=920) {
  const {w,h,ops}=workDrawing(config,num);
  const ratio=pixels/w;
  canvas.width=pixels;canvas.height=Math.round(pixels*h/w);
  const ctx=canvas.getContext('2d');
  ctx.scale(ratio,ratio);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  for(const [op,a,b,c,d,e,f,g,i] of ops){
    if(op==='rect'){ctx.fillStyle=e;ctx.fillRect(a,b,c,d);}
    if(op==='line'){
      ctx.strokeStyle=e;ctx.lineWidth=f;ctx.setLineDash(g?[.45,4.55]:[]);
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();
    }
    if(op==='text'){
      ctx.textAlign=g;ctx.fillStyle=f;
      // Draw at device scale so narrow lettering keeps its metrics on small canvases.
      ctx.save();ctx.scale(1/ratio,1/ratio);
      ctx.font=`${e?700:400} ${d*ratio}px "PT Sans Print", Arial, sans-serif`;
      ctx.fillText(a,b*ratio,c*ratio,i*ratio);ctx.restore();
    }
  }
}
let workPrintAssets;
function workGetPDF(){
  if(workPrintAssets) return workPrintAssets;
  const script=new Promise((resolve,reject)=>{
    if(window.jspdf?.jsPDF) return resolve(window.jspdf.jsPDF);
    const tag=document.createElement('script');tag.src='./js/vendor/jspdf-4.2.1.min.js';
    tag.onload=()=>window.jspdf?.jsPDF?resolve(window.jspdf.jsPDF):reject(new Error('jsPDF'));
    tag.onerror=()=>{tag.remove();reject(new Error('script'));};
    document.head.append(tag);
  });
  const font=async weight=>{
    const r=await fetch('./assets/fonts/PT_Sans-Web-'+weight+'.ttf');
    if(!r.ok) throw new Error('font');
    const bytes=new Uint8Array(await r.arrayBuffer());let data='';
    for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(data);
  };
  workPrintAssets=Promise.all([script,font('Regular'),font('Bold')]).catch(err=>{workPrintAssets=null;throw err;});
  return workPrintAssets;
}
async function workPDF(config,progress=()=>{},signal){
  const [Pdf,regular,bold]=await workGetPDF();
  const format=workSizes[config.size];
  const doc=new Pdf({orientation:'portrait',unit:'mm',format,compress:true,putOnlyUsedFonts:true,precision:3});
  doc.setProperties({title:config.name||'Блокнот',author:'FOUNDER',subject:config.size});
  for(const [key,content] of [['normal',regular],['bold',bold]]){
    doc.addFileToVFS(key+'.ttf',content);
    doc.addFont(key+'.ttf','PTSans',key);
  }
  const count=workPages(config);
  for(let p=0;p<count;p++){
    if(signal?.aborted) return;
    if(p) doc.addPage(format,'portrait');
    for(const [op,a,b,c,d,e,f,g,i] of workDrawing(config,p).ops){
      if(op==='rect'){doc.setFillColor(e);doc.rect(a,b,c,d,'F');}
      if(op==='line'){
        doc.setDrawColor(e);doc.setLineWidth(f);doc.setLineDashPattern(g?[.45,4.55]:[],0);
        doc.line(a,b,c,d);
      }
      if(op==='text'){
        doc.setFont('PTSans',e?'bold':'normal');doc.setTextColor(f);
        const sz=d*72/25.4;
        doc.setFontSize(sz);
        const tw=doc.getTextWidth(a);
        if(tw>i)doc.setFontSize(sz*i/tw);
        doc.text(a,b,c,{align:g});
      }
    }
    if(p%6===0||p===count-1) {
      progress(p+1,count);
      await new Promise(r=>setTimeout(r,0));
    }
  }
  if(!signal?.aborted)return doc.output('blob');
}
function workPalette(sel,esc) {
  return `<div class="wr-palette" role="group" aria-label="Цвет обложки">${Object.entries(workColors).map(([key,[title,color]])=>
    `<button type="button" style="--swatch:${color}" title="${esc(title)}" aria-label="${esc(title)}" data-wr-color="${key}" aria-pressed="${sel===key}"></button>`).join('')}</div>`;
}
function workDesigner(source,ctx) {
  const {esc,icon,planner}=ctx;
  const c=workConfig(source);
  const select=(label,id,entries,active)=>`<label class="wr-field">${label}<select name="${id}">${Object.entries(entries).map(([key,value])=>`<option value="${key}" ${key===active?'selected':''}>${esc(value)}</option>`).join('')}</select></label>`;
  const sizing=Object.fromEntries(Object.entries(workSizes).map(([k,v])=>[k,k+' · '+v.join(' × ')+' мм']));
  return `<section class="wr-page wr-designer">
    <header class="wr-heading"><h2>Соберите блокнот</h2><p>Выберите оформление и порядок разделов. Перед печатью можно пролистать весь блокнот.</p>
      <button type="button" class="text-link wr-jump" data-proof-jump>К макету и PDF ${icon('arrow')}</button></header>
    <div class="wr-design-grid">
      <form class="wr-spec" id="wr-designer" autocomplete="off">
        <fieldset><legend><span>01</span>Оформление</legend>
          <label class="wr-field">Название<input name="name" value="${esc(c.name)}" maxlength="60" placeholder="Мой блокнот"></label>
          <div class="wr-pair">${select('Формат','size',sizing,c.size)}${select('Разметка','layout',workLayouts,c.layout)}</div>
          <div class="wr-pair"><label class="wr-field">Первый месяц<input name="start" type="month" min="1900-01" max="2199-12" value="${c.start}" required></label>
          <label class="wr-check"><input name="cover" type="checkbox" ${c.cover?'checked':''}> Добавить обложку</label></div>
          <div class="wr-swatch-line">${workPalette(c.color,esc)}<span data-wr-color-name>${workColors[c.color][0]}</span></div>
        </fieldset>
        <fieldset><legend><span>02</span>Разделы</legend>
          <div id="wr-stack"></div>
          <div class="wr-add">${select('Добавить раздел','add',workSections,'habits')}<button class="button secondary" type="button" data-wr-add>${icon('plus')} Добавить</button></div>
          <small>До 24 разделов и ${workMaxPages} страниц. Каждая новая неделя начинается в понедельник. Отсчёт идёт с недели, в которую попало первое число.</small>
        </fieldset>
      </form>
      <div class="wr-proof" tabindex="-1" aria-label="Макет для печати" role="group">
        <div class="wr-proof-top"><span class="kind">Макет для печати</span><span data-wr-dims></span></div>
        <div class="wr-paper-preview"><canvas aria-label="Предпросмотр страницы" role="img"></canvas></div>
        <div class="wr-proof-bar"><button type="button" data-turn="-1" aria-label="Предыдущая страница">${icon('chevron')}</button>
          <span role="status" data-wr-page></span>
          <button type="button" data-turn="1" aria-label="Следующая страница">${icon('chevron')}</button></div>
        <input type="range" min="1" max="${workPages(c)}" value="1" aria-label="Перейти к странице" class="wr-slider">
        <div class="paper-actions"><button class="button primary" type="submit" form="wr-designer">${icon('download')} Скачать PDF</button>
          <button class="button secondary" type="button" data-design-save>${icon('bookmark')} В коллекцию</button></div>
        <p class="wr-feedback" data-print-note role="status"></p>
        <button type="button" class="text-link wr-jump" data-edit-jump>Вернуться к настройкам ${icon('arrow')}</button>
      </div>
    </div>
    <div class="wr-tip"><b>Для печати</b><p>Выберите масштаб 100 % для исходного формата. На A4 можно напечатать две страницы A5. Для экономии чернил выберите белую обложку. Заголовки лучше писать на русском или латиницей, редкие символы и эмодзи заменятся точкой.</p></div>
    <div class="wr-footnav"><a href="#stationery/templates">15 готовых листов ${icon('arrow')}</a><a href="#stationery/collection">Мои макеты ${icon('arrow')}</a></div>
  </section>`;
}
function workDesignMount(root,cfg,ctx,signal,onDraft) {
  const form=root.querySelector('#wr-designer');
  if(!form)return;
  const {planner,esc}=ctx;
  const config=workConfig(cfg);
  const pick=s=>root.querySelector(s);
  const stack=pick('#wr-stack'),slider=pick('.wr-slider'),status=pick('[data-print-note]'),canvas=pick('.wr-paper-preview canvas');
  const total=()=>workPages(config);
  let num=0,printing=false;
  const go=ix=>{num=(config.cover?1:0)+config.sections.slice(0,ix).reduce((a,b)=>a+b.count,0);};
  function draw(){
    if(signal.aborted)return;
    num=Math.max(0,Math.min(total()-1,num));
    workCanvas(canvas,config,num,Math.min(1300,Math.max(740,Math.round((canvas.clientWidth||400)*devicePixelRatio))));
    const info=workPageAt(config,num),text=info.title+' · '+(num+1)+' / '+total();
    pick('[data-wr-page]').textContent=text;
    canvas.setAttribute('aria-label',text);
    pick('[data-wr-dims]').textContent=config.size+' · '+workSizes[config.size].join(' × ')+' мм';
    slider.max=total();slider.value=num+1;
    root.querySelectorAll('[data-turn]').forEach(b=>b.disabled=Number(b.dataset.turn)<0?num===0:num===total()-1);
    stack.querySelectorAll('.wr-stack-row').forEach((row,i)=>row.classList.toggle('is-current',i===info.ix));
    pick('[data-wr-add]').disabled=config.sections.length>=24||total()>=workMaxPages;
    form.elements.cover.disabled=!config.cover&&total()>=workMaxPages;
    onDraft(config);
  }
  function rows(){
    stack.innerHTML=config.sections.map((s,i)=>`<div class="wr-stack-row" data-ix="${i}">
      <button type="button" data-stack="go" title="К первой странице раздела">${esc(workSections[s.type])}</button>
      <input type="number" min="1" step="1" max="${workMaxPages}" value="${s.count}" aria-label="${esc(workSections[s.type])} · страниц" required>
      <button type="button" data-stack="up" aria-label="Поднять раздел" ${!i?'disabled':''}>↑</button>
      <button type="button" data-stack="down" aria-label="Опустить раздел" ${i===config.sections.length-1?'disabled':''}>↓</button>
      <button type="button" data-stack="delete" aria-label="Убрать раздел" ${config.sections.length===1?'disabled':''}>×</button></div>`).join('');
    draw();
  }
  function changed(){
    if(!printing)status.textContent='';
    config.name=form.elements.name.value;
    config.layout=form.elements.layout.value;
    config.size=form.elements.size.value;
    if(form.elements.start.value&&form.elements.start.validity.valid)config.start=form.elements.start.value;
    config.cover=form.elements.cover.checked;
  }
  form.addEventListener('input',e=>{
    changed();
    const row=e.target.closest('.wr-stack-row');
    if(row){
      if(!e.target.value)return;
      const i=Number(row.dataset.ix),s=config.sections[i];
      const cap=workMaxPages-total()+s.count;
      const n=Math.min(cap,Math.max(1,Math.floor(e.target.valueAsNumber)||1));
      if(n!==e.target.valueAsNumber){e.target.value=n;status.textContent='Для этого раздела доступно от 1 до '+cap+' страниц.';}
      s.count=n;go(i);
    } else if (e.target.name==='layout'&&num===0&&config.cover) {
      const i=config.sections.findIndex(x=>['notes','ideas','week','money','review','reading','meeting','decision'].includes(x.type)&&x.type!=='money');
      if(i>=0)go(i);
    } else if(e.target.name==='cover'||(e.target.name==='name'&&config.cover))num=0;
    draw();
  });
  form.addEventListener('focusout',e=>{
    const row=e.target.closest('.wr-stack-row');
    if(row&&!e.target.value&&e.target.type==='number')e.target.value=config.sections[Number(row.dataset.ix)].count;
  });
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled||signal.aborted)return;
    const d=button.dataset;
    if(d.proofJump!==undefined||d.editJump!==undefined){
      const section=d.proofJump!==undefined?pick('.wr-proof'):form;
      section.tabIndex=-1;
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    } else if(d.wrColor){
      config.color=d.wrColor;
      root.querySelectorAll('[data-wr-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      pick('[data-wr-color-name]').textContent=workColors[config.color][0];
      if(config.cover)num=0;draw();
    } else if(d.turn){
      num+=Number(d.turn);draw();
    } else if(d.wrAdd!==undefined){
      if(config.sections.length>=24||total()>=workMaxPages)return;
      config.sections.push({type:form.elements.add.value,count:1});
      go(config.sections.length-1);rows();
      stack.lastElementChild.querySelector('input').focus({preventScroll:true});
    } else if(d.stack){
      const i=Number(button.closest('.wr-stack-row').dataset.ix),list=config.sections;
      if(d.stack==='go'){go(i);draw();return;}
      const to=d.stack==='delete'?Math.min(i,list.length-2):i+(d.stack==='up'?-1:1);
      if(to<0||to>=list.length)return;
      if(d.stack==='delete')list.splice(i,1);
      else [list[to],list[i]]=[list[i],list[to]];
      go(to);rows();
      const target=stack.children[to].querySelector('[data-stack="'+d.stack+'"]');
      (target.disabled?stack.children[to].firstElementChild:target).focus({preventScroll:true});
    } else if(d.designSave!==undefined){
      if(!form.reportValidity())return;
      const saved=planner.list('design');
      if(saved.some(s=>JSON.stringify(s.config)===JSON.stringify(config))){status.textContent='Этот макет уже в коллекции.';return;}
      if(planner.save('design',{id:planner.uid(),day:planner.dateKey(),created:Date.now(),config})){
        status.textContent='Макет сохранён в «Моей коллекции» в этом браузере.';
      }
    }
  },{signal});
  slider.addEventListener('input',()=>{num=Number(slider.value)-1;draw();});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(printing)return;
    const copy=workConfig(config),button=pick('button[form="wr-designer"]');
    printing=true;button.disabled=true;status.textContent='Готовим шрифты…';
    try {
      const pdf=await workPDF(copy,(i,n)=>{status.textContent=`Страница ${i} из ${n}…`;},signal);
      if(pdf&&!signal.aborted){
        planner.download(planner.stem(copy.name||'Блокнот')+' — '+copy.size+'.pdf',pdf,'application/pdf');
        status.textContent=`PDF готов · ${copy.size} · страниц ${workPages(copy)}`;
      }
    }catch{status.textContent='Не удалось собрать PDF. Сохраните макет в коллекции и повторите с подключением к сети.';}
    finally{printing=false;button.disabled=false;}
  });
  rows();
  Promise.all([400,700].map(w=>document.fonts.load(w+' 32px "PT Sans Print"','Я'))).then(draw).catch(()=>{});
}
