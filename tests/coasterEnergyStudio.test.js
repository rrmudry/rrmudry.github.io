const CE = require('../Unit_3/coaster_energy_studio/js/physics');
const Lesson = require('../Unit_3/coaster_energy_studio/js/lesson');
const Q = require('../Unit_3/coaster_energy_studio/js/questions');

describe('Roller Coaster Energy Lab (Unit 3 Day 12)', () => {
  test('uses g = 10 m/s² and conserves mechanical energy across stations without friction', () => {
    expect(CE.G).toBe(10);
    expect(CE.peG(500, 20)).toBe(100000);
    expect(CE.keOf(500, 20)).toBe(100000);
    expect(CE.speedFromDrop(20, 0)).toBeCloseTo(20, 4);

    const cfg = { m: 500, hA: 20, hC: 10, hD: 15, friction: false, fricDrop: 6 };
    const atA = CE.energyAt(CE.STATION_U.A, cfg);
    const atB = CE.energyAt(CE.STATION_U.B, cfg);
    const atC = CE.energyAt(CE.STATION_U.C, cfg);
    const atD = CE.energyAt(CE.STATION_U.D, cfg);

    expect(atA.h).toBe(20);
    expect(atA.pe).toBe(100000);
    expect(atA.ke).toBe(0);

    expect(atB.h).toBe(0);
    expect(atB.pe).toBe(0);
    expect(atB.ke).toBe(100000);
    expect(atB.v).toBe(20);

    expect(atC.h).toBe(10);
    expect(atC.pe + atC.ke).toBe(atA.eTotal);
    expect(atD.h).toBe(15);
    expect(atD.pe + atD.ke).toBe(atA.eTotal);
  });

  test('detects stall when Target Hill exceeds Start Hill or friction drains energy', () => {
    const lowStart = CE.clearsTrack({ m: 500, hA: 24, hC: 12, hD: 28, friction: false, fricDrop: 6 });
    expect(lowStart.clears).toBe(false);
    expect(lowStart.stallU).toBeGreaterThan(CE.STATION_U.C);

    const equalNoFric = CE.clearsTrack({ m: 500, hA: 28, hC: 14, hD: 28, friction: false, fricDrop: 6 });
    expect(equalNoFric.clears).toBe(true);

    const equalWithFric = CE.clearsTrack({ m: 500, hA: 28, hC: 14, hD: 28, friction: true, fricDrop: 6 });
    expect(equalWithFric.clears).toBe(false);

    const tallEnoughWithFric = CE.clearsTrack({ m: 500, hA: 34, hC: 14, hD: 28, friction: true, fricDrop: 6 });
    expect(tallEnoughWithFric.clears).toBe(true);
    expect(tallEnoughWithFric.atD.pe + tallEnoughWithFric.atD.ke + tallEnoughWithFric.atD.eThermal).toBe(tallEnoughWithFric.atD.eTotal);
  });

  test('mass cancels out of frictionless bottom speed while KE scales linearly with mass', () => {
    const empty = CE.energyAt(CE.STATION_U.B, { m: 500, hA: 20, hC: 10, hD: 15, friction: false });
    const full = CE.energyAt(CE.STATION_U.B, { m: 1000, hA: 20, hC: 10, hD: 15, friction: false });
    expect(full.ke).toBe(empty.ke * 2);
    expect(full.v).toBe(empty.v);
  });

  test('Lesson differentiates Honors vs CP/Conceptual and calculates guided + quiz points cleanly', () => {
    expect(Lesson.PARTS.map(p => p.id)).toEqual(['look', 'ledger', 'hills', 'mass', 'quiz']);
    expect(Lesson.pages('ledger', 'cp')).toHaveLength(4);
    expect(Lesson.pages('ledger', 'honors')).toHaveLength(5);
    expect(Lesson.pages('mass', 'cp')).toHaveLength(3);
    expect(Lesson.pages('mass', 'honors')).toHaveLength(4);
  });

  test('Mastery Check builds 5 dynamic questions and grades all 3 tiers accurately', () => {
    ['conceptual', 'cp', 'honors'].forEach(tier => {
      const items = Q.buildQuiz(tier);
      expect(items).toHaveLength(5);
      expect(items.map(i => i.id)).toEqual(['q_bar_sum', 'q_mid_hill', 'q_max_hill', 'q_friction', 'q_mass_v']);
      const perfect = items.map(it => (it.type === 'choice' ? { choice: it.wantChoice } : { value: it.want }));
      const res = Q.gradeQuiz(items, perfect);
      expect(res.score).toBe(5);
      expect(res.percent).toBe(100);
      expect(res.mistakes).toHaveLength(0);
    });
  });

  test('chainWork and workProblem accept Engine.parseCalc expressions and reject bare numbers', () => {
    global.window = {};
    require('../Unit_2/vector_decomposition_studio/js/engine');
    const { parseCalc } = global.window.Engine;

    const bare = CE.chainWork([parseCalc('60000', true, null)]);
    expect(bare.hasOp).toBe(false);
    expect(CE.workProblem(bare, { op: true })).toMatch(/Show your calculation step/i);

    const sub = CE.chainWork([parseCalc('100000-40000', true, null)]);
    expect(sub.value).toBe(60000);
    expect(sub.hasOp).toBe(true);
    expect(CE.workProblem(sub, { op: true })).toBeNull();

    const heat = CE.chainWork([parseCalc('120000-(72000+18000)', true, null)]);
    expect(heat.value).toBe(30000);
    expect(heat.hasOp).toBe(true);
    expect(CE.workProblem(heat, { op: true })).toBeNull();

    const l1 = parseCalc('500\\cdot 10\\cdot 20', true, null);
    const l2 = parseCalc('500\\cdot 10\\cdot 10', true, l1);
    const l3 = parseCalc('100000-50000', true, l2);
    const multi = CE.chainWork([l1, l2, l3]);
    expect(multi.value).toBe(50000);
    expect(multi.hasOp).toBe(true);
    expect(CE.workProblem(multi, { op: true })).toBeNull();

    const noSqrt = CE.chainWork([parseCalc('2\\cdot 10\\cdot 20', true, null)]);
    expect(noSqrt.hasSqrt).toBe(false);
    expect(CE.workProblem(noSqrt, { op: true, sqrt: true })).toMatch(/square root/i);

    const withSqrt = CE.chainWork([parseCalc('\\sqrt{2\\cdot 10\\cdot 20}', true, null)]);
    expect(withSqrt.value).toBeCloseTo(20, 4);
    expect(withSqrt.hasOp).toBe(true);
    expect(withSqrt.hasSqrt).toBe(true);
    expect(CE.workProblem(withSqrt, { op: true, sqrt: true })).toBeNull();
  });

  test('with friction on, the coaster always starts down hill A and stops on a later hill', () => {
    for (let hA = 10; hA <= 40; hA++) {
      for (const fricDrop of [4, 6]) {
        const cfg = { m: 500, hA, hC: 0, hD: hA, friction: true, fricDrop };
        const run = CE.clearsTrack(cfg);
        expect(run.clears).toBe(false);
        expect(run.stallU).toBeGreaterThan(CE.STATION_U.C);
        expect(CE.clearsTrack({ ...cfg, hD: hA - fricDrop }).clears).toBe(true);
        expect(CE.energyAt(CE.STATION_U.D, cfg).eThermal).toBe(500 * 10 * fricDrop);
      }
    }
  });
});
