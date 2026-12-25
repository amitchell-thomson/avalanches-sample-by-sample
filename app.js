if (location.hostname === '127.0.0.1') location.hostname = 'localhost'; // YouTube won't embed on the bare address
const $ = id => document.getElementById(id);
const fmt = s => s == null || !isFinite(s) ? '' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const r1 = x => Math.round(x * 10) / 10, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const UNKNOWN = 5;          // how long a sample stays lit when nobody has noted where it ends
const PAL = [['#ff5a3c', '#ffd9c9', '#7a1230'], ['#ffc21a', '#e8451f', '#2a1a4a'], ['#ff9ec4', '#d6204e', '#fff3e6'], ['#6fd3e8', '#0a6a5a', '#ff6b4a'], ['#4fbf7b', '#ffe04a', '#0d3b2e'], ['#b79cff', '#4a1fa8', '#ff8a5c'], ['#ff8a3d', '#fff0c2', '#1c5a8a'], ['#f2f0d8', '#2a7f9e', '#e8451f'], ['#c9e265', '#1d5a3a', '#ff7fa8']];
const ART = [ // sleeves drawn here from simple shapes, not copied from the real covers
  () => [46, 36, 26, 16, 7].map((r, i) => `<circle cx="50" cy="50" r="${r}" fill="var(--${i % 2 ? 'a' : i % 4 ? 'c' : 'b'})"/>`).join(''),
  () => [0, 1, 2, 3].map(i => `<path d="M0 ${40 + i * 17}q12.500-16 25 0t25 0t25 0t25 0V100H0z" fill="var(--${i % 2 ? 'b' : 'c'})"/>`).join('') + '<circle cx="70" cy="20" r="11" fill="var(--b)"/>',
  () => `<circle cx="50" cy="58" r="30" fill="var(--b)"/><path d="M0 60h100v40H0z" fill="var(--c)"/><path d="M20 70h60M27 79h46M35 88h30" stroke="var(--b)" stroke-width="4"/>`,
  () => `<path d="M0 100L34 32 62 100z" fill="var(--b)"/><path d="M36 100L70 46 100 100z" fill="var(--c)"/><circle cx="76" cy="22" r="10" fill="var(--b)"/>`,
  () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<ellipse cx="50" cy="25" rx="10" ry="21" fill="var(--${i % 2 ? 'b' : 'c'})" transform="rotate(${i * 45} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="11" fill="var(--a)"/>',
  () => [[30, 34], [66, 22], [54, 58], [24, 74], [80, 76]].map(([x, y], i) => `<path d="M${x - 17} ${y + 2}q9-15 17 0q8-15 17 0" fill="none" stroke="var(--${i % 2 ? 'b' : 'c'})" stroke-width="6" stroke-linecap="round"/>`).join(''),
  () => `<circle cx="50" cy="50" r="34" fill="var(--b)"/><circle cx="64" cy="42" r="30" fill="var(--a)"/>` + [[74, 30], [82, 60], [66, 70], [22, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="var(--c)"/>`).join(''),
  () => [0, 1, 2, 3, 4].map(i => `<path d="M50 88L${8 + i * 17} ${30 - 14 * Math.sin(i / 4 * 3.14)}L${24 + i * 17} ${30 - 14 * Math.sin((i + 1) / 5 * 3.14)}z" fill="var(--${i % 2 ? 'c' : 'b'})"/>`).join(''),
  () => `<path d="M50 96C8 70 14 26 50 6c36 20 42 64 0 90z" fill="var(--b)"/><path d="M50 96V22M50 78L28 58M50 78l22-20M50 56L32 40M50 56l18-16" stroke="var(--c)" stroke-width="4" fill="none"/>`,
  () => [[52, 26, 1], [40, 52, -1], [56, 78, 1]].map(([x, y, d], i) => `<g transform="translate(${x} ${y}) scale(${d} 1)" fill="var(--${i % 2 ? 'c' : 'b'})"><ellipse rx="22" ry="9"/><path d="M-18 0l-16-10v20z"/></g>`).join(''),
  () => [0, 1, 2, 3, 4].map(i => `<rect y="${i * 20 + 4}" width="${100 - i * 16}" height="12" fill="var(--${i % 2 ? 'c' : 'b'})"/>`).join(''),
  () => `<path d="M0 0h50a50 50 0 0 1-50 50zM100 100H50a50 50 0 0 1 50-50z" fill="var(--b)"/><path d="M50 50h50V0a50 50 0 0 0-50 50zM50 50H0v50a50 50 0 0 0 50-50z" fill="var(--c)"/>`,
  () => Array.from({ length: 12 }, (_, i) => `<path d="M50 50L44 -30H56z" fill="var(--${i % 2 ? 'b' : 'c'})" transform="rotate(${i * 30} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="15" fill="var(--b)"/>',
];
const NEEDLE = -38;

let songs = [], edits = {}, canEdit = false, editing = false, song, list = [], sel = null, cur = 0, history = [];

// ---------- what we know, with your corrections on top ----------
const E = () => edits[song.id] ??= { offset: 0, samples: {} };
const ed = s => E().samples[s.id] ?? {};
const runsOf = s => ed(s).runs ?? s.runs.map(([a, b]) => [Math.max(0, r1(a + (E().offset || 0))), b == null ? null : b >= song.dur ? song.dur : r1(b + (E().offset || 0))]);
const endOf = r => r[1] ?? Math.min(song.dur, r[0] + UNKNOWN);
const origYT = s => edits.originals?.[s.id] ?? s.yt;
const origAt = s => ed(s).orig ?? s.src[0] ?? 0;
const isOn = (s, t) => runsOf(s).some(r => t >= r[0] && t < endOf(r));
const query = s => [s.artist, s.title, s.type === 'film' || s.type === 'tv' ? 'clip' : ''].filter(Boolean).join(' ');

// ---------- two players that never fight: one snippet at a time ----------
class Deck {
  constructor(el, onError) { this.el = el; this.onError = onError; this.id = null; this.t = 0; this.at = 0; this.playing = false; this.stop = null; }
  boot() { this.p = new YT.Player(this.el, { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, controls: 1, disablekb: 1 }, events: {
    onReady: () => { this.ready = true; if (this.want) this.cue(...this.want); },
    onStateChange: e => { this.playing = e.data === 1; if (this.playing) { if (this.need?.jump) this.p.seekTo(this.need.from, true); this.need = null; this.sync(true); const f = this.onPlay; this.onPlay = null; f?.(); } else if (!this.need) this.sync(true); },
    onError: e => { this.playing = false; this.bad = this.id; this.code = e.data; this.onError(); } } }); }
  cue(id, at = 0) { this.want = [id, at]; this.stop = null; if (!this.ready) return; if (id === this.id) return; this.id = id; this.bad = null; this.need = null; this.cued = performance.now(); this.t = at; this.playing = false; if (id) this.p.cueVideoById(id, at); else this.p.stopVideo(); }
  sync(hard) { if (!this.ready || !this.id || this.need || this.video() !== this.id) return; const t = this.p.getCurrentTime?.() ?? 0; if (hard || Math.abs(t - this.now()) > .12) { this.t = t; this.at = performance.now(); } }
  video() { return this.p.getVideoData?.()?.video_id; }
  // Two players loading at once can make YouTube drop one of the requests without an error, so check and ask again
  nudge() {
    if (!this.ready || !this.id || this.bad) return; const now = performance.now(), n = this.need;
    // On a public site YouTube often plays an advert first, and reports it as "not started" (-1) or "loading" (3).
    // Asking again then would restart the advert, so only ask again if the request really went missing.
    if (n) { const lost = this.video() !== this.id || this.p.getPlayerState() === 5; if (lost && now - n.at > 1300 && n.tries < 3) { n.tries++; n.at = now; this.p.loadVideoById({ videoId: this.id, startSeconds: n.from }); } }
    else if (this.video() !== this.id && now - this.cued > 1500) { this.cued = now; this.p.cueVideoById(this.id, this.t); }
  }
  now() { return this.playing ? this.t + (performance.now() - this.at) / 1000 * (this.p.getPlaybackRate?.() || 1) : this.t; }
  dur() { return this.p?.getDuration?.() || 0; }
  play(at, until, then) {
    if (!this.ready || !this.id || this.bad) return false;
    if (this.need && this.video() === this.id && [-1, 3].includes(this.p.getPlayerState())) { // an advert is on: keep it going and jump once the video starts
      if (at != null) { this.need.from = at; this.need.jump = true; this.t = at; }
      this.stop = until == null ? null : { from: this.need.from, until, then, armed: false }; this.p.playVideo(); return true;
    }
    // jumping inside a video that is only queued silently fails, so load it at the right point instead
    const started = this.video() === this.id && !this.need && [1, 2, 3].includes(this.p.getPlayerState?.()), from = at ?? this.now();
    if (!this.playing || !started) this.need = { from, at: performance.now(), since: performance.now(), tries: 0 };
    if (!started) this.p.loadVideoById({ videoId: this.id, startSeconds: from }); else if (at != null) this.p.seekTo(at, true);
    if (at != null) { this.t = at; this.at = performance.now(); }
    this.stop = until == null ? null : { from: at ?? this.now(), until, then, armed: false };
    if (started) this.p.playVideo(); return true;
  }
  pause() { this.stop = null; this.need = null; this.onPlay = null; if (this.ready && this.id) this.p.pauseVideo(); }
  seek(t) { this.stop = null; if (!this.ready || !this.id) return; if ([1, 2, 3].includes(this.p.getPlayerState())) this.p.seekTo(t, true); else this.p.cueVideoById(this.id, t); this.t = t; this.at = performance.now(); }
  tick() { // stop a snippet at its end; armed only once the player has really arrived at the start
    this.nudge(); this.sync(); const s = this.stop; if (!s || !this.playing) return; const t = this.p.getCurrentTime();
    if (!s.armed) s.armed = t >= s.from - 1 && t < s.until; else if (t >= s.until) { this.pause(); s.then?.(); }
  }
}
const main = new Deck('songYT', () => { $('sWho').textContent = "YouTube won't play this song here"; });
const orig = new Deck('origYT', () => showOrig());

function run() { return sel ? runsOf(sel)[cur] : null; }
function snippet() { const r = run(); return clamp(r?.[1] != null ? r[1] - r[0] : 8, 2, 12); }
const origLen = s => ed(s).origLen ?? snippet(); // your own length for the original's clip, or the same as the song's
function playSong(lead = 0) { const r = run(); if (!r) return; orig.pause(); main.play(Math.max(0, r[0] - lead), null); mark('inSong'); }
function playOrig(then) { main.pause(); const a = origAt(sel); orig.cue(origYT(sel) ?? null, a); if (orig.play(a, a + origLen(sel), then)) mark('inOrig'); }
function backAndForth() { const r = run(); if (!r) return playOrig(); orig.pause(); main.play(r[0], r[0] + snippet(), () => playOrig(() => mark())); mark('ab'); }
function both() { const r = run(); if (!r) return; const a = origAt(sel), n = snippet(); orig.cue(origYT(sel) ?? null, a); main.play(r[0], r[0] + n, () => mark()); orig.play(a, a + origLen(sel)); mark('both'); }
let live = null; function mark(id) { live = id ?? null; for (const b of ['inSong', 'inOrig', 'ab', 'both']) $(b).classList.toggle('live', b === live); }

// ---------- drawing ----------
let els = new Map(), nowKey = null;
function openSong(id) {
  const was = main.playing; song = songs.find(s => s.id === id) ?? songs[0]; sel = null; cur = 0; nowKey = null; mark(); scene.theme(song.title);
  main.pause(); orig.pause(); main.cue(song.yt); 
  for (const b of $('songs').children) b.setAttribute('aria-current', b.dataset.id === song.id);
  $('title').textContent = song.title; $('songStrip').setAttribute('aria-valuemax', song.dur); draw();
  select(list.find(s => runsOf(s).length) ?? list[0], false); if (editing) tool.open(); else if (was) main.play();
}
function draw() {
  const first = s => runsOf(s)[0]?.[0] ?? 1e6;
  list = song.samples.filter(s => editing || !ed(s).hidden && (!s.maybe || ed(s).checked)).sort((a, b) => first(a) - first(b));
  song.samples.forEach((s, i) => { s.pal = PAL[i % PAL.length]; s.art = (i * 5) % ART.length; });
  const timed = list.filter(s => runsOf(s).length).length, done = song.samples.filter(s => ed(s).checked).length;
  $('count').textContent = (song.album === song.title ? 'The title track' : `From ${song.album}`) + `. ${list.length} known samples.` + (canEdit ? ` ${done} checked by ear.` : '');
  els = new Map();
  $('wall').replaceChildren(...list.map(s => {
    const b = document.createElement('button'); b.className = 'sl' + (runsOf(s).length ? '' : ' untimed'); b.title = [s.title, s.artist, s.year].filter(Boolean).join(', '); b.setAttribute('aria-label', b.title);
    b.innerHTML = `<span class="art" style="--A:${s.pal[0]};--B:${s.pal[1]};--C:${s.pal[2]}"><span class="disc"></span><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="var(--a)"/>${ART[s.art]()}</svg></span><span class="cap"></span>`;
    b.querySelector('.cap').textContent = s.title; b.onclick = () => { select(s, true); hold(s); }; els.set(s.id, { b, arcs: [] }); return b;
  }));
  fit(); drawDisc(); paintSel(); if (editing) tool.list();
}
const tall = matchMedia('(max-width:900px) and (orientation:portrait)'), low = matchMedia('(orientation:landscape) and (max-height:520px)');
const small = () => tall.matches || low.matches;
function fit() { // the biggest sleeves that leave the record its share, and a sky that ends where the scene should
  const w = $('wall'), m = w.closest('main'), W = w.clientWidth, g = small() ? 8 : 14, H = tall.matches ? m.clientHeight * .37 : w.clientHeight, n = list.length || 1; let best = [0, 4];
  for (let c = 3; c <= 13; c++) { const s = Math.min(W / (c * 1.28 - .06), H / Math.ceil(n / c) - g, small() ? 110 : 150); if (s > best[0]) best = [s, Math.min(c, n)]; }
  w.style.setProperty('--s', Math.max(24, best[0]) + 'px'); w.style.rowGap = g + 'px'; w.style.gridTemplateColumns = `repeat(${best[1]},var(--s))`;
  document.documentElement.style.setProperty('--skyH', (tall.matches ? $('deckBox').getBoundingClientRect().bottom : document.querySelector('footer').getBoundingClientRect().top) + 'px');
}
function drawDisc() {
  const rings = list.filter(s => runsOf(s).length).sort((a, b) => (a.year ?? 3000) - (b.year ?? 3000)), step = Math.min(38, 300 / Math.max(1, rings.length)), wide = step * .72;
  const ang = t => t / song.dur * Math.PI * 2, pt = (r, a) => `${r * Math.cos(a)} ${r * Math.sin(a)}`;
  const arc = (r, a, b) => { b = Math.min(b, a + song.dur * .9995); return `M${pt(r, ang(a))}A${r} ${r} 0 ${b - a > song.dur / 2 ? 1 : 0} 1 ${pt(r, ang(b))}`; };
  let g = ''; for (let r = 165; r < 484; r += 5) g += `<circle r="${r}" fill="none" stroke="#fff" stroke-opacity="${.03 + .04 * Math.abs(Math.sin(r * 1.7))}"/>`;
  const N = NEEDLE * Math.PI / 180;
  $('deck').innerHTML = `<circle r="490" fill="${T.vinyl}"/>
  <g id="spin">${g}<g id="arcs"></g><circle r="150" fill="${T.label}"/><circle r="141" fill="none" stroke="${T.labInk}" stroke-opacity=".6" stroke-width="2"/>
  <text id="lab" text-anchor="middle" y="-56" font-family="Caprasimo" font-size="${song.title.length > 19 ? 21 : 25}" fill="${T.labInk}"></text><text text-anchor="middle" y="-30" font-family="Instrument Sans" font-weight="600" font-size="16" fill="${T.labInk}">The Avalanches</text>
  <text text-anchor="middle" y="64" font-family="Instrument Sans" font-size="16" fill="${T.labInk}">${fmt(song.dur)}</text></g><path d="M0 0L-468 -146A490 490 0 0 1 -390 -297ZM0 0L468 146A490 490 0 0 1 390 297Z" fill="#fff" opacity=".07" pointer-events="none"/><circle r="11" fill="${T.sky[1]}"/>
  <g pointer-events="none"><path d="M${pt(156, N)}L${pt(500, N)}" stroke="${T.arm}" stroke-width="3"/><path d="M${pt(500, N)}L470 -400L528 -300L528 160" fill="none" stroke="${T.arm}" stroke-width="15" stroke-linejoin="round"/><path d="M${pt(470, N)}L${pt(530, N)}" stroke="${T.label}" stroke-width="30"/><circle cx="528" cy="160" r="42" fill="${T.vinyl}"/><circle cx="528" cy="160" r="22" fill="${T.arm}"/></g>`;
  $('lab').textContent = song.title;
  for (const e of els.values()) e.arcs = [];
  rings.forEach((s, i) => { const r = 166 + step * (i + .5); runsOf(s).forEach((u, j) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', 'arc'); p.setAttribute('d', arc(r, u[0], Math.max(endOf(u), u[0] + .6))); p.setAttribute('stroke', s.pal[0]);
    if (u[1] == null) p.setAttribute('stroke-dasharray', '5 3'); // end not known
    const tip = document.createElementNS('http://www.w3.org/2000/svg', 'title'); tip.textContent = `${s.title}, from ${fmt(u[0])}`; p.append(tip);
    p.onclick = () => { select(s, true, j); hold(s); }; $('arcs').append(p); els.get(s.id).arcs.push({ p, u, wide }); }); });
}
let cueT;
// The bar at the bottom follows the song. When records overlap it takes the shorter one, as the longer one gets its turn later.
// A record someone clicked stays put for up to 10 seconds first.
let held = null;
const hold = s => { held = { s, at: performance.now() }; };
function follow(t) {
  if (!main.playing || main.need) return;
  if (held) { const age = performance.now() - held.at; if (age < 1500 || age < 10000 && isOn(held.s, t)) return; held = null; }
  let best = null;
  for (const s of list) runsOf(s).forEach((u, j) => { const len = endOf(u) - u[0]; if (t >= u[0] && t < endOf(u) && (!best || len < best.len)) best = { s, j, len }; });
  if (!best || best.s === sel && best.j === cur) return;
  const same = best.s === sel; cur = best.j; if (same) return;
  const s = sel = best.s; mark(); paintSel(); clearTimeout(cueT); cueT = setTimeout(() => { if (sel === s && !orig.playing && !orig.need) { orig.cue(origYT(s) ?? null, origAt(s)); showOrig(); } }, 500);
}
function select(s, go, j = 0, lead = 0) {
  if (!s) return; sel = s; cur = clamp(j, 0, Math.max(0, runsOf(s).length - 1)); mark();
  orig.pause(); paintSel(); clearTimeout(cueT);
  const cueOrig = () => { clearTimeout(cueT); if (sel === s) { orig.cue(origYT(s) ?? null, origAt(s)); showOrig(); } };
  if (go && run()) { playSong(lead); if (main.need) { main.onPlay = cueOrig; cueT = setTimeout(cueOrig, 2500); } else cueOrig(); } else cueOrig();
  showOrig();
}
function paintSel() {
  if (!sel) return; for (const [id, e] of els) e.b.classList.toggle('sel', id === sel.id);
  $('sName').textContent = sel.title; $('sWho').textContent = [sel.artist, sel.year, ed(sel).note || sel.element].filter(Boolean).join(', ');
  const none = !run(); for (const b of ['inSong', 'ab', 'both']) $(b).disabled = none; if (none) $('inSong').title = 'Nobody has noted when this one plays';  else $('inSong').title = '';
  if (editing) tool.paint();
}
function showOrig() {
  const id = sel && origYT(sel), bad = id && orig.bad === id; $('noOrig').hidden = !!id && !bad;
  $('inOrig').disabled = !id || bad; for (const b of ['ab', 'both']) $(b).disabled = !id || bad || !run();
  $('noMsg').textContent = bad ? "YouTube won't play this one here" : 'No video of the original yet';
  if (sel) { const w = bad ? id : sel.watch; $('find').href = w ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(w) : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query(sel)); $('find').textContent = w ? 'Watch it on YouTube' : 'Find it on YouTube'; }
}
function strip(cv, dur, t, spans, dot) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = '#ffffff22'; c.fillRect(0, 0, W, H); if (!dur) return;
  for (const [a, b, col, al] of spans) { c.globalAlpha = al; c.fillStyle = col; c.fillRect(a / dur * W, 0, Math.max(3, (b - a) / dur * W), H); } c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(clamp(t / dur * W, 1, W - 1) - 1, 0, 2, H);
}
function frame() {
  if (song) {
    const t = main.now(); $('spin')?.setAttribute('transform', `rotate(${NEEDLE - t / song.dur * 360})`);
    for (const s of list) { const e = els.get(s.id); if (!e) continue; e.b.classList.toggle('on', isOn(s, t)); for (const { p, u, wide } of e.arcs) { const on = t >= u[0] && t < endOf(u); p.style.strokeWidth = on ? wide * 1.35 : wide * .8; p.style.strokeOpacity = on || s === sel ? 1 : t >= endOf(u) ? .35 : .7; } }
    const stuck = [main, orig].find(d => d.need && performance.now() - d.need.since > 3000); $('tap').hidden = !stuck; $('songPl').classList.toggle('big', stuck === main); $('origPl').classList.toggle('big', stuck === orig); if (stuck) $('tap').textContent = small() ? 'YouTube may show an advert first. Press Skip when you can, or tap the video if nothing is moving.' : `YouTube may show an advert first. Press Skip on the ${stuck === main ? 'left' : 'right'} video when you can, or tap it if nothing is moving.`;
    if (editing) tool.frame();
    const on = list.filter(s => isOn(s, t)), key = on.map(s => s.id).join(); scene.draw(on, list, clamp(t / song.dur, 0, 1));
    if (key !== nowKey) { nowKey = key; $('now').replaceChildren(...on.map(s => { const b = document.createElement('button'), i = document.createElement('i'); i.style.background = s.pal[0]; b.append(i, s.title); b.title = [s.title, s.artist, s.year].filter(Boolean).join(', '); b.onclick = () => { select(s, false); hold(s); }; return b; })); }
    if (!editing) follow(t);
    strip($('songStrip'), song.dur, t, sel ? runsOf(sel).map((r, i) => [r[0], endOf(r), sel.pal[0], i === cur ? 1 : .55]) : []);
    const od = orig.dur(), a = sel ? origAt(sel) : 0; strip($('origStrip'), od, orig.now(), sel && od ? [[a, Math.min(od, a + origLen(sel)), sel.pal[0], 1]] : []);
    $('songT').textContent = fmt(t) + ' / ' + fmt(song.dur); $('origT').textContent = od && origYT(sel) ? fmt(orig.now()) + ' / ' + fmt(od) : '';
    $('songStrip').setAttribute('aria-valuenow', Math.round(t)); $('songStrip').setAttribute('aria-valuetext', fmt(t)); $('origStrip').setAttribute('aria-valuenow', Math.round(orig.now()));
    document.body.classList.toggle('spinning', main.playing); $('play').textContent = main.playing ? 'Pause song' : 'Play song';
    for (const [btn, d, what] of [['sBtn', main, 'the song'], ['oBtn', orig, 'the original']]) { const b = $(btn), busy = !!d.need, l = (d.playing || busy ? 'Pause ' : 'Play ') + what; b.classList.toggle('playing', d.playing || busy); b.parentNode.classList.toggle('live', d.playing || busy); if (b.title !== l) { b.title = l; b.setAttribute('aria-label', l); } }
    $('oBtn').disabled = $('inOrig').disabled; if (sel) $('oRow').style.setProperty('--c', sel.pal[0]);
    for (const [to, v] of [['mName', song.title], ['mWho', 'The Avalanches'], ['oName', $('sName').textContent], ['oWho', $('sWho').textContent]]) if ($(to).textContent !== v) $(to).textContent = v;
  }
  requestAnimationFrame(frame);
}
setInterval(() => { main.tick(); orig.tick(); }, 60);

// ---------- saving: only what changed is sent, so nothing else can be overwritten ----------
let saveT, saved = '{}', saving = false;
function change(fn, note) { history.push(JSON.stringify(edits)); if (history.length > 200) history.shift(); fn(); after(note); }
function undo() { if (!history.length) return tool.say('Nothing to undo'); edits = JSON.parse(history.pop()); after('Undone'); orig.cue(origYT(sel) ?? null, origAt(sel)); }
function after(note) { const id = sel?.id; draw(); sel = list.find(s => s.id === id) ?? list[0]; cur = clamp(cur, 0, Math.max(0, runsOf(sel).length - 1)); paintSel(); showOrig(); if (note) tool.say(note); clearTimeout(saveT); saveT = setTimeout(save, 250); }
const flat = d => { const o = {}; for (const [k, v] of Object.entries(d)) if (k === 'originals') for (const [a, b] of Object.entries(v)) o[JSON.stringify([k, a])] = b; else { if (v.offset) o[JSON.stringify([k, 'offset'])] = v.offset; for (const [a, b] of Object.entries(v.samples ?? {})) o[JSON.stringify([k, 'samples', a])] = b; } return o; };
function patches() { const a = flat(JSON.parse(saved)), b = flat(edits); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => ({ path: JSON.parse(k), value: b[k] ?? null })); }
async function save() {
  if (saving) { saveT = setTimeout(save, 200); return; } const p = patches(), now = JSON.stringify(edits); if (!p.length) return tool.saved('Saved'); saving = true; tool.saved('Saving');
  try { const q = await fetch('edits.json', { method: 'POST', body: JSON.stringify(p) }); if (!q.ok) throw 0; saved = now; tool.saved('Saved'); } catch { tool.saved('Not saved yet, trying again'); clearTimeout(saveT); saveT = setTimeout(save, 2000); } finally { saving = false; }
}
addEventListener('beforeunload', e => { if (canEdit && patches().length) e.preventDefault(); });
function setEditing(v) { editing = v; $('editBtn').setAttribute('aria-pressed', v); $('editBtn').textContent = v ? 'Back to the record' : 'Timing tool'; document.body.classList.toggle('tooling', v); $('tool').hidden = !v; draw(); if (v) tool.open(); }
$('editBtn').onclick = () => setEditing(!editing);
$('play').onclick = () => { mark(); if (main.playing || main.need) main.pause(); else { orig.pause(); main.play(); } };
$('sBtn').onclick = () => $('play').click(); $('oBtn').onclick = () => $('inOrig').click();
$('inSong').onclick = () => playSong(editing ? 1.5 : 0); $('inOrig').onclick = () => { if (!editing && (orig.playing || orig.need)) { orig.pause(); mark(); } else playOrig(() => mark()); }; $('ab').onclick = backAndForth; $('both').onclick = both;
function seeker(cv, deck, dur) { const go = e => { const r = cv.getBoundingClientRect(); deck.seek(clamp((e.clientX - r.left) / r.width, 0, 1) * dur()); }; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); go(e); cv.onpointermove = go; }; cv.onpointerup = cv.onpointercancel = () => cv.onpointermove = null; cv.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); deck.seek(clamp(deck.now() + d * (e.shiftKey ? 5 : 1), 0, dur())); } }; }
seeker($('songStrip'), main, () => song.dur); seeker($('origStrip'), orig, () => orig.dur());
const typing = e => /SELECT/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox');
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return; const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!e.repeat) $('play').click(); } else if (k === 'x' && !e.repeat) $(live === 'inSong' || main.playing ? 'inOrig' : editing ? 'inSong' : 'play').click();
});
addEventListener('keyup', e => { if (e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); });
$('look').onclick = () => { const p = document.body.classList.toggle('plain'); $('look').setAttribute('aria-pressed', !p); try { localStorage.setItem('plain', p ? 1 : ''); } catch {} };
try { if (localStorage.getItem('plain')) $('look').click(); } catch {}
{ const o = new ResizeObserver(fit); for (const e of [$('wallBox'), $('deckBox'), document.body]) o.observe(e); }

(async () => {
  const get = (u, d) => fetch(u).then(r => r.ok ? r.json() : d).catch(() => d);
  [songs, edits, canEdit] = await Promise.all([get('songs.json?v=c1800474', []), get('edits.json?v=c1800474', {}), false]);
  if (!songs.length) { $('title').textContent = "The songs didn't load"; return; }
  $('editBtn').hidden = !canEdit; saved = JSON.stringify(edits);
  $('songs').replaceChildren(...songs.map(s => { const b = document.createElement('button'), d = document.createElement('i'), n = document.createElement('span'), c = THEMES[s.title] ?? T;
    n.textContent = s.title; b.append(d, n); b.title = s.title; b.setAttribute('aria-label', s.title); b.dataset.id = s.id; b.onclick = () => openSong(s.id);
    for (const [k, v] of [['--v', c.vinyl], ['--l', c.label], ['--k', c.sky[1]], ['--d', c.labInk]]) b.style.setProperty(k, v); return b; }));
  openSong(songs[0].id); requestAnimationFrame(frame);
  window.onYouTubeIframeAPIReady = () => { main.boot(); orig.boot(); };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { $('sWho').textContent = 'No connection to YouTube, so nothing can play'; }; document.head.append(s);
})();
