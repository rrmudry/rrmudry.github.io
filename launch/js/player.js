// Launch Party phone / laptop player. Joins with a room code and nickname (anonymous Firebase sign-in),
// then writes only its own player document: name, picture and this round's shot (angle + power).
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const db = firebase.firestore(), auth = firebase.auth();
  const ROOMS = 'launch_rooms';
  const LV = window.LaunchLevels;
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
  let unsubRoom = null, unsubMe = null, shownKey = '', aim = { a: 45, p: 0.6 }, locked = false, history = { round: 0, shots: [] }, timerInt = null, joined = false;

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
    if (unsubRoom) unsubRoom(); if (unsubMe) unsubMe(); unsubRoom = unsubMe = null; joined = false; shownKey = '';
    clearInterval(staleInt); forget(); $('code').value = ''; room = null; history = { round: 0, shots: [] };
    clearInterval(timerInt); $('timerbar').classList.add('hidden');
    $('vIn').classList.add('hidden'); $('vJoin').classList.remove('hidden'); $('joinErr').textContent = msg;
  }

  // ---------- screens ----------
  const screen = (html) => { $('screen').innerHTML = html; };
  function render() {
    const key = `${room.status}|${room.phase}|${room.roundId}`;
    if (key === shownKey && room.phase !== 'leaderboard' && room.phase !== 'final') return;   // keep the aim pad steady
    shownKey = key;
    clearInterval(timerInt); $('timerbar').classList.add('hidden');
    if (room.status === 'closed' || room.phase === 'ended') {
      forget();
      screen('<div class="card"><h2>Thanks for playing!</h2><p class="status">The game is over.</p><button class="btn" id="btnNew">Join a new game</button></div>');
      $('btnNew').onclick = () => leave('');
      return;
    }
    if (room.phase === 'lobby') { screen('<div class="card"><h2>You\'re in!</h2><p class="qtext">Look at the big screen. The game starts soon.</p></div>'); return; }
    if (room.phase === 'aim') {
      locked = !!(me && me.shotRound === room.roundId);
      if (locked && me.shot) aim = { ...me.shot };
      if (history.round !== room.round) history = { round: room.round, shots: [] };
      startTimer(); aimScreen(); return;
    }
    if (room.phase === 'launch') { screen('<div class="card"><div class="readout">🚀</div><h2>Look up at the big screen!</h2></div>'); return; }
    if (room.phase === 'results') {
      const r = (room.results || {})[uid], L = room.level;
      if (history.round !== room.round) history = { round: room.round, shots: [] };
      if (r && me && me.shot && me.shotRound === room.roundId && !history.shots.some((h) => h.id === room.roundId)) {
        history.shots.push({ id: room.roundId, n: room.shot || history.shots.length + 1, a: me.shot.a, p: me.shot.p, x: r.x, y: r.y, hit: r.hit });
      }
      const more = room.shot && room.shot < room.shots;
      screen(`<div class="card">
        ${room.shots ? `<p class="status" style="margin:0">Shot ${room.shot} of ${room.shots}</p>` : ''}
        <div class="points ${r && r.pts ? '' : 'zero'}">${r && r.pts ? '+' + r.pts : '+0'}</div>
        <p class="qtext">${esc(LV.feedback(L, r))}${r && r.closest ? ' 🏅 Closest shot!' : ''}${r && r.ring ? ' 🔥 Through the ring!' : ''}</p>
        ${r ? `<canvas id="pad" style="width:100%"></canvas><p class="status">Your shot: ${Math.round(aim.a)}° at ${Math.round(aim.p * 100)}% power</p>` : ''}
        <p class="status">${more ? 'Same target next shot. Fix your aim!' : '💡 ' + esc(L.tip)}</p></div>`);
      if (r) drawPad(false);
      return;
    }
    if (room.phase === 'leaderboard' || room.phase === 'final') {
      const rank = (room.ranks || {})[uid], n = Object.keys(room.ranks || {}).length, score = (room.scores || {})[uid] || 0;
      screen(`<div class="card"><p class="status">${room.phase === 'final' ? 'Final rank' : 'Your rank'}</p>
        <div class="readout">${rank ? `#${rank}` : '—'}<span class="status"> of ${n}</span></div>
        <p class="qtext">${score} points</p>${room.phase === 'final' && rank === 1 ? '<p class="qtext">🏆 You won!</p>' : ''}</div>`);
    }
  }

  function startTimer() {
    const total = Math.max(1, room.endsAt - Date.now()), bar = $('timerbar');
    bar.classList.remove('hidden');
    const step = () => { const left = Math.max(0, room.endsAt - Date.now()); bar.firstElementChild.style.width = `${(left / total) * 100}%`; };
    step(); timerInt = setInterval(step, 250);
  }

  // ---------- aiming ----------
  const PAD_W = 340, PAD_H = 190;
  function aimScreen() {
    const L = room.level;
    const head = `<div class="card" style="text-align:left;padding:.7rem 1rem">
      <p class="status" style="text-align:left;margin:0">Round ${room.round} of ${room.total}${room.shots ? ` · <b>Shot ${room.shot} of ${room.shots}</b>` : ''}</p>
      <div class="qtext" style="font-size:1.35rem;font-weight:900">${esc(L.title)}</div>
      <div class="qtext">${esc(L.goal)} <button class="readaloud" id="btnRead">🔊</button></div></div>`;
    if (locked) {
      screen(`${head}<div class="card"><p class="status">Locked in!</p><canvas id="pad" style="width:100%;touch-action:none"></canvas>
        <p class="qtext">${Math.round(aim.a)}° at ${Math.round(aim.p * 100)}% power</p>
        <p class="status">Waiting for everyone to launch…</p><button class="btn ghost" id="btnChange">Change my aim</button></div>`);
      $('btnChange').onclick = () => { locked = false; aimScreen(); };
      drawPad();
    } else {
      screen(`${head}<div class="card" style="padding:.6rem">
        <canvas id="pad" style="width:100%;touch-action:none;cursor:crosshair"></canvas>
        <p class="status" style="margin:.3rem 0">${history.shots.length ? 'Your earlier shots are shown in gray. Adjust and try again!' : 'Drag on the picture to aim. Longer arrow = more power.'}</p>
        <div class="aimrow"><span>Angle</span><button data-d="a-">−</button><b id="aVal"></b><button data-d="a+">+</button></div>
        <div class="aimrow"><span>Power</span><button data-d="p-">−</button><b id="pVal"></b><button data-d="p+">+</button></div>
        <button class="btn" id="btnLock" style="margin-top:.6rem">Lock it in</button></div>`);
      const pad = $('pad');
      const toAim = (e) => {
        const r = pad.getBoundingClientRect(), v = LV.view(L, PAD_W, PAD_H);
        const x = (e.clientX - r.left) * (PAD_W / r.width), y = (e.clientY - r.top) * (PAD_H / r.height);
        const dx = x - v.X(0), dy = v.gy - y;
        aim.a = Math.round(Math.min(85, Math.max(5, Math.atan2(dy, Math.max(dx, 0.01)) * 180 / Math.PI)));
        aim.p = Math.round(Math.min(1, Math.max(0.1, Math.hypot(dx, dy) / (PAD_W * 0.8))) * 100) / 100;
        drawPad();
      };
      let dragging = false;
      pad.addEventListener('pointerdown', (e) => { dragging = true; pad.setPointerCapture(e.pointerId); toAim(e); });
      pad.addEventListener('pointermove', (e) => { if (dragging) toAim(e); });
      pad.addEventListener('pointerup', () => { dragging = false; });
      $('screen').querySelectorAll('.aimrow button').forEach((b) => {
        b.onclick = () => {
          const d = b.dataset.d;
          if (d === 'a-') aim.a = Math.max(5, aim.a - 1); if (d === 'a+') aim.a = Math.min(85, aim.a + 1);
          if (d === 'p-') aim.p = Math.max(0.1, Math.round((aim.p - 0.01) * 100) / 100); if (d === 'p+') aim.p = Math.min(1, Math.round((aim.p + 0.01) * 100) / 100);
          drawPad();
        };
      });
      $('btnLock').onclick = submit;
      drawPad();
    }
    $('btnRead').onclick = () => {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(`${L.title} ${L.goal}`));
    };
  }

  // Small level map: earlier shots at this target (gray arrow + numbered landing spot), the
  // start of the current aim's path as a dotted guide, and the aim arrow.
  function drawPad(guide = true) {
    const pad = $('pad'); if (!pad) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    pad.width = PAD_W * dpr; pad.height = PAD_H * dpr; pad.style.aspectRatio = `${PAD_W} / ${PAD_H}`;
    const c = pad.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = room.level, v = LV.drawLevel(c, L, PAD_W, PAD_H, 0, true);
    const arrow = (s, color, width) => {
      const len = s.p * PAD_W * 0.8, rad = s.a * Math.PI / 180, x0 = v.X(0), y0 = v.gy - 6;
      const x1 = x0 + Math.cos(rad) * len, y1 = y0 - Math.sin(rad) * len;
      c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = width; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.beginPath(); c.moveTo(x1, y1);
      c.lineTo(x1 - Math.cos(rad - 0.5) * 12, y1 + Math.sin(rad - 0.5) * 12); c.lineTo(x1 - Math.cos(rad + 0.5) * 12, y1 + Math.sin(rad + 0.5) * 12);
      c.closePath(); c.fill(); c.restore();
      return [x1, y1];
    };
    const tag = (n, x, y, fill) => {
      c.save(); c.beginPath(); c.arc(x, y, 8, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1b1b1b'; c.stroke();
      c.fillStyle = '#fff'; c.font = '800 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + 0.5); c.restore();
    };
    for (const h of history.shots) {
      const [ax, ay] = arrow(h, 'rgba(27,27,27,.22)', 3);
      tag(h.n, ax, ay, '#8a8478');
      const lx = Math.min(PAD_W - 8, Math.max(8, v.X(h.x))), ly = Math.max(8, v.Y(h.y) - 9);
      tag(h.n, lx, ly, h.hit ? '#2e9b4f' : '#d4472c');
    }
    if (guide) {
      // Only the first part of the path: enough to see the curve start, not where it lands.
      const path = LV.simulate(L, aim).path, n = Math.max(6, Math.floor(path.length * 0.4)), step = Math.max(2, Math.floor(n / 9));
      c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#1b1b1b'; c.lineWidth = 1.5;
      for (let i = step; i < n; i += step) { c.beginPath(); c.arc(v.X(path[i][0]), v.Y(path[i][1]), 3.2, 0, 7); c.fill(); c.stroke(); }
      c.restore();
    }
    arrow(aim, '#d4472c', 5);
    LV.emoji(c, me ? me.avatar : '🙂', v.X(0), v.gy - 16, 20);
    if ($('aVal')) { $('aVal').textContent = `${Math.round(aim.a)}°`; $('pVal').textContent = `${Math.round(aim.p * 100)}%`; }
  }

  async function submit() {
    if (Date.now() > room.endsAt + 1000) { screen('<div class="card"><h3>Time is up!</h3><p class="status">Watch the big screen.</p></div>'); return; }
    locked = true; aimScreen();
    try { await meRef.update({ shot: { a: aim.a, p: aim.p }, shotRound: room.roundId, shotAt: Date.now() }); }
    catch (e) { console.error(e); locked = false; aimScreen(); $('screen').insertAdjacentHTML('afterbegin', '<p class="err">That did not send. Try again.</p>'); }
  }
})();
