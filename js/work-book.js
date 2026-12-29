// FOUNDER. The canvases are drawn locally from the editorial examples, never from private notes.
const PI=Math.PI;
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
function surface(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  return canvas;
}
function path(c,d,ink,weight=4,fill=false){
  const line=new Path2D(d);c.strokeStyle=c.fillStyle=ink;
  c.lineWidth=weight;c.lineCap='round';c.lineJoin='round';
  if(fill)c.fill(line);else c.stroke(line);
}
function sketch(c,n) {
  const pencil='#263e67',soft='#56677d',red='#bc5229';
  const draw=(d,tone=pencil,w=4)=>path(c,d,tone,w);
  c.save();c.translate(66,350);
  if(n===0){
    draw('M20 303L559 309M53 300L61 55 529 46 545 307M65 70L30 149 563 143 526 56M83 164L80 273 317 275 320 162 82 164M372 305L369 166 506 162 507 303M447 166L448 302M174 165L174 274M211 161L216 274');
    draw('M46 151Q57 189 85 151Q119 180 144 149Q174 175 198 148Q226 175 249 148Q280 172 303 147Q328 175 352 148Q374 173 405 147Q431 173 459 146Q479 172 508 145Q528 164 554 145',red,5);
    for(let i=1;i<12;i++)draw(`M${59+i*38} 65L${30+i*44} 141`,i%2?red:soft,i%2?9:2);
    draw('M102 235l38-42m-24 58 32-39m87 39 54-61M67 278L317 281M420 242l12-16M459 248l26-39M3 315L563 311M80 334L298 337M300 330L308 337 297 343',soft,3);
    draw('M335 325Q365 388 479 346M337 347L330 323 357 333',red,4);
  }else if(n===1){
    draw('M97 130L376 44 529 115 239 207 94 136 99 310 240 394 524 306 528 118M240 392L239 207M374 45L374 206M99 308L374 208 524 304M170 111L312 185 313 261 438 221 439 141 299 67');
    draw('M312 184L438 142 432 223 312 262Z',red,5);
    draw('M358 198L384 211 415 169M418 82Q462 4 552 32M417 57L413 88 445 80',red,5);
  }else if(n===2){
    draw('M61 26L550 20 556 329 52 341ZM65 76L549 73');
    for(let i=1;i<7;i++)draw(`M${59+i*70} 72l${i-3} 260`,soft,3);
    for(let i=1;i<5;i++)draw(`M57 ${80+i*51}l492 -7`,soft,3);
    draw('M78 109l14 12 21-30m107 57 17 18 25-32m29 95 17 14 21-26M428 259l19 21 27-37',pencil,7);
    c.beginPath();c.ellipse(304,230,49,35,-.2,0,2*PI);c.strokeStyle=red;c.stroke();
  }else{
    draw('M112 225L266 138M107 208L103 230 127 232M359 143L508 232M502 208L518 236 490 232M204 105Q228 14 316 33Q434 28 400 120Q342 174 255 150Q196 138 204 104ZM37 269Q55 223 120 248Q204 266 175 331Q122 377 46 340Q10 319 37 269ZM430 263Q524 207 579 295Q590 335 486 355Q396 358 430 263Z');
    draw('M80 293L107 323 148 268M477 275L536 325M539 269L474 329',red,6);
    c.font='500 55px Caveat, cursive';c.fillStyle=pencil;c.fillText('Выбор',240,108);
  }
  c.restore();
}
function texturePage(sheet,index,left,color){
  const a=surface(740,1040),c=a.getContext('2d');
  const bg=c.createLinearGradient(0,0,740,0);
  for(const [p,k] of [[0,'#f4eddd'],[.55,'#fff8e9'],[.89,'#faf2df'],[.965,'#e0d5be'],[1,'#ac9c85']])bg.addColorStop(left?p:1-p,k);
  c.fillStyle=bg;c.fillRect(0,0,740,1040);
  c.fillStyle='#92857265';
  for(let y=104;y<944;y+=30)for(let x=70;x<685;x+=30)c.fillRect(x,y,2.5,2.5);
  const ink='#1c335a',accent='#be4c1a';
  function label(t,x,y,size,hand=true,tone=ink,max=590){
    c.fillStyle=tone;c.font=hand?`500 ${size}px Caveat, cursive`:`650 ${size}px Inter, sans-serif`;
    c.fillText(t,x,y,max);
  }
  label('FOUNDER.',62,68,25,false,'#463e36');
  label(String(index*2+(left?1:2)).padStart(2,'0'),632,68,23,false,'#8b694e');
  path(c,'M62 86H677','#5f58434d',2);
  c.save();c.translate(0,4);c.rotate(-.012);
  if(left){
    label(['Первая витрина','Образцы','Эта неделя','Станок для цеха'][index],60,228,77);
    path(c,'M62 261Q204 245 454 255Q509 258 537 247',accent,5);
    sketch(c,index);
    label(['Начать с малого','Показать состав','Оставить время','Купить или взять в аренду?'][index],85,857,56);
    label('эскиз  /  '+String(index+1).padStart(2,'0'),82,925,27,false,'#766b5a');
  }else{
    label(sheet.title,69,208,73);
    let y=sheet.fields.length===4?285:318;
    for(const [name,answer] of sheet.fields){
      label(name,76,y,27,false,'#924622');
      const words=answer.split(' ');let line='',row=0;
      c.font='500 52px Caveat, cursive';
      for(const word of words){
        if(line&&c.measureText(line+' '+word).width>570){label(line,76,y+63,52);line='';row=1;}
        line+=(line?' ':'')+word;
      }
      label(line,76,y+63+row*53,52);
      y+=sheet.fields.length===4?176:205;
    }
    path(c,'M589 933l20 20 52-72',accent,7);
    path(c,'M65 965H665','#604f3d66',2);
  }
  c.restore();return a;
}
function textureCover(color){
  const a=surface(740,1040),c=a.getContext('2d');
  c.fillStyle=color[1];c.fillRect(0,0,740,1040);
  let seed=29;
  for(let i=0;i<42000;i++){
    seed=(seed*16807)%2147483647;const x=seed%740;
    seed=(seed*16807)%2147483647;const y=seed%1040;
    c.fillStyle=i%2?'#fff1':'#0001';c.fillRect(x,y,2,1.5);
  }
  const spine=c.createLinearGradient(0,0,56,0);
  for(const [k,v] of [[0,'#0806064f'],[.2,'#fff2'],[.55,'#0001'],[.7,'#0003'],[.8,'#fff2'],[1,'#fff0']])spine.addColorStop(k,v);
  c.fillStyle=spine;c.fillRect(0,0,56,1040);
  c.fillStyle=color[2];c.font='760 90px Inter, sans-serif';c.fillText('FOUNDER.',96,487,505);
  c.font='550 22px Inter, sans-serif';c.fillText('Рабочий блокнот   /   № 01',100,562);
  path(c,'M95 520H586',color[2],2);
  for(let i=0;i<9;i++)path(c,`M${99+17*i} 873l52 52`,color[2],3);
  c.fillStyle='#181818b8';c.fillRect(652,0,21,1040);
  c.fillStyle='#fff3';c.fillRect(655,0,2,1040);
  return a;
}
function imageCanvas(image,w=1024,h=1024) {
  const canvas=surface(w,h),c=canvas.getContext('2d');
  c.fillStyle='#6f4f37';c.fillRect(0,0,w,h);
  if(image.naturalWidth)c.drawImage(image,0,0,w,h);
  const shade=c.createRadialGradient(.46*w,.48*h,10,.46*w,.48*h,w*.65);
  shade.addColorStop(0,'#24150e14');shade.addColorStop(1,'#140c07a0');
  c.fillStyle=shade;c.fillRect(0,0,w,h);return canvas;
}

function fallback(canvas,api,wood){
  const c=canvas.getContext('2d');
  canvas.dataset.mode='2d';
  function update(state){
    const {index,color,cover,inspect}=state;
    const w=Math.round(Math.min(1550,Math.max(710,canvas.clientWidth*2)));
    const h=Math.round(w*canvas.clientHeight/Math.max(1,canvas.clientWidth));
    if(!h)return;
    canvas.width=w;canvas.height=h;
    c.drawImage(wood,0,0,w,h);
    const s=Math.min(w/2010,h/1460);
    c.save();c.translate(w*.47,h*.55);c.scale(s,s);c.rotate(.07);
    c.shadowColor='#150d02ba';c.shadowBlur=22*s;c.shadowOffsetY=26*s;
    if(!inspect){
      if(cover)c.drawImage(textureCover(api.colors[color]),-370,-520);
      else{
        c.fillStyle=api.colors[color][1];c.fillRect(-774,-543,1548,1094);
        c.fillStyle='#cdc2af';c.fillRect(-751,-514,1502,1062);
        c.shadowColor='transparent';
        for(const left of [true,false])c.drawImage(texturePage(api.sheets[index],index,left),left?-740:0,-520);
      }
    }
    c.restore();
    c.save();c.translate(inspect?w*.5:w*.907,inspect?h*.45:h*.56);c.rotate(inspect?1.31:-.12);
    c.scale(s*(inspect?1.72:1),s*(inspect?1.72:1));
    const black=c.createLinearGradient(-32,0,32,0);
    ['#131415','#44444a','#202023','#0b0b0c'].forEach((col,i)=>black.addColorStop(i/3,col));
    c.fillStyle=black;c.shadowColor='#150900d0';c.shadowBlur=18;c.shadowOffsetX=12;
    c.beginPath();c.roundRect(-32,-450,64,820,19);c.fill();c.shadowColor='transparent';
    c.fillStyle='#d7b576';c.fillRect(-34,-152,68,10);c.fillRect(-32,306,64,11);c.fillRect(-9,-430,13,219);
    path(c,'M-18 370L-28 406 0 478 28 406 18 370Z','#ffe1a3',2,true);path(c,'M0 405V473','#352922',2);
    c.restore();
  }
  const watcher=new ResizeObserver(()=>update(api.params()));watcher.observe(canvas);
  api.signal.addEventListener('abort',()=>watcher.disconnect(),{once:true});
  canvas.addEventListener('click',e=>{
    if(api.params().inspect||e.offsetX>canvas.clientWidth*.82)api.inspectPen();
    else if(api.params().cover)api.open();else api.go(e.offsetX>canvas.clientWidth*.46?1:-1);
  },{signal:api.signal});
  update(api.params());
  return {update};
}

function modelPen(T,materials){
  const pen=new T.Group(),black=materials('#16161c',.27,.38),grip=materials('#292427',.44,.2),
    brass=materials('#e4b36b',.23,.53),shine=materials('#ffdf99',.32,.31),cut=materials('#160e07');
  function part(geo,mat,y,z=0){
    const o=new T.Mesh(geo,mat);o.position.set(0,y,z);o.castShadow=true;pen.add(o);return o;
  }
  function tube(y,r,length,mat,end=r){return part(new T.CylinderGeometry(r,end,length,36),mat,y);}
  tube(.02,.088,1.96,black,.105);
  tube(1.24,.116,1.16,black,.122);
  tube(1.81,.108,.035,brass,.113);
  tube(1.836,.1,.038,black,.109);
  tube(.655,.125,.069,brass);tube(.606,.118,.013,shine);
  tube(-.935,.107,.052,brass);
  tube(-1.184,.095,.455,grip,.069);
  tube(-1.4,.076,.036,brass);
  for(let i=0;i<6;i++)tube(-1.01-.033*i,.095-.002*i,.008,black);
  const clip=part(new T.BoxGeometry(.044,.725,.029),brass,1.414,.125);
  clip.rotation.x=-.02;
  part(new T.SphereGeometry(.03,16,10),shine,1.05,.134);
  const outline=new T.Shape();
  outline.moveTo(-.065,0);outline.lineTo(-.092,-.12);outline.lineTo(0,-.405);
  outline.lineTo(.092,-.12);outline.lineTo(.065,0);outline.closePath();
  const nib=part(new T.ExtrudeGeometry(outline,{steps:1,depth:.022,bevelEnabled:true,bevelSize:.004,bevelThickness:.005,bevelSegments:2}),shine,-1.41,.02);
  nib.rotation.y=-.13;
  part(new T.BoxGeometry(.007,.271,.003),cut,-1.681,.051);
  part(new T.SphereGeometry(.015,16,8),cut,-1.55,.05);
  part(new T.SphereGeometry(.012,16,8),brass,-1.817,.029);
  return pen;
}

// Integrate the bent sheet along its width so the paper keeps its length as the corner lifts.
function fold(geo,progress,side=1){
  const pos=geo.getAttribute('position');
  const cols=geo.parameters.widthSegments,rows=geo.parameters.heightSegments;
  const wave=Math.sin(PI*progress);
  for(let y=0;y<=rows;y++){
    const v=y/rows;
    let x=0,z=0;
    for(let i=0;i<=cols;i++){
      const u=i/cols,f=PI*progress+wave*(.98*(u-.45)+.37*(v-.5));
      if(i){x+=Math.cos(f)*2.82/cols;z+=Math.sin(f)*2.82/cols;}
      const rise=.104*(1-Math.exp(-u*16))-.07*u*u;
      pos.setXYZ(y*(cols+1)+i,side*x,2-4*v,.285+z+rise+wave*.04*u*v);
    }
  }
  pos.needsUpdate=true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}
function make3D(T,canvas,api,wood,ctx){
  const renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,48),book=new T.Group(),hinge=new T.Group();
  const signal=api.signal;
  canvas.dataset.mode='three';
  const light=new T.DirectionalLight(0xfff1d8,2.25);
  light.position.set(-3,4,9);light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.3,far:24});
  light.shadow.mapSize.set(1024,1024);
  light.shadow.normalBias=.012;light.shadow.bias=-.00014;light.shadow.radius=4;
  const rim=new T.DirectionalLight(0xffead1,1.1);rim.position.set(7,2,5);
  scene.add(book,light,rim,new T.HemisphereLight(0xfffbef,0xe4cec0,1.25));
  const stocks=new Set(),textures=new Map();
  function mat(hex,roughness=.86,metalness=0){
    const m=new T.MeshStandardMaterial({color:hex,roughness,metalness});stocks.add(m);return m;
  }
  function tex(k,art){
    if(!textures.has(k)){
      const t=new T.CanvasTexture(art());t.colorSpace=T.SRGBColorSpace;
      t.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());textures.set(k,t);
    }
    return textures.get(k);
  }
  function page(i,left,mirror=false){
    return tex([i,left,mirror].join(':'),()=>{
      const image=texturePage(api.sheets[i],i,left);
      if(!mirror)return image;
      const back=surface(740,1040),c=back.getContext('2d');c.translate(740,0);c.scale(-1,1);c.drawImage(image,0,0);
      return back;
    });
  }
  function obj(parent,geo,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geo,material);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  }
  function block(parent,mat,x,y,z,a,b,c){
    return obj(parent,new T.BoxGeometry(a,b,c),mat,x,y,z);
  }
  const desk=mat('#c9b9b4');desk.map=tex('desk',()=>wood);
  const floor=obj(scene,new T.PlaneGeometry(13,12),desk,0,0,-.04);floor.castShadow=false;
  const leather=mat('#af461f',.77),paper=mat('#e4dac6'),edge=mat('#c7b69c');
  book.add(hinge);hinge.position.z=.3;
  block(book,leather,1.46,0,.025,2.94,4.19,.095);
  block(hinge,leather,-1.46,0,-.275,2.94,4.19,.095);
  block(book,leather,0,0,.13,.13,4.14,.27);
  block(book,paper,1.415,0,.174,2.83,4.008,.202);
  block(hinge,paper,-1.415,0,-.126,2.83,4.008,.202);
  for(let i=0;i<4;i++){
    const z=.1+i*.044;
    block(book,edge,1.421,.005,z,2.827,4.025,.008);
    block(hinge,edge,-1.421,.005,z-.3,2.827,4.025,.008);
  }
  const bookmark=block(book,mat('#d54f25'),.47,-2.178,.12,.112,.61,.014);
  bookmark.rotation.z=.056;
  const frontCover=mat('#ece9e7');
  const cover=obj(hinge,new T.PlaneGeometry(2.94,4.184),frontCover,-1.46,0,-.326);
  cover.rotation.y=PI;
  const pages=[true,false].map((left,i)=>{
    const geom=new T.PlaneGeometry(2.82,4,44,6);
    fold(geom,left?1:0);
    const sheetMat=mat('#e7e6e5');
    sheetMat.side=left?T.BackSide:T.DoubleSide;
    const mesh=obj(left?hinge:book,geom,sheetMat,0,0,left?-.3:0);
    if(left)mesh.position.z-=.002;
    return mesh;
  });
  const loose=new T.PlaneGeometry(2.82,4,48,10);
  const front=mat('#e7e6e5'),back=mat('#e7e6e5');
  back.side=T.BackSide;
  const turning=[obj(book,loose,front,0,0,.015),obj(book,loose,back,0,0,.015)];
  const pen=modelPen(T,mat);
  scene.add(pen);

  let state=api.params(),flip=null,frame=0,hoverX=0,hoverY=0,panX=0,panY=0,visible=true,failed=false;
  let showCover=Number(state.cover),focusPen=Number(state.inspect),press=null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  const smooth=value=>value*value*(3-2*value);
  const setSide=(which,index)=>{pages[which].material.map=page(index,!which,!which);};
  function bind(){
    leather.color.set(api.colors[state.color][1]);
    frontCover.map=tex('cover:'+state.color,()=>textureCover(api.colors[state.color]));
    frontCover.needsUpdate=true;
    setSide(0,state.index);setSide(1,state.index);
    turning.forEach(v=>v.visible=false);
  }
  function update(next,dir=0){
    const old=state;state=next;
    flip=null;bind();
    if(dir&&!next.cover&&!next.inspect&&!old.cover&&!old.inspect&&!reduced.matches){
      const forward=dir>0;
      setSide(forward?0:1,old.index);
      front.map=page(forward?old.index:next.index,false);
      back.map=page(forward?next.index:old.index,true,true);
      front.needsUpdate=back.needsUpdate=true;
      flip={forward,time:performance.now()};
      turning.forEach(v=>v.visible=true);
    }
    request();
  }
  function request(){
    if(visible&&!frame&&!signal.aborted&&!failed)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;if(!visible||signal.aborted)return;
    const target=Number(state.cover),examine=Number(state.inspect);
    const ease=(a,b)=>reduced.matches||Math.abs(a-b)<.002?b:a+(b-a)*.155;
    showCover=ease(showCover,target);focusPen=ease(focusPen,examine);
    panX=ease(panX,hoverX);panY=ease(panY,hoverY);
    const close=smooth(showCover),zoom=smooth(focusPen);
    hinge.rotation.y=close*PI;
    book.rotation.z=-.095+.03*close+.037*panX;
    book.rotation.x=-.05*panY;
    book.rotation.y=.052*panX;
    book.position.set(-.37-close*1.39,-.04-zoom*5.7,.14);
    pen.position.set((1-zoom)*(3.14-1.16*close),-.07+.06*zoom,.128+zoom*2.6);
    pen.rotation.set(0,.25+panY*.26,-.13+zoom*1.49);
    pen.scale.setScalar(1+zoom*.27);
    if(flip){
      const f=reduced.matches?1:clamp((now-flip.time)/690);
      if(f===1){flip=null;bind();}
      else fold(loose,smooth(flip.forward?f:1-f));
    }
    renderer.render(scene,camera);
    if(flip||showCover!==target||focusPen!==examine||panX!==hoverX||panY!==hoverY)request();
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h||signal.aborted)return;
    renderer.setSize(w,h,false);
    const dist=Math.max(5.98,7.84*h/w)/(2*Math.tan(PI*camera.fov/360));
    camera.aspect=w/h;camera.position.set(.15,-dist*.2,dist*.98);
    camera.lookAt(0,.17,.16);camera.updateProjectionMatrix();request();
  }
  const sizes=new ResizeObserver(resize);sizes.observe(canvas);
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request();});
  visibility.observe(canvas);
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduced.matches)return;
    hoverX=2*e.offsetX/canvas.clientWidth-1;hoverY=2*e.offsetY/canvas.clientHeight-1;request();
  },{signal});
  canvas.addEventListener('pointerleave',()=>{hoverX=hoverY=0;request();},{signal});
  canvas.addEventListener('pointerdown',e=>{
    if(e.isPrimary)press={x:e.clientX,y:e.clientY};
  },{signal});
  canvas.addEventListener('pointercancel',()=>{press=null;},{signal});
  canvas.addEventListener('pointerup',e=>{
    if(!press)return;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;press=null;
    if(Math.abs(dy)>Math.max(20,Math.abs(dx)))return;
    if(Math.abs(dx)>36&&!state.cover&&!state.inspect){api.go(dx>0?-1:1);return;}
    pointer.set(2*e.offsetX/canvas.clientWidth-1,1-2*e.offsetY/canvas.clientHeight);
    ray.setFromCamera(pointer,camera);
    if(state.inspect||ray.intersectObject(pen,true).length){api.inspectPen();return;}
    if(state.cover){api.open();return;}
    if(ray.intersectObject(book,true).length)api.go(pointer.x<-.08?-1:1);
  },{signal});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();failed=true;canvas.dataset.mode='lost';canvas.closest('.wr-scene')?.classList.add('wr-stage-still');
  },{signal});
  canvas.addEventListener('webglcontextrestored',()=>{
    failed=false;canvas.dataset.mode='three';canvas.closest('.wr-scene')?.classList.remove('wr-stage-still');request();
  },{signal});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);sizes.disconnect();visibility.disconnect();
    const geometries=new Set();
    scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});
    for(const group of [geometries,stocks,textures])for(const v of group.values())v.dispose();
    light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();
  },{once:true});
  bind();resize();
  return {update};
}
export async function openBook(canvas,api){
  const image=new Image();image.src='./assets/workroom/walnut.webp';
  const {signal}=api;
  const [, , , T]=await Promise.all([
    image.decode().catch(()=>{}),
    document.fonts.load('500 52px Caveat','заметки').catch(()=>{}),
    document.fonts.load('650 22px Inter','Встреча').catch(()=>{}),
    import('./vendor/three-r187.min.js').catch(()=>null)
  ]);
  if(signal.aborted)return;
  const wood=imageCanvas(image);
  let ctx;
  try{
    if(T&&!navigator.connection?.saveData)ctx=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
    if(ctx)return make3D(T,canvas,api,wood,ctx);
  }catch{
    const alternate=canvas.cloneNode(false);canvas.replaceWith(alternate);canvas=alternate;
  }
  return fallback(canvas,api,wood);
}
