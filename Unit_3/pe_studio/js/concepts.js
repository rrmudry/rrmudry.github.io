// Gravitational Potential Energy Studio — energy change check (+ΔPE_g, −ΔPE_g, or 0 J) and the Mastery Check.

(function () {
  const C = window.PEcore, QS = window.PEq;
  const { pick, shuffle, fmt, near, round, G, WORLDS } = C;

  // ---------- Energy change check: watch the motion, tap +ΔPE_g, 0 J, or −ΔPE_g on the meter, then Play ----------
  // Motion direction along vertical: 'up' -> +ΔPE_g, 'down' -> -ΔPE_g, 'flat' or 'none' -> 0 J.
  const WORD = { up: 'upward (gaining height)', down: 'downward (losing height)', flat: 'horizontally at the same height', none: 'nowhere: it stays still' };
  function categoryOf(motion) {
    if (motion === 'up') return 'pos';
    if (motion === 'down') return 'neg';
    return 'zero';
  }
  const CATS = [
    { id: 'pos', t: '+ΔPE_g', short: '+ΔPE_g (gains potential energy)' },
    { id: 'zero', t: '0 J', short: '0 J (no height change)' },
    { id: 'neg', t: '−ΔPE_g', short: '−ΔPE_g (loses potential energy)' }
  ];

  // m (kg), dh (m, signed), caption
  const sc = (title, obj, motion, m, dh, caption) => ({ title, obj, motion, m, dh, dPE: m * G * dh, caption });
  const SCENES = {
    lift_up: sc('Hoisting a crate to a shelf', 'crate', 'up', 5, 2, 'The worker hoists the 5 kg crate 2 m straight up onto a high shelf.'),
    carry_flat: sc('Carrying a box across the floor', 'box', 'flat', 4, 0, 'The worker carries the 4 kg box 4 m sideways across the room at the exact same height.'),
    lower_down: sc('Lowering a crate to the floor', 'crate', 'down', 6, -2, 'The hoist slowly lowers the 6 kg crate 2 m down toward the floor.'),
    stairs_up: sc('Carrying a pack up stairs', 'pack', 'up', 4, 3, 'A hiker carries a 4 kg backpack up a flight of stairs, climbing 3 m higher.'),
    shelf_rest: sc('Crate resting on a high shelf', 'crate', 'none', 8, 0, 'An 8 kg crate sits completely still on a shelf for 30 seconds.'),
    ramp_down: sc('Cart coasting down a ramp', 'cart', 'down', 5, -1.5, 'A 5 kg cart rolls down a ramp, dropping 1.5 m in elevation.'),
    // Mastery Check only
    ski_lift: sc('Ski chairlift climbing the slope', 'chairlift', 'up', 80, 3, 'A chairlift carries a skier up the mountain, gaining 3 m in height.'),
    parachutist: sc('Supply crate floating down', 'crate', 'down', 10, -4, 'A supply crate floats downward on a parachute, dropping 4 m closer to the ground.'),
    zip_flat: sc('Zipline trolley gliding level', 'trolley', 'flat', 6, 0, 'A 6 kg trolley glides sideways along a horizontal track with zero change in height.'),
    shelf_still: sc('Book resting high on a bookcase', 'book', 'none', 3, 0, 'A 3 kg physics book sits motionless on the top shelf for one minute.')
  };

  const MAIN_SCENES = ['lift_up', 'carry_flat', 'lower_down'];
  const EXTRA_SCENES = ['stairs_up', 'shelf_rest', 'ramp_down'];
  const QUIZ_SCENES = { sign: ['ski_lift', 'parachutist'], zero: ['zip_flat', 'shelf_still'] };

  function nextScene(seen = [], last) {
    const lastCat = last ? categoryOf(SCENES[last].motion) : null;
    const pool = EXTRA_SCENES.concat(MAIN_SCENES).filter(id => !seen.includes(id));
    const open = pool.filter(id => categoryOf(SCENES[id].motion) !== lastCat);
    return pick(open.length ? open : pool.length ? pool : EXTRA_SCENES.filter(id => id !== last));
  }

  const changeOf = s => s.dPE;
  const RULE = {
    pos: 'moves upward, so height increases and ΔPE_g is positive (+ΔPE_g).',
    neg: 'moves downward, so height decreases and ΔPE_g is negative (−ΔPE_g).',
    zero_flat: 'moves horizontally at the same height. Δh = 0 m, so ΔPE_g = 0 J.',
    zero_still: 'does not change height at all. Δh = 0 m, so ΔPE_g = 0 J.'
  };
  const ruleOf = s => {
    const c = categoryOf(s.motion);
    return `The ${s.obj} ${c === 'zero' ? (s.motion === 'none' ? RULE.zero_still : RULE.zero_flat) : RULE[c]}`;
  };
  const mistakeFor = s => {
    const c = categoryOf(s.motion);
    return c === 'zero' ? (s.motion === 'none' ? 'pe_still' : 'pe_flat') : c === 'neg' ? 'pe_neg' : 'pe_pos';
  };

  function checkPreds(id, preds) {
    const s = SCENES[id], want = categoryOf(s.motion), got = preds && preds[0];
    if (got === want) return { ok: true, results: [{ ok: true, dPE: s.dPE, msg: ruleOf(s) }], msg: ruleOf(s) };
    return {
      ok: false,
      results: [{ ok: false, dPE: s.dPE, msg: ruleOf(s) }],
      mistake: mistakeFor(s),
      msg: `The ${s.obj} moves ${WORD[s.motion]}. ${ruleOf(s)}`
    };
  }

  // ---------- Mastery Check: new situations. Plain JSON so it resumes with the same numbers. ----------
  const QUIZ_SKILLS = {
    sign: 'Sign of energy change (+ΔPE_g or −ΔPE_g)',
    zero: 'When ΔPE_g = 0 J',
    calc: 'Potential energy & reference heights',
    graph: 'Reading a PE_g against h graph',
    delta: 'Solving for ΔPE_g or height'
  };

  function buildQuiz(tier) {
    const items = [
      { type: 'dir', skill: 'sign', scene: pick(QUIZ_SCENES.sign) },
      { type: 'dir', skill: 'zero', scene: pick(QUIZ_SCENES.zero) }
    ];
    if (tier === 'honors') items.push({ type: 'calc', skill: 'calc', sc: pick([QS.negDatumProblem(), QS.planetPEProblem()]) });
    else items.push({ type: 'calc', skill: 'calc', sc: QS.refChoiceProblem() });

    if (tier === 'conceptual') {
      items.push({ type: 'graph', skill: 'graph', kind: 'read', m: pick([2, 3, 4, 5, 6]), g: G, x: pick([2.5, 3.5, 4.5]) });
    } else if (tier === 'cp') {
      items.push({ type: 'graph', skill: 'graph', kind: 'mass', m: pick([2.5, 3, 4, 4.5, 5, 6]), g: G });
    } else {
      const w = pick(WORLDS), m = pick(w.masses);
      items.push({ type: 'graph', skill: 'graph', kind: 'grav', m, g: w.g, world: w.name });
    }

    if (tier === 'conceptual') items.push({ type: 'calc', skill: 'delta', sc: QS.deltaUpProblem(false) });
    else if (tier === 'cp') items.push({ type: 'calc', skill: 'delta', sc: pick([QS.revHProblem(), QS.deltaDownProblem()]) });
    else items.push({ type: 'calc', skill: 'delta', sc: QS.deltaCrossProblem() });

    return shuffle(items.slice(0, 2)).concat(items.slice(2));
  }

  function quizGraph(item) {
    const slope = item.m * item.g;
    return { slope, points: [1, 2, 3, 4, 5, 6].map(x => ({ x, y: round(slope * x, 1) })) };
  }

  function quizQuestion(item) {
    if (item.type === 'calc') {
      const sc0 = item.sc;
      const key = sc0.kind === 'deltaUp' ? 'deltaUp' : sc0.kind === 'deltaDown' ? 'deltaDown' : sc0.kind;
      const q = QS.P[key](sc0);
      return Object.assign(q, { hints: [], skill: item.skill });
    }
    const g = quizGraph(item);
    if (item.kind === 'read') {
      const PE = g.slope * item.x;
      return {
        id: 'q_read', sym: 'PE_g', unit: 'J', target: PE, rel: 0, abs: Math.max(3, C.specFor(g.slope).y.max * 0.03), skill: 'graph',
        ask: `This graph is for a different lift. Use it: about how much PE_g does a ${fmt(item.x)} m height store?`, hints: [],
        mistake: v => (near(v, item.x, 0, 0.01) ? ['read_gave_h', 'That is the height. Go up from that height to the line, then across to PE_g.'] : null),
        right: `PE_g = about ${fmt(PE)} J`
      };
    }
    if (item.kind === 'mass') {
      return {
        id: 'q_mass', sym: 'mass', unit: 'kg', calc: true, target: item.m, rel: 0.04, abs: 0.2, skill: 'graph',
        ask: 'This graph is for a different crate lifted on Earth (g = 10 m/s²). Since slope equals weight (mass × g), use the slope to find the crate\'s mass.',
        formula: 'mass = slope ÷ g', hints: [], needs: {},
        mistake: v => (near(v, g.slope, 0.04) ? ['slope_kept', 'That is the slope (the weight in N). Divide by g = 10 m/s² to get kg.'] : near(v, 1 / g.slope, 0.08) ? ['slope_flip', 'Slope is rise ÷ run: PE_g on top, h on bottom.'] : null),
        right: `mass = slope ÷ g = ${fmt(g.slope)} J/m ÷ 10 m/s² = ${fmt(item.m)} kg`
      };
    }
    return {
      id: 'q_grav', sym: 'g', unit: 'm/s²', calc: true, target: item.g, rel: 0.04, abs: 0.2, skill: 'graph',
      ask: 'This graph is for a lander test on another world, using the crate mass shown on the graph. Divide the slope by the mass to find gravity g.',
      formula: 'g = slope ÷ mass', hints: [], needs: {},
      mistake: v => (near(v, g.slope, 0.04) ? ['grav_kept_slope', 'That is the slope (mass × g). Divide by the mass shown on the graph.'] : near(v, item.m / g.slope, 0.05) ? ['grav_flip', 'Slope is mass × g, so g = slope ÷ mass.'] : null),
      right: `g = slope ÷ mass = ${fmt(round(g.slope, 1))} J/m ÷ ${fmt(item.m)} kg = ${fmt(item.g)} m/s²`
    };
  }

  function gradeQuizItem(item, ans) {
    const a = ans || {};
    if (item.type === 'dir') {
      const s0 = SCENES[item.scene];
      if (!a.cat) return { ok: false, mistake: 'blank', msg: `No answer was given. ${ruleOf(s0)}` };
      const r = checkPreds(item.scene, [a.cat]);
      return r.ok ? r : { ok: false, mistake: r.mistake, msg: `${s0.title}: ${r.msg}` };
    }
    return C.grade(quizQuestion(item), a.value === undefined ? '' : a.value);
  }

  function gradeQuiz(items, answers) {
    const results = items.map((it, i) => Object.assign({ skill: it.skill }, gradeQuizItem(it, answers[i])));
    const score = results.filter(r => r.ok).length;
    const skills = {};
    results.forEach(r => { skills[r.skill] = r.ok ? 1 : 0; });
    return { results, score, total: items.length, percent: Math.round((score / items.length) * 100), skills, mistakes: results.filter(r => !r.ok && r.mistake).map(r => r.mistake) };
  }

  window.PE = Object.assign({}, C, QS, {
    WORD, categoryOf, CATS, SCENES, MAIN_SCENES, EXTRA_SCENES, QUIZ_SCENES, nextScene, changeOf, ruleOf, checkPreds,
    QUIZ_SKILLS, buildQuiz, quizGraph, quizQuestion, gradeQuizItem, gradeQuiz
  });
})();
