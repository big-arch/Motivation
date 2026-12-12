'use strict';

function createNewsDesk({esc, external, icon, instant, newMark, poster, newsCredit, newsIllustration}) {
  let byId = new Map();
  let loaded = false;
  const link = item => '#news/' + item.article.id;
  const source = item => `<a class="news-origin" target="_blank" rel="noopener noreferrer" href="${esc(external(item.url))}">${esc(item.source)} ${icon('out')}</a>`;
  const duration = item => Math.max(1,Math.ceil(item.article.paragraphs.join(' ').split(/\s+/).length/185))+' мин';
  const eligible = item => {
    const a=item.article;
    return a && /^[a-f0-9]{16}$/.test(a.id) && typeof a.title==='string' && a.title.trim() &&
      Array.isArray(a.paragraphs) && a.paragraphs.length>=3 && a.paragraphs.every(p=>typeof p==='string' && p.trim()) &&
      a.paragraphs.join(' ').length>=500 && new Set(a.paragraphs).size>=3 &&
      item.source && external(item.url) && Number.isFinite(Date.parse(item.published));
  };
  function set(feed) {
    const next=new Map();
    for (const row of feed.items) {
      if (!eligible(row) || next.has(row.article.id)) continue;
      const thumb=external(row.thumbnail);
      const item={...row,title:row.article.title,topic:row.article.topic||row.topic,
        thumbnail:/\/\/sharing\.vedomosti\.ru\/|social-default|opengraph-default/i.test(thumb)?'':thumb};
      next.set(row.article.id,item);
    }
    byId=next;
    loaded=true;
    const items=[...next.values()];
    const sources=(feed.sources||[]).filter(s=>items.some(item=>item.source===s.name));
    return {...feed,items,sources};
  }
  function visual(item,large=false) {
    const rows=item.article.durations;
    if (!Array.isArray(rows) || rows.length!==3 || !rows.every(r=>Number.isInteger(r?.year) && Number.isInteger(r.minutes) && r.minutes>0)) {
      return poster(item,'news',large)+(large?newsCredit(newsIllustration(item)):'');
    }
    const max=Math.max(...rows.map(r=>r.minutes));
    return `<span class="media-poster news-chart"><b>Продолжительность эфира</b>
      ${rows.map(r=>`<span class="chart-row">${r.year}<i aria-hidden="true" style="width:${100*r.minutes/max}%"></i><strong>${Math.floor(r.minutes/60)} ч ${r.minutes%60} мин</strong></span>`).join('')}
      <small>По данным «${esc(item.source)}»</small></span>`;
  }
  function card(item) {
    return `<article class="media-card news-card"><a class="media-story" href="${link(item)}">
      ${visual(item)}<span class="news-card-copy"><span class="media-byline">${esc(item.source)} ${newMark(item,'news')}</span>
      <span class="media-title">${esc(item.title)}</span><span class="news-excerpt">${esc(item.article.paragraphs[0])}</span>
      <span class="media-meta">${instant(item.published)} · ${duration(item)} ${icon('arrow')}</span></span>
    </a></article>`;
  }
  function reference(item) {
    const article=byId.get(item.article?.id);
    const attrs=article ? 'href="'+link(article)+'"' : 'href="'+esc(external(item.url))+'" target="_blank" rel="noopener noreferrer"';
    return `<a class="link-row media-story" ${attrs}><span><small class="row-meta">${esc(item.source)} · ${instant(item.published)} · ${article?'В FOUNDER':'На сайте издания'}</small>
      <strong lang="${article||item.lang==='ru'?'ru':'en'}">${esc((article||item).title)}</strong></span>${icon(article?'arrow':'out')}</a>`;
  }
  function reader(id) {
    if (!loaded) return '<p role="status" class="page-main">Загружаем статью…</p>';
    const item=byId.get(id);
    if (!item) return '<div class="page-main empty-state"><h1>Не удалось найти статью</h1><a class="button secondary" href="#news">К новостям</a></div>';
    const a=item.article;
    const label={source:'Текст первоисточника',ai:'Подготовлено с помощью ИИ',report:'Статья FOUNDER'}[a.mode]||'FOUNDER';
    const other=[...byId.values()].filter(row=>row!==item).sort((x,y)=>Number(y.topic===item.topic)-Number(x.topic===item.topic)).slice(0,2);
    const also=a.also?.filter?.(ref=>external(ref.url) && ref.name)||[];
    return `<article class="article-top news-reader">
      <a class="news-back" href="#news">${icon('back')} Все новости</a>
      <div class="news-spread"><div class="news-text">
        <div class="media-byline">${esc(item.topic)} ${newMark(item,'news')}</div>
        <h1>${esc(item.title)}</h1>
        <div class="news-meta">${instant(item.published)} <span>·</span> ${duration(item)} чтения <span>·</span> ${esc(label)}</div>
        <div class="news-source">Первоисточник ${source(item)}</div>
        <div class="news-body">${a.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
        <footer class="news-foot"><div>Первоисточник ${source(item)}</div>
          ${also.map(ref=>`<div>Дополнительно <a class="news-origin" target="_blank" rel="noopener noreferrer" href="${esc(external(ref.url))}">${esc(ref.name)} ${icon('out')}</a></div>`).join('')}
          <button class="button secondary" type="button" data-news-note="${id}">${icon('write')} Записать мысль</button>
        </footer>
      </div><aside class="news-side">
        <figure class="news-detail-visual">${visual(item,true)}</figure>
        ${other.length?`<nav aria-label="Другие новости"><h2>Читайте также</h2>${other.map(row=>`<a href="${link(row)}"><small>${esc(row.source)} · ${duration(row)}</small>${esc(row.title)}</a>`).join('')}</nav>`:''}
      </aside></div>
    </article>`;
  }
  function search(tokens,normalize) {
    if (!tokens.length) return [];
    return [...byId.values()].filter(item=>{
      const text=normalize([item.title,item.source,item.topic,...item.article.paragraphs].join(' '));
      return tokens.every(token=>text.includes(token));
    });
  }
  return {set,reader,card,reference,link,search,get:id=>byId.get(id)};
}
