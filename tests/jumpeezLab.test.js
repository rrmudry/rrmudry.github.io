const JL = require('../Unit_3/jumpeez_lab/js/physics');
const Lesson = require('../Unit_3/jumpeez_lab/js/lesson');
const Q = require('../Unit_3/jumpeez_lab/js/questions');

describe('Jumpeez Pop-Up Energy Challenge (Unit 3 Day 14)', () => {
  test('core energy equations use g = 10 m/s²', () => {
    expect(JL.G).toBe(10);
    expect(JL.peG(0.01, 1.2)).toBeCloseTo(0.12, 4);
    expect(JL.springK(0.12, 0.05)).toBeCloseTo(96, 3);
    expect(JL.launchSpeed(1.25)).toBeCloseTo(5.0, 3);
    expect(JL.predictHeight(0.12, 0.03)).toBeCloseTo(0.40, 3);
    expect(JL.pctDiff(0.40, 0.38)).toBeCloseTo(5.0, 2);
  });

  test('auditBaseline accepts clean baseline and flags unit/subtraction errors', () => {
    const ok = JL.auditBaseline({ L0_cm: 9, Lc_cm: 4, x_cm: 5, x_m: 0.05, m0_g: 10, m0_kg: 0.01 });
    expect(ok.ok).toBe(true);
    expect(ok.data.x_m).toBeCloseTo(0.05, 4);

    const cmForgot = JL.auditBaseline({ L0_cm: 9, Lc_cm: 4, x_cm: 5, x_m: 5, m0_g: 10, m0_kg: 0.01 });
    expect(cmForgot.ok).toBe(false);
    expect(cmForgot.mistake).toBe('cm_not_m');

    const gForgot = JL.auditBaseline({ L0_cm: 9, Lc_cm: 4, x_cm: 5, x_m: 0.05, m0_g: 10, m0_kg: 10 });
    expect(gForgot.ok).toBe(false);
    expect(gForgot.mistake).toBe('g_not_kg');

    const badSub = JL.auditBaseline({ L0_cm: 9, Lc_cm: 4, x_cm: 7, x_m: 0.07, m0_g: 10, m0_kg: 0.01 });
    expect(badSub.ok).toBe(false);
    expect(badSub.mistake).toBe('x_sub');
  });

  test('auditTrial validates 3-pop average, conversions, and mass/height order', () => {
    const t1 = JL.auditTrial({ m_g: 10, m_kg: 0.01, h1_cm: 118, h2_cm: 120, h3_cm: 122, h_avg_cm: 120, h_m: 1.2 }, []);
    expect(t1.ok).toBe(true);
    expect(t1.row.pe_J).toBeCloseTo(0.12, 3);

    const t2BadMass = JL.auditTrial({ m_g: 9, m_kg: 0.009, h1_cm: 80, h2_cm: 80, h3_cm: 80, h_avg_cm: 80, h_m: 0.8 }, [t1.row]);
    expect(t2BadMass.ok).toBe(false);
    expect(t2BadMass.mistake).toBe('m_not_inc');

    const t2BadAvg = JL.auditTrial({ m_g: 15, m_kg: 0.015, h1_cm: 80, h2_cm: 80, h3_cm: 80, h_avg_cm: 95, h_m: 0.95 }, [t1.row]);
    expect(t2BadAvg.ok).toBe(false);
    expect(t2BadAvg.mistake).toBe('avg_err');

    const t2JumpUp = JL.auditTrial({ m_g: 20, m_kg: 0.02, h1_cm: 160, h2_cm: 160, h3_cm: 160, h_avg_cm: 160, h_m: 1.6 }, [t1.row]);
    expect(t2JumpUp.ok).toBe(false);
    expect(t2JumpUp.mistake).toBe('h_increased');
  });

  test('sampleData has constant PE_g across all 4 trials', () => {
    const s = JL.sampleData();
    expect(s.trials).toHaveLength(4);
    expect(JL.avgEnergy(s.trials)).toBeCloseTo(0.12, 3);
  });

  test('Lesson differentiates pages across conceptual, cp, and honors', () => {
    const gCon = Lesson.pages('graph', 'conceptual').map(p => p.id);
    const gCp  = Lesson.pages('graph', 'cp').map(p => p.id);
    const gHon = Lesson.pages('graph', 'honors').map(p => p.id);
    expect(gCon).not.toContain('g_k');
    expect(gCp).toContain('g_k');
    expect(gCp).not.toContain('g_v0');
    expect(gHon).toContain('g_k');
    expect(gHon).toContain('g_v0');
  });

  test('Mastery Check builds 5 fresh questions and grades accurately', () => {
    const items = Q.buildQuiz('cp');
    expect(items).toHaveLength(5);
    const perfect = items.map(it => (it.type === 'choice' ? { choice: it.wantChoice } : { value: String(it.want) }));
    const res = Q.gradeQuiz(items, perfect);
    expect(res.score).toBe(5);
    expect(res.percent).toBe(100);
  });
});
