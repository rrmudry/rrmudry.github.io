// Physics, force-first real-data audits, graphing, Desmos work checks, Mastery Check, and integrity for Unit_3/hookes_law_lab
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
['physics', 'questions', 'lesson', 'integrity', 'certificate'].forEach(f => require(`../Unit_3/hookes_law_lab/js/${f}.js`));
const HL = global.HL, Lesson = global.Lesson, Integrity = global.Integrity;
const fs = require('fs');

const TIERS = ['conceptual', 'cp', 'honors'];

describe('force-first real Size #18 data audits', () => {
  test('checkL0 catches meters and mm/stretched values, accepts 7.6 cm', () => {
    expect(HL.checkL0('').mistake).toBe('blank');
    expect(HL.checkL0('0.08').mistake).toBe('l0_meters');
    expect(HL.checkL0('76').mistake).toBe('l0_mm_or_stretched');
    expect(HL.checkL0('14').mistake).toBe('l0_range');
    const ok = HL.checkL0('7.6');
    expect(ok.ok).toBe(true);
    expect(ok.val).toBe(7.6);
  });

  test('checkTrial1 catches unit/subtraction/stretch mistakes and accepts realistic #18 data', () => {
    const ctx = { L0: 7.6, F: 1.0, prev: null };
    expect(HL.checkTrial1({ L: '12.6', x_cm: '12.6', x_m: '0.126' }, ctx).mistake).toBe('used_total_L');
    expect(HL.checkTrial1({ L: '12.6', x_cm: '20.2', x_m: '0.202' }, ctx).mistake).toBe('added_L0');
    expect(HL.checkTrial1({ L: '12.6', x_cm: '5', x_m: '5' }, ctx).mistake).toBe('forgot_cm_to_m');
    expect(HL.checkTrial1({ L: '12.6', x_cm: '5', x_m: '0.5' }, ctx).mistake).toBe('div_10_not_100');
    expect(HL.checkTrial1({ L: '12.6', x_cm: '5', x_m: '0.126' }, ctx).mistake).toBe('converted_L_not_x');
    expect(HL.checkTrial1({ L: '37.6', x_cm: '30', x_m: '0.30' }, ctx).mistake).toBe('stretch_too_large');

    const ok = HL.checkTrial1({ L: '12.6', x_cm: '5', x_m: '0.05' }, ctx);
    expect(ok.ok).toBe(true);
    expect(ok.row).toEqual({ L: 12.6, x_cm: 5, x_m: 0.05, F: 1.0 });

    const dec = HL.checkTrial1({ L: '11.6', x_cm: '4', x_m: '0.04' }, { L0: 7.6, F: 1.5, prev: ok.row });
    expect(dec.mistake).toBe('L_not_increasing');
  });

  test('checkTrial2 requires 2 bands side-by-side to be stiffer than 1 band', () => {
    const ctx = { L0: 7.6, F: 2.0, k1: 20, prev: null };
    expect(HL.checkTrial2({ L: '17.6', x_cm: '10', x_m: '0.10' }, ctx).mistake).toBe('x2_too_big');
    const ok = HL.checkTrial2({ L: '12.6', x_cm: '5', x_m: '0.05' }, ctx);
    expect(ok.ok).toBe(true);
    expect(ok.row.F).toBe(2.0);
    // Real-world low-force 2-band stretch (1 cm at 1 N with L0 = 8 cm) must be accepted
    const smallOk = HL.checkTrial2({ L: '9', x_cm: '1', x_m: '0.01' }, { L0: 8, F: 1.0, k1: 20, prev: null });
    expect(smallOk.ok).toBe(true);
  });

  test('checkSeriesTrial enforces softer end-to-end chain than 1 band', () => {
    const ctx = { L0s: 14.8, F: 1.0, k1: 20, prev: null };
    expect(HL.checkSeriesTrial({ L: '19.8', x_m: '0.05' }, ctx).mistake).toBe('xs_too_small');
    const ok = HL.checkSeriesTrial({ L: '24.8', x_m: '0.10' }, ctx);
    expect(ok.ok).toBe(true);
  });

  test('sampleData stays safely within a 30 cm ruler across 5, 10, 20, 30 N scales', () => {
    TIERS.forEach(tier => [5, 10, 20, 30].forEach(scaleMax => {
      const s = HL.sampleData(tier, scaleMax);
      s.table1.forEach(r => {
        expect(r.L).toBeLessThanOrEqual(26);
        expect(r.x_cm).toBeGreaterThan(0);
      });
      s.table2.forEach(r => expect(r.L).toBeLessThanOrEqual(22));
      expect(s.test3).toBe(3.0);
    }));
  });
});

describe('graphing, predictions, Desmos work checks, and Mastery Check', () => {
  test('Q.ratio2 and Q.predictC / Q.predictCP / Q.k3 / Q.predictH compute expected targets', () => {
    const sc = HL.sampleData('conceptual', 10);
    const stC = { setup: { L0: sc.L0, scaleMax: 10 }, table1: sc.table1, table2: sc.table2, graph: {} };
    expect(HL.Q.ratio2(sc.table1, sc.table2).target).toBe(2);
    expect(HL.Q.predictC(stC).target).toBe(15);   // 2 * Trial 3 (1.5 N -> 7.5 cm)
    expect(HL.Q.predictCP(stC).target).toBeCloseTo(0.15, 3);  // 3 / 20
    expect(HL.Q.k3(stC).target).toBe(60);
    expect(HL.Q.predictH(Object.assign({}, stC, { predK3: 60 })).target).toBeCloseTo(0.05, 3);
  });

  test('graphSpec, linFit, readLine, and checkPlot work cleanly for sample and real offset data', () => {
    const s = HL.sampleData('cp', 10);
    const spec = HL.graphSpec({ setup: { scaleMax: 10 }, table1: s.table1, table2: s.table2 });
    const pt = { x: s.table1[2].x_m, y: s.table1[2].F };
    const px = HL.toPx(spec, pt.x, pt.y);
    expect(HL.checkPlot(spec, px, pt).ok).toBe(true);
    expect(HL.checkPlot(spec, { x: px.x, y: px.y - 50 }, pt).mistake).toBe('plot_y');
    expect(HL.checkPlot(spec, { x: px.x + 50, y: px.y }, pt).mistake).toBe('plot_x');
    // Real rubber band with small pre-tension intercept passes right through the points
    const real = [
      { x_m: 0.01, F: 0.5 }, { x_m: 0.025, F: 1.0 }, { x_m: 0.055, F: 1.5 },
      { x_m: 0.075, F: 2.0 }, { x_m: 0.11, F: 2.5 }
    ];
    const fit = HL.linFit(real);
    expect(fit.slope).toBeCloseTo(19.69, 1);
    expect(fit.intercept).toBeCloseTo(0.42, 1);
    const q = HL.Q.readLine(0.04, fit.slope, spec, fit.intercept);
    expect(q.target).toBeCloseTo(1.2, 1);
  });

  test('Desmos workProblem requires real expression and problem numbers', () => {
    expect(HL.workProblem({ fns: [], nums: [20], latex: '20' }, { routes: [[4, 0.2]] })).toMatch(/whole calculation/);
    expect(HL.workProblem({ fns: [], nums: [4, 0.2], latex: '4/0.2' }, { routes: [[4, 0.2]] })).toBeNull();
  });

  test('Mastery Check builds 5 questions per tier and grades accurately', () => {
    TIERS.forEach(tier => {
      for (let run = 0; run < 15; run++) {
        const items = HL.buildQuiz(tier);
        expect(items).toHaveLength(5);
        const answers = items.map(it => {
          const q = HL.quizQuestion(it);
          return it.type === 'choice' ? { choice: q.targetId } : { value: String(q.target) };
        });
        const res = HL.gradeQuiz(items, answers);
        expect(res.percent).toBe(100);
      }
    });
  });
});

describe('lesson scoring, integrity, and build checks', () => {
  test('earnedPoints sums to 10 when all parts and Mastery Check are 100%', () => {
    TIERS.forEach(tier => {
      const parts = {};
      Lesson.PARTS.filter(p => p.id !== 'quiz').forEach(p => {
        parts[p.id] = { i: Lesson.pages(p.id, tier).length, far: Lesson.pages(p.id, tier).length, done: true };
      });
      const st = { v: 1, parts, quiz: { best: 100, attempts: [{ pct: 100, score: 5, total: 5, secs: 120 }] }, table1: [1, 2, 3, 4, 5], table2: [1, 2, 3] };
      expect(Lesson.earnedPoints(st, tier)).toBeCloseTo(10, 5);
    });
  });

  test('Integrity flags impossible scores or missing table rows', () => {
    const flags = Integrity.check({
      score: 10,
      track: 'cp',
      studioState: { v: 1, parts: { setup: { done: true }, measure: { done: true }, graph: { done: true }, predict: { done: true } }, table1: [], table2: [], quiz: { best: 100, attempts: [{ pct: 100, secs: 12 }], last: null } }
    });
    expect(flags.length).toBeGreaterThan(0);
  });

  test('inline build exists and contains no unpkg or babel', () => {
    const html = fs.readFileSync('Unit_3/hookes_law_lab/index.html', 'utf8');
    expect(html).not.toMatch(/unpkg\.com/i);
    expect(html).not.toMatch(/babel/i);
    expect(html).toMatch(/Rubber Band Stretch Lab/);
    expect(fs.existsSync('admin/hookes_law_lab_monitor.html')).toBe(true);
  });
});

describe('the public version', () => {
  const read = name => fs.readFileSync(require('path').join(__dirname, '../Unit_3/hookes_law_lab', name), 'utf8');
  // Runs app-bench.js and app-open.js with only what they need from the page
  const load = () => {
    const kinds = {};
    ['l0', 'trial1', 'trial2', 'seriesL0', 'seriesTrial', 'test'].forEach(k => { kinds[k] = {}; });
    const page = { kind: 'trial1', n: 1 };
    const app = { kinds, modes: {}, tier: 'cp', state: { table1: [], table2: [], series: [], setup: {} }, d: () => ({}), page: () => page, $: () => null };
    const win = { HLApp: app, HL: Object.assign({}, HL), Scene: { bench: o => o } };
    ['site.public', 'app-bench', 'app-open'].forEach(f => new Function('window', read(`js/${f}.js`))(win));
    return { win, app, page };
  };

  test('has one path per tier, no grades and a virtual bench', () => {
    const { win } = load();
    expect(win.Site.paths.map(p => p.tier)).toEqual(TIERS);
    expect(win.Site.graded).toBe(false);
    expect(win.Site.virtual).toBe(true);
  });

  test('every virtual trial also passes the class checks', () => {
    const { win } = load();
    TIERS.forEach(tier => {
      const d = win.HL.sampleData(tier), raw = r => ({ L: String(r.L), x_cm: String(r.x_cm), x_m: String(r.x_m) });
      expect(HL.checkL0(String(d.L0)).ok).toBe(true);
      d.table1.forEach((r, i) => expect(HL.checkTrial1(raw(r), { L0: d.L0, F: r.F, prev: d.table1[i - 1] || null }).ok).toBe(true));
      const k1 = HL.olsSlope(d.table1);
      expect(HL.olsSlope(d.table2) / k1).toBeCloseTo(2, 5);
      if (tier === 'honors') expect(HL.olsSlope(d.series) / k1).toBeCloseTo(0.5, 5);
    });
  });

  test('a reading counts only when the scale is at the target and the ruler is read right', () => {
    const { win, app, page } = load();
    const ctx = { L0: 7.6, F: 0.5, prev: null }, raw = { L: '9.6', x_cm: '2', x_m: '0.02' };
    app.kinds.trial1.enter(page, {});
    expect(win.HL.checkTrial1({ L: '', x_cm: '', x_m: '' }, ctx).mistake).toBe('blank');
    expect(win.HL.checkTrial1(raw, ctx).mistake).toBe('bench_pull');
    app.state.table1 = [{ L: 9.6 }];            // a finished trial shows the band at its target
    app.kinds.trial1.enter(page, {});
    expect(win.HL.checkTrial1(Object.assign({}, raw, { L: '10.6' }), ctx).mistake).toBe('bench_read');
    expect(win.HL.checkTrial1(raw, ctx).ok).toBe(true);
  });

  test('the open lab ideas have the answers they hint at', () => {
    const { rigOf, lengthAt } = load().app.bench, stretch = (rig, F) => HL.round(lengthAt(rig, F) - rig.L0, 1);
    const thin = { L0: 8, k: 12 }, medium = { L0: 8, k: 20 };
    expect(stretch(medium, 2)).toBe(2 * stretch(medium, 1));
    expect(stretch(rigOf(medium, 2), 4)).toBe(stretch(medium, 2));
    expect(stretch(rigOf(medium, 2, 'series'), 1)).toBe(2 * stretch(medium, 1));
    expect(rigOf(thin, 2).k).toBeGreaterThan(medium.k);
    expect(stretch(thin, 1.2)).toBe(10);
    expect(stretch(medium, 2)).toBe(10);
  });
});
