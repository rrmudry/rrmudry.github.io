// Gravitational Potential Energy Studio — the calculator, display controls, and app startup.
// Calculation answers come only from the calculator, and the calculator line has to be real work.

(function () {
  const A = window.PEApp, { $ } = A, PE = window.PE;
  let desmos = null;

  // ---------- Calculator ----------
  function toggleCalc(open) {
    if (!$('calcPanel')) return;
    $('calcPanel').hidden = !open;
    document.body.classList.toggle('calc-open', open);
    if (!open || !window.Desmos) return;
    if (!desmos) {
      try {
        desmos = window.Desmos.ScientificCalculator($('calcHost'), {
          degreeMode: true,
          invertedColors: document.documentElement.classList.contains('theme-dark'),
          fontSize: window.Desmos.FontSizes ? window.Desmos.FontSizes.LARGE : undefined
        });
      } catch (e) { $('calcHost').innerHTML = '<p class="calc-missing">The calculator did not load.</p>'; }
    } else if (desmos.resize) desmos.resize();
  }
  function sayCalc(msg) { if (!$('calcMsg')) return; $('calcMsg').hidden = !msg; $('calcMsg').innerHTML = msg ? window.subHTML(msg) : ''; }
  A.clearCalc = () => { if (desmos && desmos.setBlank) desmos.setBlank(); sayCalc(''); };

  function calcQuestion() {
    if (A.state.current === 'quiz') return A.quizCalc();
    const pg = A.page(), k = A.kind();
    return pg && k && k.calc ? k.calc(pg, A.d()) : null;
  }
  A.syncCalc = () => toggleCalc(!!(calcQuestion() && window.Desmos));

  function grabAnswer() {
    const q = calcQuestion();
    if (!q || !desmos) return;
    const work = window.Engine.readCalculator(desmos.getState());
    if (work.empty) return sayCalc('Type your calculation into the calculator first.');
    if (work.unreadable) return sayCalc('The calculator line is not finished. Check it, or press "clear all" and type it again.');
    const problem = PE.workProblem(work, q.needs || {});
    if (problem) return sayCalc(problem);
    sayCalc('');
    A.ui.draft = String(Number(work.value.toFixed(3)));
    A.ui.work = work.latex;
    if (A.ui.fb && A.ui.fb.retry) A.ui.fb = null;
    A.quizDraft();
    A.renderTask();
  }

  function bindCalcDrag() {
    const panel = $('calcPanel'), head = $('calcHead');
    let grab = null;
    head.addEventListener('pointerdown', e => {
      const r = panel.getBoundingClientRect();
      grab = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointermove', e => {
      if (!grab) return;
      const r = panel.getBoundingClientRect();
      panel.style.left = `${Math.max(0, Math.min(innerWidth - r.width, e.clientX - grab.dx))}px`;
      panel.style.top = `${Math.max(0, Math.min(innerHeight - r.height, e.clientY - grab.dy))}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });
    head.addEventListener('pointerup', () => { grab = null; });
  }

  // ---------- Display buttons (light/dark synced with <meta name="color-scheme"> + projector mode) ----------
  function bindTools() {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="color-scheme"]');
    const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } };
    const syncDisplay = () => {
      const dark = root.classList.contains('theme-dark');
      if (meta) meta.content = dark ? 'dark' : 'light';
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: dark });
      if (window.flFit) window.flFit();
      $('btn-theme-toggle').textContent = dark ? '☀️ Light' : '🌙 Dark';
      $('btn-projector-mode').classList.toggle('btn-on', root.classList.contains('projector'));
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.remove('projector');
      root.classList.toggle('theme-dark');
      store('pes_theme', root.classList.contains('theme-dark') ? 'dark' : 'light');
      store('pes_projector', 'off');
      syncDisplay();
    });
    $('btn-projector-mode').addEventListener('click', () => {
      const on = !root.classList.contains('projector');
      root.classList.toggle('projector', on);
      if (on) root.classList.remove('theme-dark');
      store('pes_projector', on ? 'on' : 'off');
      syncDisplay();
    });
    window.addEventListener('storage', e => {
      if (e.key === 'pes_theme') root.classList.toggle('theme-dark', e.newValue === 'dark');
      if (e.key === 'pes_projector') {
        root.classList.toggle('projector', e.newValue === 'on');
        if (e.newValue === 'on') root.classList.remove('theme-dark');
      }
      syncDisplay();
    });
    syncDisplay();
  }

  // ---------- Start ----------
  function start(s, c, prof) {
    A.state = s; A.cloud = c; A.profile = prof; A.tier = prof.tier;
    if (!s.rig || s.tier !== A.tier) {
      const keep = s.bestPoints || 0;
      Object.keys(s).forEach(k => delete s[k]);
      Object.assign(s, A.newState(), { tier: A.tier, rig: PE.newRig(A.tier), bestPoints: keep });
    }
    if (prof.open) s.current = 'open';
    if (s.current !== 'quiz' && !A.modes[s.current] && !s.parts[s.current]) s.current = 'ref';
    A.on('btnUseCalc', grabAnswer);
    A.on('btnCert', () => A.downloadCertificate($('btnCert')));
    if ($('calcPanel')) bindCalcDrag();
    bindTools();
    if (prof.teacher || prof.preview) {
      $('viewWrap').hidden = false;
      $('viewSelect').value = prof.previewView || 'teacher';
      $('viewSelect').addEventListener('change', e => { location.search = e.target.value === 'teacher' ? '' : `?preview&view=${e.target.value}`; });
      const btnSample = $('btnSampleData');
      if (btnSample) {
        btnSample.hidden = false;
        btnSample.addEventListener('click', () => {
          A.fillSampleData({ force: true, plotAll: true });
          A.state.parts.measure.done = true;
          A.state.parts.measure.far = PE.TRIALS[A.tier];
          if (A.state.current !== 'graph') A.state.current = 'graph';
          A.state.parts.graph.i = PE.TRIALS[A.tier] + 1;
          A.state.parts.graph.far = Math.max(A.state.parts.graph.far || 0, PE.TRIALS[A.tier] + 1);
          A.enter();
          A.save();
          A.render();
        });
      }
    }
    if (prof.teacher) $('btnMonitor').hidden = false;
    A.enter();
    A.render();
  }

  window.PEStudio = { start, newState: A.newState, validState: A.validState, scoreState: A.scoreState, debug: () => ({ app: A, desmos }) };
})();
