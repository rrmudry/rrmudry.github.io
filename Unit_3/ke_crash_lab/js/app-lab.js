// Kinetic Energy Crash Lab — crashing a vehicle, the moving instruments, the controls under the picture,
// and the First Crash part: predict which carries more energy, then crash both and read the meter.

(function () {
  const A = window.FLApp, { $ } = A, FL = window.FL, Scene = window.Scene;
  const World = () => window.World;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- The instruments. The scale needle eases toward its target; the readouts are text. ----------
  const G = A.gauge = { m: 0, mShow: 0, radar: '', KE: '', keFrac: 0, raf: 0, last: 0 };
  const METER_TOP = 800000;   // the green bar under the energy meter is full at 800,000 J
  function place() {
    const sn = $('scaleNeedle'), rt = $('radarText'), kt = $('keText'), kb = $('keBar');
    if (sn) sn.setAttribute('transform', `rotate(${Scene.sweep(G.mShow, FL.SCALE.max).toFixed(2)} ${Scene.DIAL.cx} ${Scene.DIAL.cy})`);
    if (rt) rt.textContent = G.radar || '– –';
    if (kt) kt.textContent = G.KE || '– – –';
    if (kb) kb.setAttribute('width', ((Scene.METER.w - 28) * Math.max(0, Math.min(1, G.keFrac))).toFixed(1));
  }
  function tick(now) {
    G.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - G.last) / 1000));
    G.last = now;
    const k = calm ? 1 : 1 - Math.exp(-dt / 0.22);
    G.mShow += (G.m - G.mShow) * k;
    place();
    if (Math.abs(G.m - G.mShow) > 2) G.raf = requestAnimationFrame(tick);
    else { G.mShow = G.m; place(); }
  }
  A.setGauge = (o = {}) => {
    Object.assign(G, o);
    if (o.snap) G.mShow = G.m;
    place();
    if (!G.raf) { G.last = performance.now(); G.raf = requestAnimationFrame(tick); }
  };
  A.setBanner = b => {
    A.ui.banner = b;
    const el = $('runBanner');
    if (el) el.innerHTML = b ? Scene.plate(Scene.PANEL_X / 2, Scene.H - 16, b.text, `kc-banner ${b.cls || ''}`) : '';
  };
  A.resetSim = () => {
    if (window.World) World().stop();
    Object.assign(G, { radar: '', KE: '', keFrac: 0 });
    A.rec = {}; A.ui.banner = null;
  };
  // Show a finished crash again without running it: vehicle in the cushion, instruments holding their readings
  A.showCrashed = (veh, crates, v) => {
    const m = FL.massOf(veh, crates), J = FL.meterJ(m, v);
    World().setup({ veh, crates });
    World().park({ crashed: J / METER_TOP, board: FL.fmt(J), radar: String(v) });
    A.setGauge({ m, radar: String(v), KE: FL.fmt(J), keFrac: J / METER_TOP, snap: true });
  };
  // Put a vehicle on the scale at the start line, instruments cleared
  A.showParked = (veh, crates, o = {}) => {
    World().setup({ veh, crates });
    World().park({});
    A.setGauge({ m: FL.massOf(veh, crates), radar: '', KE: '', keFrac: 0, snap: !!o.snap });
  };

  // ---------- The panel of instruments over the 3D view ----------
  // o = { veh, crates, more (extra chips), coach, cards, extra }
  A.panelScene = (o = {}) => {
    const chips = o.veh ? [FL.loadName(o.veh, o.crates || 0)].concat(o.more || []) : (o.more || []);
    return Scene.panel({ m: G.mShow, radar: G.radar, KE: G.KE, keFrac: G.keFrac, chips, banner: A.ui.banner, coach: o.coach, cards: o.cards, extra: o.extra });
  };

  // ---------- Crashing ----------
  // o = { veh, crates, v, onDone() }
  A.crashRun = o => {
    const m = FL.massOf(o.veh, o.crates), J = FL.meterJ(m, o.v);
    A.setBanner(null);
    World().setup({ veh: o.veh, crates: o.crates });
    World().park({});
    A.setGauge({ m, radar: '', KE: '', keFrac: 0 });
    World().crash({
      v: o.v, frac: J / METER_TOP,
      onFrame: f => {
        if (f.phase === 'radar') { A.setGauge({ radar: String(o.v) }); World().setRadar(String(o.v)); }
        if (f.phase === 'impact') A.setBanner({ text: '💥 Impact!', cls: 'kc-hit' });
        if (f.phase === 'crush' || f.phase === 'stopped') {
          const now = Math.round(J * f.p);
          A.setGauge({ KE: FL.fmt(now), keFrac: now / METER_TOP });
          World().setBoard(FL.fmt(now));
        }
      },
      onDone: () => {
        A.setGauge({ KE: FL.fmt(J), keFrac: J / METER_TOP });
        World().setBoard(FL.fmt(J));
        A.setBanner({ text: `Stopped. Read the instruments.`, cls: 'kc-ok' });
        if (o.onDone) o.onDone();
      }
    });
  };
  A.driving = () => !!(window.World && World().running());
  // Lock the controls while the vehicle moves, without redrawing the picture
  A.lockCtl = on => document.querySelectorAll('#stageCtl button, #stageCtl input').forEach(el => { el.disabled = on; });

  // ---------- Controls under the picture ----------
  // Vehicle and crates (when chooseLoad), speed (slider, or locked), and Drive.
  // o = { chooseLoad, lockedV, veh, crates, start, label, extra }
  A.ui.speed = null;
  A.loadCtl = (o = {}) => {
    const sl = FL.SLIDER, busy = A.driving();
    let s = '';
    if (o.chooseLoad) {
      const veh = A.ui.veh || 'car', crates = A.ui.crates || 0;
      s += FL.VEH_IDS.map(id => `<button type="button" class="btn-test ${veh === id ? 'on' : ''}" data-veh="${id}" ${busy ? 'disabled' : ''} title="${FL.VEH[id].name}">${FL.VEH[id].icon} ${FL.VEH[id].short}</button>`).join('');
      s += `<span class="ctl-label">📦 crates</span><button type="button" class="btn-ghost btn-nudge" id="btnLess" ${busy || crates <= 0 ? 'disabled' : ''} aria-label="One less crate">−</button><span class="ctl-count" id="crateCount">${crates}</span><button type="button" class="btn-ghost btn-nudge" id="btnMore" ${busy || crates >= FL.MAX_CRATES ? 'disabled' : ''} aria-label="One more crate">+</button>`;
    }
    if (o.lockedV !== undefined) s += `<span class="ctl-label ctl-lock">🔒 ${FL.fmt(o.lockedV)} m/s</span>`;
    else {
      const val = A.ui.speed === null || A.ui.speed === undefined ? (o.start || sl.min) : A.ui.speed;
      A.ui.speed = val;
      s += `<span class="ctl-label" id="setLabel">Speed ${FL.fmt(val)} m/s</span>
      <button type="button" class="btn-ghost btn-nudge" id="btnSlower" ${busy ? 'disabled' : ''} aria-label="Slower">−</button>
      <input type="range" class="ctl-range" id="setRange" min="${sl.min}" max="${sl.max}" step="${sl.step}" value="${val}" ${busy ? 'disabled' : ''} aria-label="Speed">
      <button type="button" class="btn-ghost btn-nudge" id="btnFaster" ${busy ? 'disabled' : ''} aria-label="Faster">+</button>`;
    }
    return s + `<button type="button" class="btn-step" id="btnRun" ${busy ? 'disabled' : ''}>▶ ${o.label || 'Crash test'}</button>${o.extra || ''}`;
  };
  // onRun({ veh, crates, v }); onLoad() after the vehicle or crates change
  A.bindLoadCtl = (onRun, o = {}) => {
    const sl = FL.SLIDER, range = $('setRange');
    const setV = v => { A.ui.speed = Math.max(sl.min, Math.min(sl.max, Math.round(v))); if (range) range.value = A.ui.speed; const lab = $('setLabel'); if (lab) lab.textContent = `Speed ${FL.fmt(A.ui.speed)} m/s`; };
    if (range) range.addEventListener('input', () => setV(Number(range.value)));
    A.on('btnSlower', () => setV(A.ui.speed - sl.step));
    A.on('btnFaster', () => setV(A.ui.speed + sl.step));
    const load = () => { A.ui.fb = null; A.showParked(A.ui.veh || 'car', A.ui.crates || 0); A.renderStage(); A.renderTask(); };
    document.querySelectorAll('#stageCtl [data-veh]').forEach(b => b.addEventListener('click', () => { if (A.driving()) return; A.ui.veh = b.dataset.veh; load(); }));
    A.on('btnLess', () => { if (A.driving()) return; A.ui.crates = Math.max(0, (A.ui.crates || 0) - 1); load(); });
    A.on('btnMore', () => { if (A.driving()) return; A.ui.crates = Math.min(FL.MAX_CRATES, (A.ui.crates || 0) + 1); load(); });
    A.on('btnRun', () => {
      if (A.driving()) return;
      const veh = o.veh || A.ui.veh || 'car', crates = o.veh ? (o.crates || 0) : (A.ui.crates || 0);
      onRun({ veh, crates, v: o.lockedV !== undefined ? o.lockedV : A.ui.speed });
    });
  };
  // Free crashes on a finished step: anything, nothing recorded
  A.freeCtl = (o = {}) => A.loadCtl(Object.assign({ extra: '<span class="ctl-note">Free test: not recorded</span>' }, o));
  A.bindFree = (o = {}) => A.bindLoadCtl(run => { A.lockCtl(true); A.crashRun(Object.assign(run, { onDone: () => A.lockCtl(false) })); }, o);

  // The picture when a part is finished
  A.restWorld = () => ({ veh: 'car', crates: 0 });
  A.restScene = () => { A.showParked('car', 0, { snap: true }); return A.panelScene({ veh: 'car', crates: 0 }); };

  // ---------- First Crash: predict ----------
  const duelCards = () => FL.DUEL.map(c => ({ id: c.id, icon: c.icon, name: c.name, m: c.m, v: c.v }));
  A.kinds.pick = {
    scene(pg, d) {
      return Scene.duel({ a: duelCards()[0], b: duelCards()[1], pick: d.pick, pickSame: true, clickable: !d.ok, note: d.ok ? 'Prediction locked in' : `Click your prediction.${window.Site.graded ? ' It is not graded.' : ''}` });
    },
    bindStage(pg, d) {
      if (d.ok) return;
      document.querySelectorAll('#stageSvg [data-pick]').forEach(g => g.addEventListener('click', () => { d.pick = g.dataset.pick; A.save(); A.renderStage(); A.renderTask(); }));
    },
    task(pg, d) {
      const s = A.title('Which one hits the barrier with more kinetic energy?')
        + '<p class="task-body">The van is twice as heavy. The car is twice as fast. Click a card on the picture.</p>';
      if (d.ok) return s + A.note('fb-ok', 'Your prediction is locked in. Next, crash both and read the energy meter.') + A.actions(A.nextBtn());
      return s + A.fbHTML() + A.actions(d.pick ? '<button type="button" class="btn-primary" id="btnLock">Lock in my prediction</button>' : '');
    },
    bindTask(pg, d) {
      A.on('btnLock', () => { if (!d.pick) return; d.ok = true; A.state.prediction = d.pick; A.save(); A.render(); });
    }
  };

  // ---------- First Crash: crash both, read the meter each time ----------
  const duelCar = id => FL.DUEL.find(c => c.id === id);
  const missed = (d, id, msg) => { A.recordMistake(id); d.miss = (d.miss || 0) + 1; d.until = A.wait(Math.min(20, 4 + 4 * d.miss)); A.ui.fb = { retry: true, msg }; };
  A.missed = missed;
  A.kinds.duel = {
    enter(pg, d) {
      const D = A.state.duel;
      if (!d.step) d.step = 'van';
      if (d.step === 'done') { const c = duelCar('car'); A.showCrashed(c.veh, c.crates, c.v); return; }
      const c = duelCar(d.step);
      if (d.ran === d.step) A.showCrashed(c.veh, c.crates, c.v); else A.showParked(c.veh, c.crates, { snap: true });
      if (D[d.step] !== undefined) d.step = d.step === 'van' ? 'car' : 'done';
    },
    world: (pg, d) => { const c = duelCar(d.step === 'done' ? 'car' : d.step); return { veh: c.veh, crates: c.crates }; },
    scene(pg, d) {
      const c = duelCar(d.step === 'done' ? 'car' : d.step);
      return A.panelScene({ veh: c.veh, crates: c.crates, more: [`${FL.fmt(c.v)} m/s`], coach: d.ran === d.step && d.step === 'van' });
    },
    ctl(pg, d) {
      if (d.step === 'done') return FL.DUEL.map(c => `<button type="button" class="btn-step" data-again="${c.id}" ${A.driving() ? 'disabled' : ''}>↻ ${c.icon} Crash the ${c.id} again</button>`).join('');
      const c = duelCar(d.step);
      return `<span class="ctl-label">${c.icon} ${c.name} · ${FL.fmt(c.v)} m/s</span><button type="button" class="btn-step" id="btnRun" ${A.driving() ? 'disabled' : ''}>▶ Crash the ${c.id}</button>`;
    },
    bindStage(pg, d) {
      document.querySelectorAll('#stageCtl [data-again]').forEach(b => b.addEventListener('click', () => {
        if (A.driving()) return; const c = duelCar(b.dataset.again);
        A.lockCtl(true); A.crashRun({ veh: c.veh, crates: c.crates, v: c.v, onDone: () => A.lockCtl(false) });
      }));
      A.on('btnRun', () => {
        if (A.driving() || d.step === 'done') return;
        const c = duelCar(d.step);
        A.lockCtl(true);
        A.crashRun({ veh: c.veh, crates: c.crates, v: c.v, onDone: () => { d.ran = d.step; A.save(); A.lockCtl(false); A.renderTask(); A.renderStage(); } });
      });
    },
    task(pg, d) {
      const D = A.state.duel;
      if (d.step === 'done') {
        const pred = A.state.prediction, right = pred === 'car';
        const said = pred === 'van' ? 'the heavy van' : pred === 'car' ? 'the fast car' : 'the same';
        return A.title(`The car carried ${FL.fmt(D.car)} J. The van carried ${FL.fmt(D.van)} J.`)
          + A.note(right ? 'fb-ok' : 'fb-retry', `You predicted <strong>${said}</strong>. ${right ? 'You were right!' : 'Surprise!'} The car has half the mass, but twice the speed, and it carried <strong>twice the energy</strong>.`)
          + '<p class="task-body">Speed seems to matter more than mass. Next you will measure each one on its own to find out how much more.</p>'
          + A.actions(A.nextBtn());
      }
      const c = duelCar(d.step), n = d.step === 'van' ? 1 : 2;
      const tag = `<p class="launch-tag">Crash ${n} of 2</p>`;
      if (d.ran !== d.step) return tag + A.title(`Press ▶ Crash the ${c.id} under the picture.`) + `<p class="task-body">Watch the impact energy meter on the right as it hits the barrier.</p>` + A.fbHTML() + A.actions();
      return tag + A.title('Read the impact energy meter. Record it.')
        + '<p class="task-body">The barrier soaks up all of the vehicle’s energy of motion, its <strong>kinetic energy</strong>. The meter shows how much, in joules (J).</p>'
        + `<div class="rec-row">${A.recInput('KE', `<span class="kc-ke-text">${c.icon} KE</span>`, 'J')}</div>` + A.fbHTML()
        + A.actions(A.btn('btnRecord', 'Record in my table', 'btn-primary', d.until)) + A.hintsHTML(['The energy meter is the green number at the bottom right of the picture. Copy every digit.']);
    },
    bindTask(pg, d) {
      const record = () => {
        if (A.left(d.until) || d.ran !== d.step) return;
        const c = duelCar(d.step), J = FL.meterJ(c.m, c.v), res = FL.checkKE(A.rec.KE || '', J, { m: c.m, v: c.v });
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(`l_test_${c.id}`, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.duel[c.id] = FL.parseNum(A.rec.KE);
        d.step = c.id === 'van' ? 'car' : 'done'; d.until = 0; A.rec = {}; A.ui.fb = null;
        if (d.step === 'car') A.showParked('car', 0);
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
    }
  };
})();
