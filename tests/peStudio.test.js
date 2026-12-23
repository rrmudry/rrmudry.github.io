// Physics, instrument checks, grading, lesson structure and saving for Unit_3/pe_studio
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
['physics', 'questions', 'concepts', 'lesson', 'integrity', 'certificate'].forEach(f => require(`../Unit_3/pe_studio/js/${f}.js`));
const PE = global.PE, Lesson = global.Lesson, Integrity = global.Integrity, Certificate = global.Certificate;
const fs = require('fs');

const TIERS = ['conceptual', 'cp', 'honors'];
function fullTable(tier, rig) {
  const table = [], R = PE.H_RANGE[tier];
  for (let n = 1; n <= PE.TRIALS[tier]; n++) {
    const rule = PE.heightRule(tier, n, table);
    let set = null;
    for (let v = R.min; v <= R.max + 1e-9; v = PE.round(v + R.step, 1)) if (rule.ok(v)) { set = v; break; }
    table.push({ set, h: set, m: rig.m, PE: PE.meter(rig, set) });
  }
  return table;
}

describe('the physics', () => {
  test('PE_g = m × g × h and doubles when height doubles', () => {
    expect(PE.peAt({ m: 4, g: 10 }, 3)).toBe(120);
    expect(PE.peAt({ m: 5, g: 1.6 }, 4)).toBeCloseTo(32);
    expect(PE.peAt({ m: 3, g: 10 }, 4)).toBeCloseTo(2 * PE.peAt({ m: 3, g: 10 }, 2));
  });

  test('every rig stays on the mass dial (0.2 kg marks), fits the PE_g graph at 8 m, and TEST_H is untested', () => {
    TIERS.forEach(tier => PE.RIGS[tier].forEach(rig => {
      expect(rig.m).toBeLessThanOrEqual(PE.DIAL.max);
      expect(Math.round(rig.m * 5)).toBeCloseTo(rig.m * 5, 6);
      const spec = PE.graphSpec(rig);
      expect(spec.y.max).toBeGreaterThanOrEqual(PE.peAt(rig, PE.TRACK.max));
      expect(PE.TEST_H[tier]).toBeGreaterThan(PE.H_RANGE[tier].max);
    }));
  });

  test('Periods 1–3 get whole-number PE_g in every trial', () => {
    PE.RIGS.conceptual.forEach(rig => [1, 2, 3, 4, 5, 8].forEach(h => expect(Number.isInteger(PE.meter(rig, h))).toBe(true)));
  });
});

describe('collecting data', () => {
  test('Periods 1–3 run 1, 2, 3, 4, 5 m; CP and Honors start low, go high, then spread out', () => {
    expect([1, 2, 3, 4, 5].map((s, i) => PE.heightRule('conceptual', i + 1).ok(s))).toEqual([true, true, true, true, true]);
    expect(PE.heightRule('conceptual', 2).ok(3)).toBe(false);
    expect(PE.heightRule('cp', 1).ok(2.5)).toBe(false);
    expect(PE.heightRule('cp', 2).ok(5)).toBe(true);
    const rule = PE.heightRule('honors', 3, [{ set: 1.2 }, { set: 5.6 }]);
    expect(rule.ok(5.4)).toBe(false);
    expect(rule.ok(3.0)).toBe(true);
  });

  test('a full table can always be collected, and the sample table follows the rules', () => {
    TIERS.forEach(tier => {
      const rig = PE.newRig(tier);
      expect(fullTable(tier, rig).every(r => r.set !== null)).toBe(true);
      const st = PE.sampleTable(tier, rig);
      expect(st).toHaveLength(PE.TRIALS[tier]);
      st.forEach((row, idx) => expect(PE.heightRule(tier, idx + 1, st.slice(0, idx)).ok(row.set)).toBe(true));
    });
  });

  test('each instrument reading has to match, and a miss never gives the value away', () => {
    expect(PE.checkMass('4.2', 4.2, 3.2, 134.4).ok).toBe(true);
    expect(PE.checkMass('', 4.2, 3.2, 134.4).mistake).toBe('blank');
    expect(PE.checkMass('134.4', 4.2, 3.2, 134.4).mistake).toBe('mass_gave_pe');
    expect(PE.checkMass('42', 4.2, 3.2, 134.4).mistake).toBe('mass_gave_weight');
    expect(PE.checkMass('0.42', 4.2, 3.2, 134.4).mistake).toBe('mass_scale');
    expect(PE.checkMass('4.6', 4.2, 3.2, 134.4).mistake).toBe('mass_close');
    expect(PE.checkHeight('3.2', 3.2, 4.2, 134.4).ok).toBe(true);
    expect(PE.checkHeight('3.3', 3.2, 4.2, 134.4).mistake).toBe('h_close');
    expect(PE.checkHeight('320', 3.2, 4.2, 134.4).mistake).toBe('h_cm');
    expect(PE.checkHeight('4.2', 3.2, 4.2, 134.4).mistake).toBe('h_gave_mass');
    expect(PE.checkPE('134.4', 134.4, 4.2, 3.2).ok).toBe(true);
    expect(PE.checkPE('4.2', 134.4, 4.2, 3.2).mistake).toBe('pe_gave_mass');
    ['0.42', '4.6', '42', '134.4'].forEach(raw => expect(PE.checkMass(raw, 4.2, 3.2, 134.4).msg).not.toMatch(/4\.2/));
    ['3.3', '320'].forEach(raw => expect(PE.checkHeight(raw, 3.2, 4.2, 134.4).msg).not.toMatch(/3\.2/));
  });

  test('a plotted point has to be in the right place', () => {
    const spec = PE.graphSpec({ m: 3, g: 10 }), t = PE.toPx(spec, 3, 90);
    expect(PE.checkPlot(spec, t, { x: 3, y: 90 }).ok).toBe(true);
    expect(PE.checkPlot(spec, { x: t.x, y: t.y - 60 }, { x: 3, y: 90 }).mistake).toBe('plot_y');
    expect(PE.checkPlot(spec, { x: t.x + 60, y: t.y }, { x: 3, y: 90 }).mistake).toBe('plot_x');
  });
});

describe('checking work and answers', () => {
  test('a calculation has to be real work with this problem\'s numbers', () => {
    expect(PE.workProblem({ fns: [], nums: [120], latex: '120' }, { routes: [[4, 10, 3]] })).toMatch(/whole calculation/);
    expect(PE.workProblem({ fns: [], nums: [4, 10, 2], latex: '4\\cdot10\\cdot2' }, { routes: [[4, 10, 3]] })).toMatch(/4 and 10 and 3/);
    expect(PE.workProblem({ fns: [], nums: [4, 10, 3], latex: '4\\cdot10\\cdot3' }, { routes: [[4, 10, 3]] })).toBeNull();
  });

  test('every dealt problem has a correct key, and its common mistakes are named', () => {
    for (let i = 0; i < 40; i++) {
      Object.keys(PE.GEN).forEach(k => {
        const sc = PE.GEN[k]();
        PE.stepsOf(sc).forEach(q => {
          expect(PE.grade(q, String(q.target)).ok).toBe(true);
          expect(q.right).toMatch(/ = /);
          expect(q.formula).toBeTruthy();
        });
      });
    }
    const ref = { kind: 'refChoice', m: 4, hBench: 1, hAbove: 2, hTotal: 3, PE: 80 };
    expect(PE.grade(PE.P.refChoice(ref), '120').mistake).toBe('wrong_ref_floor');
    const down = { kind: 'deltaDown', m: 5, h1: 4, h2: 1, dh: -3, dPE: -150 };
    const ds = PE.grade(PE.P.deltaDown(down), '150');
    expect(ds.mistake).toBe('sign');
    expect(ds.retry).toBe(true);
    const mars = { kind: 'planetPE', world: 'Mars', g: 3.7, m: 4, h: 5, PE: 74 };
    expect(PE.grade(PE.P.planetPE(mars), '200').mistake).toBe('used_earth_g');
    const rh = { kind: 'revH', m: 4, h: 3, Fg: 40, PE: 120 };
    expect(PE.grade(PE.P.revH(rh), '30').mistake).toBe('forgot_g');
  });

  test('a miss on the student\'s own data keeps the numbers and does not give the answer', () => {
    const table = [{ h: 1, PE: 30 }, { h: 2, PE: 60 }, { h: 3, PE: 90 }, { h: 4, PE: 120 }, { h: 5, PE: 150 }];
    const r = PE.grade(PE.Q.predictC(table), '480');
    expect(r.retry).toBe(true);
    expect(r.mistake).toBe('predict_squared');
    expect(r.msg).not.toMatch(/240/);
    expect(PE.grade(PE.Q.factor(table, 1, 2, 2), '4').mistake).toBe('factor_squared');
  });

  test('the energy change check grades each motion and separates quiz scenes from teaching scenes', () => {
    Object.entries(PE.SCENES).forEach(([id, s]) => {
      const right = PE.categoryOf(s.motion);
      expect(PE.checkPreds(id, [right]).ok).toBe(true);
      PE.CATS.filter(c => c.id !== right).forEach(c => expect(PE.checkPreds(id, [c.id]).ok).toBe(false));
      const dPE = PE.changeOf(s);
      expect(right === 'pos' ? dPE > 0 : right === 'neg' ? dPE < 0 : dPE === 0).toBe(true);
    });
    expect(PE.categoryOf('up')).toBe('pos');
    expect(PE.categoryOf('down')).toBe('neg');
    expect(PE.categoryOf('flat')).toBe('zero');
    expect(PE.categoryOf('none')).toBe('zero');
    const cats = PE.MAIN_SCENES.map(id => PE.categoryOf(PE.SCENES[id].motion));
    expect(new Set(cats)).toEqual(new Set(['pos', 'neg', 'zero']));
    expect(PE.EXTRA_SCENES.map(id => PE.SCENES[id].motion)).toContain('none');
  });
});

describe('the lesson', () => {
  test('each class collects a full table, graphs every trial, and tests a prediction', () => {
    TIERS.forEach(tier => {
      expect(Lesson.pages('measure', tier)).toHaveLength(PE.TRIALS[tier]);
      const graph = Lesson.pages('graph', tier);
      expect(graph.filter(p => p.kind === 'plot')).toHaveLength(PE.TRIALS[tier]);
      expect(graph.some(p => p.kind === 'test')).toBe(true);
      expect(Lesson.pages('much', tier)).toHaveLength({ conceptual: 6, cp: 8, honors: 9 }[tier]);
      expect(Lesson.pages('ref', tier)[0].ungraded).toBe(true);
    });
    expect(PE.TRIALS.honors).toBe(6);
    expect(Lesson.pages('graph', 'conceptual').some(p => p.kind === 'slope')).toBe(false);
    expect(Lesson.pages('much', 'conceptual').map(p => p.gen)).toContain('peC');
    expect(Lesson.pages('much', 'conceptual').map(p => p.gen)).toContain('deltaUpC');
    ['revH', 'revM'].forEach(g => expect(Lesson.pages('much', 'conceptual').map(p => p.gen)).not.toContain(g));
  });

  test('no page a student sees names a class level, and there is no notebook page or LaTeX', () => {
    const src = ['lesson', 'app-lab', 'app-trial', 'app-graph', 'app-much', 'app-quiz', 'questions', 'concepts']
      .map(f => fs.readFileSync(`${__dirname}/../Unit_3/pe_studio/js/${f}.js`, 'utf8')).join('\n');
    expect(src).not.toMatch(/['"`][^'"`]*\b(Honors|Conceptual Physics|CP Physics)\b[^'"`]*['"`]/);
    expect(src).not.toMatch(/notebook/i);
    expect(src).not.toMatch(/\\frac|\\Delta|\\vec/);
  });
});

describe('the Mastery Check', () => {
  test('five new questions, including a 0 J question, and the key is right', () => {
    TIERS.forEach(tier => {
      for (let k = 0; k < 15; k++) {
        const items = PE.buildQuiz(tier);
        expect(items).toHaveLength(5);
        expect(items.some(it => it.skill === 'zero')).toBe(true);
        expect(new Set(items.map(it => it.skill)).size).toBe(5);
        items.filter(it => it.type === 'dir').forEach(it => expect(PE.MAIN_SCENES.concat(PE.EXTRA_SCENES)).not.toContain(it.scene));
        const answers = items.map(it => (it.type === 'dir'
          ? { cat: PE.categoryOf(PE.SCENES[it.scene].motion) }
          : { value: String(PE.quizQuestion(it).target) }));
        expect(PE.gradeQuiz(items, answers).percent).toBe(100);
      }
    });
  });

  test('blank or wrong answers score nothing and are named', () => {
    const items = PE.buildQuiz('cp');
    const g = PE.gradeQuiz(items, items.map(() => null));
    expect(g.score).toBe(0);
    g.results.forEach(r => expect(r.msg).toBeTruthy());
  });
});

describe('credit and saved work', () => {
  const blank = () => ({ parts: { ref: { i: 0, far: 0, done: false }, measure: { i: 0, far: 0, done: false }, graph: { i: 0, far: 0, done: false }, much: { i: 0, far: 0, done: false } }, quiz: { best: 0, attempts: [] } });

  test('credit grows page by page: 6 points for the parts, 4 for the Mastery Check', () => {
    TIERS.forEach(tier => {
      const st = blank();
      expect(Lesson.earnedPoints(st, tier)).toBe(0);
      st.parts.ref.far = 3;
      expect(Lesson.earnedPoints(st, tier)).toBeGreaterThan(0);
      Object.values(st.parts).forEach(p => { p.done = true; });
      expect(Lesson.earnedPoints(st, tier)).toBeCloseTo(6);
      st.quiz.best = 100;
      expect(Lesson.earnedPoints(st, tier)).toBeCloseTo(10);
    });
  });

  test('honest saved work raises no flags, and a score the work does not support is flagged', () => {
    const st = blank();
    Object.values(st.parts).forEach(p => { p.done = true; });
    st.table = fullTable('cp', { m: 3, g: 10 });
    const items = PE.buildQuiz('cp');
    const answers = items.map(it => (it.type === 'dir' ? { cat: PE.categoryOf(PE.SCENES[it.scene].motion) } : { value: String(PE.quizQuestion(it).target) }));
    st.quiz = { best: 100, attempts: [{ pct: 100, secs: 400 }], last: { items, answers } };
    expect(Integrity.check({ score: 10, track: 'cp', quiz_best: 100, studioState: st })).toEqual([]);
    const bad = blank();
    expect(Integrity.check({ score: 9, track: 'cp', studioState: bad }).length).toBeGreaterThan(0);
  });

  test('saved work holds no undefined values or arrays inside arrays (Firestore rules)', () => {
    const items = PE.buildQuiz('honors');
    const json = JSON.parse(JSON.stringify({ items, table: fullTable('honors', { m: 4, g: 3.7 }) }));
    const walk = (v, inArray) => {
      expect(v).not.toBeUndefined();
      if (Array.isArray(v)) { expect(inArray).toBe(false); v.forEach(x => walk(x, true)); }
      else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(x, false));
    };
    walk(json, false);
  });

  test('a certificate code depends on the student and the score', () => {
    expect(Certificate.code('a', 100)).not.toBe(Certificate.code('b', 100));
    expect(Certificate.code('a', 100)).not.toBe(Certificate.code('a', 75));
  });
});

describe('the public open lab', () => {
  require('../Unit_3/pe_studio/js/site.public.js');
  const worldG = id => PE.WORLDS.find(w => w.id === id).g;
  const E = (m, y, zero = 0, g = 10) => PE.meter({ m, g, zero }, y);
  test('the ideas have the answers they hint at', () => {
    expect(global.Site.ideas).toHaveLength(7);
    expect(E(4, 4)).toBe(2 * E(4, 2));
    expect([E(2, 6), E(3, 4), E(4, 3)]).toEqual([120, 120, 120]);
    expect([E(2, 1), E(2, 3), E(2, 1, 1), E(2, 3, 1)]).toEqual([20, 60, 0, 40]);
    expect(E(6, 1, 4)).toBe(-180);
    expect(E(1, 8, 0, worldG('jupiter'))).toBeGreaterThan(E(10, 8, 0, worldG('moon')));
  });
  test('moving h = 0 never changes the difference between two heights', () => {
    [0, 0.5, 2, 8].forEach(z => expect(E(5, 7, z) - E(5, 3, z)).toBeCloseTo(200));
  });
  test('a graph with a minimum below zero puts zero in between, and class graphs are unchanged', () => {
    const spec = { x: { max: 8 }, y: { max: 200, min: -200 }, box: PE.BOX };
    expect(PE.toPx(spec, 0, 0).y).toBeCloseTo((PE.BOX.y0 + PE.BOX.y1) / 2);
    expect(PE.toPx({ x: { max: 8 }, y: { max: 200 }, box: PE.BOX }, 0, 0).y).toBe(PE.BOX.y0);
  });
});
