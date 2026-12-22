// Physics, trial rules, questions, missions and lesson structure for rocket-cart-lab
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
['physics', 'lesson', 'site.class'].forEach(f => require(`../rocket-cart-lab/js/${f}.js`));
const RC = global.RC, L = global.Lesson, Engine = global.Engine;

// An independent check: step the motion in tiny slices of time from a = F ÷ m
function stepped(run, tEnd, dt = 1e-4) {
  let v = run.v0, x = 0;
  for (let i = 0; i < Math.round(tEnd / dt); i++) { const a = run.at((i + 0.5) * dt).F / run.m; x += v * dt + a * dt * dt / 2; v += a * dt; }
  return { v, x };
}

describe('the motion', () => {
  test('a steady burn: 10 N for 3 s on 2 kg gives 15 m/s and 22.5 m, then it coasts at constant speed', () => {
    const r = RC.makeRun({ m: 2, engines: 2, burn: 3 });
    expect(r.at(3)).toMatchObject({ F: 0, J: 30, v: 15, x: 22.5 });
    expect(r.at(1.5)).toMatchObject({ F: 10, J: 15, v: 7.5, x: 5.625 });
    expect(r.at(10).v).toBe(15);
    expect(r.at(10).x).toBeCloseTo(22.5 + 15 * 7);
  });
  test('the exact formulas agree with stepping through a = F ÷ m, for steady and changing thrust', () => {
    [{ m: 5, engines: 3, burn: 2.5, v0: -4 }, { m: 4, v0: -3, curve: [[0, 0], [1, 20], [3, 20], [5, 0]] }].forEach(o => {
      const r = RC.makeRun(o);
      [0.7, 2, 3.3, 6].forEach(t => { const s = stepped(r, t), e = r.at(t); expect(e.v).toBeCloseTo(s.v, 2); expect(e.x).toBeCloseTo(s.x, 2); });
    });
  });
  test('impulse equals the change in momentum at every moment', () => {
    for (let k = 0; k < 300; k++) {
      const r = RC.makeRun({ m: 1 + k % 10, engines: 1 + k % 5, burn: 0.5 + (k % 20) / 2, v0: (k % 7) - 3 });
      [0, 0.3, 1, 4, 12].forEach(t => { const s = r.at(t); expect(s.J).toBeCloseTo(r.m * (s.v - r.v0), 8); });
    }
  });
  test('engines that never stop keep accelerating the cart', () => {
    const r = RC.makeRun({ m: 1, engines: 1, burn: Infinity });
    expect(r.at(20)).toMatchObject({ F: 5, v: 100, x: 1000, J: 100 });
  });
  test('last year\'s free-lab numbers still come out the same: 1 kg, 1 engine, 2 s', () => expect(RC.makeRun({ m: 1, engines: 1, burn: 2 }).vf).toBe(10));
});

describe('the numbers students read', () => {
  const exact = v => expect(Math.abs(v * 100 - Math.round(v * 100))).toBeLessThan(1e-6);
  test('every speed fits a two-decimal sign exactly', () => {
    RC.RIGS.forEach(r => { for (let t = 0.5; t <= 8; t += 0.5) exact(RC.makeRun({ ...r, burn: t }).vf); });
    RC.DUELS.forEach(d => { [d.mA, d.mB].forEach(m => exact(RC.makeRun({ m, engines: d.engines, burn: d.burn }).vf)); });
    for (let i = 0; i < 200; i++) exact(RC.newRig('honors').v0);
  });
  test('both race carts end with the same momentum at different speeds', () => RC.DUELS.forEach(d => {
    const a = RC.makeRun({ m: d.mA, ...d }), b = RC.makeRun({ m: d.mB, ...d });
    expect(a.pf).toBeCloseTo(b.pf); expect(a.vf).toBeGreaterThan(b.vf);
  }));
  test('Period 0: the stopping time really stops the cart and is never one of the trials', () => {
    for (let i = 0; i < 100; i++) { const r = RC.newRig('honors'); expect(RC.makeRun({ ...r, burn: r.stop }).vf).toBeCloseTo(0, 8); expect(r.stop * 2 % 1).not.toBe(0); }
  });
  test('number typing', () => {
    expect(RC.parseNum('−3,25')).toBe(-3.25); expect(RC.parseNum('')).toBeNull(); expect(RC.parseNum('12abc')).toBeNull(); expect(RC.fmt(-4)).toBe('−4');
  });
});

describe('collecting data', () => {
  test('every trial rule can be met, and Periods 1–3 build 1×, 2×, 3× and 4×', () => L.TIERS.forEach(tier => {
    const table = RC.sampleTable(tier, RC.newRig(tier));
    table.forEach((r, i) => expect(RC.trialRule(tier, i + 1, table).ok(r.t)).toBe(true));
    expect(table.length).toBe(RC.TRIALS[tier]);
  }));
  test('a repeated burn time is turned away', () => expect(RC.trialRule('cp', 3, [{ t: 1 }, { t: 6 }]).ok(6)).toBe(false));
  test('speed readings explain what went wrong without giving the value', () => {
    expect(RC.checkSpeed('7.5', 7.5).ok).toBe(true);
    expect(RC.checkSpeed('3', -3).mistake).toBe('sign');
    expect(RC.checkSpeed('2', 5, { t: 2 }).mistake).toBe('v_gave_t');
    expect(RC.checkSpeed('9', 7.5).msg).not.toMatch(/7\.5/);
  });
  test('every point and the prediction fit on the graph', () => L.TIERS.forEach(tier => RC.RIGS.forEach(() => {
    const rig = RC.newRig(tier), g = RC.graphSpec(tier, rig);
    RC.sampleTable(tier, rig).forEach(r => { expect(r.p).toBeLessThanOrEqual(g.yMax); expect(r.p).toBeGreaterThanOrEqual(g.yMin); expect(RC.checkPlot(g, r, { x: r.t, y: r.p }).ok).toBe(true); });
    expect(RC.checkPlot(g, { t: 2, p: 20 }, { x: 5, y: 20 }).mistake).toBe('plot_x');
  })));
});

// Turn "In the calculator: ..." hints into what Desmos would report, so the hint, the work check and the answer are tested together
const latex = h => h.replace(/.*In the calculator: /, '').replace(/−/g, '-').replace(/×/g, '\\cdot ').replace(/÷/g, '/');
function hintWorks(q) {
  const hint = q.hints.find(h => h.includes('In the calculator:'));
  if (!q.calc || !hint) return;
  const w = Engine.parseCalc(latex(hint), true, null);
  expect(w).toBeTruthy();
  expect(RC.workProblem(RC.chainWork([w]), q.needs)).toBeNull();
  expect(RC.grade(q, String(+w.value.toFixed(3))).ok).toBe(true);
}
function stateFor(tier) {
  const s = L.newState(tier === 'honors' ? 0 : tier === 'cp' ? 4 : 1, tier), d = s.duel;
  d.vA = RC.makeRun({ ...d, m: d.mA }).vf; d.vB = RC.makeRun({ ...d, m: d.mB }).vf;
  s.table = RC.sampleTable(tier, s.rig); s.pts = [1, 2];
  return s;
}

describe('questions', () => {
  test.each(L.TIERS)('%s: every lesson question is answered by its own hint, and its work passes', tier => {
    for (let k = 0; k < 60; k++) {
      const s = stateFor(tier);
      L.PARTS.forEach(p => L.pages(p.id, tier).filter(g => g.kind === 'ask').forEach(g => {
        const q = g.q(s);
        expect(RC.grade(q, String(q.target)).ok).toBe(true);
        expect(RC.grade(q, String(q.target * 1.3 + 1)).ok).toBe(false);
        hintWorks(q);
      }));
    }
  });
  test('a bare answer in the calculator is not work', () => expect(RC.workProblem(Engine.parseCalc('30', true, null), {})).toMatch(/whole calculation/));
  test('Periods 1–3 are never asked to divide', () => {
    const s = stateFor('conceptual');
    L.PARTS.forEach(p => L.pages(p.id, 'conceptual').filter(g => g.kind === 'ask').forEach(g => expect(g.q(s).formula).not.toMatch(/÷/)));
  });
  test('Periods 1–6 never see a class label', () => ['conceptual', 'cp'].forEach(t => L.PARTS.forEach(p => expect(JSON.stringify(L.pages(p.id, t))).not.toMatch(/honors|conceptual/i))));
});

describe('missions', () => {
  test.each(L.TIERS)('%s: every mission can be solved, and the simulation agrees with the answer', tier => {
    L.pages('fly', tier).filter(p => p.kind === 'mission').forEach(p => {
      for (let k = 0; k < 150; k++) {
        const s = RC.newMission(p.gen, tier);
        expect(JSON.parse(JSON.stringify(s))).toEqual(s);
        if (RC.SETUP.includes(s.kind)) {
          expect(s.e).toBeLessThanOrEqual(5); expect(s.t).toBeLessThanOrEqual(6); expect(s.t).toBeGreaterThanOrEqual(0.5);
          const step = s.fine ? 10 : 2; expect(Math.abs(s.t * step - Math.round(s.t * step))).toBeLessThan(1e-9);
          expect(RC.checkSetup(s, s.e, s.t).ok).toBe(true);
          expect(RC.checkSetup(s, s.e, s.t + 0.5).ok).toBe(false);
        } else {
          const q = RC.missionQ(s), r = RC.runOf(s);
          const seen = { p: r.pf, v: r.vf, v_f: r.vf, impulse: r.J, F_net: RC.force(s.e) }[q.sym];
          expect(q.target).toBeCloseTo(seen, 6);
          expect(RC.grade(q, String(RC.round(q.target))).ok).toBe(true);
          hintWorks(q);
        }
      }
    });
  });
  test('common slips get their own explanation', () => {
    expect(RC.checkSetup({ kind: 'double', m: 2, e1: 2, t1: 2, P: 40, e: 2, t: 4 }, 4, 4).mistake).toBe('doubled_both');
    expect(RC.checkSetup({ kind: 'setV', m: 5, V: 10, P: 50, e: 5, t: 2 }, 2, 1).mistake).toBe('no_mass');
    expect(RC.checkSetup({ kind: 'reverse', m: 5, v0: -4, V: 6, e: 5, t: 2 }, 2, 3).mistake).toBe('no_start');
    const q = RC.missionQ({ kind: 'same', m: 8, mA: 2, e: 2, t: 4 });
    expect(RC.grade(q, '160').mistake).toBe('mass_times');
  });
});

describe('saved work', () => {
  test('a new state is valid, has no undefined values and no arrays inside arrays', () => L.TIERS.forEach(t => {
    const s = stateFor(t); expect(L.valid(s)).toBe(true);
    const walk = (v, inArr) => { expect(v).not.toBeUndefined(); if (Array.isArray(v)) { expect(inArr).toBe(false); v.forEach(x => walk(x, true)); } else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(x, false)); };
    walk(s, false);
  }));
  test('periods map to classes', () => expect([0, 1, 2, 3, 4, 5, 6].map(global.Site.tierOf)).toEqual(['honors', 'conceptual', 'conceptual', 'conceptual', 'cp', 'cp', 'cp']));
});

describe('the public page for physicshero.net', () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
  const repo = path.resolve(__dirname, '..'), script = path.join(repo, 'scripts/inline-studio.js');
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'public-site-'));
  execFileSync('node', [script, 'rocket-cart-lab', '--public', out]);
  const page = fs.readFileSync(path.join(out, 'rocket-cart-lab/index.html'), 'utf8'), classPage = fs.readFileSync(path.join(repo, 'rocket-cart-lab/index.html'), 'utf8');
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  test('it has the open and guided labs, and none of the class parts', () => {
    expect(page).toContain("id: 'public'");
    expect(page).toContain('Guided lab: choose a path');
    ["id: 'class'", 'Which period are you in', 'View as', 'desmos.com', 'ngss-helper', 'class-only', 'public-only'].forEach(t => expect(page).not.toContain(t));
  });
  test('the class page has none of the public parts', () => {
    expect(classPage).toContain("id: 'class'");
    ["id: 'public'", 'physicshero', 'Guided lab', 'class-only', 'public-only'].forEach(t => expect(classPage).not.toContain(t));
  });
  test('both pages carry the same scene and physics code', () => {
    const code = (html, file) => html.split(`// === rocket-cart-lab/js/${file} ===`)[1].split('// === ')[0].replace(/^[ \t]*\/\/.*\n/gm, '').replace(/<\/script>[\s\S]*/, '').trim();
    ['physics.js', 'lesson.js', 'scene.js', 'scene2d.js', 'graph.js', 'audio.js', 'app.js'].forEach(f => expect(code(page, f)).toBe(code(classPage, f)));
  });
  test('the build stops when a class part would reach the public page', () => {
    const lab = fs.mkdtempSync(path.join(repo, 'tests/tmp-lab-'));
    try {
      fs.writeFileSync(path.join(lab, 'src.html'), '<p>Period 3 turns this in on Google Classroom.</p>');
      const r = spawnSync('node', [script, path.relative(repo, lab), '--public', out]);
      expect(r.status).toBe(1);
      expect(fs.existsSync(path.join(out, path.basename(lab)))).toBe(false);
    } finally { fs.rmSync(lab, { recursive: true, force: true }); }
  });
});
