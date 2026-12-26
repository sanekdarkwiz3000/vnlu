'use strict';
// Дождь на окне. Сам город лежит готовыми картинками в city.js: расфокусированный и резкий (его видно в каплях).
// Шейдер ведёт капли, запотевшее стекло и следы от курсора. Когда экран не виден, ничего не считается.
// Под холстом всегда стоит тот же город картинкой: он виден без WebGL и пока видеокарта приходит в себя после сбоя
document.documentElement.style.setProperty('--city', `url(${window.CITY.soft})`);
(async () => {
  const canvas = document.querySelector('.rain');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  canvas.style.visibility = 'hidden';
  // Каждая реплика меняет погоду: дождь, ночь, рассвет, запотевшее стекло
  const WEATHER = [[.62, 0, 0, 0], [.8, .3, 0, 0], [1, .6, 0, 0], [.8, 1, 0, 0], [.4, .5, 0, 1], [.16, 0, 1, 0]];
  const now = { rain: .62, night: 0, dawn: 0, mist: 0 }; let goal = WEATHER[0], ready = false;
  window.setWeather = (i) => { goal = WEATHER[i] || WEATHER[0]; if (still && ready) { [now.rain, now.night, now.dawn, now.mist] = goal; draw(8); } };
  if (!gl) return;
  const load = async (src) => { const im = Object.assign(new Image(), { src }); await im.decode(); return im; };
  const [soft, sharp] = await Promise.all([load(window.CITY.soft), load(window.CITY.sharp)]);

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  let U = {}, dead = false;
  const tex = (unit, src) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  // Следы пальца по запотевшему стеклу: сами затягиваются
  const wc = document.createElement('canvas'); wc.width = 320; wc.height = 180; const wg = wc.getContext('2d', { willReadFrequently: true }); wg.fillStyle = '#000'; wg.fillRect(0, 0, 320, 180);
  // Два прохода: первый считает капли в уменьшенном размере и пишет наклон, форму и дорожку в текстуру,
  // второй смотрит сквозь них на город уже в полном размере
  const DROPS = `precision highp float;uniform vec2 res;uniform float t,rain;
  #define S(a,b,x) smoothstep(a,b,x)
  float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
  vec3 h3(float p){vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract(vec3((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x));}
  float saw(float b,float x){return S(0.,b,x)*S(1.,b,x);}
  // Бегущие капли: x — высота капли, y — протёртая дорожка за ней
  vec2 run(vec2 uv,float T){vec2 U=uv;uv.y+=T*.75;vec2 a=vec2(6.,1.),g=a*2.,id=floor(uv*g);uv.y+=h1(id.x);id=floor(uv*g);vec3 n=h3(id.x*35.2+id.y*2376.1);vec2 st=fract(uv*g)-vec2(.5,0.);
    float x=n.x-.5,y=U.y*20.,w=sin(y+sin(y));x+=w*(.5-abs(x))*(n.z-.5);x*=.7;float ti=fract(T+n.z);y=(saw(.85,ti)-.5)*.9+.5;vec2 p=vec2(x,y);
    float d=length((st-p)*a.yx),m=S(.4,.0,d),r=sqrt(S(1.,y,st.y)),cd=abs(st.x-x),tr=S(.23*r,.15*r*r,cd),tf=S(-.02,.02,st.y-y);tr*=tf*r*r;
    y=U.y;float tr2=S(.2*r,.0,cd),dr=max(0.,(sin(y*(1.-y)*120.)-st.y))*tr2*tf*n.z;y=fract(y*10.)+(st.y-.5);float dd=length(st-vec2(x,y));dr=S(.3,0.,dd);return vec2(m+dr*r*tf,tr);}
  float dots(vec2 uv,float T){uv*=40.;vec2 id=floor(uv);uv=fract(uv)-.5;vec3 n=h3(id.x*107.45+id.y*3543.654);float d=length(uv-(n.xy-.5)*.7),f=saw(.025,fract(T+n.z));return S(.3,0.,d)*fract(n.z*10.)*f;}
  vec2 drops(vec2 uv,float T,float a,float b,float c){float s=dots(uv,T)*a;vec2 m1=run(uv,T)*b,m2=run(uv*1.85,T)*c;float k=S(.3,1.,s+m1.x+m2.x);return vec2(k,max(m1.y*a,m2.y*b));}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;float T=t*.2;
    float a=S(-.5,1.,rain)*2.,b=S(.25,.75,rain),c=S(.0,.5,rain);
    vec2 q=uv*.82,e=vec2(.0012,0.);vec2 k=drops(q,T,a,b,c);
    vec2 n=vec2(drops(q+e,T,a,b,c).x-k.x,drops(q+e.yx,T,a,b,c).x-k.x);
    gl_FragColor=vec4(clamp(n*4.,-.5,.49)+128./255.,S(.02,.25,k.x),k.y);}`;
  const FS = `precision highp float;varying vec2 v;uniform vec2 res,ptr;uniform float t,rain,night,dawn,mist;uniform sampler2D sharp,soft,wipe,glass;
  #define S(a,b,x) smoothstep(a,b,x)
  void main(){
    vec4 m=texture2D(glass,v);vec2 n=(m.xy-128./255.)/4.;float drop=m.z;
    // Кадр 16:9 на весь экран, лёгкий сдвиг за курсором
    float ar=res.x/res.y,iar=16./9.;vec2 u=v-.5;if(ar>iar)u.y*=iar/ar;else u.x*=ar/iar;u=u*.93+.5+ptr*.012;u.y=1.-u.y;vec2 nn=vec2(n.x,-n.y);
    float clear=max(m.w,texture2D(wipe,vec2(v.x,1.-v.y)).r);
    vec3 fog=texture2D(soft,u+nn*.3).rgb,cl=texture2D(sharp,u+nn).rgb;
    float haze=(1.-clear)*(.35+.65*S(.9,.1,v.y))*(.55+.45*rain);
    vec3 col=mix(fog,fog*.8+vec3(.05,.072,.085),haze);
    col=mix(col,vec3(.27,.34,.37)+fog*.55,mist*.62*(1.-clear));
    col=mix(col,mix(fog,cl,.45)*1.08,clear*.85);
    col=mix(col,cl*1.15+.02,drop*.92);
    col+=pow(max(0.,dot(normalize(vec3(n*26.,1.)),normalize(vec3(-.45,.6,.66)))),42.)*drop*.38;
    vec3 g=mix(col,col*vec3(.6,.74,.9),night);
    vec3 mor=mix(vec3(1.,.6,.36),vec3(.24,.44,.56),S(.42,.95,v.y));mor=mix(vec3(.14,.13,.16),mor,S(.16,.46,v.y));g=mix(g,g*.85+mor*.78,dawn);col=g;
    col*=1.-.42*dot((v-.5)*vec2(1.,1.1),(v-.5)*vec2(1.,1.1))*2.;
    col+=(fract(sin(dot(gl_FragCoord.xy+fract(t),vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
    gl_FragColor=vec4(col,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  let A = {}, fbo = null, map = null;
  const link = (src, names) => {
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, src)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
    return gl.getProgramParameter(pr, gl.LINK_STATUS) ? { pr, ...Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(pr, n)])) } : null;
  };
  function setup() {
    A = link(DROPS, ['res', 't', 'rain']); U = link(FS, ['res', 'ptr', 't', 'rain', 'night', 'dawn', 'mist', 'sharp', 'soft', 'wipe', 'glass']);
    if (!A || !U) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex(3, wc); map = gl.getParameter(gl.TEXTURE_BINDING_2D); fbo = gl.createFramebuffer(); mw = 0;
    // В каплях город виден сильно уменьшенным: нужны мип-уровни, иначе рябит
    tex(0, sharp); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); tex(1, soft); tex(2, wc);
    gl.useProgram(U.pr); gl.uniform1i(U.sharp, 0); gl.uniform1i(U.soft, 1); gl.uniform1i(U.wipe, 2); gl.uniform1i(U.glass, 3);
    return true;
  }
  let mw = 0, mh = 0;
  if (!setup()) return;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.style.visibility = 'hidden'; });
  canvas.addEventListener('webglcontextrestored', () => { if (!setup()) return; dead = false; prev = 0; draw(clock); canvas.style.visibility = ''; play(); });
  let last = null, wet = 0, fade = 0; const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const host = document.body;
  host.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    ptr.tx = x - .5; ptr.ty = .5 - y;
    const p = { x: x * 320, y: y * 180 };
    if (last) { wg.strokeStyle = 'rgba(255,255,255,.8)'; wg.lineCap = 'round'; wg.lineWidth = 7; wg.filter = 'blur(1px)'; wg.beginPath(); wg.moveTo(last.x, last.y); wg.lineTo(p.x, p.y); wg.stroke(); wg.filter = 'none'; wet = 30; }
    last = p;
  });
  host.addEventListener('pointerleave', () => { last = null; });

  let scale = Math.min(devicePixelRatio || 1, 1.25), part = .55;
  const size = () => {
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const a = Math.round(w * part), b = Math.round(h * part); if (a === mw && b === mh) return; mw = a; mh = b;
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  };
  function draw(time) {
    if (dead) return;
    size();
    // Во время первого прохода текстура капель не должна быть привязана на чтение
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, mw, mh); gl.useProgram(A.pr);
    gl.uniform2f(A.res, mw, mh); gl.uniform1f(A.t, time); gl.uniform1f(A.rain, now.rain); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.bindTexture(gl.TEXTURE_2D, map); gl.useProgram(U.pr);
    gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.ptr, ptr.x, ptr.y); gl.uniform1f(U.t, time); gl.uniform1f(U.rain, now.rain); gl.uniform1f(U.night, now.night); gl.uniform1f(U.dawn, now.dawn); gl.uniform1f(U.mist, now.mist);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let seen = true, raf = 0, prev = 0, clock = 6, slow = 0, frames = 0;
  function tick(ms) {
    raf = 0; if (dead) return; if (prev && ms - prev < 12.5) return play(); const dt = Math.min(.05, (ms - prev) / 1000 || .016);
    // Слабой видеокарте уменьшаем чёткость, а не частоту кадров
    if (prev && ++frames > 20) { slow = slow * .95 + (ms - prev) * .05; if (slow > 24 && scale > .45) { scale *= .75; slow = 16; frames = 0; } }
    prev = ms; clock += dt;
    const k = 1 - Math.exp(-dt * 1.1); now.rain += (goal[0] - now.rain) * k; now.night += (goal[1] - now.night) * k; now.dawn += (goal[2] - now.dawn) * k; now.mist += (goal[3] - now.mist) * k;
    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
    if (wet > 0) { wet -= dt; if (++fade % (now.mist > .5 ? 14 : 4) === 0) { wg.fillStyle = 'rgba(0,0,0,.03)'; wg.fillRect(0, 0, 320, 180); } gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wc); }
    draw(clock); play();
  }
  const play = () => { if (!raf && !dead && seen && !document.hidden && !still) raf = requestAnimationFrame(tick); };
  const views = new Map();
  const io = new IntersectionObserver((es) => { es.forEach((e) => views.set(e.target, e.isIntersecting)); seen = [...views.values()].some(Boolean); prev = 0; play(); });
  document.querySelectorAll('.glass').forEach((el) => io.observe(el));
  document.addEventListener('visibilitychange', () => { prev = 0; play(); });
  addEventListener('resize', () => { if (still) draw(8); });
  ready = true; if (still) window.setWeather(WEATHER.indexOf(goal)); else draw(clock);
  canvas.style.visibility = ''; play();
  window.rainScale = () => scale;
})();
