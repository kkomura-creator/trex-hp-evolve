/* 株式会社Trex ホームページ — 絵の描画
   青いまっすぐな線(AI)と、オレンジの手描きの線(人)で、同じ1枚の絵を描く。
   絵のデータは art.js (制作/組み込み.py が作る) */
(() => {
'use strict';
const COL = {
  ink:   { ai: [[.110,.392,.576],[.184,.529,.741]], hu: [[.784,.361,.075],[.925,.510,.137]] },
  light: { ai: [[.180,.490,.690],[.353,.667,.875]], hu: [[.949,.569,.196],[1,.780,.480]] }
};
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const cache = {};
/* 線のデータをほどく: 点ごとに x, y, 太さ, 描かれる順番(線の終わりは負) */
function art(name, tone) {
  const key = name + tone; if (cache[key]) return cache[key];
  const src = window.ART && window.ART[name]; if (!src) return null;
  const b = bytes(src.bin), v = new DataView(b.buffer), w = v.getUint16(0, true), h = v.getUint16(2, true), sets = v.getUint16(4, true);
  let o = 6, pts = null; const want = sets === 2 && tone === 'light' ? 1 : 0;
  for (let s = 0; s < sets; s++) {
    const n = v.getUint16(o, true), m = v.getUint16(o + 2, true) + v.getUint16(o + 4, true) * 65536; o += 6;
    const L = o, X = L + n, Y = X + m * 2, W = Y + m * 2;
    if (s === want) {
      pts = new Float32Array(m * 4); let i = 0;
      for (let a = 0; a < n; a++) { const c = b[L + a]; for (let q = 0; q < c; q++, i++) { const t = a / n * .84 + q / c * .16; pts.set([v.getUint16(X + i * 2, true) / 20, v.getUint16(Y + i * 2, true) / 20, b[W + i] / 50, q === c - 1 ? -1 : t + 1e-4], i * 4); } }
    }
    o = W + m;
  }
  const img = new Image(); const ready = new Promise(r => { img.onload = r; img.onerror = r; }); img.src = 'data:image/webp;base64,' + src.img;
  return cache[key] = { w, h, pts, n: pts.length / 4, img, ready, part: sets === 2 ? (want ? [.5, .5] : [0, .5]) : [0, 1] };
}
/* 文字を、線で描くための濃淡にする */
function words(text, font) {
  const w = 1100, h = 1100, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${font}px "Noto Sans JP T",sans-serif`;
  [...text].forEach((s, i, a) => g.fillText(s, w / 2, h / 2 + (i - (a.length - 1) / 2) * font * 1.04));
  return { w, h, pts: null, n: 0, img: c, ready: Promise.resolve(), part: [0, 1] };
}
const BVS = `#version 300 es
uniform vec2 R,O,A;uniform float S;out vec2 v;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);v=c*A;vec2 p=(v*S+O)/R*2.-1.;gl_Position=vec4(p.x,-p.y,0,1);}`;
const BFS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec2 A,Q;uniform float S,P,G,C,t,wave,D;uniform vec3 c0,c1;
float hs(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float k=floor(v.x/P),x=(k+.5)*P;float u=clamp(x/A.x,.002,.998);
float q=textureLod(T,vec2(Q.x+u*Q.y,v.y/A.y),0.).r;
q*=1.+wave*sin(v.y*.011-t*1.5+k*.21);
q*=1.-smoothstep(0.,1.,D*1.7-hs(k+3.)*.7);
float w=clamp(q,0.,1.)*P*.47;float a=clamp((w-abs(v.x-x))*S+.5,0.,1.)*step(.035,q)*min(1.,w*S*2.2);
float g=G*1.4-hs(k)*.4;a*=step(v.y/A.y,g)*step(x,C*A.x);
o=vec4(mix(c0,c1,clamp(v.y/A.y*.7+hs(k+9.)*.3,0.,1.))*a,a);}`;
const SVS = `#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform vec2 R,O,M;uniform float S,G,F,K,W;
out vec2 v;flat out vec4 e;flat out vec2 w;flat out float s;
vec2 mv(vec2 p){p+=vec2(sin(p.y*.071+F*2.4)+sin(p.x*.043+F*4.1),cos(p.x*.067+F*3.3)+sin(p.y*.039+F*1.7))*.62;
vec2 d=p-M;float l=length(d)+.001;return p+d/l*K*exp(-l*l/26000.);}
void main(){vec2 A=mv(a.xy),B=mv(b.xy),d=B-A;float l=length(d);d=l>.001?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);
vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float h=max(a.z,b.z)*W*.5+1.5/S;
v=(c.x>0.?B:A)+d*c.x*h+n*c.y*h;e=vec4(A,B);w=vec2(a.z,b.z)*W*.5;s=fract(floor(a.w*3000.)*.6180);
vec2 p=(v*S+O)/R*2.-1.;gl_Position=(a.w<0.||a.w>G)?vec4(2,2,2,1):vec4(p.x,-p.y,0,1);}`;
const SFS = `#version 300 es
precision highp float;in vec2 v;flat in vec4 e;flat in vec2 w;flat in float s;out vec4 o;uniform float S,C,X;uniform vec3 c0,c1;
void main(){vec2 d=e.zw-e.xy,p=v-e.xy;float t=clamp(dot(p,d)/max(dot(d,d),1e-5),0.,1.),r=mix(w.x,w.y,t),m=.45/S;
float a=clamp(.5-(length(p-d*t)-max(r,m))*S,0.,1.)*min(1.,r/m)*step(C*X,v.x);o=vec4(mix(c0,c1,s)*a,a);}`;
const make = (g, v, f) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || '描画の準備に失敗'); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u }; };

/* 1枚の絵。s の値を変えると、次の描画で反映される
   bars/strokes=描かれた割合 cutA=AIの線が出る右端 cutB=人の線が出る左端 dA/dB=左右のずれ(css px) */
class Portrait {
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.a = o.words ? words(o.words, o.font || 520) : art(o.art, o.tone); if (!this.a) return;
    this.s = { bars: 1, strokes: 1, cutA: .5, cutB: .5, dA: 0, dB: 0, push: 0, fade: 0, mx: -9999, my: -9999 }; this.on = false; this.live = !o.still; this.last = 0; this.dirty = true; this.count = 0;
    this.g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (this.g) { try { this.init(); } catch (e) { console.warn(e.message); this.g = null; } cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.init(); this.upload(); this.dirty = true; }); } else this.c2 = cv.getContext('2d');
    this.a.ready.then(() => { if (this.g) this.upload(); this.ok = true; this.size(); this.dirty = true; });
    new ResizeObserver(() => { this.size(); this.draw(performance.now()); }).observe(cv);
    new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; this.dirty = true; }, { rootMargin: '15%' }).observe(cv);
  }
  init() {
    const g = this.g; this.B = make(g, BVS, BFS); this.S = make(g, SVS, SFS); this.e = g.createVertexArray(); this.vao = g.createVertexArray();
    if (this.a.n) { g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, this.a.pts, g.STATIC_DRAW); for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 16, i * 16); g.vertexAttribDivisor(i, 1); } g.bindVertexArray(null); }
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  upload() { const g = this.g; g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.a.img); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); }
  size() {
    const r = this.cv.getBoundingClientRect(), w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h || !this.a) return; const d = Math.min(2, window.devicePixelRatio || 1);
    this.w = w; this.h = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.f = this.o.fit(w, h, this.a); this.dirty = true; if (this.o.onsize) this.o.onsize(this);
  }
  /* 画面の位置 → 絵の中の位置 */
  at(x, y) { const r = this.cv.getBoundingClientRect(), k = r.width / this.w || 1; return [((x - r.left) / k - this.f.x) / this.f.s, ((y - r.top) / k - this.f.y) / this.f.s]; }
  tick(t) { if (!this.on || !this.ok || this.lost) return; const idle = this.live && t - this.last > 120; if (this.dirty || idle) this.draw(t); }
  draw(t) {
    if (!this.ok || !this.w || this.lost) return; this.last = t; this.dirty = false; this.count++; if (!this.g) return this.plain();
    const g = this.g, s = this.s, a = this.a, d = this.d, f = this.f, k = f.s * d, c = COL[this.o.tone], T = this.live ? t / 1000 : 0;
    g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const pitch = Math.max(this.o.pitch || 7.4, (d >= 1.5 ? 2.3 : 3.4) / f.s);
    if (s.cutA > 0 && s.bars > 0) { const { p, u } = this.B; g.useProgram(p); g.bindVertexArray(this.e); g.uniform2f(u.R, this.cv.width, this.cv.height); g.uniform2f(u.O, (f.x + s.dA) * d, f.y * d); g.uniform2f(u.A, a.w, a.h); g.uniform2f(u.Q, ...a.part); g.uniform1f(u.S, k); g.uniform1f(u.P, pitch); g.uniform1f(u.G, s.bars); g.uniform1f(u.C, s.cutA); g.uniform1f(u.t, T); g.uniform1f(u.D, s.fade); g.uniform1f(u.wave, this.live ? .11 : 0); g.uniform3fv(u.c0, c.ai[0]); g.uniform3fv(u.c1, c.ai[1]); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    if (a.n && s.cutB < 1 && s.strokes > 0) { const { p, u } = this.S; g.useProgram(p); g.bindVertexArray(this.vao); g.uniform2f(u.R, this.cv.width, this.cv.height); g.uniform2f(u.O, (f.x + s.dB) * d, f.y * d); g.uniform1f(u.S, k); g.uniform1f(u.G, s.strokes); g.uniform1f(u.F, this.live ? Math.floor(T * 7) % 97 : 0); g.uniform2f(u.M, s.mx, s.my); g.uniform1f(u.K, s.push * 26); g.uniform1f(u.W, this.o.weight || 1); g.uniform1f(u.C, s.cutB); g.uniform1f(u.X, a.w); g.uniform3fv(u.c0, c.hu[0]); g.uniform3fv(u.c1, c.hu[1]); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, a.n - 1); }
    g.bindVertexArray(null);
  }
  /* 3D描画が使えない端末では、線だけを1枚の絵として描く */
  plain() {
    const c = this.c2 || (this.c2 = this.cv.getContext('2d')); if (!c || this.done === this.w) return; this.done = this.w; const { s, x, y } = this.f, P = this.a.pts, col = COL[this.o.tone], css = q => `rgb(${q.map(v => Math.round(v * 255))})`; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.lineCap = 'round';
    if (!P) { c.globalCompositeOperation = 'screen'; c.drawImage(this.a.img, x, y, this.a.w * s, this.a.h * s); return; }
    const split = this.o.split !== false;
    for (let i = 0; i < this.a.n - 1; i++) { const j = i * 4; if (P[j + 3] < 0) continue; c.strokeStyle = css(split && P[j] < this.a.w * .5 ? col.ai[1] : col.hu[1]); c.lineWidth = Math.max(.5, P[j + 2] * s); c.beginPath(); c.moveTo(P[j] * s + x, P[j + 1] * s + y); c.lineTo(P[j + 4] * s + x, P[j + 5] * s + y); c.stroke(); }
  }
}
window.TX = { Portrait };
})();
