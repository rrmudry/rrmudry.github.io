// Rubber Band Stretch Lab — the open lab (public site only): three bands, four ways to hook them up, and any pull the band can
// take. Each recorded pull goes into the table and onto a graph. Solid dots share the setup of the last pull.
(function () {
  const A = window.HLApp, HL = window.HL, Scene = window.Scene, Site = window.Site, { $ } = A;
  const KEEP = 8, MAX_F = 5;
  const BANDS = { thin: { name: 'Thin', L0: 8, k: 12 }, medium: { name: 'Medium', L0: 8, k: 20 }, thick: { name: 'Thick', L0: 8, k: 40 } };
  const SETUPS = {
    one: { name: '1 band', count: 1, short: '1' }, side2: { name: '2 side by side', count: 2, short: '2 side' },
    side3: { name: '3 side by side', count: 3, short: '3 side' }, chain: { name: '2 end to end', count: 2, mode: 'series', short: '2 end' }
  };
  const O = () => A.state.open || (A.state.open = { band: 'medium', how: 'one', F: 0, rows: [], n: 0, idea: 0, math: false, fit: false });
  const last = () => O().rows[O().rows.length - 1];
  const rig = o => A.bench.rigOf(BANDS[o.band], SETUPS[o.how].count, SETUPS[o.how].mode);
  // Each band can stretch 25 cm before it would be unsafe, or 10 cm each in the chain so it stays on the ruler
  const maxPull = o => Math.min(MAX_F, Math.floor(rig(o).k * (o.how === 'chain' ? 0.2 : 0.25) * 10 + 1e-6) / 10);
  const read = o => { const r = rig(o), L = A.bench.lengthAt(r, o.F); return { band: o.band, how: o.how, F: o.F, L, x: HL.round((L - r.L0) / 100, 3) }; };
  const same = (r, s) => r.band === s.band && r.how === s.how;

  function spec(rows) {
    const X = Math.max(0.1, ...rows.map(r => r.x));
    const s = HL.specFor([0.15, 0.2, 0.25, 0.3].find(m => m >= X) || 0.3, 5);
    return s;
  }
  const slopeOf = rows => HL.olsSlope(rows.map(r => ({ x_m: r.x, F: r.F })));
  function graphHTML() {
    const o = O(), now = last(), fair = o.rows.filter(r => same(r, now)), enough = new Set(fair.filter(r => r.F).map(r => r.F)).size >= 2;
    const points = o.rows.map(r => ({ x: r.x, y: r.F, cls: r === now ? 'fl-pt-new' : same(r, now) ? '' : 'fl-pt-other' }));
    const fit = o.fit && enough, name = now ? `${BANDS[now.band].name.toLowerCase()}, ${SETUPS[now.how].name}` : '';
    return `<div class="open-graph">${Scene.graph(Object.assign({ spec: spec(o.rows), points }, fit ? { line: { slope: slopeOf(fair) } } : {}))}</div>
      <div class="open-seg"><button type="button" class="btn-test ${o.fit ? 'on' : ''}" id="btnFit" aria-pressed="${o.fit}" ${enough ? '' : 'disabled'}>Best fit</button><span class="task-count">${!now ? 'Your pulls will show up here.' : fit ? `Slope: ${HL.fmt(slopeOf(fair))} N/m. Solid dots: ${name}.` : enough ? `Solid dots: ${name}.` : `Record another pull with this setup to see a line (${name}).`}</span></div>`;
  }
  function mathHTML(r) {
    if (!r.F) return 'Pull harder than 0 N to see the math.';
    const L0 = rig(r).L0;
    return HL.stack(`x = (L − L_0) ÷ 100 = (${HL.fmt(r.L)} cm − ${HL.fmt(L0)} cm) ÷ 100 = ${HL.fmt(r.x)} m`)
      + HL.stack(`k = F ÷ x = ${HL.fmt(r.F)} N ÷ ${HL.fmt(r.x)} m = ${HL.fmt(HL.round(r.F / r.x, 1))} N/m`)
      + HL.stack(`PE_s = ½ × x × F = 0.5 × ${HL.fmt(r.x)} × ${HL.fmt(r.F)} = ${HL.fmt(0.5 * r.x * r.F)} J`);
  }

  A.modes.open = {
    enter() { const o = O(); o.F = Math.min(o.F, maxPull(o)); },
    scene() {
      const o = O(), r = rig(o), s = SETUPS[o.how];
      return Scene.bench({
        L: A.bench.lengthAt(r, o.F), F: o.F, L0: r.L0, count: s.count, mode: s.mode || 'parallel',
        title: `${BANDS[o.band].name} band${s.count > 1 ? 's' : ''}, ${s.name}`,
        note: o.F >= maxPull(o) && maxPull(o) < MAX_F ? 'That is as far as this setup can safely stretch.' : ''
      });
    },
    ctl() {
      const o = O(), pick = (key, name, list) => `<label class="open-hill"><span>${name}</span><select data-set="${key}">${Object.keys(list).map(id => `<option value="${id}" ${o[key] === id ? 'selected' : ''}>${list[id].name}</option>`).join('')}</select></label>`;
      return `<div class="open-rig">${pick('band', 'Band', BANDS)}${pick('how', 'Hook up', SETUPS)}</div>${A.pullCtl(o.F, maxPull(o))}<button type="button" class="btn-primary" id="btnKeep">Record</button>`;
    },
    bindStage() {
      const o = O();
      document.querySelectorAll('#stageCtl [data-set]').forEach(el => el.addEventListener('change', () => {
        o[el.dataset.set] = el.value;
        this.enter(); A.save(); A.renderStage();
      }));
      A.bindPull(F => { o.F = Math.min(F, maxPull(o)); }, () => { $('stage').innerHTML = this.scene(); });
      A.on('btnKeep', () => {
        o.rows.push(Object.assign({ n: ++o.n }, read(o)));
        if (o.rows.length > KEEP) o.rows.shift();
        A.save(); A.render();
      });
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th scope="row" class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table open-table" aria-label="Your pulls"><thead><tr><th scope="col">Pull</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr></thead><tbody>`
        + line('band', '', r => BANDS[r.band].name) + line('how many', '', r => SETUPS[r.how].short)
        + line('stretch, x (m)', 'hl-x-text', r => HL.fmt(r.x)) + line('force, F (N)', 'hl-F-text', r => HL.fmt(r.F)) + '</tbody></table>';
    },
    task() {
      const o = O(), r = last();
      return A.top('Open lab')
        + `<div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>`
        + (r && o.math ? `<div class="formula-box">${mathHTML(r)}</div>` : '') + graphHTML()
        + `<div class="task-actions">${r ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-secondary" id="btnClear">Clear my pulls</button>` : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnFit', set(() => { o.fit = !o.fit; }));
      A.on('btnClear', () => { o.rows = []; o.n = 0; A.save(); A.render(); });
    }
  };
})();
