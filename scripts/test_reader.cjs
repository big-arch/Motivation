const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = file => readFileSync(join(__dirname, '..', file), 'utf8');

function reader(initial) {
  const noop = () => {};
  const elements = {addEventListener:noop};
  const context = {
    window:elements, navigator:{}, CSS:{escape:String},
    document:{...elements, getElementById:()=>elements, querySelector:()=>null}
  };
  const options = {
    esc:String, icon:()=>'', notify:noop,
    readState:(key,fallback)=>structuredClone(initial[key] ?? fallback),
    writeState:(key,value)=>{initial[key]=structuredClone(value);}
  };
  const journey=runInNewContext(source('js/journey.js')+'; createJourney',context)(options);
  const audio=runInNewContext(source('js/audio.js')+'; createAudioLibrary',context)(options);
  return {journey,audio};
}

test('daily step follows its task, leaving unrelated or manually edited text alone',()=>{
  const state={plan:[{id:'a',text:'План',done:false}]};
  const {journey}=reader(state);
  assert.equal(journey.itemForStep({text:'План'}).id,'a');
  state.plan.push({id:'b',text:'План',done:false});
  assert.equal(journey.itemForStep({text:'План'}),undefined);
  assert.equal(journey.itemForStep({text:'План',planId:null}),undefined);
  const task=journey.itemForStep({text:'План',planId:'b'});
  journey.setPlanDone(task.id,true);
  assert.deepEqual(state.plan.map(row=>row.done),[false,true]);
  journey.setPlanDone(task.id,false);
  assert.equal(state.plan[1].completedAt,'');
});

test('planning to reread a book resets the display but keeps the last reading position',()=>{
  const state={reading:{habits:{status:'reading',percent:45}}};
  const {journey}=reader(state);
  const status=value=>journey.click({
    hasAttribute:key=>key==='data-reading-status', dataset:{readingStatus:value,readingId:'habits'}
  });
  status('done');
  assert.equal(state.reading.habits.percent,100);
  status('want');
  assert.equal(state.reading.habits.percent,0);
  status('reading');
  assert.equal(state.reading.habits.percent,45);
});

test('failed catalogs stop loading and recover saved audio, books and available chapters',()=>{
  const {audio}=reader({audio:{saved:['episode','book'],positions:{old:90,older:80,missing:70,ch:60}}});
  for (const kind of ['audio','open-books']) {
    const route=kind==='audio'?'all-audio':kind;
    assert.match(audio.panel(route),/Загружаем/);
    audio.set(kind,{items:[],sources:[],updated:null});
    assert.match(audio.panel(route),/временно недоступен/);
  }
  assert.doesNotMatch(audio.homeAudio(),/Загружаем/);
  audio.set('open-books',{items:[{id:'book',embed:'https://example.org/',title:'Книга'}]});
  audio.set('audio',{items:[{id:'episode',title:'Выпуск',chapters:[{id:'ch',title:'Глава'}]}]});
  assert.match(audio.savedMarkup(),/data-book-open="book"/);
  assert.match(audio.savedMarkup(),/data-audio-open="episode"/);
  assert.match(audio.resumeMarkup(),/data-audio-play="episode" data-audio-chapter="0"/);
});

test('offline cache includes every editorial cover and references real local files',()=>{
  const base='https://example.org/Motivation/';
  const {urls,ids}=runInNewContext(source('sw.js')+';({urls:[...assets,...previews],ids:Object.keys(archivePhotos)})',{
    self:{location:{href:base+'sw.js'},addEventListener(){}}, URL,
    importScripts(){}, archivePhotos:runInNewContext(source('js/photos.js')+';archivePhotos'),
    stationeryPhotos:runInNewContext(source('js/stationery-photos.js')+';stationeryPhotos'),
    workPhotos:runInNewContext(source('js/work-photos.js')+';workPhotos')
  });
  for (const id of ids) assert.ok(urls.includes(base+'assets/archive/'+id+'-card.webp'),id);
  const paper=runInNewContext(source('js/stationery-photos.js')+';Object.keys(stationeryPhotos)');
  for (const id of paper) assert.ok(urls.includes(base+'assets/stationery/'+id+'.webp'),id);
  assert.ok(urls.includes(base+'assets/stationery/founder-notebook.pdf'));
  assert.ok(urls.includes(base+'js/work-ocr.js'));
  assert.ok(!urls.some(url=>url.includes('assets/reader/')),'large OCR downloads must be opt-in');
  for (const id of runInNewContext(source('js/work-photos.js')+';Object.keys(workPhotos)')) {
    assert.ok(urls.includes(base+'assets/workroom/'+id+'.webp'),id);
  }
  for (const url of urls) {
    assert.ok(url.startsWith(base),url);
    assert.ok(existsSync(join(__dirname,'..',url.slice(base.length))),url);
  }
});

function stationeryDesk() {
  const setup=['catalog','sheets','photos','stories'].map(key=>source('js/stationery-'+key+'.js')).join('\n');
  const workshop=["work-catalog","work-methods","work-photos","work-planner","work-review","workroom"].map(key=>source('js/'+key+'.js')).join('\n');
  return runInNewContext(setup+'\n'+workshop+'\n'+source('js/stationery.js')+`
    const byId=new Map(stationeryStories.map(s=>[s.id,s]));
    const desk=createStationery({esc:String,icon:()=>'',card:x=>x.id,sectionHead:()=>'',byId});
    ({desk,books:stationeryBooks,tools:stationeryTools,sheets:stationerySheets,kits:stationeryKits,
      photos:stationeryPhotos,stories:stationeryStories,byId,
      workPhotos,workInside,workDesks,workMethods,workSheets,workChallenges,workPick,
      workGear,workAlternatives,workProductImages,workInks,workPapers,
      workSizes,workSections,workLayouts,workConfig,workPages,workPageAt,workDrawing,
      workWhen,workClues,workRelated})
  `,{document:{addEventListener(){}}});
}

test('stationery articles have original text, credited images, sources and working practice links',()=>{
  const {desk,photos,stories,byId,sheets}=stationeryDesk();
  assert.equal(stories.length,byId.size);
  assert.ok(stories.filter(s=>s.person).length>=11);
  assert.ok(stories.filter(s=>!s.person).length>=6);
  for (const item of stories) {
    assert.equal(item.section,'stationery');
    assert.match(item.id,/^paper-[a-z]+$/);
    assert.ok(item.paragraphs.length>=3&&item.intro&&item.takeaway,item.id);
    assert.ok(item.sources.length>0);
    for (const [name,url] of item.sources) {
      assert.ok(name);
      assert.equal(new URL(url).protocol,'https:');
    }
    const photo=photos[item.id];
    assert.ok(photo.caption&&photo.credit&&photo.license&&photo.source.startsWith('https://commons.wikimedia.org/'),item.id);
    assert.ok(desk.figure(item).includes(item.id+'.webp'));
    assert.ok(sheets[item.sheet]);
    assert.ok(desk.afterStory(item).includes('data-sheet-new="'+item.sheet+'"'));
  }
  assert.match(desk.page('people'),/paper-tolstoy/);
  assert.match(desk.page(''),/paper-fit/);
});

test('the stationery picker, templates, comparison and search resolve every catalog entry',()=>{
  const {desk,sheets,byId,tools,books,kits}=stationeryDesk();
  assert.ok(kits.length>=8&&books.length>=6&&tools.length>=12&&Object.keys(sheets).length>=15);
  for (const choice of kits) {
    assert.ok(sheets[choice.id]);
    assert.ok(books.some(b=>b.id===choice.book)&&books.some(b=>b.id===choice.other)&&choice.other!==choice.book);
    assert.ok(choice.tool===null||tools.some(x=>x.id===choice.tool));
    assert.ok(desk.page('kits',choice.id).includes(sheets[choice.id].title));
  }
  Object.entries(sheets).forEach(([id,sheet],i)=>{
    assert.ok(byId.has('paper-'+sheet.article));
    assert.ok(sheet.tag&&sheet.tip&&['note','idea'].includes(sheet.kind));
    assert.ok(sheet.fields.length&&sheet.fields.every(([q,a])=>q&&a));
    const html=desk.page('templates',id);
    assert.ok(html.includes('data-sheet-new="'+id+'"'));
    assert.ok(html.includes('founder-notebook.pdf#page='+(i+1)+'"'));
  });
  for (const a of books) for (const b of books) {
    const view=desk.page('notebooks',a.id+'-'+b.id);
    assert.ok(view.includes(a.test));
    if (a!==b) assert.ok(view.includes(b.limit));
    assert.equal(new Set(Array.from(view.matchAll(/data-cover="([a-z]+)"/g),m=>m[1])).size,2);
  }
  for (const tool of tools) {
    assert.ok(desk.page('tools',tool.id).includes(tool.why));
    assert.equal(new URL(tool.url).protocol,'https:');
  }
  assert.match(desk.search(['energel'],s=>s.toLowerCase()).join(''),/#stationery\/tools\/energel/);
  assert.equal(desk.search([],String).length,0);
  for (const name of ['constructor','__proto__','<script>alert(1)</script>']) {
    for(const tab of ['kits','tools','notebooks','templates']) {
      assert.doesNotMatch(desk.page(tab,name),/<script>|undefined/);
    }
  }
});

test('catalog, lab references, weekly practice and gallery targets resolve to real records',()=>{
  const w=stationeryDesk();
  const {workGear,workMethods,workSections}=w;
  assert.ok(w.books.length>=13 && w.tools.length>=26);
  assert.equal(workGear.size,w.books.length+w.tools.length);
  for(const [id,gear] of workGear) {
    assert.equal(id,gear.id);
    assert.ok(w.workPhotos[w.workProductImages[id]],'missing image for '+id);
    assert.ok(workGear.has(w.workAlternatives[id]),'missing alternative for '+id);
    assert.notEqual(w.workAlternatives[id],id);
    assert.ok(gear.level>=0 && gear.level<4);
  }
  for(const [id,ink] of Object.entries(w.workInks)){
    assert.ok(ink.seconds>0 && workGear.has(id));
    assert.match(ink.url,/^https:\/\/mountainofink\.com\/blog\//);
  }
  for(const [id,[label,url]] of Object.entries(w.workPapers)){
    assert.ok(workGear.get(id)?.book && label && new URL(url).protocol==='https:');
  }
  for(const [id,photo] of Object.entries(w.workPhotos)){
    const file=join(__dirname,'..','assets','workroom',id+'.webp');
    assert.equal(readFileSync(file).toString('ascii',8,12),'WEBP',id);
    assert.ok(photo.caption && photo.credit && photo.source.startsWith('https://'),id);
    assert.ok(photo.license==='Public domain'||photo.licenseUrl.startsWith('https://creativecommons.org/'),id);
  }
  assert.ok(workMethods.length>=10);
  const ids=new Set(workMethods.map(m=>m.id));
  for(const m of workMethods){
    // Morning Pages deliberately asks for just one idea after the handwritten exercise.
    assert.ok(m.sheet?.fields?.length>0 && m.url.startsWith('https://') && w.workChallenges[m.id],m.id);
    assert.ok(m.sheet.fields.every(([question,example])=>question && example),m.id);
    if(m.article)assert.ok(w.byId.has('paper-'+m.article),m.article);
    assert.ok(w.desk.page('methods',m.id).includes('data-work-method="'+m.id+'"'));
  }
  const rotation=[];
  for(let i=0;i<workMethods.length;i++){
    const monday=w.workPick(new Date(2024,0,1+i*7));
    assert.equal(monday,w.workPick(new Date(2024,0,7+i*7,23,59)));
    rotation.push(monday.id);
  }
  assert.deepEqual(new Set(rotation),new Set([...ids]));
  assert.ok(w.workInside.length>=9 && w.workDesks.length>=6);
  for(const [photo,,title,method,print,...markers] of [...w.workInside,...w.workDesks]){
    assert.ok(w.photos[photo]||w.workPhotos[photo],photo);
    assert.ok(ids.has(method) && Object.hasOwn(workSections,print),title);
    assert.equal(markers.length,3);
    for(const [x,y,label,description,link] of markers){
      assert.ok(x>0 && x<100 && y>0 && y<100 && label && description,title);
      if(link)assert.ok(link.startsWith('#')||workGear.has(link),link);
    }
  }
});

test('planner pages cover all print formats and rulings, handle leap years and limit saved drafts',()=>{
  const {workConfig,workPages,workPageAt,workDrawing,workSizes,workLayouts,workSections}=stationeryDesk();
  const sections=Object.keys(workSections).map(type=>({type,count:1}));
  const getText=page=>page.ops.filter(op=>op[0]==='text').map(op=>op[1]);
  for(const [size,[w,h]] of Object.entries(workSizes))for(const layout of Object.keys(workLayouts)){
    const cfg=workConfig({size,sections,layout,start:'2028-02'});
    assert.equal(workPages(cfg),sections.length+1);
    assert.equal(workPageAt(cfg,0).type,'cover');
    assert.equal(workPageAt(cfg,workPages(cfg)),null);
    for(let i=0;i<workPages(cfg);i++){
      const page=workDrawing(cfg,i);
      assert.equal(page.w,w);assert.equal(page.h,h);
      assert.ok(page.ops.length>1);
      for(const [kind,a,b,c,d] of page.ops){
        const xy=kind==='text'?[[b,c]]:[[a,b],[c,d]];
        for(const [x,y] of xy)assert.ok(x>=0&&x<=w&&y>=0&&y<=h,[size,layout,page.info.type,x,y].join(' '));
      }
      if(page.info.type==='month'){
        const text=getText(page);
        assert.ok(text.includes('29')&&!text.includes('30'));
      }
    }
  }
  const cfg=workConfig({cover:false,sections:[{type:'week',count:2},{type:'ideas',count:1},{type:'week',count:2}]});
  assert.equal(workPageAt(cfg,3).offset,2);
  const capped=workConfig({size:'__proto__',layout:'constructor',sections:[{type:'__proto__',count:1},{type:'month',count:9999}]});
  assert.equal(capped.size,'A5');assert.equal(capped.layout,'dot');
  assert.equal(workPages(capped),160);
  assert.equal(workPageAt(capped,1).type,'month');
});

test('photo notes propose dates and related entries without writing to the calendar',()=>{
  const {workWhen,workClues,workRelated}=stationeryDesk();
  const dateKey=(d=new Date(2026,11,29,12))=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const planner=runInNewContext(source('js/planner-data.js')+';createPlannerData')({dateKey});
  for(const [s,day,time=''] of [
    ['Позвонить завтра в 9:05','2026-12-30','09:05'],['Послезавтра','2026-12-31'],
    ['В пятницу в12:30','2027-01-01','12:30'],['Проверить через 2 недели','2027-01-12'],
    ['1 января','2027-01-01'],['12.01.27 или 20 января','2027-01-12'],
    ['29 февраля 2028','2028-02-29'],['31.02.2027',''],['2027-13-12',''],['сегодня 25:68','2026-12-29']
  ])assert.deepEqual({...workWhen(s,planner)},{day,time},s);
  const clues=workClues('Идея для магазина\nПозвонить завтра в 10:30\nПозвонить завтра в 10:30',planner);
  assert.equal(clues.length,2);assert.equal(clues[0].kind,'Идея');
  assert.equal(clues[1].day,'2026-12-30');assert.equal(clues[1].kind,'Задача');
  assert.equal(workRelated('План магазина',[{id:'a',body:'Ремонт школы'},{id:'b',tags:['магазин']}])[0].id,'b');
});

test('both offline OCR models match their dictionaries and CTC blank convention',()=>{
  const {createHash}=require('node:crypto');
  for(const [mode,len,digest] of [
    ['tiny',852,'d771f6c56dcab919552b7e2e86aa502a8aec465d186cb72a47022afd8a829559'],
    ['hand',247,'2062c2d5c1a461b891c8a052ee411ba2ac98aebbe22a805570e5215de1d46cc4']
  ]){
    const dictionary=JSON.parse(source('assets/reader/'+mode+'.json'));
    assert.ok(dictionary.includes('я') && dictionary.includes(' '));
    assert.equal(dictionary[0],'');assert.equal(dictionary.length,len);
    const model=readFileSync(join(__dirname,'..','assets','reader',mode+'.onnx'));
    assert.equal(createHash('sha256').update(model).digest('hex'),digest);
  }
  const decode=runInNewContext(source('js/work-ocr.js')+';decode',{self:{}});
  assert.equal(decode({dims:[1,4,2],data:[0,1,0,1,1,0,0,1]},['','я']).value,'яя');
  assert.throws(()=>decode({dims:[1,1,3]},['','я']),/Alphabet mismatch/);
});
