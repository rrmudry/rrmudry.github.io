const Track = require('../coaster-maker/js/track');
const Sim = require('../coaster-maker/js/physics');

describe('Coaster Forge 3D (coaster-maker)', () => {
  test('compiles all track pieces smoothly, flips upside down inside vertical loops, and clamps ground drops', () => {
    const t = Track.compileTrack(['lift', 'drop', 'loop', 'turnR', 'turnL', 'hill', 'boost', 'brake', 'flat']);
    expect(t.totalLength).toBeGreaterThan(150);
    expect(t.bounds.minY).toBeGreaterThanOrEqual(Track.MIN_Y - 0.01);

    // Inside the vertical loop, the up vector must reach inverted orientation (uy < -0.9)
    const minUy = t.pts.reduce((m, p) => Math.min(m, p.uy), 1);
    expect(minUy).toBeLessThan(-0.9);

    // Guardrail rejects another steep drop when cursor is already near ground
    const groundChk = Track.canAddPiece(['flat'], 'drop');
    expect(groundChk.ok).toBe(false);

    // Share code round-trip preserves piece sequence cleanly
    const code = Track.encodeTrack(['lift', 'drop', 'loop', 'brake']);
    expect(code.startsWith('CF1_')).toBe(true);
    expect(Track.decodeTrack(code)).toEqual(['lift', 'drop', 'loop', 'brake']);
    expect(Track.decodeTrack('invalid_code')).toBeNull();
  });

  test('conserves mechanical energy cleanly on frictionless hills (g = 10 m/s²)', () => {
    const t = Track.compileTrack(['lift', 'drop']);
    const run = Sim.simulateToEnd(t, { cars: 2, riders: true, friction: 0 }, 30);
    // There is no Brake Run, so the train runs off the end of the open track
    expect(run.phase).toBe('derailed');
    expect(run.eThermal).toBe(0);
    // Max speed at bottom after a 17 m drop from lift exit >= sqrt(2 * 10 * 17) ~ 18.4 m/s (+ lift speed 7.5)
    expect(run.maxV).toBeGreaterThan(18);
  });

  test('Classic Cyclone and Hyper LSM presets complete safely and unlock Loop Master', () => {
    const cyclone = Track.compileTrack(Track.PRESETS.find(p => p.id === 'cyclone').pieces);
    const runC = Sim.simulateToEnd(cyclone, { cars: 3, riders: true, friction: 0.01 }, 45);
    const scoreC = Sim.scoreRide(runC, cyclone);
    expect(runC.phase).toBe('finished');
    expect(runC.inversions).toBe(1);
    expect(runC.maxG).toBeLessThanOrEqual(5.8);
    expect(scoreC.unlocked.loop_master).toBe(true);
    expect(scoreC.thrill).toBeGreaterThanOrEqual(70);

    const hyper = Track.compileTrack(Track.PRESETS.find(p => p.id === 'hyper').pieces);
    const runH = Sim.simulateToEnd(hyper, { cars: 3, riders: true, friction: 0.01 }, 45);
    expect(runH.phase).toBe('finished');
    expect(runH.boostsUsed).toBe(2);
    expect(runH.inversions).toBe(1);
  });

  test('Fix This Staller preset detects loop stall cleanly so players must boost/lift it', () => {
    const fixMe = Track.compileTrack(Track.PRESETS.find(p => p.id === 'fix_me').pieces);
    const run = Sim.simulateToEnd(fixMe, { cars: 3, riders: true, friction: 0.01 }, 30);
    expect(run.phase).toBe('stalled');
    const score = Sim.scoreRide(run, fixMe);
    expect(score.finished).toBe(false);
    expect(score.verdict).toBe('⚠️ Stalled on Track');
  });

  test('every contract can be passed with 3 stars', () => {
    const answers = {
      c1_staller: ['lift', 'drop', 'hillTall', 'brake'],
      c2_gravity_loop: ['lift', 'drop', 'loop', 'hill', 'brake'],
      c3_airtime: ['liftSm', 'boost', 'hill', 'hill', 'brake'],
      c4_gforce_tamer: ['lift', 'lift', 'drop', 'drop', 'trim', 'trim', 'loop', 'brake'],
      c5_rough_rails: ['lift', 'drop', 'loop', 'hillTall', 'brake'],
      c6_flagship: ['turnR', 'lift', 'drop', 'hill', 'loop', 'lift', 'turnR', 'drop', 'brake']
    };
    Sim.CONTRACTS.forEach(c => {
      const t = Track.compileTrack(answers[c.id]);
      const run = Sim.simulateToEnd(t, { cars: 3, riders: true, friction: c.friction });
      expect([c.id, Sim.evaluateContract(c, run, t).stars]).toEqual([c.id, 3]);
      const start = Track.compileTrack(c.starter);
      expect(Sim.evaluateContract(c, Sim.simulateToEnd(start, { friction: c.friction }), start).passed).toBe(false);
    });
  });
});
