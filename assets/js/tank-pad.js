/*
 * Tank controller for phones and Chromebooks, shared by Tank Royale and Launch Party.
 *
 *   const pad = TankPad.mount(el, { role: 'solo' | 'driver' | 'gunner', color, onChange });
 *   onChange({ x, y, a, f }, urgent)   x,y drive (-1..1), a turret angle (radians or null), f fire count
 *   pad.destroy()
 *
 * Touch: drag the DRIVE stick; drag the AIM dial and let go to fire, or tap/hold FIRE.
 * Mouse: click once to lock the mouse to the controller, so it can't wander onto
 *        the projector screen. Move to aim, click or hold to fire, Esc to free it.
 * Keys:  WASD / arrows drive (the shooter's keys aim), hold Space to fire.
 */
(function () {
  const CSS = `
.tp-row { display: flex; align-items: center; justify-content: space-around; gap: 12px; margin: .45rem 0; }
.tp-one { display: flex; justify-content: center; margin: .6rem 0; }
.tp-pad { position: relative; border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none;
  box-shadow: inset 0 0 22px rgba(0,0,0,.6); flex: none; }
.tp-stick { background: #1e293b; }
.tp-aim { background: #0f172a; cursor: crosshair; }
.tp-knob { position: absolute; left: 50%; top: 50%; border-radius: 50%; border: 3px solid #fff;
  box-shadow: 0 4px 14px rgba(0,0,0,.45); pointer-events: none; }
.tp-ring { position: absolute; inset: 22%; border-radius: 50%; border: 2px dashed rgba(254,240,138,.28); pointer-events: none; }
.tp-needle { position: absolute; left: 50%; top: 50%; transform-origin: 0 50%; background: #fef08a;
  border-radius: 0 6px 6px 0; box-shadow: 0 0 12px rgba(254,240,138,.7); pointer-events: none; transition: opacity .15s; }
.tp-hub { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%;
  background: #fef08a; pointer-events: none; }
.tp-dot { position: absolute; left: 50%; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%;
  border: 3px solid #fff; background: rgba(239,68,68,.9); pointer-events: none; display: none; }
.tp-label { position: absolute; bottom: 9px; left: 0; right: 0; text-align: center; font-size: .66rem; font-weight: 800;
  color: #cbd5e1; pointer-events: none; letter-spacing: .04em; }
.tp-aim .tp-label { color: #fde68a; }
.tp-fire { display: block; width: 100%; min-height: 64px; margin-top: .55rem; border-radius: 18px; border: 3.5px solid #fef08a;
  background: linear-gradient(145deg, #ef4444, #b91c1c); color: #fff; font: inherit; font-size: 1.25rem; font-weight: 900;
  letter-spacing: .06em; cursor: pointer; box-shadow: 0 5px 16px rgba(220,38,38,.5); touch-action: none; user-select: none;
  -webkit-user-select: none; transition: transform 70ms ease, filter 70ms ease; }
.tp-fire.on { transform: scale(.96); filter: brightness(1.2); }
.tp-mouse { margin: .55rem 0 0; padding: .55rem .7rem; border-radius: 12px; font-size: .9rem; font-weight: 800; text-align: center;
  background: #fef3c7; color: #78350f; border: 2px solid #f59e0b; cursor: pointer; }
.tp-mouse.locked { background: #dcfce7; color: #14532d; border-color: #22c55e; cursor: default; }
`;

  function addStyles() {
    if (document.getElementById('tank-pad-css')) return;
    const s = document.createElement('style');
    s.id = 'tank-pad-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const DEAD = 0.28;          // inner part of the aim dial that doesn't change the aim
  const HOLD_MS = 110;        // how often a held FIRE asks the tank to shoot
  const MOUSE_R = 90;         // a locked mouse moves a dot inside this circle (px of mouse travel)

  function mount(el, opts) {
    addStyles();
    const role = opts.role || 'solo';
    const color = opts.color || '#ef4444';
    const drives = role !== 'gunner';
    const aims = role !== 'driver';
    const big = role !== 'solo';
    const stickSize = big ? 210 : 146, aimSize = big ? 216 : 146;
    const knobSize = big ? 74 : 54;

    el.innerHTML = `
      <div class="${big ? 'tp-one' : 'tp-row'}">
        ${drives ? `<div class="tp-pad tp-stick" style="width:${stickSize}px;height:${stickSize}px;border:${big ? 5 : 4}px solid ${color}">
          <div class="tp-knob" style="width:${knobSize}px;height:${knobSize}px;margin:${-knobSize / 2}px 0 0 ${-knobSize / 2}px;background:${color}"></div>
          <span class="tp-label">DRIVE</span></div>` : ''}
        ${aims ? `<div class="tp-pad tp-aim" style="width:${aimSize}px;height:${aimSize}px;border:${big ? 5 : 4}px solid ${big ? color : '#fef08a'}">
          <div class="tp-ring"></div>
          <div class="tp-needle" style="width:${aimSize * 0.42}px;height:${big ? 12 : 10}px;margin-top:${big ? -6 : -5}px;opacity:.35"></div>
          <div class="tp-hub"></div><div class="tp-dot"></div>
          <span class="tp-label">${big ? "AIM · LET GO TO FIRE" : "AIM"}</span></div>` : ''}
      </div>
      ${aims ? `<button type="button" class="tp-fire">🔥 FIRE</button>
      <div class="tp-mouse" hidden></div>` : ''}`;

    const stick = el.querySelector('.tp-stick');
    const knob = el.querySelector('.tp-knob');
    const dial = el.querySelector('.tp-aim');
    const needle = el.querySelector('.tp-needle');
    const dot = el.querySelector('.tp-dot');
    const fireBtn = el.querySelector('.tp-fire');
    const mouseTip = el.querySelector('.tp-mouse');

    const st = { x: 0, y: 0, a: null, f: 0 };
    const send = (urgent) => opts.onChange({ ...st }, !!urgent);
    const off = [];
    const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };

    // ---- drive ----
    const setDrive = (x, y) => {
      st.x = x; st.y = y;
      if (knob) knob.style.transform = `translate(${x * stickSize * 0.31}px, ${y * stickSize * 0.31}px)`;
      send(false);
    };
    if (stick) {
      let id = null;
      const from = (e) => {
        const r = stick.getBoundingClientRect(), max = r.width * 0.31;
        let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d < 4) return setDrive(0, 0);
        const k = Math.min(1, d / max) / d;
        setDrive(dx * k, dy * k);
      };
      on(stick, 'pointerdown', (e) => { e.preventDefault(); id = e.pointerId; stick.setPointerCapture(id); from(e); });
      on(stick, 'pointermove', (e) => { if (e.pointerId === id) from(e); });
      const up = (e) => { if (e.pointerId === id) { id = null; setDrive(0, 0); send(true); } };
      on(stick, 'pointerup', up); on(stick, 'pointercancel', up);
    }

    // ---- aim + fire ----
    const setAim = (rad) => {
      st.a = rad;
      if (needle) { needle.style.transform = `rotate(${rad}rad)`; needle.style.opacity = '1'; }
      send(false);
    };
    const fire = () => {
      st.f++;
      send(true);
      if (fireBtn) { fireBtn.classList.add('on'); clearTimeout(fireBtn._t); fireBtn._t = setTimeout(() => fireBtn.classList.remove('on'), 90); }
    };
    // Each held source (button, Space, mouse) keeps the gun firing until it lets go.
    const holds = new Set();
    let holdTimer = null;
    const hold = (src) => {
      if (holds.has(src)) return;
      holds.add(src);
      fire();
      if (!holdTimer) holdTimer = setInterval(fire, HOLD_MS);
    };
    const release = (src) => {
      holds.delete(src);
      if (!holds.size) { clearInterval(holdTimer); holdTimer = null; }
    };

    if (fireBtn) {
      on(fireBtn, 'pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (document.pointerLockElement) return;      // a locked mouse fires through the page handler
        fireBtn.setPointerCapture(e.pointerId);
        hold('btn' + e.pointerId);
      });
      const up = (e) => release('btn' + e.pointerId);
      on(fireBtn, 'pointerup', up); on(fireBtn, 'pointercancel', up); on(fireBtn, 'lostpointercapture', up);
      on(fireBtn, 'contextmenu', (e) => e.preventDefault());
    }

    // Touch / pen on the dial: aim from its center, ignore the hub, fire on let-go.
    if (dial) {
      let id = null, armed = false;
      const from = (e) => {
        const r = dial.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        armed = Math.hypot(dx, dy) > (r.width / 2) * DEAD;
        if (armed) setAim(Math.atan2(dy, dx));
        dial.style.boxShadow = armed ? 'inset 0 0 22px rgba(0,0,0,.6), 0 0 0 4px rgba(254,240,138,.45)' : '';
      };
      on(dial, 'pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
        e.preventDefault(); id = e.pointerId; dial.setPointerCapture(id); from(e);
      });
      on(dial, 'pointermove', (e) => { if (e.pointerId === id) from(e); });
      const up = (e) => {
        if (e.pointerId !== id) return;
        id = null; dial.style.boxShadow = '';
        if (armed && e.type === 'pointerup') fire();   // slide back to the middle to cancel
        armed = false;
      };
      on(dial, 'pointerup', up); on(dial, 'pointercancel', up);
    }

    // ---- mouse: lock it to the controller ----
    if (aims) {
      const canLock = 'requestPointerLock' in el && !opts.noLock;
      let vx = 0, vy = 0, usedMouse = false;
      const locked = () => document.pointerLockElement === el;
      const tip = () => {
        if (!mouseTip || !usedMouse) return;
        mouseTip.hidden = false;
        mouseTip.classList.toggle('locked', locked());
        mouseTip.textContent = !canLock
          ? '🖱️ Point around the dial to aim · click or hold to fire'
          : locked()
            ? '🔒 Mouse locked: move to aim · click or hold to fire · Esc to unlock'
            : '🖱️ Click here to lock your mouse to the tank';
        if (dot) dot.style.display = locked() ? 'block' : 'none';
      };
      const showDot = () => {
        if (!dot || !dial) return;
        const s = (dial.clientWidth / 2 - 14) / MOUSE_R;
        dot.style.transform = `translate(${vx * s}px, ${vy * s}px)`;
      };
      const lock = () => {
        if (!canLock || locked()) return;
        // Start the dot where the turret already points, so the first nudge doesn't spin it
        const a = st.a ?? -Math.PI / 2;
        vx = Math.cos(a) * MOUSE_R; vy = Math.sin(a) * MOUSE_R;
        try {
          const p = el.requestPointerLock({ unadjustedMovement: false });
          if (p && p.catch) p.catch(() => {});
        } catch (err) {}
      };
      on(document, 'pointerlockchange', () => { tip(); showDot(); if (!locked()) release('mouse'); });
      on(window, 'mousemove', (e) => {
        if (locked()) {
          vx += e.movementX; vy += e.movementY;
          const d = Math.hypot(vx, vy);
          if (d > MOUSE_R) { vx *= MOUSE_R / d; vy *= MOUSE_R / d; }
          showDot();
          if (d > MOUSE_R * DEAD) setAim(Math.atan2(vy, vx));
          return;
        }
        if (!usedMouse && e.movementX | e.movementY) { usedMouse = true; tip(); }
        if (!canLock && dial) {              // fallback: aim from the dial, with a dead middle
          const r = dial.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          if (Math.hypot(dx, dy) > (r.width / 2) * DEAD) setAim(Math.atan2(dy, dx));
        }
      });
      on(window, 'pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        usedMouse = true;
        if (locked()) { hold('mouse'); return; }
        if (e.target.closest('button:not(.tp-fire), a, input, select, .tp-stick')) { tip(); return; }
        if (canLock) { e.preventDefault(); lock(); return; }   // first click only locks
        hold('mouse');
      });
      on(window, 'pointerup', (e) => { if (e.pointerType === 'mouse') release('mouse'); });
      on(window, 'blur', () => holds.clear());
      if (mouseTip) on(mouseTip, 'click', lock);
    }

    // ---- keyboard ----
    const keys = new Set();
    const MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    const syncKeys = () => {
      const kx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      const ky = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
      const len = Math.hypot(kx, ky);
      if (!drives) { if (len) setAim(Math.atan2(ky, kx)); }
      else setDrive(len ? kx / len : 0, len ? ky / len : 0);
    };
    on(window, 'keydown', (e) => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); if (aims && !e.repeat) hold('space'); return; }
      if (MOVE.includes(k)) { e.preventDefault(); if (!keys.has(k)) { keys.add(k); syncKeys(); } }
    });
    on(window, 'keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === ' ') release('space');
      if (keys.has(k)) { keys.delete(k); syncKeys(); }
    });
    on(window, 'blur', () => {
      keys.clear(); syncKeys();
      holds.clear(); clearInterval(holdTimer); holdTimer = null;
    });

    return {
      destroy() {
        off.forEach((f) => f());
        clearInterval(holdTimer);
        if (document.pointerLockElement === el) document.exitPointerLock();
      }
    };
  }

  window.TankPad = { mount };
})();
