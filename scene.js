// The world around the record. Every song on Since I Left You is the same sea at another hour; Wildflower is a meadow.
const THEMES = {
  'Since I Left You':      { sky: ['#ffd6bf', '#ffc6a9', '#ffb594'], ink: '#2b1230', vinyl: '#2b1230', label: '#f0452f', labInk: '#fff', arm: '#fff', near: ['#3aa6a0', '#1c7f88', '#0f5f70'], dock: '#0b4356', foam: '#e6f7ee' },
  'The Divine Chord':      { sky: ['#c4eef6', '#a9e3f2', '#8dd6ec'], ink: '#0d2f4d', vinyl: '#0f2c4b', label: '#ffc21a', labInk: '#0f2c4b', arm: '#fff', near: ['#2bb3b1', '#148a9c', '#0c6683'], dock: '#0a4564', foam: '#ffffff' },
  'Oh the Sunn!':          { sky: ['#ffc590', '#fbaa86', '#f58f7c'], ink: '#3a0f33', vinyl: '#3a0f33', label: '#ffcf4a', labInk: '#3a0f33', arm: '#fff', near: ['#c4517c', '#8f3672', '#642863'], dock: '#43194c', foam: '#ffd9b8' },
  'Frontier Psychiatrist': { sky: ['#3a4488', '#2b3370', '#1f2657'], ink: '#ffffff', vinyl: '#0a0d28', label: '#f3efd6', labInk: '#1f2657', arm: '#f3efd6', near: ['#35699a', '#244f80', '#183a67'], dock: '#0f284b', foam: '#cfe4f5', night: true },
  "Because I'm Me":        { sky: ['#d9f3f1', '#c0e8ef', '#a8dcea'], ink: '#14352a', vinyl: '#22311f', label: '#ff6b4a', labInk: '#fff', arm: '#fff', near: ['#8fbe3f', '#4c9a4a', '#2f7d3b'], dock: '#1d5a30', foam: '#f6e6c4', land: true },
};
let T = THEMES['Since I Left You'];
const scene = (() => {
  const TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const back = document.getElementById('back'), front = document.getElementById('front'); let W = 0, H = 0, amp = 0, birds = 0, glow = 0, grow = {};
  const prep = cv => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); return c; };
  const circ = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
  const voice = s => /vocal|voice|dialogue|spoken|comedy|chorus/i.test(s.element || '') || /comedy|spoken|film|tv/.test(s.type), drum = s => /drum/i.test(s.element || '');
  function theme(name) { T = THEMES[name] ?? THEMES['Since I Left You']; const r = document.documentElement.style; r.setProperty('--sky', T.sky[1]); r.setProperty('--ink', T.ink); r.setProperty('--dock', T.dock); r.setProperty('--label', T.label); r.setProperty('--labInk', T.labInk); grow = {}; }
  // on: the samples sounding now. all: every sample on the wall. p: how far through the song, 0..1
  function draw(on, all, p) {
    const box = back.getBoundingClientRect(), disc = document.getElementById('deck').getBoundingClientRect(); W = box.width; H = box.height; if (!W || !H || !disc.width) return;
    const k = still ? p * 60 : performance.now() / 1000, u = Math.min(disc.width, disc.height) / 1160, hasDisc = disc.width > 0;
    const cx = hasDisc ? disc.left - box.left + disc.width / 2 : W * .25, cy = hasDisc ? disc.top - box.top + disc.height / 2 : H * .5, R = hasDisc ? 490 * u : H * .4, sea = H - (small() ? 34 : Math.max(54, H * .125));
    const ease = (a, b) => a + (b - a) * .05; amp = ease(amp, on.some(drum) ? 1 : 0); birds = ease(birds, on.some(voice) ? 1 : 0); glow = ease(glow, Math.min(1, on.length / 5));
    const c = prep(back); c.fillStyle = T.sky[2]; c.fillRect(0, 0, W, H);
    for (const [i, m] of [[1, 2.05], [0, 1.5]]) circ(c, cx, cy, R * (m + glow * .1 + Math.sin(k * .4 + i) * .012), T.sky[i]);
    // rays, longer when more is playing
    c.save(); c.translate(cx, cy); c.rotate(k * .012); c.fillStyle = T.label; c.globalAlpha = T.night ? .5 : .9;
    for (let i = 0; i < 48; i++) { c.rotate(TAU / 48); c.beginPath(); c.roundRect(R * 1.055, -R * .007, R * (.025 + (i % 2 ? .03 : .012) + glow * (i % 2 ? .06 : .03)), R * .014, R * .007); c.fill(); } c.restore();
    if (T.night) for (let i = 0; i < 150; i++) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin(k * (.3 + rnd(i)) + i)); circ(c, rnd(i + 1) * W, rnd(i + 300) * sea, .7 + 1.3 * rnd(i + 70), '#fff'); }
    else { c.save(); c.beginPath(); c.rect(0, 0, innerWidth > 900 ? document.getElementById('wall').getBoundingClientRect().left - 14 : W, H); c.clip(); for (let i = 0; i < 5; i++) { const q = H * (.022 + .014 * rnd(i + 5)), x = ((rnd(i + 20) * W + k * (3 + 2 * i)) % (W + 240)) - 120, y = H * (.07 + .5 * rnd(i + 9)); c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - q * 3, y, q * 6, q * 1.1, q * .55); c.roundRect(x - q * 1.4, y - q * .8, q * 3.4, q * 1.3, q * .65); c.fill(); } c.restore(); }
    c.globalAlpha = 1;
    // voices bring the birds, over the record's shoulders and clear of the song names
    for (let i = 0; i < 9; i++) { const a = clamp(birds * 1.7 - i * .08, 0, 1); if (a < .02) continue; const left = i < 5, ang = left ? .42 + i * .13 : .55 + (i - 5) * .13, far = R * (1.17 + .2 * rnd(i + 40)), x = clamp(cx + (left ? -1 : 1) * far * Math.cos(ang) + Math.sin(k * .5 + i) * 14, 22, W - 22), y = Math.max((small() ? 66 : 82) + rnd(i) * 10, cy - far * Math.sin(ang)) + (1 - a) * 30 + Math.sin(k + i * 2) * 5, w = clamp(H * .02, 9, 17) * (.8 + .4 * rnd(i)), f = Math.sin(k * 5.5 + i * 1.7) * w * .5; c.globalAlpha = a; c.beginPath(); c.moveTo(x - w, y - f); c.quadraticCurveTo(x - w * .4, y - w * .55 - f * .3, x, y); c.quadraticCurveTo(x + w * .4, y - w * .55 - f * .3, x + w, y - f); c.lineWidth = 2.8; c.lineCap = 'round'; c.strokeStyle = T.ink; c.stroke(); }
    c.globalAlpha = 1;
    // in front of the record: the water (or the hills) it sits in
    const f = prep(front), band = (H - sea) / 3;
    const top = (i, x) => T.land ? sea + band * i * .9 + Math.sin(x / (W / (4 + i)) + i * 2) * band * .55 : sea + band * i + Math.sin(x / (80 + 26 * i) + k * (.5 + .14 * i) * (i % 2 ? 1 : -1)) * (3 + 1.5 * i) * (.8 + 1.1 * amp) + Math.sin(x / 34 + k * 1.6 + i) * 3 * amp;
    const fill = i => { f.beginPath(); f.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) f.lineTo(x, top(i, x)); f.lineTo(W + 8, H); f.fillStyle = T.near[i]; f.fill(); if (T.land) return; f.beginPath(); for (let x = 0; x <= W + 8; x += 8) f.lineTo(x, top(i, x) + 5); f.lineWidth = 2; f.strokeStyle = T.foam; f.globalAlpha = .35 + .5 * amp; f.stroke(); f.globalAlpha = 1; };
    fill(0);
    if (T.land) { // a road, and a flower that opens for each sample
      f.beginPath(); for (let i = 0; i <= W + 8; i += 8) f.lineTo(i, top(0, i) + band * .42); f.lineWidth = band * .34; f.strokeStyle = T.foam; f.stroke();
      fill(1); fill(2);
      all.forEach((s, i) => { const a = grow[s.id] = ease(grow[s.id] ?? 0, on.includes(s) ? 1 : 0), X = W * (i + .5) / all.length, b = H + 4, h = band * (1.1 + .5 * rnd(i)) + a * H * .1, sw = Math.sin(k * 1.3 + i) * 5, r = H * (.009 + .017 * a); f.beginPath(); f.moveTo(X, b); f.quadraticCurveTo(X, b - h * .5, X + sw, b - h); f.lineWidth = 3; f.strokeStyle = '#14502a'; f.stroke(); for (let j = 0; j < 7; j++) { f.save(); f.translate(X + sw, b - h); f.rotate(j / 7 * TAU + k * .1); f.fillStyle = s.pal[0]; f.beginPath(); f.ellipse(r, 0, r * .85, r * .45, 0, 0, TAU); f.fill(); f.restore(); } circ(f, X + sw, b - h, r * .45, '#fff3a6'); });
    } else { fill(1); fill(2); }
  }
  return { theme, draw };
})();
