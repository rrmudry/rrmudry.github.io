// Cars & Horsepower — the open lab (public site only): any mass, any hill, any climb time. Each climb goes into the table
// and onto a graph. Solid dots share the settings that were held still in the last climb, so a fair test stands out.
window.OpenLab = function (lab) {
  const { B, $, state, saveState, drawScene, animateClimb, speak } = lab, Site = window.Site;
  const KEEP = 8;
  const O = state.open || (state.open = { set: { m: 750, h: 10, t: 10 }, rows: [], n: 0, axis: 't', idea: 0, math: false, fit: false });
  let running = null;   // the settings of the climb on screen, while it runs
  const CTL = {
    m: { name: 'Mass', unit: 'kg', min: 500, max: 3000, step: 250 },
    h: { name: 'Hill height', unit: 'm', min: 5, max: 20, step: 5 },
    t: { name: 'Climb time', unit: 's', min: 2, max: 20, step: 1 }
  };
  const AXES = {
    t: { btn: 'time', label: 'climb time, t (s)', max: 20, step: 2 },
    m: { btn: 'mass', label: 'mass, m (kg)', max: 3000, step: 500 },
    h: { btn: 'height', label: 'hill height, h (m)', max: 20, step: 5 }
  };
  const num = v => (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 1 }));
  const say = (k, r) => `${num(r[k])} ${CTL[k].unit}`;
  const powerOf = r => { const c = B.calcHorsepower(r.m, r.h, r.t); return { W: c.workJ, P: c.watts, hp: c.watts / B.WATTS_PER_HP }; };
  const last = () => O.rows[O.rows.length - 1];
  const isLast = () => last() && ['m', 'h', 't'].every(k => last()[k] === O.set[k]);

  // ---------- Graph: power in horsepower, so it matches the benchmarks in the guided lab ----------
  const G = { w: 560, h: 330, x0: 66, x1: 540, y0: 272, y1: 22 };
  function graphSVG() {
    const ax = AXES[O.axis], now = last(), others = ['m', 'h', 't'].filter(k => k !== O.axis);
    const top = Math.max(20, ...O.rows.map(r => powerOf(r).hp));
    const step = [5, 10, 20, 25, 50, 100].find(s => top / s <= 6) || 100, max = Math.ceil(top / step) * step;
    const X = v => G.x0 + (v / ax.max) * (G.x1 - G.x0), Y = v => G.y0 - (v / max) * (G.y0 - G.y1);
    const same = r => now && others.every(k => r[k] === now[k]);
    let s = '';
    for (let v = 0; v <= max; v += step) s += `<line x1="${G.x0}" x2="${G.x1}" y1="${Y(v)}" y2="${Y(v)}" class="og-grid"/><text x="${G.x0 - 9}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`;
    for (let v = 0; v <= ax.max; v += ax.step) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${G.y0}" y2="${G.y1}" class="og-grid"/>${v ? `<text x="${X(v)}" y="${G.y0 + 21}" text-anchor="middle">${num(v)}</text>` : ''}`;
    s += `<path d="M ${G.x0} ${G.y1} V ${G.y0} H ${G.x1}" class="og-axis"/><text x="${(G.x0 + G.x1) / 2}" y="${G.h - 12}" text-anchor="middle" class="og-label">${ax.label}</text><text transform="translate(18 ${(G.y0 + G.y1) / 2}) rotate(-90)" text-anchor="middle" class="og-label">power, P (hp)</text>`;
    if (now && O.fit) {
      const pts = Array.from({ length: 101 }, (_, i) => { const v = ax.max * i / 100; return { v, p: v || O.axis !== 't' ? powerOf(Object.assign({}, now, { [O.axis]: v })).hp : Infinity }; }).filter(q => q.p <= max * 1.001);
      s += `<path d="M ${pts.map(q => `${X(q.v).toFixed(1)} ${Y(q.p).toFixed(1)}`).join(' L ')}" class="og-fit"/>`;
    }
    O.rows.forEach(r => { s += `<circle cx="${X(r[O.axis]).toFixed(1)}" cy="${Y(powerOf(r).hp).toFixed(1)}" r="${r === now ? 9 : 7}" class="og-pt ${r === now ? 'og-now' : same(r) ? '' : 'og-other'}"/>`; });
    return `<svg viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="Graph of power against ${ax.btn}">${s}</svg>`;
  }
  function graphNote() {
    const now = last(), others = ['m', 'h', 't'].filter(k => k !== O.axis);
    if (!now) return 'Your climbs will show up here.';
    const held = others.map(k => say(k, now)).join(' and '), fair = O.rows.filter(r => others.every(k => r[k] === now[k]));
    return new Set(fair.map(r => r[O.axis])).size >= 2 ? `Solid dots: every climb with ${held}.` : `Climb again with ${held} to compare fairly.`;
  }
  const mathHTML = r => {
    const p = powerOf(r), row = (sym, steps) => steps.map((x, i) => `<span>${i ? '' : sym}</span><span>=</span><span>${x}</span>`).join('');
    return `<div class="open-math">${row('W', ['m × g × h', `${num(r.m)} kg × 10 m/s² × ${r.h} m`, `${num(p.W)} J`])}${row('P', ['W ÷ t', `${num(p.W)} J ÷ ${r.t} s`, `${num(p.P)} W`])}${row('hp', [`${num(p.P)} W ÷ 746`, `${num(p.hp)} hp`])}</div>`;
  };

  // ---------- The page: controls and table under the picture, ideas and graph beside it ----------
  document.body.classList.add('is-open');
  $('actionZone').innerHTML = '<div id="openCtl"></div><div id="openTable"></div><div id="openTask"></div>';

  function paintCtl() {
    const off = running ? 'disabled' : '';
    $('openCtl').innerHTML = `${Object.keys(CTL).map(k => `<label class="open-hill"><span>${CTL[k].name} <strong id="val_${k}">${say(k, O.set)}</strong></span><input type="range" data-set="${k}" min="${CTL[k].min}" max="${CTL[k].max}" step="${CTL[k].step}" value="${O.set[k]}" ${off}></label>`).join('')}
      <button type="button" class="btn-big green" id="btnClimb" ${off}>▶ Drive</button>`;
    document.querySelectorAll('#openCtl [data-set]').forEach(el => {
      el.addEventListener('input', () => { O.set[el.dataset.set] = Number(el.value); $(`val_${el.dataset.set}`).textContent = say(el.dataset.set, O.set); drawScene(); });
      el.addEventListener('change', saveState);
    });
    $('btnClimb').addEventListener('click', () => {
      running = Object.assign({}, O.set);
      paintCtl();
      // A quarter of the real time, so a 20 s climb takes 5 s to watch and the clock still counts to 20
      animateClimb(running.t * 250, 0, '', () => {
        O.rows.push(Object.assign({ n: ++O.n }, running));
        if (O.rows.length > KEEP) O.rows.shift();
        running = null;
        saveState(); paint(); drawScene();
        $('btnClimb').focus();
      });
    });
  }
  function paintTable() {
    const cols = Array.from({ length: KEEP }, (_, i) => O.rows[i]);
    const line = (label, get) => `<tr><th scope="row">${label}</th>${cols.map(r => `<td>${r ? num(get(r)) : ''}</td>`).join('')}</tr>`;
    $('openTable').innerHTML = `<table aria-label="Your climbs"><thead><tr><th scope="col">Climb</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr></thead><tbody>
      ${line('mass (kg)', r => r.m)}${line('height (m)', r => r.h)}${line('time (s)', r => r.t)}${line('work (kJ)', r => powerOf(r).W / 1000)}${line('power (hp)', r => powerOf(r).hp)}</tbody></table>${last() && O.math ? mathHTML(last()) : ''}`;
  }
  function paintTask() {
    const idea = Site.ideas[O.idea % Site.ideas.length], r = last();
    $('openTask').innerHTML = `<div class="idea"><p><strong>Try this:</strong> ${idea}</p><div class="open-seg"><button type="button" class="btn-tool" id="btnIdea">Another idea</button><button type="button" class="btn-tool" id="btnIdeaRead">🔊 Read aloud</button></div></div>
      <div class="open-seg" role="group" aria-label="Graph power against">Power against ${Object.keys(AXES).map(k => `<button type="button" class="btn-tool ${O.axis === k ? 'on' : ''}" aria-pressed="${O.axis === k}" data-axis="${k}">${AXES[k].btn}</button>`).join('')}</div>
      <div class="open-graph">${graphSVG()}</div>
      <p class="open-note">${graphNote()}</p>
      ${r ? `<div class="open-seg"><button type="button" class="btn-tool ${O.fit ? 'on' : ''}" aria-pressed="${O.fit}" id="btnFit">Show the pattern</button><button type="button" class="btn-tool" id="btnMath">${O.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-tool" id="btnClear">Clear my climbs</button></div>` : ''}`;
    const on = (id, change) => { const b = $(id); if (b) b.addEventListener('click', () => { change(); saveState(); paintTable(); paintTask(); if ($(id)) $(id).focus(); }); };
    on('btnIdea', () => { O.idea = (O.idea + 1) % Site.ideas.length; });
    on('btnFit', () => { O.fit = !O.fit; });
    on('btnMath', () => { O.math = !O.math; });
    $('btnIdeaRead').addEventListener('click', () => speak(idea));
    if (r) $('btnClear').addEventListener('click', () => { if (running) return; O.rows = []; O.n = 0; saveState(); paint(); drawScene(); });
    document.querySelectorAll('#openTask [data-axis]').forEach(b => b.addEventListener('click', () => { O.axis = b.dataset.axis; saveState(); paintTask(); document.querySelector(`#openTask [data-axis="${O.axis}"]`).focus(); }));
  }
  const paint = () => { paintCtl(); paintTable(); paintTask(); };
  paint();

  // ---------- What drawScene in app.js asks for ----------
  const shown = () => running || O.set;
  return {
    topY: baseY => baseY - shown().h * 6.6,
    hillLabel: () => `h = ${shown().h} m`,
    draw(ctx, v) {
      const r = shown(), p = powerOf(r), done = !running && isLast(), f = running ? v.prog : done ? 1 : 0;
      v.drawGauge(ctx, 18, 14, 250, 50, 'WORK DONE', `${num(Math.round(p.W * f / 100) / 10)} kJ`, p.W * f / 600000, '#15803d', v.dark);
      v.drawGauge(ctx, 280, 14, 250, 50, 'POWER (P = W ÷ t)', running || done ? `${num(p.hp)} hp` : '? hp', running || done ? p.hp / 400 : 0, '#d97706', v.dark);
      ctx.fillStyle = v.dark ? '#f8fafc' : '#0f172a';
      ctx.font = '800 14px Outfit, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`TIME: ${(r.t * f).toFixed(1)} s`, 20, 88);
      // Heavier vehicles are drawn bigger; from 2,000 kg they are trucks
      const truck = r.m >= 2000, k = Math.cbrt(r.m / 1000), at = done ? { x: 624, y: this.topY(226) - 12, a: 0 } : { x: v.cx, y: v.cy, a: v.angle };
      ctx.save();
      ctx.translate(at.x, at.y + 12);
      ctx.rotate(at.a);
      ctx.scale(k, k);
      v.drawVehicle(ctx, 0, -12, 0, truck ? '#0284c7' : '#dc2626', truck ? '#38bdf8' : '#f87171', truck, '');
      ctx.restore();
    }
  };
};
