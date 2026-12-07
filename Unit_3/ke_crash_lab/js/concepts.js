// Kinetic Energy Crash Lab — the Mastery Check: five new situations, graded only at the end.
// It mixes the two patterns (mass and speed), the formula on objects that are not vehicles, a two-vehicle comparison,
// and one idea from an earlier day (Day 6: PE_g = m × g × h).

(function () {
  const C = window.FLcore, QS = window.FLq;
  const { pick, fmt, near, ke, G, VEH, massOf } = C;
  const word = C.word;

  const QUIZ_SKILLS = { pattern: 'Mass and speed patterns', calc: 'Using KE = ½ × m × v²', compare: 'Comparing two vehicles', recall: 'PE_g = m × g × h (Day 6)' };
  const OBJECTS = [
    { name: 'bowling ball', icon: '🎳', m: 6, vs: [4, 5, 6, 8] },
    { name: 'cyclist and bike', icon: '🚴', m: 80, vs: [5, 6, 8, 10] },
    { name: 'galloping horse', icon: '🐎', m: 500, vs: [8, 10, 12, 14] },
    { name: 'shopping cart', icon: '🛒', m: 40, vs: [2, 3, 4, 5] },
    { name: 'city bus', icon: '🚌', m: 12000, vs: [5, 8, 10, 12] }
  ];

  // Plain JSON items, so a reload brings back the same quiz
  function buildQuiz(tier) {
    const veh = pick(['car', 'van', 'truck']), crates = pick([0, 1]), m = massOf(veh, crates);
    const v1 = pick([5, 6, 8, 10]), v2 = pick([4, 5, 6]);
    const obj = pick(OBJECTS), ov = pick(obj.vs);
    const pair = pick([{ heavy: 2, fast: 2 }, { heavy: 3, fast: 3 }, { heavy: 2, fast: 3 }, { heavy: 4, fast: 2 }]);
    const items = [
      { skill: 'pattern', kind: 'massMult', veh, crates, m, v: v1, mult: pick([2, 3]) },
      { skill: 'pattern', kind: 'speedMult', veh, crates, m, v: v2, mult: pick([2, 3]) },
      tier === 'honors'
        ? { skill: 'calc', kind: 'revV', name: obj.name, icon: obj.icon, m: obj.m, v: ov }
        : Object.assign({ skill: 'calc', kind: 'ke', name: obj.name, icon: obj.icon, m: obj.m, v: ov }, tier === 'conceptual' ? { v2: true } : {}),
      tier === 'conceptual'
        ? { skill: 'compare', kind: 'compare', m: pick([1000, 1500]), v: pick([5, 6, 8]), heavy: 1, fast: pick([2, 3]) }
        : { skill: 'compare', kind: 'compare', m: pick([1000, 1500]), v: pick([5, 6, 8]), heavy: pair.heavy, fast: pair.fast },
      { skill: 'recall', kind: 'recall', m: pick([800, 1000, 1200, 1500]), h: pick([5, 8, 12, 15, 20]) }
    ];
    return items;
  }

  function quizQuestion(it) {
    if (it.kind === 'massMult') {
      const K1 = ke(it.m, it.v), K2 = K1 * it.mult;
      return { sym: 'KE', unit: 'J', calc: true, target: K2, rel: 0.005, skill: it.skill,
        ask: 'Same speed, more crates. Find the missing kinetic energy in the table.',
        needs: { routes: [[K1, it.mult], [it.m * it.mult, it.v]], from: 'the table' },
        mistake: v => (near(v, K1 * it.mult * it.mult, 0.005) ? ['mass_squared', `Mass is not squared. ${C.cap(word(it.mult))} the mass gives ${word(it.mult)} the energy: ${fmt(K2)} J.`]
          : near(v, K1, 0.005) ? ['mass_same', `More mass at the same speed carries more energy. ${C.cap(word(it.mult))} the mass gives ${fmt(K2)} J.`]
          : ['mass_other', `${C.cap(word(it.mult))} the mass at the same speed gives ${word(it.mult)} the energy: ${fmt(K1)} J × ${it.mult} = ${fmt(K2)} J.`]) };
    }
    if (it.kind === 'speedMult') {
      const K1 = ke(it.m, it.v), f = it.mult * it.mult, K2 = K1 * f;
      return { sym: 'KE', unit: 'J', calc: true, target: K2, rel: 0.005, skill: it.skill,
        ask: 'Same vehicle, faster. Find the missing kinetic energy in the table.',
        needs: { routes: [[K1, f], [K1, it.mult], [it.m, it.v * it.mult]], from: 'the table' },
        mistake: v => (near(v, K1 * it.mult, 0.005) ? ['no_square', `Speed counts twice. ${C.cap(word(it.mult))} as fast gives ${it.mult} × ${it.mult} = ${f} times the energy: ${fmt(K2)} J.`]
          : ['speed_other', `${C.cap(word(it.mult))} as fast gives ${f} times the energy: ${fmt(K1)} J × ${f} = ${fmt(K2)} J.`]) };
    }
    if (it.kind === 'ke') {
      const K = ke(it.m, it.v);
      return { sym: 'KE', unit: 'J', calc: true, target: K, rel: 0.005, skill: it.skill,
        ask: it.v2 ? `How much kinetic energy does the ${it.name} carry? v² is worked out for you in the table.` : `How much kinetic energy does the ${it.name} carry?`, formula: 'KE = ½ × m × v²',
        needs: { routes: [[0.5, it.m, it.v], [it.m, it.v, 2], [0.5, it.m, it.v * it.v], [it.m, it.v * it.v, 2]], from: 'the mass and the speed' },
        mistake: v => { const k = QS.kinetic(it.m, it.v)(v); return [k[0], `${k[1]} KE = 0.5 × ${fmt(it.m)} kg × (${fmt(it.v)} m/s)² = ${fmt(K)} J.`]; } };
    }
    if (it.kind === 'revV') {
      const K = ke(it.m, it.v);
      return { sym: 'v', unit: 'm/s', calc: true, target: it.v, rel: 0.01, skill: it.skill,
        ask: `How fast is the ${it.name} moving?`, formula: 'v = √(2 × KE ÷ m)',
        needs: { fn: 'sqrt', label: 'square root (√)', routes: [[2, K, it.m]], from: 'the KE and the mass' },
        mistake: v => (near(v, it.v * it.v, 0.01) ? ['revv_no_root', `That is v². Take the square root: v = ${fmt(it.v)} m/s.`] : ['revv_other', `v = √(2 × ${fmt(K)} J ÷ ${fmt(it.m)} kg) = ${fmt(it.v)} m/s.`]) };
    }
    if (it.kind === 'compare') {
      const want = (it.fast * it.fast) / it.heavy;
      return { sym: 'the fast car has', noEq: true, unit: it.heavy === 1 ? 'times the KE of the slow car' : 'times the KE of the truck', calc: true, target: want, rel: 0.01, abs: 0.02, skill: it.skill,
        ask: it.heavy === 1 ? 'Same mass, different speeds. How many times as much kinetic energy does the fast car carry as the slow car?' : 'How many times as much kinetic energy does the fast car carry as the slow truck?',
        needs: {},
        mistake: it.heavy === 1
          ? v => (near(v, it.fast, 0.01) ? ['compare_linear', `Speed is squared. ${C.cap(word(it.fast))} as fast gives ${it.fast} × ${it.fast} = ${want} times the energy.`]
            : near(v, 1 / want, 0.01) ? ['compare_flip', `That compares the slow car to the fast one. The fast car carries ${fmt(want)} times as much.`]
            : ['compare_other', `Same mass, so only the speed matters: ${it.fast} × ${it.fast} = ${want} times the energy.`])
          : v => (near(v, it.fast / it.heavy, 0.01) || near(v, it.heavy / it.fast, 0.01) ? ['compare_linear', `Speed is squared. The car's speed counts ${it.fast} × ${it.fast} = ${it.fast * it.fast}, the truck's mass counts ${it.heavy}: ${fmt(it.fast * it.fast)} ÷ ${it.heavy} = ${fmt(want)} times.`]
          : near(v, 1 / want, 0.01) ? ['compare_flip', `That compares the truck to the car. The car carries ${fmt(want)} times as much.`]
          : ['compare_other', `Work out both: KE = ½ × m × v² for each, then see how many times the car's fits. The answer is ${fmt(want)} times.`]) };
    }
    // recall: Day 6
    const PE = it.m * G * it.h;
    return { sym: 'PE_g', unit: 'J', calc: true, target: PE, rel: 0.005, skill: it.skill,
      ask: 'Before the crash test, the car is parked on top of a hill. How much gravitational potential energy does it have?', formula: 'PE_g = m × g × h',
      needs: { routes: [[it.m, 10, it.h]], from: 'the mass, g and the height' },
      mistake: v => (near(v, it.m * it.h, 0.005) ? ['pe_no_g', `Multiply by g = 10 m/s² too: PE_g = ${fmt(PE)} J.`] : near(v, 0.5 * it.m * it.h * it.h, 0.005) ? ['pe_like_ke', `PE_g has no ½ and nothing squared: m × g × h = ${fmt(PE)} J.`] : ['pe_other', `PE_g = ${fmt(it.m)} kg × 10 m/s² × ${fmt(it.h)} m = ${fmt(PE)} J.`]) };
  }

  // The table shown as the picture for each item. Numbers live here, not in the question words.
  function quizTable(it) {
    const v = n => `${n} m/s`, kg = n => `${fmt(n)} kg`;
    const name = `${VEH[it.veh] ? VEH[it.veh].icon : ''} ${VEH[it.veh] ? VEH[it.veh].name : ''}`;
    if (it.kind === 'massMult') return { title: `${name}: same speed, more crates`, head: ['mass, m', 'speed, v', 'kinetic energy, KE'], rows: [[kg(it.m), v(it.v), `${fmt(ke(it.m, it.v))} J`], [kg(it.m * it.mult), v(it.v), '?']] };
    if (it.kind === 'speedMult') return { title: `${name}: same load, faster`, head: ['mass, m', 'speed, v', 'kinetic energy, KE'], rows: [[kg(it.m), v(it.v), `${fmt(ke(it.m, it.v))} J`], [kg(it.m), v(it.v * it.mult), '?']] };
    if (it.kind === 'ke') return { title: `${it.icon} A ${it.name}`, head: ['what', 'value'], rows: [['mass, m', kg(it.m)], ['speed, v', v(it.v)]].concat(it.v2 ? [['v² = v × v', `${it.v} × ${it.v} = ${it.v * it.v} m²/s²`]] : [], [['KE', '?']]) };
    if (it.kind === 'revV') return { title: `${it.icon} A ${it.name}`, head: ['what', 'value'], rows: [['mass, m', kg(it.m)], ['kinetic energy, KE', `${fmt(ke(it.m, it.v))} J`], ['speed, v', '?']] };
    if (it.kind === 'compare' && it.heavy === 1) return { title: 'Two cars head for the barrier', head: ['vehicle', 'mass, m', 'speed, v'], rows: [['🚗 slow car', kg(it.m), v(it.v)], ['🚗 fast car', kg(it.m), v(it.v * it.fast)]] };
    if (it.kind === 'compare') return { title: 'Two vehicles head for the barrier', head: ['vehicle', 'mass, m', 'speed, v'], rows: [['🛻 slow truck', kg(it.m * it.heavy), v(it.v)], ['🚗 fast car', kg(it.m), v(it.v * it.fast)]] };
    return { title: '⛰️ The car parked on a hill', head: ['what', 'value'], rows: [['mass, m', kg(it.m)], ['height, h', `${it.h} m`], ['g', '10 m/s²']] };
  }

  function gradeQuizItem(item, a) {
    a = a || {};
    return C.grade(quizQuestion(item), a.value === undefined ? '' : a.value);
  }
  function gradeQuiz(items, answers) {
    const results = items.map((it, i) => Object.assign({ skill: it.skill }, gradeQuizItem(it, answers[i])));
    const score = results.filter(r => r.ok).length;
    const skills = {};
    // { skill: { right, total } }, the shape the teacher monitor adds up
    results.forEach(r => { const k = skills[r.skill] || (skills[r.skill] = { right: 0, total: 0 }); k.total++; if (r.ok) k.right++; });
    return { results, score, total: items.length, percent: Math.round((score / items.length) * 100), skills, mistakes: results.filter(r => !r.ok && r.mistake).map(r => r.mistake) };
  }

  window.FL = Object.assign({}, C, QS, { QUIZ_SKILLS, OBJECTS, buildQuiz, quizQuestion, quizTable, gradeQuizItem, gradeQuiz });
})();
