// Jumpeez Pop-Up Energy Lab — Part 4: Mystery Masses 1, 2 & 3 Showdown!
// Students grab 3 Mystery Masses from the basket, slide each onto the pop rivet of their same calibrated Jumpee,
// use their Height vs. Mass trendline to find total mass, and subtract (Jumpee + Rivet) base mass.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;
  const eAvg = () => JL.avgEnergy(A.state.trials) || A.state.graph.eAvg || 0.12;
  const baseG = () => (A.state.setup && A.state.setup.m_base_g) || 10.0;

  function infoFor(key) {
    return JL.HW.MYSTERIES.find(m => m.id === key) || { id: key, label: `Mystery Mass ${key}`, color: '#d97706' };
  }

  function getCatalog() {
    if (A.basket) return A.basket.items();   // the public site's virtual basket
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
      A.ui.confirmMys = null;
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
      if (!getCatalog().length && A.cloud && A.cloud.refreshCatalog) {
        A.cloud.refreshCatalog();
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
      const confirm = A.ui.confirmMys;

      const pickerHTML = catalog.length ? `<div class="popper-picker">
        <label for="selMysteryPopper"><strong>Which Mystery Mass did you grab from the basket?</strong></label>
        <select id="selMysteryPopper">
          <option value="">— Select a Mystery Mass —</option>
          ${catalog.map(c => {
            const taken = used.has(c.id);
            return `<option value="${A.esc(c.id)}" ${m.popperId === c.id ? 'selected' : ''} ${taken ? 'disabled' : ''}>${A.esc(c.name)}${taken ? ' (already tested)' : ''}</option>`;
          }).join('')}
        </select>
        ${dispDesc ? `<div class="popper-desc">📝 <strong>Shape / Description:</strong> ${A.esc(dispDesc)}</div>` : ''}
      </div>` : '';

      if (!hasH) {
        return `${A.title(`Mystery Mass ${slotNum} of 3 — Step 1: Launch & Measure Height`)}
          ${pickerHTML}
          <p class="task-sub">Remove the washers, slide <strong>${A.esc(dispName)}</strong> onto the pop rivet of your <strong>same calibrated Jumpee</strong>, pop it 3 times beside your 2 stacked meter sticks, average, and convert to meters.</p>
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

      const base = baseG();
      let actionButtons;
      let statusHTML = '';
      if (confirm) {
        statusHTML = `<div class="feedback fb-retry" role="status">Are you sure you want to submit <strong>${A.esc(confirm.dispName)} = ${JL.fmt(confirm.mObj, 1)} g</strong> (Total ${JL.fmt(confirm.mTot, 1)} g − Base ${JL.fmt(base, 1)} g)${window.Site.graded ? ' to the class leaderboard' : ''}?</div>`;
        actionButtons = '<button type="button" class="btn-secondary" id="btnCancelMysM">Keep Editing</button><button type="button" class="btn-primary" id="btnConfirmMysM">✓ Yes, Submit Mass</button>';
      } else if (done) {
        statusHTML = A.okNote(`Locked in <strong>${A.esc(dispName)}</strong> = <strong>${JL.fmt(m.m_obj_g, 1)} g</strong> (Total ${JL.fmt(m.m_total_g, 1)} g − Base ${JL.fmt(base, 1)} g)! ${A.basket ? A.basket.reveal(m) : window.Site.entryNote}`);
        actionButtons = `<button type="button" class="btn-secondary" id="btnEditMysH">Edit / Re-test</button>${A.nextBtn(key === 'C' ? window.Site.graded ? 'Finish Mystery Showdown ▶' : 'Finish ▶' : `Next: Mystery Mass ${slotNum + 1} ▶`)}`;
      } else {
        statusHTML = A.fbHTML();
        actionButtons = '<button type="button" class="btn-secondary" id="btnEditMysH">Edit Heights</button><button type="button" class="btn-primary" id="btnSaveMysM">Submit Object Mass</button>';
      }

      return `${A.title(`${A.esc(dispName)} — Step 2: Find Attached Object Mass`)}
        ${dispDesc ? `<div class="popper-desc">📝 <strong>Shape / Description:</strong> ${A.esc(dispDesc)}</div>` : ''}
        <p class="task-sub"><strong>${A.esc(dispName)}</strong> reached <strong>h = ${JL.fmt(m.h_m, 3)} m</strong> (${JL.fmt(m.h_avg_cm, 1)} cm). Follow the dashed line on your trendline to find its <strong>Total Mass (g)</strong>, then subtract your <strong>Jumpee + Rivet base (${JL.fmt(base, 1)} g)</strong>.</p>
        <div class="formula-box" style="display:flex;flex-direction:column;gap:0.25rem;white-space:normal;">
          <div><strong>1.</strong> Read <strong>m<sub>total</sub> (g)</strong> straight off your trendline at <strong>h = ${JL.fmt(m.h_m, 2)} m</strong></div>
          <div><strong>2.</strong> <strong>m<sub>object</sub> = m<sub>total</sub> − m<sub>base</sub></strong> <span style="font-weight:600;color:var(--text-dim);">(m<sub>base</sub> = ${JL.fmt(base, 1)} g)</span></div>
        </div>
        <div class="rec-grid">
          ${A.recInput('m_total_g', 'Total mass from trendline', 'g', 'Jumpee + Rivet + Object')}
          ${A.recInput('m_obj_g',   'Attached object mass', 'g', `m<sub>total</sub> − ${JL.fmt(base, 1)} g`)}
        </div>
        ${statusHTML}
        ${A.actions(actionButtons)}
        ${(done || confirm) ? '' : A.hintsHTML([
          `Follow the dashed line across from h = ${JL.fmt(m.h_m, 2)} m to your curve, then straight down to read Total Mass (g) on the horizontal axis.`,
          `Subtract your Jumpee + Rivet base mass (${JL.fmt(base, 1)} g): m<sub>object</sub> = m<sub>total</sub> − ${JL.fmt(base, 1)} g.`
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
          A.ui.confirmMys = null;
          A.save(); A.render();
        });
      }

      const saveH = () => {
        if (catalog.length && !(A.state.mysteries[key] && A.state.mysteries[key].popperId)) {
          A.ui.fb = { retry: true, msg: 'Choose which Mystery Mass you grabbed from the basket first!' };
          return A.renderTask();
        }
        const res = JL.auditMysteryHeight(A.rec);
        A.recordTry(`mys_${key}_h`, res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        const bareH = A.state.trials && A.state.trials[0] && A.state.trials[0].h_m;
        const estTotG = JL.predictTotalMassG(eAvg(), res.data.h_m);
        if ((bareH && res.data.h_m >= bareH * 0.99) || estTotG <= baseG() + 0.3) {
          A.recordMistake('h_too_high');
          A.ui.fb = {
            retry: true,
            msg: `That height (${JL.fmt(res.data.h_m, 2)} m) is as high as or higher than your 0-washer Jumpee${bareH ? ' (' + JL.fmt(bareH, 2) + ' m)' : ''}. Adding a mystery mass to the same Jumpee must lower its jump height. Repeat your 3 pops for this mystery mass — or go back to Part 2 to re-check your 0-washer calibration trial.`
          };
          return A.renderTask();
        }
        A.state.mysteries[key] = Object.assign(A.state.mysteries[key] || {}, res.data, { locked: false });
        A.ui.confirmMys = null;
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
          A.ui.fb = { retry: true, msg: `Check your trendline at h = ${JL.fmt(m.h_m, 2)} m — follow the dashed line across to the curve and straight down to read Total Mass in grams.` };
          return A.renderTask();
        }
        const base = baseG();
        const wantObj = mTot - base;
        if (wantObj <= 0) {
          A.recordMistake('h_too_high');
          A.ui.fb = { retry: true, msg: `Total mass from your height (${JL.fmt(mTot, 1)} g) is not heavier than your base mass (${JL.fmt(base, 1)} g). Click "Edit Heights" to repeat your 3 pops or re-check Part 2.` };
          return A.renderTask();
        }
        if (JL.close(mObj, mTot, 0.04, 0.5) && base >= 2) {
          A.recordMistake('forgot_sub_base');
          A.ui.fb = { retry: true, msg: `Don’t forget to subtract the Jumpee + Rivet base mass (${JL.fmt(base, 1)} g) from ${JL.fmt(mTot, 1)} g!` };
          return A.renderTask();
        }
        if (!JL.close(mObj, wantObj, 0.05, 0.6)) {
          A.recordMistake('sub_err');
          A.ui.fb = { retry: true, msg: `Check your subtraction: ${JL.fmt(mTot, 1)} g − ${JL.fmt(base, 1)} g.` };
          return A.renderTask();
        }
        const pickedItem = catalog.find(c => c.id === m.popperId) || null;
        const dispName = (pickedItem && pickedItem.name) || m.popperName || infoFor(key).label;
        A.ui.fb = null;
        A.ui.confirmMys = {
          mTot: Number(mTot.toFixed(1)),
          mObj: Number(mObj.toFixed(1)),
          dispName
        };
        A.renderTask();
      };

      const confirmSaveM = () => {
        const m = A.state.mysteries[key];
        const c = A.ui.confirmMys;
        if (!m || !c) return;
        A.recordTry(`mys_${key}_m`, true);
        A.state.mysteries[key] = Object.assign(m, {
          m_total_g: c.mTot,
          m_obj_g: c.mObj,
          locked: true
        });
        A.ui.confirmMys = null;
        d.ok = true;
        A.ui.fb = null;
        A.save(true); A.render();
      };

      const hasH = !!(A.state.mysteries[key] && A.state.mysteries[key].h_m);
      A.bindRec(hasH ? saveM : saveH);
      document.querySelectorAll('#taskCard [data-rec]').forEach(el => {
        el.addEventListener('input', () => { if (A.ui.confirmMys) A.ui.confirmMys = null; });
      });
      A.on('btnSaveMysH', saveH);
      A.on('btnSaveMysM', saveM);
      A.on('btnConfirmMysM', confirmSaveM);
      A.on('btnCancelMysM', () => {
        A.ui.confirmMys = null;
        A.renderTask();
      });
      A.on('btnEditMysH', () => {
        if (A.state.mysteries[key]) {
          A.state.mysteries[key].h_m = null;
          A.state.mysteries[key].locked = false;
        }
        A.ui.confirmMys = null;
        d.ok = false;
        A.ui.fb = null;
        A.save(); A.render();
      });
    }
  };
})();
