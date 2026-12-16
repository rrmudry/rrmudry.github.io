// Launch Party phone / laptop player. Joins with a room code and nickname (anonymous Firebase sign-in),
// then writes only its own player document: name, picture and this round's shot (angle + power).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const db = firebase.firestore(), auth = firebase.auth();
  const rtdb = typeof firebase.database === 'function' ? firebase.database() : null;
  let liveCleanups = [];
  const stopLiveController = () => {
    liveCleanups.forEach((fn) => { try { fn(); } catch (e) {} });
    liveCleanups = [];
  };
  const ROOMS = 'launch_rooms';
  const GAMES = window.LaunchGames;
  const AVATARS = ['🚀', '🍎', '⚽', '🎢', '🧲', '🔋', '🌙', '⚡', '🛹', '🏀', '🎯', '🪐', '🦖', '🐙', '🦊', '🐢', '🌋', '🎸'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (h) => h.replace(/<[^>]+>/g, '');

  // Nickname filter (lists are base64 so the words don't sit in plain text). The teacher can also remove any name.
  const PART = atob('ZnVjayxzaGl0LGJpdGNoLGN1bnQsbmlnZyx3aG9yZSxyZXRhcmQscG9ybixkaWxkbyxqaXp6LG1vbGVzdCxwZWRvLGhpdGxlcixuYXppLHB1c3N5LHBlbmlzLHZhZ2luYSxzbHV0LGtpbGx5b3Vyc2VsZixhc3Nob2xlLGR1bWJhc3MsZmF0YXNzLGJhZGFzcw==').split(',');
  const WORD = atob('YXNzLGRhbW4saGVsbCxjcmFwLHRpdHMsY3VtLHNleCxhbmFsLGRpY2ssY29jayxib29iLGJvb2JzLGZhZyxra2ssa3lzLHJhcGUsc3VpY2lkZSxzZXh5LGJ1dHQscG9vcCxkaWNrcyxiYWxscw==').split(',');
  function badName(name) {
    const low = name.toLowerCase().replace(/[0@4]/g, (c) => ({ 0: 'o', '@': 'a', 4: 'a' }[c])).replace(/1|!/g, 'i').replace(/3/g, 'e').replace(/5|\$/g, 's');
    const squashed = low.replace(/[^a-z]/g, ''), words = low.split(/[^a-z]+/);
    return PART.some((w) => squashed.includes(w)) || WORD.some((w) => words.includes(w));
  }

  const saved = JSON.parse(localStorage.getItem('launchPlayer') || '{}');
  const params = new URLSearchParams(location.search);
  let avatar = saved.avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)];
  let uid = null, code = null, roomRef = null, meRef = null, room = null, me = null;
  let unsubRoom = null, unsubMe = null, shownKey = '', aim = { a: 45, p: 0.6 }, locked = false, history = { round: 0, shots: [], trails: [] }, timerInt = null, joined = false;

  // ---------- join form ----------
  $('code').value = (params.get('code') || '').toUpperCase();   // never pre-fill an old game's code
  $('name').value = saved.name || '';
  $('avatars').innerHTML = AVATARS.map((a) => `<button type="button" data-a="${a}" class="${a === avatar ? 'on' : ''}" aria-label="picture ${a}">${a}</button>`).join('');
  $('avatars').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    avatar = b.dataset.a; [...$('avatars').children].forEach((x) => x.classList.toggle('on', x === b));
  };
  $('code').oninput = () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); };
  $('btnJoin').onclick = join;
  $('btnLeave').onclick = () => { if (confirm('Leave this game?')) { const ref = meRef; leave(''); if (ref) ref.delete().catch(() => {}); } };
  $('name').onkeydown = (e) => { if (e.key === 'Enter') join(); };

  async function ensureUser() {
    if (auth.currentUser) return auth.currentUser;
    const r = await auth.signInAnonymously(); return r.user;
  }

  async function join() {
    const c = $('code').value.trim().toUpperCase(), name = $('name').value.trim().replace(/\s+/g, ' ');
    const err = $('joinErr'); err.textContent = '';
    if (!/^[A-Z]{4}$/.test(c)) { err.textContent = 'Type the 4-letter code from the big screen.'; return; }
    if (!name) { err.textContent = 'Type a nickname.'; return; }
    if (badName(name)) { err.textContent = 'Pick a different nickname.'; return; }
    $('btnJoin').disabled = true;
    try {
      const u = await ensureUser(); uid = u.uid;
      const ref = db.collection(ROOMS).doc(c), snap = await ref.get();
      if (!snap.exists || snap.data().status !== 'open') { err.textContent = `No game with code ${c} right now. Check the big screen.`; return; }
      if ((snap.data().kicked || []).includes(uid)) { err.textContent = 'You were removed from this game.'; return; }
      await ref.collection('players').doc(uid).set({ name, avatar, joinedAt: Date.now(), shot: null, shotRound: 0, shotAt: 0 });
      localStorage.setItem('launchPlayer', JSON.stringify({ code: c, name, avatar }));
      enter(c);
    } catch (e) {
      console.error(e); err.textContent = 'Could not join. Check your internet and try again.';
    } finally { $('btnJoin').disabled = false; }
  }

  // Coming back after a reload: rejoin automatically if this browser is still in that room.
  auth.onAuthStateChanged(async (u) => {
    if (!u || joined || !saved.code) return;
    try {
      const ref = db.collection(ROOMS).doc(saved.code);
      const [r, p] = await Promise.all([ref.get(), ref.collection('players').doc(u.uid).get()]);
      if (r.exists && r.data().status === 'open' && p.exists && Date.now() - (r.data().alive || 0) < 5 * 60e3) { uid = u.uid; enter(saved.code); }
      else forget();
    } catch (e) { /* stay on the join form */ }
  });

  // Drop the saved room (keep the nickname and picture) so a finished game never traps this phone.
  function forget() {
    const keep = JSON.parse(localStorage.getItem('launchPlayer') || '{}');
    delete keep.code; localStorage.setItem('launchPlayer', JSON.stringify(keep));
  }
  // The projector updates "alive" every 30 s. If no update arrives for 100 s, the game screen was closed.
  let aliveSeen = 0, aliveAt = 0, staleInt = null;
  function enter(c) {
    joined = true; aliveSeen = 0; aliveAt = Date.now();
    clearInterval(staleInt);
    staleInt = setInterval(() => { if (joined && room && room.status === 'open' && Date.now() - aliveAt > 100e3) leave('The game on the big screen stopped. Type the new code to join again.'); }, 10e3); code = c; roomRef = db.collection(ROOMS).doc(c); meRef = roomRef.collection('players').doc(uid);
    $('vJoin').classList.add('hidden'); $('vIn').classList.remove('hidden');
    unsubMe = meRef.onSnapshot((s) => {
      if (!s.exists) { leave('The teacher removed you from the game.'); return; }
      me = s.data();
      $('me').innerHTML = `<span class="av">${esc(me.avatar)}</span>${esc(me.name)}`;
    });
    unsubRoom = roomRef.onSnapshot((s) => {
      if (!s.exists) { leave('That game is over.'); return; }
      room = s.data();
      if (room.alive !== aliveSeen) { aliveSeen = room.alive; aliveAt = Date.now(); }
      if ((room.kicked || []).includes(uid)) { leave('The teacher removed you from the game.'); return; }
      render();
    });
  }
  function leave(msg) {
    stopLiveController();
    if (unsubRoom) unsubRoom(); if (unsubMe) unsubMe(); unsubRoom = unsubMe = null; joined = false; shownKey = '';
    clearInterval(staleInt); forget(); $('code').value = ''; room = null; history = { round: 0, shots: [], trails: [] };
    clearInterval(timerInt); $('timerbar').classList.add('hidden');
    $('vIn').classList.add('hidden'); $('vJoin').classList.remove('hidden'); $('joinErr').textContent = msg;
  }

  // ---------- screens ----------
  const screen = (html) => { $('screen').innerHTML = html; };
  function render() {
    const key = `${room.status}|${room.phase}|${room.roundId}|${room.round}`;
    if (key === shownKey && room.phase !== 'leaderboard' && room.phase !== 'final') return;   // keep the aim pad steady
    shownKey = key;
    stopLiveController();
    clearInterval(timerInt); $('timerbar').classList.add('hidden');
    if (room.status === 'closed' || room.phase === 'ended') {
      forget();
      screen('<div class="card"><h2>Thanks for playing!</h2><p class="status">The game is over.</p><button class="btn" id="btnNew">Join a new game</button></div>');
      $('btnNew').onclick = () => leave('');
      return;
    }
    if (room.phase === 'lobby') { screen('<div class="card"><h2>You\'re in!</h2><p class="qtext">Look at the big screen. The game starts soon.</p></div>'); return; }
    if (room.phase === 'intro') { screen('<div class="card"><div class="readout">🎰</div><h2>Next game…</h2><p class="qtext">Look up at the big screen!</p></div>'); return; }
    if (room.phase === 'aim') {
      newLevel();
      locked = !!(me && me.shotRound === room.roundId);
      if (locked && me.shot) aim = { ...me.shot };
      startTimer(); aimScreen(); return;
    }
    if (room.phase === 'live') {
      liveTankScreen();
      return;
    }
    if (room.phase === 'launch') { screen(`<div class="card"><div class="readout">${G().icon}</div><h2>Look up at the big screen!</h2></div>`); return; }
    if (room.phase === 'results') {
      const r = (room.results || {})[uid], L = room.level;
      newLevel();
      if (r && me && me.shot && me.shotRound === room.roundId && !history.shots.some((h) => h.id === room.roundId)) {
        history.shots.push({ id: room.roundId, n: room.shot || history.shots.length + 1, a: me.shot.a, p: me.shot.p, x: r.x, y: r.y, hit: r.hit, landed: r.landed });
        history.trails.push(...(room.trail || []));
      }
      const more = room.shot && room.shot < room.shots;
      const isLive = L && L.live;
      screen(`<div class="card">
        ${room.shots && !isLive ? `<p class="status" style="margin:0">Shot ${room.shot} of ${room.shots}</p>` : ''}
        <div class="points ${r && r.pts ? '' : 'zero'}">${r && r.pts ? '+' + r.pts : '+0'}</div>
        <p class="qtext">${esc(G().feedback(L, r))}${r && r.closest ? ' 🏅 Closest!' : ''}${r && r.ring ? ' 🔥 Through the ring!' : ''}</p>
        ${r && !isLive ? `<canvas id="pad" style="width:100%"></canvas>${aimText() ? `<p class="status">Your shot: ${aimText()}</p>` : ''}` : ''}
        <p class="status">${more ? 'Same level next shot. Adjust!' : '💡 ' + esc(L.tip)}</p></div>`);
      if (r && !isLive) drawPad(false);
      return;
    }
    if (room.phase === 'leaderboard' || room.phase === 'final') {
      const rank = (room.ranks || {})[uid], n = Object.keys(room.ranks || {}).length, score = (room.scores || {})[uid] || 0;
      screen(`<div class="card"><p class="status">${room.phase === 'final' ? 'Final rank' : 'Your rank'}</p>
        <div class="readout">${rank ? `#${rank}` : '—'}<span class="status"> of ${n}</span></div>
        <p class="qtext">${score} points</p>${room.phase === 'final' && rank === 1 ? '<p class="qtext">🏆 You won!</p>' : ''}</div>`);
    }
  }
  const G = () => GAMES.type(room.level);
  // A new level (round): forget earlier shots, and start from this game's usual aim.
  function newLevel() {
    if (history.round === room.round) return;
    history = { round: room.round, shots: [], trails: [] };
    const keepK = aim.k;
    aim = G().defaultAim();
    if (aim.k !== undefined && keepK !== undefined) aim.k = keepK;   // remember your favourite top
  }
  const aimText = () => G().pad.rows.map((r) => `${r.label} ${r.fmt(aim[r.key])}`).join(', ');

  function startTimer() {
    const total = Math.max(1, room.endsAt - Date.now()), bar = $('timerbar');
    bar.classList.remove('hidden');
    const step = () => { const left = Math.max(0, room.endsAt - Date.now()); bar.firstElementChild.style.width = `${(left / total) * 100}%`; };
    step(); timerInt = setInterval(step, 250);
  }

  // ---------- live Tank Royale controller (RTDB) ----------
  function liveTankScreen() {
    const myColor = window.LaunchTanks ? window.LaunchTanks.tankColor(uid) : '#ef4444';
    screen(`<div class="card" style="padding:.85rem">
      <div style="display:flex;align-items:center;justify-content:center;gap:.55rem;margin-bottom:.35rem">
        <span style="display:inline-block;width:22px;height:22px;border-radius:50%;background:${myColor};border:2.5px solid #1b1b1b"></span>
        <b style="font-size:1.1rem">YOUR TANK</b>
      </div>
      <p class="status" style="margin:0 0 .65rem"><b>WASD</b> (or left stick) to drive · <b>Move Mouse</b> to aim turret · <b>Space</b> (or tap FIRE) to shoot!</p>
      <div style="display:flex;align-items:center;justify-content:space-around;gap:12px;margin:.4rem 0">
        <div id="tankStick" style="position:relative;width:144px;height:144px;border-radius:50%;background:#1e293b;border:4px solid ${myColor};touch-action:none;user-select:none;box-shadow:inset 0 0 18px rgba(0,0,0,.55)">
          <div id="tankKnob" style="position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:${myColor};border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.45);pointer-events:none"></div>
          <span style="position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:.65rem;font-weight:800;color:#94a3b8;pointer-events:none">DRIVE</span>
        </div>
        <div id="tankAimDial" style="position:relative;width:144px;height:144px;border-radius:50%;background:#0f172a;border:4px solid #fef08a;cursor:crosshair;touch-action:none;user-select:none;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 20px rgba(0,0,0,.6)">
          <div id="tankTurretNeedle" style="position:absolute;left:50%;top:50%;width:58px;height:10px;margin-top:-5px;transform-origin:0 50%;background:#fef08a;border-radius:0 6px 6px 0;box-shadow:0 0 10px rgba(254,240,138,.65);pointer-events:none"></div>
          <button type="button" id="btnTankFire" style="position:relative;z-index:2;width:72px;height:72px;border-radius:50%;border:3px solid #fef08a;background:linear-gradient(145deg,#ef4444,#b91c1c);color:#fff;font-size:.95rem;font-weight:900;cursor:pointer;box-shadow:0 4px 14px rgba(220,38,38,.55);touch-action:manipulation">
            🔥<br>FIRE
          </button>
          <span style="position:absolute;bottom:7px;left:0;right:0;text-align:center;font-size:.62rem;font-weight:800;color:#fde68a;pointer-events:none">AIM / CLICK</span>
        </div>
      </div>
    </div>`);

    const liveInputRef = rtdb && code && uid ? rtdb.ref(`launch_live/${code}/${uid}`) : null;
    let curX = 0, curY = 0, curAim = null, fireSeq = 0, lastSentAt = 0, pendingTimer = null;

    const pushInput = (force = false) => {
      if (!liveInputRef) return;
      const now = Date.now();
      const sendNow = () => {
        lastSentAt = Date.now();
        const payload = {
          x: Math.round(curX * 100) / 100,
          y: Math.round(curY * 100) / 100,
          f: fireSeq
        };
        if (curAim !== null) payload.a = Math.round(curAim * 100) / 100;
        liveInputRef.set(payload).catch(() => {});
      };
      if (force || now - lastSentAt >= 68) {
        clearTimeout(pendingTimer); pendingTimer = null;
        sendNow();
      } else if (!pendingTimer) {
        pendingTimer = setTimeout(() => { pendingTimer = null; sendNow(); }, 68 - (now - lastSentAt));
      }
    };

    const stick = $('tankStick');
    const knob = $('tankKnob');
    const aimDial = $('tankAimDial');
    const needle = $('tankTurretNeedle');
    const maxR = 44;
    let stickPtr = null;

    const updateKnob = (nx, ny) => {
      curX = nx; curY = ny;
      knob.style.transform = `translate(${nx * maxR}px, ${ny * maxR}px)`;
      pushInput(false);
    };

    const setTurretAim = (rad) => {
      curAim = rad;
      if (needle) needle.style.transform = `rotate(${rad}rad)`;
      pushInput(false);
    };

    const fromPointer = (e) => {
      const r = stick.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      const clamped = Math.min(maxR, d);
      const nx = d > 2 ? (dx / d) * (clamped / maxR) : 0;
      const ny = d > 2 ? (dy / d) * (clamped / maxR) : 0;
      updateKnob(nx, ny);
    };

    stick.addEventListener('pointerdown', (e) => {
      stickPtr = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      fromPointer(e);
    });
    stick.addEventListener('pointermove', (e) => {
      if (stickPtr === e.pointerId) fromPointer(e);
    });
    const releaseStick = (e) => {
      if (stickPtr === e.pointerId) {
        stickPtr = null;
        updateKnob(0, 0);
        pushInput(true);
      }
    };
    stick.addEventListener('pointerup', releaseStick);
    stick.addEventListener('pointercancel', releaseStick);

    const doFire = () => {
      fireSeq++;
      pushInput(true);
      const btn = $('btnTankFire');
      if (btn) {
        btn.style.transform = 'scale(0.90)';
        setTimeout(() => { if (btn) btn.style.transform = 'scale(1)'; }, 90);
      }
    };
    $('btnTankFire').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); doFire(); });

    // Mouse aiming anywhere on the page aims the turret relative to the Aim Dial center!
    const aimFromPoint = (clientX, clientY) => {
      if (!aimDial) return;
      const r = aimDial.getBoundingClientRect();
      const dx = clientX - (r.left + r.width / 2);
      const dy = clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > 8) {
        setTurretAim(Math.atan2(dy, dx));
      }
    };
    const onMouseMove = (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        aimFromPoint(e.clientX, e.clientY);
      }
    };
    const onMouseDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('#btnLeave, #tankStick, #btnTankFire')) return;
      aimFromPoint(e.clientX, e.clientY);
      doFire();
    };
    window.addEventListener('pointermove', onMouseMove);
    window.addEventListener('pointerdown', onMouseDown);

    // Touch dragging on the Aim Dial also aims the turret!
    let aimPtr = null;
    aimDial.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return; // handled by window onMouseDown
      aimFromPoint(e.clientX, e.clientY);
      aimPtr = e.pointerId;
      aimDial.setPointerCapture(e.pointerId);
    });
    aimDial.addEventListener('pointermove', (e) => {
      if (aimPtr === e.pointerId) aimFromPoint(e.clientX, e.clientY);
    });
    const releaseAim = (e) => { if (aimPtr === e.pointerId) aimPtr = null; };
    aimDial.addEventListener('pointerup', releaseAim);
    aimDial.addEventListener('pointercancel', releaseAim);

    // Chromebook / Desktop keyboard controls: WASD or Arrow keys to drive, Spacebar to shoot
    const keys = new Set();
    const syncKeys = () => {
      const kx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      const ky = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
      const len = Math.hypot(kx, ky);
      updateKnob(len ? kx / len : 0, len ? ky / len : 0);
    };
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); doFire(); return; }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        if (!keys.has(k)) { keys.add(k); syncKeys(); }
      }
    };
    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (keys.has(k)) { keys.delete(k); syncKeys(); }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    liveCleanups.push(() => {
      clearTimeout(pendingTimer);
      window.removeEventListener('pointermove', onMouseMove);
      window.removeEventListener('pointerdown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (liveInputRef) liveInputRef.set({ x: 0, y: 0, f: fireSeq }).catch(() => {});
    });
  }

  // ---------- aiming ----------
  const PAD_W = 340, PAD_H = 190;
  function aimScreen() {
    const L = room.level, pad_ = G().pad;
    const head = `<div class="card" style="text-align:left;padding:.7rem 1rem">
      <p class="status" style="text-align:left;margin:0">${G().icon} Round ${room.round} of ${room.total}${room.shots ? ` · <b>Shot ${room.shot} of ${room.shots}</b>` : ''}</p>
      <div class="qtext" style="font-size:1.35rem;font-weight:900">${esc(L.title)}</div>
      <div class="qtext">${esc(L.goal)} <button class="readaloud" id="btnRead">🔊</button></div></div>`;
    if (locked) {
      screen(`${head}<div class="card"><p class="status">Locked in!</p><canvas id="pad" style="width:100%;touch-action:none"></canvas>
        ${aimText() ? `<p class="qtext">${aimText()}</p>` : ''}
        ${G().pad.picks ? `<p class="qtext">${G().pad.picks.map((pk) => { const o = pk.opts[pk.get(aim)]; return `${o.icon} ${o.name}`; }).join(' · ')}</p>` : ''}
        <p class="status">Waiting for everyone…</p><button class="btn ghost" id="btnChange">Change my shot</button></div>`);
      $('btnChange').onclick = () => { locked = false; aimScreen(); };
      drawPad();
    } else {
      screen(`${head}<div class="card" style="padding:.6rem">
        <canvas id="pad" style="width:100%;touch-action:none;cursor:crosshair"></canvas>
        <p class="status" style="margin:.3rem 0">${history.shots.length ? 'Your earlier shots are numbered on the map. Adjust and try again!' : pad_.hint}</p>
        ${(pad_.picks || []).map((pk, i) => `<div class="pickrow"><span>${pk.label}</span>${pk.opts.map((o, j) => `<button type="button" data-pk="${i}" data-o="${j}" class="${pk.get(aim) === j ? 'on' : ''}"><span>${o.icon}</span>${o.name}</button>`).join('')}</div>
          <p class="pickdesc" id="pd${i}">${esc(pk.opts[pk.get(aim)].desc)}</p>`).join('')}
        ${pad_.rows.map((r, i) => `<div class="aimrow"><span>${r.label}</span><button data-r="${i}" data-d="-1">−</button><b id="row${i}"></b><button data-r="${i}" data-d="1">+</button></div>`).join('')}
        <button class="btn" id="btnLock" style="margin-top:.6rem">Lock it in</button></div>`);
      const pad = $('pad');
      const toAim = (e) => {
        const r = pad.getBoundingClientRect();
        pad_.input(L, (e.clientX - r.left) * (PAD_W / r.width), (e.clientY - r.top) * (PAD_H / r.height), PAD_W, PAD_H, aim);
        drawPad();
      };
      let dragging = false;
      pad.addEventListener('pointerdown', (e) => { dragging = true; pad.setPointerCapture(e.pointerId); toAim(e); });
      pad.addEventListener('pointermove', (e) => { if (dragging) toAim(e); });
      pad.addEventListener('pointerup', () => { dragging = false; });
      $('screen').querySelectorAll('.aimrow button').forEach((b) => {
        b.onclick = () => {
          const r = pad_.rows[Number(b.dataset.r)];
          aim[r.key] = Math.round(Math.min(r.max, Math.max(r.min, aim[r.key] + Number(b.dataset.d) * r.step)) * 100) / 100;
          drawPad();
        };
      });
      $('screen').querySelectorAll('.pickrow button').forEach((b) => {
        b.onclick = () => {
          const pk = pad_.picks[Number(b.dataset.pk)], j = Number(b.dataset.o);
          pk.set(aim, j);
          b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          $('pd' + b.dataset.pk).textContent = pk.opts[j].desc;
          drawPad();
        };
      });
      $('btnLock').onclick = submit;
      drawPad();
    }
    $('btnRead').onclick = () => {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(`${L.title} ${L.goal} ${pad_.hint}`));
    };
  }

  // The game's small map: earlier shots this level, plus the current aim.
  function drawPad(guide = true) {
    const pad = $('pad'); if (!pad) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    pad.width = PAD_W * dpr; pad.height = PAD_H * dpr; pad.style.aspectRatio = `${PAD_W} / ${PAD_H}`;
    const c = pad.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    G().pad.draw(c, room.level, PAD_W, PAD_H, { aim, history: history.shots, trails: history.trails, guide, avatar: me ? me.avatar : '🙂' });
    G().pad.rows.forEach((r, i) => { if ($('row' + i)) $('row' + i).textContent = r.fmt(aim[r.key]); });
  }

  async function submit() {
    if (Date.now() > room.endsAt + 1000) { screen('<div class="card"><h3>Time is up!</h3><p class="status">Watch the big screen.</p></div>'); return; }
    locked = true; aimScreen();
    try { await meRef.update({ shot: G().pad.picks ? { a: aim.a, p: aim.p, k: aim.k } : { a: aim.a, p: aim.p }, shotRound: room.roundId, shotAt: Date.now() }); }
    catch (e) { console.error(e); locked = false; aimScreen(); $('screen').insertAdjacentHTML('afterbegin', '<p class="err">That did not send. Try again.</p>'); }
  }
})();
