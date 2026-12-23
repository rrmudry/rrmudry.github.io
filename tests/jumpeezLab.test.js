const JL = require('../Unit_3/jumpeez_lab/js/physics');
const Lesson = require('../Unit_3/jumpeez_lab/js/lesson');
const Q = require('../Unit_3/jumpeez_lab/js/questions');
const { expandGroupCredit } = require('../sync-classroom/group-credit');

describe('Jumpeez Pop-Up Energy Challenge (Washer Calibration & Mystery Masses)', () => {
  test('uses g = 10 m/s² and computes PE_g, trendline predictions, and attached object mass', () => {
    expect(JL.G).toBe(10);
    expect(JL.peG(0.015, 0.8)).toBeCloseTo(0.12, 4);
    expect(JL.predictHeight(0.12, 0.030)).toBeCloseTo(0.4, 4);
    expect(JL.predictTotalMassKg(0.12, 0.75)).toBeCloseTo(0.016, 4);
    expect(JL.predictTotalMassG(0.12, 0.75)).toBeCloseTo(16.0, 2);
    expect(JL.attachedMassG(16.0, 10.0)).toBeCloseTo(6.0, 2);
    expect(JL.attachedMassG(8.0, 10.0)).toBe(0);
    expect(JL.pctDiff(16.0, 16.0)).toBe(0);
    expect(JL.pctDiff(11.0, 10.0)).toBeCloseTo(10, 2);
  });

  test('auditSetup validates Jumpee, screw, washer, and base addition', () => {
    const ok = JL.auditSetup({
      team: 'Foam Rockets',
      m_jumpee_g: 8.0,
      m_screw_g: 2.0,
      m_washer_g: 5.0,
      m_base_g: 10.0
    });
    expect(ok.ok).toBe(true);
    expect(ok.data.m_base_g).toBe(10.0);

    const badAdd = JL.auditSetup({
      team: 'Foam Rockets',
      m_jumpee_g: 8.0,
      m_screw_g: 2.0,
      m_washer_g: 5.0,
      m_base_g: 15.0
    });
    expect(badAdd.ok).toBe(false);
    expect(badAdd.mistake).toBe('base_add');
  });

  test('auditTrial catches washer mass sum, g→kg, cm→m, avg error, and increasing height errors', () => {
    const setup = { m_base_g: 10.0, m_washer_g: 5.0 };

    // Valid 0-washer base trial
    const t1 = JL.auditTrial({
      m_g: 10, m_kg: 0.010, h1_cm: 118, h2_cm: 121, h3_cm: 121, h_avg_cm: 120, h_m: 1.20
    }, [], setup, 0);
    expect(t1.ok).toBe(true);
    expect(t1.row.pe_J).toBeCloseTo(0.12, 3);

    // Bad washer count sum (forgetting to include 1 washer)
    const badSum = JL.auditTrial({
      m_g: 10, m_kg: 0.010, h1_cm: 80, h2_cm: 80, h3_cm: 80, h_avg_cm: 80, h_m: 0.80
    }, [t1.row], setup, 1);
    expect(badSum.ok).toBe(false);
    expect(badSum.mistake).toBe('m_washer_sum');

    // Forgot g → kg
    const badKg = JL.auditTrial({
      m_g: 15, m_kg: 15, h1_cm: 78, h2_cm: 80, h3_cm: 82, h_avg_cm: 80, h_m: 0.80
    }, [t1.row], setup, 1);
    expect(badKg.ok).toBe(false);
    expect(badKg.mistake).toBe('g_not_kg');

    // Forgot cm → m
    const badM = JL.auditTrial({
      m_g: 15, m_kg: 0.015, h1_cm: 78, h2_cm: 80, h3_cm: 82, h_avg_cm: 80, h_m: 80
    }, [t1.row], setup, 1);
    expect(badM.ok).toBe(false);
    expect(badM.mistake).toBe('cm_not_m');

    // Average calculation mistake
    const badAvg = JL.auditTrial({
      m_g: 15, m_kg: 0.015, h1_cm: 78, h2_cm: 80, h3_cm: 82, h_avg_cm: 95, h_m: 0.95
    }, [t1.row], setup, 1);
    expect(badAvg.ok).toBe(false);
    expect(badAvg.mistake).toBe('avg_err');

    // Heavier Jumpee jumped way higher
    const badUp = JL.auditTrial({
      m_g: 15, m_kg: 0.015, h1_cm: 160, h2_cm: 160, h3_cm: 160, h_avg_cm: 160, h_m: 1.60
    }, [t1.row], setup, 1);
    expect(badUp.ok).toBe(false);
    expect(badUp.mistake).toBe('h_increased');
  });

  test('auditMysteryHeight validates 3 pops, average, and cm → m conversion', () => {
    const ok = JL.auditMysteryHeight({
      h1_cm: 74, h2_cm: 75, h3_cm: 76, h_avg_cm: 75, h_m: 0.75
    });
    expect(ok.ok).toBe(true);
    expect(ok.data.h_m).toBe(0.75);

    const badAvg = JL.auditMysteryHeight({
      h1_cm: 74, h2_cm: 75, h3_cm: 76, h_avg_cm: 85, h_m: 0.85
    });
    expect(badAvg.ok).toBe(false);
    expect(badAvg.mistake).toBe('avg_err');

    const badCm = JL.auditMysteryHeight({
      h1_cm: 74, h2_cm: 75, h3_cm: 76, h_avg_cm: 75, h_m: 75
    });
    expect(badCm.ok).toBe(false);
    expect(badCm.mistake).toBe('cm_not_m');
  });

  test('sampleData supplies 5 washer trials and Mystery A, B, C records with consistent E_total', () => {
    const s = JL.sampleData();
    expect(s.setup.m_base_g).toBe(s.setup.m_jumpee_g + s.setup.m_screw_g);
    expect(s.trials).toHaveLength(5);
    expect(s.trials.map(t => t.washers)).toEqual([0, 1, 2, 3, 4]);
    expect(JL.avgEnergy(s.trials)).toBeCloseTo(0.12, 3);
    expect(s.mysteries.A.m_obj_g).toBeCloseTo(6.0, 2);
    expect(s.mysteries.B.m_obj_g).toBeCloseTo(14.0, 2);
    expect(s.mysteries.C.m_obj_g).toBeCloseTo(24.3, 2);
  });

  test('Lesson defines 5 streamlined parts with 5 calibration trials and 3 mystery showdowns', () => {
    expect(Lesson.PARTS.map(p => p.id)).toEqual(['setup', 'measure', 'graph', 'predict', 'quiz']);
    const setupPages = Lesson.pages('setup', 'cp');
    expect(setupPages).toHaveLength(4);
    expect(setupPages[0].id).toBe('s_team');
    expect(Lesson.pages('measure', 'cp')).toHaveLength(5);
    expect(Lesson.pages('graph', 'cp')).toHaveLength(8);
    expect(Lesson.pages('predict', 'cp')).toHaveLength(3);
    expect(Lesson.pages('predict', 'cp').map(p => p.id)).toEqual(['mys_A', 'mys_B', 'mys_C']);
  });

  test('Mastery Check builds 5 dynamic questions and grades all tiers cleanly', () => {
    ['conceptual', 'cp', 'honors'].forEach(tier => {
      const items = Q.buildQuiz(tier);
      expect(items).toHaveLength(5);
      expect(items.map(i => i.id)).toEqual(['q_trendline', 'q_subtract', 'q_scale', 'q_energy', 'q_loss']);

      const perfect = items.map(it => (
        it.type === 'choice' ? { choice: it.wantChoice } : { value: it.want }
      ));
      const res = Q.gradeQuiz(items, perfect);
      expect(res.score).toBe(5);
      expect(res.percent).toBe(100);
      expect(res.mistakes).toHaveLength(0);
    });
  });

  test('subHTML converts Jumpeez subscripts (E_total, m_total, m_g, h_new, PE_g) cleanly', () => {
    global.window = {};
    require('../Unit_3/jumpeez_lab/js/text');
    const html = global.window.subHTML('E_total = m_g ÷ 1000 · 10 · h_new; PE_g = m_total − m_base');
    expect(html).not.toMatch(/_/);
    expect(html).toContain('E<sub>total</sub>');
    expect(html).toContain('m<sub>g</sub>');
    expect(html).toContain('h<sub>new</sub>');
    expect(html).toContain('PE<sub>g</sub>');
    expect(html).toContain('m<sub>total</sub>');
    expect(html).toContain('m<sub>base</sub>');
  });

  test('expandGroupCredit credits verified same-period teammates and keeps highest score (Rule B)', () => {
    const rosterMap = new Map([
      ['lead1', { name: 'Alex Rivera', period: '4', email: 'lead1@orangeusd.org', isTransferBaseline: false }],
      ['mate1', { name: 'Jordan Kim', period: '4', email: 'mate1@orangeusd.org', isTransferBaseline: false }],
      ['mate2', { name: 'Maya Patel', period: '4', email: 'mate2@orangeusd.org', isTransferBaseline: false }],
      ['otherP', { name: 'Sam Torres', period: '5', email: 'otherP@orangeusd.org', isTransferBaseline: false }]
    ]);

    const rawDocs = [
      {
        id: 'lead1',
        data: {
          studentId: 'lead1',
          studentName: 'Alex Rivera',
          class_period: 4,
          percentage: 90,
          groupMembers: [
            { studentId: 'lead1', name: 'Alex Rivera', isPrimary: true, rosterVerified: true },
            { name: 'Jordan Kim', isPrimary: false, rosterVerified: true },
            { name: 'Maya Patel', isPrimary: false, rosterVerified: true },
            { name: 'Sam Torres', isPrimary: false, rosterVerified: true }, // different period -> ignored
            { name: 'Unverified Guest', isPrimary: false, rosterVerified: false }
          ]
        }
      },
      {
        id: 'mate2',
        data: {
          studentId: 'mate2',
          studentName: 'Maya Patel',
          class_period: 4,
          percentage: 95 // Maya also submitted higher score -> Rule B keeps 95
        }
      }
    ];

    const out = expandGroupCredit(rawDocs, rosterMap);
    const byId = Object.fromEntries(out.map(s => [s.studentId, s]));
    expect(byId.lead1.rawPercentage).toBe(90);
    expect(byId.mate1.rawPercentage).toBe(90);
    expect(byId.mate1.name).toBe('Jordan Kim');
    expect(byId.mate2.rawPercentage).toBe(95);
    expect(byId.otherP).toBeUndefined();
  });

  test('expandGroupCredit ignores teacher test documents (isTeacherTest / rmudry)', () => {
    const rosterMap = new Map([
      ['mate1', { name: 'Jordan Kim', period: '4', email: 'mate1@orangeusd.org', isTransferBaseline: false }]
    ]);
    const rawDocs = [
      {
        id: 'rmudry',
        data: {
          studentId: 'rmudry',
          studentName: 'Ryan Mudry',
          class_period: 4,
          percentage: 100,
          isTeacherTest: true,
          groupMembers: [
            { studentId: 'rmudry', name: 'Ryan Mudry', isPrimary: true, rosterVerified: true },
            { name: 'Jordan Kim', isPrimary: false, rosterVerified: true }
          ]
        }
      }
    ];
    const out = expandGroupCredit(rawDocs, rosterMap);
    expect(out.find(s => s.studentId === 'mate1')).toBeUndefined();
  });

  test('expandGroupCredit combines shared guidedPoints (0-6) with individual quizPoints (0-4) in Option A split mode', () => {
    const rosterMap = new Map([
      ['lead1', { name: 'Alex Rivera', period: '4', email: 'lead1@orangeusd.org', isTransferBaseline: false }],
      ['mate1', { name: 'Jordan Kim', period: '4', email: 'mate1@orangeusd.org', isTransferBaseline: false }],
      ['mate2', { name: 'Maya Patel', period: '4', email: 'mate2@orangeusd.org', isTransferBaseline: false }]
    ]);

    const rawDocs = [
      {
        id: 'lead1',
        data: {
          studentId: 'lead1',
          studentName: 'Alex Rivera',
          class_period: 4,
          guidedPoints: 6,
          quizPoints: 4,
          quizOnly: false,
          percentage: 100,
          groupMembers: [
            { studentId: 'lead1', name: 'Alex Rivera', isPrimary: true, rosterVerified: true },
            { name: 'Jordan Kim', isPrimary: false, rosterVerified: true },
            { name: 'Maya Patel', isPrimary: false, rosterVerified: true }
          ]
        }
      },
      {
        id: 'mate2',
        data: {
          studentId: 'mate2',
          studentName: 'Maya Patel',
          class_period: 4,
          guidedPoints: 0,
          quizPoints: 3, // 75% on individual Mastery Check -> 3 / 4 pts
          quizBest: 75,
          quizOnly: true,
          percentage: 30
        }
      }
    ];

    const out = expandGroupCredit(rawDocs, rosterMap);
    const byId = Object.fromEntries(out.map(s => [s.studentId, s]));
    expect(byId.lead1.rawPercentage).toBe(100); // 6 + 4 = 10/10
    expect(byId.mate1.rawPercentage).toBe(60);  // 6 lab + 0 quiz = 6/10 until teammate takes quiz
    expect(byId.mate2.rawPercentage).toBe(90);  // 6 lab + 3 quiz = 9/10
  });

  test('expandGroupCredit preserves non-group assignment rawPercentage untouched', () => {
    const rosterMap = new Map([
      ['stu1', { name: 'Alex Rivera', period: '4', email: 'stu1@orangeusd.org', isTransferBaseline: false }]
    ]);
    const rawDocs = [
      { id: 'stu1', data: { studentId: 'stu1', studentName: 'Alex Rivera', class_period: 4, score: 7, maxScore: 8 } }
    ];
    const out = expandGroupCredit(rawDocs, rosterMap);
    expect(out[0].rawPercentage).toBe(88);
  });
});

describe('the public version', () => {
  const fs = require('fs'), path = require('path');
  const read = name => fs.readFileSync(path.join(__dirname, '../Unit_3/jumpeez_lab', name), 'utf8');
  // Runs app-bench.js and app-open.js with only what they need from the page
  const load = tier => {
    const kinds = {};
    ['trial', 'mystery', 'baseline', 'pred0'].forEach(k => { kinds[k] = { enter() {}, scene() {} }; });
    const app = { kinds, modes: {}, tier, state: { trials: [], mysteries: {} }, page: () => ({ kind: 'trial', n: 1, washers: 0 }), $: () => null };
    const win = { JLApp: app, JL: Object.assign({}, JL), Scene: {} };
    new Function('window', read('js/site.public.js'))(win);
    ['app-bench', 'app-open'].forEach(f => new Function('window', 'document', read(`js/${f}.js`))(win, { addEventListener() {} }));
    return { win, app };
  };

  test('has two paths, no grades, and no team or roster code', () => {
    const { win } = load('cp');
    expect(win.Site.paths.map(p => p.tier)).toEqual(['conceptual', 'cp']);
    expect(win.Site.graded).toBe(false);
    const src = read('src.html').replace(/<!-- class-only -->[\s\S]*?<!-- \/class-only -->/g, '');
    expect(src).not.toMatch(/app-team|auth\.js|teammate/i);
    ['app-core', 'app-setup'].forEach(f => expect(read(`js/${f}.js`)).not.toMatch(/roster(?!Loaded|Verified)|classmate/i));
  });

  test('every virtual trial also passes the class checks', () => {
    ['conceptual', 'cp'].forEach(tier => {
      const d = load(tier).win.JL.sampleData();
      expect(JL.auditSetup(d.setup).ok).toBe(true);
      d.trials.forEach((r, i) => {
        const raw = { m_g: r.m_g, h1_cm: r.pops[0], h2_cm: r.pops[1], h3_cm: r.pops[2], h_avg_cm: r.h_avg_cm, h_m: r.h_m };
        expect(JL.auditTrial(raw, d.trials.slice(0, i), d.setup, r.washers).ok).toBe(true);
      });
    });
  });

  test('every mystery mass in the basket can be found from the trendline', () => {
    ['conceptual', 'cp'].forEach(tier => {
      const { win, app } = load(tier), d = win.JL.sampleData(), E = JL.avgEnergy(d.trials), base = d.setup.m_base_g;
      app.toy.BASKET.forEach(b => {
        const p = app.toy.pops(app.toy.TOYS[tier].E, base + b.g), h = (p[0] + p[1] + p[2]) / 300;
        expect(Math.abs(JL.predictTotalMassG(E, h) - base - b.g)).toBeLessThan(0.7);
      });
    });
  });

  test('a height counts only after that pop', () => {
    const { win, app } = load('conceptual'), t = win.JL.sampleData().trials[0], setup = win.JL.sampleData().setup;
    const raw = { m_g: t.m_g, h1_cm: t.pops[0], h2_cm: t.pops[1], h3_cm: t.pops[2], h_avg_cm: t.h_avg_cm, h_m: t.h_m };
    app.kinds.trial.enter(app.page(), {});
    expect(win.JL.auditTrial({}, [], setup, 0).mistake).toBe('blank');
    expect(win.JL.auditTrial(raw, [], setup, 0).mistake).toBe('bench_pop');
    app.state.trials = [t];                       // a finished trial has all three pops
    app.kinds.trial.enter(app.page(), {});
    expect(win.JL.auditTrial(Object.assign({}, raw, { h2_cm: t.pops[1] + 3 }), [], setup, 0).mistake).toBe('bench_read');
    expect(win.JL.auditTrial(raw, [], setup, 0).ok).toBe(true);
  });

  test('the open lab ideas have the answers they hint at', () => {
    const { pop } = load('cp').app.modes.open, cm = (spring, press, w) => pop({ spring, press, w }).cm;
    expect(cm('medium', 'full', 2)).toBe(cm('medium', 'full', 0) / 2);
    expect(cm('medium', 'full', 4)).toBe(cm('medium', 'full', 0) / 3);
    expect(cm('medium', 'half', 0)).toBe(cm('medium', 'full', 0) / 4);
    expect(cm('stiff', 'full', 1)).toBe(cm('medium', 'full', 0));
    expect([cm('medium', 'full', 2), cm('stiff', 'full', 4)]).toEqual([60, 60]);
    expect(cm('stiff', 'full', 0)).toBeLessThanOrEqual(200);
  });
});
