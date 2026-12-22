// Physics, trial rules, questions, missions and lesson structure for castle-crash-lab
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
['physics', 'lesson', 'site.class', 'ragdoll'].forEach(f => require(`../castle-crash-lab/js/${f}.js`));
const CC = global.CC, L = global.Lesson, Engine = global.Engine, KINDS = ['impulse', 'limit', 'limitB', 'half', 'heavy', 'findF', 'speed', 'bounce', 'dist', 'area'];

// An independent check: step the motion in tiny slices of time from a = −F ÷ m
function stepped(run, tEnd, dt = 1e-5) {
  let v = run.v0, x = 0;
  for (let i = 0; i < Math.round(tEnd / dt); i++) { const a = -run.at((i + 0.5) * dt).F / run.m; x += v * dt + a * dt * dt / 2; v += a * dt; }
  return { v, x };
}

describe('the crash', () => {
  test('100 kg at 6 m/s stopped in 0.4 s: 1500 N, 600 N·s, 1.2 m', () => {
    const r = CC.makeCrash({ m: 100, v0: 6, T: 0.4 });
    expect(r.peak).toBeCloseTo(1500); expect(r.J).toBeCloseTo(600); expect(r.vf).toBe(0); expect(r.deep).toBeCloseTo(1.2);
    expect(r.at(-1)).toMatchObject({ F: 0, v: 6, x: -6 }); expect(r.at(0.2).v).toBeCloseTo(3); expect(r.at(5)).toMatchObject({ F: 0, v: 0 });
  });
  test('the exact formulas agree with stepping through a = F ÷ m', () => {
    [CC.makeCrash({ m: 80, v0: 5, T: 0.3 }), CC.makeCrash({ m: 60, v0: 4, vf: -2, T: 0.25 }), CC.makeCrash({ m: 100, v0: 4, pulse: [[0, 0], [0.12, 2000], [0.3, 0]] }), CC.freeCrash({ m: 100, v0: 6, push: 1000, thick: 1 })].forEach(r => {
      [0.03, 0.1, 0.21, r.T, r.T + 0.2].forEach(t => { const s = stepped(r, t), e = r.at(t); expect(e.v).toBeCloseTo(s.v, 1); expect(e.x).toBeCloseTo(s.x, 2); });
    });
  });
  test('impulse equals the change in momentum at every moment, for every barrier', () => CC.RIGS.forEach(c => CC.BARRIERS.forEach(b => {
    const r = CC.crash(c, b.id); expect(r.J).toBeCloseTo(c.m * c.v); expect(r.vf).toBe(0);
    [0.01, 0.04, 0.2, 0.7].forEach(t => { const s = r.at(t); expect(s.J).toBeCloseTo(c.m * (c.v - s.v), 6); });
  })));
  test('a bounce turns the cart around at the deepest point', () => {
    const r = CC.makeCrash({ m: 60, v0: 4, vf: -2, T: 0.3 }); expect(r.vf).toBeCloseTo(-2); expect(r.at(0.2).v).toBeCloseTo(0); expect(r.deep).toBeCloseTo(r.at(0.2).x); expect(r.J).toBeCloseTo(360);
  });
  test('open lab: a thick barrier stops the cart by itself, and a thin one lets it reach the stone', () => {
    const ok = CC.freeCrash({ m: 100, v0: 6, push: 1200, thick: 1.5 }); expect(ok.hitWall).toBe(false); expect(ok.deep).toBeCloseTo(1.5); expect(ok.T).toBeCloseTo(0.5);
    CC.MATERIALS.forEach(x => { const r = CC.freeCrash({ m: 100, v0: 6, push: x.push, thick: 3 }); expect(r.hitWall).toBe(false); expect(r.T).toBeCloseTo(CC.barrier(x.id).T); expect(r.peak).toBeCloseTo(x.push); expect(CC.looksLike(x.push)).toBe(x.id);
      expect(CC.freeCrash({ m: 100, v0: 6, push: x.push, thick: 2 }).peak).toBeCloseTo(r.peak); });   // thicker does not mean softer
    const thin = CC.freeCrash({ m: 100, v0: 6, push: 1200, thick: 1 }); expect(thin.hitWall).toBe(true); expect(thin.peak).toBeGreaterThan(5000); expect(thin.J).toBeCloseTo(600); expect(thin.vf).toBeCloseTo(0);
    for (let k = 0; k < 400; k++) { const o = { m: 60 + 20 * (k % 7), v0: 1 + k % 8, push: 500 + 100 * (k % 56), thick: (k % 31) / 10 }, r = CC.freeCrash(o); expect(r.J).toBeCloseTo(o.m * o.v0, 5); expect(r.vf).toBeCloseTo(0, 6); expect(r.deep).toBeLessThan(3.45); }
  });
});

describe('collecting data', () => {
  test('forces are whole numbers and every point fits on the graph', () => CC.RIGS.forEach(rig => L.TIERS.forEach(tier => {
    const g = CC.graphSpec(tier, rig); expect(g.yMax / g.yStep).toBeLessThanOrEqual(13);
    CC.sampleTable(rig).concat(CC.rowOf(rig, 'straw')).forEach(r => { expect(r.F % 1).toBe(0); const p = { x: CC.xOf(tier, r), y: r.F }; expect(p.x).toBeLessThanOrEqual(g.xMax); expect(p.y).toBeLessThanOrEqual(g.yMax); expect(CC.checkPlot(g, p, p).ok).toBe(true); });
  })));
  test('every trial rule can be met, straw is never offered, and repeats are turned away', () => {
    const table = CC.sampleTable({ m: 100, v: 6 });
    L.TIERS.forEach(tier => table.forEach((r, i) => expect(CC.trialRule(tier, i + 1, table, r.b).ok).toBe(true)));
    expect(CC.trialRule('cp', 3, table, table[0].b).ok).toBe(false); expect(CC.trialRule('cp', 1, [], null).ok).toBe(false); expect(CC.TESTS.some(b => b.id === 'straw')).toBe(false);
  });
  test('readings explain what went wrong without giving the value', () => {
    expect(CC.checkReading('0.05', 0.05, 't').ok).toBe(true); expect(CC.checkReading('.6', 0.6, 't').ok).toBe(true); expect(CC.checkReading('12,000', 12000, 'F').ok).toBe(true);
    expect(CC.checkReading('0.5', 0.05, 't').mistake).toBe('decimal'); expect(CC.checkReading('0.06', 0.05, 't').ok).toBeFalsy();
    expect(CC.checkReading('0.2', 3000, 'F', { other: 0.2 }).mistake).toBe('swapped'); expect(CC.checkReading('300', 3000, 'F').msg).not.toMatch(/3000/);
  });
});

// Turn "In the calculator: ..." hints into what Desmos would report, so the hint, the work check and the answer are tested together
const latex = h => h.replace(/.*In the calculator: /, '').replace(/−/g, '-').replace(/×/g, '\\cdot ').replace(/÷/g, '/');
function hintWorks(q) {
  const p = Engine.parseCalc(latex(q.hints[q.hints.length - 1]), true); expect(p).toBeTruthy();
  expect(CC.workProblem(CC.chainWork([p]), q.needs)).toBeNull();
  expect(CC.grade(q, String(Number(p.value.toFixed(4)))).ok).toBe(true);
  expect(q.mistake(q.target)).toBeNull(); expect(CC.workProblem({ nums: [q.target], fns: [] }, q.needs)).toBeTruthy();
}
const asks = (tier, st) => L.PARTS.flatMap(p => L.pages(p.id, tier)).filter(p => p.kind === 'ask').map(p => p.q(st));

describe('questions', () => {
  test('each last hint leads to a correct answer that passes the work check', () => L.TIERS.forEach(tier => CC.RIGS.forEach(rig => CC.DUELS.forEach(duel => {
    const st = Object.assign(L.newState(null, tier), { rig, duel, table: CC.sampleTable(rig), pts: [5, 2] });
    asks(tier, st).forEach(q => (q.calc ? hintWorks(q) : expect(CC.grade(q, String(q.target)).ok).toBe(true)));
  }))));
  test('missions: fair numbers, working hints and useful mistakes', () => L.TIERS.forEach(tier => KINDS.filter(k => !CC.SETUP.includes(k)).forEach(kind => {
    for (let i = 0; i < 60; i++) { const m = CC.newMission(kind, tier), q = CC.missionQ(m, tier), r = CC.runOf(m); hintWorks(q); expect(r.J).toBeCloseTo(m.m * (m.v + (m.back || 0)), 5); expect(CC.grade(q, '').mistake).toBe('blank'); expect(r.deep).toBeLessThan(2.5); }
  })));
  test('barrier missions: exactly one slider setting is right, and the rest are explained', () => L.TIERS.forEach(tier => CC.SETUP.forEach(kind => {
    for (let i = 0; i < 100; i++) { const m = CC.newMission(kind, tier); let right = 0;
      for (let k = 1; k <= 16; k++) { const T = Math.round(k * 5) / 100, c = CC.checkSetup(m, T); if (c.ok) { right++; expect(c.r.peak).toBeCloseTo(m.limit); } else { expect(c.why).toBeTruthy(); expect(c.mistake === 'too_long').toBe(c.r.peak < m.limit); } } expect(right).toBe(1); }
  })));
  test('a bounce always needs more force than a plain stop', () => { for (let i = 0; i < 50; i++) { const m = CC.newMission('bounce', 'cp'); expect(CC.missionQ(m, 'cp').target).toBeGreaterThan(m.m * m.v / m.T); expect(CC.missionQ(m, 'honors').target).toBeLessThan(0); } });
  test('Periods 1–3 are never asked to divide by a decimal or solve an equation', () => { const st = Object.assign(L.newState(1, 'conceptual'), { table: CC.sampleTable({ m: 100, v: 6 }), rig: { m: 100, v: 6 } }); asks('conceptual', st).forEach(q => q.hints.forEach(h => expect(h).not.toMatch(/÷ 0/))); });
});

describe('the lesson', () => {
  test('page ids are unique, and saved work is valid with no arrays inside arrays', () => L.TIERS.forEach(tier => {
    L.PARTS.forEach(p => { const ids = L.pages(p.id, tier).map(x => x.id); expect(new Set(ids).size).toBe(ids.length); });
    const s = JSON.parse(JSON.stringify(L.newState(2, tier))); expect(L.valid(s)).toBe(true); expect(L.valid({})).toBe(false); expect(JSON.stringify(s)).not.toMatch(/\[\[/);
  }));
  test('no LaTeX, and classes other than Period 0 never see a class label', () => L.TIERS.forEach(tier => {
    const st = Object.assign(L.newState(null, tier), { table: CC.sampleTable({ m: 100, v: 6 }), rig: { m: 100, v: 6 }, pts: [5, 2] }), text = JSON.stringify(asks(tier, st)) + KINDS.map(k => JSON.stringify(CC.missionQ(CC.newMission(k, tier), tier))).join('');
    expect(text).not.toMatch(/\$|\\\\frac|honors|conceptual/i);
  }));
});

describe('the ragdoll knight', () => {
  const R = global.Ragdoll, WALL = 0.1, far = (a, b) => Math.hypot(...a.map((x, c) => x - b[c]));
  const crashOf = (m, v0, T, depth, limp) => { const full = depth / 0.75, run = CC.makeCrash({ m, v0, T }); return { run, full, T, limp, doll: R.create({ run, full, depth, limp, blocks: (m - 60) / 20 }) }; };
  // Every cart students can be given, into bare stone and into planks, plus safe crashes
  const all = [...CC.RIGS.map(r => crashOf(r.m, r.v, 0.05, 0, true)), ...CC.DUELS.map(r => crashOf(r.m, r.v, 0.05, 0, true)), ...CC.RIGS.map(r => crashOf(r.m, r.v, 0.1, r.v * 0.06, true)), crashOf(60, 8, 0.2, 0.96, false), crashOf(100, 6, 0.6, 2.16, false)];
  const eachPose = (c, f) => { for (let t = -0.1; t < c.T + 2.1; t += 0.02) f(c.doll.pose(t), t); };
  test('no part of the armor goes through the wall or under the grass', () => {
    let wall = 0, grass = 0;
    for (const c of all) eachPose(c, p => R.P.forEach(b => { if (b.name === 'head') return; b.balls.forEach(s => { const q = R.point(p, b.name, s); if (q[2] < 1.45) wall = Math.max(wall, q[0] + s[3] - (R.NOSE + c.full - WALL)); grass = Math.max(grass, -0.42 - (q[1] - s[3])); }); }));
    expect(wall).toBeLessThan(0.03); expect(grass).toBeLessThan(0.03);
  });
  test('joints stay together, and knees and elbows bend only the right way', () => {
    let gap = 0, wrong = 0;
    for (const c of all) eachPose(c, p => { for (const s of ['L', 'R']) for (const [a, b, j, way] of [['upper', 'fore', 'elb', 1], ['thigh', 'shin', 'knee', -1]]) {
      const end = R.point(p, a + s, [0, R.P[R.B[a + s]].L, 0]), at = R.joint(p, j + s), dir = (n, v) => R.point(p, n + s, v).map((x, i) => x - R.point(p, n + s, [0, 0, 0])[i]), u = dir(a, [0, 1, 0]), w = dir(b, [0, 1, 0]), z = dir(a, [0, 0, 1]);
      gap = Math.max(gap, far(end, at)); wrong = Math.max(wrong, -way * (z[0] * (u[1] * w[2] - u[2] * w[1]) + z[1] * (u[2] * w[0] - u[0] * w[2]) + z[2] * (u[0] * w[1] - u[1] * w[0]))); } });
    expect(gap).toBeLessThan(0.03); expect(wrong).toBeLessThan(0.1);
  });
  test('the belt holds the hips to the cart for the whole crash, so the cart and knight stop as one object', () => {
    for (const c of all) for (let i = 0; i < 10; i++) { const t = c.T * i / 10, seat = R.P[R.B.torso].o; expect(Math.abs(R.joint(c.doll.pose(t), 'hip')[0] - c.run.at(t).x - seat[0])).toBeLessThan(0.03); }
  });
  test('a safe crash ends sitting up, and a dangerous one throws the knight off without launching the body high', () => {
    for (const c of all) { let top = 0; eachPose(c, p => { top = Math.max(top, R.joint(p, 'head')[1]); }); const end = R.joint(c.doll.pose(c.T + 2), 'head')[1]; if (c.limp) { expect(end).toBeLessThan(1.4); expect(top).toBeLessThan(2.9); } else expect(end).toBeGreaterThan(1.75); }
  });
  test('seated, the toes point forward', () => {
    const p = all[0].doll.pose(-0.1); for (const s of ['L', 'R']) { const shin = R.P[R.B['shin' + s]], toe = shin.balls[2]; expect(R.point(p, 'shin' + s, toe)[0]).toBeGreaterThan(R.joint(p, 'foot' + s)[0] + 0.1); }
  });
  test('a replay shows the same motion, whatever the frame times', () => {
    const a = crashOf(100, 6, 0.05, 0, true).doll, b = crashOf(100, 6, 0.05, 0, true).doll;
    for (let t = 0; t < 0.9; t += 0.0171) a.pose(t); expect(Array.from(a.pose(0.9))).toEqual(Array.from(b.pose(0.9)));
  });
});
