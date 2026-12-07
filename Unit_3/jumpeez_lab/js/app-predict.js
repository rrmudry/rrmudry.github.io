// Jumpeez Pop-Up Energy Lab — Part 4: Mystery Object A, B & C Showdown!
// Students launch each mystery-object Jumpee, use their Height vs. Mass trendline to find total mass,
// and subtract (Jumpee + Screw) base mass to determine the attached object's mass in grams.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;
  const eAvg = () => A.state.graph.eAvg || JL.avgEnergy(A.state.trials) || 0.12;
  const baseG = () => (A.state.setup && A.state.setup.m_base_g) || 10.0;

  function infoFor(key) {
    return JL.HW.MYSTERIES.find(m => m.id === key) || { id: key, label: `Mystery Object ${key}`, color: '#d97706' };
  }

  function getCatalog() {
    return (A.cloud && Array.isArray(A.cloud.mysteryCatalog) && A.cloud.mysteryCatalog.length) ? A.cloud.mysteryCatalog : [];
  }

  function usedPopperIds(exceptKey) {
    const mys = A.state.mysteries || {};
    const used = new Set();
    ['A', 'B', 'C'].forEach(k => {
      if (k !== exceptKey && mys[k] && mys[k].popperId) used.add(mys[k].popperId);
    });
    return used;
  }

  A.kinds.mystery = {
    enter: pg => {
      const m = (A.state.mysteries && A.state.mysteries[pg.key]) || {};
      A.rec = {
        h1_cm:     m.pops ? JL.fmt(m.pops[0]) : '',
        h2_cm:     m.pops ? JL.fmt(m.pops[1]) : '',
        h3_cm:     m.pops ? JL.fmt(m.pops[2]) : '',
        h_avg_cm:  m.h_avg_cm !== undefined && m.h_avg_cm !== null ? JL.fmt(m.h_avg_cm, 1) : '',
        h_m:       m.h_m      !== undefined && m.h_m      !== null ? JL.fmt(m.h_m, 3)      : '',
        m_total_g: m.m_total_g !== undefined && m.m_total_g !== null ? JL.fmt(m.m_total_g, 1) : '',
        m_obj_g:   m.m_obj_g   !== undefined && m.m_obj_g   !== null ? JL.fmt(m.m_obj_g, 1)   : ''
      };
      if (A.cloud && A.cloud.onCatalogReady) {
        A.cloud.onCatalogReady(() => { if (A.page() && A.page().kind === 'mystery') A.renderTask(); });
      }
    },
    scene: pg => {
      const m = (A.state.mysteries && A.state.mysteries[pg.key]) || {};
      const info = infoFor(pg.key);
      const dispName = m.popperName || info.label;
      if (!m.h_m) {
        return Scene.benchScene({ mode: 'jump', masses: 2, h_m: 0, label: `${dispName}: Launch 3 Pops Beside 2 Meter Sticks` });
      }
      return Scene.heightMassGraph({
        trials: A.state.trials,
        plotted: 5,
        showCurve: true,
        eAvg: eAvg(),
        title: `Use Your Trendline to Find ${dispName}'s Mass`,
        mysteryGuide: {
          label: dispName.length > 16 ? dispName.slice(0, 15) + '…' : dispName,
          h_m: m.h_m,
          color: info.color,
          showMass: !!m.locked
        }
      });
    },
    task: (pg, d) => {
      const key = pg.key;
      const info = infoFor(key);
      if (!A.state.mysteries) A.state.mysteries = { A: null, B: null, C: null };
      const m = A.state.mysteries[key] || {};
      const catalog = getCatalog();
      const used = usedPopperIds(key);
      const pickedItem = catalog.find(c => c.id === m.popperId) || null;
      const dispName = (pickedItem && pickedItem.name) || m.popperName || info.label;
      const dispDesc = (pickedItem && pickedItem.desc) || m.popperDesc || '';
      const slotNum = key === 'A' ? 1 : key === 'B' ? 2 : 3;
      const hasH = !!m.h_m;
      const done = !!d.ok && !!m.locked;

      const pickerHTML = catalog.length ? `<div class="popper-picker">
        <label for="selMysteryPopper"><strong>Which Mystery Popper are you testing?</strong></label>
        <select id="selMysteryPopper">
          <option value="">— Select a Mystery Popper —</option>
          ${catalog.map(c => {
            const taken = used.has(c.id);
            return `<option value="${A.esc(c.id)}" ${m.popperId === c.id ? 'selected' : ''} ${taken ? 'disabled' : ''}>${A.esc(c.name)}${taken ? ' (already tested)' : ''}</option>`;
          }).join('')}
        </select>
        ${dispDesc ? `<div class="popper-desc">📝 <strong>Description:</strong> ${A.esc(dispDesc)}</div>` : ''}
      </div>` : '';

      if (!hasH) {
        return `${A.title(`Mystery Popper ${slotNum} of 3 — Step 1: Launch & Measure Height`)}
          ${pickerHTML}
          <p class="task-sub">Pop <strong>${A.esc(dispName)}</strong> 3 times beside your 2 stacked meter sticks. Average the heights and convert to meters.</p>
          <div class="rec-col">
            ${A.recInput('h1_cm',    'Pop 1 height', 'cm', 'Top of head on meter stick')}
            ${A.recInput('h2_cm',    'Pop 2 height', 'cm', 'Top of head on meter stick')}
            ${A.recInput('h3_cm',    'Pop 3 height', 'cm', 'Top of head on meter stick')}
            ${A.recInput('h_avg_cm', 'Average height', 'cm', '(Pop 1 + Pop 2 + Pop 3) ÷ 3', 'rec-avg')}
            ${A.recInput('h_m',      'Convert to meters (m)', 'm', 'Divide average cm by 100', 'rec-conv')}
          </div>
          ${A.fbHTML()}
          ${A.actions('<button type="button" class="btn-primary" id="btnSaveMysH">Plot Height on Trendline ▶</button>')}
          ${A.hintsHTML(['Average = (Pop 1 + Pop 2 + Pop 3) ÷ 3, then divide cm by 100 to get meters.'])}`;
      }

      const E = eAvg();
      const base = baseG();
      const estTotalG = JL.predictTotalMassG(E, m.h_m);

      return `${A.title(`${A.esc(dispName)} — Step 2: Find Attached Object Mass`)}
        ${dispDesc ? `<div class="popper-desc">📝 <strong>Description:</strong> ${A.esc(dispDesc)}</div>` : ''}
        <p class="task-sub"><strong>${A.esc(dispName)}</strong> reached <strong>h = ${JL.fmt(m.h_m, 3)} m</strong> (${JL.fmt(m.h_avg_cm, 1)} cm). Follow the dashed line on your trendline to find its <strong>Total Mass (g)</strong>, then subtract your <strong>Jumpee + Screw base (${JL.fmt(base, 1)} g)</strong>.</p>
        <div class="formula-box" style="display:flex;flex-direction:column;gap:0.25rem;white-space:normal;">
          <div><strong>1.</strong> Read <strong>m<sub>total</sub> (g)</strong> straight off your trendline at <strong>h = ${JL.fmt(m.h_m, 2)} m</strong></div>
          <div><strong>2.</strong> <strong>m<sub>object</sub> = m<sub>total</sub> − m<sub>base</sub></strong> <span style="font-weight:600;color:var(--text-dim);">(m<sub>base</sub> = ${JL.fmt(base, 1)} g)</span></div>
        </div>
        <div class="rec-grid">
          ${A.recInput('m_total_g', 'Total mass from trendline', 'g', 'Jumpee + Screw + Object')}
          ${A.recInput('m_obj_g',   `Attached object mass`, 'g', `m<sub>total</sub> − ${JL.fmt(base, 1)} g`)}
        </div>
        ${done ? A.okNote(`Locked in <strong>${A.esc(dispName)}</strong> = <strong>${JL.fmt(m.m_obj_g, 1)} g</strong> (Total ${JL.fmt(m.m_total_g, 1)} g − Base ${JL.fmt(base, 1)} g)! Your entry is live on Mr. Mudry's showdown leaderboard.`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn(key === 'C' ? 'Finish Mystery Showdown ▶' : `Next: Mystery Popper ${slotNum + 1} ▶`) : '<button type="button" class="btn-secondary" id="btnEditMysH">Edit Heights</button><button type="button" class="btn-primary" id="btnSaveMysM">Submit Object Mass</button>')}
        ${done ? '' : A.hintsHTML([
          `Follow the dashed line across from h = ${JL.fmt(m.h_m, 2)} m to your curve and straight down to the Total Mass (g) axis (≈ ${JL.fmt(estTotalG, 1)} g).`,
          `Subtract your Jumpee + Screw base mass (${JL.fmt(base, 1)} g): m<sub>object</sub> = m<sub>total</sub> − ${JL.fmt(base, 1)} g.`
        ])}`;
    },
    bindTask: (pg, d) => {
      const key = pg.key;
      if (!A.state.mysteries) A.state.mysteries = { A: null, B: null, C: null };
      const catalog = getCatalog();

      const sel = document.getElementById('selMysteryPopper');
      if (sel) {
        sel.addEventListener('change', () => {
          const picked = catalog.find(c => c.id === sel.value);
          A.state.mysteries[key] = Object.assign(A.state.mysteries[key] || {}, {
            popperId: picked ? picked.id : null,
            popperName: picked ? picked.name : null,
            popperDesc: picked ? picked.desc : null
          });
          A.ui.fb = null;
          A.save(); A.render();
        });
      }

      const saveH = () => {
        if (catalog.length && !(A.state.mysteries[key] && A.state.mysteries[key].popperId)) {
          A.ui.fb = { retry: true, msg: 'Choose which Mystery Popper you are testing from the dropdown first!' };
          return A.renderTask();
        }
        const res = JL.auditMysteryHeight(A.rec);
        A.recordTry(`mys_${key}_h`, res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        A.state.mysteries[key] = Object.assign(A.state.mysteries[key] || {}, res.data, { locked: false });
        d.ok = false;
        A.ui.fb = null;
        A.save(); A.render();
      };

      const saveM = () => {
        const m = A.state.mysteries[key];
        const mTot = JL.parseNum(A.rec.m_total_g);
        const mObj = JL.parseNum(A.rec.m_obj_g);
        if (mTot === null || mObj === null) {
          A.ui.fb = { retry: true, msg: 'Enter both Total Mass (g) and Attached Object Mass (g).' };
          return A.renderTask();
        }
        const wantTotG = JL.predictTotalMassG(eAvg(), m.h_m);
        if (mTot < 1 && wantTotG >= 5) {
          A.recordMistake('kg_not_g');
          A.ui.fb = { retry: true, msg: `It looks like you entered kilograms (${JL.fmt(mTot, 4)}) instead of grams! Multiply kg by 1,000.` };
          return A.renderTask();
        }
        if (!JL.close(mTot, wantTotG, 0.16, 2.5)) {
          A.recordMistake('trendline_read');
          A.ui.fb = { retry: true, msg: `Check your trendline at h = ${JL.fmt(m.h_m, 2)} m — follow the dashed line to the curve and straight down to Total Mass in grams (around ${JL.fmt(wantTotG, 1)} g).` };
          return A.renderTask();
        }
        const base = baseG();
        const wantObj = mTot - base;
        if (JL.close(mObj, mTot, 0.04, 0.5) && base >= 2) {
          A.recordMistake('forgot_sub_base');
          A.ui.fb = { retry: true, msg: `Don’t forget to subtract the Jumpee + Screw base mass (${JL.fmt(base, 1)} g) from ${JL.fmt(mTot, 1)} g!` };
          return A.renderTask();
        }
        if (!JL.close(mObj, wantObj, 0.05, 0.6)) {
          A.recordMistake('sub_err');
          A.ui.fb = { retry: true, msg: `Check your subtraction: ${JL.fmt(mTot, 1)} g − ${JL.fmt(base, 1)} g.` };
          return A.renderTask();
        }
        A.recordTry(`mys_${key}_m`, true);
        A.state.mysteries[key] = Object.assign(m, {
          m_total_g: Number(mTot.toFixed(1)),
          m_obj_g: Number(mObj.toFixed(1)),
          locked: true
        });
        d.ok = true;
        A.ui.fb = null;
        A.save(true); A.render();
      };

      const hasH = !!(A.state.mysteries[key] && A.state.mysteries[key].h_m);
      A.bindRec(hasH ? saveM : saveH);
      A.on('btnSaveMysH', saveH);
      A.on('btnSaveMysM', saveM);
      A.on('btnEditMysH', () => {
        if (A.state.mysteries[key]) A.state.mysteries[key].h_m = null;
        d.ok = false;
        A.ui.fb = null;
        A.save(); A.render();
      });
    }
  };
})();
