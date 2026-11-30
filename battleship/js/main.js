// Broadside: lobby → secret ship placement → turn-based battle, synced through Firestore.
import * as net from './net.js';
import { World } from './scene.js';
import { FLEET, SIZE, cellsOf, canPlace, randomFleet, cellLabel, shipInfo, rc } from './rules.js';
import { sfx, unlock, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const store = {
  get: (k) => { try { return localStorage.getItem('broadside:' + k); } catch (e) { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem('broadside:' + k) : localStorage.setItem('broadside:' + k, v); } catch (e) { /* ignore */ } },
};

const S = {
  id: null, game: null, role: null, round: 0, phase: 'boot',
  ships: [], selected: 'carrier', dir: 'h',
  aim: -1, seen: { host: 0, guest: 0 }, flights: {}, resolving: {}, busy: 0,
  unsubGame: null, unsubLobby: null, hb: null, revealed: false, overShown: false, firing: false,
};
let world;

// ---------------- UI helpers ----------------
const screens = ['boot', 'lobby', 'waiting', 'placeHud', 'battleHud', 'over'];
function show(...ids) { for (const s of screens) $(s).classList.toggle('hidden', !ids.includes(s)); }
let toastT;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let bannerT;
function banner(text, cls = '', sub = '', ms = 1700) {
  const b = $('banner');
  b.className = 'banner ' + cls;
  b.innerHTML = '';
  b.append(text);
  if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  requestAnimationFrame(() => b.classList.add('show'));
  clearTimeout(bannerT);
  bannerT = setTimeout(() => b.classList.remove('show'), ms);
}
function status(text, mine = false, warn = false) {
  const s = $('status'); s.textContent = text; s.classList.toggle('mine', mine); s.classList.toggle('warn', warn);
}
const oppName = () => { const g = S.game; const o = g && g[net.other(S.role)]; return (o && o.name) || 'Opponent'; };
const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* ignore */ } };

// ---------------- boot ----------------
async function boot() {
  try {
    world = new World($('world'));
  } catch (e) {
    $('bootMsg').textContent = 'This device could not start 3D graphics (WebGL). Try another browser or device.';
    return;
  }
  try {
    await net.init();
  } catch (e) {
    console.error(e);
    $('bootMsg').textContent = /admin-restricted|operation-not-allowed/.test(String(e && e.code))
      ? 'Guest sign-in is turned off for this site. (Teacher: enable Anonymous sign-in in Firebase.)'
      : 'Could not reach the game server. Check the internet connection and reload.';
    return;
  }
  $('topbar').classList.remove('hidden');
  $('muteBtn').textContent = isMuted() ? '🔇' : '🔊';
  $('nameInput').value = store.get('name') || '';
  const saved = store.get('game');
  if (saved) {
    const g = await net.getGame(saved).catch(() => null);
    if (g && net.roleIn(g) && !['abandoned'].includes(g.status)) { enterGame(saved, true); return; }
    store.set('game', null);
  }
  toLobby();
}

// ---------------- lobby ----------------
function toLobby(notice) {
  if (S.unsubGame) S.unsubGame();
  clearInterval(S.hb);
  Object.assign(S, { id: null, game: null, role: null, round: 0, phase: 'lobby', unsubGame: null, ships: [], flights: {}, resolving: {}, busy: 0, aim: -1, overShown: false, revealed: false });
  store.set('game', null);
  world.clearMarkers(); world.clearShips('mine'); world.clearShips('enemy');
  world.hideHover('mine'); world.hideHover('enemy'); world.showReticle(-1);
  world.setView('mine');
  $('leaveBtn').classList.add('hidden');
  status('Lobby');
  show('lobby');
  $('lobbyMsg').textContent = notice || '';
  if (!S.unsubLobby) S.unsubLobby = net.watchLobby(renderLobby);
}

function renderLobby(list, err) {
  const ul = $('gameList');
  ul.innerHTML = '';
  if (err) { ul.innerHTML = '<li class="empty">Could not load games. Check your connection.</li>'; console.error(err); return; }
  const open = list.filter((g) => g.host.uid !== net.uid());
  if (!open.length) { ul.innerHTML = '<li class="empty">No open games yet — start one!</li>'; return; }
  for (const g of open) {
    const li = document.createElement('li');
    const info = document.createElement('div');
    const who = document.createElement('div'); who.className = 'who'; who.textContent = '⚓ ' + g.host.name;
    const when = document.createElement('div'); when.className = 'when'; when.textContent = 'Code ' + g.id;
    info.append(who, when);
    const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Battle!';
    b.onclick = () => join(g.id);
    li.append(info, b);
    ul.append(li);
  }
}

function myName() {
  const n = $('nameInput').value.trim().replace(/\s+/g, ' ').slice(0, 16);
  if (!n) { $('lobbyMsg').textContent = 'Type your captain name first.'; $('nameInput').focus(); return null; }
  store.set('name', n);
  return n;
}

async function create() {
  unlock(); sfx.click();
  const name = myName(); if (!name) return;
  $('createBtn').disabled = true;
  try { enterGame(await net.createGame(name)); } catch (e) { console.error(e); $('lobbyMsg').textContent = 'Could not create a game. Try again.'; }
  $('createBtn').disabled = false;
}
async function join(code) {
  unlock(); sfx.click();
  const name = myName(); if (!name) return;
  if (!code) { $('lobbyMsg').textContent = 'Type the 5-letter game code.'; return; }
  try { enterGame(await net.joinGame(code, name)); } catch (e) { console.error(e); $('lobbyMsg').textContent = e.message || 'Could not join that game.'; }
}

// ---------------- game session ----------------
function enterGame(id, resuming = false) {
  if (S.unsubLobby) { S.unsubLobby(); S.unsubLobby = null; }
  S.id = id;
  S.initial = true;
  store.set('game', id);
  $('leaveBtn').classList.remove('hidden');
  let chain = Promise.resolve(); // handle snapshots strictly in order (onGame can await)
  S.unsubGame = net.watchGame(id, (g) => { chain = chain.then(() => onGame(g)).catch((e) => console.error(e)); });
  clearInterval(S.hb);
  S.hb = setInterval(() => { if (S.role) net.heartbeat(id, S.role); checkOpponentOnline(); }, 15000);
  if (resuming) toast('Welcome back, Captain!');
}

function checkOpponentOnline() {
  const g = S.game;
  if (!g || !S.role || !['placing', 'playing'].includes(g.status)) return;
  const seen = (g.lastSeen && g.lastSeen[net.other(S.role)]) || 0;
  if (Date.now() - seen > 45000) toast(oppName() + ' seems to be away. Their moves will appear when they come back.', 4000);
}

async function onGame(g) {
  if (!g) { toLobby(S.role === 'guest' ? 'The other captain closed the game.' : ''); return; }
  const prev = S.game;
  S.game = g;
  S.role = net.roleIn(g);
  if (!S.role) { toLobby('That game is full.'); return; }
  if (prev == null) net.heartbeat(S.id, S.role);

  if (g.status === 'abandoned') {
    const who = g.leftBy === S.role ? '' : oppName() + ' left the game.';
    toLobby(who);
    return;
  }
  if ((g.round || 1) !== S.round) await newRound(g);

  if (g.status === 'waiting') {
    S.phase = 'waiting';
    $('waitCode').textContent = g.id;
    status('Waiting for a challenger');
    show('waiting');
  } else if (g.status === 'placing') {
    if (S.phase !== 'placing') startPlacement(g);
    renderPlacement();
  } else if (g.status === 'playing' || g.status === 'done') {
    if (S.phase !== 'battle') startBattle(g);
    processShots(g);
    renderFleets();
    updateTurn();
  }
  S.initial = false;
}

async function newRound(g) {
  S.round = g.round || 1;
  S.phase = 'new';
  S.seen = { host: 0, guest: 0 };
  S.flights = {}; S.resolving = {}; S.busy = 0; S.aim = -1; S.overShown = false; S.revealed = false; S.shownReveal = false;
  world.clearMarkers(); world.clearShips('mine'); world.clearShips('enemy'); world.showReticle(-1);
  const saved = await net.loadFleet(S.id, S.round).catch(() => null);
  S.ships = saved || [];
  S.ships.forEach((s) => world.placeShip('mine', s));
}

// ---------------- placement ----------------
function startPlacement() {
  S.phase = 'placing';
  world.setView('mine');
  show('placeHud');
  if (S.initial) toast(oppName() + ' is here! Place your ships.');
  else { sfx.yourTurn(); banner('PLACE SHIPS', 'sunk', 'vs ' + oppName(), 1600); }
  selectNext();
  renderTray();
}

const placed = (id) => S.ships.some((s) => s.id === id);
function selectNext() { const n = FLEET.find((f) => !placed(f.id)); S.selected = n ? n.id : null; }

function renderTray() {
  const tray = $('tray');
  tray.innerHTML = '';
  for (const f of FLEET) {
    const b = document.createElement('button');
    b.className = 'ship-btn' + (S.selected === f.id ? ' sel' : '') + (placed(f.id) ? ' done' : '');
    const pips = document.createElement('span'); pips.className = 'pips';
    for (let k = 0; k < f.len; k++) pips.append(document.createElement('i'));
    b.append(f.name, pips);
    b.onclick = () => {
      unlock(); sfx.click();
      if (placed(f.id)) { const s = S.ships.find((x) => x.id === f.id); S.dir = s.dir; S.ships = S.ships.filter((x) => x.id !== f.id); world.removeShip('mine', f.id); }
      S.selected = f.id; renderPlacement();
    };
    tray.append(b);
  }
}

function renderPlacement() {
  const g = S.game;
  const ready = g && g.ready && g.ready[S.role];
  const oppReady = g && g.ready && g.ready[net.other(S.role)];
  renderTray();
  $('readyBtn').disabled = ready || S.ships.length !== FLEET.length;
  for (const id of ['rotateBtn', 'randomBtn', 'clearBtn']) $(id).disabled = !!ready;
  $('tray').style.pointerEvents = ready ? 'none' : '';
  if (ready) {
    $('placeHint').textContent = oppReady ? 'Starting…' : `Fleet ready! Waiting for ${oppName()} to hide their ships…`;
    $('readyBtn').textContent = 'Ready ✓';
    status('Waiting for ' + oppName());
    world.hideHover('mine');
  } else {
    $('readyBtn').textContent = 'Ready!';
    const sel = S.selected && shipInfo(S.selected);
    $('placeHint').textContent = sel
      ? `Tap the water to place your ${sel.name} (${sel.len} squares). Tap a placed ship to move it.`
      : 'All ships placed! Tap a ship to move it, or press Ready.';
    status(oppReady ? oppName() + ' is ready — your turn to hide!' : 'Hide your fleet', true);
  }
}

// Clamp so the ship fits on the board when tapped near an edge.
function candidate(cell) {
  const [r, c] = rc(cell);
  const len = shipInfo(S.selected).len;
  return { id: S.selected, dir: S.dir, r: S.dir === 'v' ? Math.min(r, SIZE - len) : r, c: S.dir === 'h' ? Math.min(c, SIZE - len) : c };
}

function placementHover(cell) {
  if (cell < 0 || !S.selected || isReady()) { world.hideHover('mine'); return; }
  const cand = candidate(cell);
  world.showHover('mine', cellsOf(cand), canPlace(S.ships, cand));
}
const isReady = () => !!(S.game && S.game.ready && S.game.ready[S.role]);

function placementTap(cell) {
  if (cell < 0 || isReady()) return;
  const there = S.ships.find((s) => cellsOf(s).includes(cell));
  if (there && (!S.selected || there.id !== S.selected)) {
    // pick the ship back up
    S.ships = S.ships.filter((s) => s !== there);
    world.removeShip('mine', there.id);
    S.selected = there.id; S.dir = there.dir;
    sfx.click();
    placementHover(cell);
    renderPlacement();
    return;
  }
  if (!S.selected) return;
  const cand = candidate(cell);
  if (!canPlace(S.ships, cand)) { vibrate(40); toast('Ships can’t overlap. Try another spot.'); return; }
  S.ships.push(cand);
  world.placeShip('mine', cand);
  world.fx.ripple(world.cellPos('mine', cellsOf(cand)[0]).x, world.cellPos('mine', cellsOf(cand)[0]).z, { max: 1.4, life: 1 });
  sfx.place(); vibrate(15);
  selectNext();
  world.hideHover('mine');
  renderPlacement();
}

function rotate() {
  unlock(); sfx.click();
  S.dir = S.dir === 'h' ? 'v' : 'h';
  if (lastHover >= 0) placementHover(lastHover);
}
function shuffle() {
  unlock(); sfx.place();
  world.clearShips('mine');
  S.ships = randomFleet();
  S.ships.forEach((s) => world.placeShip('mine', s));
  S.selected = null;
  renderPlacement();
}
function clearFleet() { sfx.click(); world.clearShips('mine'); S.ships = []; selectNext(); renderPlacement(); }
async function ready() {
  unlock(); sfx.click();
  $('readyBtn').disabled = true;
  try { await net.setReady(S.id, S.role, S.ships, S.round); } catch (e) { console.error(e); toast(e.message || 'Could not save your fleet.'); $('readyBtn').disabled = false; }
}

// ---------------- battle ----------------
function startBattle(g) {
  S.phase = 'battle';
  world.hideHover('mine');
  show('battleHud');
  $('enemyTitle').textContent = oppName() + '’s fleet';
  if (!S.initial && g.status === 'playing') {
    banner('BATTLE STATIONS!', 'sunk', g.turn === S.role ? 'You fire first' : oppName() + ' fires first', 2000);
    sfx.yourTurn();
  }
}

// Shots fired BY `shooter` land on: my "enemy" board if I'm the shooter, else my own board.
const boardFor = (shooter) => (shooter === S.role ? 'enemy' : 'mine');

function processShots(g) {
  for (const shooter of ['host', 'guest']) {
    const list = g.shots[shooter] || [];
    for (let n = S.seen[shooter]; n < list.length; n++) {
      const key = shooter + ':' + n, shot = list[n];
      const f = S.flights[key];
      if (f) { f.result = shot; if (f.landed && !f.applied) applyResult(f, true); }
      else if (S.initial) applyResult({ board: boardFor(shooter), shooter, result: shot }, false);
      else startFlight(shooter, n, shot.cell, shot);
    }
    S.seen[shooter] = list.length;
  }
  const p = g.pending;
  if (p) {
    const key = p.by + ':' + p.n;
    if (!S.flights[key] && p.n >= S.seen[p.by]) startFlight(p.by, p.n, p.cell, null);
    if (p.by !== S.role && !S.resolving[key]) {
      // I'm the defender: check the shot against my secret fleet right away.
      S.resolving[key] = true;
      net.resolvePending(S.id, S.role, S.ships).catch((e) => { console.error(e); S.resolving[key] = false; });
    }
  }
  if (g.status === 'done') {
    if (!S.revealed) { S.revealed = true; net.revealFleet(S.id, S.role, S.ships); }
    const rev = g.reveal && g.reveal[net.other(S.role)];
    if (rev && !S.shownReveal) {
      S.shownReveal = true;
      const sunkIds = new Set((g.shots[S.role] || []).filter((s) => s.sunk).map((s) => s.sunk));
      rev.filter((s) => !sunkIds.has(s.id)).forEach((s) => world.placeShip('enemy', s));
    }
    maybeGameOver();
  }
}

function startFlight(shooter, n, cell, result) {
  const key = shooter + ':' + n;
  const board = boardFor(shooter);
  const f = { key, board, shooter, result, landed: false, applied: false };
  S.flights[key] = f;
  S.busy++;
  world.showReticle(-1);
  world.setView(board);
  setView(board);
  if (shooter === S.role) status('Shot away! Target ' + cellLabel(cell), true);
  else { status(oppName() + ' fired at ' + cellLabel(cell) + '!', false, true); vibrate([30, 60, 30]); }
  sfx.cannon();
  setTimeout(() => sfx.whistle(1.5), 350);
  // give the camera time to arrive before the shell does
  const land = () => {
    if (f.landed) return;
    f.landed = true;
    if (f.result) applyResult(f, true); else world.fx.ripple(world.cellPos(board, cell).x, world.cellPos(board, cell).z, { max: 1 });
  };
  setTimeout(() => { if (!f.landed) f.rec = world.launchShell(board, cell, { duration: 1.9, onLand: land }); }, 450);
  // Animations pause while a tab is hidden (screen locked, other app): land it anyway.
  setTimeout(() => { if (!f.landed) { if (f.rec) world.dropShell(f.rec); land(); } }, 3200);
}

function applyResult(f, animate) {
  if (f.applied) return;
  f.applied = true;
  const { board, result: shot } = f;
  const p = world.cellPos(board, shot.cell);
  const mineShot = f.shooter === S.role;
  world.addMarker(board, shot.cell, shot.res, { animate });
  if (shot.sunk && shot.ship) world.sinkShip(board, shot.ship, !animate);
  if (animate) {
    if (shot.res === 'miss') {
      world.fx.splash(p.x, p.z);
      sfx.splash();
      banner('MISS', 'miss', mineShot ? 'Only fish down there.' : oppName() + ' missed!', 1300);
    } else {
      world.fx.explosion(p.x, 0.3, p.z, shot.sunk ? 1.6 : 1);
      world.fx.splash(p.x, p.z, 0.5);
      world.shake = shot.sunk ? 0.5 : 0.3;
      sfx.boom();
      if (!mineShot) vibrate(shot.sunk ? [200, 80, 300] : 180);
      if (shot.sunk) {
        const name = shipInfo(shot.sunk).name;
        setTimeout(() => sfx.sunk(), 350);
        banner('SUNK!', 'sunk', mineShot ? `You sank ${oppName()}’s ${name}!` : `${oppName()} sank your ${name}!`, 2400);
        // extra blasts along the sinking hull
        cellsOf(shot.ship).forEach((c, k) => setTimeout(() => { const q = world.cellPos(board, c); world.fx.explosion(q.x, 0.3, q.z, 0.6); }, 250 + k * 180));
      } else {
        banner('HIT!', 'hit', mineShot ? 'Direct hit at ' + cellLabel(shot.cell) + '!' : 'They hit your ship!', 1400);
      }
    }
    renderFleets();
    S.busy = Math.max(0, S.busy - 1);
    setTimeout(() => { delete S.flights[f.key]; updateTurn(); maybeGameOver(); }, shot.sunk ? 2200 : 1300);
  }
}

function updateTurn() {
  const g = S.game;
  if (!g || S.phase !== 'battle') return;
  const anyFlying = Object.keys(S.flights).length > 0;
  if (g.status === 'done') { $('fireBtn').disabled = true; return; }
  if (anyFlying || g.pending) { $('fireBtn').disabled = true; return; }
  if (g.turn === S.role) {
    if (S.lastTurnShown !== 'me:' + (g.shots.host.length + g.shots.guest.length)) {
      S.lastTurnShown = 'me:' + (g.shots.host.length + g.shots.guest.length);
      world.setView('enemy'); setView('enemy');
      if (!S.initial) sfx.yourTurn();
    }
    status('Your turn — pick a target!', true);
    $('fireBtn').disabled = S.aim < 0 || S.firing;
    $('fireBtn').textContent = S.aim >= 0 ? 'FIRE ' + cellLabel(S.aim) : 'FIRE';
  } else {
    if (S.lastTurnShown !== 'them:' + (g.shots.host.length + g.shots.guest.length)) {
      S.lastTurnShown = 'them:' + (g.shots.host.length + g.shots.guest.length);
      world.setView('mine'); setView('mine');
    }
    S.aim = -1; world.showReticle(-1);
    status(oppName() + ' is aiming…');
    $('fireBtn').disabled = true;
    $('fireBtn').textContent = 'FIRE';
  }
}

function setView(which) {
  $('viewMine').classList.toggle('on', which === 'mine');
  $('viewEnemy').classList.toggle('on', which === 'enemy');
  if (which === 'mine') world.showReticle(-1); else if (S.aim >= 0) world.showReticle(S.aim);
}

function aimTap(cell) {
  const g = S.game;
  if (cell < 0 || !g || g.status !== 'playing') return;
  if (g.turn !== S.role || g.pending || Object.keys(S.flights).length) { toast(g.turn !== S.role ? 'Wait for your turn!' : 'Shell in the air…', 1400); return; }
  if (g.shots[S.role].some((s) => s.cell === cell)) { toast('You already fired at ' + cellLabel(cell) + '.', 1400); return; }
  if (S.aim === cell) { fire(); return; } // double-tap fires
  S.aim = cell;
  sfx.click();
  world.showReticle(cell);
  updateTurn();
}

async function fire() {
  if (S.aim < 0 || S.firing) return;
  unlock();
  S.firing = true;
  $('fireBtn').disabled = true;
  const cell = S.aim;
  try {
    const ok = await net.fire(S.id, S.role, cell);
    if (ok) { S.aim = -1; world.showReticle(-1); }
  } catch (e) { console.error(e); toast('Could not fire — check the connection.'); }
  S.firing = false;
  updateTurn();
}

function renderFleets() {
  const g = S.game; if (!g || !S.role) return;
  const opp = net.other(S.role);
  const hitsOnMe = new Set((g.shots[opp] || []).filter((s) => s.res === 'hit').map((s) => s.cell));
  const mine = $('myFleet'); mine.innerHTML = '';
  for (const f of FLEET) {
    const ship = S.ships.find((s) => s.id === f.id);
    const cells = ship ? cellsOf(ship) : [];
    const sunk = cells.length && cells.every((c) => hitsOnMe.has(c));
    mine.append(chip(f, cells.map((c) => hitsOnMe.has(c)), sunk));
  }
  const sunkEnemy = new Set((g.shots[S.role] || []).filter((s) => s.sunk).map((s) => s.sunk));
  const en = $('enemyFleet'); en.innerHTML = '';
  for (const f of FLEET) en.append(chip(f, Array(f.len).fill(sunkEnemy.has(f.id)), sunkEnemy.has(f.id)));
}
function chip(f, hits, sunk) {
  const d = document.createElement('div'); d.className = 'chip' + (sunk ? ' sunk' : '');
  const pips = document.createElement('span'); pips.className = 'pips';
  hits.forEach((h) => { const i = document.createElement('i'); if (h) i.className = 'hit'; pips.append(i); });
  d.append(f.name, pips);
  return d;
}

function maybeGameOver() {
  const g = S.game;
  if (!g || g.status !== 'done' || S.overShown || Object.keys(S.flights).length) return;
  S.overShown = true;
  const won = g.winner === S.role;
  const shots = g.shots[S.role].length, hits = g.shots[S.role].filter((s) => s.res === 'hit').length;
  setTimeout(() => {
    if (S.game !== g && S.game.status !== 'done') return;
    $('overTitle').textContent = won ? 'VICTORY!' : 'DEFEAT';
    $('overMsg').textContent = won
      ? `You sank ${oppName()}’s whole fleet! ${hits} hits in ${shots} shots.`
      : `${oppName()} sank your fleet. You landed ${hits} hits in ${shots} shots. Their hidden ships are now revealed.`;
    show('battleHud', 'over');
    status(won ? 'You won!' : oppName() + ' won', won);
    world.setView('enemy'); setView('enemy');
    if (won) { sfx.win(); celebrate(); } else sfx.lose();
  }, S.initial ? 0 : 1500);
}
function celebrate() {
  for (let k = 0; k < 8; k++) setTimeout(() => {
    const p = world.cellPos('enemy', Math.floor(Math.random() * 100));
    world.fx.explosion(p.x, 3 + Math.random() * 3, p.z, 0.5);
  }, k * 280);
}

// ---------------- input ----------------
let down = null, lastHover = -1;
const canvas = $('world');
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; unlock(); });
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  if (S.phase === 'placing') { lastHover = world.pickCell(e.clientX, e.clientY, 'mine'); placementHover(lastHover); }
  else if (S.phase === 'battle' && world.view === 'enemy') {
    const c = world.pickCell(e.clientX, e.clientY, 'enemy');
    const g = S.game;
    if (c >= 0 && g && g.turn === S.role && g.status === 'playing' && !g.shots[S.role].some((s) => s.cell === c)) world.showHover('enemy', [c], true);
    else world.hideHover('enemy');
  }
});
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; return; }
  down = null;
  if (S.phase === 'placing') { lastHover = world.pickCell(e.clientX, e.clientY, 'mine'); placementTap(lastHover); }
  else if (S.phase === 'battle' && world.view === 'enemy') aimTap(world.pickCell(e.clientX, e.clientY, 'enemy'));
});
canvas.addEventListener('pointerleave', () => { world.hideHover('mine'); world.hideHover('enemy'); });
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if ((e.key === 'r' || e.key === 'R') && S.phase === 'placing') rotate();
  if (e.key === 'Enter' && S.phase === 'battle') fire();
});

$('createBtn').onclick = create;
$('codeForm').onsubmit = (e) => { e.preventDefault(); join($('codeInput').value.trim().toUpperCase()); };
$('nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') create(); });
$('cancelBtn').onclick = async () => { sfx.click(); const id = S.id; toLobby(); await net.cancelGame(id).catch(() => {}); };
$('leaveBtn').onclick = async () => {
  const g = S.game;
  if (!g) return;
  if (g.status === 'waiting') { $('cancelBtn').onclick(); return; }
  if (g.status !== 'done' && !confirm('Leave this battle? The game will end for both players.')) return;
  const id = S.id, role = S.role;
  toLobby();
  await net.leaveGame(id, role).catch(() => {});
};
$('muteBtn').onclick = () => { unlock(); setMuted(!isMuted()); $('muteBtn').textContent = isMuted() ? '🔇' : '🔊'; };
$('rotateBtn').onclick = rotate;
$('randomBtn').onclick = shuffle;
$('clearBtn').onclick = clearFleet;
$('readyBtn').onclick = ready;
$('fireBtn').onclick = fire;
$('viewMine').onclick = () => { sfx.click(); world.setView('mine'); setView('mine'); };
$('viewEnemy').onclick = () => { sfx.click(); world.setView('enemy'); setView('enemy'); };
$('rematchBtn').onclick = async () => { unlock(); sfx.click(); S.shownReveal = false; await net.rematch(S.id).catch((e) => toast(e.message)); };
$('lobbyBtn').onclick = () => { sfx.click(); const id = S.id, role = S.role; toLobby(); net.leaveGame(id, role).catch(() => {}); };
$('status').onclick = () => { if (S.game && S.game.status === 'done' && S.overShown) $('over').classList.remove('hidden'); };
$('lookBtn').onclick = () => { $('over').classList.add('hidden'); toast('Tap the banner at the top to bring the menu back.'); };

// expose for automated tests
window.__broadside = { S, get world() { return world; } };
boot();
