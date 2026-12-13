// Launch Party big-screen host. The host is the only writer of the room document (Firestore rules let
// only the teacher account write it); phones write only their own player document (name, picture, shot).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LV = window.LaunchLevels;
  const db = firebase.firestore(), auth = firebase.auth();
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
  const stopTimers = () => { clearInterval(tick); tick = null; cancelAnimationFrame(raf); raf = null; clearInterval(autoNext); autoNext = null; };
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
      players = next; onPlayers();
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
    if (!confirm(`Remove "${p.name}" from the game?`)) return;
    game.kicked.push(uid); delete players[uid]; delete game.scores[uid];
    update({ kicked: game.kicked, scores: game.scores });
    roomRef.collection('players').doc(uid).delete().catch(console.error);
    onPlayers();
  }
  document.addEventListener('click', (e) => { const c = e.target.closest('.pchip.kickable'); if (c) kick(c.dataset.uid); });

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
    footer('Click a name to remove it.', { label: 'Start game', disabled: !list.length, onClick: startGame });
  }

  function startGame() {
    game.levels = LV.plan(Number($('setRounds').value)); game.timer = Number($('setTimer').value);
    game.idx = -1; game.scores = {}; game.results = {};
    nextRound();
  }

  // ---------- aim ----------
  function nextRound() {
    game.idx++;
    Object.assign(game, { L: game.levels[game.idx], shotNo: 0, marks: [], levelGain: {} });
    game.prevRank = ranks(game.scores);
    nextShot();
  }
  function nextShot() {
    stopTimers(); closing = false;
    game.shotNo++;
    const L = game.L;
    Object.assign(game, { roundId: Date.now(), phase: 'aim', shots: [], marked: false });
    game.endsAt = Date.now() + game.timer * 1000;
    show('vPlay');
    $('prompt').innerHTML = `${esc(L.title)} <span style="font-weight:600;color:#6b6457">${esc(L.goal)}</span>`;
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
    footer(game.shotNo === 1 ? 'Aim on your phone, then lock in. Everyone launches together!' : 'Same target. Use your last shot to adjust your aim!',
      { label: 'Launch now', onClick: () => { closing = true; launch(); } });
  }
  // The level plus faded markers where everyone's earlier shots at this target landed.
  function drawScene(t) {
    const v = LV.drawLevel(ctx, game.L, 960, 480, t);
    ctx.save(); ctx.globalAlpha = 0.35;
    for (const m of game.marks) LV.emoji(ctx, m.avatar, v.X(m.x), v.Y(m.y) - 12, 22);
    ctx.restore();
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
    const L = game.L;
    game.shots = playerList().filter(([, p]) => aimed(p)).map(([uid, p]) => {
      const res = LV.simulate(L, p.shot);
      return { uid, p, res, s: LV.score(L, res) };
    });
    // Closest landing on the right surface gets a +200 bonus.
    const landed = game.shots.filter((s) => (L.target.kind === 'roof' ? s.res.end === 'roof' : s.res.end === 'ground'));
    if (landed.length) {
      const best = landed.reduce((a, b) => (Math.abs(b.s.miss) < Math.abs(a.s.miss) ? b : a));
      best.s.closest = true; best.s.pts += 200;
    }
    game.results = {};
    for (const [uid] of playerList()) game.results[uid] = null;
    for (const sh of game.shots) {
      game.results[sh.uid] = sh.s; game.scores[sh.uid] = (game.scores[sh.uid] || 0) + sh.s.pts;
      game.levelGain[sh.uid] = (game.levelGain[sh.uid] || 0) + sh.s.pts;
    }
    update({ phase: 'launch' });
    $('below').innerHTML = '<div class="counter">🚀 Launch!</div>';
    footer('');
    animate(() => {
      update({ phase: 'results', results: game.results, scores: game.scores });
      showResults();
    });
  }

  // Plays every flight at once. Long flights (the Moon) are sped up so a launch lasts about 4.5 s.
  function animate(done) {
    const L = game.L, tMax = Math.max(0.5, ...game.shots.map((s) => s.res.t));
    const rate = Math.max(1, tMax / 4.5), dur = tMax / rate + 0.4, t0 = performance.now();
    const landedSound = new Set();
    sfx.launch();
    const frame = (now) => {
      const real = Math.max(0, (now - t0) / 1000), simT = Math.min(tMax, real * rate);   // a frame's timestamp can be a little before t0
      const v = drawScene(simT);
      for (const sh of game.shots) {
        const { path, t } = sh.res, k = Math.max(0, Math.min(path.length - 1, Math.floor((Math.min(simT, t) / Math.max(t, 1e-6)) * (path.length - 1)) || 0));
        ctx.save(); ctx.strokeStyle = 'rgba(27,27,27,.28)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath();
        for (let i = 0; i <= k; i++) ctx.lineTo(v.X(path[i][0]), v.Y(path[i][1]));
        ctx.stroke(); ctx.restore();
        const [x, y] = path[k], px = v.X(x), py = v.Y(y), down = simT >= t;
        if (py < 0) { LV.emoji(ctx, sh.p.avatar, px, 16, 22); LV.emoji(ctx, '↑', px + 16, 16, 16); }
        else LV.emoji(ctx, sh.p.avatar, px, py - (down ? 14 : 0), down ? 26 : 30);
        if (down) {
          const e = sh.s.end === 'wall' ? '💥' : sh.s.hit ? (L.target.kind === 'pool' ? '💦' : '⭐') : sh.s.end === 'out' ? '' : '💨';
          if (e) LV.emoji(ctx, e, px + 14, py - 30, 20);
          if (!landedSound.has(sh.uid)) {
            landedSound.add(sh.uid);
            if (landedSound.size < 12) (sh.s.end === 'wall' ? sfx.bonk : sh.s.hit ? (L.target.kind === 'pool' ? sfx.splash : sfx.hit) : sfx.thud)();
          }
        }
      }
      if (real < dur) raf = requestAnimationFrame(frame); else { raf = null; done(); }
    };
    raf = requestAnimationFrame(frame);
  }

  function showResults() {
    game.phase = 'results';
    const L = game.L, v = LV.view(L, 960, 480);
    if (!game.marked) { game.marked = true; for (const sh of game.shots) game.marks.push({ avatar: sh.p.avatar, x: sh.res.x, y: sh.res.y }); }
    // Tag the top three on the canvas.
    const top = game.shots.filter((s) => s.s.pts > 0).sort((a, b) => b.s.pts - a.s.pts).slice(0, 3);
    for (const sh of top) {
      const px = v.X(sh.res.x), py = v.Y(sh.res.y) - 64;
      ctx.font = '800 18px system-ui'; const label = `${sh.p.name} +${sh.s.pts}`, w = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#fff8e7'; ctx.fillRect(px - w / 2, py - 14, w, 28); ctx.lineWidth = 2; ctx.strokeStyle = '#1b1b1b'; ctx.strokeRect(px - w / 2, py - 14, w, 28);
      ctx.fillStyle = '#1b1b1b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, px, py);
    }
    const hits = game.shots.filter((s) => s.s.hit), walls = game.shots.filter((s) => s.s.end === 'wall').length;
    const rings = game.shots.filter((s) => s.s.ring).length;
    const head = hits.length ? `${hits.length === 1 ? '1 direct hit' : `${hits.length} direct hits`}! ${hits.slice(0, 6).map((s) => esc(s.p.avatar) + ' ' + esc(s.p.name)).join(', ')}${hits.length > 6 ? '…' : ''}`
      : 'No direct hits. Closest shot gets the bonus!';
    const extra = [walls ? `💥 ${walls} bonked into ${L.house ? 'the house' : 'the wall'}` : '', L.ring ? `🔥 ${rings} through the ring` : ''].filter(Boolean).join(' · ');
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
