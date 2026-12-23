// Staircase Power Lab — the public site's own screens: the open lab, the virtual climber to measure, and a stopwatch for
// visitors with their own stairs. The guided boxes and checks below them are the same as in class.
(function () {
  const App = window.StairLabApp, Audit = window.StairAudit, Stairs = window.Stairs, Site = window.Site;
  const $ = id => document.getElementById(id), { fmt } = Audit;
  const KEEP = 8, RISER = 0.2, NAMES = ['Slow', 'Normal', 'Fast'];
  // The climbers visitors measure. Table 1 only accepts times that match these.
  const CLIMBS = {
    virtual: { m: 70, hStep: 0.17, N: 20, times: [14, 7, 4] },
    speed: { m: 65, hStep: 0.16, N: 25, times: [13, 8, 5] }
  };
  let state = null, cloud = null;
  const save = () => cloud.queueSave();

  // ---------- Guided: a virtual climber ----------
  function virtualCard(c) {
    const view = { m: c.m, N: c.N, riser: c.hStep, measure: true };
    $('benchCard').innerHTML = `<div class="card-head"><h2>Measure the climber</h2><span class="card-tag">Read, count, and time</span></div>
      <div class="card-body"><div class="stair-measure">${Stairs.ruler(c.hStep * 100)}<div id="stairHost">${Stairs.draw(Object.assign({ up: 0, clock: 0, note: 'Every 5th step is numbered.' }, view))}</div></div>
      <div class="stair-ctl">${NAMES.map((n, i) => `<button type="button" class="btn-test" data-climb="${i}">▶ ${n} climb</button>`).join('')}<span class="field-hint">Write each stopwatch time in Table 1.</span></div></div>`;
    document.querySelectorAll('[data-climb]').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('[data-climb]').forEach(x => x.classList.toggle('on', x === b));
      Stairs.play($('stairHost'), view, c.times[Number(b.dataset.climb)]);
    }));
  }

  // ---------- Guided: your own stairs ----------
  function homeCard() {
    $('benchCard').innerHTML = `<div class="card-head"><h2>Measure your own stairs</h2><span class="card-tag">You need a ruler</span></div>
      <div class="card-body home-grid"><ol class="home-steps">
        <li><strong>Mass.</strong> Divide pounds by 2.2 to get kg. You can use 60 kg if you like. It stays in this browser.</li>
        <li><strong>One step.</strong> Measure how tall one step is, in cm. Divide by 100 to get meters.</li>
        <li><strong>Steps.</strong> Count the steps from bottom to top.</li>
        <li><strong>Three climbs.</strong> Time a slow, a normal, and a fast walk up. Rest between climbs.</li></ol>
      <div class="home-watch"><div class="home-time" id="watchTime" role="timer">0.0 s</div>
        <button type="button" class="btn-primary" id="btnWatch">Start</button>
        <div class="stair-ctl" id="watchUse" hidden><span class="field-hint">Use this time for:</span>${NAMES.map((n, i) => `<button type="button" class="btn-test" data-use="${i}">${n}</button>`).join('')}</div></div>
      <p class="home-safe"><strong>Stay safe:</strong> hold the handrail, step on every stair, and walk. Do not run. Keep the stairs clear and dry, and let a helper hold the stopwatch. Stop if you feel dizzy, short of breath, or sore. If climbing stairs is not safe for you, choose Virtual stairs from the menu.</p></div>`;
    let t0 = 0, tick = 0, secs = 0;
    $('btnWatch').addEventListener('click', () => {
      if (tick) {
        clearInterval(tick); tick = 0;
        secs = (performance.now() - t0) / 1000;
        $('btnWatch').textContent = 'Start again';
        $('watchUse').hidden = false;
      } else {
        t0 = performance.now(); secs = 0;
        $('btnWatch').textContent = 'Stop';
        $('watchUse').hidden = true;
        tick = setInterval(() => { $('watchTime').textContent = `${((performance.now() - t0) / 1000).toFixed(1)} s`; }, 100);
      }
      $('watchTime').textContent = `${secs.toFixed(1)} s`;
    });
    document.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => {
      App.setTime(Number(b.dataset.use), secs);
      document.querySelectorAll('[data-use]').forEach(x => { if (x === b) x.textContent = `✓ ${NAMES[Number(x.dataset.use)]}`; });
    }));
  }

  // ---------- Open lab ----------
  const O = () => state.open || (state.open = { m: 60, N: 20, t: 10, rows: [], n: 0, idea: 0, math: false });
  const climb = o => { const h = Audit.round(o.N * RISER, 1), W = o.m * Audit.G * h; return { m: o.m, h, t: o.t, W, P: W / o.t }; };
  const view = o => ({ m: o.m, N: o.N, riser: RISER });
  const rest = () => { Stairs.stop(); $('stairHost').innerHTML = Stairs.draw(Object.assign({ up: 0, clock: 0, note: 'Each step is 0.2 m tall.' }, view(O()))); };

  function chart(rows) {
    const w = 440, h = 248, x0 = 50, x1 = 430, y0 = 206, y1 = 16, max = Math.max(900, ...rows.map(r => r.P * 1.12)), step = [200, 500, 1000, 2000, 5000].find(s => max / s <= 6) || 10000;
    const y = p => y0 - (p / max) * (y0 - y1), text = (x, yy, t, cls, a = 'middle') => `<text x="${x}" y="${yy}" font-size="12" text-anchor="${a}" class="${cls}">${t}</text>`;
    let s = `<rect width="${w}" height="${h}" rx="8" class="viz-bg"/>`;
    for (let v = 0; v <= max; v += step) s += `<line x1="${x0}" y1="${y(v)}" x2="${x1}" y2="${y(v)}" class="viz-grid"/>` + text(x0 - 6, y(v) + 4, v, 'viz-dim', 'end');
    rows.forEach((r, i) => {
      const x = x0 + 14 + i * 46;
      s += `<rect x="${x}" y="${y(r.P)}" width="34" height="${y0 - y(r.P)}" rx="4" class="${i === rows.length - 1 ? 'viz-bar3' : 'viz-bar1'}"/>` + text(x + 17, y(r.P) - 5, fmt(r.P, 0), 'viz-text') + text(x + 17, y0 + 16, r.n, 'viz-text');
    });
    [[300, 'blender'], [Audit.HP_WATTS, '1 hp']].forEach(([p, name]) => { s += `<line x1="${x0}" y1="${y(p)}" x2="${x1}" y2="${y(p)}" class="viz-ref"/>` + (rows.length > 6 ? '' : text(x1, y(p) - 4, name, 'viz-dim', 'end')); });
    return `<svg viewBox="0 0 ${w} ${h}" class="viz-svg" role="img" aria-label="Power of each climb in watts">${s}<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" class="viz-axis"/>${text(14, 112, 'Power (W)', 'viz-dim').replace('<text', '<text transform="rotate(-90 14 112)"')}${text(240, h - 6, 'Climb', 'viz-dim')}</svg>`;
  }
  const mathHTML = r => [
    `<em>F</em><sub>g</sub> = <em>m</em> × <em>g</em> = ${r.m} kg × 10 m/s² = ${fmt(r.m * 10)} N`,
    `<em>W</em> = <em>F</em><sub>g</sub> × <em>h</em> = ${fmt(r.m * 10)} N × ${fmt(r.h)} m = ${fmt(r.W)} J`,
    `<em>P</em> = <em>W</em> ÷ <em>t</em> = ${fmt(r.W)} J ÷ ${fmt(r.t)} s = ${fmt(r.P)} W`,
    `${fmt(r.P)} W ÷ 746 = ${fmt(r.P / Audit.HP_WATTS, 2)} hp`
  ].map(l => `<div>${l}</div>`).join('');

  function side() {
    const o = O(), r = o.rows[o.rows.length - 1];
    $('openSide').innerHTML = `<div class="idea"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length].replace(/(\d) (?=(?:kg|s|W)\b)/g, '$1\u00a0')}</p><button type="button" class="btn-test" id="btnIdea">Another idea</button></div>
      ${chart(o.rows)}
      ${r && r.h / r.t > 2 ? '<p class="pace-banner">This climb is too fast for a real person, but the math still works.</p>' : ''}
      ${r && o.math ? `<div class="open-math">${mathHTML(r)}</div>` : ''}
      ${r ? `<div class="stair-ctl"><button type="button" class="btn-test" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-test" id="btnClear">Clear my climbs</button></div>` : ''}`;
    const cols = Array.from({ length: KEEP }, (_, i) => o.rows[i]);
    const line = (label, get) => `<tr><th scope="row">${label}</th>${cols.map(c => `<td>${c ? get(c) : ''}</td>`).join('')}</tr>`;
    $('openTable').innerHTML = `<table class="audit-table open-climbs" aria-label="Your climbs"><thead><tr><th scope="col">Climb</th>${cols.map(c => `<th scope="col">${c ? c.n : ''}</th>`).join('')}</tr></thead><tbody>`
      + line('mass (kg)', c => c.m) + line('height (m)', c => fmt(c.h)) + line('time (s)', c => fmt(c.t)) + line('work (J)', c => fmt(c.W)) + line('power (W)', c => `<strong>${fmt(c.P)}</strong>`) + '</tbody></table>';
    const on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', () => { fn(); save(); side(); }); };
    on('btnIdea', () => { o.idea = (o.idea + 1) % Site.ideas.length; });
    on('btnMath', () => { o.math = !o.math; });
    on('btnClear', () => { o.rows = []; o.n = 0; });
  }

  function openLab() {
    const o = O(), slider = (key, name, unit, min, max, step) => `<label class="open-hill"><span>${name}: <strong id="v-${key}">${o[key]}</strong> ${unit}</span><input type="range" data-set="${key}" min="${min}" max="${max}" step="${step}" value="${o[key]}" aria-label="${name}"></label>`;
    $('openLab').hidden = false;
    $('openLab').innerHTML = `<div class="top-grid"><section class="card"><div class="card-body"><div id="stairHost"></div>
        <div class="stair-sliders">${slider('m', 'Mass', 'kg', 30, 120, 10)}${slider('N', 'Steps', '', 5, 40, 5)}${slider('t', 'Time', 's', 2, 30, 0.5)}<button type="button" class="btn-primary" id="btnClimb">▶ Climb</button></div>
        <div class="table-wrap" id="openTable" tabindex="0" role="region" aria-label="Your climbs"></div></div></section>
      <section class="card"><div class="card-body" id="openSide"></div></section></div>`;
    document.querySelectorAll('[data-set]').forEach(el => el.addEventListener('input', () => {
      o[el.dataset.set] = Number(el.value);
      $(`v-${el.dataset.set}`).textContent = el.value;
      rest(); save();
    }));
    $('btnClimb').addEventListener('click', () => {
      o.rows.push(Object.assign({ n: ++o.n }, climb(o)));
      if (o.rows.length > KEEP) o.rows.shift();
      Stairs.play($('stairHost'), view(o), o.t);
      save(); side();
    });
    rest(); side();
  }

  function start(s, c, prof) {
    state = s; cloud = c;
    if (prof.open) {
      $('guidedLab').hidden = true;
      document.querySelector('.step-strip').hidden = true;
      App.bindTools();
      return openLab();
    }
    const climber = CLIMBS[prof.path];
    if (climber) virtualCard(climber); else homeCard();
    App.start(s, { save: () => c.queueSave() }, Object.assign({}, prof, { truth: climber || null }));
  }

  window.StairPublic = {
    newState: App.newState, validState: App.validState, start, CLIMBS, climb,
    scoreState: (s, tier) => ({ progress: { all: Audit.auditAll(s, tier).points * 10 } })
  };
})();
