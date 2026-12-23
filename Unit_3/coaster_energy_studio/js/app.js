// Roller Coaster Energy Lab — Desmos calculator bridge, theme/projector tools, 3D camera bar, and bootstrap.
(function () {
  const A = window.CEApp, { $ } = A, CE = window.CE;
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
          invertedColors: document.documentElement.classList.contains('theme-dark'),
          fontSize: window.Desmos.FontSizes ? window.Desmos.FontSizes.MEDIUM : undefined
        });
        window.addEventListener('resize', () => { if (desmos && desmos.resize && !$('calcPanel').hidden) desmos.resize(); });
      } catch (e) { $('calcHost').innerHTML = '<p class="calc-missing">Calculator unavailable.</p>'; }
    }
    if (desmos && desmos.resize) {
      desmos.resize();
      requestAnimationFrame(() => { if (desmos && desmos.resize) desmos.resize(); });
    }
  }
  function sayCalc(msg) { if (!$('calcMsg')) return; $('calcMsg').hidden = !msg; $('calcMsg').innerHTML = msg ? window.subHTML(msg) : ''; }
  A.clearCalc = () => { if (desmos && desmos.setBlank) desmos.setBlank(); sayCalc(''); };

  function calcQuestion() {
    if (A.state.current === 'quiz') return A.quizCalc();
    const pg = A.page(), k = A.kind();
    return pg && k && k.calc ? k.calc(pg, A.d()) : null;
  }
  A.syncCalc = () => toggleCalc(!!(calcQuestion() && window.Desmos));

  function readWork(state) {
    const list = ((state && state.expressions && state.expressions.list) || []).filter(it => it && it.latex);
    if (!list.length) return { empty: true };
    const degrees = !state.settings || state.settings.degreeMode !== false;
    const lines = [];
    let prev = null;
    for (const it of list) {
      const parsed = window.Engine ? window.Engine.parseCalc(it.latex, degrees, prev) : null;
      lines.push(parsed);
      if (parsed) prev = parsed;
    }
    if (!lines[lines.length - 1]) return { unreadable: true };
    const work = CE.chainWork(lines);
    work.latex = list.map(it => it.latex).join(' ; ');
    return work;
  }

  function grabAnswer() {
    const q = calcQuestion();
    if (!q || !desmos) return;
    const work = readWork(desmos.getState());
    if (work.empty) return sayCalc('Type your calculation into the calculator first.');
    if (work.unreadable) return sayCalc('Finish your calculator expression first.');
    const problem = CE.workProblem(work, q.needs || {});
    if (problem) return sayCalc(problem);
    sayCalc('');
    A.ui.draft = String(Number(work.value.toFixed(2)));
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
      panel.style.right = 'auto'; panel.style.bottom = 'auto';
    });
    head.addEventListener('pointerup', () => { grab = null; });
  }

  function bindTools() {
    const root = document.documentElement;
    const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
    const show = () => {
      if (window.flFit) window.flFit();
      $('btn-theme-toggle').textContent = root.classList.contains('theme-dark') ? '☀️ Light' : '🌙 Dark';
      $('btn-projector-mode').classList.toggle('btn-on', root.classList.contains('projector'));
    };
    $('btn-theme-toggle').addEventListener('click', () => {
      root.classList.remove('projector');
      root.classList.toggle('theme-dark');
      store('ces_theme', root.classList.contains('theme-dark') ? 'dark' : 'light');
      store('ces_projector', 'off');
      if (desmos && desmos.updateSettings) desmos.updateSettings({ invertedColors: root.classList.contains('theme-dark') });
      if (window.Coaster3D) window.Coaster3D.configure({});
      show();
    });
    $('btn-projector-mode').addEventListener('click', () => {
      const on = !root.classList.contains('projector');
      root.classList.toggle('projector', on);
      if (on) root.classList.remove('theme-dark');
      store('ces_projector', on ? 'on' : 'off');
      if (window.Coaster3D) window.Coaster3D.configure({});
      show();
    });
    show();
  }

  function bindCam() {
    let mode = 'park';
    try { mode = localStorage.getItem('ces_cam') || 'park'; } catch (e) {}
    if (!['park', 'pov', 'side'].includes(mode)) mode = 'park';
    const gl = window.Coaster3D && window.Coaster3D.mode === 'gl';
    const show = () => document.querySelectorAll('#camBar [data-cam]').forEach(b => {
      b.classList.toggle('on', b.dataset.cam === mode);
      b.hidden = !gl;
    });
    document.querySelectorAll('#camBar [data-cam]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cam;
      window.Coaster3D.setCam(mode);
      show();
      try { localStorage.setItem('ces_cam', mode); } catch (e) {}
    }));
    if (window.Coaster3D) window.Coaster3D.setCam(mode);
    show();
    if (!gl && $('camBar')) $('camBar').insertAdjacentHTML('beforeend', '<span class="cam-note">2D fallback mode (WebGL unavailable)</span>');
  }

  function start(s, c, prof) {
    A.state = s; A.cloud = c; A.profile = prof; A.tier = prof.tier;
    if (!s.rig || s.tier !== A.tier) {
      const keep = s.bestPoints || 0;
      Object.keys(s).forEach(k => delete s[k]);
      Object.assign(s, A.newState(), { tier: A.tier, rig: CE.newRig(), bestPoints: keep });
    }
    if (prof.open) s.current = 'open';
    if (s.current !== 'quiz' && !A.modes[s.current] && !s.parts[s.current]) s.current = 'look';
    window.Coaster3D.init($('view3d'));
    bindCam();
    bindTools();
    if ($('calcPanel')) bindCalcDrag();
    A.on('btnUseCalc', grabAnswer);
    A.on('btnCert', () => A.downloadCertificate($('btnCert')));
    A.on('btnSampleData', () => A.fillSampleData());

    if (prof.teacher || prof.preview) {
      $('viewWrap').hidden = false;
      $('btnSampleData').hidden = false;
      if (prof.teacher) $('btnMonitor').hidden = false;
      const sel = $('viewSelect');
      sel.value = prof.preview ? prof.previewView : 'teacher';
      sel.addEventListener('change', () => {
        const v = sel.value;
        A.tier = v === 'teacher' ? 'cp' : v;
        A.profile = { ...A.profile, tier: A.tier, teacher: v === 'teacher' || A.profile.teacher };
        A.state.tier = A.tier;
        A.enter(); A.render();
      });
    }

    A.enter();
    A.render();
    if (window.NGSSHelper && window.NGSSHelper.autoInit) window.NGSSHelper.autoInit();
  }

  window.CoasterLab = {
    newState: A.newState,
    validState: A.validState,
    scoreState: A.scoreState,
    start,
    debug: () => ({ app: A })
  };
})();
