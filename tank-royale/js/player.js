// Tank Royale phone / Chromebook player controller.
// Joins tank_rooms/{code} anonymously, receives Solo or Co-op (Driver / Shooter) assignment,
// and streams ultra-lightweight controls { x, y, f, a? } over Firebase Realtime Database.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const db = firebase.firestore(), auth = firebase.auth();
  const rtdb = typeof firebase.database === 'function' ? firebase.database() : null;

  const ROOMS = 'tank_rooms';
  const AVATARS = ['🚀', '🦖', '🦊', '🐙', '⚡', '🔥', '🦈', '🐉', '🦅', '🐺', '🤖', '👾', '🎯', '💣', '🌋', '🎸', '🐢', '🦁'];
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Nickname filter
  const PART = atob('ZnVjayxzaGl0LGJpdGNoLGN1bnQsbmlnZyx3aG9yZSxyZXRhcmQscG9ybixkaWxkbyxqaXp6LG1vbGVzdCxwZWRvLGhpdGxlcixuYXppLHB1c3N5LHBlbmlzLHZhZ2luYSxzbHV0LGtpbGx5b3Vyc2VsZixhc3Nob2xlLGR1bWJhc3MsZmF0YXNzLGJhZGFzcw==').split(',');
  const WORD = atob('YXNzLGRhbW4saGVsbCxjcmFwLHRpdHMsY3VtLHNleCxhbmFsLGRpY2ssY29jayxib29iLGJvb2JzLGZhZyxra2ssa3lzLHJhcGUsc3VpY2lkZSxzZXh5LGJ1dHQscG9vcCxkaWNrcyxiYWxscw==').split(',');
  function badName(name) {
    const low = name.toLowerCase().replace(/[0@4]/g, (c) => ({ 0: 'o', '@': 'a', 4: 'a' }[c])).replace(/1|!/g, 'i').replace(/3/g, 'e').replace(/5|\$/g, 's');
    const squashed = low.replace(/[^a-z]/g, ''), words = low.split(/[^a-z]+/);
    return PART.some((w) => squashed.includes(w)) || WORD.some((w) => words.includes(w));
  }

  let liveCleanups = [];
  const stopLiveController = () => {
    liveCleanups.forEach((fn) => { try { fn(); } catch (e) {} });
    liveCleanups = [];
  };

  const saved = JSON.parse(localStorage.getItem('tankRoyalePlayer') || '{}');
  const params = new URLSearchParams(location.search);
  let avatar = saved.avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)];
  let rolePref = saved.rolePref || 'any';
  let uid = null, code = null, roomRef = null, meRef = null, room = null, me = null;
  let unsubRoom = null, unsubMe = null, shownKey = '', joined = false;

  // ---------- Join form ----------
  $('code').value = (params.get('code') || '').toUpperCase();
  $('name').value = saved.name || '';
  $('avatars').innerHTML = AVATARS.map((a) => `<button type="button" data-a="${a}" class="${a === avatar ? 'on' : ''}" aria-label="picture ${a}">${a}</button>`).join('');
  $('avatars').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    avatar = b.dataset.a;
    [...$('avatars').children].forEach((x) => x.classList.toggle('on', x === b));
  };
  [...$('rolePick').children].forEach((b) => b.classList.toggle('on', b.dataset.role === rolePref));
  $('rolePick').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    rolePref = b.dataset.role || 'any';
    [...$('rolePick').children].forEach((x) => x.classList.toggle('on', x === b));
  };
  $('code').oninput = () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); };
  $('btnJoin').onclick = join;
  let leaveArmedTimer = null;
  const resetLeaveBtn = () => {
    clearTimeout(leaveArmedTimer);
    leaveArmedTimer = null;
    const b = $('btnLeave');
    if (b) { b.classList.remove('armed'); b.textContent = 'Leave'; }
  };
  $('btnLeave').onclick = () => {
    const b = $('btnLeave');
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = 'Tap again to leave';
      clearTimeout(leaveArmedTimer);
      leaveArmedTimer = setTimeout(resetLeaveBtn, 3000);
      return;
    }
    resetLeaveBtn();
    const ref = meRef;
    leave('');
    if (ref) ref.delete().catch(() => {});
  };
  $('name').onkeydown = (e) => { if (e.key === 'Enter') join(); };

  async function ensureUser() {
    if (auth.currentUser) return auth.currentUser;
    const r = await auth.signInAnonymously();
    return r.user;
  }

  async function join() {
    const c = $('code').value.trim().toUpperCase();
    const name = $('name').value.trim().replace(/\s+/g, ' ');
    const err = $('joinErr');
    err.textContent = '';
    if (!/^[A-Z]{4}$/.test(c)) { err.textContent = 'Type the 4-letter code from the big screen.'; return; }
    if (!name) { err.textContent = 'Type a nickname.'; return; }
    if (badName(name)) { err.textContent = 'Pick a different nickname.'; return; }
    $('btnJoin').disabled = true;
    try {
      const u = await ensureUser(); uid = u.uid;
      const ref = db.collection(ROOMS).doc(c), snap = await ref.get();
      if (!snap.exists || snap.data().status !== 'open') { err.textContent = `No game with code ${c} right now. Check the big screen.`; return; }
      if ((snap.data().kicked || []).includes(uid)) { err.textContent = 'You were removed from this game.'; return; }
      await ref.collection('players').doc(uid).set({ name, avatar, joinedAt: Date.now(), rolePref });
      localStorage.setItem('tankRoyalePlayer', JSON.stringify({ code: c, name, avatar, rolePref }));
      enter(c);
    } catch (e) {
      console.error(e);
      err.textContent = 'Could not join. Check your internet and try again.';
    } finally { $('btnJoin').disabled = false; }
  }

  auth.onAuthStateChanged(async (u) => {
    if (!u || joined || !saved.code) return;
    try {
      const ref = db.collection(ROOMS).doc(saved.code);
      const [r, p] = await Promise.all([ref.get(), ref.collection('players').doc(u.uid).get()]);
      if (r.exists && r.data().status === 'open' && p.exists && Date.now() - (r.data().alive || 0) < 5 * 60e3) {
        uid = u.uid; enter(saved.code);
      } else forget();
    } catch (e) { /* stay on join form */ }
  });

  function forget() {
    const keep = JSON.parse(localStorage.getItem('tankRoyalePlayer') || '{}');
    delete keep.code;
    localStorage.setItem('tankRoyalePlayer', JSON.stringify(keep));
  }

  let aliveSeen = 0, aliveAt = 0, staleInt = null;
  function enter(c) {
    joined = true; aliveSeen = 0; aliveAt = Date.now();
    clearInterval(staleInt);
    staleInt = setInterval(() => {
      if (joined && room && room.status === 'open' && Date.now() - aliveAt > 100e3) {
        leave('The game on the big screen stopped. Type the new code to join again.');
      }
    }, 10e3);
    code = c;
    roomRef = db.collection(ROOMS).doc(c);
    meRef = roomRef.collection('players').doc(uid);
    $('vJoin').classList.add('hidden');
    $('vIn').classList.remove('hidden');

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
    resetLeaveBtn();
    if (unsubRoom) unsubRoom();
    if (unsubMe) unsubMe();
    unsubRoom = unsubMe = null;
    joined = false; shownKey = '';
    clearInterval(staleInt); forget();
    $('code').value = ''; room = null;
    $('vIn').classList.add('hidden');
    $('vJoin').classList.remove('hidden');
    $('joinErr').textContent = msg;
  }

  // ---------- Screens ----------
  const screen = (html) => { $('screen').innerHTML = html; };

  function myAssignment() {
    const t = (room && room.teams && room.teams[uid]) || null;
    if (t) return t;
    const fallbackColor = window.TankRoyaleEngine ? window.TankRoyaleEngine.tankColor(uid) : '#ef4444';
    return { teamId: uid, role: 'solo', color: fallbackColor, teamName: me ? me.name : 'You', partnerName: null, partnerAvatar: null };
  }

  function render() {
    const assign = myAssignment();
    const lobbyKey = room.phase === 'lobby'
      ? `${room.mode}|${assign.role}|${assign.partnerName || ''}|${assign.color}`
      : '';
    const key = `${room.status}|${room.phase}|${room.roundId}|${room.round}|${lobbyKey}`;
    if (key === shownKey && room.phase !== 'leaderboard' && room.phase !== 'final') return;
    shownKey = key;

    stopLiveController();
    resetLeaveBtn();
    // Hide the Leave button completely during live battles so eyes-up players never click it by accident
    $('btnLeave').classList.toggle('hidden', room.phase === 'live' || room.phase === 'ended' || room.status === 'closed');

    if (room.status === 'closed' || room.phase === 'ended') {
      forget();
      screen('<div class="card"><h2>Thanks for playing!</h2><p class="status">The battle is over.</p><button class="btn" id="btnNew">Join a new game</button></div>');
      $('btnNew').onclick = () => leave('');
      return;
    }

    if (room.phase === 'lobby') {
      if (room.mode === 'coop') {
        const isDriver = assign.role === 'driver';
        const roleHtml = isDriver
          ? `<div class="roleBadge driver"><span class="swatch" style="background:${assign.color}"></span> 🚗 YOU ARE THE DRIVER</div>`
          : `<div class="roleBadge gunner"><span class="swatch" style="background:${assign.color}"></span> 🎯 YOU ARE THE SHOOTER</div>`;
        const partnerHtml = assign.partnerName
          ? `<p class="qtext" style="margin:.35rem 0">Partner: ${esc(assign.partnerAvatar || '🙂')} <b>${esc(assign.partnerName)}</b> (${isDriver ? '🎯 Shooter' : '🚗 Driver'})</p>`
          : '';
        screen(`<div class="card">
          <h2 style="margin:.1rem 0 .5rem">🤝 Co-op Crew Ready!</h2>
          ${roleHtml}
          ${partnerHtml}
          <p class="status" style="margin:.4rem 0 0">Look at the big screen. The battle starts soon!</p>
        </div>`);
      } else {
        screen(`<div class="card">
          <h2 style="margin:.1rem 0 .4rem">You're in!</h2>
          <div class="roleBadge solo"><span class="swatch" style="background:${assign.color}"></span> YOUR TANK COLOR</div>
          <p class="qtext" style="margin:.35rem 0 0">Look at the big screen. The battle starts soon!</p>
        </div>`);
      }
      return;
    }

    if (room.phase === 'live') {
      liveTankScreen(assign);
      return;
    }

    if (room.phase === 'results') {
      const r = (room.results || {})[uid];
      const L = room.level || {};
      let msg = 'Watch the big screen for the next round!';
      if (r) {
        if (r.place === 1) msg = `🏆 #1 Victory! ${r.kills} blast${r.kills === 1 ? '' : 's'}!`;
        else msg = `Finished #${r.place} · ${r.kills} blast${r.kills === 1 ? '' : 's'}`;
      }
      const teamLine = room.mode === 'coop' && r && r.teamName
        ? `<p class="status" style="margin:.15rem 0">Crew: <b>${esc(r.teamName)}</b></p>`
        : '';
      screen(`<div class="card">
        <p class="status" style="margin:0">Round ${room.round} of ${room.total}</p>
        <div class="points ${r && r.pts ? '' : 'zero'}">${r && r.pts ? '+' + r.pts : '+0'}</div>
        <p class="qtext" style="margin:.3rem 0">${esc(msg)}</p>
        ${teamLine}
        ${L.tip ? `<p class="status">💡 ${esc(L.tip)}</p>` : ''}
      </div>`);
      return;
    }

    if (room.phase === 'leaderboard' || room.phase === 'final') {
      const rank = (room.ranks || {})[uid];
      const n = room.totalUnits || Object.keys(room.ranks || {}).length || 1;
      const score = (room.scores || {})[uid] || 0;
      const heading = room.phase === 'final'
        ? (room.mode === 'coop' ? 'Final Crew Rank' : 'Final Rank')
        : (room.mode === 'coop' ? 'Your Crew Rank' : 'Your Rank');
      screen(`<div class="card">
        <p class="status" style="margin:0">${heading}</p>
        <div class="readout">${rank ? `#${rank}` : '—'}<span class="status"> of ${n}</span></div>
        <p class="qtext">${score} points</p>
        ${room.phase === 'final' && rank === 1 ? '<p class="qtext">🏆 Champions!</p>' : ''}
      </div>`);
    }
  }

  // ---------- Live Tank Controller (Solo, Co-op Driver, Co-op Shooter) ----------
  function liveTankScreen(assign) {
    const role = assign.role || 'solo'; // 'solo' | 'driver' | 'gunner'
    const myColor = assign.color || '#ef4444';

    let headerHtml = '';
    let controlsHtml = '';

    if (role === 'driver') {
      headerHtml = `
        <div class="roleBadge driver"><span class="swatch" style="background:${myColor}"></span> 🚗 YOU ARE THE DRIVER</div>
        <p class="partnerLine">Partner: ${esc(assign.partnerAvatar || '🎯')} ${esc(assign.partnerName || 'Shooter')} (Shoots)</p>
        <p class="status" style="margin:0 0 .35rem;font-size:.9rem">Drag the stick or use <b>WASD / Arrows</b> to steer &amp; dodge!</p>
      `;
      controlsHtml = `
        <div class="ctrlSolo">
          <div id="tankStick" class="stickPad" style="width:210px;height:210px;border:5px solid ${myColor}">
            <div id="tankKnob" class="stickKnob" style="width:74px;height:74px;margin:-37px 0 0 -37px;background:${myColor}"></div>
            <span class="padLabel">DRIVE HULL</span>
          </div>
        </div>
      `;
    } else if (role === 'gunner') {
      headerHtml = `
        <div class="roleBadge gunner"><span class="swatch" style="background:${myColor}"></span> 🎯 YOU ARE THE SHOOTER</div>
        <p class="partnerLine">Partner: ${esc(assign.partnerAvatar || '🚗')} ${esc(assign.partnerName || 'Driver')} (Drives)</p>
        <p class="status" style="margin:0 0 .35rem;font-size:.9rem">Drag ring or move <b>Mouse</b> to aim · Tap <b>FIRE</b> or press <b>Space</b>!</p>
      `;
      controlsHtml = `
        <div class="ctrlSolo">
          <div id="tankAimDial" class="aimPad" style="width:216px;height:216px;border-color:${myColor}">
            <div id="tankTurretNeedle" class="turretNeedle" style="width:88px;height:12px;margin-top:-6px"></div>
            <button type="button" id="btnTankFire" class="fireBtn" style="width:96px;height:96px;font-size:1.15rem">
              🔥<br>FIRE
            </button>
            <span class="padLabel" style="color:#fde68a">AIM TURRET</span>
          </div>
        </div>
      `;
    } else {
      headerHtml = `
        <div class="roleBadge solo"><span class="swatch" style="background:${myColor}"></span> 🛡️ YOUR TANK</div>
        <p class="status" style="margin:0 0 .5rem;font-size:.88rem"><b>WASD</b> (left stick) to drive · <b>Mouse</b> (right dial) to aim · <b>Space / FIRE</b> to shoot!</p>
      `;
      controlsHtml = `
        <div class="ctrlRow">
          <div id="tankStick" class="stickPad" style="width:146px;height:146px;border:4px solid ${myColor}">
            <div id="tankKnob" class="stickKnob" style="width:54px;height:54px;margin:-27px 0 0 -27px;background:${myColor}"></div>
            <span class="padLabel">DRIVE</span>
          </div>
          <div id="tankAimDial" class="aimPad" style="width:146px;height:146px">
            <div id="tankTurretNeedle" class="turretNeedle" style="width:58px;height:10px;margin-top:-5px"></div>
            <button type="button" id="btnTankFire" class="fireBtn" style="width:72px;height:72px;font-size:.95rem">
              🔥<br>FIRE
            </button>
            <span class="padLabel" style="color:#fde68a">AIM / FIRE</span>
          </div>
        </div>
      `;
    }

    screen(`<div class="card" style="padding:.85rem">
      <div id="cdBanner" class="tankBanner">🔍 FIND YOUR TANK ON THE BIG SCREEN!</div>
      ${headerHtml}
      ${controlsHtml}
    </div>`);

    // 3-second countdown banner sync
    const cdBanner = $('cdBanner');
    const endsAt = Number(room.countdownEndsAt) || 0;
    const updateCd = () => {
      if (!cdBanner) return;
      const leftMs = endsAt - Date.now();
      if (leftMs > 0) {
        const sec = Math.ceil(leftMs / 1000);
        cdBanner.className = 'tankBanner';
        cdBanner.textContent = room.mode === 'coop'
          ? `🔍 FIND YOUR CREW TANK! Starting in ${sec}…`
          : `🔍 FIND YOUR TANK! Starting in ${sec}…`;
      } else {
        cdBanner.className = 'tankBanner live';
        cdBanner.textContent = role === 'driver'
          ? '🟢 LIVE! STEER YOUR CREW!'
          : role === 'gunner'
            ? '🟢 LIVE! AIM & BLAST!'
            : '🟢 LIVE! DRIVE & BLAST!';
        clearInterval(cdInt);
      }
    };
    const cdInt = setInterval(updateCd, 150);
    updateCd();

    const liveInputRef = rtdb && code && uid ? rtdb.ref(`tank_live/${code}/${uid}`) : null;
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

    // --- Drive Stick (Solo & Driver) ---
    const stick = $('tankStick');
    const knob = $('tankKnob');
    const maxR = role === 'driver' ? 66 : 44;
    let stickPtr = null;

    const updateKnob = (nx, ny) => {
      curX = nx; curY = ny;
      if (knob) knob.style.transform = `translate(${nx * maxR}px, ${ny * maxR}px)`;
      pushInput(false);
    };

    if (stick) {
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
    }

    // --- Aim Dial & Fire (Solo & Gunner) ---
    const aimDial = $('tankAimDial');
    const needle = $('tankTurretNeedle');
    const fireBtn = $('btnTankFire');

    const setTurretAim = (rad) => {
      curAim = rad;
      if (needle) needle.style.transform = `rotate(${rad}rad)`;
      pushInput(false);
    };

    const doFire = () => {
      if (role === 'driver') return;
      fireSeq++;
      pushInput(true);
      if (fireBtn) {
        fireBtn.style.transform = 'scale(0.90)';
        setTimeout(() => { if (fireBtn) fireBtn.style.transform = 'scale(1)'; }, 90);
      }
    };

    if (fireBtn) {
      fireBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        doFire();
      });
    }

    const aimFromPoint = (clientX, clientY) => {
      if (!aimDial) return;
      const r = aimDial.getBoundingClientRect();
      const dx = clientX - (r.left + r.width / 2);
      const dy = clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > 8) setTurretAim(Math.atan2(dy, dx));
    };

    const onMouseMove = (e) => {
      if (role === 'driver') return;
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        aimFromPoint(e.clientX, e.clientY);
      }
    };
    const onMouseDown = (e) => {
      if (role === 'driver') return;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('#btnLeave, #tankStick, #btnTankFire')) return;
      aimFromPoint(e.clientX, e.clientY);
      doFire();
    };
    window.addEventListener('pointermove', onMouseMove);
    window.addEventListener('pointerdown', onMouseDown);

    if (aimDial) {
      let aimPtr = null;
      aimDial.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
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
    }

    // --- Keyboard controls (Chromebook / Desktop) ---
    const keys = new Set();
    const syncKeys = () => {
      const kx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      const ky = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
      const len = Math.hypot(kx, ky);
      if (role === 'gunner') {
        if (len > 0) setTurretAim(Math.atan2(ky, kx));
      } else {
        updateKnob(len ? kx / len : 0, len ? ky / len : 0);
      }
    };
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === ' ' && role !== 'driver') { e.preventDefault(); doFire(); return; }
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
      clearInterval(cdInt);
      clearTimeout(pendingTimer);
      window.removeEventListener('pointermove', onMouseMove);
      window.removeEventListener('pointerdown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (liveInputRef) liveInputRef.set({ x: 0, y: 0, f: fireSeq }).catch(() => {});
    });
  }
})();
