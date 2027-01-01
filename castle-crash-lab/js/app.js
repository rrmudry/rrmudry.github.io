// Castle Crash Lab — pages, controls, running the crash, checking answers and saving on this device.
(function () {
  const CC = window.CC, L = window.Lesson, Site = window.Site, Graph = window.Graph, $ = id => document.getElementById(id), root = document.documentElement, body = document.body;
  const f = v => CC.fmt(v), KEY = Site.saveKey, params = new URLSearchParams(location.search);
  const preview = Site.preview && (params.has('preview') || L.TIERS.includes(params.get('view')));
  const readUntil = seconds => Date.now() + (Site.readTime ? seconds * 1000 : 0);
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };
  const audio = window.createYardAudio();
  const Voice = window.Voice || { get: () => 'off', set: () => 'off', play: () => false, stop: () => {}, replay: () => false };
  const A = { st: null, ui: {}, sim: null, free: null, preview, cloud: null, profile: null };
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Real subscripts, and numbers that never wrap away from their units. Only text between tags is changed.
  const math = s => String(s).split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/\b([Fvptx])_(net|[012f])\b/g, '$1<sub>$2</sub>').replace(/(\d) (?=(?:kg|m\/s|N·s|N|s|seconds?)(?![A-Za-z]))/g, '$1\u00a0').replace(/ ([=×÷−+]) /g, '\u00a0$1\u00a0')).join('');
  const stack = right => { const [sym, ...steps] = right.split(' = '); return `<span class="stack">${steps.map((s, i) => `<span>${i ? '' : sym}</span><span>=</span><span>${s}</span>`).join('')}</span>`; };
  const stacks = (...r) => r.filter(Boolean).map(stack).join('');

  // ---------- The castle yard ----------
  $('replay').onclick = e => { const b = e.target.closest('button'); if (b) { audio.start(); replay(b.dataset.slow === '1'); } };
  const hooks = { frame: dt => tick(dt) };
  let yard = null;
  if (!params.has('flat')) try { yard = window.createYard && window.createYard($('stage'), hooks); } catch (e) { console.error(e); }
  if (!yard) { const c = $('stage'), n = c.cloneNode(); c.replaceWith(n); yard = window.createYard2d(n, hooks); }
  const S = yard.S;
  function fitView() {
    if (body.dataset.screen === 'menu') { const wide = innerWidth > 900; S.inset = { l: wide ? $('menu').getBoundingClientRect().width * .8 : 0, r: 0, t: 0, b: wide ? 0 : innerHeight * .45 }; return; }
    const d = $('dock').getBoundingClientRect(), side = $('side').getBoundingClientRect(), top = $('top').getBoundingClientRect().bottom;
    S.inset = innerWidth > 900 ? { l: 0, r: innerWidth - ($('calc').hidden ? side : $('calc').getBoundingClientRect()).left, t: S.actors.length > 1 || $('board').hidden === false ? top : Math.max(top, $('hud').getBoundingClientRect().bottom), b: innerHeight - d.top } : { l: 0, r: 0, t: top, b: innerHeight * .44 };
    const h2 = $('hud2'); if (h2) h2.style.top = `${S.inset.t + (innerHeight - S.inset.t - S.inset.b) / 2 + 8}px`;
  }
  addEventListener('resize', fitView);

  // ---------- Running a crash ----------
  // Time 0 is first contact. A crash plays at its real speed. Afterward it can be replayed at that speed or in slow motion, 8 times
  // slower (4 times for a very long one). The clock always shows real seconds.
  // sim: { actors, playing, T (longest crash), read, slow, again (this is a replay), done() }
  const TAIL = 2, slowBy = s => (s.T > 0.85 ? 4 : 8), rate = s => { const t = s.actors[0].t; return s.slow && t > -.08 && t < s.T + .5 ? 1 / slowBy(s) : 1; };
  const actor = (run, kind, o) => Object.assign({ m: run.m, run, kind: kind === 'stone' ? null : kind, depth: run.deep * 1.2, pop: run.peak / run.m > 50, t: 0, idle: true }, o);
  const simOf = actors => ({ actors, playing: false, read: false, T: Math.max(...actors.map(a => a.run.T)) });
  function show(actors) { A.sim = simOf(actors); S.actors = actors; replayBar(); }
  function play(actors, o = {}) { const t = Math.max(...actors.map(yard.startOf)); actors.forEach(a => { a.t = t; a.late = 0; a.idle = false; }); A.sim = Object.assign(simOf(actors), { playing: true, hit: false }, o); S.actors = actors; audio.start(); replayBar(); }
  function after(actors) { show(actors); A.sim.read = true; actors.forEach(a => { a.idle = false; a.t = A.sim.T + TAIL; a.late = 60; }); replayBar(); }
  // Replays start just before contact. They never call done(), so nothing is recorded twice.
  function replay(slow) { const s = A.sim; if (!s || s.playing || !s.read) return; play(s.actors, { again: true, slow, read: true, mission: s.mission }); const t = Math.max(-.5, ...s.actors.map(yard.startOf)); s.actors.forEach(a => { a.t = t; }); }
  function replayBar() { const s = A.sim; $('replay').hidden = !(s && s.read && !s.playing && !S.title && S.visible); }
  function titleCrash() { const a = actor(CC.makeCrash({ m: 120, v0: 5, T: .6 }), 'straw'); show([a]); a.idle = false; a.t = yard.startOf(a) - 1; }
  let clock = 0;
  function tick(dt) {
    const s = A.sim; if (!s) return; const a = s.actors[0];
    if (S.title) { a.t += dt; if (a.t > s.T + 3) a.t = yard.startOf(a) - 1; return; }
    if (!s.playing) { audio.roll(0); s.actors.forEach(q => { if (!q.idle) q.late = Math.min(60, (q.late || 0) + dt); }); return; }
    const step = dt * rate(s); s.actors.forEach(q => { q.t += step; });
    audio.roll(Math.abs(a.run.at(a.t).v)); if (!s.hit && a.t >= 0) { s.hit = true; audio.crash(Math.max(...s.actors.map(q => q.run.peak / q.m))); }
    live(); clock += dt; if (clock > .05) { clock = 0; drawFig(); if (A.free) freeRead(); }
    if (!s.read && a.t >= s.T + .45) { s.read = true; drawFig(); if (s.done) s.done(); }
    if (a.t >= s.T + TAIL) { s.playing = false; drawFig(); live(); replayBar(); if (A.free) freeRead(); }
  }

  // ---------- Instruments ----------
  const ins = (label, val, cls = '', id = '') => `<div class="ins ${cls}"><span>${label}</span><b ${id ? `id="${id}"` : ''}>${val}</b></div>`;
  const massIns = m => ins('Mass', `${f(m)} kg`), speedIns = v => ins('Speed before crash', `${f(v)} m/s`, 'v'), forceIns = (i = 0, look, who = '') => ins(who ? `${who} force` : 'Force sensor', '', `f ${look ? 'look' : ''}`, `h-f${i}`), timeIns = (i = 0, look, who = '') => ins(who ? `${who} timer` : 'Stopping timer', '', look ? 'look' : '', `h-t${i}`), slowIns = () => '<div class="ins slow" id="h-slow" hidden><span>Slow motion</span><b></b></div>';
  function live() {
    const s = A.sim; if (!s) return;
    s.actors.forEach((a, i) => { const e = $(`h-f${i}`), t = $(`h-t${i}`), over = !a.idle && a.t >= a.run.T; if (e) e.textContent = `${f(CC.round(over ? a.run.peak : a.idle ? 0 : a.run.at(a.t).F, 0))} N`; if (t) t.textContent = `${(a.idle ? 0 : Math.min(Math.max(a.t, 0), a.run.T)).toFixed(2)} s`; });
    const b = $('h-slow'); if (b) { b.hidden = !(s.playing && rate(s) < 1); b.lastChild.textContent = `${slowBy(s)} times slower`; }
  }
  // The crash sensor over the scene. A.fig: { runs(), o } or null
  function drawFig() { if (!A.fig || $('fig').hidden) return; const a = A.sim && A.sim.actors[0]; if (a) $('fig').innerHTML = Graph.sensor([{ run: A.fig.full || a.run, t: A.fig.full ? 9 : a.idle ? 0 : Math.max(0, a.t) }], A.fig.limit && !a.idle ? Object.assign({}, A.fig, { yMax: Math.max(A.fig.yMax, Graph.nice(a.run.peak)) }) : A.fig); }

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
    if (id === 'quiz') return A.st.parts.save.done || (A.st.quiz && A.st.quiz.attempts.length > 0);
    return A.st.parts[L.PARTS[i - 1].id].done;
  };
  const freshUi = () => { A.ui = { draft: '', work: null, note: null, hints: A.st.tier === 'conceptual' ? 1 : 0, rec: {}, b: null, T: 0.1 }; calcClear(); };
  function go(i) { const p = part(); p.i = i; p.far = Math.max(p.far, Math.min(i, pages().length)); if (i >= pages().length) p.done = true; freshUi(); A.save(); render(); }
  function openPart(id) { if (!open(id)) return; A.free = null; A.st.cur = id; if (preview || Site.anyPart) sample(); if (part().i >= pages().length) part().i = 0; freshUi(); A.save(); render(); }
  // Fill in honest sample data for anything skipped, so later parts can be opened directly. Data already collected is kept.
  function sample() {
    const s = A.st, i = L.PARTS.findIndex(p => p.id === s.cur);
    if ((i > 0 || (preview && part().i > 1)) && s.duel.Fs === undefined) { const a = duelRow('stone'), b = duelRow('feathers'); Object.assign(s.duel, { Fs: a.F, Ff: b.F, ts: a.t, tf: b.t, Js: a.J, Jf: b.J }); }
    if (i > 1) { if (s.table.length < CC.TRIALS) s.sampled = true; CC.sampleTable(s.rig).forEach(r => { if (s.table.length < CC.TRIALS && !s.table.some(x => x.b === r.b)) s.table.push(r); }); if (!s.pts && s.tier === 'honors' && (preview || i > 2)) { const at = b => s.table.findIndex(r => r.b === b) + 1; s.pts = [at('feathers'), at('planks')]; } }
  }
  const duelRow = id => CC.rowOf(A.st.duel, id), duelCarts = () => ['stone', 'feathers'].map(id => actor(CC.crash(A.st.duel, id), id));
  const rigCart = id => actor(CC.crash(A.st.rig, id || 'stone'), id || 'stone'), points = () => A.st.table.map((r, i) => L.point(A.st, i + 1));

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
      ${s.ok ? note(true, `<b>Correct.</b> ${q.okMsg || ''}${q.right ? stacks(...[].concat(q.right)) : ''}${s.ok && o.after || ''}`) : s.bad ? note(false, s.bad) : uiNote()}
      ${s.ok ? acts(btn('Next', 'next')) : s.bad ? acts(btn('Try new numbers', 'new', s.until), true) : acts(btn('Check', 'check', s.until)) + hintsHTML(q.hints)}`;
  }
  function checkAsk(q, s, key, onOk) {
    if (s.ok || s.bad || (s.until || 0) > Date.now()) return;
    const r = CC.grade(q, A.ui.draft); if (r.mistake === 'blank') { A.ui.note = { msg: r.msg }; return renderTask(); }
    tried(key, r); s.miss = (s.miss || 0) + (r.ok ? 0 : 1);
    if (r.ok) { s.ok = true; s.val = r.v; if (A.ui.work) s.work = A.ui.work; A.ui.note = null; audio.play('good'); if (onOk) onOk(); }
    else { audio.play('bad'); s.until = readUntil(r.retry ? Math.min(12, 2 + 2 * s.miss) : 7); if (r.retry) A.ui.note = { msg: r.msg }; else { s.val = CC.parseNum(A.ui.draft); s.bad = `${r.msg}${stacks(...[].concat(q.right))}`; } if (A.ui.hints < 1) A.ui.hints = 1; }
    A.ui.draft = ''; A.ui.work = null; calcClear(); A.save(); render();
  }

  // ---------- Controls ----------
  const slider = (id, label, o) => `<div class="row"><label for="${id}">${label}</label><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.v}" ${o.off ? 'disabled' : ''}><output id="${id}-o">${o.show(o.v)}</output></div>`;
  const secs2 = v => `${Number(v).toFixed(2)} s`, goBtn = (off, label = 'Launch') => `<button type="button" id="btnGo" data-do="launch" ${off ? 'disabled' : ''}>${label}</button>`;
  const bindSlider = (id, show, set) => { const e = $(id); if (e) e.addEventListener('input', () => { $(`${id}-o`).textContent = show(e.value); set(+e.value); }); };

  // ---------- Data tables ----------
  function tableHTML() {
    const s = A.st, cell = v => (v === undefined || v === null ? '' : f(v));
    if (s.cur === 'first') { const d = s.duel, r = (h, a, b) => `<tr><th>${h}</th><td>${cell(a)}</td><td>${cell(b)}</td></tr>`; return `<table><caption>Your data: ${f(d.m)} kg carts at ${f(d.v)} m/s</caption><tr><th>Barrier</th><th>Stone</th><th>Feathers</th></tr>${r('force (N)', d.Fs, d.Ff)}${r('stop time (s)', d.ts, d.tf)}${r('impulse (N·s)', d.Js, d.Jf)}</table>`; }
    const pg = page(), now = pg && (pg.kind === 'trial' || pg.kind === 'plot') ? pg.n - 1 : -1, cols = [...Array(CC.TRIALS).keys()], d = pg ? D() : {}, h = s.tier === 'honors' && s.cur === 'graph';
    const colsOn = new Set(), idxOf = id => s.table.findIndex(x => x && x.b === id);
    let rowSpot = null, spot = null;
    if (now >= 0) colsOn.add(now);
    if (pg) {
      if (pg.id === 'g_same' || (pg.id === 'g_p' && s.tier === 'cp')) rowSpot = { key: 'J', tag: d.ok ? 'SAME!' : 'LOOK', ok: !!d.ok };
      else if (pg.id === 'g_2') { const a = idxOf('planks'), b = idxOf('barrels'); if (a >= 0) colsOn.add(a); if (b >= 0) colsOn.add(b); }
      else if (pg.id === 'g_3') { const a = idxOf('barrels'), b = idxOf('feathers'); if (a >= 0) colsOn.add(a); if (b >= 0) colsOn.add(b); }
      else if (pg.id === 'g_pred' && s.tier === 'conceptual') { const b = idxOf('barrels'); if (b >= 0) { colsOn.add(b); spot = { col: b, key: 'F', tag: 'USE F', ok: false }; } }
      else if (pg.id === 'g_slope' && s.pts) { s.pts.forEach(p => colsOn.add(p - 1)); }
    }
    const row = i => s.table[i] || (i === now && d.step ? { b: d.b, t: d.tOk, F: d.FOk } : {});
    const thCls = i => (colsOn.has(i) ? ' class="now"' : '');
    const rows = [
      ['t', 'stop time (s)', r => r.t],
      ...(h ? [['inv', '1/Δt (1/s)', r => r.t && CC.round(1 / r.t)]] : []),
      ['F', 'force (N)', r => r.F],
      ['J', 'impulse (N·s)', r => r.J]
    ];
    const tdHtml = (i, key, val) => {
      const hitCell = spot && spot.col === i && spot.key === key;
      const hitRow = rowSpot && rowSpot.key === key;
      const cls = (hitCell || hitRow) ? `cell-spot${(hitCell ? spot.ok : rowSpot.ok) ? ' ok' : ''}` : (colsOn.has(i) ? 'now' : '');
      const tag = hitCell ? `<span class="spot-tag">${spot.tag}</span>` : '';
      return `<td${cls ? ` class="${cls}"` : ''}>${cell(val)}${tag}</td>`;
    };
    return `<table class="${h ? 'tall' : ''}"><caption>${f(s.rig.m)} kg cart at ${f(s.rig.v)} m/s${s.sampled && !preview ? '. Skipped trials are filled in.' : ''}</caption><tr><th>Trial</th>${cols.map(i => `<th${thCls(i)}>${i + 1}${row(i).b ? `<small>${CC.barrier(row(i).b).short}</small>` : ''}</th>`).join('')}</tr>${rows.map(([key, n, get]) => {
      const rh = rowSpot && rowSpot.key === key ? `<span class="spot-tag">${rowSpot.tag}</span>` : '';
      return `<tr><th${rowSpot && rowSpot.key === key ? ` class="cell-spot${rowSpot.ok ? ' ok' : ''}"` : ''}>${n}${rh}</th>${cols.map(i => tdHtml(i, key, get(row(i)))).join('')}</tr>`;
    }).join('')}</table>`;
  }

  // ---------- Page kinds ----------
  const GUESS = [['stone', 'The cart that hits the stone wall.'], ['feathers', 'The cart that hits the feather beds.'], ['same', 'Both carts feel the same force.']];
  const recBox = (k, sym, unit, over) => `<label class="ans"><span class="sym">${sym}</span><input data-rec="${k}" type="text" autocomplete="off" value="${esc(over !== undefined ? f(over) : A.ui.rec[k])}" ${over !== undefined ? 'disabled' : ''}><span class="unit">${unit}</span></label>`;
  const figFor = c => ({ yMax: Graph.nice(c.m * c.v / CC.WALL_T) });
  // Check several readings at once: [key, value, 'F' or 't', the other reading, name]
  function checkAll(list, key) { for (const [k, want, kind, other, name] of list) { const r = CC.checkReading(A.ui.rec[k], want, kind, { other }); if (!r.ok) { if (!r.retry) { tried(key, r); audio.play('bad'); } A.ui.note = { msg: `<b>${name}:</b> ${r.msg}` }; renderTask(); return false; } } tried(key, { ok: true }); A.ui.note = null; audio.play('good'); return true; }
  const K = {
    predict: {
      stage(pg, d) { return { actors: duelCarts(), coast: d.ran, hud: forceIns(0, false, 'Stone wall') + slowIns(), hud2: forceIns(1, false, 'Feather beds'), ctl: `<span class="lock loud">Both carts: ${f(A.st.duel.m)} kg, moving at ${f(A.st.duel.v)} m/s</span>${d.ran ? '' : goBtn(!d.guess || (A.sim && A.sim.playing), 'Crash both carts')}` }; },
      task: (pg, d) => `<h2>Which cart will feel the bigger force?</h2><div id="say"><p class="say">Two carts are the same. Each one carries a straw dummy in armor. One hits a stone wall. The other hits a stack of feather beds.</p></div>
        <div class="pick">${GUESS.map(([k, t]) => `<button type="button" data-do="guess" data-v="${k}" aria-pressed="${d.guess === k}" ${d.ran ? 'disabled' : ''}>${t}</button>`).join('')}</div>
        ${d.ran ? note(true, `${d.guess === 'stone' ? '<b>You predicted it.</b>' : 'Your prediction was different, and that is fine.'} The stone wall pushed much harder. Next, find out why.`) + acts(btn('Next', 'next')) : `<p>${d.guess ? 'Now crash both carts and watch the force sensors.' : 'Make a prediction. It is not graded.'}</p>`}`,
      guess(v) { D().guess = v; A.save(); render(); }, launch() { play(duelCarts(), { done: () => { D().ran = true; A.save(); render(true); } }); renderCtl(); }
    },
    read: {
      stage(pg) { const F = pg.what === 'F'; return { actors: duelCarts(), coast: true, hud: forceIns(0, F, 'Stone wall') + timeIns(0, !F, 'Stone wall'), hud2: forceIns(1, F, 'Feather beds') + timeIns(1, !F, 'Feather beds'), ctl: `<span class="lock">${F ? 'Each sensor holds the force it measured during the crash.' : 'Each timer ran from first contact until the cart stopped.'}</span>` }; },
      task(pg, d) { const F = pg.what === 'F', u = A.st.duel, k = F ? ['Fs', 'Ff'] : ['ts', 'tf'];
        return `<h2>${pg.title}</h2><div id="say"><p class="say">${F ? 'Copy the <b>force</b> from each crash into your table.' : 'The <b>stopping time</b> is how long the crash lasted. Copy each one into your table.'}</p></div>${k.map((q, i) => recBox(q, i ? 'Feathers' : 'Stone', F ? 'N' : 's', d.ok ? u[q] : undefined)).join('')}
        ${d.ok ? note(true, F ? '<b>Recorded.</b>' : '<b>Recorded.</b> The feathers took much longer to stop the cart.') : uiNote()}${acts(d.ok ? btn('Next', 'next') : btn('Record', 'check'))}`; },
      check(pg, d) { const F = pg.what === 'F', a = duelRow('stone'), b = duelRow('feathers'); if (!checkAll(F ? [['Fs', a.F, 'F', a.t, 'Stone'], ['Ff', b.F, 'F', b.t, 'Feathers']] : [['ts', a.t, 't', a.F, 'Stone'], ['tf', b.t, 't', b.F, 'Feathers']], pg.id)) return; Object.assign(A.st.duel, F ? { Fs: a.F, Ff: b.F } : { ts: a.t, tf: b.t }); d.ok = true; A.save(); render(); }
    },
    ask: {
      refs(pg) {
        const r = A.st.rig, P = r.m * r.v;
        if (pg.id === 'g_pred') {
          if (A.st.tier === 'honors') return [`Your slope (Δp): <b>${f(P)} N·s</b>`, `Straw 1 ÷ Δt: <b>2.5 1/s</b>`];
          if (A.st.tier === 'conceptual') { const bar = CC.rowOf(r, 'barrels'); return [`Barrels (0.2 s): <b>${f(bar.F)} N</b>`, `Straw: <b>0.4 s (2× longer)</b>`]; }
          return [`Your impulse: <b>${f(P)} N·s</b>`, `Straw Δt: <b>0.4 s</b>`];
        }
        return [];
      },
      stage(pg, d) {
        const r = A.st.rig, u = A.st.duel;
        if (pg.view === 'duel') return { actors: duelCarts(), coast: true, hud: forceIns(0, pg.id === 'f_ja', 'Stone wall') + timeIns(0, pg.id === 'f_ja', 'Stone wall'), hud2: forceIns(1, pg.id === 'f_jb', 'Feather beds') + timeIns(1, pg.id === 'f_jb', 'Feather beds'), ctl: `<span class="lock loud">Both carts: ${f(u.m)} kg, moving at ${f(u.v)} m/s before the crash</span>` };
        const refs = K.ask.refs(pg);
        const info = { cart: `Your cart: ${f(r.m)} kg moving at ${f(r.v)} m/s before the crash`, limit: `Force limit of the armor: ${f(r.m * r.v / .5)} N` }[pg.info];
        const proof = pg.id === 'g_pred' && d.ok ? { x: CC.xOf(A.st.tier, CC.rowOf(r, 'straw')), y: CC.rowOf(r, 'straw').F, label: 'Predicted (straw)' } : null;
        return { board: true, line: pg.line, curve: pg.curve, pts: pg.pts, proof, ctl: refs.length ? refsHTML(refs) : `<span class="lock ${info ? 'loud' : ''}">${info || 'Use your table and your graph.'}</span>` };
      },
      q: pg => pg.q(A.st),
      task(pg, d) { const u = A.st.duel; return askHTML(pg.q(A.st), d, { lead: pg.lead, refs: K.ask.refs(pg), after: pg.pulses ? `<div class="chart">${Graph.sensor([{ run: CC.crash(u, 'stone'), t: 9, name: 'Stone' }, { run: CC.crash(u, 'feathers'), t: 9, cls: 'v', name: 'Feathers' }], { names: true, h: 150 })}</div>Tall and thin, or short and wide: both areas are the same. The area is the impulse.` : '' }); },
      check(pg, d) { checkAsk(pg.q(A.st), d, pg.id, () => { if (pg.id === 'f_ja') A.st.duel.Js = duelRow('stone').J; if (pg.id === 'f_jb') A.st.duel.Jf = duelRow('feathers').J; }); }
    },
    trial: {
      stage(pg, d) {
        const r = A.st.rig, go = d.step, b = go ? d.b : A.ui.b, used = A.st.table.slice(0, pg.n - 1).map(x => x.b);
        return { actors: [rigCart(b)], coast: !!go, hud: massIns(r.m) + speedIns(r.v) + forceIns(0, go === 'read') + timeIns(0, go === 'read') + slowIns(), fig: figFor(r),
          ctl: `<span class="lock">Stays the same: ${f(r.m)} kg cart at ${f(r.v)} m/s</span><div class="pads" role="group" aria-label="Barrier">${CC.TESTS.map(x => `<button type="button" data-do="pad" data-v="${x.id}" aria-pressed="${x.id === b}" ${go ? 'disabled' : ''}>${x.name}${used.includes(x.id) ? '<small>done</small>' : ''}</button>`).join('')}</div>${goBtn(!!go || !b, 'Crash the cart')}` };
      },
      pad(v) { if (A.sim && A.sim.playing) return; A.ui.b = v; A.ui.note = null; render(); },
      q: (pg, d) => (d.step === 'J' ? CC.Q.impulse({ b: d.b, t: d.tOk, F: d.FOk }) : null),
      task(pg, d) {
        const rule = CC.trialRule(A.st.tier, pg.n, A.st.table, A.ui.b);
        if (d.step === 'J' || d.step === 'done') return askHTML(CC.Q.impulse({ b: d.b, t: d.tOk, F: d.FOk }, d.step === 'done' ? { okMsg: 'It is in your table.' } : {}), d.ask || (d.ask = {}), {});
        if (d.step === 'read') return `<h2>Read the instruments</h2><div id="say"><p class="say">How long did the crash last, and how big was the force?</p></div>${recBox('t', 'Δt =', 's')}${recBox('F', 'F =', 'N')}${uiNote()}${acts(btn('Record', 'check'))}`;
        return `<h2>${pg.title}</h2><div id="say"><p class="say">${rule.say}</p><p>Then crash the cart. Watch the force and the stopping time.</p></div>${uiNote()}${acts('')}`;
      },
      launch(pg, d) {
        const b = A.ui.b, rule = CC.trialRule(A.st.tier, pg.n, A.st.table, b); if (!rule.ok) { A.ui.note = { msg: rule.why }; return renderTask(); }
        A.ui.note = null; play([rigCart(b)], { done: () => { d.b = b; d.step = 'read'; A.save(); render(true); } }); document.querySelectorAll('#ctl button').forEach(x => { x.disabled = true; }); renderTask();
      },
      check(pg, d) {
        if (d.step === 'read') { const r = CC.rowOf(A.st.rig, d.b); if (!checkAll([['t', r.t, 't', r.F, 'Stopping time'], ['F', r.F, 'F', r.t, 'Force']], `${pg.id}_r`)) return; d.tOk = r.t; d.FOk = r.F; d.step = 'J'; A.save(); return render(true); }
        checkAsk(K.trial.q(pg, d), d.ask, `${pg.id}_J`, () => { d.step = 'done'; A.st.table[pg.n - 1] = CC.rowOf(A.st.rig, d.b); A.ui.b = null; });
      }
    },
    plot: {
      stage: (pg, d) => ({ board: true, plotted: pg.n - (d.ok ? 0 : 1), ctl: '<span class="lock">Click the graph to place your point. You can also use the arrow keys and Enter.</span>', pick: d.ok ? null : p => {
        const pt = points()[pg.n - 1], r = CC.checkPlot(spec(), pt, p); tried(pg.id, r);
        if (r.ok) { d.ok = true; A.ui.note = null; A.ui.plotClip = null; audio.play('good'); Voice.play('plot_ok', `${pg.id}:ok`, true); }
        else {
          const clip = r.mistake === 'plot_y' ? (p.y > pt.y ? 'plot_high' : 'plot_low') : r.mistake === 'plot_x' ? (p.x > pt.x ? 'plot_right' : 'plot_left') : 'plot_both';
          A.ui.plotClip = clip;
          A.ui.note = { msg: r.msg }; audio.play('bad'); Voice.play(clip, `${pg.id}:miss:${Date.now()}`, true);
        }
        A.save(); if (r.ok) render(); else renderTask();
      } }),
      task: (pg, d) => `<h2>${pg.title}</h2><div id="say"><p class="say">Find Trial ${pg.n} in your table. Put its point on the graph.</p>${A.st.tier === 'honors' ? '<p>Force against time makes a curve. Graph force against <b>1 ÷ stopping time</b> and see what shape you get.</p>' : '<p>Go <b>across</b> to the stopping time. Then go <b>up</b> to the force.</p>'}</div>${d.ok ? note(true, `<b>That is the spot.</b>${pg.n === CC.TRIALS && A.st.tier !== 'honors' ? ' Look at the shape. Short stops have huge forces. Long stops have small forces.' : ''}`) : uiNote()}${acts(d.ok ? btn('Next', 'next') : '')}`
    },
    pick2: {
      stage: (pg, d) => ({ board: true, line: d.ok, pts: true, ctl: '<span class="lock">Click two of your points.</span>', pickPt: d.ok ? null : n => { let p = A.st.pts || []; p = p.includes(n) ? p.filter(x => x !== n) : p.concat(n).slice(-2); A.st.pts = p; A.ui.note = null; A.ui.plotClip = null; const P = points();
        if (p.length === 2) { p.sort((a, b) => P[a - 1].x - P[b - 1].x); if (P[p[1] - 1].x - P[p[0] - 1].x >= 4) { d.ok = true; audio.play('good'); } else { A.ui.plotClip = 'pick2_close'; A.ui.note = { msg: 'Those points are close together. Pick two that are farther apart, so the slope is easier to see.' }; Voice.play('pick2_close', `pick2:close:${Date.now()}`, true); } } A.save(); render(); } }),
      task: (pg, d) => `<h2>${pg.title}</h2><div id="say"><p class="say">Now your points make a straight line. Pick two points on it that are far apart.</p></div>${d.ok ? note(true, `<b>Good pick.</b> Trials ${A.st.pts[0]} and ${A.st.pts[1]} are far apart.`) : uiNote()}${acts(d.ok ? btn('Next', 'next') : '')}`
    },
    proof: {
      stage(pg, d) { const r = A.st.rig; return { actors: [rigCart('straw')], coast: d.ran, hud: massIns(r.m) + speedIns(r.v) + forceIns(0, d.ran) + timeIns() + slowIns(), fig: figFor(r), ctl: `<span class="lock">Your same cart, with straw bales</span>${d.ran ? '' : goBtn(false, 'Crash the cart')}` }; },
      task(pg, d) { const r = CC.rowOf(A.st.rig, 'straw'); return `<h2>${pg.title}</h2><div id="say"><p class="say">You predicted <b>${f(r.F)} N</b> for the straw bales. Crash the cart and see.</p></div>${d.ran ? note(true, `<b>Your prediction was right.</b>${stacks(`impulse = ${f(r.F)} N × ${r.t} s = ${f(r.J)} N·s`)}The same impulse again.`) + acts(btn('Next', 'next')) : acts('')}`; },
      launch(pg, d) { play([rigCart('straw')], { done: () => { d.ran = true; yard.cheer(); audio.play('win'); A.save(); render(true); } }); $('btnGo').disabled = true; }
    },
    mission: {
      m: (pg, d) => d.m || (d.m = CC.newMission(pg.gen, A.st.tier)),
      pad: { impulse: 'straw', limit: 'straw', limitB: 'straw', half: 'wool', heavy: 'barrels', findF: 'barrels', speed: 'wool', bounce: 'wool', dist: 'straw', area: 'feathers' },
      cart(m, T) { const run = CC.runOf(m, T); return actor(run, K.mission.pad[m.kind], { pop: m.limit ? run.peak > m.limit + .5 : run.peak / m.m > 50 }); },
      stage(pg, d) {
        const m = K.mission.m(pg, d), set = CC.SETUP.includes(m.kind), over = d.ok || d.bad, T = set ? (over ? d.T : A.ui.T) : m.T; let hud = '';
        if (m.limit) hud += ins('Force limit', `${f(m.limit)} N`, 'goal');
        if (m.kind === 'half') hud += ins('First crash', `${f(m.F1)} N, ${m.T1.toFixed(1)} s`) + ins('New stopping time', `${m.T.toFixed(1)} s`, 'goal'); if (m.kind === 'heavy') hud += ins('First cart', `${m.m1} kg, ${f(m.F1)} N`);
        hud += m.kind === 'heavy' ? ins('This cart', `${m.m} kg`, 'goal') : massIns(m.m); if (!['speed', 'area'].includes(m.kind)) hud += speedIns(m.v);
        if (set && A.st.tier === 'conceptual') hud += ins('Momentum', `${m.m * m.v} kg·m/s`); if (m.back) hud += ins('Bounces back at', `${m.back} m/s`, 'v'); if (m.kind === 'speed') hud += ins('Force sensor', `${f(m.F)} N`, 'f');
        if (['findF', 'speed', 'bounce', 'heavy'].includes(m.kind)) hud += ins('Stopping time', `${f(m.T)} s`); if (m.kind === 'dist') hud += ins('Barrier crushes', `${f(m.d)} m`);
        if (set) hud += forceIns() + timeIns() + slowIns();
        const top = m.limit ? Graph.nice(Math.max(m.limit * 2.5, 1000)) : 0, fig = set ? { yMax: top, xMax: .8, limit: m.limit } : m.kind === 'area' ? { full: CC.runOf(m), xMax: .5, yMax: m.peak + 1000, fine: true } : null;
        const ctl = set ? `<span class="lock">Pack the straw to set how long the crash lasts.</span>${slider('padT', 'Stopping time', { ...CC.PAD, v: T, show: secs2, off: over })}${goBtn(over, 'Crash the cart')}` : `<span class="lock">${d.ok ? 'The crash agrees with your answer.' : 'Use the numbers on the picture.'}</span>`;
        return { keep: over && A.sim && A.sim.mission === pg.id, actors: [K.mission.cart(m, T)], hud, ctl, fig };
      },
      bindCtl() { bindSlider('padT', secs2, v => { A.ui.T = v; const m = D().m; if (A.sim && A.sim.actors[0].idle) show([K.mission.cart(m, v)]); }); },
      q: (pg, d) => { const m = K.mission.m(pg, d); return CC.SETUP.includes(m.kind) ? null : CC.missionQ(m, A.st.tier); },
      task(pg, d) {
        const m = K.mission.m(pg, d), q = K.mission.q(pg, d); if (q) return askHTML(q, d); const J = m.m * (m.v + (m.back || 0)), lowTier = A.st.tier === 'conceptual';
        const hints = [lowTier ? 'The barrier has to take away all of the momentum. Force × time has to equal the momentum.' : m.back ? 'Stopping the cart and sending it back is one impulse: m × (v_0 + the speed back).' : 'Find the impulse first: m × v.', lowTier ? `${f(m.limit)} × what number makes ${J}? Try 0.2, then 0.4.` : `The impulse is ${J} N·s. Divide it by the force limit.`];
        return `<h2>${pg.title}</h2><div id="say"><p class="say">Keep the knight safe. The force must not go over the limit.${m.back ? ' This packing is springy, so the cart <b>bounces back</b>.' : ''}</p><p>Straw costs money. Use the <b>shortest</b> stopping time that is safe.</p></div><span class="formula">${lowTier ? 'F × Δt = momentum' : m.back ? 'F × Δt = m × (v_0 + v back)' : 'F × Δt = m × v'}</span>
          ${d.ok ? note(true, `<b>The knight is safe.</b>${stacks(d.msg)}`) + acts(btn('Next', 'next')) : d.bad ? note(false, d.bad) + acts(btn('Try new numbers', 'new', d.until), true) : uiNote() + acts('') + hintsHTML(hints)}`;
      },
      launch(pg, d) {
        const m = d.m, T = A.ui.T, c = CC.checkSetup(m, T); ['btnGo', 'padT'].forEach(i => { if ($(i)) $(i).disabled = true; }); A.ui.note = null;
        play([K.mission.cart(m, T)], { mission: pg.id, done: () => {
          tried(pg.id, c); d.T = T; audio.play(c.ok ? 'win' : 'bad'); if (c.ok) { d.ok = true; d.msg = c.msg; yard.cheer(); } else { d.until = readUntil(7); d.bad = `<b>${c.mistake === 'too_long' ? 'Too much straw.' : 'Too much force.'}</b> ${c.why}<br>What works:${stacks(c.steps, c.works)}`; }
          A.save(); render(true);
        } });
      },
      check(pg, d) { checkAsk(K.mission.q(pg, d), d, pg.id, () => { const m = d.m; setTimeout(() => { if (page() !== pg || A.free) return; play([K.mission.cart(m)], { mission: pg.id, done: () => yard.cheer() }); }, 60); }); },
      again(pg) { A.st.pg[pg.id] = {}; freshUi(); A.save(); render(); }
    }
  };
  const spec = () => CC.graphSpec(A.st.tier, A.st.rig);

  // ---------- Drawing the page ----------
  let stageNow = {};
  function renderCtl() { const pg = page(), k = pg && K[pg.kind]; if (!k) return; stageNow = k.stage(pg, D()); $('ctl').innerHTML = math(stageNow.ctl || ''); if (k.bindCtl) k.bindCtl(); }
  function renderStage(keepRun) {
    const pg = page(), k = K[pg.kind], g = stageNow = k.stage(pg, D());
    $('hud').innerHTML = g.board ? '' : g.hud || ''; const h2 = $('hud2'); if (h2) h2.remove(); if (g.hud2) { $('hud').insertAdjacentHTML('afterend', `<div id="hud2" class="hud2">${g.hud2}</div>`); }
    A.fig = g.fig || null; $('fig').hidden = !g.fig; $('fig').innerHTML = ''; $('board').hidden = !g.board; $('ctl').innerHTML = math(g.ctl || ''); $('table').innerHTML = A.st.cur === 'save' && pg.kind === 'mission' ? math(`<div class="lock2"><b>Impulse = force × time</b><br>It equals the change in momentum.<br>A longer stop needs less force.</div>`) : math(tableHTML());
    if (g.board) { S.visible = innerWidth <= 900; A.sim = null; replayBar(); const s = A.st, pts = g.pts ? s.pts : null; const draw = A.drawBoard = () => { $('board').innerHTML = Graph.force(spec(), { narrow: body.classList.contains('calcing') && innerWidth > 900, points: points(), plotted: g.plotted === undefined ? s.table.length : g.plotted, pts, proof: g.proof || null, curve: g.curve ? s.rig.m * s.rig.v : 0, line: g.line && s.pts && s.pts.length === 2 ? s.pts.map(n => points()[n - 1]) : null }); }; draw(); if (g.pick) Graph.bind(spec(), g.pick);
      if (g.pickPt) document.querySelectorAll('#board .pt').forEach(c => { c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', `Trial ${c.dataset.pt}`); c.style.cursor = 'pointer'; c.addEventListener('click', () => g.pickPt(+c.dataset.pt)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') g.pickPt(+c.dataset.pt); }); });
    } else { S.visible = true; if (!keepRun && !g.keep) { yard.calm(); if (g.coast) after(g.actors); else show(g.actors); } drawFig(); }
    if (k.bindCtl) k.bindCtl(); fitView(); live();
  }
  function clipForCurrentStep() {
    if (A.free || !A.st) return null;
    if (A.st.cur === 'quiz') return (A.st.quiz && A.st.quiz.cur) ? null : { id: 'quiz_intro', key: 'quiz:intro' };
    const pg = page();
    if (!pg) return null;
    const d = D();
    const okClips = ['f_time', 'f_p', 'f_jb', 'g_same', 'g_2', 'g_3', 'g_slope', 'g_need'];
    if (pg.id === 'f_guess' && d.ran) return { id: 'f_guess_ok', key: 'first:f_guess:ok' };
    if (pg.id === 'g_test' && d.ran) return { id: 'g_test_ok', key: 'graph:g_test:ok' };
    if (pg.id === 'g_p' && d.ok) return { id: A.st.tier === 'honors' ? 'g_p_honors_ok' : 'g_p_ok', key: `graph:g_p:${A.st.tier}:ok` };
    if (okClips.includes(pg.id) && d.ok) return { id: `${pg.id}_ok`, key: `${A.st.cur}:${pg.id}:ok` };
    if (pg.kind === 'trial') {
      if (d.step === 'read') return { id: 'trial_read', key: `${pg.id}:read` };
      if (d.step === 'J' || d.step === 'done') return { id: 'trial_j', key: `${pg.id}:J` };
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
      if (d.ok && m.kind === 'bounce') return { id: 'mission_bounce_ok', key: `${pg.id}:bounce:ok` };
      return { id: CC.SETUP.includes(m.kind) ? 'mission_setup' : 'mission_calc', key: `${pg.id}:m` };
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
    ['hud', 'fig', 'ctl', 'board'].forEach(x => { $(x).innerHTML = ''; }); if ($('hud2')) $('hud2').remove(); $('fig').hidden = $('board').hidden = true; $('table').innerHTML = math(tableHTML()); S.visible = true; A.fig = null; show([rigCart('straw')]); yard.cheer(); audio.play('win'); calcSync(); fitView();
    $('task').innerHTML = `<h2>${next ? `${L.PARTS[i].name} is finished` : 'You finished the lab'}</h2><p class="say">${next ? { first: 'The same cart needs the same impulse to stop. Next, crash into five different barriers.', test: 'Your table is full. Next, turn it into a graph.', graph: 'Your graph can predict crashes. Next, use it to keep the knight safe.' }[A.st.cur] : `You got ${first} of ${T.length} answers right on the first try. A crash barrier cannot change the impulse. It makes the crash last longer, and that makes the force smaller. Airbags and crumple zones work the same way.`}</p><div class="acts"><button type="button" class="btn2" data-do="back">Back</button>${next ? `<button type="button" class="btn" data-part="${next.id}">${next.name}</button>` : `<button type="button" class="btn" data-do="free">Try the ${Site.freeName.toLowerCase()}</button>`}</div>`;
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
    A.fig = null; $('fig').hidden = $('board').hidden = true;
    $('table').innerHTML = math(`<div class="lock2"><b>Mastery Check</b><br>Best score counts (4 pts).<br>Use the calculator for number problems.</div>`);
    S.visible = true; show([rigCart('straw')]);
    renderParts(); updateScorePill();

    if (!cur) {
      const last = Q.last, wait = Q.lockUntil && Q.lockUntil > Date.now();
      let bodyHtml = `<h2>Mastery Check</h2><p class="say">Solve 5 new crash-safety situations. Your best score counts toward your grade.</p>`;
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
      const items = CC.buildQuiz(A.st.tier);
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
        const val = cur.answers[cur.i] && CC.parseNum(cur.answers[cur.i].value);
        if (val === null) { A.ui.note = { msg: 'Enter an answer first.' }; return renderQuiz(); }
      }
      A.ui.note = null;
      if (cur.i + 1 < cur.items.length) { cur.i++; calcClear(); A.save(); return renderQuiz(); }
      const res = CC.gradeQuiz(cur.items, cur.answers);
      res.mistakes.forEach(m => { A.st.mistakes[m] = (A.st.mistakes[m] || 0) + 1; });
      Q.attempts.push({ n: Q.attempts.length + 1, score: res.score, total: res.total, pct: res.percent, at: Date.now(), skills: res.skills });
      Q.best = Math.max(Q.best || 0, res.percent);
      Q.last = res;
      if (Q.best >= (Site.certPercent || 75)) A.st.parts.quiz.done = true;
      Q.lockUntil = res.score < res.total ? readUntil(8) : 0;
      Q.cur = null;
      updateCert(); calcClear(); audio.play(res.percent >= 75 ? 'win' : 'bad'); A.save(true); renderQuiz();
    }
  }

  function render(keepRun) {
    if (!A.free && A.st && A.st.cur === 'quiz') return renderQuiz();
    renderParts(); updateScorePill();
    if (!page()) return doneCard(); renderStage(keepRun); renderTask();
  }

  // ---------- Free lab: pick a material (its crushing force is fixed) or set the force, then the thickness. The stopping time is the result ----------
  function openFree() {
    Voice.stop();
    A.free = A.free || { m: 100, v: 6, mat: 'straw', push: 1500, thick: 2 }; body.dataset.screen = 'lab'; S.title = false; $('btnMenu').textContent = A.st ? 'Back to my lab' : 'Menu'; if (A.st) renderParts(); else $('parts').innerHTML = '';
    if ($('hud2')) $('hud2').remove(); A.fig = null; $('fig').hidden = $('board').hidden = true; calcSync(); S.visible = true; yard.calm(); freeReset();
  }
  function freeCart() { const o = A.free, run = CC.freeCrash({ m: o.m, v0: o.v, push: o.push, thick: o.thick }); return actor(run, o.thick < .05 ? null : o.mat || CC.looksLike(o.push), { depth: o.thick }); }
  const FREE = [['m', 'Mass', 60, 180, 20, v => `${v} kg`], ['v', 'Speed', 1, 8, 1, v => `${v} m/s`], ['push', 'Barrier force', 500, 6000, 100, v => `${v} N`], ['thick', 'Thickness', 0, 3, .1, v => `${Number(v).toFixed(1)} m`]];
  const matBtns = () => `<div class="pads mats" role="group" aria-label="Barrier material">${CC.MATERIALS.map(x => `<button type="button" data-do="mat" data-v="${x.id}" aria-pressed="${A.free.mat === x.id}">${CC.barrier(x.id).short}<small>${f(x.push)} N</small></button>`).join('')}<button type="button" data-do="mat" data-v="" aria-pressed="${!A.free.mat}">My own<small>set force</small></button></div>`;
  const freeRows = () => FREE.filter(([k]) => k !== 'push' || !A.free.mat);
  function freeReset() {
    show([freeCart()]); $('hud').innerHTML = massIns(A.free.m) + speedIns(A.free.v) + forceIns() + timeIns() + slowIns();
    $('ctl').innerHTML = freeRows().map(([k, n, min, max, step, sh]) => slider(`f-${k}`, n, { min, max, step, v: A.free[k], show: sh })).join('');
    $('table').innerHTML = `<div class="freebtns"><p>${A.free.mat ? 'Each barrier crushes at its own steady force.' : 'Barrier force is how hard it pushes while it crushes.'} Thickness is how far it can crush.</p>${matBtns()}<div class="two"><button type="button" id="btnGo" data-do="launch">Crash the cart</button><button type="button" class="alt" data-do="reset">Reset the cart</button></div></div>`;
    freeRows().forEach(([k, , , , , sh]) => bindSlider(`f-${k}`, sh, v => { A.free[k] = v; show([freeCart()]); $('hud').innerHTML = massIns(A.free.m) + speedIns(A.free.v) + forceIns() + timeIns() + slowIns(); live(); freeRead(); }));
    freeCard(); fitView(); live();
  }
  const ideaHTML = () => (Site.ideas.length ? `<div class="idea"><p><b>Try this:</b> <span id="idea">${Site.ideas[A.free.idea || 0]}</span></p><button type="button" class="more" data-do="idea">Show another idea</button></div>` : '');
  function freeCard() {
    $('task').innerHTML = math(`<div class="count"><span>${Site.freeName}</span></div>${ideaHTML()}<h2>Impulse = change in momentum</h2><div class="read"><div><span>Impulse so far</span><b id="rJ"></b></div><div><span>Momentum lost</span><b id="rD"></b></div><div><span>Biggest force</span><b id="rF"></b></div><div><span>Barrier crushed</span><b id="rX"></b></div></div><div class="chart" id="cF"></div><div id="rN"></div>`); freeRead();
  }
  function freeRead() {
    const a = A.sim && A.sim.actors[0]; if (!a || !$('rJ')) return; const t = a.idle ? 0 : Math.max(0, a.t), s = a.run.at(t), z = v => f(CC.round(Math.abs(v) < .05 ? 0 : v, 0)), past = a.run.pulse.filter(p => p[0] <= t).map(p => p[1]);
    $('rJ').textContent = `${z(s.J)} N·s`; $('rD').textContent = `${z(a.m * (a.run.v0 - s.v))} kg·m/s`; $('rF').textContent = `${a.idle || !(a.t > 0) ? 0 : z(Math.max(s.F, ...past))} N`; $('rX').textContent = `${Math.min(A.free.thick, a.idle ? 0 : Math.max(0, s.x)).toFixed(2)} m`;
    $('cF').innerHTML = Graph.sensor([{ run: a.run, t: a.idle ? 0 : t }], { xMax: [.7, 1, 1.4, 2, 3].find(x => x >= a.run.T * 1.05) || 3 });
    $('rN').innerHTML = !a.idle && a.t > a.run.T ? note(!a.run.hitWall, a.run.hitWall && A.free.thick >= .05 ? 'The barrier ran out. The stone wall had to stop the rest, in a very short time.' : a.run.hitWall ? 'Bare stone stopped the cart in a very short time.' : 'The barrier stopped the cart before the stone wall.') : '';
  }
  const freeDo = { launch() { play([freeCart()]); $('btnGo').disabled = true; document.querySelectorAll('#ctl input, .mats button').forEach(e => { e.disabled = true; }); }, mat(id) { A.free.mat = id; const x = CC.MATERIALS.find(q => q.id === id); if (x) A.free.push = x.push; audio.play('tick'); freeReset(); }, reset() { freeReset(); }, idea() { A.free.idea = ((A.free.idea || 0) + 1) % Site.ideas.length; $('idea').textContent = Site.ideas[A.free.idea]; } };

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
    const r = CC.chainWork(lines), bad = CC.workProblem(r, q.needs); if (bad) return calcSay(bad); calcSay(''); A.ui.draft = String(Number(r.value.toFixed(4))); A.ui.work = list.map(x => x.latex).join(' ; '); A.ui.note = null;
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
      t = t.replace(/kg·m\/s/g, 'kilogram meters per second').replace(/N·s/g, 'newton seconds').replace(/m\/s/g, 'meters per second').replace(/(\d)\s*kg\b/g, '$1 kilograms').replace(/(\d)\s*N\b/g, '$1 newtons').replace(/F\s*net/g, 'net force').replace(/Δt/g, ' stopping time ').replace(/Δp/g, ' change in momentum ').replace(/−(?=\d)/g, 'negative ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/−/g, ' minus ').replace(/–/g, ' ');
    }
    const u = new SpeechSynthesisUtterance(t);
    u.lang = docLang;
    speechSynthesis.speak(u);
  }

  // ---------- Buttons ----------
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-part]'); if (p) { audio.play('tick'); return openPart(p.dataset.part); }
    const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const act = b.dataset.do; audio.start();
    if (A.free) { if (freeDo[act]) freeDo[act](b.dataset.v); return; }
    if (act === 'free') return openFree(); if (act === 'say') return speak();
    if (act === 'cert' || act === 'qstart' || act === 'qpick' || act === 'qback' || act === 'qnext') return quizAction(act, b.dataset.v, b);
    if (act === 'back') { audio.play('tick'); return go(Math.max(0, Math.min(part().i, pages().length) - 1)); }
    const pg = page(), k = pg && K[pg.kind]; if (!k) return;
    if (act === 'next') { audio.play('tick'); return go(part().i + 1); } if (act === 'hint') { A.ui.hints++; return renderTask(); }
    if (act === 'check') k.check(pg, D()); if (act === 'launch') k.launch(pg, D()); if (act === 'guess') k.guess(b.dataset.v); if (act === 'new') k.again(pg); if (act === 'pad') k.pad(b.dataset.v);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('#answer, [data-rec]')) { const b = document.querySelector('[data-do=check]'); if (b && !b.disabled) b.click(); } });

  // ---------- Menu ----------
  let choice = null;
  function menu() {
    Voice.stop();
    A.free = null; body.dataset.screen = 'menu'; audio.roll(0); if (window.speechSynthesis) speechSynthesis.cancel(); if ($('hud2')) $('hud2').remove(); S.visible = true; S.title = true; yard.calm(); titleCrash(); replayBar();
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
  const paint = () => { const n = root.classList.contains('theme-dark'); yard.theme(n ? 'night' : 'day'); $('btn-theme-toggle').textContent = n ? 'Day' : 'Night'; $('btn-projector-mode').setAttribute('aria-pressed', root.classList.contains('projector')); $('btnSound').textContent = audio.on ? 'Sound off' : 'Sound on'; if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: n }); fitView(); };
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
    S.title = true; titleCrash(); replayBar(); fitView();
  } else if (preview) { const t = L.TIERS.includes(params.get('view')) ? params.get('view') : 'conceptual'; $('viewWrap').hidden = false; $('viewSel').value = t; start(newFor(choiceOf(t))); } else menu();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitView);
  window.CCLab = { A, yard, page, D, go, tick, bootCloud };
})();

