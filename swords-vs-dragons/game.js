/* Game flow: menus, turns, computer opponent and the accessible button board. */
(function () {
'use strict';
const { Classic, Vanish, Quantum } = Rules, RULES = { classic: Classic, vanish: Vanish, quantum: Quantum };
const $ = id => document.getElementById(id), body = document.body;
const NAMES = ['Swords', 'Dragons'], COL = ['#ff4a5a', '#19d1c0'], WHERE = ['top left', 'top middle', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];
const audio = createAudio();
let st = null;
if (window.createStage) st = createStage($('stage'), {
  sound: (n, k) => audio.play(n, k),
  impact() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; body.classList.add('impact'); setTimeout(() => body.classList.remove('impact'), 110); },
  lines: on => body.classList.toggle('speedlines', on),
});
if (!st) {                                   // no WebGL: the same game on a plain button board
  body.classList.add('flat');
  st = new Proxy({ tileAt: () => -1, wait: s => new Promise(r => setTimeout(r, s * 300)) }, { get: (o, k) => o[k] || (() => Promise.resolve()) });
}

const load = () => { try { return JSON.parse(localStorage.getItem('svd-options')) || {}; } catch { return {}; } };
const opt = Object.assign({ mode: 'classic', foe: 'ai', level: 1, side: 0 }, load());
let R, S, epoch = 0, phase = 'menu', starter = 0, score = [0, 0], over = null, first = -1, choice = -1;
const isAI = p => opt.foe === 'ai' && p !== opt.side;

/* ---------- menu ---------- */
const BLURB = {
  classic: 'Three in a row wins. You know this one.',
  vanish: 'You only get three marks. Place a fourth and your oldest one flies away.',
  quantum: 'Every move is in two places at once. Close a loop of links and it all becomes real.',
};
function syncMenu() {
  for (const g of document.querySelectorAll('[data-opt]')) { const k = g.dataset.opt;
    for (const b of g.querySelectorAll('button')) b.setAttribute('aria-pressed', String(opt[k]) === b.value); }
  $('blurb').textContent = BLURB[opt.mode]; $('ai-only').hidden = opt.foe !== 'ai';
  try { localStorage.setItem('svd-options', JSON.stringify(opt)); } catch {}
}
document.querySelectorAll('[data-opt] button').forEach(b => b.onclick = () => {
  const k = b.closest('[data-opt]').dataset.opt; opt[k] = isNaN(b.value) ? b.value : +b.value;
  audio.start(); audio.play('tick'); syncMenu(); if (k === 'mode') { st.setTheme(opt.mode); audio.mood(opt.mode); }
});
$('start').onclick = () => { audio.start(); audio.play('fuse'); score = [0, 0]; starter = 0; body.dataset.screen = 'game'; st.dismissGiant(); st.view('play', 1.5); play(); $('cells').children[4].focus({ preventScroll: true }); };
$('menu').onclick = toMenu; $('menu2').onclick = toMenu;
$('again').onclick = () => { audio.play('pick'); play(); };
$('restart').onclick = () => { audio.play('pick'); play(true); };
$('sound').onclick = () => { showSound(audio.toggle()); };
function showSound(m) { $('sound').setAttribute('aria-pressed', !m); $('sound').textContent = m ? 'Sound off' : 'Sound on'; }
async function toMenu() {
  const me = ++epoch; phase = 'menu'; audio.heat(0); body.dataset.screen = 'menu'; body.classList.remove('done', 'speedlines'); st.setHover(-1); st.view('title', .9);
  await st.reset(opt.mode); await st.wait(1.2); if (me === epoch) st.title(); $('start').focus();
}

/* ---------- one round ---------- */
function say(text, p = null) { const e = $('status'); e.textContent = text; e.dataset.side = p === null ? '' : p; }
function paint() {
  $('s0').textContent = score[0]; $('s1').textContent = score[1];
  $('hud').dataset.turn = phase === 'over' ? '' : S ? S.turn : '';
  [...$('cells').children].forEach((b, i) => {
    const c = S.cells[i], p = c === null ? null : opt.mode === 'quantum' ? c.p : c;
    const ghosts = opt.mode === 'quantum' && p === null ? S.pairs.filter(q => q.a === i || q.b === i).map(q => 'XO'[q.p] + q.n).join(' ') : '';
    b.textContent = p === null ? ghosts : 'XO'[p]; b.dataset.p = p ?? '';
    b.setAttribute('aria-label', `${WHERE[i]}: ${p !== null ? NAMES[p] : ghosts ? 'ghosts ' + ghosts : 'empty'}`);
  });
}
async function play(swap) {
  const me = ++epoch, live = () => me === epoch; R = RULES[opt.mode]; S = R.create(starter); if (!swap) starter = 1 - starter; else S = R.create(1 - starter);
  over = null; first = choice = -1; phase = 'busy'; body.classList.remove('done', 'speedlines'); audio.mood(opt.mode); audio.heat(0); st.view('play', 1.6);
  say('The islands gather…'); paint(); await st.reset(opt.mode); if (live()) turn(me);
}
async function turn(me) {
  if (me !== epoch) return; const p = S.turn; first = choice = -1; st.clearFrames(); st.heat([]); paint(); audio.heat(Math.min(1, S.n / 7));
  if (opt.mode === 'vanish') { const f = Vanish.fading(S); st.setFading(f ?? -1); }
  if (isAI(p)) { phase = 'busy'; say(S.pending ? `${NAMES[p]} choose what becomes real…` : `${NAMES[p]} are thinking…`, p); const m = await think(me); if (me === epoch) move(m, me); return; }
  phase = 'input'; const you = opt.foe === 'ai' ? 'Your move' : `${NAMES[p]} to move`;
  if (S.pending) { phase = 'collapse'; const loop = loopOf(S); st.heat(loop); for (const i of [S.pending.a, S.pending.b]) st.setFrame(i, '#ffd75e', 1, true);
    say(`The links closed a loop! ${opt.foe === 'ai' ? 'You pick' : NAMES[p] + ' pick'} which gold tile ${'XO'[S.pending.p]}${S.pending.n} lands on.`, p); }
  else if (opt.mode === 'quantum') say(R.legal(S)[0].a === R.legal(S)[0].b ? `${you}: only one tile is left.` : `${you}: pick two tiles for ${'XO'[p]}${S.n + 1}.`, p);
  else if (opt.mode === 'vanish' && Vanish.fading(S) !== null) say(`${you}. The fading ${p ? 'dragon' : 'swords'} will leave.`, p);
  else say(`${you}.`, p);
}
function loopOf(s) {                          // move numbers of every pair in the tangle
  return Quantum.resolve(s, s.pending.a).placed.map(o => o.n);
}
async function think(me) {
  const lvl = opt.level, pause = st.wait(S.n ? .55 : .8); let m;
  if (opt.mode === 'quantum') {
    const search = Quantum.searcher(S), total = Quantum.budget[lvl];
    for (let i = 0; i < total && me === epoch; i += 250) { search.step(Math.min(250, total - i)); await new Promise(r => setTimeout(r, 0)); }
    m = search.best();
  } else m = R.ai(S, lvl);
  await pause; return m;
}
async function move(m, me) {
  const p = S.turn, pending = S.pending; phase = 'busy'; st.setHover(-1); st.clearFrames(); st.showOutcome(null); [0,1,2,3,4,5,6,7,8].forEach(i => st.hold(i, false));
  S = R.apply(S, m); first = choice = -1; paint(); $('hud').dataset.turn = p;
  if (opt.mode === 'quantum') {
    if (pending) { say('The tangle snaps into place!', p); await st.collapse(S.placed); }
    else if (m.a === m.b) await st.place(m.a, p, S.n);
    else await st.ghostPair(m.a, m.b, p, S.n);
  } else {
    st.setFading(-1); const gone = S.removed != null ? st.lift(S.removed) : 0;
    await st.place(m, p); await gone;
  }
  if (me !== epoch) return;
  const r = R.result(S); if (r) finish(r, me); else turn(me);
}
async function finish(r, me) {
  over = r; phase = 'over'; const live = () => me === epoch, w = r.winner;
  paint(); if (w !== null) score[w]++; audio.heat(1);
  const youWon = opt.foe === 'ai' && w === opt.side;
  $('verdict').textContent = w === null ? 'Draw' : opt.foe === 'ai' ? (youWon ? 'You win!' : `${NAMES[w]} win`) : `${NAMES[w]} win!`; $('verdict').dataset.side = w ?? '';
  $('why').textContent = w === null ? (opt.mode === 'vanish' ? 'Sixty moves with no winner. The islands call it even.' : 'Nobody made three in a row.')
    : r.both ? `Both sides made a row, but ${NAMES[w]} finished theirs with the lower move number.` : opt.foe === 'ai' && !youWon ? 'Want another try?' : 'Three in a row.';
  say('');
  if (w === null) await st.draw(); else await (w ? st.winDragons(r.line, live) : st.winSwords(r.line, live));
  if (!live()) return; paint(); audio.heat(.4); if (w === null) audio.mood('dusk'); body.classList.add('done'); $('again').focus({ preventScroll: true });
}

/* ---------- input ---------- */
function hoverTile(i, soft) {
  if (phase === 'input') {
    if (i >= 0 && (S.cells[i] !== null || i === first)) i = -1;
    st.setHover(i, S.turn, i < 0 ? null : opt.mode === 'quantum' ? 'small' : 'full');
  } else if (phase === 'collapse') {
    const ok = i === S.pending.a || i === S.pending.b; if (ok && i !== choice) { choice = i; st.showOutcome(Quantum.resolve(S, i).placed); audio.play('tick'); }
  } else st.setHover(-1);
  body.style.cursor = i >= 0 && (phase === 'input' || phase === 'collapse' && (i === S.pending.a || i === S.pending.b)) ? 'pointer' : '';
}
function press(i, touch) {
  audio.start();
  if (phase === 'collapse') { if (i !== S.pending.a && i !== S.pending.b) return;
    if (touch && choice !== i) { hoverTile(i); say(`This is how it would land. Tap the same tile again to choose it, or tap the other gold tile.`, S.turn); return; }
    move({ collapse: i }, epoch); return; }
  if (phase !== 'input' || i < 0 || S.cells[i] !== null) return;
  if (opt.mode !== 'quantum') { move(i, epoch); return; }
  const only = R.legal(S)[0]; if (only.a === only.b) { move(only, epoch); return; }
  if (first === i) { first = -1; st.hold(i, false); st.setFrame(i, null); audio.play('tick'); say(`Pick two tiles for ${'XO'[S.turn]}${S.n + 1}.`, S.turn); }
  else if (first < 0) { first = i; st.setHover(-1); st.hold(i, true); st.setFrame(i, COL[S.turn]); audio.play('pick'); say(`Now pick the second tile for ${'XO'[S.turn]}${S.n + 1}.`, S.turn); }
  else move({ a: first, b: i }, epoch);
}
const cv = $('stage');
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && body.dataset.screen === 'game') hoverTile(st.tileAt(e.clientX, e.clientY)); });
cv.addEventListener('pointerleave', () => hoverTile(-1));
cv.addEventListener('click', e => { if (body.dataset.screen !== 'game') return; const i = st.tileAt(e.clientX, e.clientY); if (i >= 0) press(i, e.pointerType === 'touch'); });
for (let i = 0; i < 9; i++) {                 // keyboard and screen-reader board
  const b = document.createElement('button'); b.type = 'button'; b.onclick = () => press(i, st && body.classList.contains('flat'));
  b.onfocus = () => { if (b.matches(':focus-visible')) hoverTile(i); };
  b.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key]; if (!d) return; e.preventDefault();
    const j = i + d; if (j < 0 || j > 8 || (Math.abs(d) === 1 && Math.floor(j / 3) !== Math.floor(i / 3))) return; $('cells').children[j].focus(); hoverTile(j); };
  $('cells').append(b);
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || body.dataset.screen !== 'game') return;
  if (/^[1-9]$/.test(e.key)) press(+e.key - 1); else if (e.key === 'm') $('sound').click(); else if (e.key === 'Escape') toMenu();
});

syncMenu(); showSound(audio.muted); audio.mood(opt.mode); st.setTheme(opt.mode, 0); st.view('title', 1); st.title();
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.SVD = { st, opt, press, get S() { return S; }, get phase() { return phase; }, get R() { return R; }, move: m => move(m, epoch), set: s => { S = s; } };
})();
