// Local-only line recognition. No photos or inferred text in requests or storage.
'use strict';
let model,mode;
function htrInput(page,row){
  const {x,y,w,h}=row;
  const pad=12;
  const width=Math.min(2160,Math.max(64,Math.round(104*w/h)+24));
  const c=new OffscreenCanvas(width,128);
  const ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,width,128);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(page,x,y,w,h,pad,pad,width-2*pad,128-2*pad);
  const rgba=ctx.getImageData(0,0,width,128).data;
  const tensor=new Float32Array(width*128);
  const hist=new Uint32Array(256);
  for(let i=0;i<tensor.length;i++){
    const off=i*4,g=(rgba[off]*77+rgba[off+1]*150+rgba[off+2]*29)>>8;
    hist[g]++;tensor[i]=g;
  }
  let lo=0,total=0,hi=255;
  while(lo<165&&total<tensor.length*.024)total+=hist[lo++];
  total=0;while(hi>lo+55&&total<tensor.length*.36)total+=hist[hi--];
  for(let i=0;i<tensor.length;i++)tensor[i]=Math.max(-1,Math.min(1,(tensor[i]-lo)*2/(hi-lo)-1));
  return {data:tensor,shape:[1,1,128,width]};
}

// Estimate the slope independently near the top and bottom of a photographed page.
// This also handles a modest perspective taper. A manual crop can bypass edge clutter.
function straighten(width,height,rgba,dark) {
  const pts=[[],[],[]],x0=Math.floor(width*.07),x1=width-x0;
  const step=Math.max(1,Math.round(Math.max(width,height)/1200));
  for(let y=0;y<height;y+=step){
    const bucket=pts[Math.floor(y*3/height)];
    for(let x=x0;x<x1;x+=step)if(dark[y*width+x])bucket.push(x-width/2,y);
  }
  const slopes=pts.map(list=>{
    const hist=new Uint32Array(height+width),stride=2*Math.max(1,Math.floor(list.length/50000));
    let best=0,slope=0;
    if(list.length<48)return slope;
    for(let k=-28;k<=28;k++){
      const candidate=k*.004;
      hist.fill(0);
      for(let j=0;j<list.length;j+=stride){
        hist[Math.round(list[j+1]+width/2-list[j]*candidate)]++;
      }
      let score=0;
      for(let y=1;y<hist.length-1;y++){
        const strength=hist[y]+(hist[y-1]+hist[y+1])*.6;
        score+=strength*strength;
      }
      score*=1-.3*Math.abs(candidate);
      if(score>best){best=score;slope=candidate;}
    }
    return slope;
  });
  const [a,b,c]=slopes;
  if(Math.max(...slopes.map(Math.abs))<.004)return false;
  const delta=Math.max(-.1,Math.min(.1,(c-a)/2)),mid=Math.abs(b-(a+c)/2)<.015?b:(a+c)/2;
  const old=rgba.slice(),bits=dark.slice();
  for(let y=0;y<height;y++){
    const gradient=mid+delta*(3*y/height-1.5);
    for(let x=0;x<width;x++){
      const sourceY=Math.round(y+gradient*(x-width/2)),i=width*y+x,k=width*sourceY+x;
      if(sourceY<0||sourceY>=height){dark[i]=0;rgba[4*i]=rgba[4*i+1]=rgba[4*i+2]=255;}
      else{
        dark[i]=bits[k];
        rgba[4*i]=old[4*k];rgba[4*i+1]=old[4*k+1];rgba[4*i+2]=old[4*k+2];
      }
    }
  }
  return true;
}

function handwritingLines(width,height,dark,rgba,single) {
  if(single)return [{x:0,y:0,w:width,h:height,join:false}];
  if(height>width*.28)straighten(width,height,rgba,dark);
  const margin=Math.floor(width*(height>width*.55?.057:.018));
  const density=new Float32Array(height);
  for(let y=0;y<height;y++){
    let run=0;
    for(let x=margin;x<width-margin;x++){
      if(dark[y*width+x]){run++;density[y]++;}
      else run=0;
      if(run>width*.34){density[y]=0;break;}
    }
  }
  const radius=Math.max(1,Math.min(6,Math.round(width*.0024))),level=new Float32Array(height);
  for(let y=0;y<height;y++){
    for(let j=Math.max(0,y-radius);j<=Math.min(height-1,y+radius);j++)level[y]+=density[j]/(2*radius+1);
  }
  const peak=level.slice().sort()[Math.floor(height*.94)];
  const threshold=Math.max(width*.006,peak*.26);
  let first=-1,last=-1;
  const clusters=[];
  const minGap=Math.max(2,Math.round(width*.003));
  for(let y=0;y<=height+minGap;y++){
    if(level[y]>=threshold){if(first<0)first=y;last=y;}
    else if(first>=0&&y-last>minGap){
      if(last-first>Math.max(3,width*.004))clusters.push([first,last]);
      first=-1;
    }
  }
  const candidates=[];
  for(const band of clusters){
    let [top,bottom]=band;
    while(bottom-top>width*.045){
      let split=-1,valley=Infinity;
      const limit=Math.min(top+Math.round(width*.075),bottom-Math.round(width*.011));
      let high=0;
      for(let y=top;y<=limit;y++){
        high=Math.max(high,level[y]);
        if(y-top<width*.015)continue;
        if(level[y]<valley&&level[y]<high*.48){split=y;valley=level[y];}
        if(split>0&&level[y]>valley*1.5)break;
      }
      if(split<0)break;
      candidates.push([top,split]);top=split+1;
    }
    candidates.push([top,bottom]);
  }
  const rows=[];
  const colStart=Math.round(width*.012),colEnd=width-colStart;
  for(const [i,[a,b]] of candidates.entries()){
    const h=b-a+1,pad=Math.max(3,Math.floor(h*.32));
    const top=Math.max(0,a-pad,i?Math.round((candidates[i-1][1]+a)/2):0);
    const bottom=Math.min(height,b+pad,i+1<candidates.length?Math.round((b+candidates[i+1][0])/2):height);
    let left=width,right=0;
    for(let x=colStart;x<colEnd;x++){
      let n=0;
      for(let y=a;y<=b;y++)if(dark[y*width+x])n++;
      if(n>=Math.max(1,h*.075)&&n<h*.9){left=Math.min(x,left);right=Math.max(x,right);}
    }
    if(right-left<width*.03||bottom-top<7)continue;
    left=Math.max(0,left-4);right=Math.min(width,right+4);
    let start=left;
    const limit=(bottom-top)*20;
    while(start<right&&rows.length<80){
      let end=right;
      if(right-start>limit){
        let best=Infinity;
        for(let x=start+Math.round(limit*.57);x<start+limit;x++){
          let score=(start+limit-x)/limit;
          for(let y=a;y<=b;y++)score+=dark[y*width+x];
          if(score<best){end=x;best=score;}
        }
      }
      rows.push({x:start,y:top,w:end-start,h:bottom-top,join:start!==left});
      start=end;
    }
  }
  return rows;
}

async function loadRecognizer(){
  const key=mode==='hand'?'hand':'tiny';
  const dir=new URL('../assets/reader/',self.location.href);
  const ort=await import(new URL('ort.wasm.min.mjs',dir).href);
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=dir.href;
  ort.env.logLevel='error';
  const [letters,session]=await Promise.all([
    fetch(new URL(key+'.json',dir)).then(r=>r.json()),
    ort.InferenceSession.create(new URL(key+'.onnx',dir).href,{executionProviders:['wasm'],logSeverityLevel:3})
  ]);
  return {ort,letters,session};
}
function bands(width,height,rgba,single) {
  // A local background estimate keeps shadows near the binding out of the projections.
  const stride=width+1,lum=new Uint8Array(width*height);
  const sums=new Uint32Array(stride*(height+1));
  for(let y=0;y<height;y++){
    let row=0;
    for(let x=0;x<width;x++){
      const i=y*width+x,ix=i*4;
      lum[i]=(rgba[ix]*77+rgba[ix+1]*150+rgba[ix+2]*29)>>8;
      row+=lum[i];
      sums[(y+1)*stride+x+1]=sums[y*stride+x+1]+row;
    }
  }
  const dark=new Uint8Array(lum.length),densities=new Uint16Array(height);
  const radius=Math.max(14,Math.floor(width/34));
  for(let y=0;y<height;y++){
    const t=Math.max(0,y-radius),b=Math.min(height,y+1+radius);
    let run=0,longest=0;
    for(let x=0;x<width;x++){
      const a=Math.max(0,x-radius),z=Math.min(width,x+1+radius);
      const mean=(sums[b*stride+z]-sums[t*stride+z]-sums[b*stride+a]+sums[t*stride+a])/((b-t)*(z-a));
      if(mean-lum[y*width+x]>Math.max(18,mean*.13)){
        dark[y*width+x]=1;densities[y]++;
        longest=Math.max(longest,++run);
      }else run=0;
    }
    if(longest>width*.4||densities[y]>width*.74)densities[y]=0;
  }
  if(mode==='hand')return handwritingLines(width,height,dark,rgba,single);
  const ranges=[];
  const threshold=Math.max(2,Math.floor(width*.008));
  const gap=Math.max(2,Math.min(7,Math.round(width*.003)));
  let start=-1,last=-1;
  for(let y=0;y<=height+gap;y++){
    if(densities[y]>=threshold){
      if(start<0)start=y;
      last=y;
    }else if(start!==-1&&y-last>gap) {
      if(last-start>=Math.max(4,width*.005))ranges.push([start,last]);
      start=-1;
    }
  }
  if(single)ranges.splice(0,ranges.length,[0,height-1]);
  const found=[];
  for(const [a,b] of ranges) {
    let left=width,right=0,first=height,end=0;
    for(let y=a;y<=b;y++)if(densities[y]>=threshold){
      first=Math.min(y,first);end=Math.max(y,end);
      for(let x=0;x<width;x++)if(dark[y*width+x]){
        left=Math.min(left,x);right=Math.max(right,x);
      }
    }
    const h=end-first+1;
    if(h<4||right-left<Math.max(5,width*.02))continue;
    // Split unusually long lines at the emptiest column near a word boundary.
    const limit=Math.round(h*16);
    let from=left;
    while(from<right&&found.length<80){
      let to=right;
      if(right-from>limit){
        let score=Infinity;
        for(let x=from+Math.round(.55*limit);x<from+limit;x++){
          let value=(from+limit-x)/limit;
          for(let y=first;y<=end;y++)value+=dark[y*width+x];
          if(value<score){score=value;to=x;}
        }
      }
      found.push({x:from,y:first,w:to-from+1,h,join:from!==left});
      from=to+1;
    }
  }
  return found;
}
function decode(out,characters){
  const [,steps,count]=out.dims;
  let last=0,value='',score=0,n=0;
  if(count!==characters.length)throw new Error('Alphabet mismatch');
  for(let t=0;t<steps;t++){
    const pos=t*count;let k=0;
    for(let j=1;j<count;j++)if(out.data[pos+j]>out.data[pos+k])k=j;
    if(k&&k!==last){value+=characters[k];score+=out.data[pos+k];n++;}
    last=k;
  }
  return {value:value.trim(),score:n?score/n:0};
}
self.onmessage=async e=>{
  const {width,height,pixels,single,recognizer}=e.data;
  if(mode!==recognizer){if(model)await (await model).session.release();model=null;mode=recognizer;}
  try{
    const rgba=new Uint8ClampedArray(pixels);
    const lines=bands(width,height,rgba,single);
    if(!lines.length)return self.postMessage({kind:'empty'});
    self.postMessage({kind:'loading',count:lines.length});
    model=model||loadRecognizer();
    const {ort,letters,session}=await model;
    const page=new OffscreenCanvas(width,height);
    page.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0);
    const c=new OffscreenCanvas(640,48),ctx=c.getContext('2d',{willReadFrequently:true});
    const result=[];
    for(const [i,row] of lines.entries()){
      const {x,y,w,h,join}=row;
      let patch;
      if(mode==='hand')patch=htrInput(page,row);
      else {
        const factor=Math.min(36/h,628/w);
        const dw=Math.ceil(w*factor),dh=Math.ceil(h*factor);
        ctx.fillStyle='#fff';ctx.fillRect(0,0,640,48);
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(page,x,y,w,h,6,Math.floor((48-dh)/2),dw,dh);
        const image=ctx.getImageData(0,0,640,48).data,input=new Float32Array(3*640*48);
        for(let cy=0;cy<48;cy++)for(let cx=0;cx<dw+12;cx++){
          const at=cy*640+cx;
          for(let channel=0;channel<3;channel++)input[at+channel*640*48]=image[4*at+2-channel]/127.5-1;
        }
        patch={data:input,shape:[1,3,48,640]};
      }
      const tensor=new ort.Tensor('float32',patch.data,patch.shape);
      const out=(await session.run({[session.inputNames[0]]:tensor}))[session.outputNames[0]];
      const {value,score}=decode(out,letters);
      tensor.dispose();out.dispose();
      if(value){
        if(join&&result.length){
          const line=result.at(-1);line.value+=' '+value;line.score=Math.min(line.score,score);
        } else result.push({value,score});
      }
      self.postMessage({kind:'progress',now:i+1,count:lines.length});
    }
    self.postMessage({kind:'done',lines:result,limit:lines.length>=80});
  }catch{
    model=null;self.postMessage({kind:'error'});
  }
};
