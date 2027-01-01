const P = require('../filamech-distance-lab/physics.js');
const C = require('../filamech-distance-lab/check.js');

describe('Filamech Distance & Displacement Lab', () => {
  test('walk1D computes distance, signed displacement, and direction accurately', () => {
    const w1 = P.walk1D([5]);
    expect(w1.distance).toBe(5);
    expect(w1.displacement).toBe(5);
    expect(w1.dir).toBe('East');

    const w2 = P.walk1D([6, -2]);
    expect(w2.distance).toBe(8);
    expect(w2.displacement).toBe(4);
    expect(w2.dir).toBe('East');

    const w3 = P.walk1D([4, -4]);
    expect(w3.distance).toBe(8);
    expect(w3.displacement).toBe(0);
    expect(w3.dir).toBe('None');

    const w4 = P.walk1D([3, -7]);
    expect(w4.distance).toBe(10);
    expect(w4.displacement).toBe(-4);
    expect(w4.dispMag).toBe(4);
    expect(w4.dir).toBe('West');
  });

  test('walk2D computes Pythagorean displacement and closed loops', () => {
    const tri = P.walk2D([{ dx: 3, dy: 0 }, { dx: 0, dy: 4 }]);
    expect(tri.distance).toBe(7);
    expect(tri.displacement).toBe(5);
    expect(tri.compass).toBe('NE');

    const u = P.walk2D([{ dx: 4, dy: 0 }, { dx: 0, dy: 3 }, { dx: -4, dy: 0 }]);
    expect(u.distance).toBe(11);
    expect(u.displacement).toBe(3);
    expect(u.compass).toBe('North');

    const loop = P.walk2D([{ dx: 3, dy: 0 }, { dx: 0, dy: 3 }, { dx: -3, dy: 0 }, { dx: 0, dy: -3 }]);
    expect(loop.distance).toBe(12);
    expect(loop.displacement).toBe(0);
    expect(loop.compass).toBe('None');
  });

  test('check1D catches distance/displacement swaps, wrong direction, and zero return', () => {
    const w = P.walk1D([6, -2]); // d=8, disp=4 East
    expect(P.check1D(8, 4, 'East', w).ok).toBe(true);

    const swapped = P.check1D(4, 8, 'East', w);
    expect(swapped.ok).toBe(false);
    expect(swapped.hint.toLowerCase()).toContain('swapped');

    const wrongDir = P.check1D(8, 4, 'West', w);
    expect(wrongDir.ok).toBe(false);
    expect(wrongDir.hint.toLowerCase()).toContain('direction');

    const totalAsDisp = P.check1D(8, 8, 'East', w);
    expect(totalAsDisp.ok).toBe(false);
    expect(totalAsDisp.hint.toLowerCase()).toContain('total distance');

    const zero = P.walk1D([5, -5]);
    expect(P.check1D(10, 0, '', zero).ok).toBe(true);
    expect(P.check1D(10, 5, 'East', zero).ok).toBe(false);
  });

  test('check2D checks tolerances, catches swaps, and differentiates Standard vs Honors hints', () => {
    const tri = P.walk2D([{ dx: 3, dy: 0 }, { dx: 0, dy: 4 }]);
    expect(P.check2D(7, 5, tri, 'standard').ok).toBe(true);
    expect(P.check2D(5, 7, tri, 'standard').hint.toLowerCase()).toContain('swapped');
    expect(P.check2D(7, 7, tri, 'standard').hint.toLowerCase()).toContain('cad');
    expect(P.check2D(7, 7, tri, 'standard').hint).not.toContain('a²');
    expect(P.check2D(7, 7, tri, 'honors').hint).toContain('a² + b² = c²');
  });

  test('Mastery Check Q4 differentiates CAD scale (Standard) vs Pythagorean (Honors)', () => {
    const std = C.build('standard').find(q => q.id === 'diag_2d');
    const hon = C.build('honors').find(q => q.id === 'diag_2d');
    expect(std.ruler).toBe(true);
    expect(std.ask.toLowerCase()).toContain('cad');
    expect(C.draw(std, null, false)).toContain('data-cad="1"');
    expect(hon.ruler).toBe(false);
    expect(hon.why).toContain('Pythagorean');
    expect(C.draw(hon, null, false)).not.toContain('data-cad="1"');
  });

  test('checkBuild and checkMission validate all constraints and every mission is solvable', () => {
    expect(P.checkBuild('zero', 4, -4).ok).toBe(true);
    expect(P.checkBuild('zero', 2, -2).ok).toBe(false);
    expect(P.checkBuild('zero', 4, -3).ok).toBe(false);
    expect(P.checkBuild('equal', 3, 4).ok).toBe(true);
    expect(P.checkBuild('equal', -3, -3).ok).toBe(true);
    expect(P.checkBuild('equal', 5, -2).ok).toBe(false);

    for (const m of P.MISSION_POOL) {
      const l1 = (m.targetDist + m.targetDisp) / 2;
      const l2 = m.targetDisp - l1;
      expect(Number.isInteger(l1)).toBe(true);
      expect(Number.isInteger(l2)).toBe(true);
      expect(Math.abs(l1)).toBeLessThanOrEqual(7);
      expect(Math.abs(l2)).toBeLessThanOrEqual(7);
      expect(l1).not.toBe(0);
      expect(l2).not.toBe(0);
      expect(P.checkMission(m, l1, l2).ok).toBe(true);
    }
  });

  test('every turnaround and 2D pool trial stays inside floor bounds', () => {
    Object.values(P.TURNAROUND_POOLS).flat().forEach(legs => {
      const w = P.walk1D(legs);
      w.waypoints.forEach(p => expect(Math.abs(p.x)).toBeLessThanOrEqual(P.XMAX));
    });
    Object.values(P.GRID_2D_POOLS).flat().forEach(legs => {
      const w = P.walk2D(legs);
      w.waypoints.forEach(p => {
        expect(Math.abs(p.x)).toBeLessThanOrEqual(P.GMAX);
        expect(Math.abs(p.y)).toBeLessThanOrEqual(P.GMAX);
      });
    });
  });

  test('Mastery Check builds 500 valid questions with reachable answers and non-trivial rank_disp', () => {
    for (let i = 0; i < 500; i++) {
      const qs = C.build();
      expect(qs).toHaveLength(5);
      qs.filter(q => !q.order).forEach(q => {
        expect(Number.isInteger(q.ans)).toBe(true);
        expect(q.ans).toBeGreaterThanOrEqual(q.min);
        expect(q.ans).toBeLessThanOrEqual(q.max);
      });
      const rankQ = qs.find(q => q.id === 'rank_disp');
      const dispOrder = [0, 1, 2].sort((a, b) => Math.abs(rankQ.d[a][0] + rankQ.d[a][1]) - Math.abs(rankQ.d[b][0] + rankQ.d[b][1])).join('');
      const distOrder = [0, 1, 2].sort((a, b) => (Math.abs(rankQ.d[a][0]) + Math.abs(rankQ.d[a][1])) - (Math.abs(rankQ.d[b][0]) + Math.abs(rankQ.d[b][1]))).join('');
      expect(dispOrder).toBe(rankQ.ans);
      expect(dispOrder).not.toBe(distOrder);
      expect(C.grade(qs, qs.map(q => q.ans)).pct).toBe(100);
      expect(C.grade(qs, qs.map(() => null)).pct).toBe(0);
    }
  });

  test('checkDistOnly catches turn-around subtraction and negatives', () => {
    const straight = P.walk1D([5]);
    expect(P.checkDistOnly(5, straight).ok).toBe(true);
    expect(P.checkDistOnly(-5, straight).ok).toBe(false);

    const turn = P.walk1D([4, -2]); // d=6, disp=2
    expect(P.checkDistOnly(6, turn).ok).toBe(true);
    expect(P.checkDistOnly(2, turn).hint.toLowerCase()).toContain('subtracted');
  });

  test('points grow step by step to 10 and never drop', () => {
    expect(C.guided({ step: 0, t0: [] })).toBe(0);
    expect(C.guided({ step: 0, t0: [1] })).toBe(0.5);
    expect(C.guided({ step: 0, t0: [1, 2] })).toBe(1.0);
    expect(C.guided({ step: 1, t0: [1, 2], t1Pred: true, t1Done: [1] })).toBe(2.0);
    expect(C.guided({ step: 5 })).toBe(6);

    const rec = { ...C.newRec(), guided: 6, best: 100 };
    expect(C.score(rec, { step: 5 }).points).toBe(10);
    expect(C.mergeRec({ ...C.newRec(), guided: 3.5, best: 80 }, { ...C.newRec(), guided: 5.0, best: 40 }))
      .toMatchObject({ guided: 5.0, best: 80 });
  });
});
