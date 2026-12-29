'use strict';

const workTabs={'':'Витрина',notebooks:'Блокноты',tools:'Инструменты',inside:'Внутри блокнота',methods:'Методики',desks:'Столы',lab:'Лаборатория',workshop:'Мастерская',collection:'Моя коллекция',people:'Кто как пишет',templates:'Шаблоны',kits:'Подбор набора',scan:'Текст с фото'};
const workMenu=['','notebooks','tools','inside','methods','desks','lab','workshop','collection'];
const workPath=item=>'#stationery/'+(item.book?'notebooks/':'tools/')+item.id;
const workProductImages={
  index:'books',md:'pencil',pocket:'field',classic:'classic',date:'week',basic:'minimalist',rhodia:'rhodia',claire:'founder',
  stalogy:'bujo',traveler:'leather',filofax:'week',plotter:'leather',kokuyo:'campus',
  energel:'energel',muji:'gel',acro:'acro',safari:'safari',frixion:'frixion',lumograph:'mars',graphgear:'graphgear',mono:'mono',ruler:'architect',
  mild:'highlighter',boss:'boss',flags:'designer',kaweco:'special',twsbi:'eco',pelikan:'pelikan',pilot:'mr',rot:'rot',kuru:'toga',ohto:'needle',
  pouch:'case',stencil:'stencil',clips:'clips',cover:'leather',inkblue:'iro',inkwater:'waterman',inkpel:'royal'
};
const workExact=new Set(['classic','rhodia','kokuyo','energel','acro','safari','frixion','graphgear','mono','boss','twsbi','pelikan','pilot','rot','kuru','inkpel','lumograph']);
const workFountain=['safari','kaweco','twsbi','pelikan','pilot'];
const workGroups=[['','Все'],['writing','Письмо'],['pens','Перьевые'],['inks','Чернила'],['drawing','Для схем'],['marks','Разметка'],['cases','Аксессуары']];
// Change on Monday, using the local calendar even when the site is offline.
const workChallenges={
  bullet:'Перенесите с прошлой недели только три дела. Что можно вычеркнуть уже сегодня?',
  zettel:'Найдите две записи о разных клиентах. Запишите одну причину, по которой они выбрали вас.',
  card:'Возьмите одну цитату из книги. Запишите, какое решение в своём деле вы бы изменили после прочтения.',
  gtd:'Выберите задачу, которую откладываете. Какое первое действие займёт меньше десяти минут?',
  blocks:'Найдите в календаре час без встреч. Какой результат можно получить за это время?',
  free:'Напишите от руки всё, что мешает начать проект. Подчеркните вопрос, на который можете ответить сегодня.',
  sketchnote:'Нарисуйте путь от первого запроса до оплаты. Где клиент слишком долго ждёт ответа?',
  decision:'Выберите одно решение этой недели. Запишите ожидаемый результат и дату, когда его проверите.',
  focus:'Запишите, за что благодарны своей команде. Вечером вернитесь к записи и отметьте одну удачу дня.',
  mindmap:'Поместите в центр страницы новый продукт. Нарисуйте три ветки для покупателей, расходов и первых продаж.'
};
function workPick(today=new Date()){
  const epoch=Date.UTC(2024,0,1);
  const week=Math.floor((Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-epoch)/604800000);
  return workMethods[((week%workMethods.length)+workMethods.length)%workMethods.length];
}
function createWorkroom(ctx){
  const {esc,icon,ref,selector,planner,notebook,link,number}=ctx;
  const records=bucket=>planner?planner.list(bucket).sort((a,b)=>b.created-a.created):[];
  const favorites=()=>records('gear').filter(r=>workGear.has(r.id));
  const trials=()=>records('test').filter(r=>workGear.get(r.book)?.book&&workGear.has(r.tool));
  let controller,config=workConfig(),draft='',pageConfig,sceneChoice=0,sceneColor=config.color;
  const href=(id,text)=>`<a class="text-link" href="${esc(id)}">${esc(text)} ${icon('arrow')}</a>`;
  const nav=part=>{
    const parent={kits:'',people:'inside',templates:'methods',scan:'collection'};
    const current=Object.hasOwn(parent,part)?parent[part]:part;
    const tab=key=>`<a href="${link(key)}" ${current===key?'aria-current="page"':''}>${workTabs[key]}</a>`;
    const family={inside:['inside','people'],methods:['methods','templates'],collection:['collection','scan']};
    return `<header class="paper-head"><h1><a href="#stationery">Канцелярия</a></h1>
      <div class="wr-top"><a class="text-link" href="#stationery/scan">${icon('grid')} Текст с фото</a>
      <a class="text-link" href="#saved/diary">${icon('write')} Мой дневник ${icon('arrow')}</a></div></header>
      <nav class="paper-tabs wr-nav" aria-label="Канцелярия">${workMenu.map(tab).join('')}</nav>
      <details class="wr-nav-small"><summary>${icon('menu')} <span>${workTabs[part]}</span>Все разделы ${icon('chevron')}</summary>
      <nav aria-label="Все разделы канцелярии">${Object.entries(workTabs).map(([key,title])=>`<a href="${link(key)}" ${part===key?'aria-current="page"':''}>${title}</a>`).join('')}</nav></details>
      ${family[current]&&part!=='scan'?`<nav class="wr-subnav wr-family" aria-label="В разделе">${family[current].map(k=>`<a href="${link(k)}" ${k===part?'aria-current="page"':''}>${workTabs[k]}</a>`).join('')}</nav>`:''}`;
  };
  const afterStory=item=>{
    const pic=workInside.find(([photo])=>photo===item.id);
    const method=workMethods.find(m=>m.article===item.id.slice(6));
    return `<div class="wr-story-links">${pic?href(link('inside',item.id),'Рассмотреть рукопись'):''}
      ${method?href(link('methods',method.id),'Методика · '+method.title):''}
      ${item.id==='paper-ink'?href(link('lab'),'Сделать пробу'):''}
      ${href(link('workshop'),'Собрать блокнот для печати')}</div>`;
  };
  const features=[
    ['inside','forster','Живые страницы','Развороты из архивов','От первого эскиза до книги торговой лавки'],
    ['methods','bujo','Методики','Десять способов вести записи','Попробуйте один в своём дневнике'],
    ['desks','designer','Рабочие столы','Что всегда под рукой','Шесть профессий и предметы на столе'],
    ['lab','eco','Лаборатория','Проверьте бумагу и чернила','Сравните свои пробы и опубликованные тесты'],
    ['scan','writer','Текст с фото','С листа в дневник','Распознайте запись и найдите сроки'],
    ['collection','leather','Моя коллекция','Всё, что вы выбрали','Избранное, пробы, макеты и личные заметки']
  ];
  const scenes=[
    ['На встрече','meeting','meeting','Итог встречи'],
    ['Разбор идеи','ideas','idea','Идея на ходу'],
    ['План недели','week','week','Разбор недели'],
    ['Перед решением','decision','decision','Дневник решений']
  ];
  function showcase(){
    const weekly=workPick();
    return `<section class="wr-hero">
      <div class="wr-lead"><span class="kind">Мастерская FOUNDER</span>
        <h2>Ваш рабочий <br>блокнот<span>.</span></h2>
        <p>Полистайте страницы, выберите обложку и соберите свой блокнот для печати.</p>
        <div class="paper-actions"><a href="#stationery/workshop" class="button primary" data-hero-design>Собрать блокнот ${icon('arrow')}</a><a href="#stationery/kits" class="text-link">Подобрать набор ${icon('chevron')}</a></div>
      </div>
      <div class="wr-scene">
        <div class="wr-stage"><canvas role="img" aria-label="Открытый блокнот с рабочими заметками и перьевой ручкой"></canvas>
          <div class="wr-scene-tools"><button data-closeup type="button" aria-pressed="false">${icon('search')} <span>Рассмотреть ручку</span></button>
          <button data-bind type="button" aria-pressed="false">Обложка</button></div>
          <div class="wr-pen-key" hidden><b>Перьевая ручка</b><span>Перо, секция хвата, корпус и зажим</span><a href="#stationery/tools/pens">Сравнить модели ${icon('arrow')}</a></div>
        </div>
        <div class="wr-controls"><div class="wr-proof-bar"><button data-scene-turn="-1" aria-label="Предыдущий разворот">${icon('chevron')}</button>
          <button data-scene-sheet="${scenes[sceneChoice][2]}" aria-live="polite" title="Открыть в дневнике">${scenes[sceneChoice][0]} ${icon('write')}</button>
          <button data-scene-turn="1" aria-label="Следующий разворот">${icon('chevron')}</button></div>
          ${workPalette(sceneColor,esc)}</div>
      </div>
    </section>
    <div class="wr-features-title"><h2>С чего начать</h2><div>${href('#stationery/people','Кто как пишет')} ${href('#stationery/templates','Шаблоны')}</div></div>
    <div class="wr-features">${features.map(([part,pic,label,title,desc],i)=>`<a class="wr-feature" href="${link(part)}">
      <div><img src="${workArt(pic)}" alt="" loading="lazy"><span>${number(i+1)}</span></div>
      <div><small>${esc(label)}</small><h3>${esc(title)}</h3><p>${esc(desc)}</p>${icon('arrow')}</div></a>`).join('')}</div>
    <section class="wr-practice" aria-label="Практика недели">
      <div><span class="kind">Практика недели</span>${href(link('methods',weekly.id),weekly.title)}</div>
      <p>${esc(workChallenges[weekly.id])}</p>
      <button type="button" class="button secondary" data-work-method="${weekly.id}">${icon('write')} В дневник</button>
    </section>`;
  }
  function credits(){
    return `<details class="wr-credits"><summary>Фотографии и материалы ${icon('chevron')}</summary>
      <p>Архивные листы и фотографии подготовлены для экрана в формате WebP. При просмотре миниатюр часть кадра может быть скрыта.</p>
      <p>Фактура стола · ${ref('https://polyhaven.com/a/wood_table_001','Wood Table 001')} · Dimitrios Savva и Rico Cilliers · ${ref('https://creativecommons.org/publicdomain/zero/1.0/','CC0')}</p>
      <p>Демонстрационный блокнот и перьевая ручка — авторские трёхмерные модели FOUNDER. Надписи на разворотах служат примерами.</p>
      <div>${Object.keys(workPhotos).map(id=>`<figure><a href="${workArt(id)}" target="_blank" rel="noopener"><img loading="lazy" src="${workArt(id)}" width="74" height="64" alt="Открыть фото · ${esc(workPhotos[id].caption)}"></a>${workCaption(id,ctx)}</figure>`).join('')}</div>
    </details>`;
  }

  function star(id){
    const saved=favorites().some(r=>r.id===id);
    return `<button class="wr-star" type="button" data-wr-star="${id}" aria-pressed="${saved}" aria-label="${saved?'Убрать из коллекции':'Сохранить в коллекцию'} · ${esc(workGear.get(id).name)}" title="${saved?'В коллекции':'В коллекцию'}">${icon('bookmark')}</button>`;
  }
  function alternative(g){
    const other=workGear.get(workAlternatives[g.id]);
    return other?href(workPath(other),'Ещё вариант · '+other.name):'';
  }
  function compareLinks(books){
    return `<div class="wr-comp-links">${books.map(b=>`<div>${star(b.id)}<div><b>${esc(b.name)}</b>
      <span>${workPrices[workGear.get(b.id).level]} ценовой сегмент</span>
      ${href(link('lab',b.id+'-safari-inkwater'),'Проба бумаги')}</div></div>`).join('')}</div>`;
  }
  const bucket=tool=>workFountain.includes(tool.id)?'Перьевые':tool.group;
  const price=g=>workPrices[g.level];
  const rowLink=g=>g.book?link('notebooks',g.id+'-'+workAlternatives[g.id]):workPath(g);
  const photoLabel=g=>workExact.has(g.id)?'Фото серии':'Фото по теме';
  function gearCard(g) {
    const photo=workProductImages[g.id];
    const lab=g.book?g.id+'-safari-inkwater':Object.hasOwn(workInks,g.id)?'md-safari-'+g.id:'md-'+g.id+'-inkwater';
    const testable=g.book||['Перьевые','Письмо','Чернила'].includes(bucket(g))||['kuru','rot','graphgear','lumograph','mild','boss'].includes(g.id);
    return `<article class="wr-gear" data-item="${g.id}">
      <div class="wr-gear-photo">${star(g.id)}
        <a href="${rowLink(g)}" tabindex="-1" aria-hidden="true"><img loading="lazy" decoding="async" src="${workArt(photo)}" alt=""></a>
        <span>${photoLabel(g)}</span></div>
      <div class="wr-gear-info"><div class="wr-tags"><span>${esc(g.book?g.size:bucket(g))}</span><span>${price(g)}</span></div>
      <h3><a href="${rowLink(g)}">${esc(g.name)}</a></h3>
      <p class="wr-gear-spec">${esc(g.book?g.model+' · '+g.paper:g.spec)}</p>
      <p>${esc(g.best)}. ${esc(g.book?g.advantage:g.why)}</p>
      <details><summary>Что учесть ${icon('chevron')}</summary>
        <p>${esc(g.book?g.limit:g.risk)}</p>${g.test?`<p>${esc(g.test)}</p>`:''}
        ${alternative(g)}
        <figure class="wr-gear-credit"><a href="${workArt(photo)}" target="_blank" rel="noopener">Увеличить фото ${icon('out')}</a>${workCaption(photo,ctx)}</figure></details>
      <div class="wr-gear-actions">${g.book?href(rowLink(g),'Сравнить'):testable?href(link('lab',lab),'В лабораторию'):href(link('desks'),'На столе')}
        ${g.source||g.url?ref(g.source||g.url,'Фото и описание'):''}</div>
      </div></article>`;
  }
  const gearGrid=gear=>`<div class="wr-gear-grid">${gear.map(gearCard).join('')}</div>`;
  function catalog(books,param){
    const selected=!books&&workGear.get(param);
    const one=selected&&!selected.book?selected:null;
    const group=workGroups.find(([k])=>k===param);
    const items=(books?stationeryBooks:stationeryTools).map(v=>workGear.get(v.id));
    const products=one?[one]:!books&&group?.[0]?items.filter(p=>bucket(p)===group[1]):items;
    const featured=one?workGear.get(workAlternatives[one.id]):null;
    return `<section class="wr-page wr-products">
      <header class="wr-heading"><h2>${books?'Блокноты и системы':one?esc(one.name):'Инструменты для письма'}</h2>
      <p>${books?'Откройте пару для сравнения или сохраните блокнот на свою полку.':'От карманного пера до трафарета. Сохраните подходящий предмет и запишите впечатления в коллекции.'}</p></header>
      ${books?'':`<nav class="wr-subnav" aria-label="Виды канцелярии">${workGroups.map(([id,name])=>`<a href="${link('tools',id)}" ${(one?bucket(one)===name:group?.[0]===id)?'aria-current="page"':''}>${name}</a>`).join('')}</nav>`}
      <div class="wr-catalog-guide"><p>Ценовые сегменты отражают оценку редакции внутри категории. Указаны характеристики конкретных версий. Если на снимке другой предмет, это отмечено как «Фото по теме».</p>
      ${one?'':`<label class="wr-field">Ценовой сегмент<select data-price><option value="">Любой</option>${workPrices.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>`}</div>
      ${one?`<div class="wr-pair-labels"><b>Ваш выбор</b><b>Альтернатива</b></div>`:''}
      <div class="${one?'wr-one':''}">${gearGrid(featured?[one,featured]:products)}</div>
      <p class="wr-empty" data-no-price hidden>В этом разделе нет предметов выбранного сегмента. Выберите другой ценовой диапазон.</p></section>`;
  }
  function trialView(row,active=false){
    const pair=workGear.get(row.book).name+' × '+workGear.get(row.tool).name;
    const ink=workInks[row.ink];
    return `<article class="wr-trial"><small>Моя проба · ${esc(planner.dayLabel(row.day))}</small>
      <h4>${esc(pair)}</h4>${ink?`<p>${esc(ink.name)}</p>`:''}
      <dl class="wr-results">${[['Высыхание',row.dry?row.dry+' с':''],['Ширина линии',row.width?row.width+' мм':''],['Просвечивание',row.ghost],['Пятна на обороте',row.bleed],['Под маркером',row.marker],['Вторая сторона',row.reverse]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b||'Нет замера')}</dd></div>`).join('')}</dl>
      ${row.note?`<p>${esc(row.note)}</p>`:''}
      <div class="paper-actions">${active?'':href(link('lab',[row.book,row.tool,row.ink].filter(Boolean).join('-')),'Повторить пробу')}
      <button type="button" class="text-link" data-del="test" data-id="${esc(row.id)}">Удалить</button></div></article>`;
  }
  function comparisons(){
    const data=trials();
    if(!data.length)return `<p class="wr-empty">Сохраните первую пробу, чтобы рядом с опубликованными результатами появились ваши.</p>`;
    const menu=data.map(r=>[r.id,planner.dayLabel(r.day,{day:'numeric',month:'short'})+' · '+workGear.get(r.book).name+' / '+workGear.get(r.tool).name+(workInks[r.ink]?' / '+workInks[r.ink].name:'')]);
    return `<div class="wr-pair wr-trial-pair">${data.slice(0,2).map((row,i)=>`<div>${selector(i?'Проба Б':'Проба А',menu,row.id,'data-trial-choice="'+i+'"')}<div data-result>${trialView(row,true)}</div></div>`).join('')}</div>`;
  }
  const isWritingTool=t=>['Письмо','Перьевые','Для схем','Разметка'].includes(t.group)&&!['ruler','stencil','mono','flags'].includes(t.id);
  function labSelection(param){
    const [book,tool,ink]=param.split('-');
    return {book:workGear.get(book)?.book?book:'md',tool:stationeryTools.some(p=>p.id===tool&&isWritingTool(p))?tool:'safari',
      ink:Object.hasOwn(workInks,ink)?ink:'inkwater'};
  }
  function evidence(selected){
    const reference=workPapers[selected.book],nib=workFountain.includes(selected.tool);
    const ink=nib?workInks[selected.ink]:null,pen=workGear.get(selected.tool);
    const match=trials().find(row=>row.book===selected.book&&row.tool===selected.tool&&(row.ink||'')===(nib?selected.ink:''));
    return `<div class="wr-ink-sample" style="--sample:${ink?.hex||'#3f454e'}">
      <small>${nib?'Цвет на экране приблизительный':'Пример записи'}</small>
      <b>${esc(ink?.name||pen.name)}</b>
      <svg class="wr-test-stroke" viewBox="0 0 380 66" aria-hidden="true"><path d="M6 40C40 23 59 15 64 23S27 62 24 56C21 50 87 7 96 17S65 57 54 57C34 56 125 -2 137 12S93 58 86 53C79 48 172 -2 181 10S118 60 117 52S215 -2 224 11S159 57 162 50S267 -1 270 13S202 50 213 48S315 5 316 17S260 51 267 48S347 19 369 30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
      <span>Проба на бумаге · 0123456789</span></div>
      <div class="wr-evidence">
        <h3>Что известно о сочетании</h3>
        <p>${match?'Вы уже проверяли этот набор. Последние наблюдения есть в ваших пробах ниже.':'Для этой комбинации пока нет вашей пробы. Результаты по отдельности приведены для ориентира.'}</p>
        ${ink?`<h4>${esc(ink.name)}</h4><dl class="wr-results"><div><dt>Высыхание в обзоре</dt><dd>${ink.seconds} с</dd></div><div><dt>Просвечивание</dt><dd>Среднее</dd></div><div><dt>Сквозные пятна</dt><dd>Не отмечены</dd></div><div><dt>Водостойкость</dt><dd>${ink.water}</dd></div></dl>
          <p>В обзоре Mountain of Ink использованы Rhodia, Tomoe River и Leuchtturm. Отдельной оценки для выбранной ручки с этим блокнотом нет.</p>${ref(ink.url,'Обзор и сканы пробы')}
          <p>${esc(pen.risk)} Для флакона нужен совместимый механизм заправки.</p>`:`<h4>${esc(pen.name)}</h4><p>${esc(pen.spec)}. ${esc(pen.risk)} Выберите перьевую ручку, чтобы сравнить флаконные чернила.</p>`}
        <h4>${esc(workGear.get(selected.book).name)}</h4><p>${esc(reference?.[0]||workGear.get(selected.book).test)}</p>
        ${reference?ref(reference[1],'Тест блокнота · Mountain of Ink'):''}
      </div>`;
  }

  const labField=(label,name,opts)=>selector(label,[['','Без замера'],...opts.map(k=>[k,k])],'','name="'+name+'"');
  function lab(param){
    const selection=labSelection(param);
    return `<section class="wr-page wr-lab">
      <header class="wr-heading"><h2>Бумага и чернила</h2><p>Подберите сочетание, сделайте несколько штрихов на своём листе и сохраните результат. Можно сравнить две пробы.</p></header>
      <form class="wr-lab-form" autocomplete="off">
        <div class="wr-three">
        ${selector('Блокнот',stationeryBooks.map(b=>[b.id,b.name]),selection.book,'name="book" data-material')}
        ${selector('Чем пишете',stationeryTools.filter(isWritingTool).map(t=>[t.id,t.name]),selection.tool,'name="tool" data-material')}
        <div data-bottle ${workFountain.includes(selection.tool)?'':'hidden'}>${selector('Чернила',Object.entries(workInks).map(([id,v])=>[id,v.name]),selection.ink,'name="ink" data-material')}</div>
        </div>
        <div class="wr-lab-cols">
          <aside data-evidence>${evidence(selection)}</aside>
          <div class="wr-lab-main">
            <span class="kind">Личная проба</span><h3>Испытайте на листе</h3>
            <ol><li>Напишите несколько одинаковых строк. Касайтесь следующей строки краем салфетки через 5, 10, 20 и 40 секунд. Запишите первый интервал без следа.</li>
              <li>Переверните лист. Тень букв под бумагой означает просвечивание, капли на обороте говорят о пробивании.</li>
              <li>Проведите маркером по сухой строке. Напишите пару слов на обороте и проверьте, удобно ли читать обе стороны.</li></ol>
            <div class="wr-pair">
              <label class="wr-field">Высыхание, с<input type="number" min="0" max="86400" step=".1" name="dry" placeholder="Например, 10"></label>
              <label class="wr-field">Ширина линии, мм<input type="number" min="0.01" max="50" step=".01" name="width" placeholder="Например, 0,5"></label>
              ${labField('Просвечивание','ghost',['Нет','Слабое','Среднее','Сильное'])}
              ${labField('Пятна на обороте','bleed',['Нет','Отдельные точки','Много пятен'])}
              ${labField('Под маркером','marker',['Чисто','Чуть смазалось','Сильно смазалось'])}
              ${labField('Писать с обеих сторон','reverse',['Удобно','С оговорками','Нет'])}
            </div>
            <label class="wr-field">Мои наблюдения<textarea name="note" rows="3" maxlength="1500" placeholder="Перо, партия бумаги, маркер, цвет…"></textarea></label>
            <div class="paper-actions"><button class="button primary" type="submit">${icon('bookmark')} Сохранить пробу</button>
              ${href('#read/paper-ink','Подробнее о пробах')}</div>
            <p class="wr-feedback" data-test-note role="status"></p>
          </div>
        </div>
      </form>
      <div class="wr-block"><h3>Сравнение моих проб</h3><div id="wr-comparisons">${comparisons()}</div></div>
    </section>`;
  }
  function designRow(row) {
    const cfg=workConfig(row.config),path=link('workshop',row.id);
    return `<article class="wr-design-row">
      <a href="${esc(path)}" class="wr-design-icon" aria-label="Открыть макет" style="--cover:${workColors[cfg.color][1]};--letters:${workColors[cfg.color][2]}">F.</a>
      <div><h4><a href="${esc(path)}">${esc(cfg.name||'Мой блокнот')}</a></h4><p>${cfg.size} · ${workPages(cfg)} стр. · ${workLayouts[cfg.layout]}</p>
        <div class="paper-actions">${href(path,'Открыть и скачать')}<button class="text-link" type="button" data-del="design" data-id="${esc(row.id)}">Удалить</button></div></div></article>`;
  }
  function shelfRow(row){
    const g=workGear.get(row.id);
    return `<article class="wr-shelf-row"><div class="wr-shelf-meta">
      <div><div class="kind">${g.book?'Блокноты':bucket(g)}</div><h4><a href="${workPath(g)}">${esc(g.name)} ${icon('arrow')}</a></h4></div>${star(g.id)}</div>
      <label class="wr-field">Моя заметка<textarea maxlength="3000" rows="3" placeholder="Как пишет, что понравилось, с чем сравнить…" data-memo="${g.id}">${esc(row.note||'')}</textarea></label>
      <div class="paper-actions"><button class="button secondary" data-save-note="${g.id}">Сохранить заметку</button>
      <button class="text-link" data-copy-note="${g.id}">В дневник ${icon('write')}</button></div><small role="status"></small></article>`;
  }
  function collection(){
    const stars=favorites(),tests=trials(),designs=records('design').filter(x=>x.config);
    return `<section class="wr-page wr-collection">
      <header class="wr-heading"><h2>Моя коллекция</h2><p>Ваши закладки, заметки о предметах, пробы и версии блокнотов сохраняются в этом браузере.</p></header>
      <div class="paper-actions"><button type="button" class="button secondary" data-backup ${!stars.length&&!tests.length&&!designs.length?'disabled':''}>${icon('download')} Скачать коллекцию</button>
      ${href('#stationery/scan/week','Обзор дневника')}</div>
      <div class="wr-block"><h3>На моей полке <small>${stars.length}</small></h3>
        ${stars.length?`<div class="wr-pair">${stars.map(shelfRow).join('')}</div>`:`<div class="wr-empty">Сохраните интересную модель значком закладки. Здесь можно будет написать о ней и перенести заметку в дневник.<div class="paper-actions">${href('#stationery/notebooks','Сравнить блокноты')}${href('#stationery/tools','Выбрать ручку')}</div></div>`}</div>
      <div class="wr-block"><h3>Макеты <small>${designs.length}</small></h3>
        ${designs.length?`<div class="wr-pair">${designs.map(designRow).join('')}</div>`:''}
        ${href('#stationery/workshop',designs.length?'Ещё один блокнот':'Собрать свой первый блокнот')}</div>
      <div class="wr-block"><h3>Мои пробы <small>${tests.length}</small></h3>
        ${tests.length?`<div class="wr-pair">${tests.map(r=>trialView(r)).join('')}</div>`:''}
        ${href('#stationery/lab',tests.length?'Сравнить пробы':'Проверить бумагу и чернила')}</div>
    </section>`;
  }
  function body(part,sub){
    if(part==='methods')return methodRoom(sub,ctx);
    if(part==='inside'||part==='desks')return workGallery(part,sub,ctx);
    if(part==='lab')return lab(sub);
    if(part==='scan')return workReview(sub,ctx,draft);
    if(part==='collection')return collection();
    if(part==='workshop'){
      const item=sub&&records('design').find(r=>r.id===sub);
      pageConfig=item?workConfig(item.config):Object.hasOwn(workSections,sub)?
        workConfig({...config,sections:[{type:sub,count:1}]}):config;
      return workDesigner(pageConfig,ctx);
    }
    return '';
  }
  function index(){
    return [
      ...Object.entries(workTabs).map(([part,name])=>[link(part),'Канцелярия',name,part==='workshop'?'печать pdf конструктор листов блокнот':part==='scan'?'распознать текст заметки почерк OCR сканер':part==='lab'?'сравнить бумага чернила тест пробы':'']),
      ...workMethods.map(m=>[link('methods',m.id),'Методики',m.title,[m.when,m.sheet.title,m.credit].join(' ')]),
      ...workInside.map(([id,name,desc])=>[link('inside',id),'Внутри блокнота',name,desc+' архив рукопись']),
      ...workDesks.map(([id,name,desc])=>[link('desks',id),'Рабочие столы',name,desc+' стол']),
      ...Object.entries(workSections).map(([id,name])=>[link('workshop',id),'Листы для печати',name,'мастерская скачать pdf']),
      [link('scan','week'),'Мой дневник','Обзор недели','итоги записи дневник']
    ];
  }

  function mountLab(root,signal){
    const form=root.querySelector('.wr-lab-form');
    if(!form)return;
    const current=()=>{
      const {book,tool,ink}=form.elements;
      return {book:book.value,tool:tool.value,ink:workFountain.includes(tool.value)?ink.value:''};
    };
    const feedback=root.querySelector('[data-test-note]');
    const refresh=()=>{
      const v=current();
      form.querySelector('[data-bottle]').hidden=!v.ink;
      form.querySelector('[data-evidence]').innerHTML=evidence(v);
    };
    form.addEventListener('change',e=>{
      if(!e.target.matches('[data-material]'))return;
      refresh();
      const address=link('lab',Object.values(current()).filter(Boolean).join('-'));
      history.replaceState(history.state,'',address);
      feedback.textContent='Проверьте, что наблюдения относятся к выбранным материалам.';
    });
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(form),values={};
      for(const key of ['dry','width','ghost','bleed','marker','reverse','note'])values[key]=String(data.get(key)||'').trim();
      if(!Object.values(values).some(Boolean)){
        feedback.textContent='Запишите хотя бы одно наблюдение или измерение.';return;
      }
      if(!planner.save('test',{id:planner.uid(),day:planner.dateKey(),created:Date.now(),...current(),...values}))return;
      feedback.textContent='Проба в коллекции. Результат добавлен в сравнение ниже.';
      for(const key of Object.keys(values))form.elements[key].value='';
      root.querySelector('#wr-comparisons').innerHTML=comparisons();
      refresh();
    });
    root.addEventListener('change',e=>{
      if(!e.target.hasAttribute('data-trial-choice'))return;
      const selects=Array.from(root.querySelectorAll('[data-trial-choice]')),other=selects.find(s=>s!==e.target);
      const rows=trials();
      if(other?.value===e.target.value)other.value=e.target.dataset.previous||e.target.querySelector('option[selected]').value;
      selects.forEach(s=>{
        const trial=rows.find(r=>r.id===s.value);
        if(!trial)return;
        s.dataset.previous=s.value;
        s.closest('.paper-select').nextElementSibling.innerHTML=trialView(trial,true);
      });
    },{signal});
  }
  function mountScene(root,signal){
    const stage=root.querySelector('.wr-scene');if(!stage)return;
    const canvas=stage.querySelector('canvas'),bind=stage.querySelector('[data-bind]'),pen=stage.querySelector('[data-closeup]');
    let api,bound=false,inspect=false;
    const sample=stage.querySelector('[data-scene-sheet]');
    const params=()=>({index:sceneChoice,color:sceneColor,cover:bound,inspect});
    const penKey=stage.querySelector('.wr-pen-key');
    const display=(turn=0)=>{
      sample.dataset.sceneSheet=scenes[sceneChoice][2];
      sample.innerHTML=esc(scenes[sceneChoice][0])+' '+icon('write');
      penKey.hidden=!inspect;
      bind.setAttribute('aria-pressed',String(bound));bind.textContent=bound?'Открыть':'Обложка';
      pen.setAttribute('aria-pressed',String(inspect));
      pen.querySelector('span').textContent=inspect?'К блокноту':'Рассмотреть ручку';
      canvas.setAttribute('aria-label',inspect?'Перьевая ручка крупным планом':bound?'Обложка · '+workColors[sceneColor][0]:'Разворот · '+scenes[sceneChoice][0]);
      stage.querySelectorAll('[data-wr-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wrColor===sceneColor)));
      api?.update(params(),turn);
    };
    const go=direction=>{
      bound=false;inspect=false;sceneChoice=(sceneChoice+scenes.length+direction)%scenes.length;display(direction);
    };
    const inspectPen=()=>{inspect=!inspect;if(inspect)bound=false;display();};
    display();
    stage.addEventListener('click',e=>{
      const d=e.target.closest('button')?.dataset;
      if(!d)return;
      if(d.wrColor){sceneColor=d.wrColor;config={...config,color:sceneColor};inspect=false;bound=true;display();}
      if(d.bind!==undefined){bound=!bound;inspect=false;display();}
      if(d.closeup!==undefined)inspectPen();
      if(d.sceneTurn)go(Number(d.sceneTurn));
      if(d.sceneSheet)notebook.fromSheet(d.sceneSheet,stationerySheets[d.sceneSheet]);
    });
    const design=root.querySelector('[data-hero-design]');
    design.addEventListener('click',()=>{config={...config,color:sceneColor};});
    import('./work-book.js').then(async module=>{
      if(signal.aborted)return;
      api=await module.openBook(canvas,{params,go,inspectPen,open:()=>{bound=false;inspect=false;display();},signal,
        colors:workColors,sheets:scenes.map(([,type,id,title])=>({type,title,...stationerySheets[id]}))});
      if(!signal.aborted)display();
    }).catch(()=>{if(!signal.aborted)stage.classList.add('wr-stage-still');});
  }
  function mount(root){
    controller=new AbortController();
    const {signal}=controller;
    const pick=s=>root.querySelector(s);
    const currentPart=pick('.paper-hub')?.dataset.paperPart;
    const memo=new Map(favorites().map(r=>[r.id,r]));
    const updateButtons=id=>{
      root.querySelectorAll('[data-wr-star]').forEach(b=>{if(b.dataset.wrStar===id)b.outerHTML=star(id);});
    };
    function confirmDrop(target,bucket,row){
      const parent=target.closest('article')||target.parentElement;
      if(parent.querySelector('.wr-verify'))return;
      const box=document.createElement('div');
      box.className='wr-verify';
      box.innerHTML=`<b>${bucket==='gear'?'Убрать предмет вместе с заметкой?':bucket==='test'?'Удалить эту пробу?':'Удалить этот макет?'}</b>
        <div class="paper-actions"><button type="button" class="button secondary">Оставить</button><button type="button" class="text-link">Удалить</button></div>`;
      parent.append(box);
      const [cancel,ok]=box.querySelectorAll('button');
      cancel.addEventListener('click',()=>{box.remove();target.focus();});
      ok.addEventListener('click',()=>{
        if(!planner.remove(bucket,row)){box.remove();return;}
        if(bucket==='gear')memo.delete(row.id);
        if(currentPart==='collection'){
          const unsaved=Array.from(root.querySelectorAll('[data-memo]')).map(el=>[el.dataset.memo,el.value]);
          pick('#paper-content').innerHTML=collection();
          for(const [id,text] of unsaved){
            const field=pick('[data-memo="'+id+'"]');if(field)field.value=text;
          }
        }else if(bucket==='test'){
          pick('#wr-comparisons').innerHTML=comparisons();
          const form=pick('.wr-lab-form');
          if(form)pick('[data-evidence]').innerHTML=evidence(labSelection([form.elements.book.value,form.elements.tool.value,form.elements.ink.value].join('-')));
        }else {box.remove();updateButtons(row.id);}
        planner.notify('Удалено из коллекции');
      });
      cancel.focus();
    }
    root.addEventListener('click',e=>{
      const button=e.target.closest('button');if(!button)return;
      const d=button.dataset;
      if(d.workMethod){
        const method=workMethods.find(m=>m.id===d.workMethod);
        if(method)notebook.fromSheet(method.id,method.sheet,true);
      } else if(d.wrStar){
        const id=d.wrStar,old=memo.get(id);
        if(!workGear.has(id))return;
        if(old&&(currentPart==='collection'||old.note))return confirmDrop(button,'gear',old);
        if(old){
          if(!planner.remove('gear',old))return;
          memo.delete(id);
        }else{
          const existing=favorites().find(r=>r.id===id);
          if(!existing&&!planner.save('gear',{id,created:Date.now(),note:''}))return;
          memo.set(id,existing||favorites().find(r=>r.id===id));
        }
        planner.notify(old?'Убрано из коллекции':'Сохранено в «Моей коллекции»');
        const holder=button.parentElement;
        updateButtons(id);holder.querySelector('button')?.focus({preventScroll:true});
      } else if(d.del==='test'||d.del==='design'){
        const row=records(d.del).find(r=>r.id===d.id);if(row)confirmDrop(button,d.del,row);
      } else if(d.saveNote||d.copyNote){
        const id=d.saveNote||d.copyNote,old=memo.get(id),row=button.closest('.wr-shelf-row'),note=row.querySelector('textarea').value.trim();
        if(!old)return;
        if(d.copyNote){
          if(!note){row.querySelector('textarea').focus();return;}
          notebook.fromScan(note,workGear.get(id).name);
        } else if(planner.save('gear',{...old,note},old.version)){
          memo.set(id,favorites().find(r=>r.id===id));
          row.querySelector('[role=status]').textContent='Заметка сохранена';
        }
      } else if(d.backup!==undefined){
        const data={created:new Date().toISOString(),favorites:favorites().map(r=>({name:workGear.get(r.id).name,note:r.note})),tests:trials().map(r=>({...r,bookName:workGear.get(r.book).name,toolName:workGear.get(r.tool).name})),designs:records('design').map(r=>r.config)};
        planner.download('FOUNDER — Коллекция '+planner.dateKey()+'.json',JSON.stringify(data,null,2),'application/json;charset=utf-8');
      }
    },{signal});
    root.addEventListener('input',e=>{
      if(e.target.matches('[data-memo]'))e.target.closest('article').querySelector('[role=status]').textContent='Есть несохранённые изменения';
    },{signal});
    pick('[data-price]')?.addEventListener('change',e=>{
      const val=e.target.value;
      const cards=root.querySelectorAll('[data-item]');
      for(const card of cards)card.hidden=val!==''&&workGear.get(card.dataset.item)?.level!==Number(val);
      pick('[data-no-price]').hidden=Array.from(cards).some(c=>!c.hidden);
    });
    mountScene(root,signal);
    mountLab(root,signal);
    const active=pick('.wr-method-list a[aria-current],.wr-products .wr-subnav a[aria-current]');
    if(active){
      const rail=active.parentElement;
      if(rail.scrollWidth>rail.clientWidth){
        rail.scrollLeft+=active.getBoundingClientRect().left-rail.getBoundingClientRect().left-12;
      }
    }
    workGalleryMount(root);
    workDesignMount(root,pageConfig,ctx,signal,c=>{config=workConfig(c);sceneColor=config.color;});
    workReviewMount(root,ctx,signal,value=>{draft=value;});
  }
  function leave(){controller?.abort();controller=null;}
  return {body,nav,index,afterStory,showcase,credits,catalog,compareLinks,mount,leave};
}
