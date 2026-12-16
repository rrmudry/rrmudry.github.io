// Launch Party big-screen host. The host is the only writer of the room document (Firestore rules let
// only the teacher account write it); phones write only their own player document (name, picture, shot).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LV = window.LaunchLevels, GAMES = window.LaunchGames;
  const db = firebase.firestore(), auth = firebase.auth();
  const rtdb = typeof firebase.database === 'function' ? firebase.database() : null;
  let liveRef = null, liveAddedCb = null, liveChangedCb = null;
  try { if (db.settings) db.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (e) { /* already set */ }
  const ROOMS = 'launch_rooms';
  const LETTERS = 'ACDEFHJKMNPRTUVWXY';   // no look-alikes (B/8, I/1, O/0, S/5, G/6, L, Q, Z)
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let user = null, code = null, roomRef = null, roomCreated = 0, unsubPlayers = null;
  let players = {};                 // uid -> { name, avatar, joinedAt, shot:{a,p}, shotRound, shotAt }
  const seen = new Set();
  const game = { phase: 'gate', levels: [], idx: -1, timer: 20, scores: {}, results: {}, prevRank: {}, kicked: [], roundId: 0, endsAt: 0, L: null, shots: [] };
  const SHOTS = 3;                  // shots at the same target per level, so players can adjust and improve
  let tick = null, raf = null, closing = false, autoNext = null, heartbeat = null;

  // ---------- canvas + sound ----------
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = 960 * dpr; canvas.height = 480 * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let soundOn = localStorage.getItem('launchSound') !== 'off', actx = null;
  $('btnSound').textContent = soundOn ? '🔊' : '🔇';
  $('btnSound').onclick = () => { soundOn = !soundOn; localStorage.setItem('launchSound', soundOn ? 'on' : 'off'); $('btnSound').textContent = soundOn ? '🔊' : '🔇'; };
  function beep(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio: fine */ }
  }
  const sfx = {
    launch: () => beep(180, 0.5, 'sawtooth', 0.08, 500),
    slide: () => beep(220, 0.18, 'triangle', 0.04, -80),
    tick: () => beep(900, 0.04, 'square', 0.05),
    thud: () => beep(110, 0.15, 'triangle', 0.1, -60),
    splash: () => beep(700, 0.25, 'sine', 0.08, -500),
    bonk: () => beep(160, 0.2, 'square', 0.07, -80),
    hit: () => { beep(660, 0.12, 'triangle', 0.1); setTimeout(() => beep(880, 0.12, 'triangle', 0.1), 90); setTimeout(() => beep(1320, 0.2, 'triangle', 0.1), 180); },
  };

  // ---------- small UI helpers ----------
  const VIEWS = ['vGate', 'vLobby', 'vPlay', 'vBoard', 'vFinal'];
  const show = (v) => VIEWS.forEach((id) => $(id).classList.toggle('hidden', id !== v));
  function setBtn(id, cfg) {
    const b = $(id);
    if (!cfg) { b.classList.add('hidden'); b.onclick = null; return; }
    b.classList.remove('hidden'); b.textContent = cfg.label; b.disabled = !!cfg.disabled; b.onclick = cfg.onClick;
  }
  const footer = (status, main, alt) => { $('status').textContent = status || ''; setBtn('btnMain', main); setBtn('btnAlt', alt); };
  const chips = (round, topic) => {
    $('roundChip').classList.toggle('hidden', !round); $('roundChip').textContent = round || '';
    $('topicChip').classList.toggle('hidden', !topic); $('topicChip').textContent = topic || '';
  };
  const timerText = (s) => { $('timer').classList.toggle('hidden', s === null); $('timer').textContent = s === null ? '' : s; $('timer').classList.toggle('low', s !== null && s <= 5); };
  const stopTimers = () => {
    clearInterval(tick); tick = null;
    cancelAnimationFrame(raf); raf = null;
    clearInterval(autoNext); autoNext = null;
    if (liveRef) {
      if (liveAddedCb) liveRef.off('child_added', liveAddedCb);
      if (liveChangedCb) liveRef.off('child_changed', liveChangedCb);
      liveRef.remove().catch(() => {});
      liveRef = null; liveAddedCb = null; liveChangedCb = null;
    }
  };
  const update = (data) => roomRef.update(data).catch((e) => { console.error(e); $('status').textContent = 'Connection problem: phones may be out of date.'; });

  const playerList = () => Object.entries(players).sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0));
  const chip = (uid, p, cls = '') => `<span class="pchip ${cls}" data-uid="${uid}"><span class="av">${esc(p.avatar || '🙂')}</span>${esc(p.name)}</span>`;
  const aimed = (p) => p.shotRound === game.roundId && p.shot && typeof p.shot.a === 'number';
  const ranks = (scores) => {
    const ids = Object.keys(players).sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
    const out = {}; ids.forEach((id, i) => { out[id] = i + 1; }); return out;
  };

  // ---------- sign-in ----------
  auth.onAuthStateChanged((u) => {
    user = u;
    if (u && !u.isAnonymous && u.email) start();
    else { show('vGate'); footer('Host this on the projector computer.'); }
  });
  $('btnSignIn').onclick = async () => {
    $('gateErr').textContent = '';
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await auth.signInWithPopup(provider); } catch (e) {
      if (e && e.code !== 'auth/popup-closed-by-user') $('gateErr').textContent = 'Sign-in did not finish. Try again.';
    }
  };

  // ---------- room ----------
  async function start() {
    if (code) return;
    footer('Setting up a room…');
    try {
      const saved = JSON.parse(sessionStorage.getItem('launchHost') || 'null');   // survive a page reload
      if (saved) {
        const s = await db.collection(ROOMS).doc(saved.code).get();
        if (s.exists && s.data().status === 'open' && s.data().host === user.uid) {
          code = saved.code; roomRef = s.ref; roomCreated = s.data().created; game.kicked = s.data().kicked || [];
        }
      }
      for (let i = 0; !code && i < 8; i++) {
        const c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
        const ref = db.collection(ROOMS).doc(c), s = await ref.get();
        if (s.exists && s.data().status === 'open' && Date.now() - (s.data().created || 0) < 12 * 3600e3) continue;
        roomCreated = Date.now();
        await ref.set({ status: 'open', phase: 'lobby', created: roomCreated, alive: Date.now(), host: user.uid, round: 0, total: 0, roundId: 0, level: null, endsAt: 0, results: {}, scores: {}, kicked: [] });
        code = c; roomRef = ref;
      }
    } catch (e) {
      console.error(e); code = null; show('vGate');
      $('gateErr').textContent = "This account can't host a game. Sign in with the teacher account.";
      return;
    }
    if (!code) { $('gateErr').textContent = 'Could not make a room. Reload and try again.'; return; }
    sessionStorage.setItem('launchHost', JSON.stringify({ code }));
    // Close any older room this teacher left open (closed tab, reload in a new tab) so phones aren't stuck in it.
    db.collection(ROOMS).where('host', '==', user.uid).where('status', '==', 'open').get().then((q) => {
      q.docs.forEach((d) => { if (d.id !== code) d.ref.update({ status: 'closed', phase: 'ended' }).catch(console.error); });
    }).catch(console.error);
    // Heartbeat: phones treat a room as abandoned when this stops (projector page closed without "Close the room").
    update({ alive: Date.now() });
    heartbeat = setInterval(() => update({ alive: Date.now() }), 30e3);
    $('code').textContent = code; $('codeSmall').textContent = code; $('joinHint').classList.remove('hidden');
    unsubPlayers = roomRef.collection('players').onSnapshot((snap) => {
      const next = {};
      snap.docs.forEach((d) => { const p = d.data(); if (!game.kicked.includes(d.id) && (p.joinedAt || 0) >= roomCreated - 60e3) next[d.id] = p; });
      players = { ...next, ...bots }; onPlayers();
    }, (e) => { console.error(e); $('status').textContent = 'Lost the connection to the players. Reload the page.'; });
    toLobby();
  }

  function onPlayers() {
    if (game.phase === 'lobby') renderLobby();
    if (game.phase === 'aim') {
      renderAimed();
      const list = Object.values(players);
      if (list.length && list.every(aimed) && !closing) { closing = true; setTimeout(launch, 900); }
    }
  }

  function kick(uid) {
    const p = players[uid]; if (!p) return;
    if (bots[uid]) { delete bots[uid]; delete players[uid]; delete game.scores[uid]; onPlayers(); return; }
    if (!confirm(`Remove "${p.name}" from the game?`)) return;
    game.kicked.push(uid); kickedNames[uid] = p; delete players[uid]; delete game.scores[uid];
    update({ kicked: game.kicked, scores: game.scores });
    roomRef.collection('players').doc(uid).delete().catch(console.error);
    onPlayers();
  }
  // Let a removed player back in (they rejoin with the same code).
  const kickedNames = {};
  function unkick(uid) {
    const p = kickedNames[uid];
    if (!confirm(`Let "${p ? p.name : 'this player'}" back in? They can join again with the code.`)) return;
    game.kicked = game.kicked.filter((k) => k !== uid); delete kickedNames[uid];
    update({ kicked: game.kicked });
    renderLobby();
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.pchip.kickable'); if (c) kick(c.dataset.uid);
    const u = e.target.closest('.pchip.unkick'); if (u) unkick(u.dataset.uid);
  });

  // Close this room and open a fresh one with a new code (old phones are told the game is over).
  async function newRoom() {
    if (!confirm('Make a new room code? Everyone will need to join again with the new code.')) return;
    stopTimers(); clearInterval(heartbeat);
    try { await roomRef.update({ status: 'closed', phase: 'ended' }); } catch (e) { console.error(e); }
    if (unsubPlayers) unsubPlayers();
    sessionStorage.removeItem('launchHost');
    code = null; roomRef = null; players = {}; seen.clear(); game.kicked = [];
    Object.keys(kickedNames).forEach((k) => delete kickedNames[k]);
    $('code').textContent = '····';
    start();
  }

  // ---------- lobby ----------
  function toLobby() {
    stopTimers(); game.phase = 'lobby'; show('vLobby'); chips(); timerText(null);
    update({ phase: 'lobby', level: null, endsAt: 0, results: {} });
    renderLobby();
  }
  function renderLobby() {
    const list = playerList();
    $('lobbyPlayers').innerHTML = list.map(([uid, p]) => chip(uid, p, 'kickable' + (seen.has(uid) ? '' : ' pop'))).join('');
    list.forEach(([uid]) => seen.add(uid));
    $('lobbyCount').textContent = list.length ? `${list.length} player${list.length > 1 ? 's' : ''} in` : 'Waiting for players…';
    const gone = game.kicked.filter((k) => kickedNames[k]);
    $('lobbyRemoved').innerHTML = gone.length ? `<span class="status">Removed (click to let back in):</span> ${gone.map((k) => chip(k, kickedNames[k], 'unkick waiting')).join('')}` : '';
    footer('Click a name to remove it.', { label: 'Start game', disabled: !list.length, onClick: startGame }, { label: 'New room code', onClick: newRoom });
  }

  // Practice bots live only on this screen: they never join the database, they just take a random shot each round.
  const bots = {};
  const BOT_NAMES = ['Bot Blitz', 'Bot Turbo', 'Bot Wobble', 'Bot Zippy', 'Bot Crash', 'Bot Pixel', 'Bot Rusty', 'Bot Sparky', 'Bot Noodle', 'Bot Gizmo', 'Bot Bolt'];
  const BOT_FACES = ['🤖', '👾', '🦾', '🛸', '⚙️', '🔩', '💾', '📡', '🕹️', '🧠', '🔧'];
  function setBots(n) {
    Object.keys(bots).forEach((k) => { delete bots[k]; delete players[k]; delete game.scores[k]; });
    for (let i = 0; i < n; i++) bots['bot-' + i] = { name: BOT_NAMES[i], avatar: BOT_FACES[i], joinedAt: Date.now() + i, bot: true, shot: null, shotRound: 0 };
    Object.assign(players, bots);
    onPlayers();
  }
  $('setBots').onchange = () => setBots(Number($('setBots').value));

  function startGame() {
    game.levels = GAMES.plan(Number($('setRounds').value), $('setGame').value); game.timer = Number($('setTimer').value);
    game.idx = -1; game.scores = {}; game.results = {};
    nextRound();
  }

  // ---------- aim ----------
  function nextRound() {
    game.idx++;
    Object.assign(game, { L: game.levels[game.idx], shotNo: 0, marks: [], levelGain: {} });
    game.prevRank = ranks(game.scores);
    intro();
  }
  // Slot-machine spinner that lands on this round's game, so nobody knows what's coming.
  function intro() {
    stopTimers(); game.phase = 'intro'; show('vPlay'); timerText(null);
    const L = game.L, G = GAMES.type(L), names = Object.values(GAMES.TYPES);
    chips(`Round ${game.idx + 1} of ${game.levels.length}`);
    $('prompt').innerHTML = 'Next game…'; $('below').innerHTML = ''; footer('');
    update({ phase: 'intro', round: game.idx + 1, total: game.levels.length, level: null, results: {} });
    const t0 = performance.now(), SPIN = 2.4;
    let lastIdx = -1;
    const frame = (now) => {
      const t = Math.max(0, (now - t0) / 1000);
      const k = t < SPIN ? Math.floor(28 * (1 - Math.pow(1 - t / SPIN, 2.2))) : -1;   // slows down as it lands
      const g = t < SPIN ? names[(names.indexOf(G) + k - 27 + 300) % names.length] : G;
      if (k !== lastIdx && t < SPIN) { sfx.tick(); lastIdx = k; }
      ctx.fillStyle = '#2b2d42'; ctx.fillRect(0, 0, 960, 480);
      ctx.fillStyle = '#f2c230'; ctx.fillRect(230, 120, 500, 240); ctx.lineWidth = 6; ctx.strokeStyle = '#1b1b1b'; ctx.strokeRect(230, 120, 500, 240);
      LV.emoji(ctx, g.icon, 480, 205, 90);
      ctx.fillStyle = '#1b1b1b'; ctx.font = '900 46px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(g.name, 480, 305);
      if (t >= SPIN) { ctx.fillStyle = '#fff'; ctx.font = '800 30px system-ui'; ctx.fillText(L.title, 480, 420); }
      if (t < SPIN + 1.6) raf = requestAnimationFrame(frame); else { raf = null; if (L.live) startLiveTanks(); else nextShot(); }
      if (t >= SPIN && lastIdx !== -2) { lastIdx = -2; sfx.hit(); }
    };
    raf = requestAnimationFrame(frame);
  }
  // ---------- live real-time Tank Royale (Firebase Realtime Database) ----------
  function startLiveTanks() {
    stopTimers();
    const L = game.L, G = GAMES.type(L);
    Object.assign(game, { roundId: Date.now(), phase: 'live', shotNo: SHOTS, shots: [], results: {} });
    const entries = playerList().map(([uid, p]) => ({ uid, name: p.name, avatar: p.avatar, bot: !!p.bot }));
    const match = window.LaunchTanks.createMatch(L, entries, sfx);

    show('vPlay');
    $('prompt').innerHTML = `${G.icon} ${esc(L.title)} <span style="font-weight:600;color:#6b6457">${esc(L.goal)}</span>`;
    chips(`Round ${game.idx + 1} of ${game.levels.length}`, 'LIVE BATTLE ROYALE');
    $('below').innerHTML = `<div class="counter">🛡️ Drive on your phone or keyboard (WASD + Space) — Last tank standing wins!</div>`;

    // Clear any stale inputs & attach RTDB listener for real-time phone controls
    if (rtdb && code) {
      liveRef = rtdb.ref('launch_live/' + code);
      liveRef.remove().catch(() => {});
      liveAddedCb = liveRef.on('child_added', (snap) => match.setInput(snap.key, snap.val()));
      liveChangedCb = liveRef.on('child_changed', (snap) => match.setInput(snap.key, snap.val()));
    }

    update({ phase: 'live', round: game.idx + 1, total: game.levels.length, shot: 1, shots: 1, roundId: game.roundId, endsAt: 0, level: L, results: {} });

    const finishLive = () => {
      if (game.phase !== 'live') return;
      stopTimers();
      const { results, champ } = match.getResults();
      game.results = results;
      for (const e of entries) {
        const r = results[e.uid];
        if (!r) continue;
        game.scores[e.uid] = (game.scores[e.uid] || 0) + r.pts;
        game.levelGain[e.uid] = (game.levelGain[e.uid] || 0) + r.pts;
      }
      game.phase = 'results';
      update({ phase: 'results', results: game.results, scores: game.scores, trail: [] });
      match.draw(ctx);
      sfx.hit();
      const head = champ ? `🏆 Champion: ${esc(champ.avatar)} ${esc(champ.name)} (${champ.kills} blast${champ.kills === 1 ? '' : 's'})!` : 'Battle over!';
      $('below').innerHTML = `<div class="counter">${head}</div><div class="status" style="font-size:1.2rem;color:#1b1b1b">💡 ${esc(L.tip)}</div>`;
      footer('', { label: 'Leaderboard', onClick: toBoard });
    };

    footer('Phones & Chromebooks are driving LIVE!', { label: 'End battle now', onClick: finishLive });

    let prev = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      match.step(dt);
      match.draw(ctx);
      if (match.isEnded()) { finishLive(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function nextShot() {
    stopTimers(); closing = false;
    game.shotNo++;
    const L = game.L;
    Object.assign(game, { roundId: Date.now(), phase: 'aim', shots: [], marked: false });
    for (const b of Object.values(bots)) { b.shot = GAMES.botShot(L); b.shotRound = game.roundId; }
    game.endsAt = Date.now() + game.timer * 1000;
    show('vPlay');
    $('prompt').innerHTML = `${GAMES.type(L).icon} ${esc(L.title)} <span style="font-weight:600;color:#6b6457">${esc(L.goal)}</span>`;
    chips(`Round ${game.idx + 1} of ${game.levels.length}`, `Shot ${game.shotNo} of ${SHOTS}`);
    drawScene(0);
    renderAimed();
    update({ phase: 'aim', round: game.idx + 1, total: game.levels.length, shot: game.shotNo, shots: SHOTS, roundId: game.roundId, endsAt: game.endsAt, level: L, results: {} });
    const step = () => {
      const left = Math.max(0, Math.ceil((game.endsAt - Date.now()) / 1000));
      timerText(left);
      if (left <= 0 && !closing) { closing = true; launch(); }
    };
    step(); tick = setInterval(step, 250);
    footer(game.shotNo === 1 ? 'Aim on your phone, then lock in. Everyone goes together!' : 'Same level. Use your last shot to adjust!',
      { label: 'Go now', onClick: () => { closing = true; launch(); } });
  }
  // The level plus faded markers where everyone's earlier shots at this target landed.
  function drawScene(t) {
    const G = GAMES.type(game.L), v = G.drawBoard(ctx, game.L, 960, 480, t, false);
    G.drawMarks(ctx, game.L, v, game.marks);
    return v;
  }
  function renderAimed() {
    const list = playerList(), n = list.filter(([, p]) => aimed(p)).length;
    $('below').innerHTML = `<div class="counter">${n} / ${list.length} locked in</div>
      <div class="players">${list.map(([uid, p]) => chip(uid, p, aimed(p) ? '' : 'waiting')).join('')}</div>`;
  }

  // ---------- launch ----------
  function launch() {
    if (game.phase !== 'aim') return;
    stopTimers(); timerText(null); game.phase = 'launch';
    const L = game.L, G = GAMES.type(L);
    const entries = playerList().filter(([, p]) => aimed(p)).map(([uid, p]) => ({ uid, name: p.name, avatar: p.avatar, shot: p.shot }));
    game.shots = entries;
    game.play = G.run(L, entries);
    game.results = {};
    for (const [uid] of playerList()) game.results[uid] = null;
    for (const e of entries) {
      const r = game.play.results[e.uid];
      game.results[e.uid] = r; game.scores[e.uid] = (game.scores[e.uid] || 0) + r.pts;
      game.levelGain[e.uid] = (game.levelGain[e.uid] || 0) + r.pts;
    }
    update({ phase: 'launch' });
    $('below').innerHTML = `<div class="counter">${G.icon} Go!</div>`;
    footer('');
    animate(() => {
      update({ phase: 'results', results: game.results, scores: game.scores, trail: game.play.trail || [] });
      showResults();
    });
  }

  // Plays everyone's shots together. Long ones (the Moon, ice) are sped up to about 5 s.
  function animate(done) {
    const play = game.play, tMax = Math.max(0.5, play.tMax);
    const rate = Math.max(1, tMax / (play.watch || 5)), dur = tMax / rate + 0.4, t0 = performance.now();   // a battle plays longer than a shot
    const events = [...play.events].sort((a, b) => a.t - b.t);
    let ei = 0, played = 0;
    const frame = (now) => {
      const real = Math.max(0, (now - t0) / 1000), simT = Math.min(tMax, real * rate);   // a frame's timestamp can be a little before t0
      const v = drawScene(simT);
      play.frame(ctx, simT, v);
      while (ei < events.length && events[ei].t <= simT) { if (played++ < 14 && sfx[events[ei].type]) sfx[events[ei].type](); ei++; }
      if (real < dur) raf = requestAnimationFrame(frame); else { raf = null; done(); }
    };
    raf = requestAnimationFrame(frame);
  }

  function showResults() {
    game.phase = 'results';
    const L = game.L, G = GAMES.type(L), play = game.play;
    if (!game.marked) { game.marked = true; game.marks.push(...play.marks); }
    const rs = game.shots.map((e) => ({ e, r: play.results[e.uid] }));
    // Tag the top three on the canvas.
    for (const { e, r } of rs.filter((x) => x.r.pts > 0).sort((a, b) => b.r.pts - a.r.pts).slice(0, 3)) {
      const [x, y] = play.labelAt(e.uid); GAMES.label(ctx, `${e.name} +${r.pts}`, x, y);
    }
    const who = (list) => list.slice(0, 6).map((x) => esc(x.e.avatar) + ' ' + esc(x.e.name)).join(', ') + (list.length > 6 ? '…' : '');
    const hits = rs.filter((x) => x.r.hit);
    let head, extra = '';
    if (L.game === 'wreck') {
      const out = rs.filter((x) => x.r.end === 'out').length, mid = hits;
      head = `💥 ${out} knocked off · ${rs.length - out} survived`;
      extra = mid.length ? `Survived in the middle: ${who(mid)}` : 'Nobody survived in the middle!';
    } else if (L.game === 'spin') {
      const champ = rs.find((x) => x.r.place === 1), knocked = rs.filter((x) => x.r.end === 'knocked').length, spun = rs.filter((x) => x.r.end === 'spun').length;
      head = champ ? `🏆 Champion: ${esc(champ.e.avatar)} ${esc(champ.e.name)}!` : 'Battle over!';
      extra = [knocked ? `💥 ${knocked} knocked over` : '', spun ? `😵 ${spun} ran out of spin` : ''].filter(Boolean).join(' · ');
    } else if (L.game === 'pool') {
      const scratch = rs.filter((x) => x.r.end === 'scratch').length;
      head = hits.length ? `🕳️ ${hits.length} sank it! ${who(hits)}` : 'Nobody sank it. Closest target gets the bonus!';
      extra = scratch ? `😬 ${scratch} scratched (their own puck fell in)` : '';
    } else if (L.game === 'shuffle') {
      const off = rs.filter((x) => x.r.end === 'off' || x.r.end === 'gutter').length;
      head = hits.length ? `${hits.length} in the 1000 zone! ${who(hits)}` : 'Nobody in the 1000 zone. Closest gets the bonus!';
      extra = off ? `💨 ${off} fell off or into the gutter` : '';
    } else {
      const walls = rs.filter((x) => x.r.end === 'wall').length, rings = rs.filter((x) => x.r.ring).length;
      head = hits.length ? `${hits.length === 1 ? '1 direct hit' : `${hits.length} direct hits`}! ${who(hits)}` : 'No direct hits. Closest shot gets the bonus!';
      extra = [walls ? `💥 ${walls} bonked into ${L.house ? 'the house' : 'the wall'}` : '', L.ring ? `🔥 ${rings} through the ring` : ''].filter(Boolean).join(' · ');
    }
    $('below').innerHTML = `<div class="counter">${head}</div>${extra ? `<div class="status">${extra}</div>` : ''}
      <div class="status" style="font-size:1.2rem;color:#1b1b1b">💡 ${esc(L.tip)}</div>`;
    const replay = { label: 'Replay', onClick: () => { clearInterval(autoNext); $('below').innerHTML = ''; animate(showResults); } };
    if (game.shotNo < SHOTS) {
      // Keep the game moving: the next shot starts by itself unless the teacher clicks first.
      let left = 8;
      const label = () => `Shot ${game.shotNo + 1} (${left})`;
      footer('Phones show how far off each shot was.', { label: label(), onClick: nextShot }, replay);
      clearInterval(autoNext);
      autoNext = setInterval(() => { left--; if (left <= 0) nextShot(); else $('btnMain').textContent = label(); }, 1000);
    } else footer('', { label: 'Leaderboard', onClick: toBoard }, replay);
  }

  // ---------- leaderboard ----------
  function boardRows(ids, now, showGain) {
    return ids.map((id) => {
      const p = players[id]; if (!p) return '';
      const mv = game.idx > 0 && game.prevRank[id] ? game.prevRank[id] - now[id] : 0;   // no arrows after round 1
      const g = game.levelGain ? game.levelGain[id] : 0;
      return `<div class="row ${now[id] === 1 ? 'first' : ''}"><span>${now[id]}</span><span class="av">${esc(p.avatar)}</span><span>${esc(p.name)}</span>
        <span class="gain">${showGain && g ? '+' + g : ''}</span>
        <span>${game.scores[id] || 0} <span class="move">${mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : ''}</span></span></div>`;
    }).join('');
  }
  function toBoard() {
    stopTimers(); game.phase = 'leaderboard'; show('vBoard'); chips(`After round ${game.idx + 1} of ${game.levels.length}`);
    const now = ranks(game.scores), ids = Object.keys(now).sort((a, b) => now[a] - now[b]);
    $('boardTitle').textContent = 'Leaderboard';
    $('board').innerHTML = boardRows(ids.slice(0, 8), now, true) + (ids.length > 8 ? `<div class="status">…and ${ids.length - 8} more. Check your phone for your rank.</div>` : '');
    update({ phase: 'leaderboard', scores: game.scores, ranks: now });
    const last = game.idx >= game.levels.length - 1;
    footer('', last ? { label: 'Final results', onClick: toFinal } : { label: 'Next round', onClick: nextRound },
      last ? null : { label: 'End game now', onClick: toFinal });
  }

  // ---------- final ----------
  function toFinal() {
    stopTimers(); game.phase = 'final'; show('vFinal'); chips('Final'); timerText(null);
    const now = ranks(game.scores), ids = Object.keys(now).sort((a, b) => now[a] - now[b]);
    const step = (id, cls, place) => { const p = players[id]; return p ? `<div class="step ${cls}"><div class="av">${esc(p.avatar)}</div><div style="font-size:1.6rem">${esc(p.name)}</div><div style="font-size:2.2rem">${place}</div><div>${game.scores[id] || 0}</div></div>` : ''; };
    $('podium').innerHTML = step(ids[1], 'p2', '2nd') + step(ids[0], 'p1', '1st') + step(ids[2], 'p3', '3rd');
    game.prevRank = now;
    $('finalRest').innerHTML = boardRows(ids.slice(3, 8), now, false);
    update({ phase: 'final', scores: game.scores, ranks: now });
    sfx.hit();
    footer('', { label: 'Play again', onClick: () => { game.scores = {}; update({ scores: {} }); toLobby(); } }, { label: 'Close the room', onClick: endGame });
  }
  function endGame() {
    stopTimers(); game.phase = 'ended'; clearInterval(heartbeat);
    update({ status: 'closed', phase: 'ended' });
    if (unsubPlayers) unsubPlayers();
    sessionStorage.removeItem('launchHost');
    $('joinHint').classList.add('hidden');
    footer('The room is closed. Phones show "Thanks for playing".', { label: 'New game', onClick: () => location.reload() });
  }
})();
