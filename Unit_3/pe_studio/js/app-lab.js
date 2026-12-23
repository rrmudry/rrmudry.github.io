// Gravitational Potential Energy Studio — moving hoist animation, height controls, Reference Check demos, and Energy Change scenes.

(function () {
  const A = window.PEApp, { $ } = A, PE = window.PE, Scene = window.Scene, K = window.SceneKit;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const S = A.sim = { h: 0, goal: 0, mShow: 0, m: 0, PE: 0, crateH: 2, datum: 'none', act: 'predict', on: false, hold: false, mode: null, raf: 0, last: 0, t: 0, tick: null };
  A.stopAnim = () => { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; if (S.nudgeTimer) { clearTimeout(S.nudgeTimer); S.nudgeTimer = 0; } S.gen = (S.gen || 0) + 1; if (S.mode === 'dir') { S.on = false; S.tick = null; } };
  A.resetSim = () => { A.stopAnim(); Object.assign(S, { h: 0, goal: 0, mShow: 0, m: 0, PE: 0, crateH: 2, datum: 'none', act: 'predict', on: false, hold: false, mode: null, t: 0, tick: null, set: null }); A.rec = {}; };

  const SPEED = calm ? 4.5 : 1.7;        // meters per second in Measure hoist
  const CHANGE_TIME = calm ? 0.35 : 2.2;  // seconds for the Reference Change lift

  function refPEFor(crateH, datum) {
    if (datum === 'none') return null;
    const h = datum === 'floor' ? crateH : crateH - 1;
    return 2 * PE.G * h;
  }

  function place() {
    const set = (id, attr, v) => { const el = $(id); if (el) el.setAttribute(attr, v); };
    set('mover', 'transform', Scene.moverTransform(S.h));
    set('cable', 'y2', (Scene.yAt(S.h) - K.TRK.crateH).toFixed(1));
    const hd = $('heightDim');
    if (hd) hd.innerHTML = Scene.heightDimInner(S.h, (A.state.rig || {}).zero);
    set('tapeUse', 'transform', Scene.tapeTransform(S.h));
    set('needle', 'transform', `rotate(${Scene.dialAngle(S.mShow).toFixed(2)} ${K.DIALG.cx} ${K.DIALG.cy})`);
    set('loupeUse', 'transform', Scene.loupeTransform(S.mShow));
    const mv = $('meterVal');
    if (mv) mv.textContent = S.PE === null || S.PE === undefined ? '?' : Scene.meterText(S.PE);
    if (S.mode === 'change') {
      const live = $('refLive');
      if (live) live.innerHTML = Scene.refDemoLive({ act: 'change', datum: S.datum, crateH: S.crateH });
      const bh = $('boxH');
      if (bh) {
        const relH = S.datum === 'floor' ? S.crateH : S.crateH - 1;
        bh.textContent = `${relH.toFixed(1)} m`;
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000));
    S.last = now;
    if (S.on) {
      S.t += dt;
      if (S.mode === 'lift') {
        S.h = Math.min(S.goal, S.h + SPEED * dt);
        S.PE = A.state.rig ? PE.peAt(A.state.rig, S.h) : 0;
        if (S.h >= S.goal - 1e-9) { S.on = false; S.hold = true; S.h = S.goal; S.PE = PE.meter(A.state.rig, S.goal); S.mShow = S.m; }
      } else if (S.mode === 'change') {
        const f = Math.min(1, S.t / CHANGE_TIME), ease = f * f * (3 - 2 * f);
        S.crateH = 1 + 2 * ease;
        S.PE = refPEFor(S.crateH, S.datum);
        if (f >= 1) { S.on = false; S.crateH = 3; S.PE = refPEFor(3, S.datum); }
      }
    }
    const target = S.mode === 'lift' ? (S.on || S.hold ? S.m : 0) : 0;
    S.mShow += (target - S.mShow) * (calm ? 1 : 1 - Math.exp(-dt / 0.06));
    place();
    const gen = S.gen;
    if (S.tick) S.tick(dt);
    if (gen !== S.gen) return;
    S.raf = S.on || (S.mode === 'lift' && Math.abs(target - S.mShow) > 0.01) ? requestAnimationFrame(frame) : 0;
    if (!S.raf && S.mode === 'lift') { S.mShow = target; place(); }
  }

  A.startAnim = () => { if (S.raf) cancelAnimationFrame(S.raf); S.gen = (S.gen || 0) + 1; S.last = performance.now(); S.raf = requestAnimationFrame(frame); };
  A.lift = (height, o = {}) => {
    Object.assign(S, { mode: 'lift', on: true, hold: false, h: 0, goal: height, PE: 0, t: 0, m: A.state.rig.m, tick: o.tick || null });
    A.startAnim();
  };
  A.showLifted = height => {
    A.stopAnim();
    Object.assign(S, { mode: 'lift', on: false, hold: true, h: height, goal: height, m: A.state.rig.m, mShow: A.state.rig.m, PE: PE.meter(A.state.rig, height), tick: null });
  };
  A.inject = (svg, extra) => svg.replace(/<\/svg>\s*$/, `${extra}</svg>`);

  A.labScene = (o = {}) => Scene.lab(Object.assign({ rig: A.state.rig, h: S.h, m: S.mShow, PE: S.PE }, o));

  // Height slider + Lift button under the picture
  const R = () => PE.H_RANGE[A.tier];
  const labelOf = v => (A.tier === 'conceptual' ? `Lift ${v} m` : 'Stop marker');
  A.heightCtl = (o = {}) => {
    const r = R(), val = S.set === null || S.set === undefined ? r.min : S.set;
    const dot = A.tier === 'conceptual' ? '' : '<span class="stop-dot" aria-hidden="true">◀</span>';
    return `<span class="ctl-label">${dot}<span id="setLabel">${labelOf(val)}</span></span>
      <span id="sliderWrap" class="ctl-slider-wrap">
        ${A.tier === 'conceptual' ? '' : '<span class="ctl-note">lower</span>'}
        <input type="range" class="ctl-range" id="setRange" min="${r.min}" max="${r.max}" step="${r.step}" value="${val}" ${S.on || o.locked ? 'disabled' : ''} aria-label="Lift height">
        ${A.tier === 'conceptual' ? '' : '<span class="ctl-note">higher</span>'}
      </span>
      <button type="button" class="btn-step" id="btnRun" ${S.on || o.locked ? 'disabled' : ''}>▶ Lift</button>`;
  };
  A.nudgeSlider = on => {
    const w = $('sliderWrap');
    if (w) w.classList.toggle('pulse-nudge', !!on);
    if (on && $('setRange')) $('setRange').focus();
  };
  A.bindHeightCtl = onRun => {
    const range = $('setRange');
    if ((S.set === null || S.set === undefined) && range) S.set = Number(range.value);
    const clearNudge = () => {
      if (S.nudgeTimer) { clearTimeout(S.nudgeTimer); S.nudgeTimer = 0; }
      const w = $('sliderWrap');
      if (w) w.classList.remove('pulse-nudge');
    };
    if (S.nudgeTimer) clearTimeout(S.nudgeTimer);
    S.nudgeTimer = setTimeout(() => {
      S.nudgeTimer = 0;
      const w = $('sliderWrap');
      if (w && range && !range.disabled) w.classList.add('pulse-nudge');
    }, 5000);
    if (range) {
      range.addEventListener('pointerdown', clearNudge);
      range.addEventListener('input', () => {
        clearNudge();
        S.set = PE.round(Number(range.value), 1);
        $('setLabel').textContent = labelOf(S.set);
        const cone = $('stopCone');
        if (cone) cone.setAttribute('transform', `translate(0 ${Scene.yAt(S.set).toFixed(1)})`);
      });
    }
    A.on('btnRun', () => onRun(S.set));
  };

  // ---------- Page 1: ungraded prediction on Reference Heights ----------
  const CHOICES = [
    { id: '20', t: '20 J — because the crate sits 1 m above the workbench' },
    { id: '40', t: '40 J — because the crate sits 2 m above the floor' },
    { id: 'depends', t: 'It depends on where we choose h = 0' }
  ];
  A.kinds.choose = {
    scene: () => { S.mode = 'predict'; return Scene.refDemo({ act: 'predict', datum: 'none', crateH: 2, PE: null }); },
    task(pg, d) {
      const opts = `<div class="opts">${CHOICES.map(c => `<button type="button" class="opt ${d.pick === c.id ? 'opt-picked' : ''}" data-pick="${c.id}" ${d.ok ? 'disabled' : ''}>${c.t}</button>`).join('')}</div>`;
      const s = A.title(pg.title) + '<p class="task-body">A 2 kg crate rests on a shelf 1 m above a workbench, and the workbench is 1 m above the floor. How much gravitational potential energy does the crate have?' + (window.Site.graded ? ' This prediction is not graded.' : '') + '</p>' + opts;
      if (d.ok) return s + A.note('fb-ok', 'Your prediction is locked in. Next you will test both zero lines on the energy meter.') + A.actions(A.nextBtn());
      return s + A.fbHTML() + A.actions('<button type="button" class="btn-primary" id="btnLock">Lock in my prediction</button>');
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-pick]').forEach(b => b.addEventListener('click', () => { d.pick = b.dataset.pick; A.ui.fb = null; A.renderTask(); }));
      A.on('btnLock', () => {
        if (!d.pick) { A.ui.fb = { retry: true, msg: 'Pick one first.' }; return A.renderTask(); }
        A.state.prediction = d.pick; d.ok = true; A.advance();
      });
    }
  };

  // ---------- Pages 2–4: Reference Height Demos ----------
  const DEMO = {
    floor: {
      btn: '📏 Set h = 0 at the floor', want: 40, datum: 'floor',
      text: 'Press <strong>📏 Set h = 0 at the floor</strong> under the picture. Watch the height ruler and the green energy meter.',
      done: 'From the floor, the crate is <strong>2.0 m high</strong>, so the meter reads <strong>40 J</strong> (2 kg × 10 m/s² × 2 m).'
    },
    bench: {
      btn: '📏 Move h = 0 to the workbench', want: 20, datum: 'bench',
      text: 'Press <strong>📏 Move h = 0 to the workbench</strong> under the picture. The crate did not move, yet watch the height and the meter.',
      done: 'From the workbench, the crate is only <strong>1.0 m high</strong>, so the meter reads <strong>20 J</strong>! Both 40 J and 20 J are valid—absolute PE_g depends on where we set h = 0.'
    },
    change: {
      btn: '⬆ Lift to high shelf', want: 40,
      text: 'Press <strong>⬆ Lift to high shelf</strong>, then try switching <strong>h = 0</strong> between the floor and the workbench. Compare the starting and ending energy.',
      done: 'From the floor, PE_g went from 20 J to 60 J (ΔPE_g = +40 J). From the workbench, PE_g went from 0 J to 40 J (ΔPE_g = +40 J). Changing h = 0 shifts both numbers equally, so <strong>ΔPE_g stays 40 J for everyone</strong>!'
    }
  };

  A.kinds.demo = {
    enter(pg, d) {
      if (pg.act === 'change') {
        if (!d.datum) d.datum = 'floor';
        const crateH = d.step ? 3 : 1;
        Object.assign(S, { mode: 'change', datum: d.datum, crateH, PE: refPEFor(crateH, d.datum), t: d.step ? CHANGE_TIME : 0 });
      } else if (pg.act === 'floor') {
        const datum = d.step ? 'floor' : 'none';
        Object.assign(S, { mode: 'floor', datum, crateH: 2, PE: refPEFor(2, datum) });
      } else {
        const datum = d.step ? 'bench' : 'floor';
        Object.assign(S, { mode: 'bench', datum, crateH: 2, PE: refPEFor(2, datum) });
      }
    },
    scene(pg, d) {
      if (pg.act === 'change') {
        const startPE = refPEFor(1, S.datum), relH = S.datum === 'floor' ? S.crateH : S.crateH - 1;
        const boxes = [
          { label: 'Start PE_g', value: `${startPE.toFixed(1)} J` },
          { label: 'Height h', value: `${relH.toFixed(1)} m`, id: 'boxH' }
        ];
        return Scene.refDemo({ act: 'change', datum: S.datum, crateH: S.crateH, PE: S.PE, boxes });
      }
      const datumLabel = S.datum === 'none' ? 'Not set yet' : S.datum === 'floor' ? 'Floor' : 'Workbench';
      return Scene.refDemo({ act: pg.act, datum: S.datum, crateH: 2, PE: S.PE, boxes: [{ label: 'h = 0 line', value: datumLabel }] });
    },
    ctl(pg, d) {
      if (pg.act === 'change') {
        const fl = `<button type="button" class="btn-test ${S.datum === 'floor' ? 'on' : ''}" id="btnRefFloor" ${S.on ? 'disabled' : ''}>h = 0: Floor</button>`;
        const bn = `<button type="button" class="btn-test ${S.datum === 'bench' ? 'on' : ''}" id="btnRefBench" ${S.on ? 'disabled' : ''}>h = 0: Workbench</button>`;
        const go = d.step
          ? `<button type="button" class="btn-test" id="btnReplay" ${S.on ? 'disabled' : ''}>↻ Replay lift</button>`
          : `<button type="button" class="btn-step" id="btnDemo" ${S.on ? 'disabled' : ''}>${DEMO.change.btn}</button>`;
        return `${fl}${bn}${go}`;
      }
      return d.step ? '<span class="ctl-note">Done. Read the green PE_g meter.</span>' : `<button type="button" class="btn-step" id="btnDemo">${DEMO[pg.act].btn}</button>`;
    },
    bindStage(pg, d) {
      if (pg.act === 'change') {
        const setDatum = which => {
          d.datum = which; S.datum = which; S.PE = refPEFor(S.crateH, which);
          A.save(); A.renderStage(); A.renderTask();
        };
        A.on('btnRefFloor', () => setDatum('floor'));
        A.on('btnRefBench', () => setDatum('bench'));
        A.on('btnDemo', () => {
          Object.assign(S, { on: true, t: 0, crateH: 1, tick: () => { if (!S.on && !d.step) { d.step = 'read'; S.tick = null; A.save(); A.render(); } } });
          A.startAnim();
          if ($('btnDemo')) $('btnDemo').disabled = true;
        });
        A.on('btnReplay', () => {
          if (S.on) return;
          const b = $('btnReplay'); if (b) b.disabled = true;
          Object.assign(S, { on: true, t: 0, crateH: 1, tick: () => { if (!S.on) { S.tick = null; const btn = $('btnReplay'); if (btn) btn.disabled = false; } } });
          A.startAnim();
        });
        return;
      }
      A.on('btnDemo', () => {
        d.step = 'read';
        S.datum = DEMO[pg.act].datum;
        S.PE = refPEFor(2, S.datum);
        A.save(); A.render();
      });
    },
    task(pg, d) {
      const D = DEMO[pg.act];
      const s = A.title(pg.title) + `<p class="task-body">${D.text}</p>`;
      if (!d.step) return s + (S.on ? A.note('fb-retry', 'Watch the green energy meter climb.') : '') + A.actions();
      if (!d.ok) {
        const sym = pg.act === 'change' ? 'ΔPE_g' : 'PE_g';
        const ask = pg.act === 'change' ? 'How much did PE_g change (End − Start)?' : 'The green energy meter reads';
        return s + `<div class="rec-row">${A.recInput('PE', ask, 'J')}</div>` + A.fbHTML() + A.actions(A.btn('btnRecord', `Check ${sym}`, 'btn-primary', d.until));
      }
      const pred = A.state.prediction;
      const cmp = pg.act === 'bench' ? (pred === 'depends' ? ' Your prediction was right!' : pred ? ' Compare that with your prediction.' : '') : '';
      return s + A.note('fb-ok', D.done + cmp) + A.actions(A.nextBtn());
    },
    bindTask(pg, d) {
      const record = () => {
        if (A.left(d.until)) return;
        const x = PE.parseNum(A.rec.PE || '');
        if (x === null) { A.ui.fb = { retry: true, msg: pg.act === 'change' ? 'Subtract Start PE_g from End PE_g and type the change in joules.' : 'Type the number on the green PE_g meter.' }; return A.renderTask(); }
        const ok = Math.abs(x - DEMO[pg.act].want) <= 0.5;
        A.recordTry(pg.id, ok);
        if (!ok) {
          let mId = 'demo_misread', msg = 'That does not match. Look at the green energy meter.';
          if (pg.act === 'floor' && x === 20) { mId = 'ref_wrong_zero'; msg = 'That uses height from the workbench (1 m). Here h = 0 is set on the floor (2 m down).'; }
          else if (pg.act === 'bench' && x === 40) { mId = 'ref_wrong_zero'; msg = 'That is still measured from the floor. Now h = 0 is moved up to the workbench!'; }
          else if (pg.act === 'change' && (x === 60 || x === 20)) { mId = 'ref_end_only'; msg = 'That is the reading at one shelf. Subtract Start PE_g from End PE_g to get the CHANGE ΔPE_g.'; }
          else if (x <= 3) { mId = 'demo_gave_h'; msg = 'That is the height in meters. Read or subtract the joules (J) on the energy meter.'; }
          A.recordMistake(mId);
          d.miss = (d.miss || 0) + 1; d.until = A.wait(Math.min(12, 3 + 3 * d.miss));
          A.ui.fb = { retry: true, msg };
          A.save(); return A.render();
        }
        d.ok = true; A.rec = {}; A.ui.fb = null; A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
    }
  };

  // ---------- Pages 5–7: Energy Change Check (+ΔPE_g, 0 J, −ΔPE_g) ----------
  const PLAY_TIME = calm ? 0.35 : 2.6;
  const PREVIEW_TIME = calm ? 0.35 : 2.1;

  A.bindPicks = fn => document.querySelectorAll('#stage [data-pred]').forEach(g => g.addEventListener('click', () => { const [, cat] = g.dataset.pred.split(':'); fn(0, cat); }));
  A.seenMove = id => !!(A.ui.seen && A.ui.seen[id]);
  A.markSeen = id => { A.ui.seen = Object.assign({}, A.ui.seen, { [id]: true }); };

  A.previewDir = (id, done) => {
    let rest = 0;
    Object.assign(S, { mode: 'dir', on: true, t: 0, p: 0 });
    S.tick = dt => {
      if (S.p < 1) S.p = Math.min(1, S.p + dt / PREVIEW_TIME);
      else if ((rest += dt) > 0.65) { S.on = false; S.tick = null; done(); return; }
      const pic = $('dirPic');
      if (pic) pic.innerHTML = Scene.dirPic({ id, p: S.p });
    };
    A.startAnim();
  };

  function play(d, onDone) {
    const s0 = PE.SCENES[d.sc], dPE = PE.changeOf(s0);
    Object.assign(S, { mode: 'dir', on: true, t: 0, p: 0, tick: null });
    S.tick = dt => {
      S.p = Math.min(1, S.p + dt / PLAY_TIME);
      const pic = $('dirPic'), met = $('dirMeters');
      if (pic) pic.innerHTML = Scene.dirPic({ id: d.sc, p: S.p });
      if (met) met.innerHTML = Scene.dirMeters({ id: d.sc, preds: d.preds, locked: true, values: [dPE * Scene.fracOf(d.sc, S.p)] });
      if (S.p >= 1) { S.on = false; S.tick = null; onDone(); }
    };
    A.startAnim();
  }

  A.kinds.dir = {
    enter(pg, d) {
      if (!d.sc) { d.sc = pg.sc; d.seen = [pg.sc]; }
      if (!d.preds) d.preds = [];
      if (d.bad && !d.ok) A.ui.fb = { bad: true, msg: d.bad };
    },
    scene(pg, d) {
      const s0 = PE.SCENES[d.sc], done = !!d.played;
      const res = done ? PE.checkPreds(d.sc, d.preds).results.map(r => r.ok) : null;
      return Scene.dirScene({ id: d.sc, p: done ? 1 : 0, preds: d.preds, locked: done, waiting: !done && !A.seenMove(d.sc), results: res, values: done ? [PE.changeOf(s0)] : null });
    },
    bindStage(pg, d) {
      if (d.played || S.on) return;
      if (!A.seenMove(d.sc)) { A.previewDir(d.sc, () => { A.markSeen(d.sc); A.renderStage(); A.renderTask(); }); return; }
      A.bindPicks((i, cat) => { d.preds[i] = cat; A.ui.fb = null; A.save(); A.renderStage(); A.renderTask(); });
    },
    task(pg, d) {
      const s0 = PE.SCENES[d.sc];
      const tag = d.need ? `<p class="launch-tag">Right in a row: ${d.streak || 0} of ${d.need}</p>` : `<p class="launch-tag">${s0.title}</p>`;
      if (d.played) {
        const res = PE.checkPreds(d.sc, d.preds), r = res.results[0], want = PE.categoryOf(s0.motion);
        const short = c => PE.CATS.find(x => x.id === c).short;
        const line = r.ok ? `✓ ${PE.ruleOf(s0)}` : `✗ You predicted ${short(d.preds[0])}. The meter showed ${short(want)}. ${PE.ruleOf(s0)}`;
        const box = `<ul class="dir-results"><li class="${r.ok ? 'r-ok' : 'r-bad'}">${line}</li></ul>`;
        const replay = '<button type="button" class="btn-ghost" id="btnReplayDir">↻ Replay</button>';
        if (d.ok) return tag + A.title('The meter agrees with you.') + box + A.actions(A.nextBtn() + replay);
        if (d.more) return tag + A.title('The meter agrees with you.') + box + A.note('fb-ok', 'Now show it on a new one.') + A.actions('<button type="button" class="btn-primary" id="btnNew">Next one ▶</button>' + replay);
        return tag + A.title('Not yet. Look at the meter.') + box + A.actions(A.btn('btnNew', 'Try a new one ▶', 'btn-primary', d.until) + replay);
      }
      if (S.on && !A.seenMove(d.sc)) return tag + A.title(`Watch how the ${s0.obj} moves.`) + A.actions();
      if (S.on) return tag + A.title('Watch the energy meter.') + A.actions();
      const watch = '<button type="button" class="btn-ghost" id="btnWatch">↻ Watch again</button>';
      if (!d.preds[0]) return tag + A.title(`How does the ${s0.obj}'s PE_g change?`) + '<p class="task-body">Tap <strong>+ΔPE_g</strong>, <strong>0 J</strong> or <strong>−ΔPE_g</strong> on the energy meter under the picture.</p>' + A.actions(watch) + A.fbHTML();
      return tag + A.title('Press ▶ Play.') + '<p class="task-body">Watch the energy meter.</p>' + A.actions('<button type="button" class="btn-primary" id="btnPlay">▶ Play</button>' + watch) + A.fbHTML();
    },
    bindTask(pg, d) {
      A.on('btnWatch', () => { A.ui.seen = Object.assign({}, A.ui.seen, { [d.sc]: false }); A.renderStage(); A.renderTask(); });
      A.on('btnReplayDir', () => {
        if (S.on) return;
        play(d, () => { A.renderStage(); A.renderTask(); });
      });
      A.on('btnPlay', () => {
        A.renderStage();
        play(d, () => {
          const res = PE.checkPreds(d.sc, d.preds);
          d.played = true;
          A.recordTry(`${pg.id}_${d.seen.length}`, res.ok);
          if (res.ok) {
            d.streak = (d.streak || 0) + 1;
            if (d.streak >= (d.need || 1)) d.ok = true; else d.more = true;
          } else {
            A.recordMistake(res.mistake);
            Object.assign(d, { need: 2, streak: 0, bad: res.msg, until: A.wait(6) });
          }
          A.save(); A.render();
        });
        A.renderTask();
      });
      A.on('btnNew', () => {
        if (A.left(d.until)) return;
        d.sc = PE.nextScene(d.seen, d.sc); d.seen.push(d.sc);
        d.preds = []; d.played = false; d.bad = null; d.more = false; A.ui.fb = null;
        A.save(); A.render();
      });
    }
  };
})();
