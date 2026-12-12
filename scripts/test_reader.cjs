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
    importScripts(){}, archivePhotos:runInNewContext(source('js/photos.js')+';archivePhotos')
  });
  for (const id of ids) assert.ok(urls.includes(base+'assets/archive/'+id+'-card.webp'),id);
  for (const url of urls) {
    assert.ok(url.startsWith(base),url);
    assert.ok(existsSync(join(__dirname,'..',url.slice(base.length))),url);
  }
});
