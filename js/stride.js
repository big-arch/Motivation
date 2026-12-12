import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Mesh, ShaderMaterial, DoubleSide, AdditiveBlending, Vector2
} from './vendor/three-r187.min.js';

// The camera frames the original photograph. CSS crops both layers together.
const width=1942, height=809, distance=1700;
const paths=[
  // Two streams disappear behind the runner. The third curls around the jacket.
  [[370,221,-84],[726,180,-38],[1040,231,-12],[1350,181,0], 9,37],
  [[784,521,-32],[852,469,12],[955,513,22],[1052,468,0], 4,19],
  [[611,820,-56],[985,639,70],[1240,740,130],[1485,436,8], 11,66],
  [[1580,441,-12],[1745,401,-24],[1840,438,20],[2010,380,32], 4,21]
];

function ribbons() {
  const vertices=[], uv=[], strands=[], indices=[];
  const steps=84;
  for (const [a,b,c,d,count,spread] of paths) {
    for (let i=0;i<count;i++) {
      const start=vertices.length/3, seed=(i*.61803399)%1, radius=spread*(.17+.83*seed);
      for (let j=0;j<=steps;j++) {
        const t=j/steps, s=1-t;
        const point=k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k];
        const twist=seed*6.283+4.4*t;
        const arc=radius*Math.sin(t*Math.PI);
        const x=point(0)-width/2, y=height/2-point(1)+Math.cos(twist)*arc;
        const z=point(2)+Math.sin(twist)*arc;
        const halfWidth=(i===0?22:4+9*seed)*(.6+.4*Math.sin(t*Math.PI));
        for (const side of [-1,1]) {
          vertices.push(x,y+side*halfWidth,z);
          uv.push(t,side);
          strands.push(seed,spread);
        }
        if (j<steps) {
          const k=start+2*j;
          indices.push(k,k+2,k+1,k+1,k+2,k+3);
        }
      }
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setAttribute('strand',new Float32BufferAttribute(strands,2));
  geometry.setIndex(indices);
  return geometry;
}

const vertexShader=`
  uniform float elapsed;
  uniform vec2 cursor;
  attribute vec2 strand;
  varying vec2 vUv;
  varying float seed;
  void main(){
    vUv=uv;
    seed=strand.x;
    vec3 p=position;
    float bend=sin(3.141593*uv.x);
    float drift=elapsed*1.15-uv.x*5.0+seed*6.28;
    p.y+=bend*strand.y*(.13*sin(drift)+cursor.y*.33);
    p.z+=bend*strand.y*(.35*cos(drift)+cursor.x*.7);
    p.xy+=cursor*p.z*.12;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;

const fragmentShader=`
  uniform float elapsed;
  varying vec2 vUv;
  varying float seed;
  void main(){
    float t=vUv.x;
    float edge=abs(vUv.y);
    float taper=smoothstep(.0,.36,t)*(1.-smoothstep(.78,1.,t));
    float phase=fract(elapsed*(.28+.19*seed)+seed+.21);
    float delta=t-(phase*1.7-.35);
    float pulse=exp(-40.*delta*delta);
    float streak=exp(-1500.*delta*delta);
    float center=1.-smoothstep(.0,.15+fwidth(edge)*.85,edge);
    float halo=pow(max(0.,1.-edge),3.);
    float lead=1.-step(.01,seed);
    float opacity=(.16+.42*pulse+.28*lead)*(.74*center+.35*halo)+.25*streak*center;
    vec3 color=mix(vec3(1.,.20,.045),vec3(1.,.68,.30),center*(.22+streak*.7));
    gl_FragColor=vec4(color,opacity*taper*smoothstep(0.,.65,elapsed));
  }`;

export function createStride(slide,gl) {
  const canvas=gl.canvas;
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true});
  const scene=new Scene();
  const camera=new PerspectiveCamera(2*Math.atan(height/(2*distance))*180/Math.PI,width/height,100,3000);
  camera.position.z=distance;
  const cursor=new Vector2(), target=new Vector2();
  const uniforms={elapsed:{value:0},cursor:{value:cursor}};
  const material=new ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,blending:AdditiveBlending,
    side:DoubleSide,depthWrite:false,depthTest:false
  });
  material.forceSinglePass=true;
  const geometry=ribbons();
  scene.add(new Mesh(geometry,material));
  canvas.className='stride-light';
  canvas.setAttribute('aria-hidden','true');
  slide.append(canvas);
  let frame=0, last=0, active=false, disposed=false;
  function resize() {
    const scale=Math.max(canvas.clientWidth/width,canvas.clientHeight/height);
    const resolution=Math.min(.92,scale*Math.min(1.35,devicePixelRatio));
    renderer.setSize(Math.round(width*resolution),Math.round(height*resolution),false);
  }
  function move(event) {
    if (!active || event.pointerType!=='mouse') return;
    const rect=slide.getBoundingClientRect();
    target.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
  }
  function reset() { target.set(0,0); }
  function draw(now) {
    if (!active || disposed || !canvas.isConnected) return;
    frame=requestAnimationFrame(draw);
    if (now-last<33) return;
    const dt=last?Math.min(.08,(now-last)/1000):0;
    last=now;
    uniforms.elapsed.value+=dt;
    cursor.lerp(target,1-Math.exp(-5*dt));
    renderer.render(scene,camera);
  }
  function play(value) {
    if (disposed || active===value) return;
    active=value;
    if (active) {
      resize();
      last=0;
      frame=requestAnimationFrame(draw);
    } else {
      cancelAnimationFrame(frame);
      reset();
    }
  }
  function dispose() {
    if (disposed) return;
    play(false);
    disposed=true;
    slide.removeEventListener('pointermove',move);
    slide.removeEventListener('pointerleave',reset);
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost',dispose);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    if (!gl.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }
  const observer=new ResizeObserver(()=>{if (active) resize();});
  observer.observe(canvas);
  slide.addEventListener('pointermove',move,{passive:true});
  slide.addEventListener('pointerleave',reset);
  canvas.addEventListener('webglcontextlost',dispose);
  return {play,dispose};
}
