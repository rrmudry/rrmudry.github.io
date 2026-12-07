const JL = require('../Unit_3/jumpeez_lab/js/physics');
const Lesson = require('../Unit_3/jumpeez_lab/js/lesson');
const Q = require('../Unit_3/jumpeez_lab/js/questions');

describe('Jumpeez Pop-Up Energy Challenge (Washer Calibration & Mystery A·B·C)', () => {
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
});
