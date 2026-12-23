// Staircase Mechanical Power Lab Audit — UI controller, live Power vs. Benchmark SVG,
// real-time diagnostic rendering, mistake/fix telemetry, and display controls.

(function () {
  const Site = window.Site, Audit = window.StairAudit;
  const $ = id => document.getElementById(id);

  const P1_KEYS = ['m', 'Fg', 'hStep', 'N', 'hTotal', 'W'];
  const T_KEYS = ['W', 't', 'P', 'hp'];

  let state = null, cloud = null, profile = null, tier = 'cp', truth = null;
  let activeErrors = new Set();
  let desmos = null;

  function setCalcOpen(open) {
    const panel = $('calcPanel'), btn = $('btnCalcToggle');
    if (!panel) return;
    panel.hidden = !open;
    if (btn) btn.classList.toggle('on', open);
    if (!open) return;
    if (!desmos) {
      if (window.Desmos && window.Desmos.ScientificCalculator) {
        try {
          desmos = window.Desmos.ScientificCalculator($('calcHost'), {
            degreeMode: true,
            invertedColors: document.documentElement.classList.contains('theme-dark'),
            fontSize: window.Desmos.FontSizes ? window.Desmos.FontSizes.MEDIUM : undefined
          });
        } catch (e) {
          $('calcHost').innerHTML = '<p class="calc-missing">The calculator did not load.</p>';
        }
      } else {
        $('calcHost').innerHTML = '<p class="calc-missing">Desmos calculator is unavailable offline.</p>';
      }
    } else if (desmos.resize) {
      desmos.resize();
    }
  }

  function bindCalc() {
    const panel = $('calcPanel'), head = $('calcHead');
    if (!panel || !head) return;
    $('btnCalcToggle').addEventListener('click', () => setCalcOpen(panel.hidden));
    $('btnCalcClose').addEventListener('click', () => setCalcOpen(false));
    let grab = null;
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = panel.getBoundingClientRect();
      grab = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      try { head.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    head.addEventListener('pointermove', e => {
      if (!grab) return;
      const r = panel.getBoundingClientRect();
      panel.style.left = `${Math.max(0, Math.min(window.innerWidth - r.width, e.clientX - grab.dx))}px`;
      panel.style.top = `${Math.max(0, Math.min(window.innerHeight - r.height, e.clientY - grab.dy))}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });
    head.addEventListener('pointerup', () => { grab = null; });
  }

  function newState() {
    return {
      v: 1,
      tier: 'cp',
      partner: '',
      part1: { m: '', Fg: '', hStep: '', N: '', hTotal: '', W: '' },
      trials: [
        { W: '', t: '', P: '', hp: '' },
        { W: '', t: '', P: '', hp: '' },
        { W: '', t: '', P: '', hp: '' }
      ],
      analysis: { samePick: '', incPick: '', explain: '', bulbs: '', vy: '', pCheck: '' },
      audited: { part1: false, trials: false, analysis: false },
      mistakes: {},
      auditRuns: 0,
      fixes: 0,
      bestPoints: 0,
      points: 0,
      score: 0,
      complete: false,
      startedAt: Date.now()
    };
  }

  function validState(s) {
    return !!(s && typeof s === 'object' && s.part1 && Array.isArray(s.trials) && s.trials.length === 3 && s.analysis);
  }

  function pullInputs() {
    if ($('inPartner')) state.partner = ($('inPartner').value || '').trim();
    P1_KEYS.forEach(k => { state.part1[k] = ($('in-' + k).value || '').trim(); });
    for (let i = 0; i < 3; i++) {
      T_KEYS.forEach(k => { state.trials[i][k] = ($(`t${i}-${k}`).value || '').trim(); });
    }
    state.analysis.samePick = $('selSame').value || '';
    state.analysis.incPick = $('selInc').value || '';
    state.analysis.explain = $('inExplain').value || '';
    state.analysis.bulbs = ($('inBulbs').value || '').trim();
    state.analysis.vy = ($('inVy').value || '').trim();
    state.analysis.pCheck = ($('inPCheck').value || '').trim();
  }

  function pushInputs() {
    if ($('inPartner')) $('inPartner').value = state.partner || '';
    P1_KEYS.forEach(k => { $('in-' + k).value = (state.part1 && state.part1[k]) || ''; });
    for (let i = 0; i < 3; i++) {
      T_KEYS.forEach(k => { $(`t${i}-${k}`).value = (state.trials[i] && state.trials[i][k]) || ''; });
    }
    $('selSame').value = (state.analysis && state.analysis.samePick) || '';
    $('selInc').value = (state.analysis && state.analysis.incPick) || '';
    $('inExplain').value = (state.analysis && state.analysis.explain) || '';
    $('inBulbs').value = (state.analysis && state.analysis.bulbs) || '';
    $('inVy').value = (state.analysis && state.analysis.vy) || '';
    $('inPCheck').value = (state.analysis && state.analysis.pCheck) || '';
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  const verified = pts => (Site.graded ? `✓ Verified (${pts}/${pts} pts)` : '✓ All correct');

  function renderViz(res) {
    const p1 = res.trials.rows[0].fields.P.ok ? res.trials.rows[0].vals.P : 0;
    const p2 = res.trials.rows[1].fields.P.ok ? res.trials.rows[1].vals.P : 0;
    const p3 = res.trials.rows[2].fields.P.ok ? res.trials.rows[2].vals.P : 0;
    const maxVal = Math.max(850, p1 * 1.15, p2 * 1.15, p3 * 1.15);
    const W = 440, H = 228, x0 = 52, x1 = 420, y0 = 186, y1 = 22;
    const yOf = w => y0 - (Math.min(maxVal, Math.max(0, w)) / maxVal) * (y0 - y1);

    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz-svg" role="img" aria-label="Power comparison bar chart">`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="8" class="viz-bg"/>`;

    // Horizontal grid & labels
    const step = maxVal > 1200 ? 400 : 200;
    for (let v = 0; v <= maxVal; v += step) {
      const yy = yOf(v).toFixed(1);
      s += `<line x1="${x0}" y1="${yy}" x2="${x1}" y2="${yy}" class="viz-grid"/>`;
      s += `<text x="${x0 - 6}" y="${Number(yy) + 4}" font-size="11" text-anchor="end" class="viz-dim">${v}</text>`;
    }
    s += `<line x1="${x0}" y1="${y1}" x2="${x0}" y2="${y0}" class="viz-axis"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" class="viz-axis"/>`;
    s += `<text x="14" y="${(y0 + y1) / 2}" font-size="11" text-anchor="middle" transform="rotate(-90 14 ${(y0 + y1) / 2})" class="viz-dim">Power (W)</text>`;

    // Reference dashed lines (labels rendered on top AFTER bars so bars never cover text)
    const y300 = yOf(300).toFixed(1);
    const y746 = yOf(746).toFixed(1);
    s += `<line x1="${x0}" y1="${y300}" x2="${x1}" y2="${y300}" class="viz-ref"/>`;
    s += `<line x1="${x0}" y1="${y746}" x2="${x1}" y2="${y746}" class="viz-ref"/>`;

    // 3 Trial Bars
    const bars = [
      { label: 'Slow', val: p1, cls: 'viz-bar1', x: 94 },
      { label: 'Normal', val: p2, cls: 'viz-bar2', x: 196 },
      { label: 'Fast', val: p3, cls: 'viz-bar3', x: 298 }
    ];
    bars.forEach(b => {
      const top = yOf(b.val), bh = Math.max(0, y0 - top);
      if (b.val > 0) {
        s += `<rect x="${b.x}" y="${top.toFixed(1)}" width="58" height="${bh.toFixed(1)}" rx="5" class="${b.cls}"/>`;
        s += `<text x="${b.x + 29}" y="${Math.max(y1 + 12, top - 6).toFixed(1)}" font-size="12" text-anchor="middle" class="viz-text">${Audit.fmt(b.val, 0)} W</text>`;
      } else {
        s += `<rect x="${b.x}" y="${y0 - 6}" width="58" height="6" rx="3" fill="var(--border-subtle)"/>`;
      }
      s += `<text x="${b.x + 29}" y="${y0 + 18}" font-size="12" text-anchor="middle" class="viz-text">${b.label}</text>`;
    });

    // Top-layer benchmark labels with clean background pills
    s += `<rect x="${x0 + 4}" y="${Number(y300) - 15}" width="92" height="14" rx="4" fill="var(--bg-card)" opacity="0.92"/>`
      + `<text x="${x0 + 8}" y="${Number(y300) - 4}" font-size="10" text-anchor="start" class="viz-dim">Blender (300 W)</text>`;
    s += `<rect x="${x0 + 4}" y="${Number(y746) - 15}" width="122" height="14" rx="4" fill="var(--bg-card)" opacity="0.92"/>`
      + `<text x="${x0 + 8}" y="${Number(y746) - 4}" font-size="10" text-anchor="start" class="viz-dim">1 Horsepower (746 W)</text>`;

    s += '</svg>';
    $('vizHost').innerHTML = s;
  }

  function applyAuditUI(res, opts = {}) {
    const showP1 = !!state.audited.part1;
    const showT1 = !!state.audited.trials;
    const showP2 = !!state.audited.analysis;

    // Track mistakes & fixes only when user explicitly clicks an Audit button
    if (opts.record) {
      const nextErrs = new Set();
      if (opts.scope === 'part1' || opts.scope === 'all') {
        res.p1.errors.forEach(e => nextErrs.add(`p1:${e.field}:${e.mistake}`));
      }
      if (opts.scope === 'trials' || opts.scope === 'all') {
        res.trials.errors.forEach(e => nextErrs.add(`t${e.trial}:${e.field}:${e.mistake}`));
      }
      if (opts.scope === 'analysis' || opts.scope === 'all') {
        res.analysis.errors.forEach(e => nextErrs.add(`p2:${e.field}:${e.mistake}`));
      }
      // Count previously active errors in this scope that are now resolved
      activeErrors.forEach(key => {
        const inScope = opts.scope === 'all'
          || (opts.scope === 'part1' && key.startsWith('p1:'))
          || (opts.scope === 'trials' && key.startsWith('t'))
          || (opts.scope === 'analysis' && key.startsWith('p2:'));
        if (inScope && !nextErrs.has(key)) {
          state.fixes = (state.fixes || 0) + 1;
          activeErrors.delete(key);
        }
      });
      nextErrs.forEach(key => {
        if (!activeErrors.has(key)) {
          const mId = key.split(':')[2];
          if (mId && mId !== 'blank') state.mistakes[mId] = (state.mistakes[mId] || 0) + 1;
        }
        activeErrors.add(key);
      });
      state.auditRuns = (state.auditRuns || 0) + 1;
    }

    // Part 1 fields
    P1_KEYS.forEach(k => {
      const f = res.p1.fields[k], box = $('box-' + k), inp = $('in-' + k), msg = $('msg-' + k);
      box.classList.remove('st-ok', 'st-err');
      inp.classList.remove('in-ok', 'in-err');
      msg.className = 'field-msg';
      if (!showP1) { msg.textContent = ''; return; }
      if (f.ok) {
        box.classList.add('st-ok'); inp.classList.add('in-ok');
        msg.classList.add('ok'); msg.textContent = '✓ ' + f.msg;
      } else if (f.state === 'err' || f.state === 'blank') {
        box.classList.add('st-err'); inp.classList.add('in-err');
        msg.classList.add('err'); msg.textContent = '✗ ' + f.msg;
      } else {
        msg.classList.add('wait'); msg.textContent = '⏳ ' + f.msg;
      }
    });

    // Table 1 cells
    for (let i = 0; i < 3; i++) {
      T_KEYS.forEach(k => {
        const f = res.trials.rows[i].fields[k], inp = $(`t${i}-${k}`), msg = $(`m${i}-${k}`);
        inp.classList.remove('in-ok', 'in-err');
        msg.className = 'cell-msg';
        if (!showT1) { msg.textContent = ''; return; }
        if (f.ok) {
          inp.classList.add('in-ok'); msg.classList.add('ok'); msg.textContent = '✓ OK';
        } else if (f.state === 'err' || f.state === 'blank') {
          inp.classList.add('in-err'); msg.classList.add('err'); msg.textContent = '✗ ' + f.msg;
        } else {
          msg.classList.add('wait'); msg.textContent = '⏳ ' + f.msg;
        }
      });
    }

    const pb = $('paceBanner');
    pb.className = 'pace-banner';
    if (!showT1) {
      pb.innerHTML = `Enter all 3 trials and click <strong>${Site.graded ? 'Audit' : 'Check'} Table 1</strong> to check your pace order and math.`;
    } else if (res.trials.paceOrder.ok) {
      pb.classList.add('ok'); pb.textContent = '✓ ' + res.trials.paceOrder.msg;
    } else if (res.trials.paceOrder.state === 'err') {
      pb.classList.add('err'); pb.textContent = '✗ ' + res.trials.paceOrder.msg;
    } else {
      pb.textContent = '⏳ ' + res.trials.paceOrder.msg;
    }

    // Part 2 fields
    const setMsg = (id, f, show) => {
      const el = $(id);
      el.className = 'field-msg';
      if (!show) { el.textContent = ''; return; }
      if (f.ok) { el.classList.add('ok'); el.textContent = '✓ ' + f.msg; }
      else if (f.state === 'err' || f.state === 'blank') { el.classList.add('err'); el.textContent = '✗ ' + f.msg; }
      else { el.classList.add('wait'); el.textContent = '⏳ ' + f.msg; }
    };
    setMsg('msg-compare', res.analysis.fields.compareChoice, showP2);
    setMsg('msg-explain', res.analysis.fields.explain, showP2);
    setMsg('msg-bulbs', res.analysis.fields.bulbs, showP2);
    if (tier === 'honors') {
      setMsg('msg-vy', res.analysis.fields.vy, showP2);
      setMsg('msg-pCheck', res.analysis.fields.pCheck, showP2);
    }
    const blkCmp = $('blk-compare'), blkBulbs = $('blk-bulbs'), blkExt = $('blk-ext');
    blkCmp.classList.toggle('st-ok', showP2 && res.analysis.fields.compareChoice.ok && res.analysis.fields.explain.ok);
    blkCmp.classList.toggle('st-err', showP2 && (!res.analysis.fields.compareChoice.ok || !res.analysis.fields.explain.ok));
    blkBulbs.classList.toggle('st-ok', showP2 && res.analysis.fields.bulbs.ok);
    blkBulbs.classList.toggle('st-err', showP2 && !res.analysis.fields.bulbs.ok);
    blkExt.classList.toggle('st-ok', showP2 && res.analysis.extOk);
    blkExt.classList.toggle('st-err', showP2 && tier === 'honors' && !res.analysis.extOk);

    // Header pills & tags
    $('badgePart1').textContent = res.p1.ok ? '✓ 6/6' : `${res.p1.okCount}/6`;
    $('pillPart1').classList.toggle('done', res.p1.ok);
    $('pillPart1').classList.toggle('has-err', showP1 && res.p1.errors.length > 0);
    $('tagPart1').className = 'card-tag ' + (res.p1.ok ? 'ok' : showP1 && res.p1.errors.length ? 'err' : '');
    $('tagPart1').textContent = res.p1.ok ? verified('3.5') : showP1 ? `${res.p1.okCount}/6 verified` : 'g = 10 m/s²';

    $('badgeTable1').textContent = res.trials.ok ? '✓ 12/12' : `${res.trials.cellsOk}/12`;
    $('pillTable1').classList.toggle('done', res.trials.ok);
    $('pillTable1').classList.toggle('has-err', showT1 && res.trials.errors.length > 0);
    $('tagTable1').className = 'card-tag ' + (res.trials.ok ? 'ok' : showT1 && res.trials.errors.length ? 'err' : '');
    $('tagTable1').textContent = res.trials.ok ? verified('4.0') : showT1 ? `${res.trials.cellsOk}/12 verified` : 'P = W ÷ t · hp = P ÷ 746';

    $('badgePart2').textContent = res.analysis.ok ? '✓ Done' : showP2 ? 'Fix items' : 'Pending';
    $('pillPart2').classList.toggle('done', res.analysis.ok);
    $('pillPart2').classList.toggle('has-err', showP2 && res.analysis.errors.length > 0);
    $('tagPart2').className = 'card-tag ' + (res.analysis.ok ? 'ok' : showP2 && res.analysis.errors.length ? 'err' : '');
    $('tagPart2').textContent = res.analysis.ok ? verified('2.5') : 'Use Trial 1 vs. Trial 3';

    // Score & best retention
    state.points = res.points;
    state.bestPoints = Math.max(state.bestPoints || 0, res.points);
    state.score = Math.round((state.bestPoints / 10) * 100);
    state.complete = res.complete;
    if ($('scoreChip')) $('scoreChip').textContent = `${state.bestPoints.toFixed(1)} / 10`;

    // Audit summary box
    const sum = $('auditSummary');
    if (showP2) {
      sum.hidden = false;
      sum.className = 'audit-summary ' + (res.complete ? 'ok' : 'err');
      if (!Site.graded) {
        sum.innerHTML = res.complete ? `<h3>🎉 Every number checks out!</h3><p style="margin:0;font-weight:600;">${Site.doneNote}</p>`
          : `<h3>⚠️ Some boxes need another look</h3><ul class="audit-list">${res.allErrors.map(e => `<li>${esc(e.msg)}</li>`).join('') || '<li>Fill in the boxes that are still blank, then check again.</li>'}</ul>`;
      } else if (res.complete) {
        sum.innerHTML = `<h3>🎉 All Lab Data &amp; Calculations Passed Audit! (${state.bestPoints.toFixed(1)} / 10 pts)</h3>
          <p style="margin:0;font-weight:600;">Your measurements are physically realistic, your pace order makes sense, and every calculation matches your data. Your verified lab score is saved automatically.</p>`;
      } else {
        const items = res.allErrors.length
          ? res.allErrors.map(e => `<li>${esc(e.msg)}</li>`).join('')
          : '<li>Finish any blank boxes in Part 1, Table 1, or Part 2, then click <strong>Run Full Lab Audit &amp; Submit</strong> again.</li>';
        sum.innerHTML = `<h3>⚠️ Audit Found Items to Correct (${res.points.toFixed(1)} / 10 pts so far)</h3>
          <p style="margin:0;font-weight:600;">Correct these on your paper lab sheet and above, then re-run the audit:</p>
          <ul class="audit-list">${items}</ul>`;
      }
    } else {
      sum.hidden = true;
    }

    renderViz(res);
  }

  function runAudit(scope, record = true) {
    pullInputs();
    if (scope === 'part1') state.audited.part1 = true;
    if (scope === 'trials') { state.audited.part1 = true; state.audited.trials = true; }
    if (scope === 'analysis' || scope === 'all') {
      state.audited.part1 = true; state.audited.trials = true; state.audited.analysis = true;
    }
    const res = Audit.auditAll(state, tier, truth);
    applyAuditUI(res, { record, scope });
    if (cloud && cloud.save) cloud.save(state, true);
  }

  // ---------- Display controls (light/dark synced with <meta name="color-scheme"> + font scaler) ----------
  function bindTools() {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="color-scheme"]');
    const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } };
    const syncDisplay = () => {
      const proj = root.classList.contains('projector');
      const large = root.classList.contains('fs-large');
      const dark = !proj && root.classList.contains('theme-dark');
      if (meta) meta.content = dark ? 'dark' : 'light';
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: dark });
      $('btn-theme-toggle').textContent = dark ? '☀️ Light' : '🌙 Dark';
      $('btn-font-size').textContent = proj ? '🖥️ Projector' : large ? '🔤 Large' : '🔤 Normal';
      $('btn-font-size').classList.toggle('on', proj || large);
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.remove('projector');
      root.classList.toggle('theme-dark');
      store('spl_theme', root.classList.contains('theme-dark') ? 'dark' : 'light');
      if (root.classList.contains('projector')) store('spl_font', 'normal');
      syncDisplay();
    });
    $('btn-font-size').addEventListener('click', () => {
      if (root.classList.contains('projector')) {
        root.classList.remove('projector', 'fs-large');
        store('spl_font', 'normal');
      } else if (root.classList.contains('fs-large')) {
        root.classList.remove('fs-large');
        root.classList.add('projector');
        root.classList.remove('theme-dark');
        store('spl_font', 'projector');
      } else {
        root.classList.add('fs-large');
        store('spl_font', 'large');
      }
      syncDisplay();
    });
    window.addEventListener('storage', e => {
      if (e.key === 'spl_theme') root.classList.toggle('theme-dark', e.newValue === 'dark');
      if (e.key === 'spl_font') {
        root.classList.toggle('fs-large', e.newValue === 'large');
        root.classList.toggle('projector', e.newValue === 'projector');
        if (e.newValue === 'projector') root.classList.remove('theme-dark');
      }
      syncDisplay();
    });
    syncDisplay();
  }

  // Puts a stopwatch reading in the table (public site)
  function setTime(i, seconds) {
    $(`t${i}-t`).value = seconds.toFixed(1);
    scheduleDraftSave();
  }

  let draftTimer = 0;
  function scheduleDraftSave() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      pullInputs();
      if (cloud && cloud.save) cloud.save(state, false);
    }, 800);
  }

  function start(s, c, prof) {
    state = s; cloud = c; profile = prof; tier = prof.tier || 'cp'; truth = prof.truth || null;
    state.tier = tier;
    if (!state.audited) state.audited = { part1: false, trials: false, analysis: false };
    if (!state.mistakes) state.mistakes = {};

    // Period 0 sees the v_y & F_g × v_y verification card (never labeled "Honors" for P1–6)
    $('blk-ext').hidden = tier !== 'honors';

    pushInputs();
    bindTools();
    bindCalc();

    $('btnAudit1').addEventListener('click', () => runAudit('part1', true));
    $('btnAudit2').addEventListener('click', () => runAudit('trials', true));
    $('btnAuditAll').addEventListener('click', () => runAudit('all', true));

    document.querySelectorAll('main input, main select, main textarea').forEach(el => {
      el.addEventListener('input', scheduleDraftSave);
      el.addEventListener('change', scheduleDraftSave);
    });

    if (prof.teacher || prof.preview) {
      $('btnSampleData').hidden = false;
      $('btnSampleData').addEventListener('click', () => {
        const d = Audit.sampleData();
        state.part1 = d.part1;
        state.trials = d.trials;
        state.analysis = d.analysis;
        pushInputs();
        runAudit('all', false);
      });
    }
    if (prof.teacher) $('btnMonitor').hidden = false;

    const initialRes = Audit.auditAll(state, tier, truth);
    applyAuditUI(initialRes, { record: false, scope: 'all' });
  }

  window.StairLabApp = { start, newState, validState, bindTools, setTime, debug: () => ({ state, tier }) };
})();
