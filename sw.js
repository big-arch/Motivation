'use strict';

importScripts('./js/photos.js');
importScripts('./js/stationery-photos.js');
importScripts('./js/work-photos.js');
// Retain the optional, local recognizers across daily editorial builds.
// Bump this key when changing model weights, dictionaries or the WASM runtime.
const READER_CACHE = 'founder-reader-v1';
const CACHE = 'founder-shell-dev';
const ROOT = new URL('./', self.location.href);
const indexUrl = new URL('index.html', ROOT).href;
const photos = ['fitz-roy','nike','kodak','habits','apple','dodo','wework'];
const fontFiles = ['inter-cyrillic-wght-normal','inter-latin-wght-normal','caveat-latin','caveat-cyrillic',
  'playfair-display-latin-wght-normal','playfair-display-latin-wght-italic',
  'playfair-display-cyrillic-wght-normal','playfair-display-cyrillic-wght-italic'];
const assets = [
  'css/workroom.css','js/workroom.js','js/work-photos.js','js/work-methods.js',
  'js/work-catalog.js','js/work-planner.js','js/work-review.js','js/work-ocr.js',
  'js/work-book.js','js/vendor/three-r187.min.js','js/vendor/jspdf-4.2.1.min.js',
  'assets/fonts/PT_Sans-Web-Regular.ttf','assets/fonts/PT_Sans-Web-Bold.ttf',
  'assets/workroom/walnut.webp',
  ...Object.keys(workPhotos).map(id=>'assets/workroom/'+id+'.webp'),
  'js/news.js',
  'css/stationery.css','js/stationery.js','js/stationery-photos.js','js/stationery-sheets.js',
  'js/stationery-stories.js','js/stationery-catalog.js','assets/stationery/founder-notebook.pdf',
  ...Object.keys(stationeryPhotos).map(id=>'assets/stationery/'+id+'.webp'),
  'index.html','css/style.css','css/edition.css','js/app.js','js/content.js','js/edition.js','js/creator-edition.js','js/creator-profiles.js','js/creators.js','js/photos.js','js/news-photos.js','js/editorial-videos.js','js/video-guide.js','js/video-model-worker.js','data/video-analysis.json','js/media.js','js/journey-data.js','js/journey.js','js/audio.js','js/cards.js','js/motion.js','manifest.json','data/news.json','data/videos.json','data/audio.json','data/open-books.json',
  'css/issue.css','css/founder.css','assets/photos/stride.webp','assets/archive/mac-1.webp','js/live-sections.js','data/sections.json','data/site-status.json','js/ai-stories.js','css/cabinet.css','js/planner-data.js','js/notebook.js','js/google-calendar-config.js','js/google-calendar.js','js/calendar.js',
  ...['waymo','yandex-alice','nvidia-cuda'].map(id=>'assets/archive/'+id+'-1.webp'),
  ...['markets','bank','trade','factory','press','office','tech','retail'].map(id=>'assets/news/'+id+'.webp'),
  ...photos.flatMap(name => ['-sm',''].map(size => 'assets/photos/' + name + size + '.webp')),
  ...fontFiles.map(name => 'assets/fonts/' + name + '.woff2'),
  ...[180,192,512].map(size => 'assets/icons/icon-' + size + '.png')
].map(path => new URL(path, ROOT).href);

// Keep the small catalog covers offline. Full-size plates load on reading or bookmarking.
const previews = [
  ...Object.keys(archivePhotos).map(id => id + '-card'),
  'patagonia-1', 'duolingo-ai-1', 'hartmann-action-1', 'linguatrip-1', 'habits-2'
].map(name => new URL('assets/archive/' + name + '.webp', ROOT).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map(url => new Request(url,{cache:'reload'})));
    // A missing illustration must not prevent an update of the application.
    await Promise.allSettled(previews.map(url => cache.add(url)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    (key.startsWith('founder-shell-') && key !== CACHE) || (key.startsWith('founder-reader-') && key !== READER_CACHE)
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === ROOT.pathname || url.href.split('?')[0] === indexUrl)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(indexUrl)) || fetch(request)));
  } else if (['news','videos','audio','open-books','video-analysis','sections','site-status'].some(kind=>url.pathname===ROOT.pathname+'data/'+kind+'.json')) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      try {
        const response = await fetch(request, {cache:'no-cache'});
        if (!response.ok) throw new Error('Feed unavailable');
        await cache.put(request, response.clone());
        return response;
      } catch {
        return (await cache.match(request)) || Response.error();
      }
    }));
  } else if (url.pathname.startsWith(ROOT.pathname+'assets/reader/')) {
    event.respondWith(caches.open(READER_CACHE).then(async cache=>{
      const hit=await cache.match(request);
      if(hit)return hit;
      const response=await fetch(request);
      if(response.ok && response.status===200)await cache.put(request,response.clone()).catch(()=>{});
      return response;
    }));
  } else if ((url.pathname.startsWith(ROOT.pathname + 'assets/archive/') && url.pathname.endsWith('.webp')) ||
      url.pathname===ROOT.pathname+'js/stride.js') {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const saved = await cache.match(request);
      if (saved) return saved;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request,response.clone());
        return response;
      } catch { return Response.error(); }
    }));
  } else if (assets.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
self.addEventListener('message',event => {
  const id = event.data?.article;
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id)) return;
  const urls = ['1','2','card'].map(part=>new URL('assets/archive/'+id+'-'+part+'.webp',ROOT).href);
  event.waitUntil(caches.open(CACHE).then(cache=>Promise.allSettled(urls.map(async url=>{
    if (!(await cache.match(url))) await cache.add(url);
  }))));
});
