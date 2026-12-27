/* 株式会社Trex ホームページ — 動きと操作 */
(() => {
'use strict';
const $ = id => document.getElementById(id), root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), out = t => 1 - (1 - t) ** 3, io = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) root.classList.add('still');
const tall = () => matchMedia('(max-aspect-ratio:1/1)').matches;

/* 案内 */
const ham = $('ham'), links = $('navLinks'), menu = o => { links.classList.toggle('open', o); ham.setAttribute('aria-expanded', o); };
ham.addEventListener('click', () => menu(!links.classList.contains('open'))); links.addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { menu(false); ham.focus(); } });

/* 想いの文章: 1文字ずつ濃くなる */
const st = $('storyText'), parts = st.textContent.split('|'), chars = [], phs = []; st.textContent = '';
parts.forEach(p => { const k = { '*': 'k-ai', '~': 'k-hu' }[p[0]] || '', s = document.createElement('span'); s.className = 'ph ' + k; for (const c of k ? p.slice(1) : p) { const w = document.createElement('span'); w.className = 'w'; w.textContent = c; s.append(w); chars.push(w); } phs.push([s, chars.length]); st.append(s, document.createElement('wbr')); });
let lit = -1; const story = n => { if (n === lit) return; lit = n; chars.forEach((c, i) => c.classList.toggle('on', i < n)); phs.forEach(([s, e]) => s.classList.toggle('full', n >= e)); };

/* 最初の画面の動画: 画面の形に合うほうを流す。動きを減らす設定では静止画だけ */
const film = $('film'), fb = $('filmBtn'); let stopped = false, seen = true;
const roll = () => { if (calm) return; const s = tall() ? film.dataset.tall : film.dataset.wide; if (film.getAttribute('src') !== s) { film.classList.remove('on'); film.src = s; } if (!stopped && seen && !document.hidden) film.play().catch(() => { stopped = true; mark(); }); else film.pause(); };
const mark = () => { fb.classList.toggle('off', stopped); fb.setAttribute('aria-label', stopped ? '背景の動画を流す' : '背景の動画を止める'); };
film.addEventListener('playing', () => film.classList.add('on')); fb.addEventListener('click', () => { stopped = !stopped; mark(); roll(); });
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; roll(); }).observe($('hero')); document.addEventListener('visibilitychange', roll); matchMedia('(max-aspect-ratio:1/1)').addEventListener('change', roll);

/* 絵 */
const P = window.TX && window.ART ? TX.Portrait : null, all = [], add = (id, o) => { if (!P) return null; const p = new P($(id), { still: calm, ...o }); if (!p.a) return null; all.push(p); return p; };
const box = (s, cx, top, a) => ({ s, x: cx - a.w * s / 2, y: top });
const start = () => {
  const reel = add('cvReel', { art: 'face-b', tone: 'light', weight: .8, fit: (w, h, a) => { const s = tall() ? Math.min(w * 1.02 / a.w, h * .62 / a.h) : (h - 64) * .86 / a.h; return box(s, w / 2, tall() ? h * .18 : 58, a); } });
  const time = add('cvTime', { words: '時間', font: 520, tone: 'ink', pitch: 15, fit: (w, h, a) => { const s = Math.min(w / 640, h / 1130); return box(s, w * (tall() ? .62 : .5), (h - a.h * s) / 2, a); } });
  const hand = add('cvHand', { art: 'hand', tone: 'ink', fit: (w, h, a) => { const s = Math.max(w * 1.02 / a.w, h * .8 / a.h); return { s, x: w - a.w * s, y: (h - a.h * s) * .55 }; } });
  const eye = add('cvEye', { art: 'face-a', tone: 'ink', weight: .66, fit: (w, h, a) => { const s = Math.max(w / (a.w * .5), h / (a.h * .5)); return { s, x: w / 2 - a.w * .5 * s, y: h / 2 - a.h * .415 * s }; } });
  const cta = add('cvCta', { art: 'face-a', tone: 'light', weight: .8, fit: (w, h, a) => { if (tall()) { const s = h * 1.04 / a.h; return box(s, w / 2, h * .02, a); } const s = h * .98 / a.h; return box(s, Math.max(w * .76, w - a.w * s * .56), h * .04, a); } });
  const things = add('cvThings', { art: 'things', tone: 'ink', pitch: 6.6, fit: (w, h, a) => { const s = tall() ? Math.min(w * .96 / a.w, h * .98 / a.h) : Math.min(w * .53 / a.w, (h - 64) * .92 / a.h); return box(s, tall() ? w / 2 : w - a.w * s * .5 - w * .03, (h - a.h * s) / 2 + (tall() ? 0 : 32), a); } });
  const up = add('cvUp', { art: 'face-up', tone: 'ink', fit: (w, h, a) => { const s = (tall() ? h * 1.02 : h - 30) / a.h; return box(s, tall() ? w / 2 : Math.max(w * .7, w - a.w * s * .56), h - a.h * s, a); } });
  const run = add('cvRun', { art: 'run', tone: 'ink', weight: .85, fit: (w, h, a) => { const tx = document.querySelector('.future-text'), top = Math.max(h * .36, tx.offsetTop + tx.offsetHeight + 10); /* 縦長では必ず文章の下から描く */ const s = tall() ? Math.min(w * 1.16 / a.w, (h * .98 - top) / a.h) : Math.min(w * .66 / a.w, (h - 64) * .9 / a.h); return box(s, tall() ? w / 2 : Math.min(w * .745, w - a.w * s * .48), tall() ? top : h * .97 - a.h * s, a); } });
  if (things) { things.s.cutA = 1; things.s.cutB = 1; } if (up) { up.s.cutA = 0; up.s.cutB = 0; } if (run) { run.s.cutA = 1; run.s.cutB = 0; }
  if (time) { time.s.bars = 0; time.s.cutA = 1; } if (hand) { hand.s.cutA = 0; hand.s.cutB = 0; hand.s.strokes = 0; } if (eye) { eye.s.cutA = 1; eye.s.cutB = 0; eye.s.strokes = 0; } if (cta) { cta.s.cutA = 1; cta.s.cutB = 0; cta.s.strokes = 0; }
  if (calm) { [time, hand, eye, cta].forEach(p => p && Object.assign(p.s, { bars: 1, strokes: 1 })); if (reel) Object.assign(reel.s, { cutA: 1, cutB: 0 }); }

  if (cta) { $('contact').addEventListener('pointermove', e => { const [x, y] = cta.at(e.clientX, e.clientY); cta.s.mx = x; cta.s.my = y; cta.pt = 1; }); $('contact').addEventListener('pointerleave', () => cta.pt = 0); }
  root.classList.add('ready');

  const grow = (p, key, t, sec, from = 0) => { if (!p) return; if (!p.t && p.on && p.ok) { const r = p.cv.getBoundingClientRect(); if (r.top < innerHeight * .78 && r.bottom > 0) p.t = t; } if (p.t && p.s[key] < 1) { p.s[key] = Math.max(p.s[key], io(clamp((t - p.t) / sec / 1000 - from))); p.dirty = true; } };
  const frame = t => {
    grow(time, 'bars', t, 1.8); grow(hand, 'strokes', t, 2.6); grow(eye, 'strokes', t, 2.2, .1); grow(cta, 'strokes', t, 2.8);
    if (cta && cta.on) { const k = (cta.pt || 0) - cta.s.push; if (Math.abs(k) > .004) { cta.s.push += k * .08; cta.dirty = true; } }
    all.forEach(p => p.tick(t)); requestAnimationFrame(frame);
  };
  const wo = $('worth'), [w1, w2, w3] = ['.w1', '.w2', '.w3'].map(q => wo.querySelector(q)), fu = $('future'), [cu, cd] = fu.querySelectorAll('.cover'), cut = fu.querySelector('.slash'), ft = fu.querySelector('.future-text');
  const show = (e, o, y) => e.style.cssText = `opacity:${o};transform:translateY(${y}px);visibility:${o > .01 ? 'visible' : 'hidden'}`;
  onWorth = () => {
    const r = wo.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)), inp = clamp(1 - r.top / innerHeight);
    if (things) { things.s.bars = out(seg(inp + p * 4, .35, 1.25)); things.s.fade = seg(p, .3, .62); things.dirty = true; } if (up) { up.s.strokes = io(seg(p, .56, .88)); up.dirty = true; }
    const a = seg(p, .26, .32), b = seg(p, .32, .38), c = seg(p, .56, .62), d = seg(p, .62, .7); show(w1, 1 - a, -18 * a); show(w2, b * (1 - c), 18 * (1 - b) - 18 * c); show(w3, d, 18 * (1 - d));
  };
  onFuture = () => {
    const r = fu.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)), c = io(seg(p, .16, .34)), o = io(seg(p, .34, .66)), H = innerHeight, W = innerWidth;
    cut.style.clipPath = `inset(0 ${(1 - c) * 100}% 0 0)`; cut.style.opacity = 1 - seg(o, .05, .5); cu.style.transform = `translate(${-o * W * .06}px,${-o * H * .82}px)`; cd.style.transform = `translate(${o * W * .06}px,${o * H * .82}px)`; cu.style.visibility = cd.style.visibility = o >= 1 ? 'hidden' : 'visible';
    if (run) { const x = -(1 - out(seg(p, .34, .9))) * W * .34; Object.assign(run.s, { dA: x - (1 - o) * 30, dB: x, strokes: .25 + .75 * io(seg(p, .34, .78)), bars: 1 }); run.dirty = true; } const t = seg(p, .56, .72); show(ft, t, 20 * (1 - t));
  };
  const reelEl = $('reel'), fr = $('reelFrame'), [sa, sh] = fr.querySelectorAll('.side'), end = fr.querySelector('.reel-end');
  onReel = () => {
    const r = reelEl.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)), inp = clamp(1 - r.top / innerHeight), W = innerWidth, o = io(seg(p, 0, .16)); fr.style.setProperty('--ix', (1 - o) * 9 + '%'); fr.style.setProperty('--iy', (1 - o) * 9 + '%');
    const j = io(seg(p, .1, .5)), d = (1 - j) * W * (tall() ? .3 : .17), m = io(seg(p, .56, .86)), e = seg(p, .74, .86), side = seg(p, .36, .5), far = (1 - out(side)) * W * .12;
    if (reel) { Object.assign(reel.s, { dA: -d, dB: d, cutA: .5 + m * .5, cutB: .5 - m * .5, bars: out(seg(inp + p * 3, .4, 1.3)), strokes: out(seg(inp + p * 3, .4, 1.5)) }); reel.dirty = true; }
    sa.style.cssText = `--sx:${-far}px;opacity:${side * (1 - e)}`; sh.style.cssText = `--sx:${far}px;opacity:${side * (1 - e)}`; end.style.cssText = `opacity:${seg(p, .78, .9)}`;
  };
  if (calm) all.forEach(p => { const go = () => p.ok ? p.draw(0) : setTimeout(go, 60); go(); }), setInterval(() => all.forEach(p => p.on && p.dirty && p.draw(0)), 60); else { onReel(); onWorth(); onFuture(); requestAnimationFrame(frame); }
};
let onReel = () => {}, onWorth = () => {}, onFuture = () => {};
const nav = $('nav'), mission = $('mission'), fl = $('flow-list'), coGrid = document.querySelector('.co-grid'), ink = fl.querySelector('.go');
let wait = false; const scroll = () => {
  wait = false; const y = scrollY; nav.classList.toggle('scrolled', y > 40); root.style.setProperty('--read', clamp(y / (root.scrollHeight - innerHeight)));
  if (calm) return; const r = mission.getBoundingClientRect(); story(Math.round(seg(-r.top, -innerHeight * .35, (r.height - innerHeight) * .86) * chars.length)); onReel(); onWorth(); onFuture();
  const g = coGrid.getBoundingClientRect(); coGrid.style.setProperty('--co', out(seg(innerHeight - g.top, innerHeight * .12, innerHeight * .92)).toFixed(4)); /* 線と項目が真ん中へ寄る */
  const f = fl.getBoundingClientRect(), q = clamp((innerHeight * .86 - f.top) / (innerHeight * .5)); ink.style.clipPath = `inset(-20px ${(1 - q) * 100}% -20px -4px)`;
};
addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(scroll); } }, { passive: true }); addEventListener('resize', scroll);
if (calm) story(chars.length);
(document.fonts ? Promise.race([Promise.all([document.fonts.load('900 100px "Noto Sans JP T"', '時間'), document.fonts.load('700 100px "Shippori T"', '想い')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => { start(); scroll(); });
scroll();
})();

/* お問い合わせフォーム: 会社のHPの受け口(contact@tr-ex.co.jp に届き、送った人へ確認メールが出る)へ送る */
(() => {
'use strict';
const SEND_TO = 'https://www.tr-ex.co.jp/api/contact', MAIL = 'contact@tr-ex.co.jp';
const form = document.getElementById('contactForm'), btn = document.getElementById('formBtn'), msg = document.getElementById('formMsg'), done = document.getElementById('formDone'), F = id => document.getElementById(id);
const half = s => s.normalize('NFKC').trim(), val = id => F(id).value.trim(), tel = () => half(F('phone').value).replace(/[‐‑–—―−ー]/g, '-');
const rules = {
  name: () => !val('name') ? 'お名前を入力してください' : val('name').length < 2 ? 'お名前は2文字以上で入力してください' : '',
  org: () => val('org') ? '' : '会社名を入力してください',
  email: () => !val('email') ? 'メールアドレスを入力してください' : /^[a-z0-9_+-]+(\.[a-z0-9_+-]+)*@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(half(F('email').value)) ? '' : 'メールアドレスの形を確認してください',
  phone: () => !tel() || (/^[0-9\-\s()]+$/.test(tel()) && tel().replace(/\D/g, '').length >= 10) ? '' : '電話番号は10けた以上の数字で入力してください',
  topic: () => val('topic') ? '' : 'ご相談の内容を選んでください',
  message: () => val('message') ? '' : 'お悩み・ご要望を入力してください',
  agree: () => F('agree').checked ? '' : '同意のチェックを入れてください'
};
const check = id => { const e = rules[id](); F(id + '-e').textContent = e; F(id).setAttribute('aria-invalid', !!e); return !e; };
Object.keys(rules).forEach(id => { F(id).addEventListener('change', () => check(id)); F(id).addEventListener('input', () => F(id).getAttribute('aria-invalid') === 'true' && check(id)); });
const say = t => { msg.textContent = t + ' お急ぎの場合は '; const a = document.createElement('a'); a.href = 'mailto:' + MAIL; a.textContent = MAIL; msg.append(a, ' へご連絡ください。'); };
let busy = false;
form.addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return; msg.textContent = '';
  const bad = Object.keys(rules).filter(id => !check(id)); if (bad.length) { F(bad[0]).focus(); return; }
  if (F('website').value) return; /* 自動で書き込む迷惑送信 */
  busy = true; btn.disabled = true; btn.textContent = '送信しています'; const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
  /* 受け口の「サービス種別」は選択肢が決まっているので「その他」で送り、選んだ内容は本文の先頭に書く */
  const body = { name: val('name'), company: val('org'), email: half(F('email').value), position: '', phone: tel(), serviceType: 'その他', budget: val('budget'), urgency: val('urgency'), message: `【ご相談の内容】${val('topic')}\n\n${val('message')}`, privacyPolicy: true };
  try {
    const r = await fetch(SEND_TO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal }), j = await r.json().catch(() => ({}));
    if (r.ok && j.success) { form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center' }); }
    else say('送信できませんでした。入力した内容は残っています。');
  } catch { say('送信の結果を確認できませんでした。すでに届いている場合があります。'); }
  finally { clearTimeout(timer); busy = false; btn.disabled = false; btn.textContent = 'この内容で送信する'; }
});
})();
