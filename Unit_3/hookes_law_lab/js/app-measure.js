// Rubber Band Stretch Lab — Part 2: Measure (pull to safe forces F in N, read ruler length L and stretch x).
(function () {
  const A = window.HLApp, { $, esc } = A, HL = window.HL, Scene = window.Scene;
  const missed = (d, id, msg) => {
    A.recordMistake(id);
    d.miss = (d.miss || 0) + 1;
    d.until = A.wait(Math.min(20, 4 + 4 * d.miss));
    A.ui.fb = { retry: true, msg };
  };

  // ---------- 1-Band Trials (5 gentle force targets, all tiers) ----------
  A.kinds.trial1 = {
    enter(pg, d) {
      const row = A.state.table1[pg.n - 1];
      d.done = !!row;
      if (row) A.rec = { L: String(row.L), x_cm: String(row.x_cm), x_m: String(row.x_m) };
    },
    scene(pg) {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6;
      const targetF = HL.targetsFor(sc).one[pg.n - 1];
      const row = A.state.table1[pg.n - 1];
      return Scene.pullScene({
        title: `1 Rubber Band · Trial ${pg.n} of 5`,
        L0, scaleMax: sc, targetF, visualX: 2.5 + pg.n * 2.2, count: 1, mode: 'parallel',
        scaleLabel: `Pull to ${HL.fmt(targetF)} N`,
        stretchLabel: row ? `stretch x = ${HL.fmt(row.x_cm)} cm` : 'stretch x = ? cm',
        totalLabel: row ? `total L = ${HL.fmt(row.L)} cm` : 'read total L on ruler',
        boxes: [
          { label: 'Resting L_0', value: `${HL.fmt(L0)} cm`, cls: 'hl-x-text' },
          { label: 'Target Force', value: `${HL.fmt(targetF)} N`, cls: 'hl-F-text' }
        ]
      });
    },
    ctl(pg) {
      const sc = A.state.setup.scaleMax || 10, targetF = HL.targetsFor(sc).one[pg.n - 1];
      const row = A.state.table1[pg.n - 1];
      return `<span class="ctl-note">${row ? `Trial ${pg.n} saved: F_1 = ${HL.fmt(row.F)} N, x = ${HL.fmt(row.x_m)} m` : `Pull 1 band gently to ${HL.fmt(targetF)} N on the Newtons side, hold steady, and read your ruler.`}</span>`;
    },
    task(pg, d) {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6;
      const targetF = HL.targetsFor(sc).one[pg.n - 1];
      const tag = `<p class="launch-tag">1 Band · Trial ${pg.n} of 5</p>`;
      const hints = [
        `Read the Newtons (N) side of your spring scale — stop at ${HL.fmt(targetF)} N.`,
        `Subtract your resting length L_0 (${HL.fmt(L0)} cm) from ruler reading L to get stretch x in cm.`,
        'Convert cm to meters by dividing by 100 (for example, 5 cm = 0.05 m).'
      ];
      if (d.done) {
        const r = A.state.table1[pg.n - 1];
        return tag + A.title(`Trial ${pg.n} recorded in your table.`)
          + A.okNote(`At F_1 = ${HL.fmt(r.F)} N: L = ${HL.fmt(r.L)} cm → stretch x = ${HL.fmt(r.x_cm)} cm (${HL.fmt(r.x_m)} m).`)
          + A.actions(`<button type="button" class="btn-secondary" id="btnEditRow">Edit reading</button>${A.nextBtn()}`);
      }
      return tag + A.title(`Pull 1 band gently until your spring scale reads ${HL.fmt(targetF)} N.`)
        + '<p class="task-body">Hold steady at that force, read total length L on your ruler, and enter all three values:</p>'
        + '<p class="conv-tip">📏 <strong>100 cm = 1 m</strong> → divide cm by 100 (example: 5 cm = 0.05 m)</p>'
        + `<div class="rec-grid">
            ${A.recInput('L', '<span class="hl-x-text">Total length L</span>', 'cm', 'on ruler')}
            ${A.recInput('x_cm', '<span class="hl-x-text">Stretch x</span>', 'cm', `L − ${HL.fmt(L0)}`)}
            ${A.recInput('x_m', '<span class="hl-x-text">Stretch x</span>', 'm', 'cm ÷ 100')}
          </div>`
        + A.fbHTML()
        + A.actions(A.btn('btnRecord', 'Record in my table', 'btn-primary', d.until))
        + A.hintsHTML(hints);
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.done || A.left(d.until)) return;
        const sc = A.state.setup.scaleMax || 10;
        const targetF = HL.targetsFor(sc).one[pg.n - 1];
        const res = HL.checkTrial1(A.rec, {
          L0: A.state.setup.L0,
          F: targetF,
          prev: pg.n > 1 ? A.state.table1[pg.n - 2] : null
        });
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.table1[pg.n - 1] = res.row;
        d.done = true; d.until = 0; A.ui.fb = null; A.rec = {};
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.on('btnEditRow', () => {
        const r = A.state.table1[pg.n - 1];
        d.done = false;
        A.rec = r ? { L: String(r.L), x_cm: String(r.x_cm), x_m: String(r.x_m) } : {};
        A.render();
      });
      A.bindRec(record);
    }
  };

  // ---------- 2-Band Side-by-Side Trials (3 trials, gentle force targets) ----------
  A.kinds.trial2 = {
    enter(pg, d) {
      const row = A.state.table2[pg.n - 1];
      d.done = !!row;
      if (row) A.rec = { L: String(row.L), x_cm: String(row.x_cm), x_m: String(row.x_m) };
    },
    scene(pg) {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6;
      const targetF = HL.targetsFor(sc).two[pg.n - 1];
      const r2 = A.state.table2[pg.n - 1];
      return Scene.pullScene({
        title: `2 Bands Side-by-Side · Trial ${pg.n} of 3`,
        L0, scaleMax: sc, targetF, visualX: 2.5 + pg.n * 2.2, count: 2, mode: 'parallel',
        scaleLabel: `Pull to ${HL.fmt(targetF)} N`,
        stretchLabel: r2 ? `stretch x = ${HL.fmt(r2.x_cm)} cm` : 'stretch x = ? cm',
        totalLabel: r2 ? `total L = ${HL.fmt(r2.L)} cm` : 'read total L on ruler',
        boxes: [
          { label: 'Resting L_0', value: `${HL.fmt(L0)} cm`, cls: 'hl-x-text' },
          { label: 'Target Force', value: `${HL.fmt(targetF)} N`, cls: 'hl-F2-text' }
        ],
        note: 'Hook 2 identical #18 bands side-by-side. Pull steadily to the target Newtons (N) and read your ruler.'
      });
    },
    ctl(pg) {
      const sc = A.state.setup.scaleMax || 10, targetF = HL.targetsFor(sc).two[pg.n - 1];
      const r2 = A.state.table2[pg.n - 1];
      return `<span class="ctl-note">${r2 ? `2-band Trial ${pg.n} saved: F_2 = ${HL.fmt(r2.F)} N, x = ${HL.fmt(r2.x_m)} m` : `Hook 2 bands side-by-side and pull until the scale reads ${HL.fmt(targetF)} N.`}</span>`;
    },
    task(pg, d) {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6;
      const targetF = HL.targetsFor(sc).two[pg.n - 1];
      const tag = `<p class="launch-tag">2 Bands Side-by-Side · Trial ${pg.n} of 3</p>`;
      if (d.done) {
        const r2 = A.state.table2[pg.n - 1];
        return tag + A.title(`2-Band Trial ${pg.n} recorded.`)
          + A.okNote(`At F_2 = ${HL.fmt(r2.F)} N: L = ${HL.fmt(r2.L)} cm → stretch x = ${HL.fmt(r2.x_cm)} cm (${HL.fmt(r2.x_m)} m).`)
          + A.actions(`<button type="button" class="btn-secondary" id="btnEditRow">Edit reading</button>${A.nextBtn()}`);
      }
      return tag + A.title(`Hook 2 bands side-by-side and pull to ${HL.fmt(targetF)} N.`)
        + '<p class="task-body">Make sure both bands are hooked evenly at both ends. Read L on your ruler and find the stretch:</p>'
        + '<p class="conv-tip">📏 <strong>100 cm = 1 m</strong> → divide cm by 100 (example: 5 cm = 0.05 m)</p>'
        + `<div class="rec-grid">
            ${A.recInput('L', '<span class="hl-x-text">Total length L</span>', 'cm', 'on ruler')}
            ${A.recInput('x_cm', '<span class="hl-x-text">Stretch x</span>', 'cm', `L − ${HL.fmt(L0)}`)}
            ${A.recInput('x_m', '<span class="hl-x-text">Stretch x</span>', 'm', 'cm ÷ 100')}
          </div>`
        + A.fbHTML()
        + A.actions(A.btn('btnRecord', 'Record 2-band trial', 'btn-primary', d.until))
        + A.hintsHTML([`Subtract your resting length L_0 (${HL.fmt(L0)} cm) from L, then divide by 100 for meters.`]);
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.done || A.left(d.until)) return;
        const sc = A.state.setup.scaleMax || 10;
        const targetF = HL.targetsFor(sc).two[pg.n - 1];
        const k1 = HL.olsSlope(A.state.table1);
        const res = HL.checkTrial2(A.rec, {
          L0: A.state.setup.L0,
          F: targetF,
          k1,
          prev: pg.n > 1 ? A.state.table2[pg.n - 2] : null
        });
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.table2[pg.n - 1] = res.row;
        d.done = true; d.until = 0; A.ui.fb = null; A.rec = {};
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.on('btnEditRow', () => { const r = A.state.table2[pg.n - 1]; d.done = false; A.rec = r ? { L: String(r.L), x_cm: String(r.x_cm), x_m: String(r.x_m) } : {}; A.render(); });
      A.bindRec(record);
    }
  };

  // ---------- Honors (P0): End-to-End Series Chain ----------
  A.kinds.seriesL0 = {
    enter(pg, d) { if (A.state.setup.L0s) d.ok = true; },
    scene() {
      const L0 = A.state.setup.L0 || 7.6, L0s = A.state.setup.L0s || HL.round(L0 * 1.95, 1);
      return Scene.pullScene({
        title: '2 Bands Looped End-to-End (Series) · Resting Length',
        L0, L0s, scaleMax: A.state.setup.scaleMax || 10, visualX: 0.2, count: 2, mode: 'series',
        scaleLabel: '0 N (just taut)',
        stretchLabel: 'unstretched chain',
        totalLabel: A.state.setup.L0s ? `L_0,series = ${HL.fmt(A.state.setup.L0s)} cm` : 'L_0,series = ? cm',
        note: 'Loop 2 identical #18 bands end-to-end into one chain, then measure L_0,series at 0 N.'
      });
    },
    task(pg, d) {
      const L0s = A.state.setup.L0s;
      const val = L0s ? HL.fmt(L0s) : A.ui.draft;
      return A.title('Loop 2 bands end-to-end and measure chain length L_0,series.')
        + '<p class="task-body">Join two #18 bands in a chain with a girth-hitch loop. Pull just taut (0 N) and read its resting length in <strong>cm</strong>.</p>'
        + `<label class="ans-row"><span class="ans-sym hl-k-text">L_0,series =</span><input id="answer" type="text" inputmode="decimal" autocomplete="off" value="${esc(val)}"><span class="ans-unit">cm</span></label>`
        + (d.ok ? A.okNote(`Chain resting length L_0,series = ${HL.fmt(L0s)} cm.`) : A.fbHTML())
        + A.actions(d.ok ? `<button type="button" class="btn-secondary" id="btnEditLs0">Change</button>${A.nextBtn()}` : A.btn('btnCheck', 'Save L_0,series', 'btn-primary', d.until));
    },
    bindTask(pg, d) {
      const submit = () => {
        if (A.left(d.until)) return;
        const res = HL.checkSeriesL0(A.ui.draft, A.state.setup.L0 || 7.6);
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.setup.L0s = res.val; d.ok = true; d.until = 0; A.ui.fb = null; A.ui.draft = '';
        A.save(); A.render();
      };
      A.on('btnCheck', submit);
      A.on('btnEditLs0', () => { d.ok = false; A.ui.draft = String(A.state.setup.L0s || ''); A.state.setup.L0s = null; A.save(); A.render(); });
    }
  };

  A.kinds.seriesTrial = {
    enter(pg, d) {
      const row = A.state.series[pg.n - 1];
      d.done = !!row;
      if (row) A.rec = { L: String(row.L), x_m: String(row.x_m) };
    },
    scene(pg) {
      const sc = A.state.setup.scaleMax || 10, L0s = A.state.setup.L0s || 14.8;
      const targetF = HL.targetsFor(sc).series[pg.n - 1];
      const r = A.state.series[pg.n - 1];
      return Scene.pullScene({
        title: `End-to-End Chain · Trial ${pg.n} of 2`,
        L0: A.state.setup.L0 || 7.6, L0s, scaleMax: sc, targetF, visualX: pg.n * 5, count: 2, mode: 'series',
        scaleLabel: `Pull to ${HL.fmt(targetF)} N`,
        stretchLabel: r ? `x_s = ${HL.fmt(r.x_cm)} cm` : 'stretch x_s = ? cm',
        totalLabel: r ? `L_s = ${HL.fmt(r.L)} cm` : 'read total L_s on ruler',
        boxes: [{ label: 'Chain L_0,s', value: `${HL.fmt(L0s)} cm`, cls: 'hl-k-text' }, { label: 'Target Force', value: `${HL.fmt(targetF)} N`, cls: 'hl-k-text' }]
      });
    },
    task(pg, d) {
      const sc = A.state.setup.scaleMax || 10, L0s = A.state.setup.L0s || 14.8;
      const targetF = HL.targetsFor(sc).series[pg.n - 1];
      const tag = `<p class="launch-tag">End-to-End Series · Trial ${pg.n} of 2</p>`;
      if (d.done) {
        const r = A.state.series[pg.n - 1];
        return tag + A.title(`Series Trial ${pg.n} recorded.`)
          + A.okNote(`At F_s = ${HL.fmt(r.F)} N: L_s = ${HL.fmt(r.L)} cm → stretch x_s = ${HL.fmt(r.x_m)} m.`)
          + A.actions(`<button type="button" class="btn-secondary" id="btnEditRow">Edit reading</button>${A.nextBtn()}`);
      }
      return tag + A.title(`Pull the 2-band chain until your spring scale reads ${HL.fmt(targetF)} N.`)
        + '<p class="task-body">Read total chain length L_s (cm) on your ruler and convert stretch (L_s − L_0,series) to meters:</p>'
        + '<p class="conv-tip">📏 <strong>100 cm = 1 m</strong> → divide cm by 100 (example: 5 cm = 0.05 m)</p>'
        + `<div class="rec-grid">
            ${A.recInput('L', '<span class="hl-x-text">Total length L_s</span>', 'cm', 'on ruler')}
            ${A.recInput('x_m', '<span class="hl-x-text">Stretch x_s</span>', 'm', `(L_s − ${HL.fmt(L0s)}) ÷ 100`)}
          </div>`
        + A.fbHTML()
        + A.actions(A.btn('btnRecord', 'Record series trial', 'btn-primary', d.until));
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.done || A.left(d.until)) return;
        const sc = A.state.setup.scaleMax || 10;
        const targetF = HL.targetsFor(sc).series[pg.n - 1];
        const k1 = HL.olsSlope(A.state.table1);
        const res = HL.checkSeriesTrial(A.rec, {
          L0s: A.state.setup.L0s,
          F: targetF,
          k1,
          prev: pg.n > 1 ? A.state.series[pg.n - 2] : null
        });
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.series[pg.n - 1] = res.row;
        d.done = true; d.until = 0; A.ui.fb = null; A.rec = {};
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.on('btnEditRow', () => { const r = A.state.series[pg.n - 1]; d.done = false; A.rec = r ? { L: String(r.L), x_m: String(r.x_m) } : {}; A.render(); });
      A.bindRec(record);
    }
  };
})();
