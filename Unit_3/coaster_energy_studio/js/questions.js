// Roller Coaster Energy Lab — 5 dynamic Mastery Check questions (g = 10 m/s²), differentiated by tier.
(function (root) {
  const CE = root.CE || (typeof require === 'function' ? require('./physics') : null);
  const { fmt, fmtInt, close, parseNum, pick } = CE;

  const QUIZ_SKILLS = {
    bar_sum:  'Reading & balancing total mechanical energy (E_total = PE_g + KE)',
    mid_hill: 'Calculating kinetic energy on a mid-height hill (KE = E_total − PE_g)',
    max_hill: 'Predicting maximum reachable hill height without friction',
    friction: 'Calculating thermal energy lost to track friction',
    mass_v:   'Distinguishing mass effects on energy vs. speed'
  };

  function buildQuiz(tier = 'cp') {
    const eTot1 = pick([80000, 100000, 120000, 150000]);
    const pe1 = pick([20000, 30000, 40000, 50000]);
    const ke1 = eTot1 - pe1;
    const q1 = {
      id: 'q_bar_sum', skill: 'bar_sum', type: 'calc',
      eTotal: eTot1, pe: pe1, ke: ke1,
      ask: `A frictionless roller coaster starts with E_total = ${fmtInt(eTot1)} J. Partway down the track, its gravitational potential energy is PE_g = ${fmtInt(pe1)} J. How much kinetic energy (KE) does it have right there?`,
      formula: 'KE = E_total − PE_g',
      sym: 'KE', unit: 'J', want: ke1, abs: 50, rel: 0.02, calc: true, needs: { op: true },
      explain: `With no friction, total energy stays constant: KE = ${fmtInt(eTot1)} J − ${fmtInt(pe1)} J = ${fmtInt(ke1)} J.`
    };

    const m2 = pick([500, 600, 800]);
    const hStart2 = pick([20, 25, 30]);
    const hMid2 = pick([8, 10, 12]);
    const eStart2 = m2 * 10 * hStart2;
    const peMid2 = m2 * 10 * hMid2;
    const keMid2 = eStart2 - peMid2;
    const q2 = tier === 'conceptual'
      ? {
        id: 'q_mid_hill', skill: 'mid_hill', type: 'calc',
        m: m2, hStart: hStart2, hMid: hMid2, eStart: eStart2, peMid: peMid2,
        ask: `A ${m2} kg frictionless coaster starts from rest at ${hStart2} m (E_total = ${fmtInt(eStart2)} J). At Hill C (${hMid2} m high), calculate its gravitational potential energy PE_g = m × 10 × h.`,
        formula: 'PE_g = m × 10 × h',
        sym: 'PE_g', unit: 'J', want: peMid2, abs: 50, rel: 0.02, calc: true, needs: { op: true },
        explain: `PE_g = ${m2} kg × 10 m/s² × ${hMid2} m = ${fmtInt(peMid2)} J (leaving ${fmtInt(keMid2)} J as KE).`
      }
      : {
        id: 'q_mid_hill', skill: 'mid_hill', type: 'calc',
        m: m2, hStart: hStart2, hMid: hMid2, eStart: eStart2, peMid: peMid2,
        ask: `A ${m2} kg frictionless coaster starts from rest at h_A = ${hStart2} m (g = 10 m/s²). Calculate its kinetic energy (KE) when it rolls over a second hill at h_C = ${hMid2} m.`,
        formula: 'KE = (m × 10 × h_A) − (m × 10 × h_C)',
        sym: 'KE', unit: 'J', want: keMid2, abs: 100, rel: 0.03, calc: true, needs: { op: true },
        explain: `E_total = ${m2} × 10 × ${hStart2} = ${fmtInt(eStart2)} J. At ${hMid2} m, PE_g = ${fmtInt(peMid2)} J, so KE = ${fmtInt(eStart2)} − ${fmtInt(peMid2)} = ${fmtInt(keMid2)} J.`
      };

    const hStart3 = pick([24, 28, 32, 35]);
    const hTall3 = hStart3 + pick([4, 6]);
    const q3 = {
      id: 'q_max_hill', skill: 'max_hill', type: 'choice',
      hStart: hStart3, hTall: hTall3,
      ask: `A coaster starts from rest at the top of a ${hStart3} m hill with no engine and zero friction. What happens when it approaches a ${hTall3} m hill ahead?`,
      options: [
        { id: 'over',  label: `It rolls over the ${hTall3} m hill because speed from the valley gives it extra energy.` },
        { id: 'stall', label: `It climbs only up to ${hStart3} m, stops momentarily, and rolls back down.` },
        { id: 'heavy', label: `It clears the ${hTall3} m hill only if we load heavier passengers into the car.` }
      ],
      wantChoice: 'stall',
      explain: `Without an engine, total mechanical energy cannot exceed PE_g at ${hStart3} m, so the coaster runs out of KE at ${hStart3} m and rolls backward.`
    };

    const eStart4 = pick([100000, 120000, 150000, 200000]);
    const peEnd4 = Math.round(eStart4 * pick([0.6, 0.7]));
    const keEnd4 = Math.round(eStart4 * 0.15);
    const eTherm4 = eStart4 - peEnd4 - keEnd4;
    const q4 = {
      id: 'q_friction', skill: 'friction', type: 'calc',
      eStart: eStart4, peEnd: peEnd4, keEnd: keEnd4,
      ask: `A coaster begins at Hill A with E_total = ${fmtInt(eStart4)} J. By Hill D, it has PE_g = ${fmtInt(peEnd4)} J and KE = ${fmtInt(keEnd4)} J. How much mechanical energy turned into thermal energy (E_thermal) from track friction?`,
      formula: 'E_thermal = E_total − (PE_g + KE)',
      sym: 'E_thermal', unit: 'J', want: eTherm4, abs: 50, rel: 0.02, calc: true, needs: { op: true },
      explain: `Remaining mechanical energy = ${fmtInt(peEnd4)} + ${fmtInt(keEnd4)} = ${fmtInt(peEnd4 + keEnd4)} J, so E_thermal = ${fmtInt(eStart4)} − ${fmtInt(peEnd4 + keEnd4)} = ${fmtInt(eTherm4)} J.`
    };

    const hDrop5 = pick([20, 45]);
    const v5 = Math.sqrt(2 * 10 * hDrop5);
    const rad = s => (typeof root.radHTML === 'function' ? root.radHTML(s) : `√(${s})`);
    const q5 = tier === 'honors'
      ? {
        id: 'q_mass_v', skill: 'mass_v', type: 'calc',
        hDrop: hDrop5,
        ask: `A frictionless coaster drops from rest at h = ${hDrop5} m down to the valley floor (h = 0 m, g = 10 m/s²). Because mass cancels in m·g·h = ½·m·v², calculate its speed at the bottom.`,
        formula: `v = ${rad('2 × 10 × h')}`,
        sym: 'v', unit: 'm/s', want: v5, abs: 0.3, rel: 0.03, calc: true, needs: { op: true, sqrt: true },
        explain: `v = √(2 × 10 × ${hDrop5}) = √${20 * hDrop5} = ${fmt(v5, 1)} m/s — completely independent of the coaster's mass!`
      }
      : {
        id: 'q_mass_v', skill: 'mass_v', type: 'choice',
        ask: `An empty 500 kg coaster and a loaded 1,000 kg coaster (2× the mass) are both released from rest at the top of the same frictionless 20 m hill. At the bottom valley, how do they compare?`,
        options: [
          { id: 'both2x',  label: 'The 1,000 kg coaster has 2× the kinetic energy AND goes 2× faster.' },
          { id: 'ke2x_vs', label: 'The 1,000 kg coaster has 2× the kinetic energy, but BOTH reach the exact same speed.' },
          { id: 'same',    label: 'Both have the same kinetic energy and the same speed.' }
        ],
        wantChoice: 'ke2x_vs',
        explain: `Doubling mass doubles PE_g and KE, but because mass appears on both sides of m·g·h = ½·m·v², it cancels out — both reach the exact same bottom speed!`
      };

    return [q1, q2, q3, q4, q5];
  }

  function quizQuestion(it) {
    return {
      ask: it.ask,
      formula: it.formula || '',
      note: it.note || '',
      sym: it.sym || '',
      unit: it.unit || '',
      calc: !!it.calc,
      needs: it.needs || {},
      options: it.options || []
    };
  }

  function gradeQuiz(items, answers) {
    const results = [], mistakes = [], skills = {};
    let score = 0;
    items.forEach((it, i) => {
      const a = answers[i] || {};
      let ok = false;
      if (it.type === 'choice') ok = a.choice === it.wantChoice;
      else {
        const v = parseNum(a.value);
        ok = v !== null && close(v, it.want, it.rel || 0.03, it.abs || 1);
      }
      if (ok) score++;
      else mistakes.push(`quiz_${it.skill}`);
      skills[it.skill] = ok;
      results.push({ ok, skill: it.skill, msg: it.explain });
    });
    const total = items.length;
    const percent = Math.round((score / total) * 100);
    return { score, total, percent, results, mistakes, skills };
  }

  const Q = { QUIZ_SKILLS, buildQuiz, quizQuestion, gradeQuiz };
  Object.assign(CE, Q);
  if (typeof module !== 'undefined' && module.exports) module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);
