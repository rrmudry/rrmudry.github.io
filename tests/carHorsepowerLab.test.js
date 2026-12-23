const B = require('../Unit_3/car_horsepower_lab/js/physics.js');

describe('Cars & Horsepower Mechanical Power Lab', () => {
  test('calcHorsepower computes clean Work, Watts, and Horsepower with g = 10 m/s²', () => {
    const slow = B.calcHorsepower(750, 10, 10);
    expect(slow.workJ).toBe(75000);
    expect(slow.watts).toBe(7500);
    expect(slow.hp).toBe(10);

    const fast = B.calcHorsepower(750, 10, 5);
    expect(fast.workJ).toBe(75000);
    expect(fast.watts).toBe(15000);
    expect(fast.hp).toBe(20);
  });

  test('scoreState grows step by step and reaches 10.0/10 when all steps and quiz finish', () => {
    const partial = B.scoreState({
      p1Done: true, p2Done: true, p3Done: true,
      p4Done: false, p5Done: false, p6Done: false,
      quizDone: [false, false, false]
    });
    expect(partial.points).toBe(3.5);
    expect(partial.complete).toBe(false);

    const full = B.scoreState({
      p1Done: true, p2Done: true, p3Done: true,
      p4Done: true, p5Done: true, p6Done: true,
      quizDone: [true, true, true]
    });
    expect(full.points).toBe(10);
    expect(full.score).toBe(100);
    expect(full.complete).toBe(true);
  });

  test('every step check and Mastery Check question has 3 distinct anti-guessing variants with valid ok option', () => {
    expect(B.REAL_RIDES).toHaveLength(4);
    Object.values(B.STEP_CHECKS).forEach(variants => {
      expect(variants).toHaveLength(3);
      variants.forEach(q => {
        expect(q.options.filter(o => o.id === 'ok')).toHaveLength(1);
      });
    });
    expect(B.QUIZ).toHaveLength(3);
    B.QUIZ.forEach(variants => {
      expect(variants).toHaveLength(3);
      variants.forEach(q => {
        expect(q.options.filter(o => o.id === 'ok')).toHaveLength(1);
      });
    });
  });
});

describe('the public open lab', () => {
  global.window = global;
  require('../Unit_3/car_horsepower_lab/js/site.public.js');
  const P = (m, h, t) => B.calcHorsepower(m, h, t).watts;
  test('the ideas have the answers they hint at', () => {
    expect(global.Site.ideas).toHaveLength(7);
    expect(P(750, 10, 5)).toBe(2 * P(750, 10, 10));
    expect(P(1500, 10, 10)).toBe(2 * P(750, 10, 10));
    expect([P(750, 10, 5), P(1500, 10, 10)]).toEqual([15000, 15000]);
    expect(P(500, 20, 2)).toBeGreaterThan(P(3000, 5, 20));
    expect(P(3000, 20, 2) / B.WATTS_PER_HP).toBeCloseTo(402, 0);
    expect(B.calcHorsepower(750, 10, 1).workJ / B.WATTS_PER_HP).toBeCloseTo(100.5, 1);
  });
});
