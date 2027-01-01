// Rocket Cart Lab — pages, controls, running the cart, checking answers and saving on this device.
(function () {
  const RC = window.RC, L = window.Lesson, Site = window.Site, Graph = window.Graph, $ = id => document.getElementById(id), root = document.documentElement, body = document.body;
  const f = v => RC.fmt(v), KEY = Site.saveKey, params = new URLSearchParams(location.search);
  const preview = Site.preview && (params.has('preview') || L.TIERS.includes(params.get('view')));
  const readUntil = seconds => Date.now() + (Site.readTime ? seconds * 1000 : 0);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };
  const audio = window.createRailAudio();
  const Voice = window.Voice || { get: () => 'off', set: () => 'off', play: () => false, stop: () => {}, replay: () => false };
  const A = { st: null, ui: {}, sim: null, free: null, preview, cloud: null, profile: null };
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Real subscripts, and numbers that never wrap away from their units. Only text between tags is changed.
  const math = s => String(s).split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/\b([Fvpt])_(net|[012f])\b/g, '$1<sub>$2</sub>').replace(/(\d) (?=(?:kg|m\/s|N·s|N|s|seconds?)(?![A-Za-z]))/g, '$1\u00a0').replace(/ ([=×÷−+]) /g, '\u00a0$1\u00a0')).join('');
  const stack = right => { const [sym, ...steps] = right.split(' = '); return `<span class="stack">${steps.map((s, i) => `<span>${i ? '' : sym}</span><span>=</span><span>${s}</span>`).join('')}</span>`; };
  const stacks = (...r) => r.filter(Boolean).map(stack).join('');

  // ---------- The rail ----------
  const hooks = { frame: dt => tick(dt) };
  let rail = null;
  if (!params.has('flat')) try { rail = window.createRail && window.createRail($('stage'), hooks); } catch (e) { console.error(e); }
  if (!rail) { const c = $('stage'), n = c.cloneNode(); c.replaceWith(n); rail = window.createRail2d(n, hooks); }
  const S = rail.S;
  function fitView() {
    if (body.dataset.screen === 'menu') { const wide = innerWidth > 900; S.inset = { l: wide ? $('menu').getBoundingClientRect().width * .8 : 0, r: 0, t: 0, b: wide ? 0 : innerHeight * .45 }; return; }
    const d = $('dock').getBoundingClientRect(), side = $('side').getBoundingClientRect(), top = $('top').getBoundingClientRect().bottom;
    S.inset = innerWidth > 900 ? { l: 0, r: innerWidth - ($('calc').hidden ? side : $('calc').getBoundingClientRect()).left, t: S.actors.length > 1 || $('board').hidden === false ? top : Math.max(top, $('hud').getBoundingClientRect().bottom), b: innerHeight - d.top } : { l: 0, r: 0, t: top, b: innerHeight * .44 };
    const h2 = $('hud2'); if (h2) h2.style.top = `${S.inset.t + (innerHeight - S.inset.t - S.inset.b) / 2 + 8}px`;
  }
  addEventListener('resize', fitView);

  // ---------- Running carts ----------
  // sim: { actors, playing, at (time when the reading is ready), read, done(), stopAt }
  const idle = o => Object.assign({ t: 0, idle: true, run: RC.makeRun({ m: o.m, engines: o.engines, burn: 1, v0: o.v0 || 0 }) }, o);
  function show(actors) { A.sim = { actors, playing: false, read: false }; S.actors = actors; }
  function play(actors, o = {}) {
    const tb = Math.max(...actors.map(a => a.run.tb));
    actors.forEach(a => { a.t = o.from || 0; a.idle = false; });
    A.sim = Object.assign({ actors, playing: true, read: false, at: tb + (isFinite(tb) ? .8 : 0) }, o); S.actors = actors;
    if (o.from) A.sim.read = true; else audio.start();
  }
  const coast = actors => play(actors, { from: Math.max(...actors.map(a => a.run.tb)) + 1 });
  let clock = 0;
  function tick(dt) {
    const s = A.sim; if (!s) return;
    if (S.title) { const a = s.actors[0]; a.x = (a.x || 0) + dt * 7; return; }
    if (!s.playing) { audio.thrust(0); return; }
    const before = s.actors[0].run.at(s.actors[0].t).F;
    s.actors.forEach(a => { a.t += dt; if (s.stopAt !== undefined && a.t >= s.stopAt) { a.t = s.stopAt; s.playing = false; } });
    const F = s.actors[0].run.at(s.actors[0].t).F; audio.thrust(F); if (before > .1 && F <= .1 && s.actors[0].t < s.actors[0].run.tb + 1) audio.play('cut');
    live();
    if (!s.read && s.actors[0].t >= s.at) { s.read = true; if (s.done) s.done(); }
    clock += dt; if (A.free && clock > .12) { clock = 0; freeCharts(); }
  }

  // ---------- Instruments ----------
  const ins = (label, val, cls = '', id = '') => `<div class="ins ${cls}"><span>${label}</span><b ${id ? `id="${id}"` : ''}>${val}</b></div>`;
  const signed = () => A.free || A.st.tier === 'honors';
  const vWord = () => (signed() ? 'Velocity' : 'Speed');
  const speedIns = (i = 0, look, who = '') => ins(who ? `${who} speed` : `${vWord()} sign`, '', `v ${look ? 'look' : ''}`, `h-v${i}`), timerIns = () => ins('Burn timer', '', '', 'h-t'), pushIns = n => ins('Engines', `${n} × 5 N`, 'f'), massIns = m => ins('Mass', `${f(m)} kg`), startIns = v => (v ? ins('Starting velocity', `${f(v)} m/s`, 'v') : '');
  function live() {
    const s = A.sim; if (!s) return;
    s.actors.forEach((a, i) => { const e = $(`h-v${i}`); if (e) e.textContent = `${a.run.at(a.t).v.toFixed(2).replace(/^-0\.00$/, '0.00').replace('-', '−')} m/s`; });
    const t = $('h-t'), a = s.actors[0]; if (t) t.textContent = `${Math.min(a.t, a.run.tb).toFixed(2)} s`;
  }

  // ---------- Saving: the one place work is kept. A.st is plain JSON. ----------
  function updateScorePill() {
    const el = $('scorePill');
    if (!el || !Site.graded || !A.st || !L.scoreState) return;
    const s = L.scoreState(A.st);
    el.hidden = false;
    el.textContent = `${s.points} / ${s.maxPoints}`;
  }
  A.save = immediate => {
    if (!A.st || preview) return;
    if (Site.graded && A.cloud) { A.cloud.queueSave(!!immediate); updateScorePill(); return; }
    store.set(KEY, JSON.stringify(A.st));
  };
  const loadSaved = () => { try { const s = JSON.parse(store.get(KEY)); return L.valid(s) ? s : null; } catch (e) { return null; } };
  const tried = (key, r) => { const t = A.st.tries[key] || (A.st.tries[key] = { n: 0, first: false }); t.n++; if (t.n === 1) t.first = !!r.ok; if (!r.ok && r.mistake) A.st.mistakes[r.mistake] = (A.st.mistakes[r.mistake] || 0) + 1; };
  let lastInput = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastInput = Date.now(); }, true));
  setInterval(() => { const pg = A.st && body.dataset.screen === 'lab' && !A.free && page(); if (!pg || document.hidden || Date.now() - lastInput > 120000) return; A.st.time[pg.id] = (A.st.time[pg.id] || 0) + 5; A.save(); }, 5000);

  // ---------- Where we are ----------
  const part = () => A.st.parts[A.st.cur], pages = () => L.pages(A.st.cur, A.st.tier), page = () => pages()[part().i], D = id => A.st.pg[id || page().id] || (A.st.pg[id || page().id] = {});
  const open = id => {
    const i = L.PARTS.findIndex(p => p.id === id);
    if (preview || Site.anyPart || i === 0) return true;
    if (id === 'quiz') return A.st.parts.fly.done || (A.st.quiz && A.st.quiz.attempts.length > 0);
    return A.st.parts[L.PARTS[i - 1].id].done;
  };
  const freshUi = () => { A.ui = { draft: '', work: null, note: null, hints: A.st.tier === 'conceptual' ? 1 : 0, rec: {}, burn: A.ui.burn || 3, e: A.ui.e || 1 }; calcClear(); };
  function go(i) { const p = part(); p.i = i; p.far = Math.max(p.far, Math.min(i, pages().length)); if (i >= pages().length) p.done = true; freshUi(); A.save(); render(); }
  function openPart(id) { if (!open(id)) return; A.free = null; A.st.cur = id; if (preview || Site.anyPart) sample(); if (part().i >= pages().length) part().i = 0; freshUi(); A.save(); render(); }
  // Fill in honest sample data for anything skipped, so later parts can be opened directly. Data already collected is kept.
  function sample() {
    const s = A.st, d = s.duel, i = L.PARTS.findIndex(p => p.id === s.cur);
    if ((i > 0 || (preview && part().i > 1)) && d.pB === undefined) { [['vA', 'mA'], ['vB', 'mB']].forEach(([v, m]) => { d[v] = RC.round(duelRun(d[m]).vf); }); d.pA = d.mA * d.vA; d.pB = d.mB * d.vB; }
    if (i > 1) { const rows = RC.sampleTable(s.tier, s.rig), unused = r => !s.table.some(x => x.t === r.t); if (s.table.length < rows.length) s.sampled = true; while (s.table.length < rows.length) { const r = rows[s.table.length]; s.table.push(unused(r) ? r : rows.find(unused)); } if (!s.pts && (preview || i > 2)) s.pts = [1, 2]; }
  }
  const duelRun = m => RC.makeRun({ m, engines: A.st.duel.engines, burn: A.st.duel.burn }), rigRun = t => RC.makeRun(Object.assign({}, A.st.rig, { burn: t }));
  const rigCart = () => ({ m: A.st.rig.m, engines: A.st.rig.engines, v0: A.st.rig.v0 });
  const duelCarts = () => [['Light cart', A.st.duel.mA], ['Heavy cart', A.st.duel.mB]].map(([name, m]) => ({ name, m, engines: A.st.duel.engines, run: duelRun(m), t: 0, idle: true }));

  // ---------- Task card pieces ----------
  const note = (ok, html) => `<div class="note ${ok ? 'ok' : 'bad'}">${html}</div>`;
  const uiNote = () => (A.ui.note ? note(A.ui.note.ok, A.ui.note.msg) : '');
  const backBtn = () => (part().i > 0 ? '<button type="button" class="btn2" data-do="back">Back</button>' : '');
  const btn = (label, act, until) => { const w = until && until > Date.now(); return `<button type="button" class="btn" data-do="${act}" ${w ? `disabled data-until="${until}"` : ''}>${label}</button>`; };
  const acts = (html, noBack) => `<div class="acts">${noBack ? '' : backBtn()}${html}</div>`;
  setInterval(() => document.querySelectorAll('[data-until]').forEach(b => { if (Date.now() >= +b.dataset.until) { b.disabled = false; b.removeAttribute('data-until'); } }), 200);
  const hintsHTML = list => list.slice(0, A.ui.hints).map(h => `<div class="hint">${h}</div>`).join('') + (A.ui.hints < list.length ? `<button type="button" class="more" data-do="hint">${A.ui.hints ? 'Show another hint' : 'Show a hint'}</button>` : '');

  // One number question. s holds the saved result: { ok, val, bad, until, miss }
  const refsHTML = list => (list && list.length ? `<div class="ref-chips">${list.map(x => `<span class="ref-chip">${x}</span>`).join('')}</div>` : '');
  function askHTML(q, s, o = {}) {
    const over = s.ok || s.bad, typed = !q.calc || !window.Desmos;
    return `<h2>${o.title || page().title}</h2><div id="say">${o.lead ? `<p>${o.lead}</p>` : ''}<p class="say">${q.ask}</p></div>${refsHTML(o.refs)}<span class="formula">${q.formula}</span>
      <label class="ans"><span class="sym">${q.sym}${q.noEq ? '' : ' ='}</span><input id="answer" type="text" inputmode="text" autocomplete="off" value="${esc(over ? f(s.val) : A.ui.draft)}" ${over ? 'disabled' : typed ? '' : 'readonly placeholder="calculator"'} aria-label="Your answer"><span class="unit">${q.unit}</span></label>
      ${s.ok ? note(true, `<b>Correct.</b> ${q.okMsg || ''}${q.right ? stacks(q.right) : ''}`) : s.bad ? note(false, s.bad) : uiNote()}
      ${s.ok ? acts(btn('Next', 'next')) : s.bad ? acts(btn('Try new numbers', 'new', s.until), true) : acts(btn('Check', 'check', s.until)) + hintsHTML(q.hints)}`;
  }
  function checkAsk(q, s, key, onOk) {
    if (s.ok || s.bad || (s.until || 0) > Date.now()) return;
    const r = RC.grade(q, A.ui.draft); if (r.mistake === 'blank') { A.ui.note = { msg: r.msg }; return renderTask(); }
    tried(key, r); s.miss = (s.miss || 0) + (r.ok ? 0 : 1);
    if (r.ok) { s.ok = true; s.val = r.v; if (A.ui.work) s.work = A.ui.work; A.ui.note = null; audio.play('good'); if (onOk) onOk(); }
    else { audio.play('bad'); s.until = readUntil(r.retry ? Math.min(12, 2 + 2 * s.miss) : 7); if (r.retry) A.ui.note = { msg: r.msg }; else { s.val = RC.parseNum(A.ui.draft); s.bad = `${r.msg}${stacks(q.right)}`; } if (A.ui.hints < 1) A.ui.hints = 1; }
    A.ui.draft = ''; A.ui.work = null; calcClear(); A.save(); render();
  }

  // ---------- Controls ----------
  const slider = (id, label, o) => `<div class="row"><label for="${id}">${label}</label><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.v}" ${o.off ? 'disabled' : ''}><output id="${id}-o">${o.show(o.v)}</output></div>`;
  const secs = v => `${Number(v).toFixed(1)} s`, goBtn = (off, label = 'Launch') => `<button type="button" id="btnGo" data-do="launch" ${off ? 'disabled' : ''}>${label}</button>`;
  const bindSlider = (id, show, set) => { const e = $(id); if (e) e.addEventListener('input', () => { $(`${id}-o`).textContent = show(e.value); set(+e.value); }); };
  const burnCtl = o => slider('burn', 'Burn time', { min: RC.BURN.min, max: 6, step: RC.BURN.step, v: A.ui.burn, show: secs, ...o });
  const bindBurn = () => bindSlider('burn', secs, v => { A.ui.burn = v; });

  // ---------- Data tables ----------
  function tableHTML() {
    const s = A.st, cell = v => (v === undefined || v === null ? '' : f(v));
    if (s.cur === 'first') { const d = s.duel, r = (h, a, b) => `<tr><th>${h}</th><td>${cell(a)}</td><td>${cell(b)}</td></tr>`; return `<table><caption>Your data</caption><tr><th>Cart</th><th>Light</th><th>Heavy</th></tr>${r('mass (kg)', d.mA, d.mB)}${r('speed (m/s)', d.vA, d.vB)}${r('p (kg·m/s)', d.pA, d.pB)}</table>`; }
    const pg = page(), n = RC.TRIALS[s.tier], now = pg && (pg.kind === 'trial' || pg.kind === 'plot') ? pg.n - 1 : -1, cols = [...Array(n).keys()], d = pg ? D() : {};
    const colsOn = new Set();
    let spot = null;
    if (now >= 0) colsOn.add(now);
    if (pg) {
      if (pg.id === 'i_own') {
        colsOn.add(2);
        spot = d.ok ? { col: 2, key: 'p', tag: 'MATCH!', ok: true } : { col: 2, key: 't', tag: 'USE t', ok: false };
      } else if (pg.id === 'g_2' || pg.id === 'g_1s') { colsOn.add(0); colsOn.add(1); }
      else if (pg.id === 'g_3') { colsOn.add(0); colsOn.add(2); }
      else if (pg.id === 'g_pred' && s.tier === 'conceptual') { colsOn.add(3); spot = { col: 3, key: 'p', tag: 'USE p', ok: false }; }
      else if (pg.id === 'g_slope' && s.pts) { s.pts.forEach(p => colsOn.add(p - 1)); }
    }
    const row = i => s.table[i] || (i === now && d.step ? { t: d.t, v: d.v } : {});
    const thCls = i => (colsOn.has(i) ? ' class="now"' : '');
    const tdHtml = (i, k) => {
      const hit = spot && spot.col === i && spot.key === k;
      const cls = hit ? `cell-spot${spot.ok ? ' ok' : ''}` : (colsOn.has(i) ? 'now' : '');
      const tag = hit ? `<span class="spot-tag">${spot.tag}</span>` : '';
      return `<td${cls ? ` class="${cls}"` : ''}>${cell(row(i)[k])}${tag}</td>`;
    };
    return `<table><caption>${f(s.rig.m)} kg cart, ${s.rig.engines} engines${s.sampled && !preview ? '. Skipped trials are filled in.' : ''}</caption><tr><th>Trial</th>${cols.map(i => `<th${thCls(i)}>${i + 1}${spot && spot.col === i && spot.ok ? ' ✓' : ''}</th>`).join('')}</tr>${[['burn time (s)', 't'], [signed() ? 'velocity (m/s)' : 'speed (m/s)', 'v'], ['p (kg·m/s)', 'p']].map(([h, k]) => `<tr><th>${h}</th>${cols.map(i => tdHtml(i, k)).join('')}</tr>`).join('')}</table>`;
  }

  // ---------- Page kinds ----------
  const GUESS = [['A', 'The light cart will go faster.'], ['B', 'The heavy cart will go faster.'], ['same', 'They will go the same speed.']];
  const K = {
    predict: {
      stage(pg, d) { const c = duelCarts(); return { actors: c, coast: d.ran, hud: pushIns(A.st.duel.engines) + ins('Burn time', `${f(A.st.duel.burn)} s`) + speedIns(0, false, 'Light cart'), hud2: speedIns(1, false, 'Heavy cart'), ctl: `<span class="lock">Both carts get ${A.st.duel.engines} engines and a ${f(A.st.duel.burn)} second burn.</span>${goBtn(!d.guess || (A.sim && A.sim.playing && !d.ran), d.ran ? 'Watch it again' : 'Launch both')}` }; },
      task: (pg, d) => `<h2>Which cart will end up faster?</h2><div id="say"><p class="say">Two carts have the same engines. The engines burn for the same time. One cart is light and one is heavy.</p></div>
        <div class="pick">${GUESS.map(([k, t]) => `<button type="button" data-do="guess" data-v="${k}" aria-pressed="${d.guess === k}" ${d.ran ? 'disabled' : ''}>${t}</button>`).join('')}</div>
        ${d.ran ? note(true, `${d.guess === 'A' ? '<b>You predicted it.</b>' : 'Your prediction was different, and that is fine.'} The same push for the same time gave the light cart more speed.`) + acts(btn('Next', 'next')) : `<p>${d.guess ? 'Now launch both carts and watch the speed signs.' : 'Make a prediction. It is not graded.'}</p>`}`,
      guess(v) { D().guess = v; A.save(); render(); }, launch() { play(duelCarts(), { done: () => { D().ran = true; A.save(); render(true); } }); renderCtl(); }
    },
    read: {
      stage: () => ({ actors: duelCarts(), coast: true, hud: pushIns(A.st.duel.engines) + ins('Burn time', `${f(A.st.duel.burn)} s`) + speedIns(0, true, 'Light cart'), hud2: speedIns(1, true, 'Heavy cart'), ctl: '<span class="lock">The engines are off. Nothing pushes the carts now, so they keep a steady speed.</span>' }),
      task: (pg, d) => `<h2>${pg.title}</h2><div id="say"><p class="say">The engines are off. Copy the speed of each cart into your table.</p></div>
        ${['A', 'B'].map(k => `<label class="ans"><span class="sym">${k === 'A' ? 'Light cart' : 'Heavy cart'}</span><input data-rec="${k}" type="text" autocomplete="off" value="${esc(d.ok ? f(A.st.duel[`v${k}`]) : A.ui.rec[k])}" ${d.ok ? 'disabled' : ''}><span class="unit">m/s</span></label>`).join('')}
        ${uiNote()}${acts(d.ok ? btn('Next', 'next') : btn('Record', 'check'))}`,
      check(pg, d) {
        const u = A.st.duel; for (const [k, w] of [['A', 'Light cart'], ['B', 'Heavy cart']]) { const v = RC.round(duelRun(u[`m${k}`]).vf), r = RC.checkSpeed(A.ui.rec[k], v, { t: u.burn, m: u[`m${k}`] }); if (!r.ok) { if (!r.retry) tried(pg.id, r); A.ui.note = { msg: `<b>${w}:</b> ${r.msg}` }; return renderTask(); } u[`v${k}`] = v; }
        tried(pg.id, { ok: true }); d.ok = true; A.ui.note = null; audio.play('good'); A.save(); render();
      }
    },
    ask: {
      refs(pg) {
        const r = A.st.rig, F = RC.force(r.engines);
        if (pg.id === 'g_pred') {
          if (A.st.tier === 'honors') return [`Your slope (F_net): <b>${F} N</b>`, `Start p_0: <b>${f(r.m * r.v0)} kg·m/s</b>`, `Goal: <b>p = 0</b>`];
          if (A.st.tier === 'conceptual') return A.st.table[3] ? [`Trial 4: <b>${f(A.st.table[3].t)} s → ${f(A.st.table[3].p)} kg·m/s</b>`, `Test burn: <b>${RC.PREDICT_T} s</b>`] : [];
          return [`Your slope: <b>${F} kg·m/s each s</b>`, `Test burn: <b>${RC.PREDICT_T} s</b>`];
        }
        if (pg.id === 'g_v') return [`Predicted p: <b>${f(F * RC.PREDICT_T)} kg·m/s</b>`, `Cart mass m: <b>${f(r.m)} kg</b>`];
        return [];
      },
      stage(pg, d) {
        const r = A.st.rig, F = RC.force(r.engines);
        if (pg.view === 'duel') return { actors: duelCarts(), coast: true, hud: massIns(A.st.duel.mA) + speedIns(0, pg.id === 'f_pa', 'Light cart'), hud2: massIns(A.st.duel.mB) + speedIns(1, pg.id === 'f_pb', 'Heavy cart'), ctl: '<span class="lock">Use the mass and the speed on the picture.</span>' };
        if (pg.view === 'graph') {
          const refs = K.ask.refs(pg);
          let proof = null;
          if (pg.id === 'g_pred' && d.ok) proof = A.st.tier === 'honors' ? { t: r.stop, p: 0 } : { t: RC.PREDICT_T, p: F * RC.PREDICT_T };
          if (pg.id === 'g_v') proof = { t: RC.PREDICT_T, p: F * RC.PREDICT_T };
          const ctl = refs.length ? refsHTML(refs) : pg.showV0 ? `<span class="lock">Before the engines lit: ${f(r.m)} kg moving at ${f(r.v0)} m/s</span>` : '<span class="lock">Use your table and your graph.</span>';
          return { board: true, line: pg.line, pts: pg.id === 'g_slope', proof, ctl };
        }
        return { actors: [idle(rigCart())], hud: massIns(r.m) + pushIns(r.engines) + startIns(r.v0), ctl: '<span class="lock">This is the cart from your trials.</span>' };
      },
      q: pg => pg.q(A.st), task: (pg, d) => askHTML(pg.q(A.st), d, { lead: pg.lead, refs: K.ask.refs(pg) }),
      check(pg, d) { checkAsk(pg.q(A.st), d, pg.id, () => { if (pg.id === 'f_pa') A.st.duel.pA = A.st.duel.mA * A.st.duel.vA; if (pg.id === 'f_pb') A.st.duel.pB = A.st.duel.mB * A.st.duel.vB; }); }
    },
    trial: {
      stage(pg, d) {
        const r = A.st.rig, go = d.step, c = Object.assign(rigCart(), { run: rigRun(d.t || 1), t: 0, idle: true }); if (go) A.ui.burn = d.t;
        return { actors: [c], coast: !!go, hud: massIns(r.m) + pushIns(r.engines) + startIns(r.v0) + timerIns() + speedIns(0, go === 'v'), ctl: `<span class="lock">Stays the same: ${f(r.m)} kg cart, ${r.engines} engines${r.v0 ? `, starts at ${f(r.v0)} m/s` : ''}</span>${burnCtl({ off: !!go })}${goBtn(!!go)}` };
      },
      bindCtl: bindBurn,
      q: (pg, d) => (d.step === 'p' ? RC.Q.momentumQ(A.st.rig.m, d.v) : null),
      task(pg, d) {
        const rule = RC.trialRule(A.st.tier, pg.n, A.st.table);
        if (d.step === 'p' || d.step === 'done') return askHTML(RC.Q.momentumQ(A.st.rig.m, d.v, d.step === 'done' ? { okMsg: 'It is in your table.' } : {}), d.ask || (d.ask = {}), {});
        if (d.step === 'v') return `<h2>Read the ${vWord().toLowerCase()} sign</h2><div id="say"><p class="say">The engines are off and the cart is coasting. How fast is it going?${A.st.rig.v0 ? ' Moving left is negative.' : ''}</p></div><label class="ans"><span class="sym">v =</span><input data-rec="v" type="text" autocomplete="off" value="${esc(A.ui.rec.v)}" aria-label="Speed"><span class="unit">m/s</span></label>${uiNote()}${acts(btn('Record', 'check'))}`;
        return `<h2>${pg.title}</h2><div id="say"><p class="say">${rule.say}</p><p>Set the burn time, then launch. Watch what happens to the speed when the engines stop.</p></div>${uiNote()}${acts('')}`;
      },
      launch(pg, d) {
        const rule = RC.trialRule(A.st.tier, pg.n, A.st.table), t = A.ui.burn; if (!rule.ok(t)) { A.ui.note = { msg: rule.why }; return renderTask(); }
        A.ui.note = null; play([Object.assign(rigCart(), { run: rigRun(t) })], { done: () => { d.t = t; d.step = 'v'; A.save(); render(true); } }); $('btnGo').disabled = true; $('burn').disabled = true; renderTask();
      },
      check(pg, d) {
        if (d.step === 'v') { const v = RC.round(rigRun(d.t).vf), r = RC.checkSpeed(A.ui.rec.v, v, { t: d.t, m: A.st.rig.m }); if (!r.retry) tried(`${pg.id}_v`, r); if (!r.ok) { A.ui.note = { msg: r.msg }; return renderTask(); } d.v = v; d.step = 'p'; A.ui.note = null; audio.play('good'); A.save(); return render(true); }
        checkAsk(K.trial.q(pg, d), d.ask, `${pg.id}_p`, () => { d.step = 'done'; A.st.table[pg.n - 1] = { t: d.t, v: d.v, p: RC.round(A.st.rig.m * d.v) }; });
      }
    },
    plot: {
      stage: (pg, d) => ({ board: true, plotted: pg.n - (d.ok ? 0 : 1), ctl: '<span class="lock">Click the graph to place your point. You can also use the arrow keys and Enter.</span>', pick: d.ok ? null : p => {
        const row = A.st.table[pg.n - 1], r = RC.checkPlot(spec(), row, p); tried(pg.id, r);
        if (r.ok) { d.ok = true; A.ui.note = null; A.ui.plotClip = null; audio.play('good'); Voice.play('plot_ok', `${pg.id}:ok`, true); }
        else {
          const clip = r.mistake === 'plot_y' ? (p.y > row.p ? 'plot_high' : 'plot_low') : r.mistake === 'plot_x' ? (p.x > row.t ? 'plot_right' : 'plot_left') : 'plot_both';
          A.ui.plotClip = clip;
          A.ui.note = { msg: r.msg }; audio.play('bad'); Voice.play(clip, `${pg.id}:miss:${Date.now()}`, true);
        }
        A.save(); if (r.ok) render(); else renderTask();
      } }),
      task: (pg, d) => `<h2>${pg.title}</h2><div id="say"><p class="say">Find Trial ${pg.n} in your table. Put its point on the graph.</p><p>Go <b>across</b> to the burn time. Then go <b>up</b> to the momentum.</p></div>${d.ok ? note(true, '<b>That is the spot.</b>') : uiNote()}${acts(d.ok ? btn('Next', 'next') : '')}`
    },
    pick2: {
      stage: (pg, d) => ({ board: true, line: d.ok, pts: true, ctl: '<span class="lock">Click two of your points.</span>', pickPt: d.ok ? null : n => { let p = A.st.pts || []; p = p.includes(n) ? p.filter(x => x !== n) : p.concat(n).slice(-2); A.st.pts = p; A.ui.note = null; A.ui.plotClip = null;
        if (p.length === 2) { p.sort((a, b) => A.st.table[a - 1].t - A.st.table[b - 1].t); if (A.st.table[p[1] - 1].t - A.st.table[p[0] - 1].t >= 2) { d.ok = true; audio.play('good'); } else { A.ui.plotClip = 'pick2_close'; A.ui.note = { msg: 'Those points are close together. Pick two that are at least 2 seconds apart, so the slope is easier to see.' }; Voice.play('pick2_close', `pick2:close:${Date.now()}`, true); } } A.save(); render(); } }),
      task: (pg, d) => `<h2>${pg.title}</h2><div id="say"><p class="say">Your points make a straight line. Pick two points on it that are far apart.</p></div>${d.ok ? note(true, `<b>Good pick.</b> Trials ${A.st.pts[0]} and ${A.st.pts[1]} are far apart.`) : uiNote()}${acts(d.ok ? btn('Next', 'next') : '')}`
    },
    proof: {
      t: () => (A.st.tier === 'honors' ? A.st.rig.stop : RC.PREDICT_T),
      stage(pg, d) { const t = K.proof.t(), r = A.st.rig; return { actors: [Object.assign(rigCart(), { run: rigRun(t), t: 0, idle: true })], coast: d.ran, hud: massIns(r.m) + pushIns(r.engines) + startIns(r.v0) + timerIns() + speedIns(0, d.ran), ctl: `<span class="lock">Burn time set to your test: ${f(t)} s</span>${goBtn(false, d.ran ? 'Watch it again' : 'Launch the test')}` }; },
      task(pg, d) { const r = rigRun(K.proof.t()), h = A.st.tier === 'honors';
        return `<h2>${pg.title}</h2><div id="say"><p class="say">${h ? `You predicted that a ${f(K.proof.t())} second burn stops the cart.` : `You predicted <b>${f(r.pf)} kg·m/s</b> after an 8 second burn.`} Launch it and see.</p></div>${d.ran ? note(true, h ? '<b>It stopped.</b> The impulse was exactly as big as the starting momentum, in the other direction.' : `<b>Your prediction was right.</b> The speed sign reads ${f(r.vf)} m/s.${stacks(`p = ${f(r.m)} kg × ${f(r.vf)} m/s = ${f(r.pf)} kg·m/s`)}`) + acts(btn('Next', 'next')) : acts('')}`; },
      launch(pg, d) { play([Object.assign(rigCart(), { run: rigRun(K.proof.t()) })], { done: () => { d.ran = true; rail.cheer(); audio.play('gate'); A.save(); render(true); } }); $('btnGo').disabled = true; }
    },
    mission: {
      m: (pg, d) => d.m || (d.m = RC.newMission(pg.gen, A.st.tier)),
      stage(pg, d) {
        const m = K.mission.m(pg, d), set = RC.SETUP.includes(m.kind), over = d.ok || d.bad, e = m.lockE || A.ui.e, first = !A.ui.shown; A.ui.shown = true;
        const cart = { m: m.m, v0: m.v0 || 0, engines: set ? (over ? d.e : e) : RC.runOf(m).engines, covered: m.kind === 'findF' };
        let hud = '';
        if (m.P && m.kind !== 'double') hud += ins('Gate opens at', `${f(m.P)} kg·m/s`, 'goal'); if (m.kind === 'double') hud += ins('First launch', `${m.e1} engines, ${f(m.t1)} s`) + ins('Goal', 'twice the momentum', 'goal');
        if (set && m.V !== undefined && m.kind !== 'findF') hud += ins(m.kind === 'stop' ? 'Goal' : m.v0 ? 'Goal velocity' : 'Goal speed', m.kind === 'stop' ? 'stop the cart' : `${f(m.V)} m/s`, 'goal');
        if (m.kind === 'same') hud += ins('Light cart', `${m.mA} kg`); hud += m.kind === 'same' ? ins('Heavy cart', `${m.m} kg`) : massIns(m.m); hud += startIns(m.v0);
        if (!set && !m.peak) hud += (m.kind === 'findF' ? ins('Final speed', `${f(m.V)} m/s`, 'v') : pushIns(m.e)) + ins('Burn time', `${f(m.t)} s`);
        if (set) hud += timerIns() + speedIns(0);
        const step = m.fine ? .1 : .5; if (m.fine) A.ui.burn = Math.round(A.ui.burn * 10) / 10; else A.ui.burn = Math.round(A.ui.burn * 2) / 2;
        const ctl = !set ? `<span class="lock">${d.ok ? 'The launch agrees with your answer.' : 'Use the numbers on the picture.'}</span>` : `${m.lockE ? `<span class="lock">This cart has ${m.lockE} engines: ${RC.force(m.lockE)} N</span>` : slider('eng', 'Engines', { min: 1, max: 5, step: 1, v: A.ui.e, show: v => `${v}`, off: over })}${burnCtl({ step, off: over })}${goBtn(over)}`;
        const keep = over && A.sim && A.sim.mission === pg.id && !first;
        return { keep, actors: [idle(cart)], hud, ctl, fig: m.peak ? Graph.thrust(RC.runOf(m).curve) : '' };
      },
      bindCtl() { bindBurn(); bindSlider('eng', v => `${v}`, v => { A.ui.e = v; if (A.sim && A.sim.actors[0].idle) A.sim.actors[0].engines = v; }); },
      q: (pg, d) => { const m = K.mission.m(pg, d); return RC.SETUP.includes(m.kind) ? null : RC.missionQ(m); },
      task(pg, d) {
        const m = K.mission.m(pg, d), q = K.mission.q(pg, d); if (q) return askHTML(q, d);
        const byV = m.V !== undefined, F = m.lockE ? RC.force(m.lockE) : 0, J = byV ? m.m * (m.V - (m.v0 || 0)) : m.P;
        const say = { setP: 'The gate opens only for the right momentum. Set the engines and the burn time to match the gate.', setT: 'The gate opens only for the right momentum. This cart’s engines are bolted on. Set the burn time.', double: 'Someone already launched this cart. Set up a launch that gives it <b>twice the momentum</b>.', setV: 'The gate opens only at the goal speed. Set the engines and the burn time.', stop: 'This cart is rolling left. Set the burn time that brings it to a <b>stop</b>.', reverse: 'This cart is rolling left. Set the burn time that turns it around and reaches the goal velocity.' }[m.kind];
        const hints = m.kind === 'double' ? ['Impulse = net force × time. What could you double?', `You could double the engines or double the time. Not both.`]
          : byV ? [m.v0 ? 'Find the change in momentum first: m × (v_f − v_0).' : 'Find the momentum the cart needs first: m × v.', `${m.m} × ${m.v0 ? `(${f(m.V)} − ${RC.neg(m.v0)})` : f(m.V)} = ${f(J)}. Now find a net force × time that makes ${f(J)}.`]
            : [F ? `Your engines push with ${F} N. Each second adds ${F} kg·m/s.` : 'Each engine pushes with 5 N. Two engines push with 10 N.', F ? `${F} × what number makes ${f(J)}?` : `Pick your engines. Then ask: net force × what time makes ${f(J)}?`];
        return `<h2>${pg.title}</h2><div id="say"><p class="say">${say}</p></div><span class="formula">${m.v0 ? 'F_net × t = m × (v_f − v_0)' : byV ? 'F_net × t = m × v' : 'F_net × t = change in p'}</span>
          ${d.ok ? note(true, `<b>${m.kind === 'stop' ? 'Stopped it.' : m.kind === 'reverse' ? 'You turned it around.' : m.kind === 'double' ? 'Twice the momentum.' : 'The gate opened.'}</b>${stacks(d.msg)}`) + acts(btn('Next', 'next')) : d.bad ? note(false, d.bad) + acts(btn('Try new numbers', 'new', d.until), true) : uiNote() + acts('') + hintsHTML(hints)}`;
      },
      launch(pg, d) {
        const m = d.m, e = m.lockE || A.ui.e, t = A.ui.burn, c = RC.checkSetup(m, e, t), run = c.r, usesGate = !m.v0;
        const actor = { m: m.m, engines: e, v0: m.v0 || 0, run }; let o = {};
        if (usesGate) { const gap = Math.max(1.3 * run.vf, 3), x = run.at(run.tb).x + gap; actor.gate = { x, state: 'wait', label: m.kind === 'double' ? 'twice' : m.P && m.V === undefined ? `${f(m.P)} kg·m/s` : `${f(m.V)} m/s` }; o.at = run.tb + Math.min(.8, (gap - 2.3) / run.vf); if (!c.ok) o.at = o.stopAt = run.tb + (gap - 2.3) / run.vf; }
        $('btnGo').disabled = true; ['burn', 'eng'].forEach(i => { if ($(i)) $(i).disabled = true; }); A.ui.note = null;
        play([actor], Object.assign(o, { mission: pg.id, done: () => {
          tried(pg.id, c); d.e = e; d.t = t; if (actor.gate) actor.gate.state = c.ok ? 'open' : 'shut'; audio.play(c.ok ? 'gate' : 'shut');
          if (c.ok) { d.ok = true; d.msg = c.msg; rail.cheer(); } else { d.until = readUntil(7); d.bad = `<b>${actor.gate ? 'The gate stayed shut.' : 'Not that time.'}</b> ${c.why}<br>One way that works:${stacks(c.steps, c.works)}`; }
          A.save(); render(true);
        } }));
      },
      check(pg, d) { checkAsk(K.mission.q(pg, d), d, pg.id, () => { const m = d.m; setTimeout(() => { if (page() !== pg || A.free) return; const r = RC.runOf(m); play([{ m: m.m, engines: r.engines, run: r, v0: m.v0 || 0 }], { mission: pg.id, done: () => rail.cheer() }); $('hud').insertAdjacentHTML('beforeend', timerIns() + speedIns(0)); }, 60); }); },
      again(pg) { A.st.pg[pg.id] = {}; freshUi(); A.save(); render(); }
    }
  };
  const spec = () => RC.graphSpec(A.st.tier, A.st.rig);

  // ---------- Drawing the page ----------
  let stageNow = {};
  function renderCtl() { const pg = page(), k = pg && K[pg.kind]; if (!k) return; stageNow = k.stage(pg, D()); $('ctl').innerHTML = math(stageNow.ctl || ''); if (k.bindCtl) k.bindCtl(); }
  function renderStage(keepRun) {
    const pg = page(), k = K[pg.kind], g = stageNow = k.stage(pg, D());
    $('hud').innerHTML = g.board ? '' : g.hud || ''; const h2 = $('hud2'); if (h2) h2.remove(); if (g.hud2) { $('hud').insertAdjacentHTML('afterend', `<div id="hud2" class="hud2">${g.hud2}</div>`); }
    $('fig').hidden = !g.fig; $('fig').innerHTML = g.fig || ''; $('board').hidden = !g.board; $('ctl').innerHTML = math(g.ctl || ''); $('table').innerHTML = A.st.cur === 'fly' && pg.kind === 'mission' ? `<div class="lock2"><b>Impulse = net force × time</b><br>It equals the change in momentum.<br>Each engine pushes with 5 N.</div>` : math(tableHTML());
    if (g.board) { S.visible = innerWidth <= 900; A.sim = null; const s = A.st, pts = g.pts || pg.id === 'g_slope' ? s.pts : null; const draw = A.drawBoard = () => { $('board').innerHTML = Graph.momentum(spec(), { narrow: body.classList.contains('calcing') && innerWidth > 900, rows: s.table, plotted: g.plotted === undefined ? s.table.length : g.plotted, pts, proof: g.proof || null, line: g.line && s.pts && s.pts.length === 2 ? s.pts.map(n => s.table[n - 1]) : null }); }; draw(); if (g.pick) Graph.bind(spec(), g.pick);
      if (g.pickPt) document.querySelectorAll('#board .pt').forEach(c => { c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', `Trial ${c.dataset.pt}`); c.style.cursor = 'pointer'; c.addEventListener('click', () => g.pickPt(+c.dataset.pt)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') g.pickPt(+c.dataset.pt); }); });
    } else { S.visible = true; if (!keepRun && !g.keep) { rail.calm(); if (g.coast) coast(g.actors); else show(g.actors); } }
    if (k.bindCtl) k.bindCtl(); fitView(); live();
  }
  function clipForCurrentStep() {
    if (A.free || !A.st) return null;
    if (A.st.cur === 'quiz') return (A.st.quiz && A.st.quiz.cur) ? null : { id: 'quiz_intro', key: 'quiz:intro' };
    const pg = page();
    if (!pg) return null;
    const d = D();
    const okClips = ['f_pb', 'g_1s', 'g_slope', 'g_f', 'g_p0', 'i_own'];
    if (pg.id === 'f_guess' && d.ran) return { id: 'f_guess_ok', key: 'first:f_guess:ok' };
    if (pg.id === 'g_test' && d.ran) return { id: 'g_test_ok', key: 'graph:g_test:ok' };
    if (okClips.includes(pg.id) && d.ok) return { id: `${pg.id}_ok`, key: `${A.st.cur}:${pg.id}:ok` };
    if (pg.kind === 'trial') {
      if (d.step === 'v') return { id: 'trial_read', key: `${pg.id}:v` };
      if (d.step === 'p' || d.step === 'done') return { id: 'trial_p', key: `${pg.id}:p` };
      return { id: 'trial_set', key: `${pg.id}:set` };
    }
    if (pg.kind === 'plot') {
      if (d.ok) return { id: 'plot_ok', key: `${pg.id}:ok` };
      if (A.ui.plotClip) return { id: A.ui.plotClip, key: `${pg.id}:hint` };
      return { id: 'plot', key: `${pg.id}:plot` };
    }
    if (pg.kind === 'pick2' && A.ui.plotClip) return { id: A.ui.plotClip, key: 'pick2:hint' };
    if (pg.kind === 'mission') {
      const m = K.mission.m(pg, d);
      return { id: RC.SETUP.includes(m.kind) ? 'mission_setup' : 'mission_calc', key: `${pg.id}:m` };
    }
    return { id: pg.id, key: `${A.st.cur}:${pg.id}` };
  }
  function renderTask() {
    const pg = page(), k = K[pg.kind], jump = preview ? `<select id="jump" aria-label="Jump to step">${pages().map((p, i) => `<option value="${i}" ${p === pg || i === part().i ? 'selected' : ''}>${i + 1}. ${p.title}</option>`).join('')}</select>` : '';
    $('task').innerHTML = `<div class="count"><span>Step ${part().i + 1} of ${pages().length}</span>${jump}<button type="button" data-do="say">🔊 Replay</button></div>${math(k.task(pg, D()))}`;
    const i = $('answer'); if (i && !i.disabled && !i.readOnly) i.addEventListener('input', () => { A.ui.draft = i.value; });
    document.querySelectorAll('[data-rec]').forEach(e => e.addEventListener('input', () => { A.ui.rec[e.dataset.rec] = e.value; }));
    if ($('jump')) $('jump').onchange = e => { part().i = +e.target.value; sample(); go(+e.target.value); };
    const clip = clipForCurrentStep();
    if (clip) Voice.play(clip.id, clip.key);
    calcSync();
  }
  function renderParts() {
    $('parts').innerHTML = L.PARTS.map(p => `<button type="button" data-part="${p.id}" ${open(p.id) ? '' : 'disabled'} ${!A.free && A.st && A.st.cur === p.id ? 'aria-current="step"' : ''}>${p.name}<i><b style="width:${A.st ? Math.round(L.progress(A.st, p.id) * 100) : 0}%"></b></i></button>`).join('');
  }
  function doneCard() {
    const i = L.PARTS.findIndex(p => p.id === A.st.cur), next = L.PARTS[i + 1], T = Object.values(A.st.tries), first = T.filter(t => t.first).length;
    ['hud', 'fig', 'ctl', 'board'].forEach(x => { $(x).innerHTML = ''; }); if ($('hud2')) $('hud2').remove(); $('fig').hidden = $('board').hidden = true; $('table').innerHTML = math(tableHTML()); S.visible = true; show([idle(rigCart())]); rail.cheer(); audio.play('gate'); calcSync(); fitView();
    $('task').innerHTML = `<h2>${next ? `${L.PARTS[i].name} is finished` : 'You finished the lab'}</h2><p class="say">${next ? { first: 'The same push for the same time gives the same momentum. Next, find out what the burn time does.', test: 'Your table is full. Next, turn it into a graph.', graph: 'Your graph can predict launches. Next, use it to fly missions.' }[A.st.cur] : `You got ${first} of ${T.length} answers right on the first try. Impulse is net force × time, and it equals the change in momentum.`}</p><div class="acts"><button type="button" class="btn2" data-do="back">Back</button>${next ? `<button type="button" class="btn" data-part="${next.id}">${next.name}</button>` : '<button type="button" class="btn" data-do="free">Try the ${Site.freeName.toLowerCase()}</button>'}</div>`;
    if (A.st.cur === 'first') Voice.play('done_first', 'done:first');
    else if (A.st.cur === 'graph') Voice.play('done_graph', 'done:graph');
  }
  // ---------- Mastery Check & PDF Certificate ----------
  function certStatus() {
    const missing = L.GUIDED_PARTS.filter(p => !A.st.parts[p.id].done);
    const best = (A.st.quiz && A.st.quiz.best) || 0;
    const need = Site.certPercent || 75;
    return { ready: !missing.length && A.st.quiz.attempts.length > 0 && best >= need, missing, best, need };
  }
  function updateCert() {
    if (!Site.graded || !window.Certificate) return;
    const p = A.profile || { guest: true };
    if ((p.guest && !p.preview) || !certStatus().ready) return;
    const id = p.preview ? 'SAMPLE' : (A.cloud && A.cloud.studentId) || 'TEACHER';
    const code = window.Certificate.code(id, A.st.quiz.best);
    if (!A.st.cert || A.st.cert.code !== code) A.st.cert = { code, at: (A.st.cert && A.st.cert.at) || Date.now() };
  }
  function certBoxHTML() {
    if (!Site.graded) return '';
    const p = A.profile || { guest: true }, c = certStatus();
    if (p.guest && !p.preview) return '<div class="cert-box cert-wait"><strong>Certificates are for signed-in students.</strong> Sign in with your school account to earn yours.</div>';
    if (c.ready) return '<div class="cert-box cert-ready"><strong>You earned your certificate!</strong><button type="button" class="btn" data-do="cert">Download certificate (PDF)</button></div>';
    const miss = c.missing.length ? `finish ${c.missing.map(x => x.name).join(', ')} and ` : '';
    return `<div class="cert-box cert-wait"><strong>Earn your certificate:</strong> ${miss}score ${c.need}% or higher on the Mastery Check. Best so far: ${c.best}%.</div>`;
  }
  async function downloadCert(b) {
    updateCert();
    if (!A.st.cert || !window.Certificate) return;
    const p = A.profile || {}, label = b.textContent;
    b.disabled = true; b.textContent = 'Making PDF…';
    try {
      await window.Certificate.download({
        name: p.preview ? 'Sample Student' : p.name, sample: !!p.preview, best: A.st.quiz.best,
        honors: A.st.tier === 'honors', period: p.teacher ? 'Teacher' : (p.period !== null && p.period !== undefined ? `Period ${p.period}` : ''),
        earned: A.st.cert.at, code: A.st.cert.code
      });
      b.textContent = label;
    } catch (e) { console.error(e); b.textContent = 'Try again'; }
    b.disabled = false;
    A.save(true);
  }
  function renderQuiz() {
    if (!A.st.quiz) A.st.quiz = L.emptyQuiz();
    const Q = A.st.quiz, cur = Q.cur;
    ['hud', 'fig', 'ctl', 'board'].forEach(x => { $(x).innerHTML = ''; });
    if ($('hud2')) $('hud2').remove();
    $('fig').hidden = $('board').hidden = true;
    $('table').innerHTML = math(`<div class="lock2"><b>Mastery Check</b><br>Best score counts (4 pts).<br>Use the calculator for number problems.</div>`);
    S.visible = true; show([idle(rigCart())]);
    renderParts(); updateScorePill();

    if (!cur) {
      const last = Q.last, wait = Q.lockUntil && Q.lockUntil > Date.now();
      let bodyHtml = `<h2>Mastery Check</h2><p class="say">Solve 5 new situations about momentum, impulse, and motion. Your best score counts toward your grade.</p>`;
      if (last) {
        const rows = last.results.map(r => `<div class="quiz-row ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? '✓' : '✗'} ${r.title}</b> — ${r.ok ? 'Correct' : `You wrote: ${esc(r.got)}`}${r.ok ? '' : `<small>Right answer: ${r.right}<br>${r.explain}</small>`}</div>`).join('');
        bodyHtml += note(last.pct >= 75, `<b>Last attempt: ${last.score} / ${last.total} (${last.pct}%)</b> · Best: <b>${Q.best}%</b>`) + `<div class="quiz-list">${rows}</div>`;
      }
      bodyHtml += certBoxHTML();
      const startLabel = last ? 'Retake Mastery Check' : 'Start Mastery Check';
      bodyHtml += acts(btn(startLabel, 'qstart', wait ? Q.lockUntil : 0));
      $('task').innerHTML = math(bodyHtml);
      Voice.play('quiz_intro', 'quiz:intro');
      calcSync(); fitView();
      return;
    }

    const it = cur.items[cur.i], ans = cur.answers[cur.i] || {};
    A.ui.draft = it.type === 'calc' ? (ans.value || '') : '';
    const typed = !it.calc || !window.Desmos;
    let qHtml = `<div class="count"><span>Question ${cur.i + 1} of ${cur.items.length}</span><button type="button" data-do="say">Read to me</button></div>`;
    qHtml += `<h2>${it.title}</h2><div id="say"><p class="quiz-ctx">${it.context}</p><p class="say">${it.ask}</p></div>`;
    if (it.type === 'choice') {
      qHtml += `<div class="pick">${it.options.map(([k, txt]) => `<button type="button" data-do="qpick" data-v="${k}" aria-pressed="${ans.choice === k}">${txt}</button>`).join('')}</div>`;
    } else {
      qHtml += `<span class="formula">${it.formula}</span><label class="ans"><span class="sym">${it.sym} =</span><input id="answer" type="text" inputmode="text" autocomplete="off" value="${esc(A.ui.draft)}" ${typed ? '' : 'readonly placeholder="calculator"'} aria-label="Your answer"><span class="unit">${it.unit}</span></label>`;
    }
    const isLast = cur.i + 1 === cur.items.length;
    qHtml += uiNote() + `<div class="acts">${cur.i > 0 ? '<button type="button" class="btn2" data-do="qback">Back</button>' : ''}${btn(isLast ? 'Submit Check' : 'Next', 'qnext')}</div>`;
    $('task').innerHTML = math(qHtml);
    const inp = $('answer');
    if (inp && !inp.readOnly) inp.addEventListener('input', () => { A.ui.draft = inp.value; cur.answers[cur.i] = { value: inp.value, work: A.ui.work || null }; A.save(); });
    calcSync(); fitView();
  }
  function quizAction(act, v, btnEl) {
    const Q = A.st.quiz;
    if (act === 'cert') return downloadCert(btnEl);
    if (act === 'qstart') {
      if (Q.lockUntil && Q.lockUntil > Date.now()) return;
      const items = RC.buildQuiz(A.st.tier);
      Q.cur = { items, answers: items.map(() => null), i: 0, startedAt: Date.now() };
      A.ui.note = null; A.ui.draft = ''; A.ui.work = null; calcClear(); A.save(); return renderQuiz();
    }
    const cur = Q.cur; if (!cur) return;
    const it = cur.items[cur.i];
    if (act === 'qpick') { cur.answers[cur.i] = { choice: v }; A.ui.note = null; A.save(); return renderQuiz(); }
    if (act === 'qback') { if (cur.i > 0) { cur.i--; A.ui.note = null; calcClear(); renderQuiz(); } return; }
    if (act === 'qnext') {
      if (it.type === 'choice') { if (!(cur.answers[cur.i] && cur.answers[cur.i].choice)) { A.ui.note = { msg: 'Pick an answer first.' }; return renderQuiz(); } }
      else {
        if (A.ui.draft !== '') cur.answers[cur.i] = { value: A.ui.draft, work: A.ui.work || null };
        const val = cur.answers[cur.i] && RC.parseNum(cur.answers[cur.i].value);
        if (val === null) { A.ui.note = { msg: 'Enter an answer first.' }; return renderQuiz(); }
      }
      A.ui.note = null;
      if (cur.i + 1 < cur.items.length) { cur.i++; calcClear(); A.save(); return renderQuiz(); }
      const res = RC.gradeQuiz(cur.items, cur.answers);
      res.mistakes.forEach(m => { A.st.mistakes[m] = (A.st.mistakes[m] || 0) + 1; });
      Q.attempts.push({ n: Q.attempts.length + 1, score: res.score, total: res.total, pct: res.percent, at: Date.now(), skills: res.skills });
      Q.best = Math.max(Q.best || 0, res.percent);
      Q.last = res;
      if (Q.best >= (Site.certPercent || 75)) A.st.parts.quiz.done = true;
      Q.lockUntil = res.score < res.total ? readUntil(8) : 0;
      Q.cur = null;
      updateCert(); calcClear(); audio.play(res.percent >= 75 ? 'gate' : 'bad'); A.save(true); renderQuiz();
    }
  }

  function render(keepRun) {
    if (!A.free && A.st && A.st.cur === 'quiz') return renderQuiz();
    renderParts(); updateScorePill();
    if (!page()) return doneCard(); renderStage(keepRun); renderTask();
  }

  // ---------- Free lab ----------
  function openFree() {
    Voice.stop();
    A.free = A.free || { m: 1, e: 1, t: 2, v0: 0, forever: false }; body.dataset.screen = 'lab'; S.title = false; $('btnMenu').textContent = A.st ? 'Back to my lab' : 'Menu'; if (A.st) renderParts(); else $('parts').innerHTML = '';
    if ($('hud2')) $('hud2').remove(); $('fig').hidden = $('board').hidden = true; calcSync(); S.visible = true; rail.calm(); freeReset();
  }
  const freeRun = () => { const o = A.free; return RC.makeRun({ m: o.m, engines: o.e, burn: o.forever ? Infinity : o.t, v0: o.v0 }); };
  function freeReset() {
    const o = A.free; show([{ m: o.m, engines: o.e, run: freeRun(), t: 0, idle: true }]);
    $('hud').innerHTML = massIns(o.m) + pushIns(o.e) + timerIns() + speedIns(0);
    $('ctl').innerHTML = slider('fm', 'Mass', { min: 1, max: 10, step: 1, v: o.m, show: v => `${v} kg` }) + slider('fe', 'Engines', { min: 1, max: 5, step: 1, v: o.e, show: v => `${v}` }) + slider('ft', 'Burn time', { min: .5, max: 10, step: .5, v: o.t, show: secs, off: o.forever }) + slider('fv', 'Start at', { min: -10, max: 10, step: 1, v: o.v0, show: v => `${f(+v)} m/s` });
    $('table').innerHTML = `<div class="freebtns"><label><input type="checkbox" id="ff" ${o.forever ? 'checked' : ''}> Engines never stop</label><button type="button" id="btnGo" data-do="launch">Launch</button><div class="two"><button type="button" class="alt" data-do="pause" disabled id="btnPause">Pause</button><button type="button" class="alt" data-do="reset">Reset</button></div></div>`;
    const set = (k, again) => v => { A.free[k] = v; const a = A.sim.actors[0]; a.m = A.free.m; a.engines = A.free.e; a.run = freeRun(); $('hud').innerHTML = massIns(A.free.m) + pushIns(A.free.e) + timerIns() + speedIns(0); live(); freeCharts(); if (again) freeReset(); };
    bindSlider('fm', v => `${v} kg`, set('m')); bindSlider('fe', v => `${v}`, set('e')); bindSlider('ft', secs, set('t')); bindSlider('fv', v => `${f(+v)} m/s`, set('v0')); $('ff').onchange = e => { A.free.forever = e.target.checked; freeReset(); };
    freeCard(); fitView(); live();
  }
  const ideaHTML = () => (Site.ideas.length ? `<div class="idea"><p><b>Try this:</b> <span id="idea">${Site.ideas[A.free.idea || 0]}</span></p><button type="button" class="more" data-do="idea">Show another idea</button></div>` : '');
  function freeCard() {
    $('task').innerHTML = math(`<div class="count"><span>${Site.freeName}</span></div>${ideaHTML()}<h2>Impulse = change in momentum</h2><div class="read"><div><span>Impulse so far, F_net × t</span><b id="rJ"></b></div><div><span>Change in momentum</span><b id="rD"></b></div><div><span>Momentum, m × v</span><b id="rP"></b></div><div><span>Net force now</span><b id="rF"></b></div></div><div class="chart" id="cF"></div><div class="chart" id="cV"></div>`); freeCharts();
  }
  function freeCharts() {
    const a = A.sim && A.sim.actors[0]; if (!a || !$('rJ')) return; const s = a.run.at(a.t), z = v => (Math.abs(v) < .005 ? 0 : v).toFixed(1).replace('-', '−');
    $('rJ').textContent = `${z(s.J)} N·s`; $('rD').textContent = `${z(a.m * (s.v - a.run.v0))} kg·m/s`; $('rP').textContent = `${z(a.m * s.v)} kg·m/s`; $('rF').textContent = `${z(a.idle ? 0 : s.F)} N`;
    $('cF').innerHTML = Graph.live(a.run, Math.max(a.t, 1e-6), 'F', 'force (N)', 'f'); $('cV').innerHTML = Graph.live(a.run, Math.max(a.t, 1e-6), 'v', 'velocity (m/s)', 'v');
  }
  const freeDo = { launch() { const o = A.free; play([{ m: o.m, engines: o.e, run: freeRun() }], { stopAt: 60 }); ['fm', 'fe', 'ft', 'fv', 'ff', 'btnGo'].forEach(i => { $(i).disabled = true; }); $('btnPause').disabled = false; }, pause() { A.sim.playing = !A.sim.playing; $('btnPause').textContent = A.sim.playing ? 'Pause' : 'Resume'; }, reset() { freeReset(); }, idea() { A.free.idea = ((A.free.idea || 0) + 1) % Site.ideas.length; $('idea').textContent = Site.ideas[A.free.idea]; } };

  // ---------- Calculator: answers come from real work on the calculator ----------
  let desmos = null;
  function calcQ() {
    if (A.free || !A.st) return null;
    if (A.st.cur === 'quiz') {
      const cur = A.st.quiz && A.st.quiz.cur;
      if (!cur) return null;
      const it = cur.items[cur.i];
      return it && it.type === 'calc' ? it : null;
    }
    if (!page()) return null;
    const pg = page(), k = K[pg.kind], d = D(), q = k.q ? k.q(pg, d) : null, s = pg.kind === 'trial' ? d.ask || {} : d;
    return q && q.calc && !s.ok && !s.bad ? q : null;
  }
  function calcSync() {
    const on = !!(calcQ() && window.Desmos); $('calc').hidden = !on; if (body.classList.contains('calcing') !== on) { body.classList.toggle('calcing', on); fitView(); if (!$('board').hidden && A.drawBoard) A.drawBoard(); } if (!on) return;
    if (!desmos) desmos = window.Desmos.ScientificCalculator($('calcHost'), { degreeMode: true, invertedColors: root.classList.contains('theme-dark'), settingsMenu: false }); else if (desmos.resize) desmos.resize();
  }
  const calcSay = m => { $('calcMsg').hidden = !m; $('calcMsg').textContent = m || ''; };
  function calcClear() { if (desmos && desmos.setBlank) desmos.setBlank(); calcSay(''); }
  $('btnUse').onclick = () => {
    const q = calcQ(); if (!q || !desmos) return; const list = ((desmos.getState().expressions || {}).list || []).filter(x => x && x.latex); if (!list.length) return calcSay('Type your calculation into the calculator first.');
    let prev = null; const lines = list.map(x => { const p = window.Engine.parseCalc(x.latex, true, prev); if (p) prev = p; return p; }); if (!lines[lines.length - 1]) return calcSay('The calculator line is not finished. Check it and try again.');
    const r = RC.chainWork(lines), bad = RC.workProblem(r, q.needs); if (bad) return calcSay(bad); calcSay(''); A.ui.draft = String(Number(r.value.toFixed(3))); A.ui.work = list.map(x => x.latex).join(' ; '); A.ui.note = null;
    if (A.st.cur === 'quiz' && A.st.quiz && A.st.quiz.cur) { A.st.quiz.cur.answers[A.st.quiz.cur.i] = { value: A.ui.draft, work: A.ui.work }; A.save(); return renderQuiz(); }
    renderTask();
  };
  addEventListener('load', () => { if (A.st && !A.free && body.dataset.screen === 'lab' && page()) renderTask(); });

  // ---------- Voice replay / read aloud ----------
  function speak() {
    const clip = clipForCurrentStep();
    if (clip && Voice.replay()) return;
    if (clip && Voice.play(clip.id, clip.key, true)) return;
    const e = $('say'), fm = document.querySelector('#task .formula'); if (!e || !window.speechSynthesis) return; speechSynthesis.cancel();
    const docLang = (document.documentElement.lang || 'en').trim();
    let t = `${e.innerText}. ${fm ? fm.innerText.replace(/\s+/g, ' ') : ''}`;
    if (docLang.toLowerCase().startsWith('en')) {
      t = t.replace(/kg·m\/s/g, 'kilogram meters per second').replace(/N·s/g, 'newton seconds').replace(/m\/s/g, 'meters per second').replace(/(\d)\s*kg\b/g, '$1 kilograms').replace(/(\d)\s*N\b/g, '$1 newtons').replace(/F\s*net/g, 'net force').replace(/−(?=\d)/g, 'negative ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/−/g, ' minus ').replace(/–/g, ' ');
    }
    const u = new SpeechSynthesisUtterance(t);
    u.lang = docLang;
    speechSynthesis.speak(u);
  }

  // ---------- Buttons ----------
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-part]'); if (p) { audio.play('tick'); return openPart(p.dataset.part); }
    const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const act = b.dataset.do; audio.start();
    if (A.free) { if (freeDo[act]) freeDo[act](); return; }
    if (act === 'free') return openFree(); if (act === 'say') return speak();
    if (act === 'cert' || act === 'qstart' || act === 'qpick' || act === 'qback' || act === 'qnext') return quizAction(act, b.dataset.v, b);
    if (act === 'back') { audio.play('tick'); return go(Math.max(0, Math.min(part().i, pages().length) - 1)); }
    const pg = page(), k = pg && K[pg.kind]; if (!k) return;
    if (act === 'next') { audio.play('tick'); return go(part().i + 1); } if (act === 'hint') { A.ui.hints++; return renderTask(); }
    if (act === 'check') k.check(pg, D()); if (act === 'launch') k.launch(pg, D()); if (act === 'guess') k.guess(b.dataset.v); if (act === 'new') k.again(pg);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#answer, [data-rec]')) { const b = document.querySelector('[data-do=check]'); if (b && !b.disabled) b.click(); } });

  // ---------- Menu ----------
  let choice = null;
  function menu() {
    Voice.stop();
    A.free = null; body.dataset.screen = 'menu'; audio.thrust(0); if (window.speechSynthesis) speechSynthesis.cancel(); if ($('hud2')) $('hud2').remove(); S.visible = true; S.title = true; rail.calm(); show([{ m: 5, engines: 4, x: 0, v: 7, idle: true }]);
    const saved = loadSaved(); $('resume').hidden = !saved; $('pickPeriod').hidden = !!saved; fitView();
  }
  function start(st) { A.st = st; A.free = null; body.dataset.screen = 'lab'; S.title = false; $('btnMenu').textContent = 'Menu'; if (part().i > pages().length) part().i = 0; if (preview) sample(); freshUi(); A.save(); render(); }
  const newFor = c => L.newState(c.period === undefined ? null : c.period, c.tier), choiceOf = tier => Site.choices.find(c => c.tier === tier), begin = () => { audio.start(); start(newFor(choice)); };
  $('periods').innerHTML = Site.choices.map((c, i) => `<button type="button" aria-pressed="false" data-p="${i}">${c.label}${c.about ? `<small>${c.about}</small>` : ''}</button>`).join('');
  $('periods').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; choice = Site.choices[+b.dataset.p]; if (!$('btnStart')) return begin(); document.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('btnStart').disabled = false; };
  if ($('btnStart')) $('btnStart').onclick = begin;
  $('btnResume').onclick = () => { audio.start(); start(loadSaved()); };
  $('btnFresh').onclick = () => { $('resume').hidden = true; $('pickPeriod').hidden = false; };
  $('btnFree').onclick = () => { audio.start(); A.st = null; openFree(); };
  $('btnMenu').onclick = () => { if (A.free && A.st) { A.free = null; $('btnMenu').textContent = 'Menu'; return render(); } menu(); };
  $('btnAbout').onclick = () => $('about').showModal();
  const paint = () => { const n = root.classList.contains('theme-dark'); rail.theme(n ? 'night' : 'day'); $('btn-theme-toggle').textContent = n ? 'Day' : 'Night'; $('btn-projector-mode').setAttribute('aria-pressed', root.classList.contains('projector')); $('btnSound').textContent = audio.on ? 'Sound off' : 'Sound on'; if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: n }); fitView(); };
  $('btn-theme-toggle').onclick = () => { store.set('rcl_theme', root.classList.toggle('theme-dark') ? 'dark' : 'light'); paint(); };
  $('btn-projector-mode').onclick = () => { store.set('rcl_projector', root.classList.toggle('projector') ? 'on' : 'off'); paint(); };
  $('btnSound').onclick = () => { audio.toggle(); paint(); };
  if ($('voiceSel')) {
    $('voiceSel').value = Voice.get();
    Voice.onChange(v => { if ($('voiceSel')) $('voiceSel').value = v; });
    $('voiceSel').onchange = e => {
      const v = Voice.set(e.target.value);
      if (v !== 'off') {
        const clip = clipForCurrentStep();
        if (clip) Voice.play(clip.id, clip.key, true);
      }
    };
  }
  if ($('viewSel')) $('viewSel').onchange = e => start(newFor(choiceOf(e.target.value)));

  function bootCloud({ state, cloud, profile }) {
    A.cloud = cloud; A.profile = profile;
    if (profile.teacher || profile.preview) {
      if ($('viewWrap')) $('viewWrap').hidden = false;
      if ($('viewSel')) $('viewSel').value = state.tier || 'cp';
    }
    if ($('saveIndicator')) $('saveIndicator').hidden = false;
    start(state);
    updateScorePill();
  }
  paint();
  if (Site.graded) {
    S.title = true; show([{ m: 5, engines: 4, x: 0, v: 7, idle: true }]); fitView();
  } else if (preview) { const t = L.TIERS.includes(params.get('view')) ? params.get('view') : 'conceptual'; $('viewWrap').hidden = false; $('viewSel').value = t; start(newFor(choiceOf(t))); } else menu();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitView);
  window.RCLab = { A, rail, page, D, go, tick, bootCloud };
})();
