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
