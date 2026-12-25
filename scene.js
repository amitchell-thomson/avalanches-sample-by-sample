// The world around the record: a different place for each song, the same six as the poster (../poster/scenes.py).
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
  const back = document.getElementById('back'); let W = 0, H = 0, amp = 0, birds = 0, glow = 0, grow = {};
  const prep = cv => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); return c; };
  const circ = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = f; c.fill(); };
  const voice = s => /vocal|voice|dialogue|spoken|comedy|chorus/i.test(s.element || '') || /comedy|spoken|film|tv/.test(s.type), drum = s => /drum/i.test(s.element || '');
  // ---------- the land under each record ----------
  // Drawn in poster units: the record is 32 across its radius, centred on x = 52.5, and the ground starts at y = 79.5.
  // Tall things stand either side of the record (or against the edges of a narrow screen); low things fill the rest of the page.
  const paths = new Map(), P = (c, d, fill) => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); c.fillStyle = fill; c.fill(p); };
  const at = (c, x, y, s, turn, f) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(s, Math.abs(s)); f(); c.restore(); };
  const oval = (c, x, y, a, b, fill, turn = 0) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, TAU); c.fillStyle = fill; c.fill(); };
  const FRONDS = [[-172, 9], [-8, 9], [-140, 10], [-40, 10], [-205, 7.5], [25, 7.5], [-92, 7.5]].map(([a, n]) => { const r = a * Math.PI / 180, x = Math.cos(r) * n, y = Math.sin(r) * n * .75 + 3.6, m = Math.min(0, y) - 3.1; return `M0 0Q${x / 2} ${m} ${x} ${y}Q${x / 2} ${m + 3} 0 0Z`; });
  const palm = (c, x, y, h, lean, a, b, sw) => at(c, x, y, h / 24, 0, () => { const l = lean * 24 / h; P(c, `M-.85 0Q${l * .15 - .3} -13.2 ${l - .35} -24H${l + .35}Q${l * .15 + .9} -13.2 .95 0Z`, '#5a2a3c'); c.translate(l, -24); c.rotate(sw); FRONDS.forEach((d, i) => P(c, d, i % 2 ? a : b)); oval(c, -.8, .9, .75, .75, '#5a2a3c'); oval(c, .7, .9, .75, .75, '#5a2a3c'); });
  const mesa = (c, x, y, w, h, [lit, dark, band]) => at(c, x, y, 1, 0, () => { const l = -w / 2, r = w / 2, q = -h * .62, s = w * .35, B = 3; P(c, `M${l} ${-h}H${r}L${r + .5} ${q}L${r + s} ${B}H${l - s}L${l - .5} ${q}Z`, lit); P(c, `M${w * .14} ${-h}H${r}L${r + .5} ${q}L${r + s} ${B}H${w * .3}L${w * .2} ${q}Z`, dark); c.fillStyle = band; c.fillRect(l - .12, -h * .87, w + .24, h * .03 + .1); c.fillRect(l - .35, -h * .73, w + .7, h * .02 + .1); });
  const cactus = (c, x, y, h, col, hi) => at(c, x, y, h / 10, 0, () => { c.lineCap = c.lineJoin = 'round'; const L = (d, w, k) => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); c.lineWidth = w; c.strokeStyle = k; c.stroke(p); }; L('M0 0V-9.1', 1.7, col); L('M0 -3.6H-1.900Q-2.700 -3.600 -2.700 -4.400V-6.800', 1.2, col); L('M0 -5H1.700Q2.500 -5 2.500 -5.800V-8.200', 1.2, col); L('M-.3 -1V-8.800', .22, hi); });
  const TREE = [[-6.5, -18.3, 7.5, 2.1], [7.5, -16.8, 6.8, 1.9], [2, -21, 8.5, 2.5]].map(([x, y, a, b]) => [`M${x - a} ${y}Q${x - a * .9} ${y - b * 2} ${x} ${y - b * 2}Q${x + a * .9} ${y - b * 2} ${x + a} ${y}Q${x} ${y + b * .7} ${x - a} ${y}Z`, `M${x - a} ${y}Q${x} ${y - b * .7} ${x + a} ${y}Q${x} ${y + b * .7} ${x - a} ${y}Z`]);
  const acacia = (c, x, y, h, flip, trunk, top, under, sw = 0) => { c.save(); c.translate(x, y); c.scale(flip * h / 24, h / 24); P(c, 'M-1.100 1Q-.4 -7 -.9 -11L-7.500 -18.500L-6.500 -19L.1 -12.500L3 -20H4L1.500 -11.500L8.500 -17L9 -16.200L1.300 -8.500Q.9 -5 1.500 1Z', trunk); TREE.forEach(([a, b], i) => { c.save(); c.translate(sw * (6 + i * 3), 0); P(c, a, top); P(c, b, under); c.restore(); }); c.restore(); };
  const LEAF = 'M0 0q1.400 -2.600 4 -2.800q-.8 2.600 -4 2.800z', TULIP = ['M-3 -5.500Q-3.800 1 0 1Q3.800 1 3 -5.500L1.500 -3.300L0 -6.200L-1.500 -3.300Z', 'M0 -6.200Q2 -3 0 1Q-2 -3 0 -6.200Z'];
  // h: stem length, z: size of the bloom
  const flower = (c, kind, x, y, h, col, eye, sw, z = 1) => { c.save(); c.translate(x, y); c.rotate(sw); c.fillStyle = '#1d5a30'; c.fillRect(-.38, -h, .76, h + 1); if (h > 7) { at(c, 0, -h * .3, 1, 0, () => P(c, LEAF, '#3c8a45')); at(c, 0, -h * .46, -1, 0, () => P(c, LEAF, '#3c8a45')); } c.translate(0, -h); c.scale(z, z); c.rotate(sw);
    if (kind === 'daisy') { for (let i = 0; i < 9; i++) { c.save(); c.rotate(i * TAU / 9); oval(c, 0, -2.6, 1.25, 2.5, col); c.restore(); } oval(c, 0, 0, 1.7, 1.7, eye); }
    else if (kind === 'tulip') { P(c, TULIP[0], col); P(c, TULIP[1], eye); }
    else if (kind === 'spike') { for (let i = 0; i < 7; i++) for (const s of [-1, 1]) oval(c, s * (1.35 - i * .15), 3.5 - i * 1.5, 1.25 - i * .09, .95, (i + (s > 0)) % 2 ? col : eye); oval(c, 0, -7, .7, .7, col); }
    else { oval(c, -1.9, -.6, 2.5, 2.5, col); oval(c, 1.9, -.6, 2.5, 2.5, col); oval(c, 0, -2, 2.4, 2.4, col); oval(c, 0, 1, 2.3, 2.3, col); oval(c, 0, 0, 1.25, 1.25, eye); } c.restore(); };

  // v: x0, x1 page edges; L, Rr place something left or right of the record; G where ground depth y falls; hk height; sw sway
  const LAND = {
    'Since I Left You'(c, v) {
      v.band(79.5, '#3aa6a0'); v.band(83.5, '#1c7f88');
      const glint = (x, y, w, i) => { c.globalAlpha = .45 + .45 * Math.sin(v.k * (1 + amp) + i * 2.1); c.beginPath(); c.roundRect(x - w / 2 + Math.sin(v.k * .5 + i) * 1.2, v.G(y), w * (1 + amp * .35), .6, .3); c.fillStyle = '#ffe9d2'; c.fill(); };
      [[80.6, 9, 3], [82.2, 13, 4], [84.7, 17, 4], [86.6, 21, 5]].forEach(([y, sp, n], r) => { for (let i = 0; i < n; i++) glint(52.5 + (i - (n - 1) / 2) * sp * 2 / n + rnd(i + r * 9) * 3, y, 2.5 + 3.5 * rnd(i * 3 + r), i + r * 3); });
      v.low(9, (x, i) => { glint(x, 81.4 + 5 * rnd(i), 2.5 + 3 * rnd(i + 7), i); }); c.globalAlpha = 1;
      const isle = (x, w, h) => { oval(c, x, v.G(89), w, h, '#f3b878'); oval(c, x - w * .12, v.G(89.3), w * .82, h * .8, '#ffdf9e'); };
      v.low(31, (x, i) => { isle(x, 7, 4.2 * v.v); palm(c, x - 1.5, v.G(85.6), 8.5, 1.5, '#1c7f88', '#2f9a8f', v.sw(x)); palm(c, x + 1.5, v.G(86), 6, -1, '#0f5f70', '#1c7f88', v.sw(x + 2)); });
      isle(v.L(7), 21, 8.5 * v.v); isle(v.R(99), 20, 9 * v.v);
      palm(c, v.L(14), v.G(83.6), 15 * v.hk, 4, '#1c7f88', '#2f9a8f', v.sw(1)); palm(c, v.L(6), v.G(82.5), 24 * v.hk, 3, '#0f5f70', '#1c7f88', v.sw(2.4));
      palm(c, v.R(91), v.G(83.6), 14 * v.hk, -3, '#1c7f88', '#2f9a8f', v.sw(4)); palm(c, v.R(100), v.G(82.5), 21 * v.hk, -3, '#0f5f70', '#1c7f88', v.sw(5.2));
      v.band(88, '#0f5f70');
    },
    'Frontier Psychiatrist'(c, v) {
      const far = ['#7a5fae', '#65509b', '#947bc4'], big = ['#c0607f', '#8d446f', '#e58f97'], g = v.G(85.5);
      for (const [x, w, h] of [[27, 8, 9], [35.5, 3.2, 6]]) mesa(c, v.L(x), g, w, h * v.hk, far); for (const [x, w, h] of [[78, 10, 9.5], [68.5, 3, 5.5]]) mesa(c, v.R(x), g, w, h * v.hk, far);
      v.low(23, (x, i) => { mesa(c, x, g, 5 + 5 * rnd(i), 4.5 + 2.5 * rnd(i + 3), i % 2 ? far : big); });
      mesa(c, v.L(5), g, 15, 25 * v.hk, big); mesa(c, v.L(17.5), g, 3.6, 15.5 * v.hk, big); mesa(c, v.R(100), g, 12, 27 * v.hk, big); mesa(c, v.R(89), g, 4, 14.5 * v.hk, big);
      c.fillStyle = '#4d3f86'; c.fillRect(v.x0, v.G(85.3), v.x1 - v.x0, 20); oval(c, v.L(18), v.G(88), 40, 3.4 * v.v, '#4d3f86'); oval(c, v.R(92), v.G(88.5), 42, 4 * v.v, '#3a3474');
      const gr = v.G(88.4); cactus(c, v.L(24), gr, 11 * v.hk, '#6fc3a4', '#c9efd6'); cactus(c, v.L(35), gr, 5, '#4e9d8d', '#8fd0b8'); cactus(c, v.R(82.5), gr, 9.5 * v.hk, '#6fc3a4', '#c9efd6'); cactus(c, v.R(72.5), gr, 5.5, '#4e9d8d', '#8fd0b8');
      v.low(14, (x, i) => { if (i % 3) cactus(c, x, gr, 4 + 2.5 * rnd(i + 1), '#6fc3a4', '#c9efd6'); else oval(c, x, gr, 1.6, .8, '#251f55'); });
      // a tumbleweed, which bounces when there are drums
      const span = v.x1 - v.x0 + 12, x = v.x0 - 6 + (v.k * 5) % span, r = 1.6; at(c, x, gr - r - Math.abs(Math.sin(v.k * 3.2)) * (.8 + 3 * amp), 1, x / r, () => { c.lineWidth = .28; c.strokeStyle = '#f0c49a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, 0, r, r * (.25 + .17 * i), i * .7, 0, TAU); c.stroke(); } });
      v.band(88.6, '#183a67');
    },
    "Because I'm Me"(c, v, all) {
      oval(c, v.L(14), v.G(90), 40, 10.5 * v.v, '#b9d860'); oval(c, v.R(92), v.G(90), 40, 11 * v.v, '#a3cc4e'); c.fillStyle = '#8fc04a'; c.fillRect(v.x0, v.G(83.4), v.x1 - v.x0, 20); oval(c, 52.5, v.G(91), 60, 7.5 * v.v, '#6fb04a');
      const red = '#ff5a3c', yel = '#ffc21a', pink = '#ff9ec4', cream = '#fffaf0', dk = '#4a1f2a', y = v.G(89), life = i => { const s = all[i % all.length]; return s ? grow[s.id] : 0; };
      // flowers grow while their record plays
      const put = (i, kind, x, h, a, b) => { const l = life(i); flower(c, kind, x, y, h * (.9 + .16 * l), a, b, v.sw(x + i) * .8, (.92 + .28 * l)); };
      [['spike', 11.5, 23, '#a184ee', '#c4b0fa'], ['tulip', 20, 12, pink, '#ffc4da'], ['daisy', 5, 29, cream, yel], ['poppy', 15.5, 16.5, red, dk], ['daisy', 27, 8.5, yel, '#b5531c'], ['poppy', 34, 6, pink, dk]].forEach(([n, x, h, a, b], i) => put(i, n, v.L(x), h * (h > 9 ? v.hk : 1), a, b));
      [['tulip', 85, 11.5, yel, '#ffe07a'], ['spike', 92.5, 21, '#4aa9d8', '#8fd0ee'], ['daisy', 100, 29, red, yel], ['daisy', 88.7, 16, cream, yel], ['poppy', 97, 14, pink, dk], ['poppy', 78.5, 8, red, dk], ['daisy', 71, 5.5, cream, yel]].forEach(([n, x, h, a, b], i) => put(i + 6, n, v.R(x), h * (h > 9 ? v.hk : 1), a, b));
      v.low(6.5, (x, i) => { const s = all[(i + 13) % (all.length || 1)], n = ['daisy', 'poppy', 'tulip'][i % 3]; put(i + 13, n, x, 3.2 + 2.6 * rnd(i), s ? s.pal[0] : red, n === 'tulip' ? '#fff6' : n === 'poppy' ? dk : '#fff3a6'); });
      for (let x = Math.floor(v.x0 / 2.35) * 2.35, i = 0; x < v.x1 + 2; x += 2.35, i++) { const h = (2 + 2.6 * rnd(i)) * v.v, d = Math.sin(v.k * 1.2 + i * .7) * .4 * (1 + amp) + rnd(i + 5) - .5; c.beginPath(); c.moveTo(x - .75, y + .6); c.lineTo(x + d, y - h); c.lineTo(x + .75, y + .6); c.fillStyle = i % 2 ? '#2f7d3b' : '#3c8a45'; c.fill(); }
      v.band(88.6, '#2f7d3b');
    },
    'The Divine Chord'(c, v) {
      const rows = [[79.4, '#ffffff', [[3, 13], [13, 9], [22, 6.5], [30, 4.6], [37, 3], [43, 2.2], [48, 2.6]], [[54, 2.2], [60, 2.7], [66, 3.2], [73, 5], [82, 7.5], [92, 10.5], [102, 13]]],
        [82.5, '#d3f0f8', [[0, 10], [10, 7], [19, 5.5], [28, 5], [36, 3.8], [43, 3], [50, 3.6]], [[57, 3], [64, 4], [72, 5], [81, 6.5], [91, 7.5], [102, 9]]],
        [85.5, '#86cbe3', [[3, 6.5], [12, 5], [21, 5.5], [30, 4.2], [38, 3.6], [46, 4.2]], [[54, 3.4], [62, 4.2], [71, 5], [80, 4.6], [90, 6], [100, 6.5]]],
        [88.5, '#1c7796', [[-1, 4.5], [6, 4.2], [13.5, 3.6], [21, 4.2], [28.5, 3.5], [36, 4], [43.5, 3.4], [51, 4]], [[58.5, 3.4], [66, 4.2], [73.5, 3.6], [81, 4.2], [89, 4.4], [97, 4.2], [105, 4.6]]]];
      rows.forEach(([y, col, l, r], n) => { const g = v.G(y), dx = Math.sin(v.k * (.22 - n * .03) + n * 1.7) * (2.6 - n * .3), z = n === 3 ? Math.min(1, v.v) : 1, puff = (x, r, i) => { const b = r * z * (1 + Math.sin(v.k * .7 + i + n) * (.02 + .05 * amp)); oval(c, x + dx, g + .4, b, b, col); };
        l.forEach(([x, r], i) => puff(v.L(x), r > 6 ? r * v.hk : r, i)); r.forEach(([x, r], i) => puff(v.R(x), r > 6 ? r * v.hk : r, i + 9)); v.low(5.5, (x, i) => puff(x + n * 1.7, 3.2 + 1.5 * rnd(i + n * 20), i), -4); v.band(y, col); });
    },
    'Oh the Sunn!'(c, v) {
      c.fillStyle = '#e0678a'; c.fillRect(v.x0, v.G(80), v.x1 - v.x0, 20); oval(c, v.L(10), v.G(80.5), 26, 1.8, '#e0678a'); oval(c, v.R(84), v.G(80.5), 30, 1.7, '#e0678a');
      const fc = ['#b04378', '#b04378', '#b04378']; acacia(c, v.L(30), v.G(82), 6, 1, ...fc); acacia(c, v.R(76), v.G(81.7), 7, -1, ...fc); acacia(c, v.R(68), v.G(81.7), 4, 1, ...fc);
      v.low(15, (x, i) => acacia(c, x, v.G(82), 4 + 3.2 * rnd(i), i % 2 ? 1 : -1, ...fc));
      c.fillStyle = '#a83f77'; c.fillRect(v.x0, v.G(83.6), v.x1 - v.x0, 20); oval(c, v.L(30), v.G(85), 50, 2.8 * v.v, '#a83f77'); oval(c, v.R(88), v.G(88.6), 52, 3.6 * v.v, '#8f3672');
      const nc = ['#3a0f33', '#7a2c68', '#4d1748']; acacia(c, v.L(10.5), v.G(87), 27 * v.hk, 1, ...nc, v.sw(1)); acacia(c, v.R(95.5), v.G(87), 23 * v.hk, -1, ...nc, v.sw(3));
      const tuft = (x, h, i) => { for (const d of [-1.3, 0, 1.4]) { const e = d + Math.sin(v.k * 1.4 + i) * .35 * (1 + 1.5 * amp), y = v.G(88.6); c.beginPath(); c.moveTo(x, y + .6); c.quadraticCurveTo(x + d * .3, y - h * .6, x + e, y - h); c.quadraticCurveTo(x + d * .55 + .3, y - h * .5, x + .7, y + .6); c.fillStyle = '#ffcf4a'; c.fill(); } };
      for (let x = Math.ceil(v.x0 / 8) * 8, i = 0; x < v.x1; x += 8, i++) tuft(x + 4 * rnd(i), 2 + 1.6 * rnd(i + 4), i); v.band(88.7, '#642863');
    },
  };
  function land(c, cx, R, sea, k, all) {
    const s = R / 32, x0 = 52.5 - cx / s, x1 = 52.5 + (W - cx) / s, wall = document.getElementById('wall').getBoundingClientRect().left, side = wall > cx + R ? 52.5 + (wall - cx) / s - 5 : x1;
    const v = { k, x0, x1, v: (H - sea) / s / 11, hk: clamp(Math.min(52.5 - x0, side - 52.5) / 52.5, .6, 1) };
    v.G = y => 79.5 + (y - 79.5) * v.v; const dl = Math.max(0, x0), dr = Math.min(0, side - 105); v.L = x => x + dl; v.R = x => x + dr; v.sw = n => Math.sin(k * 1.05 + n * 1.3) * .035 * (1 + 1.6 * amp);
    v.band = (y, col) => { c.fillStyle = col; c.fillRect(x0, v.G(y), x1 - x0, 40); };
    v.low = (step, f, pad = 4) => { let i = 0; for (let x = -pad - step / 2; x > x0 - step; x -= step) f(x, i++); for (let x = 105 + dr + pad + step / 2; x < x1 + step; x += step) f(x, i++); };
    c.save(); c.translate(cx - 52.5 * s, sea - 79.5 * s); c.scale(s, s); (LAND[T.name] ?? LAND['Since I Left You'])(c, v, all); c.restore();
  }
  function theme(name) { T = THEMES[name] ?? THEMES['Since I Left You']; T.name = name; const r = document.documentElement.style; r.setProperty('--sky', T.sky[1]); r.setProperty('--ink', T.ink); r.setProperty('--dock', T.dock); r.setProperty('--label', T.label); r.setProperty('--labInk', T.labInk); grow = {}; }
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
    for (const s of all) grow[s.id] = ease(grow[s.id] ?? 0, on.includes(s) ? 1 : 0);
    land(c, cx, R, sea, k, all);
  }
  return { theme, draw };
})();
