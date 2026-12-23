// Roller Coaster Energy Lab — the open lab (public site only): any hills, riders and friction. Each ride goes into the table,
// and its energy is graphed along the track. A slider under the graph moves the coaster to any point of the last ride.
(function () {
  const A = window.CEApp, CE = window.CE, Site = window.Site, { $ } = A;
  const KEEP = 6, EMPTY = 500, FULL = 1000, FRIC_DROP = 6, U = CE.STATION_U;
  const BOX = { x: 62, y: 14, w: 500, h: 210 };
  const O = () => A.state.open || (A.state.open = { set: { hA: 20, hC: 10, hD: 15, full: false, friction: false }, rows: [], n: 0, idea: 0, math: false, ride: null, at: null });
  const cfgOf = s => ({ m: s.full ? FULL : EMPTY, hA: s.hA, hC: s.hC, hD: s.hD, friction: s.friction, fricDrop: FRIC_DROP, loaded: s.full });
  let busy = false;

  // How far a ride gets, and its fastest speed on the way
  function outcome(set) {
    const cfg = cfgOf(set), r = CE.clearsTrack(cfg), end = r.clears ? U.D : r.stallU;
    let top = 0;
    for (let i = 0; i <= 200; i++) top = Math.max(top, CE.energyAt(U.A + (i / 200) * (end - U.A), cfg).v);
    return { end, clears: r.clears, stopH: r.clears ? null : r.stallH, top };
  }

  const px = u => BOX.x + ((u - U.A) / (U.D - U.A)) * BOX.w;
  function graphHTML() {
    const o = O(), set = o.ride || o.set, cfg = cfgOf(set), total = CE.peG(cfg.m, cfg.hA), top = total * 1.12;
    const py = E => BOX.y + BOX.h - (E / top) * BOX.h;
    const us = Array.from({ length: 101 }, (_, i) => U.A + (i / 100) * (U.D - U.A)), at = us.map(u => CE.energyAt(u, cfg));
    const area = (lo, hi, color) => `<path fill="${color}" d="M${us.map((u, i) => `${px(u).toFixed(1)} ${py(hi(at[i])).toFixed(1)}`).join('L')}L${us.map((u, i) => `${px(u).toFixed(1)} ${py(lo(at[i])).toFixed(1)}`).reverse().join('L')}Z"/>`;
    const heat = e => e.pe + e.ke, step = [10, 20, 25, 50, 100, 200].find(s => (total / 1000) / s <= 5) * 1000;
    const ticks = []; for (let E = 0; E <= total + 1; E += step) ticks.push(E);
    const text = (x, y, s, more = '') => `<text x="${x}" y="${y}" font-size="15" font-weight="700" fill="var(--text-main)" ${more}>${s}</text>`;
    const areas = o.ride || busy ? `<g clip-path="url(#rideClip)">${area(() => 0, e => e.pe, 'var(--pe)')}${area(e => e.pe, heat, 'var(--ke)')}${cfg.friction ? area(heat, () => total, 'var(--therm)') : ''}</g>` : '';
    return `<svg viewBox="0 0 580 272" role="img" aria-label="Energy along the track, stacked: gravitational potential energy, kinetic energy and heat">
      <defs><clipPath id="rideClip"><rect id="rideClipRect" x="${BOX.x}" y="0" width="0" height="272"/></clipPath></defs>
      ${ticks.map(E => `<line x1="${BOX.x}" x2="${BOX.x + BOX.w}" y1="${py(E)}" y2="${py(E)}" stroke="var(--grid)"/>${text(BOX.x - 7, py(E) + 5, CE.fmtInt(E / 1000), 'text-anchor="end"')}`).join('')}
      ${areas}
      <line x1="${BOX.x}" x2="${BOX.x + BOX.w}" y1="${py(total)}" y2="${py(total)}" stroke="var(--etot)" stroke-width="3" stroke-dasharray="8 5"/>
      ${Object.keys(U).map(k => text(px(U[k]), BOX.y + BOX.h + 20, k, 'text-anchor="middle"')).join('')}
      ${text(BOX.x + BOX.w / 2, 268, 'place on the track', 'text-anchor="middle"')}
      ${text(0, 0, 'energy (kJ)', `text-anchor="middle" transform="translate(16 ${BOX.y + BOX.h / 2}) rotate(-90)"`)}
      <line id="rideMark" y1="${BOX.y}" y2="${BOX.y + BOX.h}" stroke="var(--text-main)" stroke-width="3" visibility="hidden"/>
    </svg>`;
  }
  function mark(u, reach) {
    const m = $('rideMark'), clip = $('rideClipRect');
    if (!m) return;
    m.setAttribute('x1', px(u)); m.setAttribute('x2', px(u)); m.setAttribute('visibility', 'visible');
    clip.setAttribute('width', Math.max(0, px(reach) - BOX.x));
  }

  function mathHTML() {
    const o = O(), cfg = cfgOf(o.ride), e = CE.energyAt(o.at, cfg), J = n => `${CE.fmtInt(n)} J`;
    // Worked from the height as it is shown, so every line adds up
    const pe = Math.round(CE.peG(cfg.m, e.h)), heat = cfg.friction ? e.eThermal : 0, ke = Math.max(0, e.eTotal - pe - heat);
    return CE.stack([
      ['PE_g', `m × g × h = ${cfg.m} × 10 × ${CE.fmt(e.h, 2)} = ${J(pe)}`],
      ['KE', `E_total − PE_g${cfg.friction ? ' − heat' : ''}`],
      ['', `${CE.fmtInt(e.eTotal)} − ${CE.fmtInt(pe)}${cfg.friction ? ` − ${CE.fmtInt(heat)}` : ''} = ${J(ke)}`],
      ['v', `${window.radHTML(window.fracHTML('2 × KE', 'm'))} = ${window.radHTML(window.fracHTML(`2 × ${CE.fmtInt(ke)}`, cfg.m))} = ${CE.fmt(CE.speedFromKE(cfg.m, ke), 1)} m/s`]
    ]);
  }

  const park = (u, set) => { window.Coaster3D.parkAt(u, cfgOf(set)); A.updateHud(); };
  function ride() {
    const o = O(), set = Object.assign({}, o.set), out = outcome(set);
    let reach = U.A;
    busy = true; o.ride = null; o.at = null;
    A.renderStage(); A.renderTask();
    window.Coaster3D.runRide({
      cfg: cfgOf(set),
      onFrame: st => { reach = Math.max(reach, st.u); A.updateHud(st); mark(st.u, reach); },
      onDone: () => {
        busy = false; o.ride = set; o.at = out.end; o.n++;
        o.rows.push(Object.assign({ n: o.n }, set, out));
        if (o.rows.length > KEEP) o.rows.shift();
        A.save(); A.render();
      }
    });
  }

  A.modes.open = {
    enter() { busy = false; },
    scene() { if (!busy) { const o = O(); park(o.ride ? o.at : U.A, o.ride || o.set); } },
    ctl() {
      const s = O().set, off = busy ? 'disabled' : '';
      const hill = (k, name, min) => `<label class="open-hill"><span>${name} <strong id="val_${k}">${s[k]} m</strong></span><input type="range" data-hill="${k}" min="${min}" max="40" step="1" value="${s[k]}" ${off}></label>`;
      const flip = (k, on, no) => `<button type="button" class="btn-test ${s[k] ? 'on' : ''}" data-flip="${k}" aria-pressed="${s[k]}" ${off}>${s[k] ? on : no}</button>`;
      return `<div class="open-hills">${hill('hA', 'A: start hill', 10)}${hill('hC', 'C: middle hill', 0)}${hill('hD', 'D: last hill', 0)}</div>
        ${flip('full', `Seats: full (${FULL} kg)`, `Seats: empty (${EMPTY} kg)`)}${flip('friction', 'Friction: on', 'Friction: off')}
        <span class="ctl-spacer"></span><button type="button" class="btn-step" id="btnRide" ${off}>▶ Ride</button>`;
    },
    bindStage() {
      const o = O();
      // A new setup starts a new ride, so the last ride's graph goes away
      const changed = () => { o.ride = null; o.at = null; park(U.A, o.set); };
      document.querySelectorAll('#stageCtl [data-hill]').forEach(el => {
        el.addEventListener('input', () => { o.set[el.dataset.hill] = Number(el.value); $(`val_${el.dataset.hill}`).textContent = `${el.value} m`; changed(); });
        el.addEventListener('change', () => { A.save(); A.renderTask(); });
      });
      document.querySelectorAll('#stageCtl [data-flip]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.flip;
        o.set[k] = !o.set[k]; changed(); A.save(); A.renderStage(); A.renderTask();
        document.querySelector(`#stageCtl [data-flip="${k}"]`).focus();
      }));
      A.on('btnRide', ride);
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th scope="row" class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table open-table" aria-label="Your rides"><tr><th scope="col">Ride</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr>`
        + line('hills A, C, D (m)', 'pe-txt', r => `${r.hA}, ${r.hC}, ${r.hD}`) + line('mass (kg)', '', r => (r.full ? FULL : EMPTY)) + line('friction', 'th-txt', r => (r.friction ? 'on' : 'off'))
        + line('fastest (m/s)', 'ke-txt', r => CE.fmt(r.top, 1)) + line('result', '', r => (r.clears ? 'made it' : `stopped at ${CE.fmt(r.stopH, 0)} m`)) + '</table>';
    },
    task() {
      const o = O(), out = o.ride && outcome(o.ride);
      const says = busy ? 'Riding…' : !out ? 'Press Ride to see the energy.' : out.clears ? 'It made it to D. Move the slider to look at any place on the ride.' : `It ran out of energy at ${CE.fmt(out.stopH, 0)} m and rolled back. Move the slider to look at any place before that.`;
      return `${A.top('Open lab')}
        <div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>
        <div class="open-key"><span style="--c:var(--pe)">PE_g</span><span style="--c:var(--ke)">KE</span><span style="--c:var(--therm)">Heat</span><span style="--c:var(--etot)">E_total</span></div>
        <div class="open-graph">${graphHTML()}</div>
        ${out ? `<input type="range" class="open-scrub" id="rideAt" aria-label="Place on the track" min="${U.A}" max="${U.D}" step="0.005" value="${o.at}">` : ''}
        <p class="task-count">${says}</p>
        ${out && o.math ? `<div class="formula-box" id="openMath">${mathHTML()}</div>` : ''}
        <div class="task-actions">${out ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button>` : ''}${o.rows.length && !busy ? '<button type="button" class="btn-secondary" id="btnClear">Clear my rides</button>' : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      if (o.ride) mark(o.at, outcome(o.ride).end);
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnClear', () => { o.rows = []; o.n = 0; o.ride = null; o.at = null; A.save(); A.render(); });
      const at = $('rideAt');
      if (!at) return;
      const end = outcome(o.ride).end;
      at.addEventListener('input', () => {
        o.at = Math.min(end, Number(at.value));
        if (Number(at.value) > end) at.value = end;
        park(o.at, o.ride); mark(o.at, end);
        if ($('openMath')) $('openMath').innerHTML = window.subHTML(mathHTML());
      });
      at.addEventListener('change', () => A.save());
    }
  };
})();
