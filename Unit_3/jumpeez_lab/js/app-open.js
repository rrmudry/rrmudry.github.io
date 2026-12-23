// Jumpeez Pop-Up Energy Lab — the open lab (public site only): three springs, how far down to press, and 0 to 6 washers.
// Each pop goes into the table and onto a graph. Solid dots share the spring and press of the last pop.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene, Site = window.Site, { $ } = A;
  const KEEP = 8, BASE = 10, WASHER = 5, MAX_W = 6;
  const SPRINGS = { soft: { name: 'Soft', E: 0.08 }, medium: { name: 'Medium', E: 0.12 }, stiff: { name: 'Stiff', E: 0.18 } };
  const PRESS = { full: { name: 'All the way', short: 'all', part: 1 }, most: { name: 'Three fourths', short: '3/4', part: 0.75 }, half: { name: 'Halfway', short: 'half', part: 0.5 } };
  const O = () => A.state.open || (A.state.open = { spring: 'medium', press: 'full', w: 0, rows: [], n: 0, shown: null, idea: 0, math: false, fit: false });
  const last = () => O().rows[O().rows.length - 1];
  // Pressing half as far stores one fourth of the energy, because PE_s = ½ k x²
  const energy = o => SPRINGS[o.spring].E * PRESS[o.press].part ** 2;
  const pop = o => { const g = BASE + o.w * WASHER; return { spring: o.spring, press: o.press, w: o.w, g, cm: Math.round(A.toy.heightCm(energy(o), g)) }; };
  const same = (a, b) => a.spring === b.spring && a.press === b.press;

  function graphHTML() {
    const o = O(), now = last(), fit = o.fit && !!now;
    const trials = o.rows.map(r => ({ m_g: r.g, h_m: r.cm / 100, faint: !same(r, now), color: r === now ? '#b45309' : '#0f766e' }));
    const graph = Scene.heightMassGraph({ trials, plotted: trials.length, title: 'Jump Height vs. Total Mass', showCurve: fit, eAvg: now ? energy(now) : 0 });
    return `<div class="open-graph" id="openGraph">${graph}</div>
      <div class="open-seg"><button type="button" class="btn-test ${o.fit ? 'on' : ''}" id="btnFit" aria-pressed="${o.fit}" ${now ? '' : 'disabled'}>Trendline</button><span class="task-count">${now ? `Solid dots: ${SPRINGS[now.spring].name.toLowerCase()} spring, pressed ${PRESS[now.press].name.toLowerCase()}.` : 'Your pops will show up here.'}</span></div>`;
  }
  const mathHTML = r => JL.stack([
    `m = ${r.g} g ÷ 1,000 = ${JL.fmt(r.g / 1000)} kg`,
    `h = ${r.cm} cm ÷ 100 = ${JL.fmt(r.cm / 100)} m`,
    `PE_g = m × g × h = ${JL.fmt(r.g / 1000)} × 10 × ${JL.fmt(r.cm / 100)} = ${JL.fmt(r.g * r.cm / 10000)} J`
  ]);

  A.modes.open = {
    enter() { O().shown = null; },
    scene() {
      const o = O();
      return Scene.popBench({
        title: `${SPRINGS[o.spring].name} spring, ${o.w} washer${o.w === 1 ? '' : 's'}`, washers: o.w, cm: o.shown,
        note: o.shown === null ? `Total mass: ${BASE + o.w * WASHER} g` : `Total mass: ${BASE + o.w * WASHER} g. Frozen at the top of the jump: ${o.shown} cm.`
      }).replace('Press a Pop button', 'Press Pop');
    },
    ctl() {
      const o = O(), pick = (key, name, list) => `<label class="open-hill"><span>${name}</span><select data-set="${key}">${Object.keys(list).map(id => `<option value="${id}" ${o[key] === id ? 'selected' : ''}>${list[id].name}</option>`).join('')}</select></label>`;
      return `<div class="open-rig">${pick('spring', 'Spring', SPRINGS)}${pick('press', 'Press down', PRESS)}</div>
        <div class="open-rig"><strong>Washers: ${o.w}</strong><button type="button" class="btn-test" data-w="-1" aria-label="Take off a washer" ${o.w ? '' : 'disabled'}>−</button><button type="button" class="btn-test" data-w="1" aria-label="Add a washer" ${o.w < MAX_W ? '' : 'disabled'}>+</button></div>
        <button type="button" class="btn-primary" id="btnPop">Pop!</button>`;
    },
    bindStage() {
      const o = O(), change = fn => { fn(); o.shown = null; A.save(); A.renderStage(); };
      document.querySelectorAll('#stageCtl [data-set]').forEach(el => el.addEventListener('change', () => change(() => { o[el.dataset.set] = el.value; })));
      document.querySelectorAll('#stageCtl [data-w]').forEach(b => b.addEventListener('click', () => change(() => { o.w += Number(b.dataset.w); })));
      A.on('btnPop', () => {
        const r = pop(o);
        o.rows.push(Object.assign({ n: ++o.n }, r));
        if (o.rows.length > KEEP) o.rows.shift();
        o.shown = r.cm;
        A.save(); A.render();
        if (!A.fast) Scene.playPop($('stage').querySelector('svg'), r.cm);
      });
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th scope="row" class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table open-table" aria-label="Your pops"><thead><tr><th scope="col">Pop</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr></thead><tbody>`
        + line('spring', '', r => SPRINGS[r.spring].name) + line('pressed', '', r => PRESS[r.press].short)
        + line('mass, m (g)', 'hl-x-text', r => r.g) + line('height, h (cm)', 'hl-F-text', r => r.cm) + '</tbody></table>';
    },
    task() {
      const o = O(), r = last();
      return A.top('Open lab')
        + `<div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>`
        + (r && o.math ? `<div class="formula-box" id="openMath">${mathHTML(r)}</div>` : '') + graphHTML()
        + `<div class="task-actions">${r ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-secondary" id="btnClear">Clear my pops</button>` : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnFit', set(() => { o.fit = !o.fit; }));
      A.on('btnClear', () => { o.rows = []; o.n = 0; o.shown = null; A.save(); A.render(); });
      if (Scene.bindGraphHover) Scene.bindGraphHover($('openGraph').querySelector('svg'));
    },
    pop, SPRINGS, PRESS
  };
})();
