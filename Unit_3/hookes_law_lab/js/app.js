// Rubber Band Stretch Lab — Desmos calculator, theme/projector toggles with color-scheme sync, and app startup.
(function () {
  const A = window.HLApp, { $ } = A, HL = window.HL;
  let desmos = null;

  function toggleCalc(open) {
    if (!$('calcPanel')) return;
    $('calcPanel').hidden = !open;
    document.body.classList.toggle('calc-open', open);
    if (!open || !window.Desmos) return;
    if (!desmos) {
      try {
        desmos = window.Desmos.ScientificCalculator($('calcHost'), {
          degreeMode: true,
          invertedColors: document.documentElement.classList.contains('theme-dark')
        });
      } catch (e) { $('calcHost').innerHTML = '<p class="calc-missing">The calculator did not load.</p>'; }
    }
    requestAnimationFrame(() => { if (desmos && desmos.resize) desmos.resize(); });
  }
  window.addEventListener('resize', () => { if (desmos && desmos.resize) desmos.resize(); });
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
    const problem = HL.workProblem(work, q.needs || {});
    if (problem) return sayCalc(problem);
    sayCalc('');
    A.ui.draft = String(Number(work.value.toFixed(3)));
    A.ui.work = work.latex;
    if (A.ui.fb && A.ui.fb.retry) A.ui.fb = null;
    if (A.quizDraft) A.quizDraft();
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

  function applyThemeFromStorage() {
    const root = document.documentElement, meta = document.querySelector('meta[name="color-scheme"]');
    let theme = null, proj = false;
    try { theme = localStorage.getItem('hll_theme'); proj = localStorage.getItem('hll_projector') === 'on'; } catch (e) { /* ignore */ }
    root.classList.toggle('projector', proj);
    root.classList.toggle('theme-dark', !proj && theme === 'dark');
    if (meta) meta.content = proj ? 'light' : (theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : 'light dark');
    if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: root.classList.contains('theme-dark') });
  }

  function bindTools() {
    const root = document.documentElement, meta = document.querySelector('meta[name="color-scheme"]');
    const store = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
    const show = () => {
      if (window.flFit) window.flFit();
      $('btn-theme-toggle').textContent = root.classList.contains('theme-dark') ? '☀️ Light' : '🌙 Dark';
      $('btn-projector-mode').classList.toggle('btn-on', root.classList.contains('projector'));
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.remove('projector');
      const isDark = root.classList.toggle('theme-dark');
      store('hll_projector', 'off');
      store('hll_theme', isDark ? 'dark' : 'light');
      if (meta) meta.content = isDark ? 'dark' : 'light';
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: isDark });
      show();
    });
    $('btn-projector-mode').addEventListener('click', () => {
      const on = !root.classList.contains('projector');
      root.classList.toggle('projector', on);
      if (on) { root.classList.remove('theme-dark'); if (meta) meta.content = 'light'; }
      else applyThemeFromStorage();
      store('hll_projector', on ? 'on' : 'off');
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: root.classList.contains('theme-dark') });
      show();
    });
    window.addEventListener('storage', e => {
      if (e.key === 'hll_theme' || e.key === 'hll_projector') { applyThemeFromStorage(); show(); }
    });
    show();
  }

  function start(s, c, prof) {
    A.state = s; A.cloud = c; A.profile = prof; A.tier = prof.tier;
    if (s.tier !== A.tier) {
      const keep = s.bestPoints || 0;
      Object.keys(s).forEach(k => delete s[k]);
      Object.assign(s, A.newState(), { tier: A.tier, bestPoints: keep });
    }
    if (prof.open) s.current = 'open';
    if (s.current !== 'quiz' && !A.modes[s.current] && !s.parts[s.current]) s.current = 'setup';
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
          A.fillSampleData({ force: true, markMeasureDone: true, plotAll: true });
          A.state.current = 'graph';
          A.state.parts.graph.i = 6;
          A.state.parts.graph.far = Math.max(A.state.parts.graph.far || 0, 6);
          A.enter(); A.save(); A.render();
        });
      }
    }
    if (prof.teacher) $('btnMonitor').hidden = false;
    A.enter();
    A.render();
  }

  window.HookesLab = { start, newState: A.newState, validState: A.validState, scoreState: A.scoreState, debug: () => ({ app: A, desmos }) };
})();
