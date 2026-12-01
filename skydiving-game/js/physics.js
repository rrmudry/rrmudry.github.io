// Terminal Velocity Lab — Physics Engine (RK4), Instrument Validators, Desmos Parser & Mastery Check
// Strictly g = 10 m/s² on Earth. All saved structures use plain objects (no nested arrays).

(function () {
  const G = 10;              // m/s²
  const RHO = 1.2;           // kg/m³ sea-level air density
  const START_ALT = 4000;    // m (standard jump altitude)
  const DIAL_MAX_V = 100;    // m/s airspeed dial max
  const DIAL_MAX_F = 1800;   // N drag gauge max

  const POSTURES = {
    pencil: { id: 'pencil', label: 'Pencil Dive',  short: 'Pencil', mult: 0.5,  icon: '📍' },
    belly:  { id: 'belly',  label: 'Belly Arch',   short: 'Belly',  mult: 1.0,  icon: '🤸' },
    spread: { id: 'spread', label: 'Spread Eagle', short: 'Spread', mult: 1.6,  icon: '🦅' },
    chute:  { id: 'chute',  label: 'Open Chute',   short: 'Chute',  mult: 16.0, icon: '🪂' }
  };
  const POSTURE_ORDER = ['pencil', 'belly', 'spread', 'chute'];

  const NEED_MASS = 4, MAX_MASS = 5;
  const NEED_POSTURE = 3, MAX_POSTURE = 4;

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const round = (v, d = 2) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
  const fmt = (v, d = 1) => {
    const n = round(Number(v), d);
    const s = Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(n);
    return s.replace(/^-/, '−');
  };
  const near = (v, target, rel = 0.03, abs = 0.1) => Math.abs(v - target) <= Math.max(Math.abs(target) * rel, abs);

  function parseNum(raw) {
    if (raw === null || raw === undefined) return null;
    const s = String(raw).trim().replace(',', '.').replace(/[−–]/g, '-').replace(/[^0-9.\-eE]/g, '');
    if (!s || s === '-' || s === '.') return null;
    const v = parseFloat(s);
    return Number.isFinite(v) ? v : null;
  }

  // Per-student rig so neighboring students get distinct readings
  function newRig(tier) {
    const cdABases = tier === 'conceptual' ? [0.42, 0.50] : [0.35, 0.42, 0.50, 0.58];
    const baseMasses = [60, 70, 80, 90];
    return {
      cdABase: pick(cdABases),
      baseMass: pick(baseMasses)
    };
  }

  const getCdA = (rig, postureId) => round((rig ? rig.cdABase : 0.42) * (POSTURES[postureId] || POSTURES.belly).mult, 3);
  const getK = (rig, postureId) => 0.5 * RHO * getCdA(rig, postureId);
  const calcFg = m => m * G;
  const calcDrag = (v, k) => k * v * v;
  const calcVt = (m, k) => Math.sqrt((m * G) / k);

  // Create fresh simulation state
  function newSim(m, rig, postureId) {
    const pos = POSTURES[postureId] ? postureId : 'belly';
    const cdA = getCdA(rig, pos);
    const k = 0.5 * RHO * cdA;
    const Fg = calcFg(m);
    const vt = calcVt(m, k);
    return {
      running: false,
      paused: false,
      latched: false,
      chutePulled: false,
      mass: m,
      posture: pos,
      targetPosture: pos,
      cdA,
      targetCdA: cdA,
      k,
      t: 0,
      alt: START_ALT,
      v: 0,
      Fg,
      Fdrag: 0,
      Fnet: Fg,
      a: G,
      vtTarget: vt,
      chutePullTime: null,
      history: [{ t: 0, v: 0, Fg, Fdrag: 0, Fnet: Fg, a: G, alt: START_ALT }],
      _lastSampleT: 0
    };
  }

  function pullChute(sim, rig) {
    if (!sim || sim.latched || sim.posture === 'chute' || sim.chutePulled) return false;
    sim.chutePulled = true;
    sim.chutePullTime = round(sim.t, 2);
    sim.targetPosture = 'chute';
    sim.posture = 'chute';
    sim.targetCdA = getCdA(rig, 'chute');
    sim.vtTarget = calcVt(sim.mass, 0.5 * RHO * sim.targetCdA);
    return true;
  }

  // RK4 integration step for dv/dt = g - (k/m)*v*|v|, d(alt)/dt = -v
  function rk4Step(v, alt, m, k, h) {
    const deriv = vel => G - (k / m) * vel * Math.abs(vel);
    const k1v = deriv(v);
    const k2v = deriv(v + 0.5 * h * k1v);
    const k3v = deriv(v + 0.5 * h * k2v);
    const k4v = deriv(v + h * k3v);
    const nextV = Math.max(0, v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v));
    const nextAlt = Math.max(0, alt - 0.5 * (v + nextV) * h);
    return { v: nextV, alt: nextAlt };
  }

  function stepSim(sim, dt) {
    if (!sim || !sim.running || sim.paused || sim.latched) return;
    const subSteps = Math.max(1, Math.ceil(dt / 0.02));
    const h = dt / subSteps;

    for (let i = 0; i < subSteps; i++) {
      // Smoothly deploy chute drag area over ~0.55 s if pulled mid-air
      if (Math.abs(sim.cdA - sim.targetCdA) > 1e-4) {
        const rate = 1 - Math.exp(-6.5 * h);
        sim.cdA += (sim.targetCdA - sim.cdA) * rate;
      } else {
        sim.cdA = sim.targetCdA;
      }
      sim.k = 0.5 * RHO * sim.cdA;
      const out = rk4Step(sim.v, sim.alt, sim.mass, sim.k, h);
      sim.v = out.v;
      sim.alt = out.alt;
      sim.t += h;

      sim.Fg = calcFg(sim.mass);
      sim.Fdrag = calcDrag(sim.v, sim.k);
      sim.Fnet = sim.Fg - sim.Fdrag;
      sim.a = sim.Fnet / sim.mass;
      sim.vtTarget = calcVt(sim.mass, sim.k);

      if (sim.t - sim._lastSampleT >= 0.25) {
        sim._lastSampleT = sim.t;
        sim.history.push({
          t: round(sim.t, 2),
          v: round(sim.v, 2),
          Fg: round(sim.Fg, 1),
          Fdrag: round(sim.Fdrag, 1),
          Fnet: round(sim.Fnet, 1),
          a: round(sim.a, 2),
          alt: round(sim.alt, 1)
        });
      }

      const settledCdA = Math.abs(sim.cdA - sim.targetCdA) < 0.01 * sim.targetCdA;
      const nearVt = Math.abs(sim.v - sim.vtTarget) <= 0.008 * sim.vtTarget;
      const nearZeroA = Math.abs(sim.a) <= 0.08;
      if (settledCdA && sim.t > 1.2 && ((nearVt && nearZeroA) || sim.alt <= 0)) {
        sim.latched = true;
        sim.running = false;
        sim.v = sim.vtTarget;
        sim.Fdrag = sim.Fg;
        sim.Fnet = 0;
        sim.a = 0;
        sim.history.push({
          t: round(sim.t, 2),
          v: round(sim.v, 2),
          Fg: round(sim.Fg, 1),
          Fdrag: round(sim.Fdrag, 1),
          Fnet: 0,
          a: 0,
          alt: round(sim.alt, 1)
        });
        break;
      }
    }
  }

  // ---------- Instrument reading checks (CAST-aligned: never reveals the answer) ----------
  function checkVt(raw, trueVt, m, trueFg) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, mistake: 'vt_blank', msg: 'Read the airspeed dial (loupe) and type vₜ in m/s.' };
    const tol = Math.max(1.2, 0.03 * trueVt);
    if (Math.abs(v - trueVt) <= tol) return { ok: true };
    if (Math.abs(v - m) <= 1.5 && Math.abs(trueVt - m) > 3) {
      return { ok: false, mistake: 'vt_gave_mass', msg: 'That is the mass in kg. Read the Airspeed Dial (blue needle) in m/s.' };
    }
    if (Math.abs(v - trueFg) <= 15 && Math.abs(trueVt - trueFg) > 25) {
      return { ok: false, mistake: 'vt_gave_force', msg: 'That is the force in N. Read the Airspeed Dial (m/s), not the drag gauge.' };
    }
    if (v <= 0.5) {
      return { ok: false, mistake: 'vt_zero', msg: 'Acceleration drops to 0 at terminal velocity, NOT speed! Read where the blue airspeed needle stopped.' };
    }
    if (Math.abs(v - trueVt) <= 5) {
      return { ok: false, mistake: 'vt_close', msg: 'Close! Look inside the 2.5× magnifying loupe on the Airspeed Dial—each small mark is 1 m/s.' };
    }
    return { ok: false, mistake: 'vt_far', msg: 'Check the Airspeed Dial again. Find which two 10 m/s numbers the needle sits between, then count the 1 m/s marks.' };
  }

  function checkDrag(raw, trueFg, trueVt, m) {
    const f = parseNum(raw);
    if (f === null) return { ok: false, mistake: 'fd_blank', msg: 'Read the Drag Force Gauge and type F<sub>drag</sub> in newtons.' };
    const tol = Math.max(15, 0.03 * trueFg);
    if (Math.abs(f - trueFg) <= tol) return { ok: true };
    if (Math.abs(f) <= 2) {
      return { ok: false, mistake: 'fd_zero', msg: 'Net force is 0 N at terminal velocity, NOT drag force! Look at the F<sub>drag</sub> gauge—upward drag balances gravity.' };
    }
    if (Math.abs(f - trueVt) <= 2 && Math.abs(trueFg - trueVt) > 10) {
      return { ok: false, mistake: 'fd_gave_vt', msg: 'That is the speed in m/s. Read the Drag Force Gauge (N).' };
    }
    if (Math.abs(f - m) <= 2 && Math.abs(trueFg - m) > 10) {
      return { ok: false, mistake: 'fd_gave_mass', msg: 'That is the mass in kg. Force in newtons is F<sub>g</sub> = m × 10 m/s² on the gauge.' };
    }
    if (Math.abs(f - trueFg) <= 60) {
      return { ok: false, mistake: 'fd_close', msg: 'Close! Look inside the Drag Force loupe—each small tick is 10 N and each labeled tick is 50 N.' };
    }
    return { ok: false, mistake: 'fd_far', msg: 'Check the Drag Force Gauge again. At terminal velocity, upward drag balances downward weight.' };
  }

  function checkFgTyped(raw, trueFg, m) {
    const f = parseNum(raw);
    if (f === null) return { ok: false, mistake: 'fg_blank', msg: 'Calculate weight: F<sub>g</sub> = m × 10 m/s².' };
    if (Math.abs(f - m * 9.8) <= 3 || Math.abs(f - m * 9.81) <= 3) {
      return { ok: false, mistake: 'fg_98', msg: 'In this class we use g = 10 m/s². Multiply mass by 10.' };
    }
    if (Math.abs(f - trueFg) <= 1.5) return { ok: true };
    return { ok: false, mistake: 'fg_wrong', msg: `Check F<sub>g</sub> = m × g. Multiply ${m} kg by 10 m/s².` };
  }

  // ---------- Self-contained Desmos LaTeX parser & work checker ----------
  function parseCalc(latex, degrees = true, prev = null) {
    if (!latex || typeof latex !== 'string') return null;
    const src = latex
      .replace(/\\left|\\right/g, '')
      .replace(/\\cdot|\\times/g, '*')
      .replace(/\\div/g, '/')
      .replace(/\\operatorname\{([^}]+)\}/g, '$1')
      .replace(/\s+/g, '');
    if (!src) return null;

    let i = 0;
    const nums = [], fns = [];
    const fail = () => { throw new Error('bad'); };
    const peek = s => src.startsWith(s, i);
    const take = s => { if (peek(s)) { i += s.length; return true; } return false; };
    const need = s => { if (!take(s)) fail(); };
    const rad = d => (d * Math.PI) / 180;

    function group() {
      if (take('{')) { const v = expr(); need('}'); return v; }
      if (take('(')) { const v = expr(); need(')'); return v; }
      return fail();
    }

    function funcCall() {
      const list = [['\\sin', 'sin', Math.sin, true], ['\\cos', 'cos', Math.cos, true], ['\\tan', 'tan', Math.tan, true],
        ['sin', 'sin', Math.sin, true], ['cos', 'cos', Math.cos, true], ['tan', 'tan', Math.tan, true],
        ['sqrt', 'sqrt', Math.sqrt, false], ['abs', 'abs', Math.abs, false]];
      for (const [tok, name, fn, isTrig] of list) {
        if (take(tok)) {
          fns.push(name);
          const arg = take('(') ? (function () { const v = expr(); need(')'); return v; })() : postfix();
          return isTrig ? fn(degrees ? rad(arg) : arg) : fn(arg);
        }
      }
      return null;
    }

    function atom() {
      if (take('(')) { const v = expr(); need(')'); return v; }
      if (take('{')) { const v = expr(); need('}'); return v; }
      if (take('\\frac')) { const a = group(), b = group(); return a / b; }
      if (take('\\sqrt')) {
        let n = 2;
        if (take('[')) { n = expr(); need(']'); }
        fns.push('sqrt');
        return Math.pow(group(), 1 / n);
      }
      if (take('\\pi')) return Math.PI;
      if (take('ans') || take('\\ans')) {
        if (!prev) fail();
        nums.push(...prev.nums); fns.push(...prev.fns);
        return prev.value;
      }
      const m = src.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
      if (m) { i += m[0].length; const v = parseFloat(m[0]); nums.push(v); return v; }
      const f = funcCall();
      if (f !== null) return f;
      return fail();
    }

    function postfix() {
      let v = atom();
      for (;;) {
        if (take('°')) { if (!degrees) v = rad(v); }
        else if (take('\\%')) v /= 100;
        else if (take('^')) {
          if (peek('{')) v = Math.pow(v, group());
          else { const m = src.slice(i).match(/^\d/); if (!m) fail(); i++; v = Math.pow(v, Number(m[0])); }
        } else return v;
      }
    }
    function unary() { return take('-') ? -unary() : take('+') ? unary() : postfix(); }
    function term() {
      let v = unary();
      for (;;) {
        if (take('*')) v *= unary();
        else if (take('/')) v /= unary();
        else if (i < src.length && /[\d(\\.a]/.test(src[i])) v *= unary();
        else return v;
      }
    }
    function expr() {
      let v = term();
      for (;;) {
        if (take('+')) v += term();
        else if (take('-')) v -= term();
        else return v;
      }
    }

    try {
      const value = expr();
      if (i !== src.length || !Number.isFinite(value)) return null;
      return { value, nums, fns, latex };
    } catch (e) {
      return null;
    }
  }

  function readCalculator(state) {
    const list = (state && state.expressions && state.expressions.list) || [];
    const degrees = !state || !state.settings || state.settings.degreeMode !== false;
    let prev = null, last = null, unreadable = false;
    list.forEach(item => {
      if (!item || !item.latex) return;
      const parsed = parseCalc(item.latex, degrees, prev);
      unreadable = !parsed;
      last = item.latex;
      if (parsed) prev = parsed;
    });
    if (last === null) return { empty: true };
    if (unreadable) return { unreadable: true };
    return prev;
  }

  // needs = { routes: [[a, b], ...], from: 'label', fn: 'sqrt', minNums: 2 }
  function workProblem(work, needs = {}) {
    if (!work || work.empty) return 'Type your calculation into the calculator first.';
    if (work.unreadable) return 'Finish typing the expression in the calculator.';
    const minNums = needs.minNums !== undefined ? needs.minNums : 2;
    if (!work.fns.length && work.nums.length < minNums) {
      return 'Type the full calculation into the calculator, not just a single number.';
    }
    if (needs.fn && !work.fns.includes(needs.fn)) {
      return `Use the ${needs.fn === 'sqrt' ? '√ (square root)' : needs.fn} button in your calculation.`;
    }
    if (needs.routes && needs.routes.length) {
      const ok = needs.routes.some(r => {
        const route = Array.isArray(r) ? r : (r && r.vals) || [];
        return route.every(req => work.nums.some(w => Math.abs(w - Math.abs(req)) <= Math.max(0.05, 0.02 * Math.abs(req))));
      });
      if (!ok) {
        return `Your calculation needs to use ${needs.from || 'the values from your data'}.`;
      }
    }
    return null;
  }

  // ---------- Trial validation & Guidance ----------
  function has4xMassPair(rows) {
    const massRows = (rows || []).filter(r => r.mode === 'mass');
    for (let i = 0; i < massRows.length; i++) {
      for (let j = i + 1; j < massRows.length; j++) {
        const a = massRows[i].m, b = massRows[j].m;
        if (Math.abs(a * 4 - b) < 0.01 || Math.abs(b * 4 - a) < 0.01) return [i, j];
      }
    }
    return null;
  }

  function massGuidance(rows, tier) {
    const mRows = (rows || []).filter(r => r.mode === 'mass');
    if (mRows.length >= NEED_MASS) {
      if (tier === 'conceptual' && !has4xMassPair(rows)) {
        return 'Drop one mass that is 4× bigger or ¼× smaller than one in your table (like 40 kg & 160 kg, or 30 kg & 120 kg).';
      }
      return '';
    }
    if (tier === 'conceptual') {
      if (mRows.length === 0) return 'Start light: drop 30 kg or 40 kg with Belly Arch.';
      if (!has4xMassPair(rows)) {
        const cand = mRows.find(r => r.m <= 40 || r.m >= 120);
        if (cand) {
          const pair = cand.m <= 40 ? cand.m * 4 : cand.m / 4;
          return `Now drop ${pair} kg (that is ${cand.m <= 40 ? '4× heavier' : '¼× as heavy'} than ${cand.m} kg)!`;
        }
        return 'Include a 4× pair (such as 30 kg & 120 kg, or 40 kg & 160 kg) so the pattern jumps out.';
      }
      return `Pick ${NEED_MASS - mRows.length} more mass${NEED_MASS - mRows.length > 1 ? 'es' : ''} in between.`;
    }
    const masses = mRows.map(r => r.m);
    if (!masses.some(m => m <= 50)) return 'Include a light mass (50 kg or less) so your graph has good spread.';
    if (!masses.some(m => m >= 130)) return 'Include a heavy mass (130 kg or more) so your graph has good spread.';
    return `Collect ${NEED_MASS - mRows.length} more distinct mass trial${NEED_MASS - mRows.length > 1 ? 's' : ''}.`;
  }

  function postureGuidance(rows) {
    const pRows = (rows || []).filter(r => r.mode === 'posture');
    const used = new Set(pRows.map(r => r.posture));
    if (pRows.length >= NEED_POSTURE && used.has('belly') && used.has('chute')) return '';
    if (!used.has('belly')) return 'Include Belly Arch (your baseline posture).';
    if (!used.has('chute')) return 'Include Open Chute to see high air drag.';
    return 'Test Pencil Dive or Spread Eagle too.';
  }

  function tablesReady(rows, tier) {
    const mRows = (rows || []).filter(r => r.mode === 'mass');
    const pRows = (rows || []).filter(r => r.mode === 'posture');
    const pSet = new Set(pRows.map(r => r.posture));
    const postureOk = pRows.length >= NEED_POSTURE && pSet.has('belly') && pSet.has('chute');
    if (!postureOk || mRows.length < NEED_MASS) return false;
    if (tier === 'conceptual') return !!has4xMassPair(rows);
    const ms = mRows.map(r => r.m);
    return ms.some(m => m <= 50) && ms.some(m => m >= 130);
  }

  function sampleRows(rig, tier) {
    const masses = tier === 'conceptual' ? [40, 80, 120, 160] : [40, 80, 120, 160];
    const mRows = masses.map(m => {
      const k = getK(rig, 'belly');
      return {
        mode: 'mass',
        m,
        posture: 'belly',
        cdA: getCdA(rig, 'belly'),
        Fg: calcFg(m),
        vt: round(calcVt(m, k), 1),
        Fdrag: calcFg(m)
      };
    });
    const pRows = ['pencil', 'belly', 'chute'].map(pos => {
      const m = rig.baseMass;
      const k = getK(rig, pos);
      return {
        mode: 'posture',
        m,
        posture: pos,
        cdA: getCdA(rig, pos),
        Fg: calcFg(m),
        vt: round(calcVt(m, k), 1),
        Fdrag: calcFg(m)
      };
    });
    return mRows.concat(pRows);
  }

  // ---------- Mastery Check Builder (fresh situations + F_net = m*a review) ----------
  function buildMastery(tier) {
    const items = [];
    // Q1: Equilibrium FBD & Drag Force on a fresh object
    const things1 = [
      { name: 'cargo crate', m: pick([25, 35, 45, 55]) },
      { name: 'weather sonde', m: pick([12, 18, 22, 28]) }
    ];
    const t1 = pick(things1);
    items.push({
      id: 'm1',
      kind: 'calc',
      title: 'Equilibrium Free-Body Diagram',
      scene: { type: 'eq', label: t1.name, m: t1.m },
      prompt: `A ${t1.name} (${t1.m} kg) has reached steady terminal velocity. What is the upward drag force F<sub>drag</sub>?`,
      unit: 'N',
      sym: 'F<sub>drag</sub>',
      ans: t1.m * G,
      tol: 2,
      needs: { routes: [{ vals: [t1.m, G] }], from: `${t1.m} kg and g = 10 m/s²` },
      hint: `At terminal velocity, upward F<sub>drag</sub> equals downward weight: F<sub>g</sub> = m × g = ${t1.m} kg × 10 m/s².`,
      stack: `F<sub>drag</sub> = F<sub>g</sub> = m × g\nF<sub>drag</sub> = ${t1.m} kg × 10 m/s²\nF<sub>drag</sub> = ${t1.m * G} N`
    });

    // Q2: Fresh v-t graph reading
    const vt2 = pick([28, 36, 44, 52]);
    items.push({
      id: 'm2',
      kind: 'choice_graph',
      title: 'Reading a v–t Fall Graph',
      scene: { type: 'vt', vt: vt2 },
      prompt: 'Look at this speed-vs-time graph of a falling probe. Which statement is true for Region C (the flat part)?',
      opts: [
        { k: 'eq', label: `Terminal velocity is ${vt2} m/s, and net force is 0 N` },
        { k: 'still_acc', label: `Terminal velocity is ${vt2} m/s, and acceleration is 10 m/s²` },
        { k: 'stopped', label: 'The probe has stopped moving in mid-air' }
      ],
      right: 'eq',
      hint: 'A flat horizontal line on a v–t graph means constant speed (not zero speed), so Δv = 0 and a = 0 m/s².'
    });

    // Q3: Newton's 2nd Law review (parachute opening upward net force)
    const m3 = pick([60, 70, 80, 90]);
    const fg3 = m3 * G;
    const extraA = pick([4, 5, 6]);
    const fd3 = fg3 + m3 * extraA;
    if (tier === 'conceptual') {
      items.push({
        id: 'm3',
        kind: 'choice',
        title: "Parachute Opening (Newton's 2nd Law Review)",
        scene: { type: 'chute', m: m3, Fg: fg3, Fdrag: fd3 },
        prompt: `Right after opening a chute, upward F<sub>drag</sub> is ${fd3} N while downward F<sub>g</sub> is ${fg3} N. Which way is the net force and what happens to speed?`,
        opts: [
          { k: 'up_slow', label: `F<sub>net</sub> = ${fd3 - fg3} N upward, so the skydiver slows down` },
          { k: 'down_fast', label: `F<sub>net</sub> = ${fd3 - fg3} N downward, so the skydiver speeds up` },
          { k: 'zero', label: 'F<sub>net</sub> = 0 N, so the skydiver immediately stops falling' }
        ],
        right: 'up_slow',
        hint: 'When upward drag is bigger than downward weight, the net force points UP against the downward motion—slowing the fall.'
      });
    } else {
      items.push({
        id: 'm3',
        kind: 'calc',
        title: "Parachute Impulse (Newton's 2nd Law Review)",
        scene: { type: 'chute', m: m3, Fg: fg3, Fdrag: fd3 },
        prompt: `Right after opening a chute on a ${m3} kg jumper, downward F<sub>g</sub> = ${fg3} N and upward F<sub>drag</sub> = ${fd3} N. Find the magnitude of the upward acceleration a.`,
        unit: 'm/s²',
        sym: 'a',
        ans: extraA,
        tol: 0.25,
        needs: { routes: [{ vals: [fd3 - fg3, m3] }, { vals: [fd3, fg3, m3] }], from: `F<sub>drag</sub>, F<sub>g</sub>, and ${m3} kg` },
        hint: `First find net force: F<sub>net</sub> = F<sub>drag</sub> − F<sub>g</sub> = ${fd3} N − ${fg3} N. Then divide by mass: a = F<sub>net</sub> ÷ m.`,
        stack: `F<sub>net</sub> = ${fd3} N − ${fg3} N = ${fd3 - fg3} N\na = F<sub>net</sub> ÷ m\na = ${fd3 - fg3} N ÷ ${m3} kg\na = ${extraA} m/s²`
      });
    }

    // Q4: Scaling / Prediction
    if (tier === 'conceptual') {
      const vBase = pick([22, 25, 30, 35]);
      const mBase = pick([20, 30, 40]);
      items.push({
        id: 'm4',
        kind: 'choice',
        title: 'Mass & Terminal Velocity Pattern',
        scene: { type: 'scale', m1: mBase, v1: vBase, m2: mBase * 4 },
        prompt: `Pod A (${mBase} kg) reaches v<sub>t</sub> = ${vBase} m/s. Pod B has the same shape and size, but 4× the mass (${mBase * 4} kg). What is Pod B's terminal velocity?`,
        opts: [
          { k: '2x', label: `${vBase * 2} m/s (2× as fast)` },
          { k: '4x', label: `${vBase * 4} m/s (4× as fast)` },
          { k: 'same', label: `${vBase} m/s (same speed)` }
        ],
        right: '2x',
        hint: 'Remember your own Mass Trials: 4× the mass gives 2× the terminal velocity (because F<sub>drag</sub> depends on v²).'
      });
    } else if (tier === 'cp') {
      const k4 = pick([0.2, 0.25, 0.4, 0.5]);
      const m4 = pick([50, 80, 100, 125]);
      const vt4 = round(Math.sqrt((m4 * G) / k4), 1);
      items.push({
        id: 'm4',
        kind: 'calc',
        title: 'Predict Terminal Velocity',
        scene: { type: 'pod', m: m4, k: k4 },
        prompt: `A ${m4} kg rescue pod has drag constant k = ${k4} N/(m/s)². Calculate its terminal velocity v<sub>t</sub> = √((m × g) ÷ k).`,
        unit: 'm/s',
        sym: 'v<sub>t</sub>',
        ans: vt4,
        tol: Math.max(0.8, 0.03 * vt4),
        needs: { fn: 'sqrt', routes: [{ vals: [m4, k4] }], from: `${m4} kg and k = ${k4}` },
        hint: `Compute F<sub>g</sub> = ${m4} × 10 = ${m4 * G} N, divide by ${k4}, then take the square root.`,
        stack: `v<sub>t</sub> = √(F<sub>g</sub> ÷ k)\nv<sub>t</sub> = √(${m4 * G} N ÷ ${k4})\nv<sub>t</sub> = ${vt4} m/s`
      });
    } else {
      const k4 = pick([0.25, 0.30, 0.40]);
      const m4 = pick([60, 80, 100]);
      const gMars = 3.7;
      const vtMars = round(Math.sqrt((m4 * gMars) / k4), 1);
      items.push({
        id: 'm4',
        kind: 'calc',
        title: 'Martian Lander Drop (g = 3.7 m/s²)',
        scene: { type: 'mars', m: m4, k: k4, g: gMars },
        prompt: `On Mars (g = 3.7 m/s²), a ${m4} kg lander deploys a chute with drag constant k = ${k4} N/(m/s)². Calculate its terminal velocity v<sub>t</sub>.`,
        unit: 'm/s',
        sym: 'v<sub>t</sub>',
        ans: vtMars,
        tol: Math.max(0.8, 0.03 * vtMars),
        needs: { fn: 'sqrt', routes: [{ vals: [m4, gMars, k4] }], from: `${m4} kg, g = 3.7 m/s², and k = ${k4}` },
        hint: `Use Mars gravity g = 3.7 m/s²: v<sub>t</sub> = √((${m4} × 3.7) ÷ ${k4}).`,
        stack: `v<sub>t</sub> = √((m × g) ÷ k)\nv<sub>t</sub> = √((${m4} kg × 3.7 m/s²) ÷ ${k4})\nv<sub>t</sub> = ${vtMars} m/s`
      });
    }

    return items;
  }

  const TVPhys = {
    G, RHO, START_ALT, DIAL_MAX_V, DIAL_MAX_F,
    POSTURES, POSTURE_ORDER,
    NEED_MASS, MAX_MASS, NEED_POSTURE, MAX_POSTURE,
    pick, shuffle, round, fmt, near, parseNum,
    newRig, getCdA, getK, calcFg, calcDrag, calcVt,
    newSim, pullChute, rk4Step, stepSim,
    checkVt, checkDrag, checkFgTyped,
    parseCalc, readCalculator, workProblem,
    has4xMassPair, massGuidance, postureGuidance, tablesReady, sampleRows,
    buildMastery
  };

  if (typeof window !== 'undefined') window.TVPhys = TVPhys;
  if (typeof module !== 'undefined' && module.exports) module.exports = TVPhys;
})();
