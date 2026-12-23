// Staircase Mechanical Power Lab — real-time physical data & calculation audit engine.
// Zero auto-filling: students enter their paper measurements and calculations, and every value
// is audited for physical plausibility and mathematical consistency against their own numbers.
// Mistake IDs feed the teacher monitor so the instructor sees what to reteach immediately.

(function () {
  const Site = (typeof window !== 'undefined' && window.Site) || { graded: true };   // site.class.js or site.public.js
  const CARD = Site.graded ? '60.0 kg reference card' : '60 kg';
  const G = 10;          // m/s², class standard
  const HP_WATTS = 746;  // 1 hp = 746 W

  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const near = (v, target, rel = 0.025, abs = 0.05) =>
    typeof v === 'number' && typeof target === 'number' && isFinite(v) && isFinite(target)
    && Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);

  function parseNum(raw) {
    if (raw === null || raw === undefined) return null;
    const s = String(raw).trim().replace(/,/g, '').replace(/[−–]/g, '-');
    if (!s) return null;
    const v = parseFloat(s.replace(/[^0-9.\-eE]/g, ''));
    return isFinite(v) ? v : null;
  }

  function fmt(v, d = 1) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    const r = round(v, d);
    return (Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : String(r)).replace(/^-/, '−');
  }

  // ---------- Part 1: Pre-Climb Measurements & Vertical Lifting Work ----------
  // truth holds the virtual climber's numbers (public site). In class it is left out, because every student's are their own.
  function auditPart1(raw = {}, truth = null) {
    const m = parseNum(raw.m);
    const Fg = parseNum(raw.Fg);
    const hStep = parseNum(raw.hStep);
    const N = parseNum(raw.N);
    const hTotal = parseNum(raw.hTotal);
    const W = parseNum(raw.W);

    const fields = {};

    // 1. Mass m (kg)
    if (m === null) {
      fields.m = { ok: false, state: 'blank', mistake: 'blank', msg: `Enter ${Site.graded ? 'your' : 'the'} mass in kg (lbs ÷ 2.2, or ${CARD}).` };
    } else if (m <= 0) {
      fields.m = { ok: false, state: 'err', mistake: 'mass_low', msg: 'Mass must be a positive number in kilograms (kg).' };
    } else if (m > 150) {
      fields.m = { ok: false, state: 'err', mistake: 'mass_lbs', msg: `That looks like pounds (or newtons). Convert pounds to kg by dividing by 2.2, or use ${Site.graded ? 'the 60.0 kg card' : CARD}.` };
    } else if (m < 25) {
      fields.m = { ok: false, state: 'err', mistake: 'mass_low', msg: 'That mass is unusually low for a person (typically 35–130 kg). Check lbs ÷ 2.2 or use 60.0 kg.' };
    } else {
      fields.m = { ok: true, state: 'ok', val: m, msg: 'Looks physically realistic.' };
    }

    // 2. Weight F_g = m × 10 (N)
    if (Fg === null) {
      fields.Fg = { ok: false, state: 'blank', mistake: 'blank', msg: 'Calculate weight: F_g = m × 10 (in newtons).' };
    } else if (!fields.m.ok) {
      fields.Fg = { ok: false, state: 'wait', mistake: null, msg: 'Fix Mass (m) first so weight can be verified.' };
    } else if (near(Fg, m * G, 0.01, 1)) {
      fields.Fg = { ok: true, state: 'ok', val: Fg, msg: 'Matches m × 10.' };
    } else if (near(Fg, m * 9.8, 0.012, 1.5)) {
      fields.Fg = { ok: false, state: 'err', mistake: 'used_98', msg: `In this ${Site.graded ? 'class' : 'lab'}, use g = 10 m/s² (not 9.8). Multiply your mass by 10.` };
    } else if (near(Fg, m / 10, 0.03, 0.2)) {
      fields.Fg = { ok: false, state: 'err', mistake: 'fg_divided', msg: 'You divided by 10 instead of multiplying. Weight is F_g = m × 10.' };
    } else if (near(Fg, m, 0.02, 0.5)) {
      fields.Fg = { ok: false, state: 'err', mistake: 'fg_forgot_g', msg: 'That is your mass in kg. Multiply by g = 10 m/s² to get weight in newtons (N).' };
    } else if (near(Fg, m + 10, 0.02, 0.5)) {
      fields.Fg = { ok: false, state: 'err', mistake: 'fg_added', msg: 'You added 10 instead of multiplying. Weight is F_g = m × 10.' };
    } else {
      fields.Fg = { ok: false, state: 'err', mistake: 'fg_wrong', msg: 'Does not match m × 10. Recalculate F_g = (your mass) × 10.' };
    }

    // 3. 1 Step Riser h_step (m)
    if (hStep === null) {
      fields.hStep = { ok: false, state: 'blank', mistake: 'blank', msg: 'Measure 1 vertical step riser in meters (cm ÷ 100).' };
    } else if (hStep >= 5 && hStep <= 35) {
      fields.hStep = { ok: false, state: 'err', mistake: 'hstep_cm', msg: 'That looks like centimeters! Divide cm by 100 to convert to meters (e.g., 18 cm = 0.18 m).' };
    } else if (hStep > 35) {
      fields.hStep = { ok: false, state: 'err', mistake: 'hstep_mm', msg: 'Way too large for 1 step in meters! If you measured in mm, divide by 1,000; if cm, divide by 100.' };
    } else if (hStep < 0.08 || hStep > 0.30) {
      fields.hStep = { ok: false, state: 'err', mistake: 'hstep_unphysical', msg: 'A real stair riser is between 0.10 m and 0.25 m (10–25 cm). Re-measure one vertical riser in meters.' };
    } else {
      fields.hStep = { ok: true, state: 'ok', val: hStep, msg: 'Realistic stair riser height.' };
    }

    // 4. Steps Climbed N
    if (N === null) {
      fields.N = { ok: false, state: 'blank', mistake: 'blank', msg: 'Count the total number of vertical steps climbed.' };
    } else if (Math.abs(N - Math.round(N)) > 1e-6) {
      fields.N = { ok: false, state: 'err', mistake: 'n_not_int', msg: 'Number of steps must be a whole number.' };
    } else if (N < 4 || N > 60) {
      fields.N = { ok: false, state: 'err', mistake: 'n_unphysical', msg: 'Check your step count: a staircase flight should be between 4 and 60 steps.' };
    } else {
      fields.N = { ok: true, state: 'ok', val: Math.round(N), msg: 'Valid step count.' };
    }

    if (truth) {
      [['m', truth.m, 0.5, 'Read the climber’s mass on the picture again.'], ['hStep', truth.hStep, 0.003, 'Read the ruler on the picture again. Divide cm by 100.'], ['N', truth.N, 0, 'Count the steps on the picture again.']].forEach(([k, want, tol, msg]) => {
        if (fields[k].ok && Math.abs(fields[k].val - want) > tol + 1e-9) fields[k] = { ok: false, state: 'err', mistake: 'bench_read', msg };
      });
    }

    // 5. Total Height h_total = N × h_step (m)
    if (hTotal === null) {
      fields.hTotal = { ok: false, state: 'blank', mistake: 'blank', msg: 'Calculate total vertical height: h_total = N × h_step.' };
    } else if (!fields.hStep.ok || !fields.N.ok) {
      fields.hTotal = { ok: false, state: 'wait', mistake: null, msg: 'Fix 1 Step Riser and Steps Climbed first.' };
    } else if (near(hTotal, N * hStep, 0.025, 0.04)) {
      fields.hTotal = { ok: true, state: 'ok', val: hTotal, msg: 'Matches N × h_step.' };
    } else if (near(hTotal, N * hStep * 100, 0.03, 1)) {
      fields.hTotal = { ok: false, state: 'err', mistake: 'htotal_cm', msg: 'That looks like centimeters! Keep h_total in meters (divide by 100).' };
    } else if (near(hTotal, N + hStep, 0.02, 0.05)) {
      fields.hTotal = { ok: false, state: 'err', mistake: 'htotal_added', msg: 'You added N + h_step. Multiply the number of steps by 1 step height: h_total = N × h_step.' };
    } else if (near(hTotal, hStep, 0.02, 0.02)) {
      fields.hTotal = { ok: false, state: 'err', mistake: 'htotal_one_step', msg: 'That is only 1 step. Multiply 1 step height by the total number of steps N.' };
    } else {
      fields.hTotal = { ok: false, state: 'err', mistake: 'htotal_wrong', msg: 'Does not match N × h_step. Recheck your multiplication.' };
    }

    // 6. Vertical Work W = F_g × h_total (J)
    if (W === null) {
      fields.W = { ok: false, state: 'blank', mistake: 'blank', msg: 'Calculate vertical lifting work: W = F_g × h_total (in joules).' };
    } else if (!fields.Fg.ok || !fields.hTotal.ok) {
      fields.W = { ok: false, state: 'wait', mistake: null, msg: 'Fix Weight (F_g) and Total Height (h_total) first.' };
    } else if (near(W, Fg * hTotal, 0.025, 6)) {
      fields.W = { ok: true, state: 'ok', val: W, msg: 'Matches F_g × h_total.' };
    } else if (near(W, m * hTotal, 0.03, 2)) {
      fields.W = { ok: false, state: 'err', mistake: 'w_forgot_g', msg: 'You used mass (kg) instead of weight F_g (N). Multiply weight F_g × h_total!' };
    } else if (fields.hStep.ok && near(W, Fg * hStep, 0.03, 3)) {
      fields.W = { ok: false, state: 'err', mistake: 'w_one_step', msg: 'That is only 1 step of work! Multiply F_g by h_total for the whole staircase.' };
    } else if (near(W, Fg / hTotal, 0.03, 2)) {
      fields.W = { ok: false, state: 'err', mistake: 'w_divided', msg: 'You divided instead of multiplying. Work is W = F_g × h_total.' };
    } else if (near(W, Fg + hTotal, 0.02, 2)) {
      fields.W = { ok: false, state: 'err', mistake: 'w_added', msg: 'You added instead of multiplying. Work is W = F_g × h_total.' };
    } else {
      fields.W = { ok: false, state: 'err', mistake: 'w_wrong', msg: 'Does not match F_g × h_total. Recheck your multiplication.' };
    }

    const keys = ['m', 'Fg', 'hStep', 'N', 'hTotal', 'W'];
    const okCount = keys.filter(k => fields[k].ok).length;
    const errors = keys.filter(k => fields[k].state === 'err').map(k => ({ field: k, mistake: fields[k].mistake, msg: fields[k].msg }));
    return {
      ok: okCount === keys.length,
      okCount,
      total: keys.length,
      fields,
      vals: { m, Fg, hStep, N: N !== null ? Math.round(N) : null, hTotal, W },
      errors
    };
  }

  // ---------- Table 1: 3-Trial Staircase Power Log ----------
  const TRIAL_NAMES = ['Trial 1 (Slow Walk)', 'Trial 2 (Normal Brisk)', 'Trial 3 (Fast Safe)'];

  function auditTrials(rawTrials = [{}, {}, {}], p1, truth = null) {
    const rows = [0, 1, 2].map(i => {
      const r = rawTrials[i] || {};
      const W = parseNum(r.W);
      const t = parseNum(r.t);
      const P = parseNum(r.P);
      const hp = parseNum(r.hp);
      const f = {};

      // Work W (must equal Part 1 W)
      if (W === null) {
        f.W = { ok: false, state: 'blank', mistake: 'blank', msg: 'Enter vertical lifting work W (J).' };
      } else if (!p1 || !p1.fields.W.ok) {
        f.W = { ok: false, state: 'wait', mistake: null, msg: 'Verify Part 1 Work (W) first.' };
      } else if (near(W, p1.vals.W, 0.025, 6)) {
        f.W = { ok: true, state: 'ok', val: W, msg: 'Matches Part 1 W.' };
      } else {
        f.W = { ok: false, state: 'err', mistake: 'trial_w_changed', msg: 'Vertical work (W = F_g × h_total) stays the SAME for Slow, Normal, and Fast climbs! Copy your Part 1 Work.' };
      }

      // Climb time t (s)
      if (t === null) {
        f.t = { ok: false, state: 'blank', mistake: 'blank', msg: 'Enter stopwatch climb time in seconds.' };
      } else if (t <= 0 || t < 0.8) {
        f.t = { ok: false, state: 'err', mistake: 'time_too_fast', msg: 'Under 0.8 s is too fast for a staircase climb. Re-check your stopwatch reading.' };
      } else if (t > 180) {
        f.t = { ok: false, state: 'err', mistake: 'time_too_slow', msg: 'Over 180 s (3 min) for one flight? Check that your time is in seconds.' };
      } else if (p1 && p1.fields.hTotal.ok && (p1.vals.hTotal / t) > 3.5) {
        f.t = { ok: false, state: 'err', mistake: 'speed_superhuman', msg: `Vertical speed would be ${fmt(p1.vals.hTotal / t, 1)} m/s (superhuman!). Double-check your time or total height.` };
      } else if (truth && Math.abs(t - truth.times[i]) > 0.051) {
        f.t = { ok: false, state: 'err', mistake: 'bench_read', msg: 'Press this climb’s button and read the stopwatch again.' };
      } else {
        f.t = { ok: true, state: 'ok', val: t, msg: 'Realistic climb time.' };
      }

      // Power P = W ÷ t (W)
      if (P === null) {
        f.P = { ok: false, state: 'blank', mistake: 'blank', msg: 'Calculate Power: P = W ÷ t (in watts).' };
      } else if (!f.W.ok || !f.t.ok) {
        f.P = { ok: false, state: 'wait', mistake: null, msg: 'Fix Work (W) and Time (t) for this trial first.' };
      } else if (near(P, W / t, 0.03, 2)) {
        f.P = { ok: true, state: 'ok', val: P, msg: 'Matches W ÷ t.' };
      } else if (near(P, t / W, 0.06, 0.002)) {
        f.P = { ok: false, state: 'err', mistake: 'p_inverted', msg: 'You divided t ÷ W (backwards!). Power is Work divided by time: P = W ÷ t.' };
      } else if (near(P, W * t, 0.03, 5)) {
        f.P = { ok: false, state: 'err', mistake: 'p_multiplied', msg: 'You multiplied W × t instead of dividing. Power is P = W ÷ t.' };
      } else if (near(P, W, 0.02, 5)) {
        f.P = { ok: false, state: 'err', mistake: 'p_is_work', msg: 'That is Work in joules. Divide Work by your climb time t to get Power in watts.' };
      } else {
        f.P = { ok: false, state: 'err', mistake: 'p_wrong', msg: 'Does not match W ÷ t for this trial. Recalculate W ÷ t.' };
      }

      // Horsepower hp = P ÷ 746
      if (hp === null) {
        f.hp = { ok: false, state: 'blank', mistake: 'blank', msg: 'Convert watts to horsepower: hp = P ÷ 746.' };
      } else if (!f.P.ok) {
        f.hp = { ok: false, state: 'wait', mistake: null, msg: 'Fix Power (P) for this trial first.' };
      } else if (near(hp, P / HP_WATTS, 0.04, 0.02)) {
        f.hp = { ok: true, state: 'ok', val: hp, msg: 'Matches P ÷ 746.' };
      } else if (near(hp, P * HP_WATTS, 0.04, 10)) {
        f.hp = { ok: false, state: 'err', mistake: 'hp_multiplied', msg: 'You multiplied by 746 instead of dividing. Horsepower is hp = P ÷ 746.' };
      } else if (near(hp, HP_WATTS / P, 0.05, 0.05)) {
        f.hp = { ok: false, state: 'err', mistake: 'hp_inverted', msg: 'You divided 746 ÷ P (backwards!). Horsepower is hp = P ÷ 746.' };
      } else if (near(hp, P, 0.03, 2)) {
        f.hp = { ok: false, state: 'err', mistake: 'hp_is_watts', msg: 'That is still in watts. Divide your watts by 746 to get horsepower (hp).' };
      } else {
        f.hp = { ok: false, state: 'err', mistake: 'hp_wrong', msg: 'Does not match P ÷ 746. Recalculate P ÷ 746.' };
      }

      const rowOk = f.W.ok && f.t.ok && f.P.ok && f.hp.ok;
      return { name: TRIAL_NAMES[i], ok: rowOk, fields: f, vals: { W, t, P, hp } };
    });

    // Cross-trial pace order check: Slow Walk (t1) > Normal (t2) > Fast (t3)
    let paceOrder = { ok: true, state: 'ok', mistake: null, msg: 'Pace order makes sense: Slow took longest, Fast took shortest.' };
    const t1 = rows[0].fields.t.ok ? rows[0].vals.t : null;
    const t2 = rows[1].fields.t.ok ? rows[1].vals.t : null;
    const t3 = rows[2].fields.t.ok ? rows[2].vals.t : null;
    if (t1 !== null && t2 !== null && t3 !== null) {
      if (!(t1 > t2 && t2 > t3)) {
        paceOrder = {
          ok: false, state: 'err', mistake: 'pace_order',
          msg: `Check your pace order: Slow Walk (${fmt(t1)} s) should take LONGER than Normal (${fmt(t2)} s), and Fast Climb (${fmt(t3)} s) should be the SHORTEST time.`
        };
      }
    } else if (t1 !== null && t3 !== null && !(t1 > t3)) {
      paceOrder = {
        ok: false, state: 'err', mistake: 'pace_order',
        msg: `Check your times: Slow Walk (${fmt(t1)} s) should take LONGER than Fast Climb (${fmt(t3)} s).`
      };
    } else {
      paceOrder = { ok: false, state: 'wait', mistake: null, msg: 'Enter all 3 climb times to verify Slow > Normal > Fast order.' };
    }

    const errors = [];
    rows.forEach((row, idx) => {
      ['W', 't', 'P', 'hp'].forEach(k => {
        if (row.fields[k].state === 'err') {
          errors.push({ trial: idx + 1, field: k, mistake: row.fields[k].mistake, msg: `${row.name}: ${row.fields[k].msg}` });
        }
      });
    });
    if (paceOrder.state === 'err') errors.push({ trial: 0, field: 'pace', mistake: 'pace_order', msg: paceOrder.msg });

    const cellsOk = rows.reduce((s, r) => s + ['W', 't', 'P', 'hp'].filter(k => r.fields[k].ok).length, 0);
    return {
      ok: rows.every(r => r.ok) && paceOrder.ok,
      cellsOk,
      totalCells: 12,
      rows,
      paceOrder,
      errors
    };
  }

  // ---------- Part 2: Lab Analysis & Benchmarks ----------
  function auditAnalysis(raw = {}, p1, tAudit, tier = 'cp') {
    const samePick = raw.samePick || '';
    const incPick = raw.incPick || '';
    const explain = String(raw.explain || '').trim();
    const bulbs = parseNum(raw.bulbs);
    const vy = parseNum(raw.vy);
    const pCheck = parseNum(raw.pCheck);

    const out = {};

    // 1a. Structured comparison
    const sameOk = samePick === 'work';
    const incOk = incPick === 'power';
    if (!samePick || !incPick) {
      out.compareChoice = { ok: false, state: 'blank', mistake: 'blank', msg: 'Select both answers: what stayed the SAME and what INCREASED.' };
    } else if (sameOk && incOk) {
      out.compareChoice = { ok: true, state: 'ok', msg: 'Correct! Total Work stayed constant while Power increased.' };
    } else if (!sameOk) {
      out.compareChoice = { ok: false, state: 'err', mistake: 'compare_same_wrong', msg: 'Look at Table 1: your weight and total height did not change, so Total Work (W) stayed the same.' };
    } else {
      out.compareChoice = { ok: false, state: 'err', mistake: 'compare_inc_wrong', msg: 'Climbing faster cuts the time t, which makes Mechanical Power (P = W ÷ t) increase dramatically.' };
    }

    // 1b. Written explanation
    const words = explain.split(/\s+/).filter(Boolean);
    const hasWork = /\b(work|height|weight|mass|joule|distance|same|constant)\b/i.test(explain);
    const hasTimePower = /\b(time|fast|faster|quick|power|watt|second|divide|less)\b/i.test(explain);
    if (!explain) {
      out.explain = { ok: false, state: 'blank', mistake: 'blank', msg: 'Explain in 1–2 sentences why Work stayed the same while Power increased.' };
    } else if (words.length < 8) {
      out.explain = { ok: false, state: 'err', mistake: 'explain_short', msg: 'Add a bit more detail (at least 1 full sentence) connecting height/work and time/power.' };
    } else if (!hasWork || !hasTimePower) {
      out.explain = { ok: false, state: 'err', mistake: 'explain_missing_link', msg: 'Mention BOTH why Work stayed the same (same height & weight) AND why Power changed (less time in P = W ÷ t).' };
    } else {
      out.explain = { ok: true, state: 'ok', msg: 'Clear physics explanation recorded.' };
    }

    // 2. 10 W LED bulb benchmark (P_3 ÷ 10)
    const t3 = tAudit && tAudit.rows[2];
    const p3 = t3 && t3.fields.P.ok ? t3.vals.P : null;
    const p1Trial = tAudit && tAudit.rows[0] && tAudit.rows[0].fields.P.ok ? tAudit.rows[0].vals.P : null;
    if (bulbs === null) {
      out.bulbs = { ok: false, state: 'blank', mistake: 'blank', msg: 'Calculate how many 10 W LED bulbs equal your Trial 3 power (P_3 ÷ 10).' };
    } else if (p3 === null) {
      out.bulbs = { ok: false, state: 'wait', mistake: null, msg: 'Verify Trial 3 Power in Table 1 first.' };
    } else if (near(bulbs, p3 / 10, 0.04, 0.5)) {
      out.bulbs = { ok: true, state: 'ok', val: bulbs, msg: `Matches Trial 3 Power ÷ 10 W.` };
    } else if (near(bulbs, p3 * 10, 0.04, 5)) {
      out.bulbs = { ok: false, state: 'err', mistake: 'bulbs_multiplied', msg: 'You multiplied by 10. Divide your Trial 3 power by 10 W per bulb.' };
    } else if (p1Trial !== null && near(bulbs, p1Trial / 10, 0.04, 0.5)) {
      out.bulbs = { ok: false, state: 'err', mistake: 'bulbs_used_t1', msg: 'That used Trial 1 (Slow Walk). Use Trial 3 (Fast Climb) power ÷ 10 W.' };
    } else if (p1 && p1.fields.W.ok && near(bulbs, p1.vals.W / 10, 0.04, 2)) {
      out.bulbs = { ok: false, state: 'err', mistake: 'bulbs_used_work', msg: 'That divided Work (J) by 10. Divide your Trial 3 Power (W) by 10 W.' };
    } else {
      out.bulbs = { ok: false, state: 'err', mistake: 'bulbs_wrong', msg: 'Does not match P_3 ÷ 10. Divide your Trial 3 Power in watts by 10.' };
    }

    // 3. Extension (required for Period 0, optional for CP): v_y = h_total ÷ t_3 and P = F_g × v_y
    const needExt = tier === 'honors';
    const t3Time = t3 && t3.fields.t.ok ? t3.vals.t : null;
    const hTot = p1 && p1.fields.hTotal.ok ? p1.vals.hTotal : null;
    const fgVal = p1 && p1.fields.Fg.ok ? p1.vals.Fg : null;

    if (vy === null) {
      out.vy = { ok: false, state: 'blank', mistake: needExt ? 'blank' : null, msg: 'Calculate vertical speed: v_y = h_total ÷ t_3 (m/s).' };
    } else if (hTot === null || t3Time === null) {
      out.vy = { ok: false, state: 'wait', mistake: null, msg: 'Verify h_total and Trial 3 time first.' };
    } else if (near(vy, hTot / t3Time, 0.04, 0.03)) {
      out.vy = { ok: true, state: 'ok', val: vy, msg: 'Matches h_total ÷ t_3.' };
    } else if (near(vy, t3Time / hTot, 0.05, 0.05)) {
      out.vy = { ok: false, state: 'err', mistake: 'vy_inverted', msg: 'You divided t_3 ÷ h_total. Vertical speed is distance ÷ time: v_y = h_total ÷ t_3.' };
    } else {
      out.vy = { ok: false, state: 'err', mistake: 'vy_wrong', msg: 'Does not match h_total ÷ t_3. Recalculate.' };
    }

    if (pCheck === null) {
      out.pCheck = { ok: false, state: 'blank', mistake: needExt ? 'blank' : null, msg: 'Verify power using P = F_g × v_y (in watts).' };
    } else if (!out.vy.ok || fgVal === null) {
      out.pCheck = { ok: false, state: 'wait', mistake: null, msg: 'Verify Weight (F_g) and v_y first.' };
    } else if (near(pCheck, fgVal * vy, 0.04, 4)) {
      out.pCheck = { ok: true, state: 'ok', val: pCheck, msg: 'Matches F_g × v_y (and matches Trial 3 Power!).' };
    } else {
      out.pCheck = { ok: false, state: 'err', mistake: 'pcheck_wrong', msg: 'Does not match F_g × v_y. Multiply your weight (N) by your vertical speed v_y (m/s).' };
    }

    const extOk = out.vy.ok && out.pCheck.ok;
    const baseOk = out.compareChoice.ok && out.explain.ok && out.bulbs.ok;
    const errors = [];
    ['compareChoice', 'explain', 'bulbs'].concat(needExt ? ['vy', 'pCheck'] : []).forEach(k => {
      if (out[k].state === 'err') errors.push({ field: k, mistake: out[k].mistake, msg: out[k].msg });
    });

    return {
      ok: needExt ? (baseOk && extOk) : baseOk,
      needExt,
      extOk,
      fields: out,
      errors
    };
  }

  // ---------- Overall Audit & Score (0–10 pts) ----------
  function auditAll(data = {}, tier = 'cp', truth = null) {
    const p1 = auditPart1(data.part1 || {}, truth);
    const trials = auditTrials(data.trials || [{}, {}, {}], p1, truth);
    const analysis = auditAnalysis(data.analysis || {}, p1, trials, tier);

    // Points breakdown (10.0 total):
    // Part 1: 3.5 pts (pro-rated across 6 verified boxes)
    const pts1 = (p1.okCount / p1.total) * 3.5;
    // Table 1: 4.0 pts (3.5 across 12 verified cells + 0.5 for valid Slow > Normal > Fast pace order)
    const pts2 = (trials.cellsOk / trials.totalCells) * 3.5 + (trials.paceOrder.ok ? 0.5 : 0);
    // Part 2: 2.5 pts
    let pts3 = 0;
    if (analysis.fields.compareChoice.ok) pts3 += 0.75;
    if (analysis.fields.explain.ok) pts3 += 0.75;
    if (tier === 'honors') {
      if (analysis.fields.bulbs.ok) pts3 += 0.5;
      if (analysis.fields.vy.ok) pts3 += 0.25;
      if (analysis.fields.pCheck.ok) pts3 += 0.25;
    } else {
      if (analysis.fields.bulbs.ok) pts3 += 1.0;
    }

    const points = round(Math.min(10, pts1 + pts2 + pts3), 2);
    const score = Math.round((points / 10) * 100);
    const allErrors = p1.errors.concat(trials.errors, analysis.errors);
    const complete = p1.ok && trials.ok && analysis.ok;

    return {
      p1, trials, analysis,
      points, score, complete,
      allErrors,
      partsDone: { part1: p1.ok, trials: trials.ok, analysis: analysis.ok }
    };
  }

  // Sample realistic dataset for teacher/preview testing
  function sampleData() {
    return {
      part1: { m: '60', Fg: '600', hStep: '0.18', N: '20', hTotal: '3.6', W: '2160' },
      trials: [
        { W: '2160', t: '12.0', P: '180', hp: '0.24' },
        { W: '2160', t: '6.0', P: '360', hp: '0.48' },
        { W: '2160', t: '3.6', P: '600', hp: '0.80' }
      ],
      analysis: {
        samePick: 'work',
        incPick: 'power',
        explain: 'Total work stayed the same because my weight and total staircase height did not change, while climbing faster decreased time and dramatically increased power (P = W ÷ t).',
        bulbs: '60',
        vy: '1.0',
        pCheck: '600'
      }
    };
  }

  // Mistake catalog for teacher monitor
  const MISTAKES = {
    mass_lbs: ['Entered mass in pounds instead of kg', 'Divide pounds by 2.2 (or use the 60.0 kg card).'],
    mass_low: ['Mass too small for a person', 'Check lbs ÷ 2.2 or adopt the 60.0 kg reference card.'],
    used_98: ['Used g = 9.8 instead of 10 m/s²', 'Remind the class to use g = 10 m/s².'],
    fg_divided: ['Divided mass by 10 for weight', 'Weight is F_g = m × 10, not m ÷ 10.'],
    fg_forgot_g: ['Copied mass (kg) as weight (N)', 'Multiply mass by g = 10 m/s² to get newtons.'],
    fg_added: ['Added 10 instead of multiplying for weight', 'Weight is F_g = m × 10.'],
    fg_wrong: ['Weight calculation error', 'Check F_g = m × 10.'],
    hstep_cm: ['Entered 1 step riser in cm instead of m', 'Divide centimeters by 100 (e.g., 18 cm = 0.18 m).'],
    hstep_mm: ['Entered 1 step riser in mm (or too large)', 'Convert single step riser to meters (~0.15–0.20 m).'],
    hstep_unphysical: ['Unphysical stair riser height', 'Re-measure one vertical step riser (0.10–0.25 m).'],
    n_not_int: ['Non-integer step count', 'Steps climbed must be a whole number.'],
    n_unphysical: ['Unrealistic step count', 'Count total vertical risers in the staircase flight.'],
    htotal_cm: ['Total height in cm instead of m', 'Keep h_total in meters (N × h_step in meters).'],
    htotal_added: ['Added N + h_step instead of multiplying', 'Multiply N × h_step for total vertical height.'],
    htotal_one_step: ['Used 1 step height as total height', 'Multiply 1 step riser by total steps N.'],
    htotal_wrong: ['Total height calculation error', 'Recheck h_total = N × h_step.'],
    w_forgot_g: ['Used mass instead of weight in W = F_g × h', 'Multiply weight F_g (N), not mass (kg), by h_total.'],
    w_one_step: ['Calculated work for 1 step only', 'Multiply F_g by h_total for the entire staircase.'],
    w_divided: ['Divided F_g ÷ h_total for work', 'Work is F_g × h_total.'],
    w_added: ['Added F_g + h_total for work', 'Work is F_g × h_total.'],
    w_wrong: ['Work calculation error', 'Recheck W = F_g × h_total.'],
    trial_w_changed: ['Changed Work across Slow/Normal/Fast trials', 'Vertical lifting work stays identical across paces (same F_g and h_total).'],
    time_too_fast: ['Impossible climb time (< 0.8 s)', 'Check stopwatch start/stop timing.'],
    time_too_slow: ['Climb time over 3 minutes', 'Verify time was recorded in seconds.'],
    speed_superhuman: ['Superhuman vertical speed (> 3.5 m/s)', 'Check stopwatch time and total height.'],
    pace_order: ['Pace times out of order (not Slow > Normal > Fast)', 'Slow Walk must take the longest time and Fast Climb the shortest.'],
    p_inverted: ['Divided t ÷ W instead of W ÷ t', 'Power is Work divided by time: P = W ÷ t.'],
    p_multiplied: ['Multiplied W × t for power', 'Power is Work divided by time: P = W ÷ t.'],
    p_is_work: ['Entered Work (J) in Power (W) column', 'Divide Work by climb time t to get watts.'],
    p_wrong: ['Power calculation error', 'Recheck P = W ÷ t.'],
    hp_multiplied: ['Multiplied watts × 746 for horsepower', 'Divide watts by 746: hp = P ÷ 746.'],
    hp_inverted: ['Divided 746 ÷ P for horsepower', 'Horsepower is P ÷ 746.'],
    hp_is_watts: ['Copied watts into horsepower column', 'Divide watts by 746 to convert to hp.'],
    hp_wrong: ['Horsepower calculation error', 'Recheck hp = P ÷ 746.'],
    compare_same_wrong: ['Missed that Work stays constant', 'Same weight + same height means identical Work across all 3 paces.'],
    compare_inc_wrong: ['Missed that Power increases with speed', 'Faster climb = smaller time t = larger Power (P = W ÷ t).'],
    explain_short: ['Analysis explanation too brief', 'Prompt student to write a complete sentence linking Work and Power.'],
    explain_missing_link: ['Explanation missed Work or Time→Power link', 'Ask student to mention both constant height/work and shorter time/higher power.'],
    bulbs_multiplied: ['Multiplied P_3 × 10 for LED bulbs', 'Divide Trial 3 watts by 10 W per bulb.'],
    bulbs_used_t1: ['Used Trial 1 power instead of Trial 3 for LED bulbs', 'Use Trial 3 (Fast Climb) power ÷ 10 W.'],
    bulbs_used_work: ['Divided Work (J) by 10 instead of Power (W)', 'Use Trial 3 Power in watts ÷ 10 W.'],
    bulbs_wrong: ['LED bulb calculation error', 'Recheck P_3 ÷ 10.'],
    vy_inverted: ['Divided t_3 ÷ h_total for vertical speed', 'Vertical speed is h_total ÷ t_3.'],
    vy_wrong: ['Vertical speed calculation error', 'Recheck v_y = h_total ÷ t_3.'],
    pcheck_wrong: ['F_g × v_y power verification error', 'Multiply F_g (N) by vertical speed v_y (m/s).']
  };

  const api = { G, HP_WATTS, round, near, parseNum, fmt, auditPart1, auditTrials, auditAnalysis, auditAll, sampleData, MISTAKES };
  if (typeof window !== 'undefined') window.StairAudit = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
