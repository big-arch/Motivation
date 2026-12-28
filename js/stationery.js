'use strict';

function createStationery({esc,icon,card,sectionHead,notebook,byId}) {
  const tabs={'':'Подбор набора',notebooks:'Блокноты',tools:'Ручки и аксессуары',people:'Кто как пишет',templates:'Шаблоны'};
  const sheets=Object.entries(stationerySheets);
  const book=id=>stationeryBooks.find(b=>b.id===id);
  const tool=id=>stationeryTools.find(t=>t.id===id);
  const kit=id=>stationeryKits.find(k=>k.id===id)||stationeryKits[0];
  const sheetId=id=>Object.hasOwn(stationerySheets,id)?id:sheets[0][0];
  const link=(tab='',detail='')=>'#stationery'+(tab?'/'+tab:'')+(detail?'/'+detail:'');
  const ref=(url,label)=>`<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('out')}</a>`;
  const art=id=>'./assets/stationery/'+id+'.webp';
  const pdf='./assets/stationery/founder-notebook.pdf';
  const number=n=>String(n).padStart(2,'0');
  const title=(part,sub)=>{
    if (part==='templates'&&sub) return stationerySheets[sheetId(sub)].title+' · Шаблоны';
    return part&&Object.hasOwn(tabs,part)?tabs[part]+' · Канцелярия':'Канцелярия';
  };
  const home=()=>`<section class="home-section paper-front" aria-labelledby="paper-front-title">
    <img loading="lazy" decoding="async" src="${art('desk')}" width="1540" height="1027" alt="">
    <div><a href="#stationery" class="eyebrow">Канцелярия</a>
    <h2 id="paper-front-title"><a href="#stationery">Как вести рабочий блокнот</a></h2>
    <p>Сравните блокноты и ручки, посмотрите, как делают записи предприниматели и писатели, или начните со своей страницы.</p>
    <div class="paper-actions"><a class="button primary" href="#stationery">Подобрать набор ${icon('arrow')}</a>
    <a class="text-link" href="#stationery/people">Кто как пишет ${icon('arrow')}</a>
    <a class="text-link" href="#stationery/templates">Шаблоны ${icon('arrow')}</a></div></div>
  </section>`;
  const cover=item=>`<img class="card-art paper-cover" data-paper-photo="${item.id}" src="${art(item.id)}" alt="" loading="lazy" decoding="async">`;
  const figure=item=>{
    const p=stationeryPhotos[item.id];
    const license=p.licenseUrl?`<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.license)}</a>`:'Общественное достояние';
    return `<figure class="archive-figure paper-figure"><a class="archive-print" href="${art(item.id)}" target="_blank" rel="noopener" aria-label="Увеличить · ${esc(p.caption)}">
      <img src="${art(item.id)}" alt="${esc(p.caption)}"></a>
      <figcaption><span>${esc(p.caption)}</span><small>${esc(p.credit)} · ${license} · <a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Оригинал ↗</a></small></figcaption></figure>`;
  };
  const action=id=>`<button class="button primary" type="button" data-sheet-new="${id}">${icon('write')} Заполнить в дневнике</button>`;
  const related=sheet=>`<a class="paper-related" href="#read/paper-${sheet.article}">${icon('book')}<span>${esc(byId.get('paper-'+sheet.article).title)}</span>${icon('arrow')}</a>`;
  function sample(id) {
    const sheet=stationerySheets[id];
    return `<div class="paper-demo"><div class="paper-book"><div class="paper-page">
      <div class="paper-folio"><span>Пример записи</span><span>${number(sheets.findIndex(([k])=>k===id)+1)} / ${sheets.length}</span></div>
      <strong class="paper-script">${esc(sheet.title)}</strong>
      <dl>${sheet.fields.map(([prompt,answer])=>`<div><dt>${esc(prompt)}</dt><dd>${esc(answer)}</dd></div>`).join('')}</dl>
      <div class="paper-sign">FOUNDER<span>.</span></div>
    </div><i class="paper-pen" aria-hidden="true"></i></div></div>`;
  }
  function afterStory(item) {
    const sheet=stationerySheets[item.sheet];
    return `<section class="paper-try"><span class="kind">Практика · FOUNDER</span><h2>${esc(sheet.title)}</h2>
      <p>${esc(sheet.tip)}</p>
      <details class="paper-preview"><summary>Пример записи от редакции ${icon('chevron')}</summary>${sample(item.sheet)}</details>
      <div class="paper-actions">${action(item.sheet)}
      <a class="text-link" href="${link('templates',item.sheet)}">Шаблон и печать ${icon('arrow')}</a></div>
      ${item.link?`<a class="text-link" href="${item.link[1].startsWith('#')?item.link[1]:link(item.link[1])}">${esc(item.link[0])} ${icon('arrow')}</a>`:''}
    </section>`;
  }
  const cards=list=>`<div class="card-grid paper-cards">${list.map(item=>card(item)).join('')}</div>`;
  const guides=stationeryStories.filter(item=>!item.person);
  const people=stationeryStories.filter(item=>item.person);
  function recommendation(k) {
    const b=book(k.book), p=tool(k.tool);
    return `<div class="paper-choice"><p class="paper-brand"><a href="${link('notebooks',k.book+'-'+k.other)}">${esc(b.name)} ${icon('arrow')}</a>
      <span>${esc(b.model)} · ${esc(b.size)}</span></p>
      <p class="paper-brand">${p?`<a href="${link('tools',p.id)}">${esc(p.name)} ${icon('arrow')}</a><span>${esc(p.spec)}</span>`:'Любимая ручка<span>Подойдёт и простой карандаш</span>'}</p></div>
      <p class="paper-reason">${esc(k.why)}</p>
      <div class="paper-actions">${action(k.id)}<a class="text-link" href="${link('templates',k.id)}">К шаблону ${icon('arrow')}</a></div>`;
  }
  function picker(id) {
    const k=kit(id);
    return `<section class="paper-studio" aria-labelledby="kit-heading"><div class="paper-config">
      <h2 id="kit-heading">Что вы записываете?</h2>
      <div class="paper-options" role="group" aria-labelledby="kit-heading">
        ${stationeryKits.map(c=>`<button type="button" class="chip" data-kit="${c.id}" aria-pressed="${c===k}">${esc(c.label)}</button>`).join('')}
      </div>
      <div id="paper-recommend" aria-live="polite">${recommendation(k)}</div>
    </div><div id="paper-example">${sample(k.id)}</div></section>
    <section class="home-section">${sectionHead('Выбор канцелярии','Сравнить блокноты','stationery/notebooks')}${cards(guides.slice(0,3))}</section>
    <section class="home-section">${sectionHead('Кто как пишет','Все практики','stationery/people')}${cards(people.slice(0,3))}</section>
    <section class="home-section">${sectionHead('Работа с записями','Все шаблоны','stationery/templates')}
      ${cards(guides.slice(3))}${downloadBlock()}
    </section>`;
  }
  function downloadBlock() {
    return `<div class="paper-pdf"><span class="kind">Бумажный дневник</span><h3>${sheets.length} листов для печати</h3><p>По одному шаблону на странице A5. На листе A4 можно разместить два.</p>
      <a class="button secondary" href="${pdf}" download="FOUNDER-блокнот-A5.pdf">${icon('download')} Скачать PDF</a></div>`;
  }
  function pair(param) {
    const [a,b]=param.split('-');
    const first=book(a)||stationeryBooks[0];
    const other=book(b);
    return [first,other&&other!==first?other:stationeryBooks.find(x=>x!==first)];
  }
  const selector=(name,items,value,attr)=>`<label class="paper-select"><span>${esc(name)}</span>
    <select ${attr}>${items.map(([id,label])=>`<option value="${id}" ${value===id?'selected':''}>${esc(label)}</option>`).join('')}</select>${icon('chevron')}</label>`;
  function compareBody(books) {
    const specs=[['Больше подходит',b=>b.best],['Формат',b=>b.size],['Бумага и объём',b=>b.paper],['Разметка',b=>b.layout],['Сильная сторона',b=>b.advantage],['Что учесть',b=>b.limit],['Проба перед покупкой',b=>b.test]];
    return `<div class="paper-scale" aria-hidden="true">${books.map(b=>`<div><span class="paper-model" data-cover="${b.id}" style="--cover:${b.color};--book-height:${b.height/2.1}%;aspect-ratio:${b.width}/${b.height}"><b>${esc(b.id==='pocket'?'FIELD NOTES':b.id==='date'?'2027':'')}</b></span></div>`).join('')}</div>
      <p class="paper-caption">Условные обложки в одном масштабе. Реальные цвета и отделка могут отличаться.</p>
      <table class="paper-table" aria-label="Сравнение характеристик"><thead><tr>${books.map(b=>`<th scope="col">${esc(b.name)}<small>${esc(b.model)}</small></th>`).join('')}</tr></thead>
      <tbody>${specs.map(([name,value])=>`<tr>${books.map(b=>`<td><span>${name}</span>${esc(value(b))}</td>`).join('')}</tr>`).join('')}
      <tr>${books.map(b=>`<td>${b.source?ref(b.source,'Сайт марки'):'Совет редакции'}</td>`).join('')}</tr></tbody></table>`;
  }
  function compare(param) {
    const books=pair(param);
    const opts=stationeryBooks.map(b=>[b.id,b.name]);
    return `<section class="paper-compare"><h2>Сравните два блокнота</h2>
      <p class="paper-sub">Выберите модели. Размеры и комплектацию мы сверили с производителями. Рекомендации по применению даёт редакция.</p>
      <div class="paper-selects">${books.map((b,i)=>selector(i?'Второй блокнот':'Первый блокнот',opts,b.id,'data-compare="'+i+'"')).join('')}</div>
      <div aria-live="polite" id="paper-vs">${compareBody(books)}</div>
      <div class="paper-actions"><a class="button primary" href="#read/paper-fit">Как выбрать формат ${icon('arrow')}</a><a class="text-link" href="#stationery/tools">Выбрать ручку ${icon('arrow')}</a></div></section>`;
  }
  function tools(selected) {
    const one=tool(selected);
    const groups=[['','Все'],['writing','Письмо'],['drawing','Для схем'],['marks','Разметка']];
    const active=groups.find(([key])=>key===selected);
    const rows=one?[one]:active?.[0]?stationeryTools.filter(t=>t.group===active[1]):stationeryTools;
    const drawing=one?.group==='Для схем'||selected==='drawing';
    return `<section class="paper-tools"><h2>Чем писать, рисовать и отмечать</h2>
      <p class="paper-sub">Выберите ручку для текста или карандаш для схем. Цвет и закладки добавляйте, если трудно найти решения на странице.</p>
      <nav aria-label="Виды канцелярии" class="paper-options">${groups.map(([key,name])=>`<a class="chip" href="${link('tools',key)}" ${active?.[0]===key?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
      <div class="paper-tool-list">${rows.map(p=>`<article><div><span class="kind">${esc(p.best)}</span><h3>${esc(p.name)}</h3><small>${esc(p.spec)}</small></div>
        <p>${esc(p.why)}</p><div><p>${esc(p.risk)}</p>${ref(p.url,'У производителя')}</div></article>`).join('')}</div>
      <div class="paper-actions">${drawing?action('sketch'):action('paper')}<a class="text-link" href="#read/paper-${drawing?'sketch':'ink'}">${drawing?'Как нарисовать план':'Как провести пробу бумаги'} ${icon('arrow')}</a></div>
      <section class="home-section">${cards(guides.slice(1,4))}</section></section>`;
  }

  function templates(param) {
    const id=sheetId(param), sheet=stationerySheets[id];
    const pageNumber=sheets.findIndex(([key])=>key===id)+1;
    return `<section class="paper-studio paper-template"><div class="paper-config">
      <h2>Страница дневника</h2>
      ${selector('Шаблон',sheets.map(([key,v])=>[key,v.title]),id,'data-sheet-select')}
      <p class="paper-reason">${esc(sheet.tip)}</p>
      <div class="paper-actions">${action(id)}
        <a class="text-link" href="${pdf}#page=${pageNumber}" target="_blank" rel="noopener">Лист ${pageNumber} в PDF ${icon('out')}</a>
      </div>
      <p class="paper-privacy">В дневнике откроется пустой бланк. Ваши записи хранятся в этом браузере.</p>
      ${related(sheet)}
    </div>${sample(id)}</section>
    <section class="paper-directory">
      <div><h2>Все шаблоны</h2>
        <div class="paper-list">${sheets.map(([key,s],i)=>`<a href="${link('templates',key)}" ${key===id?'aria-current="page"':''}><small>${number(i+1)}</small>${esc(s.title)} ${icon('arrow')}</a>`).join('')}</div>
      </div>${downloadBlock()}
    </section>`;
  }
  function page(part='',sub='') {
    const active=Object.hasOwn(tabs,part)?part:'';
    let body;
    if (active==='notebooks') body=compare(sub);
    else if (active==='tools') body=tools(sub);
    else if (active==='people') body=`<section class="paper-people"><h2>Как ведут дневники</h2>
      <p class="paper-sub">У каждого героя свой способ вести записи. В статьях есть ссылки на дневники, книги и рассказы авторов. Примеры и упражнения подготовила редакция FOUNDER.</p>
      ${cards(people)}</section>`;
    else if (active==='templates') body=templates(sub);
    else body=picker(part==='kits'?sub:'');
    return `<div class="page-main paper-hub"><header class="paper-head">
      <h1>Канцелярия</h1><a class="text-link" href="#saved/diary">${icon('write')} Мой дневник ${icon('arrow')}</a></header>
      <nav class="paper-tabs" aria-label="Канцелярия">${Object.entries(tabs).map(([id,label])=>`<a href="${link(id)}" ${active===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
      <div id="paper-content">${body}</div></div>`;
  }
  function search(tokens,normalize) {
    if (!tokens.length) return [];
    const entries=[
      [link(),'Канцелярия','Подбор набора','блокноты тетради ручки для дневника'],
      ...stationeryBooks.map(b=>[link('notebooks',b.id),'Блокноты',b.name,[b.model,b.size,b.best,b.layout].join(' ')]),
      ...stationeryTools.map(p=>[link('tools',p.id),'Ручки и аксессуары',p.name,[p.spec,p.group,p.best].join(' ')]),
      ...sheets.map(([key,s])=>[link('templates',key),'Шаблоны',s.title,'дневник '+s.tag])
    ];
    return entries.filter(([,label,name,keywords])=>{
      const text=normalize([label,name,keywords].join(' '));
      return tokens.every(token=>text.includes(token));
    }).map(([url,label,name])=>`<a class="link-row" href="${url}"><div><span class="row-meta">${esc(label)}</span><strong>${esc(name)}</strong></div>${icon('arrow')}</a>`);
  }
  // In-page controls retain keyboard focus. The selected combination can be bookmarked or shared.
  function updateAddress(tab,value) {
    document.title=title(tab,value)+' · FOUNDER.';
    history.replaceState(history.state,'',link(tab,value));
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-kit],button[data-sheet-new]');
    if (!button) return;
    const id=button.dataset.sheetNew;
    if (id&&Object.hasOwn(stationerySheets,id)) {
      notebook.fromSheet(id,stationerySheets[id]);
    } else if (button.hasAttribute('data-kit')) {
      const k=kit(button.dataset.kit);
      button.closest('.paper-options').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      document.getElementById('paper-recommend').innerHTML=recommendation(k);
      document.getElementById('paper-example').innerHTML=sample(k.id);
      updateAddress('kits',k.id);
    }
  });
  document.addEventListener('change',event=>{
    const field=event.target;
    if (field.matches('select[data-compare]')) {
      const selects=Array.from(field.closest('.paper-selects').querySelectorAll('select'));
      const other=selects.find(el=>el!==field);
      if (other.value===field.value) other.value=field.dataset.previous||field.querySelector('option[selected]').value;
      selects.forEach(el=>el.dataset.previous=el.value);
      const value=selects.map(el=>el.value).join('-');
      document.getElementById('paper-vs').innerHTML=compareBody(pair(value));
      updateAddress('notebooks',value);
    } else if (field.matches('select[data-sheet-select]')) {
      const id=sheetId(field.value);
      document.getElementById('paper-content').innerHTML=templates(id);
      document.querySelector('select[data-sheet-select]').focus({preventScroll:true});
      updateAddress('templates',id);
    }
  });
  return {home,cover,figure,afterStory,page,title,search};
}
