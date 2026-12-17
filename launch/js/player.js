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
      <p class="status" style="margin:0 0 .65rem"><b>WASD</b> or left stick to drive · Mouse: click to lock it, then move to aim · Hold <b>Space</b>, click or <b>FIRE</b> to shoot</p>
      <div id="tankPad"></div>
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

    const ROLE = 'solo';
    const pad = window.TankPad.mount($('tankPad'), {
      role: ROLE,
      color: myColor,
      onChange: (s, urgent) => {
        curX = s.x; curY = s.y; curAim = s.a; fireSeq = s.f;
        pushInput(urgent);
      }
    });

    liveCleanups.push(() => {
      clearTimeout(pendingTimer);
      pad.destroy();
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
