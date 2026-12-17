// Tank Royale big-screen projector host.
// Host (teacher account) owns tank_rooms/{code}; phones write only their own player doc and RTDB controls.
// firestore-audit: teacher-only
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const ENG = window.TankRoyaleEngine;
  const db = firebase.firestore(), auth = firebase.auth();
  const rtdb = typeof firebase.database === 'function' ? firebase.database() : null;
  try { if (db.settings) db.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (e) { /* already set */ }

  const ROOMS = 'tank_rooms';
  const LETTERS = 'ACDEFHJKMNPRTUVWXY';
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let user = null, code = null, roomRef = null, roomCreated = 0, unsubPlayers = null;
  let liveRef = null, liveAddedCb = null, liveChangedCb = null;
  let raf = null, heartbeat = null, autoNext = null;
  let players = {}; // uid -> { name, avatar, joinedAt, rolePref, bot }
  const bots = {};
  const seen = new Set();

  const BOT_NAMES = ['Bot Blitz', 'Bot Turbo', 'Bot Wobble', 'Bot Zippy', 'Bot Crash', 'Bot Pixel', 'Bot Rusty', 'Bot Sparky', 'Bot Noodle', 'Bot Gizmo', 'Bot Bolt'];
  const BOT_FACES = ['🤖', '👾', '🦾', '🛸', '⚙️', '🔩', '💾', '📡', '🕹️', '🧠', '🔧'];

  const game = {
    phase: 'gate',
    mode: 'solo', // 'solo' | 'coop'
    levels: [],
    idx: -1,
    roundId: 0,
    kicked: [],
    // Roster / scoring
    crews: [],          // persistent crew assignments for the current match
    shuffleOrder: [],   // uid order for co-op shuffling
    scores: {},         // solo: uid -> pts; coop: teamId -> pts
    prevRank: {},
    levelGain: {},
    results: {},
    L: null
  };

  // ---------- canvas + synthesized Web Audio ----------
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = 960 * dpr;
  canvas.height = 480 * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let soundOn = localStorage.getItem('tankRoyaleSound') !== 'off', actx = null;
  $('btnSound').textContent = soundOn ? '🔊' : '🔇';
  $('btnSound').onclick = () => {
    soundOn = !soundOn;
    localStorage.setItem('tankRoyaleSound', soundOn ? 'on' : 'off');
    $('btnSound').textContent = soundOn ? '🔊' : '🔇';
  };
  function beep(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur);
    } catch (e) { /* audio optional */ }
  }
  const sfx = {
    tick: () => beep(900, 0.04, 'square', 0.05),
    thud: () => beep(115, 0.14, 'triangle', 0.1, -60),
    bonk: () => beep(160, 0.22, 'square', 0.08, -85),
    countdown: () => beep(520, 0.14, 'triangle', 0.13),
    go: () => {
      beep(784, 0.12, 'triangle', 0.15);
      setTimeout(() => beep(1046, 0.25, 'triangle', 0.16), 95);
    },
    hit: () => {
      beep(660, 0.12, 'triangle', 0.1);
      setTimeout(() => beep(880, 0.12, 'triangle', 0.1), 90);
      setTimeout(() => beep(1320, 0.2, 'triangle', 0.1), 180);
    }
  };

  // ---------- UI helpers ----------
  const VIEWS = ['vGate', 'vLobby', 'vPlay', 'vBoard', 'vFinal'];
  const show = (v) => VIEWS.forEach((id) => $(id).classList.toggle('hidden', id !== v));
  function setBtn(id, cfg) {
    const b = $(id);
    if (!cfg) { b.classList.add('hidden'); b.onclick = null; return; }
    b.classList.remove('hidden'); b.textContent = cfg.label; b.disabled = !!cfg.disabled; b.onclick = cfg.onClick;
  }
  const footer = (status, main, alt) => { $('status').textContent = status || ''; setBtn('btnMain', main); setBtn('btnAlt', alt); };
  const chips = (round) => {
    const mc = $('modeChip');
    mc.classList.toggle('hidden', game.phase === 'gate');
    mc.classList.toggle('coop', game.mode === 'coop');
    mc.textContent = game.mode === 'coop' ? '🤝 Co-op Crew' : '⚔️ Solo Royale';
    $('roundChip').classList.toggle('hidden', !round);
    $('roundChip').textContent = round || '';
  };
  const stopLive = () => {
    cancelAnimationFrame(raf); raf = null;
    clearInterval(autoNext); autoNext = null;
    if (liveRef) {
      if (liveAddedCb) liveRef.off('child_added', liveAddedCb);
      if (liveChangedCb) liveRef.off('child_changed', liveChangedCb);
      liveRef.remove().catch(() => {});
      liveRef = null; liveAddedCb = null; liveChangedCb = null;
    }
  };
  const scheduleAutoNext = (sec, baseLabel, fn) => {
    clearInterval(autoNext);
    let left = sec;
    const btn = $('btnMain');
    if (btn) btn.textContent = `${baseLabel} (${left})`;
    autoNext = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(autoNext); autoNext = null;
        fn();
      } else if (btn) {
        btn.textContent = `${baseLabel} (${left})`;
      }
    }, 1000);
  };
  const update = (data) => {
    if (!roomRef) return;
    roomRef.update(data).catch((e) => { console.error(e); $('status').textContent = 'Connection problem: phones may be out of date.'; });
  };

  const humanList = () => Object.entries(players)
    .filter(([, p]) => !p.bot)
    .sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0));
  const botList = () => Object.entries(players)
    .filter(([, p]) => !!p.bot)
    .sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0));
  const allList = () => [...humanList(), ...botList()];

  // ---------- Co-op Crew Builder ----------
  function buildCrews(swapRoles = false) {
    const humans = humanList();
    const botEntries = botList();

    if (game.mode === 'solo') {
      return allList().map(([uid, p]) => ({
        id: uid,
        color: ENG.tankColor(uid),
        driverUid: p.bot ? null : uid,
        driverName: p.name,
        driverAvatar: p.avatar || '🙂',
        driverBot: !!p.bot,
        gunnerUid: p.bot ? null : uid,
        gunnerName: p.name,
        gunnerAvatar: p.avatar || '🙂',
        gunnerBot: !!p.bot,
        memberUids: p.bot ? [] : [uid],
        displayName: p.name
      }));
    }

    // Co-op mode: pair humans according to shuffleOrder (with role preference matching)
    const humanMap = new Map(humans);
    const orderedUids = [
      ...game.shuffleOrder.filter((u) => humanMap.has(u)),
      ...humans.map(([u]) => u).filter((u) => !game.shuffleOrder.includes(u))
    ];
    game.shuffleOrder = orderedUids;

    // Pair humans: match drivers with gunners first when possible, otherwise sequentially
    const driversPref = [];
    const gunnersPref = [];
    const anyPref = [];
    for (const u of orderedUids) {
      const pref = humanMap.get(u).rolePref || 'any';
      if (pref === 'driver') driversPref.push(u);
      else if (pref === 'gunner') gunnersPref.push(u);
      else anyPref.push(u);
    }

    const pairs = [];
    // 1) Match explicit driver + explicit gunner
    while (driversPref.length && gunnersPref.length) {
      pairs.push([driversPref.shift(), gunnersPref.shift()]);
    }
    // 2) Match remaining explicit drivers with 'any'
    while (driversPref.length && anyPref.length) {
      pairs.push([driversPref.shift(), anyPref.shift()]);
    }
    // 3) Match 'any' with remaining explicit gunners
    while (anyPref.length && gunnersPref.length) {
      pairs.push([anyPref.shift(), gunnersPref.shift()]);
    }
    // 4) Pair whatever remains
    const leftovers = [...driversPref, ...anyPref, ...gunnersPref];
    while (leftovers.length >= 2) {
      pairs.push([leftovers.shift(), leftovers.shift()]);
    }

    const crews = [];
    pairs.forEach(([uA, uB], idx) => {
      const pA = humanMap.get(uA);
      const pB = humanMap.get(uB);
      const driverUid = swapRoles ? uB : uA;
      const gunnerUid = swapRoles ? uA : uB;
      const dP = swapRoles ? pB : pA;
      const gP = swapRoles ? pA : pB;
      const teamId = `team-${[uA, uB].sort().join('_')}`;
      crews.push({
        id: teamId,
        color: ENG.tankColor(teamId + '-' + idx),
        driverUid,
        driverName: dP.name,
        driverAvatar: dP.avatar || '🙂',
        driverBot: false,
        gunnerUid,
        gunnerName: gP.name,
        gunnerAvatar: gP.avatar || '🙂',
        gunnerBot: false,
        memberUids: [uA, uB],
        displayName: `${pA.name} & ${pB.name}`
      });
    });

    // Odd human gets a Bot Co-Pilot!
    if (leftovers.length === 1) {
      const u = leftovers[0];
      const p = humanMap.get(u);
      const humanIsGunner = swapRoles ? (p.rolePref !== 'gunner') : (p.rolePref === 'gunner');
      const teamId = `team-${u}_bot`;
      crews.push({
        id: teamId,
        color: ENG.tankColor(teamId),
        driverUid: humanIsGunner ? null : u,
        driverName: humanIsGunner ? 'Bot Driver' : p.name,
        driverAvatar: humanIsGunner ? '🤖' : (p.avatar || '🙂'),
        driverBot: humanIsGunner,
        gunnerUid: humanIsGunner ? u : null,
        gunnerName: humanIsGunner ? p.name : 'Bot Gunner',
        gunnerAvatar: humanIsGunner ? (p.avatar || '🙂') : '🤖',
        gunnerBot: !humanIsGunner,
        memberUids: [u],
        displayName: `${p.name} + 🤖`
      });
    }

    // Add practice bots as full bot tanks
    botEntries.forEach(([uid, b]) => {
      crews.push({
        id: uid,
        color: ENG.tankColor(uid),
        driverUid: null,
        driverName: b.name,
        driverAvatar: b.avatar || '🤖',
        driverBot: true,
        gunnerUid: null,
        gunnerName: b.name,
        gunnerAvatar: b.avatar || '🤖',
        gunnerBot: true,
        memberUids: [],
        displayName: b.name
      });
    });

    return crews;
  }

  // Build uid -> assignment map for Firestore room doc so every phone knows its color, role & partner
  function buildTeamMap(crews) {
    const map = {};
    for (const c of crews) {
      if (game.mode === 'solo') {
        if (c.driverUid) {
          map[c.driverUid] = {
            teamId: c.id,
            role: 'solo',
            color: c.color,
            teamName: c.displayName,
            partnerName: null,
            partnerAvatar: null
          };
        }
      } else {
        if (c.driverUid) {
          map[c.driverUid] = {
            teamId: c.id,
            role: 'driver',
            color: c.color,
            teamName: c.displayName,
            partnerName: c.gunnerName,
            partnerAvatar: c.gunnerAvatar
          };
        }
        if (c.gunnerUid) {
          map[c.gunnerUid] = {
            teamId: c.id,
            role: 'gunner',
            color: c.color,
            teamName: c.displayName,
            partnerName: c.driverName,
            partnerAvatar: c.driverAvatar
          };
        }
      }
    }
    return map;
  }

  // ---------- Auth ----------
  auth.onAuthStateChanged((u) => {
    user = u;
    if (u && !u.isAnonymous && u.email) start();
    else { show('vGate'); chips(); footer('Host this on the projector computer.'); }
  });
  $('btnSignIn').onclick = async () => {
    $('gateErr').textContent = '';
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await auth.signInWithPopup(provider); } catch (e) {
      if (e && e.code !== 'auth/popup-closed-by-user') $('gateErr').textContent = 'Sign-in did not finish. Try again.';
    }
  };

  // ---------- Room lifecycle ----------
  async function start() {
    if (code) return;
    footer('Setting up a room…');
    try {
      const saved = JSON.parse(sessionStorage.getItem('tankRoyaleHost') || 'null');
      if (saved) {
        const s = await db.collection(ROOMS).doc(saved.code).get();
        if (s.exists && s.data().status === 'open' && s.data().host === user.uid) {
          code = saved.code; roomRef = s.ref; roomCreated = s.data().created;
          game.kicked = s.data().kicked || [];
          game.mode = s.data().mode === 'coop' ? 'coop' : 'solo';
        }
      }
      for (let i = 0; !code && i < 8; i++) {
        const c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
        const ref = db.collection(ROOMS).doc(c), s = await ref.get();
        if (s.exists && s.data().status === 'open' && Date.now() - (s.data().created || 0) < 12 * 3600e3) continue;
        roomCreated = Date.now();
        await ref.set({
          status: 'open',
          phase: 'lobby',
          mode: 'solo',
          created: roomCreated,
          alive: Date.now(),
          host: user.uid,
          round: 0,
          total: 0,
          roundId: 0,
          countdownEndsAt: 0,
          level: null,
          teams: {},
          results: {},
          scores: {},
          ranks: {},
          kicked: []
        });
        code = c; roomRef = ref;
      }
    } catch (e) {
      console.error(e); code = null; show('vGate');
      $('gateErr').textContent = "This account can't host a game. Sign in with the teacher account.";
      return;
    }
    if (!code) { $('gateErr').textContent = 'Could not make a room. Reload and try again.'; return; }
    sessionStorage.setItem('tankRoyaleHost', JSON.stringify({ code }));

    // Close any older rooms left open by this teacher
    db.collection(ROOMS).where('host', '==', user.uid).where('status', '==', 'open').get().then((q) => {
      q.docs.forEach((d) => { if (d.id !== code) d.ref.update({ status: 'closed', phase: 'ended' }).catch(console.error); });
    }).catch(console.error);

    update({ alive: Date.now() });
    heartbeat = setInterval(() => update({ alive: Date.now() }), 30e3);
    $('code').textContent = code;
    $('codeSmall').textContent = code;
    $('joinHint').classList.remove('hidden');

    unsubPlayers = roomRef.collection('players').onSnapshot((snap) => {
      const next = {};
      snap.docs.forEach((d) => {
        const p = d.data();
        if (!game.kicked.includes(d.id) && (p.joinedAt || 0) >= roomCreated - 60e3) next[d.id] = p;
      });
      players = { ...next, ...bots };
      if (game.phase === 'lobby') renderLobby();
    }, (e) => {
      console.error(e);
      $('status').textContent = 'Lost connection to players. Reload the page.';
    });

    toLobby();
  }

  function kick(uid) {
    const p = players[uid]; if (!p) return;
    if (bots[uid]) { delete bots[uid]; delete players[uid]; if (game.phase === 'lobby') renderLobby(); return; }
    if (!confirm(`Remove ${p.name} from the game?`)) return;
    game.kicked.push(uid);
    delete players[uid];
    game.shuffleOrder = game.shuffleOrder.filter((x) => x !== uid);
    update({ kicked: game.kicked });
    roomRef.collection('players').doc(uid).delete().catch(console.error);
    if (game.phase === 'lobby') renderLobby();
  }
  function clearKicked() {
    if (!game.kicked.length) return;
    if (!confirm('Let removed players rejoin with a new name?')) return;
    game.kicked = [];
    update({ kicked: [] });
    renderLobby();
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-kick-uid]');
    if (c) kick(c.dataset.kickUid);
    const u = e.target.closest('.pchip.unkick-all');
    if (u) clearKicked();
  });

  async function newRoom() {
    if (!confirm('Make a new room code? Everyone will need to join again.')) return;
    stopLive(); clearInterval(heartbeat);
    try { await roomRef.update({ status: 'closed', phase: 'ended' }); } catch (e) { console.error(e); }
    if (unsubPlayers) unsubPlayers();
    sessionStorage.removeItem('tankRoyaleHost');
    code = null; roomRef = null; players = {}; seen.clear(); game.kicked = []; game.shuffleOrder = [];
    $('code').textContent = '····';
    start();
  }

  // ---------- Lobby ----------
  function setMode(m) {
    game.mode = m === 'coop' ? 'coop' : 'solo';
    $('btnModeSolo').classList.toggle('on', game.mode === 'solo');
    $('btnModeCoop').classList.toggle('on', game.mode === 'coop');
    $('btnShuffle').classList.toggle('hidden', game.mode !== 'coop');
    $('swapWrap').classList.toggle('hidden', game.mode !== 'coop');
    chips();
    if (game.phase === 'lobby') renderLobby();
  }
  $('btnModeSolo').onclick = () => setMode('solo');
  $('btnModeCoop').onclick = () => setMode('coop');
  $('btnShuffle').onclick = () => {
    const uids = humanList().map(([u]) => u);
    for (let i = uids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [uids[i], uids[j]] = [uids[j], uids[i]];
    }
    game.shuffleOrder = uids;
    renderLobby();
  };

  function setBots(n) {
    Object.keys(bots).forEach((k) => { delete bots[k]; delete players[k]; });
    for (let i = 0; i < n; i++) {
      bots['bot-' + i] = { name: BOT_NAMES[i], avatar: BOT_FACES[i], joinedAt: Date.now() + i, bot: true };
    }
    Object.assign(players, bots);
    if (game.phase === 'lobby') renderLobby();
  }
  $('setBots').onchange = () => setBots(Number($('setBots').value));

  function toLobby() {
    stopLive();
    game.phase = 'lobby';
    show('vLobby');
    setMode(game.mode);
    update({ phase: 'lobby', mode: game.mode, level: null, results: {}, countdownEndsAt: 0 });
    renderLobby();
  }

  function renderLobby() {
    const list = allList();
    const humans = humanList();
    const crews = buildCrews(false);
    const teamMap = buildTeamMap(crews);

    // Sync mode & preview teams to phones so students see their Co-op partner & role immediately!
    update({ mode: game.mode, teams: teamMap });

    if (game.mode === 'solo') {
      $('lobbyPlayers').classList.remove('hidden');
      $('lobbyTeams').classList.add('hidden');
      $('lobbyPlayers').innerHTML = list.map(([uid, p]) => {
        const pop = seen.has(uid) ? '' : ' pop';
        return `<span class="pchip kickable${pop}" data-kick-uid="${uid}"><span class="av">${esc(p.avatar || '🙂')}</span>${esc(p.name)}</span>`;
      }).join('');
      list.forEach(([uid]) => seen.add(uid));
      $('lobbyCount').textContent = list.length
        ? `${list.length} tank${list.length > 1 ? 's' : ''} ready (${humans.length} player${humans.length === 1 ? '' : 's'})`
        : 'Waiting for players…';
    } else {
      $('lobbyPlayers').classList.add('hidden');
      $('lobbyTeams').classList.remove('hidden');
      $('lobbyTeams').innerHTML = crews.map((c) => {
        const dKick = c.driverUid ? `class="rolepill driver kickable" data-kick-uid="${c.driverUid}" title="Click to remove"` : 'class="rolepill driver"';
        const gKick = c.gunnerUid ? `class="rolepill gunner kickable" data-kick-uid="${c.gunnerUid}" title="Click to remove"` : 'class="rolepill gunner"';
        if (c.driverBot && c.gunnerBot) {
          return `<div class="teamcard" style="opacity:.82"><span class="teamdot" style="background:${c.color}"></span><span class="rolepill kickable" data-kick-uid="${c.id}">🤖 ${esc(c.driverName)}</span></div>`;
        }
        return `<div class="teamcard">
          <span class="teamdot" style="background:${c.color}"></span>
          <span ${dKick}>🚗 ${esc(c.driverAvatar)} ${esc(c.driverName)}</span>
          <span class="plus">+</span>
          <span ${gKick}>🎯 ${esc(c.gunnerAvatar)} ${esc(c.gunnerName)}</span>
        </div>`;
      }).join('');
      list.forEach(([uid]) => seen.add(uid));
      const humanCrews = crews.filter((c) => !c.driverBot || !c.gunnerBot).length;
      $('lobbyCount').textContent = crews.length
        ? `${crews.length} tank${crews.length > 1 ? 's' : ''} ready (${humanCrews} player crew${humanCrews === 1 ? '' : 's'} · ${humans.length} player${humans.length === 1 ? '' : 's'})`
        : 'Waiting for players…';
    }

    const n = game.kicked.length;
    $('lobbyRemoved').innerHTML = n
      ? `<span class="status">${n} removed</span> <span class="pchip unkick-all waiting" title="Allow removed players to rejoin">Clear removed list</span>`
      : '';

    footer(
      game.mode === 'coop' ? 'Click any player pill to remove them, or Shuffle Teams to remix partners.' : 'Click a player name to remove them.',
      { label: 'Start Tank Royale!', disabled: crews.length < 1, onClick: startGame },
      { label: 'New room code', onClick: newRoom }
    );
  }

  // ---------- Start Match & Rounds ----------
  function startGame() {
    const rounds = Number($('setRounds').value) || 3;
    const mapPick = $('setMap').value || '';
    game.levels = ENG.planArenas(rounds, mapPick);
    game.idx = -1;
    game.scores = {};
    game.prevRank = {};
    game.results = {};
    nextRound();
  }

  function rankScores(scores, keys) {
    const ids = [...keys].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
    const out = {};
    ids.forEach((id, i) => { out[id] = i + 1; });
    return out;
  }

  function nextRound() {
    game.idx++;
    game.L = game.levels[game.idx];
    game.levelGain = {};
    const swap = game.mode === 'coop' && $('chkSwapRoles').checked && (game.idx % 2 === 1);
    game.crews = buildCrews(swap);
    game.prevRank = rankScores(game.scores, game.crews.map((c) => c.id));
    startLiveRound();
  }

  function startLiveRound() {
    stopLive();
    const L = game.L;
    game.phase = 'live';
    game.roundId = Date.now();
    game.results = {};

    const countdownSec = 3.0;
    const countdownEndsAt = Date.now() + countdownSec * 1000;
    const teamMap = buildTeamMap(game.crews);
    const match = ENG.createMatch(L, game.crews, { mode: game.mode, countdownSec }, sfx);

    show('vPlay');
    chips(`Round ${game.idx + 1} of ${game.levels.length}`);
    $('prompt').innerHTML = `🛡️ ${esc(L.title)} <span style="font-weight:600;color:#475569">${esc(L.goal)}</span>`;
    $('below').innerHTML = game.mode === 'coop'
      ? `<div class="counter">🤝 Co-op Crew: <b>🚗 Driver</b> steers hull · <b>🎯 Shooter</b> aims turret &amp; fires!</div>`
      : `<div class="counter">🛡️ Drive on your phone or Chromebook (WASD + Mouse / Space) — Last tank standing wins!</div>`;

    if (rtdb && code) {
      liveRef = rtdb.ref('tank_live/' + code);
      liveRef.remove().catch(() => {});
      liveAddedCb = liveRef.on('child_added', (snap) => match.setInput(snap.key, snap.val()));
      liveChangedCb = liveRef.on('child_changed', (snap) => match.setInput(snap.key, snap.val()));
    }

    update({
      phase: 'live',
      mode: game.mode,
      round: game.idx + 1,
      total: game.levels.length,
      roundId: game.roundId,
      countdownEndsAt,
      level: L,
      teams: teamMap,
      results: {}
    });

    const finishLive = () => {
      if (game.phase !== 'live') return;
      stopLive();
      const { results, crewResults, champ } = match.getResults();
      game.results = results;

      // Accumulate crew scores
      const playerScores = {};
      for (const cr of crewResults) {
        game.scores[cr.tankId] = (game.scores[cr.tankId] || 0) + cr.pts;
        game.levelGain[cr.tankId] = cr.pts;
        for (const uid of cr.memberUids) {
          playerScores[uid] = game.scores[cr.tankId];
        }
      }

      game.phase = 'results';
      update({
        phase: 'results',
        results: game.results,
        scores: playerScores
      });

      match.draw(ctx);
      sfx.hit();
      const champLabel = champ
        ? (game.mode === 'coop'
          ? `🏆 Winning Crew: 🚗 ${esc(champ.driverName)} + 🎯 ${esc(champ.gunnerName)} (${champ.kills} blast${champ.kills === 1 ? '' : 's'})!`
          : `🏆 Champion: ${esc(champ.driverAvatar)} ${esc(champ.driverName)} (${champ.kills} blast${champ.kills === 1 ? '' : 's'})!`)
        : 'Battle over!';
      $('below').innerHTML = `<div class="counter">${champLabel}</div><div class="status" style="font-size:1.15rem;color:#0f172a">💡 ${esc(L.tip)}</div>`;

      const last = game.idx >= game.levels.length - 1;
      const nextAction = last ? toFinal : toBoard;
      const nextLabel = last ? 'Final Results' : 'Leaderboard';
      footer('', { label: nextLabel, onClick: nextAction });
      scheduleAutoNext(3, nextLabel, nextAction);
    };

    footer('3-second countdown active — everyone find your tank!', { label: 'End round now', onClick: finishLive });

    let announcedLive = false;
    let prev = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      match.step(dt);
      match.draw(ctx);
      if (!announcedLive && !match.isCountingDown()) {
        announcedLive = true;
        $('status').textContent = game.mode === 'coop' ? 'LIVE! Drivers & Shooters are battling!' : 'LIVE! Tanks are battling!';
      }
      if (match.isEnded()) { finishLive(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  // ---------- Leaderboard & Final Podium ----------
  function getRankedCrews() {
    const keys = game.crews.map((c) => c.id);
    const now = rankScores(game.scores, keys);
    const ordered = [...game.crews].sort((a, b) => now[a.id] - now[b.id]);
    const playerRanks = {};
    const playerScores = {};
    ordered.forEach((c) => {
      for (const uid of c.memberUids) {
        playerRanks[uid] = now[c.id];
        playerScores[uid] = game.scores[c.id] || 0;
      }
    });
    return { now, ordered, playerRanks, playerScores, totalUnits: ordered.length };
  }

  function boardRows(crewsSlice, now, showGain) {
    return crewsSlice.map((c) => {
      const r = now[c.id];
      const mv = game.idx > 0 && game.prevRank[c.id] ? game.prevRank[c.id] - r : 0;
      const g = game.levelGain ? game.levelGain[c.id] : 0;
      const icon = `<span class="teamdot" style="display:inline-block;background:${c.color}"></span>`;
      const nameHtml = game.mode === 'coop'
        ? `<span>${esc(c.displayName)}</span>`
        : `<span>${esc(c.driverAvatar)} ${esc(c.driverName)}</span>`;
      return `<div class="row ${r === 1 ? 'first' : ''}">
        <span>${r}</span>
        <span>${icon}</span>
        ${nameHtml}
        <span class="gain">${showGain && g ? '+' + g : ''}</span>
        <span>${game.scores[c.id] || 0} <span class="move">${mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : ''}</span></span>
      </div>`;
    }).join('');
  }

  function toBoard() {
    stopLive();
    game.phase = 'leaderboard';
    show('vBoard');
    chips(`After Round ${game.idx + 1} of ${game.levels.length}`);
    const { now, ordered, playerRanks, playerScores, totalUnits } = getRankedCrews();
    $('boardTitle').textContent = game.mode === 'coop' ? 'Crew Leaderboard' : 'Leaderboard';
    $('board').innerHTML = boardRows(ordered.slice(0, 8), now, true)
      + (ordered.length > 8 ? `<div class="status">…and ${ordered.length - 8} more. Check your phone for your rank.</div>` : '');
    update({ phase: 'leaderboard', scores: playerScores, ranks: playerRanks, totalUnits });

    const swapMsg = game.mode === 'coop' && $('chkSwapRoles').checked
      ? 'Next round in 8s — Driver & Shooter will SWAP roles!'
      : 'Next round starting automatically in 8s…';
    footer(
      swapMsg,
      { label: 'Next Round', onClick: nextRound },
      { label: 'End game now', onClick: toFinal }
    );
    scheduleAutoNext(8, 'Next Round', nextRound);
  }

  function toFinal() {
    stopLive();
    game.phase = 'final';
    show('vFinal');
    chips('Final');
    const { now, ordered, playerRanks, playerScores, totalUnits } = getRankedCrews();
    const step = (c, cls, place) => {
      if (!c) return '';
      const av = game.mode === 'coop' ? `${esc(c.driverAvatar)}${esc(c.gunnerAvatar)}` : esc(c.driverAvatar);
      return `<div class="step ${cls}">
        <div class="av">${av}</div>
        <div style="font-size:1.35rem;line-height:1.2">${esc(c.displayName)}</div>
        <div style="font-size:2rem;margin-top:.2rem">${place}</div>
        <div style="font-size:1.35rem">${game.scores[c.id] || 0} pts</div>
      </div>`;
    };
    $('podium').innerHTML = step(ordered[1], 'p2', '2nd') + step(ordered[0], 'p1', '1st') + step(ordered[2], 'p3', '3rd');
    $('finalRest').innerHTML = boardRows(ordered.slice(3, 8), now, false);
    update({ phase: 'final', scores: playerScores, ranks: playerRanks, totalUnits });
    sfx.hit();
    footer(
      '',
      { label: 'Play Again', onClick: () => { game.scores = {}; update({ scores: {} }); toLobby(); } },
      { label: 'Close Room', onClick: endGame }
    );
  }

  function endGame() {
    stopLive();
    game.phase = 'ended';
    clearInterval(heartbeat);
    update({ status: 'closed', phase: 'ended' });
    if (unsubPlayers) unsubPlayers();
    sessionStorage.removeItem('tankRoyaleHost');
    $('joinHint').classList.add('hidden');
    footer('The room is closed. Phones show "Thanks for playing".', { label: 'New Room', onClick: () => location.reload() });
  }
})();
