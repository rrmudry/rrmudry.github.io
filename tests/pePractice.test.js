// Physics, Desmos work checks, low-reading prompt bounds, Mastery Check, Lesson scoring, and Integrity for Unit_3/pe_practice
global.window = global;
require('../Unit_2/vector_decomposition_studio/js/engine.js');
require('../Unit_3/pe_practice/js/text.js');
require('../Unit_3/pe_practice/js/physics.js');
require('../Unit_3/pe_practice/js/lesson.js');
require('../Unit_3/pe_practice/js/integrity.js');

const fs = require('fs');
const Engine = global.Engine;
const PEP = global.PEP;
const Lesson = global.Lesson;
const Integrity = global.Integrity;

const TIERS = ['conceptual', 'cp', 'honors'];

describe('Potential Energy Practice physics and low-reading prompts', () => {
  test('all scenario generators produce finite answers and concise prompts', () => {
    const genKeys = [
      'g_eq_basic_c', 'g_eq_basic', 'g_eq_offworld', 'g_eq_change_c', 'g_eq_find_h',
      'g_eq_find_m', 'g_eq_datum_h', 's_eq_basic_c', 's_cm_eq_c', 's_eq_basic',
      's_cm_eq', 's_eq_find_k', 's_eq_find_x_h', 'm_transfer_eq', 'm_transfer_h'
    ];
    for (const k of genKeys) {
      const sc = PEP.GEN[k]();
      const steps = PEP.stepsOf(sc, k.endsWith('_c') ? 'conceptual' : 'cp');
      expect(steps.length).toBeGreaterThanOrEqual(1);
      for (const s of steps) {
        expect(Number.isFinite(s.ans)).toBe(true);
        expect(s.ask.split(/\s+/).length).toBeLessThanOrEqual(15);
        expect(PEP.grade(s, String(s.ans)).ok).toBe(true);
      }
    }
  });

  test('Desmos workProblem rejects bare numbers and checks 0.5/1÷2, squares, and sqrt', () => {
    const bare = Engine.readCalculator({ expressions: { list: [{ latex: '80' }] } });
    expect(PEP.workProblem(bare, { nums: [4, 2] })).toMatch(/whole calculation/i);

    const halfDec = Engine.readCalculator({ expressions: { list: [{ latex: '0.5\\cdot 200\\cdot 0.3^{2}' }] } });
    expect(PEP.workProblem(halfDec, { half: true, nums: [200], sq: 0.3 })).toBeNull();

    const halfFrac = Engine.readCalculator({ expressions: { list: [{ latex: '\\frac{1}{2}\\cdot 200\\cdot 0.3\\cdot 0.3' }] } });
    expect(PEP.workProblem(halfFrac, { half: true, nums: [200], sq: 0.3 })).toBeNull();

    const forgotSq = Engine.readCalculator({ expressions: { list: [{ latex: '0.5\\cdot 200\\cdot 0.3' }] } });
    expect(PEP.workProblem(forgotSq, { half: true, nums: [200], sq: 0.3 })).toMatch(/square/i);

    const noSqrt = Engine.readCalculator({ expressions: { list: [{ latex: '2\\cdot 8\\div 100' }] } });
    expect(PEP.workProblem(noSqrt, { sqrt: true, twice: true, nums: [8, 100] })).toMatch(/square root|√/i);

    const withSqrt = Engine.readCalculator({ expressions: { list: [{ latex: '\\sqrt{\\frac{2\\cdot 8}{100}}' }] } });
    expect(PEP.workProblem(withSqrt, { sqrt: true, twice: true, nums: [8, 100] })).toBeNull();

    const sqMul = Engine.readCalculator({ expressions: { list: [{ latex: '0.5\\cdot 0.5' }] } });
    expect(PEP.workProblem(sqMul, { sq: 0.5 })).toBeNull();

    const sqPow = Engine.readCalculator({ expressions: { list: [{ latex: '0.5^{2}' }] } });
    expect(PEP.workProblem(sqPow, { sq: 0.5 })).toBeNull();

    const cmDiv = Engine.readCalculator({ expressions: { list: [{ latex: '30\\div 100' }] } });
    expect(PEP.workProblem(cmDiv, { nums: [30, 100] })).toBeNull();

    const diffNeg = Engine.readCalculator({ expressions: { list: [{ latex: '5-(-3)' }] } });
    expect(PEP.workProblem(diffNeg, { nums: [5, -3] })).toBeNull();
  });

  test('cm -> m mistake diagnostics identify missing ÷100 and ÷10 errors', () => {
    const sc = PEP.GEN.s_cm_eq();
    const stepCm = PEP.stepsOf(sc, 'cp')[0];
    expect(PEP.grade(stepCm, String(sc.xCm)).msg).toMatch(/100/);
    expect(PEP.grade(stepCm, String(sc.xCm / 10)).msg).toMatch(/100/);
    expect(PEP.grade(stepCm, String(sc.x)).ok).toBe(true);
  });
});

describe('Lesson weights, Mastery Check grading, and Integrity', () => {
  test('Lesson totals 6 guided points + 4 Mastery Check points = 10', () => {
    TIERS.forEach(tier => {
      const st = {
        parts: { explore: { done: true }, grav: { done: true }, elastic: { done: true }, graphs: { done: true } },
        quiz: { best: 100 }
      };
      expect(Lesson.earnedPoints(st, tier)).toBeCloseTo(10, 5);
    });
  });

  test('Mastery Check builds 5 items per tier and grades full & empty submissions accurately', () => {
    TIERS.forEach(tier => {
      const items = PEP.buildQuiz(tier);
      expect(items).toHaveLength(5);

      const blank = PEP.gradeQuiz(items, [{}, {}, {}, {}, {}], tier);
      expect(blank.percent).toBe(0);

      const fullAns = items.map(it => {
        const q = PEP.quizSpec(it);
        if (q.mode === 'pick_dot') return { choice: q.ansChoice };
        if (q.mode === 'bar_drag') return { val: q.ans };
        if (q.mode === 'line_read') return { clickedX: q.targetX, value: String(q.ans) };
        if (q.mode === 'fx_area') return { clickedX: q.targetX, value: String(q.ans), work: '0.5*2*3' };
        if (q.mode === 'line_slope' || q.mode === 'linear_slope') return { p1: 1, p2: 3, value: String(q.ans), work: '2*10' };
        return { value: String(q.ans), work: '10*2' };
      });
      const perfect = PEP.gradeQuiz(items, fullAns, tier);
      expect(perfect.percent).toBe(100);
      expect(perfect.score).toBe(5);
    });
  });

  test('Integrity passes honest finished state and flags inflated scores', () => {
    const items = PEP.buildQuiz('conceptual');
    const answers = items.map(it => {
      const q = PEP.quizSpec(it);
      if (q.mode === 'pick_dot') return { choice: q.ansChoice };
      if (q.mode === 'bar_drag') return { val: q.ans };
      if (q.mode === 'line_read') return { clickedX: q.targetX, value: String(q.ans) };
      return { value: String(q.ans), work: '10*2' };
    });
    const studioState = {
      v: 1,
      parts: { explore: { done: true }, grav: { done: true }, elastic: { done: true }, graphs: { done: true } },
      quiz: { best: 100, attempts: [{ pct: 100, secs: 180 }], last: { items, answers } }
    };
    expect(Integrity.check({ track: 'conceptual', score: 10, quiz_best: 100, studioState })).toEqual([]);
    expect(Integrity.check({ track: 'conceptual', score: 10, quiz_best: 100, studioState: { v: 1, parts: { explore: { done: false, far: 0 }, grav: { done: false, far: 0 }, elastic: { done: false, far: 0 }, graphs: { done: false, far: 0 } }, quiz: { best: 0, attempts: [] } } }).length).toBeGreaterThan(0);
  });

  test('built index.html contains no LaTeX or unpkg.com references', () => {
    const built = fs.readFileSync(require.resolve('../Unit_3/pe_practice/index.html'), 'utf8');
    expect(built).not.toMatch(/unpkg\.com/);
    expect(built).not.toMatch(/\\frac\{/);
  });

  test('interactive bar drag and scatter plot targets land on exact grid ticks', () => {
    for (let i = 0; i < 40; i++) {
      const eg = PEP.GEN.e_bar_g();
      expect(eg.e2 % eg.yStep).toBe(0);
      expect(eg.e2).toBeLessThanOrEqual(eg.yMax);

      const es = PEP.GEN.e_bar_s();
      expect(es.e2 % es.yStep).toBe(0);
      expect(es.e2).toBeLessThanOrEqual(es.yMax);

      const sbs = PEP.GEN.s_bar_scale();
      expect(sbs.e2 % sbs.yStep).toBe(0);
      expect(sbs.e2).toBeLessThanOrEqual(sbs.yMax);

      const mtb = PEP.GEN.m_transfer_bar();
      expect(mtb.e % mtb.yStep).toBe(0);
      expect(mtb.e).toBeLessThanOrEqual(mtb.yMax);

      const gsp = PEP.GEN.g_scatter_plot();
      expect(gsp.pe5 % gsp.yStep).toBe(0);
      expect(gsp.pe5).toBeLessThanOrEqual(gsp.yMax);

      const mcp = PEP.GEN.m_curve_plot();
      expect(mcp.targetPE % mcp.yStep).toBe(0);
      expect(mcp.targetPE).toBeLessThanOrEqual(mcp.yMax);
    }
  });

  test('subHTML and subSVG convert ΔPE_g, h_i, and h_f into real subscripts', () => {
    const html = global.subHTML('ΔPE_g = m × g × Δh, h_f − h_i');
    expect(html).toContain('ΔPE<sub>g</sub>');
    expect(html).toContain('h<sub>f</sub>');
    expect(html).toContain('h<sub>i</sub>');

    const svg = global.subSVG('<text x="10" y="20">ΔPE_g = ? J, h_i = 3 m</text>');
    expect(svg).toContain('ΔPE<tspan baseline-shift="sub" font-size="0.72em">g</tspan>');
    expect(svg).toContain('h<tspan baseline-shift="sub" font-size="0.72em">i</tspan>');
    expect(svg).not.toMatch(/ΔPE_g|h_i/);
  });
});

describe('the public version', () => {
  const read = name => require('fs').readFileSync(require('path').join(__dirname, '../Unit_3/pe_practice', name), 'utf8');
  test('has one path per tier, no grades and no open lab', () => {
    const win = {};
    new Function('window', read('js/site.public.js'))(win);
    expect(win.Site.paths.map(p => p.tier)).toEqual(['conceptual', 'cp', 'honors']);
    expect(win.Site.graded).toBe(false);
    expect(win.Site.ideas).toBeUndefined();
  });
  test('leaves out class-day wording that public visitors would not know', () => {
    ['physics', 'app-quiz', 'scene', 'app-parts', 'lesson'].forEach(n => {
      const code = read(`js/${n}.js`).replace(/^\s*\/\/.*$/gm, '');
      expect(code).not.toMatch(/\bDay \d/);
    });
  });
});
