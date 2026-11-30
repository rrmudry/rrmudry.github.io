// Unit tests for Unit_3/staircase_power_lab/js/audit.js
const Audit = require('../Unit_3/staircase_power_lab/js/audit.js');

describe('Staircase Mechanical Power Lab Audit Engine', () => {
  test('realistic sample data scores 10/10 for both CP and Honors with 0 errors', () => {
    const sample = Audit.sampleData();
    const cp = Audit.auditAll(sample, 'cp');
    expect(cp.complete).toBe(true);
    expect(cp.points).toBe(10);
    expect(cp.score).toBe(100);
    expect(cp.allErrors).toHaveLength(0);

    const honors = Audit.auditAll(sample, 'honors');
    expect(honors.complete).toBe(true);
    expect(honors.points).toBe(10);
    expect(honors.allErrors).toHaveLength(0);
  });

  test('flags physical unit errors in Part 1 (mass in lbs, step riser in cm, g = 9.8)', () => {
    const res = Audit.auditPart1({ m: '165', Fg: '1650', hStep: '18', N: '20', hTotal: '360', W: '594000' });
    expect(res.ok).toBe(false);
    expect(res.fields.m.mistake).toBe('mass_lbs');
    expect(res.fields.hStep.mistake).toBe('hstep_cm');

    const res98 = Audit.auditPart1({ m: '60', Fg: '588', hStep: '0.18', N: '20', hTotal: '3.6', W: '2116.8' });
    expect(res98.fields.Fg.mistake).toBe('used_98');
  });

  test('flags common Part 1 calculation mistakes (forgot g, 1 step only, added instead of multiplied)', () => {
    const p1 = Audit.auditPart1({ m: '60', Fg: '600', hStep: '0.18', N: '20', hTotal: '3.6', W: '216' });
    expect(p1.fields.W.mistake).toBe('w_forgot_g');

    const oneStep = Audit.auditPart1({ m: '60', Fg: '600', hStep: '0.18', N: '20', hTotal: '3.6', W: '108' });
    expect(oneStep.fields.W.mistake).toBe('w_one_step');

    const addedH = Audit.auditPart1({ m: '60', Fg: '600', hStep: '0.18', N: '20', hTotal: '20.18', W: '12108' });
    expect(addedH.fields.hTotal.mistake).toBe('htotal_added');
  });

  test('flags bogus timing, superhuman vertical speed, inverted power, and wrong pace order in Table 1', () => {
    const p1 = Audit.auditPart1(Audit.sampleData().part1);
    const bad = Audit.auditTrials([
      { W: '2160', t: '5.0', P: '10800', hp: '14.5' },   // multiplied W*t
      { W: '2160', t: '6.0', P: '0.0028', hp: '0.01' },  // inverted t/W
      { W: '2500', t: '0.5', P: '5000', hp: '6.7' }      // changed W + impossible <0.8s time
    ], p1);
    expect(bad.ok).toBe(false);
    expect(bad.rows[0].fields.P.mistake).toBe('p_multiplied');
    expect(bad.rows[1].fields.P.mistake).toBe('p_inverted');
    expect(bad.rows[2].fields.W.mistake).toBe('trial_w_changed');
    expect(bad.rows[2].fields.t.mistake).toBe('time_too_fast');

    // Pace order violation (Slow faster than Fast)
    const order = Audit.auditTrials([
      { W: '2160', t: '4.0', P: '540', hp: '0.72' },
      { W: '2160', t: '6.0', P: '360', hp: '0.48' },
      { W: '2160', t: '10.0', P: '216', hp: '0.29' }
    ], p1);
    expect(order.ok).toBe(false);
    expect(order.paceOrder.mistake).toBe('pace_order');

    // Superhuman vertical speed (> 3.5 m/s for 3.6 m staircase -> t = 0.9 s -> 4.0 m/s)
    const superhuman = Audit.auditTrials([
      { W: '2160', t: '8.0', P: '270', hp: '0.36' },
      { W: '2160', t: '4.0', P: '540', hp: '0.72' },
      { W: '2160', t: '0.9', P: '2400', hp: '3.22' }
    ], p1);
    expect(superhuman.rows[2].fields.t.mistake).toBe('speed_superhuman');
  });

  test('flags horsepower conversion errors and Part 2 analysis mistakes', () => {
    const sample = Audit.sampleData();
    const p1 = Audit.auditPart1(sample.part1);
    const badHp = Audit.auditTrials([
      { W: '2160', t: '12.0', P: '180', hp: '134280' }, // P * 746
      { W: '2160', t: '6.0', P: '360', hp: '2.07' },    // 746 / P
      { W: '2160', t: '3.6', P: '600', hp: '600' }      // copied watts
    ], p1);
    expect(badHp.rows[0].fields.hp.mistake).toBe('hp_multiplied');
    expect(badHp.rows[1].fields.hp.mistake).toBe('hp_inverted');
    expect(badHp.rows[2].fields.hp.mistake).toBe('hp_is_watts');

    const goodTrials = Audit.auditTrials(sample.trials, p1);
    const badP2 = Audit.auditAnalysis({
      samePick: 'power',
      incPick: 'work',
      explain: 'power went up',
      bulbs: '6000',
      vy: '0.001',
      pCheck: '10'
    }, p1, goodTrials, 'honors');
    expect(badP2.ok).toBe(false);
    expect(badP2.fields.compareChoice.mistake).toBe('compare_same_wrong');
    expect(badP2.fields.explain.mistake).toBe('explain_short');
    expect(badP2.fields.bulbs.mistake).toBe('bulbs_multiplied');
    expect(badP2.fields.vy.mistake).toBe('vy_wrong');
  });
});
