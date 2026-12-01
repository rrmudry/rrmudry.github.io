const P = require('../skydiving-game/js/physics.js');
const TVLab = require('../skydiving-game/js/app.js');

function hasNestedArray(val) {
  if (Array.isArray(val)) {
    return val.some(item => Array.isArray(item) || hasNestedArray(item));
  }
  if (val && typeof val === 'object') {
    return Object.values(val).some(hasNestedArray);
  }
  return false;
}

function hasUndefined(val) {
  if (val === undefined) return true;
  if (Array.isArray(val)) return val.some(hasUndefined);
  if (val && typeof val === 'object') return Object.values(val).some(hasUndefined);
  return false;
}

describe('Terminal Velocity Lab — Physics & Equilibrium', () => {
  test('uses g = 10 m/s² and ρ = 1.2 kg/m³', () => {
    expect(P.G).toBe(10);
    expect(P.RHO).toBe(1.2);
    expect(P.calcFg(80)).toBe(800);
  });

  test('RK4 simulation reaches theoretical terminal velocity with zero net force', () => {
    const rig = { cdABase: 0.5, baseMass: 80 };
    const sim = P.newSim(80, rig, 'belly');
    sim.running = true;
    for (let i = 0; i < 600 && !sim.latched; i++) {
      P.stepSim(sim, 0.05);
    }
    expect(sim.latched).toBe(true);
    const expectedVt = P.calcVt(80, P.getK(rig, 'belly'));
    expect(sim.v).toBeCloseTo(expectedVt, 1);
    expect(sim.Fdrag).toBeCloseTo(800, 1);
    expect(sim.Fnet).toBeCloseTo(0, 1);
    expect(sim.a).toBeCloseTo(0, 2);
  });

  test('4x mass doubles terminal velocity; 16x chute area quarters terminal velocity', () => {
    const rig = { cdABase: 0.5, baseMass: 80 };
    const kBelly = P.getK(rig, 'belly');
    const kChute = P.getK(rig, 'chute');
    expect(P.calcVt(160, kBelly) / P.calcVt(40, kBelly)).toBeCloseTo(2, 5);
    expect(P.calcVt(80, kChute) / P.calcVt(80, kBelly)).toBeCloseTo(0.25, 5);
  });

  test('mid-air pullChute produces upward net force spike and slows to canopy vt', () => {
    const rig = { cdABase: 0.42, baseMass: 80 };
    const sim = P.newSim(80, rig, 'belly');
    sim.running = true;
    for (let i = 0; i < 120; i++) P.stepSim(sim, 0.05); // 6s freefall
    const vBefore = sim.v;
    expect(vBefore).toBeGreaterThan(35);
    expect(P.pullChute(sim, rig)).toBe(true);
    for (let i = 0; i < 20; i++) P.stepSim(sim, 0.05);
    expect(sim.Fdrag).toBeGreaterThan(sim.Fg);
    expect(sim.Fnet).toBeLessThan(0);
    expect(sim.a).toBeLessThan(0);
    for (let i = 0; i < 400 && !sim.latched; i++) P.stepSim(sim, 0.05);
    expect(sim.latched).toBe(true);
    expect(sim.v).toBeLessThan(vBefore * 0.4);
  });
});

describe('Terminal Velocity Lab — CAST Instrument Validators & Desmos Work Checker', () => {
  test('checkVt accepts within tolerance and gives specific diagnostic hints', () => {
    expect(P.checkVt('51.6', 51.64, 80, 800).ok).toBe(true);
    expect(P.checkVt('80', 51.64, 80, 800).mistake).toBe('vt_gave_mass');
    expect(P.checkVt('800', 51.64, 80, 800).mistake).toBe('vt_gave_force');
    expect(P.checkVt('0', 51.64, 80, 800).mistake).toBe('vt_zero');
    expect(P.checkVt('49', 51.64, 80, 800).mistake).toBe('vt_close');
  });

  test('checkDrag catches entering 0 N net force or g = 9.8 errors', () => {
    expect(P.checkDrag('800', 800, 51.6, 80).ok).toBe(true);
    expect(P.checkDrag('0', 800, 51.6, 80).mistake).toBe('fd_zero');
    expect(P.checkDrag('51.6', 800, 51.6, 80).mistake).toBe('fd_gave_vt');
    expect(P.checkFgTyped('784', 800, 80).mistake).toBe('fg_98');
  });

  test('Desmos parser & workProblem reject bare numbers and accept real expressions', () => {
    const bare = P.readCalculator({ expressions: { list: [{ latex: '800' }] } });
    expect(P.workProblem(bare, { routes: [[80, 10]] })).toMatch(/full calculation/i);

    const valid = P.readCalculator({ expressions: { list: [{ latex: '80\\cdot 10' }] } });
    expect(valid.value).toBe(800);
    expect(P.workProblem(valid, { routes: [[80, 10]] })).toBeNull();

    const sqrtWork = P.readCalculator({ expressions: { list: [{ latex: '\\sqrt{\\frac{1000}{0.25}}' }] } });
    expect(sqrtWork.value).toBeCloseTo(63.245, 2);
    expect(P.workProblem(sqrtWork, { fn: 'sqrt', routes: [[1000, 0.25]] })).toBeNull();
  });
});

describe('Terminal Velocity Lab — Differentiation, State & Firestore Payload', () => {
  test('all 3 tiers generate valid Mastery Check items with zero nested arrays', () => {
    for (const tier of ['conceptual', 'cp', 'honors']) {
      const items = P.buildMastery(tier);
      expect(items).toHaveLength(4);
      expect(hasNestedArray(items)).toBe(false);
    }
  });

  test('buildPayload produces Firestore-safe document with zero undefined or nested arrays', () => {
    const st = TVLab.newState('honors');
    st.rows = P.sampleRows(st.rig, 'honors');
    st.mastery = { items: P.buildMastery('honors'), idx: 4, done: ['m1', 'm2', 'm3', 'm4'], missed: [] };
    st.ask = { eq: { ok: true }, mass_rel: { ok: true }, chute: { ok: true } };
    st.pred = { m: 100, val: 60, read: 60, ok: true };
    st.design = { m: 120, vmax: 8, val: 31.3, ok: true };

    const payload = TVLab.buildPayload(st, 'jdoe', { name: 'Jane Doe', tier: 'honors', period: 0 }, { email: 'jdoe@orangeusd.org' });
    expect(payload.score).toBe(10);
    expect(payload.percentage).toBe(100);
    expect(payload.isCompleted).toBe(true);
    expect(payload.class_period).toBe(0);
    expect(hasUndefined(payload)).toBe(false);
    expect(hasNestedArray(payload.labState)).toBe(false);
  });

  test('scoreState never reduces bestPoints', () => {
    const st = TVLab.newState('cp');
    st.bestPoints = 7.5;
    const sc = TVLab.scoreState(st, 'cp');
    expect(sc.points).toBe(7.5);
  });
});
