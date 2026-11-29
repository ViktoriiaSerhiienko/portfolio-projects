/* PioneerIP optical gradients (original brand-optics.js, lens outline inlined so it runs from any host). */
/* PioneerIP optical gradients. One light, shaped by the plate of the logo, pulled in and out of focus. */
(function () {
  var LENS = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"128.385 0.036 50.304 47\" preserveAspectRatio=\"none\" width=\"503\" height=\"470\"><path d=\"M145.107,47.024C144.821,47.004 144.096,46.935 143.496,46.871C142.895,46.806 141.889,46.621 141.26,46.459C140.631,46.298 139.8,46.045 139.413,45.899C139.026,45.753 138.301,45.426 137.801,45.174C137.302,44.922 136.565,44.483 136.165,44.198C135.764,43.913 135.075,43.368 134.633,42.986C134.19,42.605 133.45,41.84 132.987,41.286C132.524,40.732 131.85,39.788 131.489,39.187C131.129,38.587 130.685,37.798 130.502,37.434C130.32,37.071 129.985,36.299 129.758,35.719C129.531,35.14 129.207,34.123 129.037,33.46C128.868,32.797 128.652,31.768 128.558,31.173C128.445,30.456 128.387,29.427 128.385,28.117C128.383,27.031 128.438,25.745 128.508,25.259C128.577,24.773 128.73,23.884 128.849,23.284C128.967,22.684 129.226,21.657 129.424,21.002C129.622,20.347 129.973,19.365 130.204,18.819C130.435,18.273 130.861,17.363 131.152,16.796C131.442,16.229 132.07,15.179 132.549,14.463C133.027,13.747 133.636,12.902 133.903,12.584C134.17,12.266 134.765,11.59 135.224,11.081C135.684,10.572 136.645,9.642 137.36,9.014C138.075,8.387 139.105,7.559 139.648,7.175C140.192,6.791 141.127,6.181 141.728,5.818C142.328,5.456 143.615,4.776 144.587,4.307C145.56,3.838 146.893,3.244 147.551,2.987C148.209,2.731 149.402,2.308 150.202,2.047C151.003,1.787 152.22,1.434 152.906,1.262C153.592,1.09 154.762,0.833 155.506,0.689C156.249,0.546 157.536,0.358 158.365,0.273C159.194,0.187 160.434,0.088 161.121,0.053C161.807,0.018 163.02,0.04 163.815,0.102C164.611,0.163 165.687,0.282 166.207,0.367C166.727,0.451 167.575,0.633 168.092,0.772C168.609,0.911 169.51,1.215 170.094,1.447C170.678,1.68 171.424,2.02 171.753,2.202C172.082,2.385 172.618,2.713 172.944,2.931C173.27,3.15 173.949,3.72 174.452,4.198C174.955,4.677 175.633,5.438 175.959,5.891C176.285,6.343 176.762,7.109 177.019,7.593C177.276,8.076 177.65,8.963 177.85,9.563C178.05,10.164 178.319,11.146 178.447,11.746L178.68,12.838L178.684,14.968L178.689,17.099L178.451,18.287C178.32,18.94 178.047,19.969 177.846,20.574C177.644,21.178 177.182,22.32 176.818,23.112C176.455,23.903 175.774,25.236 175.305,26.074C174.836,26.912 173.977,28.323 173.396,29.209C172.814,30.095 171.759,31.545 171.051,32.431C170.26,33.42 168.938,34.867 167.625,36.179C166.441,37.363 164.871,38.807 164.104,39.418C163.343,40.024 162.103,40.938 161.348,41.449C160.594,41.96 159.518,42.647 158.957,42.975C158.397,43.303 157.227,43.914 156.358,44.333C155.489,44.752 154.169,45.314 153.426,45.582C152.682,45.849 151.559,46.203 150.93,46.367C150.301,46.531 149.342,46.733 148.799,46.817C148.255,46.901 147.32,46.99 146.719,47.015C146.119,47.04 145.393,47.044 145.107,47.024Z\"/></svg>";
  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;uniform float S;            // size in css px, device scale
uniform vec2 F;uniform float Z,B,A;        // focus point (0..1), light size (of short side), softness, rotation
uniform float T,N,E,V;uniform vec2 X;uniform float Q;uniform vec3 M;uniform float D,Y,I,L;                     // type 0 focus / 1 edge / 2 shift, night, eclipse, vividness
uniform vec4 W,C;uniform float K;          // window rect (0..1), cut per corner tl tr br bl (px), glass on
uniform float P,G;                         // flute pitch px, refraction strength
uniform vec2 H[9];uniform float H0;        // radial profile of the logo plate (Fourier)
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 lab(vec3 c){c=lin(c);vec3 l=pow(mat3(.4122,.2119,.0883,.5363,.6807,.2817,.0515,.1074,.6300)*c,vec3(1./3.));
 return mat3(.2105,1.9780,.0259,.7936,-2.4286,.7828,-.0041,.4506,-.8087)*l;}
vec3 rgb(vec3 c){vec3 l=mat3(1.,1.,1.,.3963,-.1056,-.0895,.2158,-.0639,-1.2915)*c;l=l*l*l;
 c=mat3(4.0767,-1.2684,-.0042,-3.3077,2.6098,-.7034,.2310,-.3413,1.7076)*l;return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 day(float t){vec3 a=lab(mix(vec3(.943,.957,.982),vec3(.938,.945,.955),I)),b=lab(mix(vec3(.745,.826,.925),vec3(.800,.840,.890),I)),c=lab(vec3(.858,.800,.878)),d=lab(vec3(.955,.615,.690)),e=lab(vec3(.855,.205,.330)),f=lab(vec3(.796,.047,.212));
 vec3 r=mix(a,b,smoothstep(0.,.30,t));r=mix(r,c,smoothstep(.24,.46,t));r=mix(r,d,smoothstep(.38,.62,t));r=mix(r,e,smoothstep(.56,.84,t));r=mix(r,f,smoothstep(.78,1.,t));return rgb(mix(r,a,D*smoothstep(.34,.7,t)));}
vec3 ngt(float t){vec3 a=lab(mix(vec3(.067,.098,.160),vec3(.150,.270,.420),L)),b=lab(vec3(.160,.270,.420)),c=lab(vec3(.330,.270,.420)),d=lab(vec3(.580,.110,.240)),e=lab(vec3(.815,.065,.220)),f=lab(vec3(.960,.330,.400));
 vec3 r=mix(a,b,smoothstep(0.,.32,t));r=mix(r,c,smoothstep(.28,.50,t));r=mix(r,d,smoothstep(.42,.64,t));r=mix(r,e,smoothstep(.58,.84,t));return rgb(mix(r,f,smoothstep(.86,1.05,t)));}
float pr(float a){float r=H0;for(int i=0;i<9;i++){float k=float(i+1);r+=H[i].x*cos(k*a)+H[i].y*sin(k*a);}return r;}
float fld(vec2 p){float c=cos(A),s=sin(A);p=mat2(c,-s,s,c)*p;float l=length(p);float rr=pr(atan(p.y,p.x));return l/mix(rr,1.,smoothstep(1.,3.2,l)*.75);}
float light(vec2 q){
 float m=min(R.x,R.y);vec2 p=(q-F*R)/(m*Z);
 float f=fld(p);float v;
 float g=fld(p+vec2(.42,-.10));
 if(T<.5){
  float soft=exp(-pow(f/(1.28),2.)*1.25),hard=1.-smoothstep(1.-.5*B,1.+.9*B+.012,f);
  v=mix(hard,soft,smoothstep(.15,.95,B));
  if(E>0.){float e=fld((p-vec2(.34,-.26))/.8);v*=mix(1.,smoothstep(.2,1.5,e),E);}
  v=1.-(1.-v)*(1.-.34*B*exp(-g*g*.36));
 }else if(T<1.5){ // edge: crisp rim toward the light, dissolving inward and away from it
  float ax=dot(p,X);
  float w=mix(1.5,.012+.10*B+Q,smoothstep(-.75,.45,ax));
  float lit=smoothstep(-.1,.95,dot(p,X)/max(length(p),.001));w+=Y*.42*(1.-lit);
  float out_=1.-smoothstep(1.-.15*w,1.+w,f);
  v=out_*pow(smoothstep(-1.05,1.02,ax),1.7);
  v=mix(v,v*smoothstep(-.25,1.,f),.42);
  v=1.-(1.-v)*(1.-.30*exp(-g*g*.42)*smoothstep(1.2,.0,ax));
  if(Y>0.){float halo_=Y*.27*exp(-max(f-1.,0.)*mix(7.5,2.6,lit))*mix(.55,1.,lit);v=1.-(1.-v)*(1.-halo_*smoothstep(.75,1.,f));}
 }else{ // shift: the red and the blue leave the glass at different angles
  float r=length(p);
  float core=exp(-pow(fld((p-vec2(.28,.0))/.82),2.)*1.3);
  float h2=fld(p+vec2(1.05,-.35));float ring=exp(-pow((h2-1.05)/.55,2.));
  v=1.-(1.-core)*(1.-.31*ring);
 }
 if(M.y>0.)v*=mix(M.z,1.,smoothstep(M.x-M.y*.3,M.x+M.y,q.x+q.y));
 return clamp(v*V,0.,1.05);}
float cutd(vec2 q,vec2 a,vec2 b){ // signed distance, window with 45 degree cuts
 vec2 c=.5*(a+b),h=.5*(b-a),p=q-c,d=abs(p)-h;float s=max(d.x,d.y);
 float u=h.x+h.y;
 float t=max(max(-p.x-p.y-u+C.x,p.x-p.y-u+C.y),max(p.x+p.y-u+C.z,-p.x+p.y-u+C.w));
 return max(s,t*.7071);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
 vec2 q=vec2(gl_FragCoord.x,R.y*S-gl_FragCoord.y)/S;
 float t=light(q);vec3 col=N>.5?ngt(t):day(t);
 if(K>.5){
  vec2 a=W.xy*R,b=W.zw*R;float d=cutd(q,a,b);float in_=smoothstep(.5,-.5,d*S);
  if(in_>0.){
   float x=(q.x-a.x)/P,u=fract(x)-.5;
   float dx=-u*P*G; float t2=light(q+vec2(dx,0.)),tr=light(q+vec2(dx*1.03+P*.012,0.)),tb=light(q+vec2(dx*.97-P*.012,0.));
   vec3 g,gr,gb;
   if(N>.5){g=ngt(t2);gr=ngt(tr);gb=ngt(tb);}else{g=day(t2);gr=day(tr);gb=day(tb);}
   g=vec3(gr.r,g.g,gb.b);
   float lip=smoothstep(.5,.5-3./P,-u),shade=smoothstep(.5,-.5,u);
   g+=(N>.5?.030:.050)*shade*(N>.5?vec3(.6,.75,1.):vec3(1.));
   g=mix(g,N>.5?vec3(.62,.72,.9):vec3(1.),smoothstep(-.5+1.4/P,-.5,u)*(N>.5?.28:.60));
   g-=vec3(.030,.022,.012)*smoothstep(.22,.5,u)*(N>.5?.6:1.);
   g=mix(g,N>.5?vec3(.45,.55,.75):vec3(.84,.90,.98),smoothstep(1.2,.2,abs(d+.6))*.45);
   col=mix(col,g,in_);
  }}
 col+=(hash(gl_FragCoord.xy)-.5)*(N>.5?.022:.014);
 o=vec4(col,1.);}`;
  var gl, cv, pg, U = {}, coef = [], h0 = 1, ready;

  function init() {
    cv = document.createElement('canvas');
    gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return false;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; }
    pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    'R S F Z B A T N E V W C K P G H H0 X Q M D Y I L'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pg, n); });
    return true;
  }
  /* radial profile of the original logo path, as nine harmonics: the light keeps the plate's outline at any blur */
  function profile(svg) {
    var d = svg.match(/ d="([^"]+)"/)[1], p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
    var L = p.getTotalLength(), n = 720, cx = 153.54, cy = 23.54, a = [], i, k;
    for (i = 0; i < n; i++) { var q = p.getPointAtLength(L * i / n), x = (q.x - cx) / 25.15, y = (q.y - cy) / 25.15; a.push([Math.atan2(y, x), Math.hypot(x, y)]); }
    a.sort(function (m, w) { return m[0] - w[0]; });
    var s = 0, r = []; for (k = 0; k < 9; k++) r.push([0, 0]);
    for (i = 0; i < n; i++) {
      var A = a[i], Bn = i + 1 < n ? a[i + 1][0] : a[0][0] + 2 * Math.PI, w = Bn - A[0]; s += A[1] * w;
      for (k = 0; k < 9; k++) { r[k][0] += A[1] * Math.cos((k + 1) * A[0]) * w; r[k][1] += A[1] * Math.sin((k + 1) * A[0]) * w; }
    }
    h0 = s / (2 * Math.PI); coef = []; r.forEach(function (c) { coef.push(c[0] / Math.PI, c[1] / Math.PI); });
  }
  var DEF = { f: [.7, .45], z: .42, b: .9, a: 0, t: 0, n: 0, e: 0, v: 1, w: null, c: [0, 0, 0, 0], p: 48, g: 2.6, x: -.671, s: 0, m: [0, 0, 1], d: 0, y: 0, i: 0, l: 0 };
  function draw(el, o, maxDpr) {
    var w = el.clientWidth, h = el.clientHeight; if (!w || !h || !gl) return;
    var s = Math.min(window.devicePixelRatio || 1, maxDpr || 2), W = Math.round(w * s), H = Math.round(h * s);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.S, s); gl.uniform2f(U.F, o.f[0], o.f[1]);
    gl.uniform1f(U.Z, o.z); gl.uniform1f(U.B, o.b); gl.uniform1f(U.A, o.a); gl.uniform1f(U.T, o.t); gl.uniform1f(U.N, o.n); gl.uniform1f(U.E, o.e); gl.uniform1f(U.V, o.v); gl.uniform2f(U.X, Math.cos(o.x), Math.sin(o.x)); gl.uniform1f(U.Q, o.s); gl.uniform1f(U.D, o.d); gl.uniform1f(U.Y, o.y); gl.uniform1f(U.I, o.i); gl.uniform1f(U.L, o.l); gl.uniform3f(U.M, o.m[0], o.m[1], o.m[2]);
    var k = o.w || [0, 0, 1, 1], u = o.cu ? w * o.cu : 1; gl.uniform4f(U.W, k[0], k[1], k[2], k[3]); gl.uniform4f(U.C, o.c[0] * u, o.c[1] * u, o.c[2] * u, o.c[3] * u);
    gl.uniform1f(U.K, o.w ? 1 : 0); gl.uniform1f(U.P, o.pn ? (k[2] - k[0]) * w / o.pn : o.p); gl.uniform1f(U.G, o.g);
    gl.uniform2fv(U.H, coef); gl.uniform1f(U.H0, h0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
    el.getContext('2d').drawImage(cv, 0, 0);
  }
  function opts(el) { if (!el._o) el._o = Object.assign({}, DEF, JSON.parse(el.dataset.optic || '{}')); return el._o; }
  window.Optics = { draw: draw, opts: opts };
  ready = Promise.resolve(LENS).then(function (t) {
    if (!init()) return; profile(t);
    var all = [].slice.call(document.querySelectorAll('canvas[data-optic]'));
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { draw(e.target, opts(e.target)); }); });
    all.forEach(function (c) { ro.observe(c); });
    document.documentElement.setAttribute('data-optics', 'on');
    document.dispatchEvent(new Event('optics'));
  });
  Optics.ready = ready;
})();
