function createJournalMotion(main) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.getElementById('reading-progress');
  const animations = new Set();
  let article = null;
  let pending = 0;
  const ease = 'cubic-bezier(.22,.72,.24,1)';
  function animate(node, frames, duration, delay=0) {
    if (!node || preference.matches || !node.animate) return;
    const animation = node.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
    animations.add(animation);
    animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation));
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    let index=0;
    for (const entry of entries) {
      if(!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      animate(entry.target,[{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}],225,Math.min(index++,2)*22);
    }
  },{threshold:.08}) : null;
  function update() {
    pending=0;
    if(!article) return;
    const max=article.offsetHeight-window.innerHeight;
    const read=max<=0?1:Math.max(0,Math.min(1,-article.getBoundingClientRect().top/max));
    progress.firstElementChild.style.transform='scaleX('+read+')';
  }
  function queue() { if(article && !pending) pending=requestAnimationFrame(update); }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  main.addEventListener('load',queue,true);
  function scan() {
    observer?.disconnect();
    if(!preference.matches) main.querySelectorAll('.story-card,.archive-figure,.thought-shelf,.media-card,.creator-card,.creator-feature').forEach(node=>observer?.observe(node));
  }
  function route() {
    article=main.querySelector('.article-top');
    progress.hidden=!article;
    update(); scan();
    const intro=main.querySelector('.page-heading,.article-intro,.support-page>h1');
    animate(intro,[{transform:'translateY(7px)',opacity:.55},{transform:'none',opacity:1}],205);
  }
  function cover(previous) {
    const feature = main.querySelector('.feature-slide');
    const image = feature?.querySelector('.feature-image');
    if (!image || preference.matches || !previous) return;
    previous.classList.add('previous-image');
    image.after(previous);
    const reveal = () => {
      if (!image.isConnected || preference.matches || !previous.animate) {
        previous.remove();
        return;
      }
      const fade = previous.animate([{opacity:1}, {opacity:0}], {duration:480, easing:ease});
      animations.add(fade);
      const cleanup = () => { animations.delete(fade); previous.remove(); };
      fade.finished.then(cleanup,cleanup);
    };
    if (image.complete) reveal();
    else {
      image.addEventListener('load', reveal, {once:true});
      image.addEventListener('error', reveal, {once:true});
    }
    animate(feature.querySelector('.feature-copy'),[{transform:'translateX(14px)'},{transform:'none'}],340);
  }
  preference.addEventListener('change',()=>{for(const animation of animations) animation.cancel();scan();});
  return {route,cover,scan};
}
function createCoverRotation(advance) {
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let choice='';
  try {choice=localStorage.getItem('founder.cover.rotation')||'';} catch {}
  let root = null, visible = false, timer = 0;
  let turn = null, swipe = null;
  const enabled=()=>choice==='on'||(choice!=='off'&&!preference.matches);

  let lights=null;
  async function loadLights(layer) {
    // Show the photograph first, then check the actual GPU before downloading Three.js.
    let gl;
    try {
      await layer.slide.querySelector('img').decode();
      if (lights!==layer || !layer.active) return;
      gl=document.createElement('canvas').getContext('webgl2',{
        alpha:true,depth:false,antialias:false,powerPreference:'low-power'
      });
      if (!gl) return;
      const {createStride}=await import('./stride.js');
      if (lights!==layer || !layer.active || !layer.slide.isConnected) return;
      layer.scene=createStride(layer.slide,gl);
      layer.scene.play(true);
    } catch {
      // The photograph and the cover controls are independent of the light effect.
      layer.scene?.dispose();
    } finally {
      if (!layer.scene) {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        if (lights===layer && !layer.active) lights=null;
      }
    }
  }
  function syncLights() {
    const slide=root?.querySelector('.feature-slide[data-id="stride"]');
    const allowed=slide && window.WebGL2RenderingContext && window.ResizeObserver &&
      !preference.matches && !navigator.connection?.saveData;
    if (lights && (!allowed || lights.slide!==slide)) {
      lights.scene?.dispose();
      lights=null;
    }
    if (!allowed) return;
    const active=enabled() && visible && !document.hidden && !document.querySelector('dialog[open]');
    if (lights) {
      lights.active=active;
      lights.scene?.play(active);
    } else if (active) {
      lights={slide,active,scene:null};
      loadLights(lights);
    }
  }

  function canAdvance() {
    if (!root?.isConnected || !visible || !enabled() || document.hidden || document.querySelector('dialog[open]')) return false;
    const control=root.querySelector('[data-cover-rotation]');
    if (root.contains(document.activeElement) && !(choice==='on' && control===document.activeElement)) return false;
    return !root.querySelector('.feature-actions:hover, .feature-controls:hover') ||
      (choice==='on' && control.matches(':hover'));
  }
  function schedule() {
    syncLights();
    clearTimeout(timer);
    turn?.cancel();
    turn = null;
    if (!canAdvance()) return;
    const duration = root.querySelector('[data-id="stride"]') ? 20000 : 11000;
    const current = root.querySelector('[data-slide][aria-pressed="true"] span');
    if (!preference.matches && current?.animate) {
      turn = current.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
        {duration, easing:'linear', fill:'forwards'});
    }
    timer = setTimeout(() => {
      if (canAdvance()) advance(1, document.activeElement?.hasAttribute('data-cover-rotation'));
    }, duration);
  }

  function startSwipe(event) {
    if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('button,a')) return;
    swipe = {x:event.clientX, y:event.clientY, pointer:event.pointerId};
    clearTimeout(timer);
    turn?.pause();
  }

  function finishSwipe(event) {
    if (swipe?.pointer !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (event.type === 'pointerup' && Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) {
      advance(dx < 0 ? 1 : -1, false);
    } else schedule();
  }

  const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{
    if (entry.target!==root) return;
    visible=entry.isIntersecting && entry.intersectionRatio>=.25;
    schedule();
  },{threshold:.25}):null;

  function mount() {
    observer?.disconnect();
    root=document.getElementById('feature');
    visible=Boolean(root&&!observer);
    swipe = null;
    if (root) {
      observer?.observe(root);
      root.addEventListener('pointerdown',startSwipe);
      root.addEventListener('pointerup',finishSwipe);
      root.addEventListener('pointercancel',finishSwipe);
      const hoverChange = event => {
        if (event.pointerType === 'mouse' && event.target.closest('.feature-actions,.feature-controls')) {
          queueMicrotask(schedule);
        }
      };
      root.addEventListener('pointerover',hoverChange);
      root.addEventListener('pointerout',hoverChange);
      root.addEventListener('focusin',schedule);
      root.addEventListener('focusout',()=>queueMicrotask(schedule));
    }
    schedule();
  }
  function updateControl() {
    const control=root?.querySelector('[data-cover-rotation]');
    if (!control) return;
    control.setAttribute('aria-label',enabled()?'Приостановить автосмену обложки':'Включить автосмену обложки');
    control.title=enabled()?'Пауза':'Автосмена';
    control.querySelector('use').setAttribute('href',enabled()?'#i-pause':'#i-play');
  }
  function toggle() {
    choice=enabled()?'off':'on';
    try {localStorage.setItem('founder.cover.rotation',choice);} catch {}
    updateControl();
    schedule();
  }
  preference.addEventListener('change',()=>{
    if (preference.matches && choice==='on') {
      choice='';
      try {localStorage.removeItem('founder.cover.rotation');} catch {}
    }
    updateControl();
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('close',schedule,true);
  document.addEventListener('toggle',event=>{if(event.target.tagName==='DIALOG') schedule();},true);
  return {enabled,toggle,mount,schedule};
}
