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
    stationeryPhotos:runInNewContext(source('js/stationery-photos.js')+';stationeryPhotos')
  });
  for (const id of ids) assert.ok(urls.includes(base+'assets/archive/'+id+'-card.webp'),id);
  const paper=runInNewContext(source('js/stationery-photos.js')+';Object.keys(stationeryPhotos)');
  for (const id of paper) assert.ok(urls.includes(base+'assets/stationery/'+id+'.webp'),id);
  assert.ok(urls.includes(base+'assets/stationery/founder-notebook.pdf'));
  for (const url of urls) {
    assert.ok(url.startsWith(base),url);
    assert.ok(existsSync(join(__dirname,'..',url.slice(base.length))),url);
  }
});

function stationeryDesk() {
  const setup=['catalog','sheets','photos','stories'].map(key=>source('js/stationery-'+key+'.js')).join('\n');
  return runInNewContext(setup+'\n'+source('js/stationery.js')+`
    const byId=new Map(stationeryStories.map(s=>[s.id,s]));
    const desk=createStationery({esc:String,icon:()=>'',card:x=>x.id,sectionHead:()=>'',byId});
    ({desk,books:stationeryBooks,tools:stationeryTools,sheets:stationerySheets,kits:stationeryKits,
      photos:stationeryPhotos,stories:stationeryStories,byId})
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
