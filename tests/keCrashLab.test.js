// Physics, instrument checks, trial rules, grading, lesson structure and record checks for Unit_3/ke_crash_lab
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
['physics', 'questions', 'concepts', 'lesson', 'integrity', 'certificate'].forEach(f => require(`../Unit_3/ke_crash_lab/js/${f}.js`));
const FL = global.FL, Lesson = global.Lesson, Integrity = global.Integrity;

const TIERS = ['conceptual', 'cp', 'honors'];
const RIGS = [];
FL.MASS_SPEEDS.forEach(v0 => FL.SPEED_LOADS.forEach(L => RIGS.push(Object.assign({ v0 }, L))));

describe('the physics', () => {
  test('KE = ½ × m × v², and the meter shows whole joules', () => {
    expect(FL.ke(1000, 10)).toBe(50000);
    expect(FL.meterJ(2500, 24)).toBe(720000);
    expect(FL.G).toBe(10);
  });

  test('twice the mass gives twice the KE; twice the speed gives 4 times', () => {
    [1000, 1500, 2000, 3000].forEach(m => [4, 6, 10].forEach(v => {
      expect(FL.ke(2 * m, v) / FL.ke(m, v)).toBeCloseTo(2);
      expect(FL.ke(m, 2 * v) / FL.ke(m, v)).toBeCloseTo(4);
      expect(FL.ke(m, 3 * v) / FL.ke(m, v)).toBeCloseTo(9);
    }));
  });

  test('vehicles and crates make masses from 1000 to 4000 kg in 500 kg steps', () => {
    const all = new Set();
    FL.VEH_IDS.forEach(id => { for (let c = 0; c <= FL.MAX_CRATES; c++) all.add(FL.massOf(id, c)); });
    expect([...all].sort((a, b) => a - b)).toEqual([1000, 1500, 2000, 2500, 3000, 3500, 4000]);
  });

  test('the First Crash: the car at twice the speed carries twice the van\'s energy', () => {
    const [van, car] = FL.DUEL;
    expect(van.m).toBe(2 * car.m);
    expect(car.v).toBe(2 * van.v);
    expect(FL.ke(car.m, car.v)).toBe(2 * FL.ke(van.m, van.v));
  });

  test('numbers with commas read the same as without', () => {
    expect(FL.parseNum('128,000')).toBe(128000);
    expect(FL.parseNum('1,280,000')).toBe(1280000);
    expect(FL.parseNum('2,5')).toBe(2.5);
    expect(FL.parseNum('')).toBeNull();
    expect(FL.fmt(128000)).toBe('128,000');
    expect(FL.fmt(9000)).toBe('9000');
  });
});

describe('reading the instruments', () => {
  test('the scale accepts the reading and explains common misreads', () => {
    expect(FL.checkMass('2500', 2500).ok).toBe(true);
    expect(FL.checkMass('2.5', 2500).mistake).toBe('mass_thousands');
    expect(FL.checkMass('2000', 2500, { empty: 2000 }).mistake).toBe('mass_no_crates');
    expect(FL.checkMass('90000', 2500, { KE: 90000 }).mistake).toBe('mass_gave_ke');
    expect(FL.checkMass('', 2500).mistake).toBe('blank');
  });

  test('the energy meter needs every digit', () => {
    expect(FL.checkKE('125,000', 125000).ok).toBe(true);
    expect(FL.checkKE('125', 125000).mistake).toBe('ke_thousands');
    expect(FL.checkKE('12500', 125000).mistake).toBe('ke_zeros');
    expect(FL.checkKE('2500', 125000, { m: 2500 }).mistake).toBe('ke_gave_mass');
  });

  test('the radar speed must match', () => {
    expect(FL.checkSpeed('12', 12).ok).toBe(true);
    expect(FL.checkSpeed('13', 12).ok).toBe(false);
  });
});

describe('the trials', () => {
  test('every sample table follows its own trial rules', () => {
    TIERS.forEach(tier => RIGS.forEach(rig => {
      const mass = FL.sampleMass(tier, rig), speed = FL.sampleSpeed(tier, rig);
      expect(mass.length).toBe(FL.TRIALS.mass[tier]);
      expect(speed.length).toBe(FL.TRIALS.speed[tier]);
      mass.forEach((row, i) => expect(FL.massRule(tier, i + 1, mass).ok(row.m)).toBe(true));
      speed.forEach((row, i) => {
        expect(FL.speedRule(tier, i + 1, speed).ok(row.v)).toBe(true);
        expect(row.v).toBeLessThanOrEqual(FL.SLIDER.max);
        expect(row.v).toBeGreaterThanOrEqual(FL.SLIDER.min);
      });
    }));
  });

  test('every speed table holds a doubling, so the 4 times pattern can be found', () => {
    TIERS.forEach(tier => {
      const vs = FL.sampleSpeed(tier, RIGS[0]).map(r => r.v);
      expect(vs).toContain(2 * vs[0]);
    });
  });

  test('Trial 2 of the Speed Test must double Trial 1 for CP and Honors', () => {
    const rule = FL.speedRule('cp', 2, [{ v: 5 }]);
    expect(rule.ok(10)).toBe(true);
    expect(rule.ok(11)).toBe(false);
  });

  test('a repeated mass is refused', () => {
    expect(FL.massRule('cp', 3, [{ m: 1500 }, { m: 4000 }]).ok(1500)).toBe(false);
  });

  test('the test speed is new, and 3 times Trial 2 for Periods 1–3', () => {
    expect(FL.testSpeed('conceptual', [])).toBe(3 * 8);   // Trial 2 is always 8 m/s
    TIERS.forEach(tier => {
      const table = FL.sampleSpeed(tier, RIGS[0]), t = FL.testSpeed(tier, table);
      table.forEach(r => expect(Math.abs(r.v - t)).toBeGreaterThanOrEqual(1));
      expect(t).toBeLessThanOrEqual(FL.SLIDER.max);
    });
  });

  test('the energy meter never runs off the top of its bar or graph', () => {
    RIGS.forEach(rig => {
      const top = FL.ke(FL.rigMass(rig), FL.SLIDER.max);
      expect(top).toBeLessThanOrEqual(800000);
      ['speed', 'speed2'].forEach(k => expect(FL.graphSpec(k, rig).y.max).toBeGreaterThanOrEqual(top));
      expect(FL.graphSpec('mass', rig).y.max).toBeGreaterThanOrEqual(FL.ke(4000, rig.v0));
      ['mass', 'speed', 'speed2'].forEach(k => { const y = FL.graphSpec(k, rig).y; expect(y.max / y.step).toBeLessThanOrEqual(8); expect(Number.isInteger(y.max / y.step)).toBe(true); });
    });
  });
});

describe('graphs', () => {
  test('a click on the right spot plots; a click off says which way', () => {
    const spec = FL.graphSpec('mass', RIGS[0]), target = { x: 2000, y: FL.ke(2000, RIGS[0].v0) };
    const px = FL.toPx(spec, target.x, target.y);
    expect(FL.checkPlot(spec, px, target).ok).toBe(true);
    expect(FL.checkPlot(spec, { x: px.x, y: px.y - 60 }, target).mistake).toBe('plot_y');
    expect(FL.checkPlot(spec, { x: px.x + 60, y: px.y }, target).mistake).toBe('plot_x');
  });

  test('KE against v² is a straight line with slope ½ × m; KE against m has slope ½ × v²', () => {
    RIGS.forEach(rig => {
      const pts = FL.sampleSpeed('honors', rig).map(r => FL.rowXY('speed2', r));
      expect(FL.fitThrough0(pts)).toBeCloseTo(FL.rigMass(rig) / 2, 3);
      const mp = FL.sampleMass('cp', rig).map(r => FL.rowXY('mass', r));
      expect(FL.fitThrough0(mp)).toBeCloseTo(rig.v0 * rig.v0 / 2, 3);
      const sp = FL.sampleSpeed('cp', rig).map(r => FL.rowXY('speed', r));
      expect(FL.fitSquare(sp)).toBeCloseTo(FL.rigMass(rig) / 2, 3);
    });
  });
});

describe('questions', () => {
  const answer = q => String(q.target);

  test('every dealt problem grades its own answer right, and each new deal is solvable', () => {
    Object.keys(FL.P).forEach(gen => {
      for (let i = 0; i < 40; i++) {
        const sc = FL.P[gen]();
        const steps = sc.kind === 'keSplit' ? [0, 1] : [0];
        steps.forEach(st => {
          const q = FL.problemQ(sc, st);
          expect(FL.grade(q, answer(q)).ok).toBe(true);
          expect(FL.problemPlates(sc, st).length).toBeGreaterThan(1);
          expect(JSON.parse(JSON.stringify(sc))).toEqual(sc);
        });
      }
    });
  });

  test('a dealt problem\'s wrong answer brings new numbers; the student\'s own data asks to try again', () => {
    const sc = FL.P.ke(), q = FL.problemQ(sc, 0);
    const miss = FL.grade(q, String(q.target * 2 + 7));
    expect(miss.ok).toBe(false);
    expect(miss.retry).toBeFalsy();
    const row = { n: 1, m: 2000, v: 10, KE: 100000 };
    const own = FL.Q.formulaRow(row);
    expect(FL.grade(own, '1').retry).toBe(true);
  });

  test('forgetting to square the speed is named', () => {
    const k = FL.kinetic(1000, 10);
    expect(k(5000)[0]).toBeTruthy();
    const sc = { kind: 'speedFactor', veh: 'car', crates: 0, m: 1000, v: 5, mult: 2, K1: FL.ke(1000, 5) };
    const q = FL.problemQ(sc, 0);
    expect(q.mistake(sc.K1 * 2)[0]).toBe('no_square');
  });

  test('the factor question accepts what the table shows', () => {
    const a = { n: 1, KE: 16000 }, b = { n: 2, KE: 64000 };
    const q = FL.Q.factor(a, b, 2, 'speed');
    expect(FL.grade(q, '4').ok).toBe(true);
    expect(q.mistake(2)[0]).toBe('no_square');
  });

  test('Honors: the mass from the slope of KE against v² is 2 × slope', () => {
    const q = FL.Q.massFromSlope(1250);
    expect(FL.grade(q, '2500').ok).toBe(true);
  });
});

describe('calculator work over several lines', () => {
  const read = latexes => { let prev = null; return FL.chainWork(latexes.map(l => { const p = global.Engine.parseCalc(l, true, prev); if (p) prev = p; return p; })); };
  const needs = FL.Q.slope({ x: 1000, y: 32000 }, { x: 4000, y: 128000 }, 'mass').needs;

  test('rise and run on their own lines, then divided, counts as using both points', () => {
    const w = read(['128000-32000', '4000-1000', '\\frac{96000}{3000}']);
    expect(w.value).toBeCloseTo(32);
    expect(FL.workProblem(w, needs)).toBeNull();
  });

  test('"ans" carries the earlier line too', () => {
    const w = read(['4000-1000', '\\frac{128000-32000}{ans}']);
    expect(w.value).toBeCloseTo(32);
    expect(FL.workProblem(w, needs)).toBeNull();
  });

  test('a bare answer on the last line does not borrow earlier work', () => {
    const w = read(['128000-32000', '4000-1000', '32']);
    expect(FL.workProblem(w, needs)).toMatch(/whole calculation/);
  });

  test('an unrelated earlier line is not counted', () => {
    const w = read(['128000+4000', '\\frac{96000}{3000}']);
    expect(FL.workProblem(w, needs)).toMatch(/both of your points/);
  });
});

describe('the Mastery Check', () => {
  test('right answers score 100%, blanks score 0%, for every class', () => {
    TIERS.forEach(tier => {
      for (let i = 0; i < 25; i++) {
        const items = FL.buildQuiz(tier);
        expect(items.length).toBe(5);
        const right = items.map(it => ({ value: String(FL.quizQuestion(it).target) }));
        expect(FL.gradeQuiz(items, right).percent).toBe(100);
        expect(FL.gradeQuiz(items, items.map(() => null)).percent).toBe(0);
        items.forEach(it => {
          const t = FL.quizTable(it);
          expect(t.rows.length).toBeGreaterThan(1);
          expect(FL.quizQuestion(it).calc).toBe(true);
        });
        expect(JSON.parse(JSON.stringify(items))).toEqual(items);
      }
    });
  });

  test('Periods 1–3 never divide: the comparison is one mass at two speeds, and v² is worked in the table', () => {
    for (let i = 0; i < 40; i++) {
      const items = FL.buildQuiz('conceptual');
      const cmp = items.find(it => it.kind === 'compare'), ke = items.find(it => it.kind === 'ke');
      expect(cmp.heavy).toBe(1);
      expect(FL.quizQuestion(cmp).target).toBe(cmp.fast * cmp.fast);
      expect(FL.quizTable(ke).rows.some(r => /v² = v × v/.test(r[0]))).toBe(true);
      expect(FL.quizQuestion(cmp).mistake(cmp.fast)[0]).toBe('compare_linear');
    }
    expect(FL.buildQuiz('cp').find(it => it.kind === 'ke').v2).toBeUndefined();
  });

  test('every Periods 1–3 "how many times" question from the guided tables is a whole number of blocks', () => {
    const rig = RIGS[0], mass = FL.sampleMass('conceptual', rig), speed = FL.sampleSpeed('conceptual', rig);
    [[mass[0], mass[1]], [mass[0], mass[2]], [speed[0], speed[1]], [speed[0], speed[2]], [speed[1], speed[3]]].forEach(([a, b]) => {
      const q = FL.Q.factor(Object.assign({ n: 1 }, a), Object.assign({ n: 2 }, b), 2, 'speed');
      expect(Number.isInteger(FL.round(q.target, 9))).toBe(true);
      expect(q.pair.length).toBe(2);
    });
  });

  test('Honors gets the reverse (find v) calculation', () => {
    expect(FL.buildQuiz('honors').some(it => it.kind === 'revV')).toBe(true);
    expect(FL.buildQuiz('cp').some(it => it.kind === 'revV')).toBe(false);
  });

  test('squaring the mass is named as a mistake', () => {
    const it = { skill: 'pattern', kind: 'massMult', veh: 'car', crates: 0, m: 1000, v: 10, mult: 2 };
    const g = FL.gradeQuiz([it], [{ value: String(FL.ke(1000, 10) * 4) }]);
    expect(g.mistakes).toContain('mass_squared');
  });
});

describe('the lesson', () => {
  test('parts and points add up to 10', () => {
    expect(Lesson.PART_POINTS + Lesson.QUIZ_POINTS).toBe(10);
    expect(Lesson.PARTS.map(p => p.id)).toEqual(['look', 'mass', 'speed', 'much', 'quiz']);
  });

  test('every class gets one trial page and one plot page per crash', () => {
    TIERS.forEach(tier => {
      ['mass', 'speed'].forEach(test => {
        const pages = Lesson.pages(test, tier);
        expect(pages.filter(p => p.kind === 'trial').length).toBe(FL.TRIALS[test][tier]);
        expect(pages.filter(p => p.kind === 'plot').length).toBe(FL.TRIALS[test][tier]);
        const ids = pages.map(p => p.id);
        expect(new Set(ids).size).toBe(ids.length);
      });
      expect(Lesson.pages('much', tier).length).toBeGreaterThanOrEqual(5);
      expect(Lesson.pages('much', tier).filter(p => p.kind === 'problem').every(p => FL.P[p.gen])).toBe(true);
    });
  });

  test('a prediction is crashed at the end of every Speed Test', () => {
    TIERS.forEach(tier => {
      const ids = Lesson.pages('speed', tier).map(p => p.id);
      expect(ids.slice(-2)).toEqual(['s_predict', 's_test']);
    });
  });

  test('Honors straightens the curve; Periods 1–3 never divide', () => {
    expect(Lesson.pages('speed', 'honors').some(p => p.kind === 'straight')).toBe(true);
    const gens = Lesson.pages('much', 'conceptual').map(p => p.gen).filter(Boolean);
    expect(gens.some(g => g === 'revM' || g === 'revV')).toBe(false);
  });
});

describe('record checks for the teacher', () => {
  const doc = (st, extra = {}) => Object.assign({ track: 'cp', score: 0, studioState: st }, extra);
  const base = () => ({ parts: { look: {}, mass: {}, speed: {}, much: {} }, massT: [], speedT: [], graph: {}, quiz: { attempts: [], best: 0 } });

  test('a fresh record is clean', () => {
    expect(Integrity.check(doc(base()))).toEqual([]);
  });

  test('a finished Mass Test with an empty table is flagged', () => {
    const st = base(); st.parts.mass = { done: true };
    expect(Integrity.check(doc(st)).join(' ')).toMatch(/Mass Test finished with 0 of 5/);
  });

  test('a score higher than the work supports is flagged', () => {
    expect(Integrity.check(doc(base(), { score: 8 })).length).toBeGreaterThan(0);
  });

  test('a quiz whose saved answers grade differently is flagged', () => {
    const st = base(), items = FL.buildQuiz('cp');
    st.quiz = { attempts: [{ pct: 100, secs: 300 }], best: 100, last: { items, answers: items.map(() => ({ value: '1' })) } };
    expect(Integrity.check(doc(st, { quiz_best: 100 })).join(' ')).toMatch(/grade to/);
  });

  test('certificate codes differ by student and score', () => {
    const a = global.Certificate.code('abc', 80), b = global.Certificate.code('abc', 100), c = global.Certificate.code('xyz', 80);
    expect(a).toMatch(/^MUD-KCL-/);
    expect(new Set([a, b, c]).size).toBe(3);
  });
});
