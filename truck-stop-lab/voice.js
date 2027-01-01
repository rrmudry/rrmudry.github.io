// Pre-recorded neural-voice instructor playback with EN / ES / FA + Chrome Translate auto-switching.
// Lazy-loads audio/voice/<voice>/<id>.mp3 on demand.
(function () {
  const KEY = 'lab_voice';
  const SUPPORTED = ['en', 'es', 'fa'];
  const VOICES_BY_LANG = {
    en: { m: 'andrew', f: 'ava' },
    es: { m: 'jorge', f: 'dalia' },
    fa: { m: 'farid', f: 'dilara' }
  };
  const VOICE_INFO = {
    andrew: { lang: 'en', g: 'm' },
    ava: { lang: 'en', g: 'f' },
    jorge: { lang: 'es', g: 'm' },
    dalia: { lang: 'es', g: 'f' },
    farid: { lang: 'fa', g: 'm' },
    dilara: { lang: 'fa', g: 'f' }
  };
  const VALID = ['andrew', 'ava', 'jorge', 'dalia', 'farid', 'dilara', 'off'];

  function detectPageLang() {
    const root = document.documentElement;
    if (!root) return 'en';
    const lang = (root.getAttribute('lang') || '').trim().toLowerCase();
    const translated = !!(root.classList && (root.classList.contains('translated-ltr') || root.classList.contains('translated-rtl')));
    if (lang.startsWith('es')) return 'es';
    if (lang.startsWith('fa')) return 'fa';
    if (translated && lang && !lang.startsWith('en')) return lang;
    return 'en';
  }

  let savedMode = 'andrew';
  try {
    const saved = localStorage.getItem(KEY);
    if (VALID.includes(saved)) savedMode = saved;
  } catch (e) { /* storage blocked */ }

  let mode = savedMode;
  let autoBaseMode = null;
  let manualThisPage = false;
  let pageLang = detectPageLang();
  const listeners = [];

  if (pageLang !== 'en' && SUPPORTED.includes(pageLang) && VOICE_INFO[mode] && VOICE_INFO[mode].lang !== pageLang) {
    autoBaseMode = mode;
    mode = VOICES_BY_LANG[pageLang][VOICE_INFO[mode].g];
  }

  let audio = null;
  let unlocked = false;
  let lastKey = '';
  let lastId = '';
  let pending = null;

  function notify() {
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](mode); } catch (e) {}
    }
  }

  function isThirdLang() {
    return !SUPPORTED.includes(pageLang) && !manualThisPage;
  }

  function defaultVoice() {
    return (VOICES_BY_LANG[pageLang] || VOICES_BY_LANG.en).m;
  }

  function stop() {
    pending = null;
    if (audio) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    }
  }

  function startPlayback(id, voiceOverride) {
    const v = voiceOverride || (mode === 'off' ? defaultVoice() : mode);
    if (!id) return false;
    stop();
    const src = `audio/voice/${v}/${id}.mp3`;
    audio = new Audio(src);
    audio.preload = 'auto';
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        pending = { id, voice: v };
      });
    }
    return true;
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (pending && mode !== 'off' && !isThirdLang()) {
      const { id, voice } = pending;
      pending = null;
      startPlayback(id, voice);
    }
  }
  addEventListener('pointerdown', unlock, { once: true, capture: true });
  addEventListener('keydown', unlock, { once: true, capture: true });

  function syncPageLang() {
    const nextLang = detectPageLang();
    if (nextLang === pageLang) return;
    pageLang = nextLang;
    if (nextLang === 'en') {
      if (autoBaseMode && VALID.includes(autoBaseMode)) {
        const wasPlaying = !!(audio && !audio.paused);
        mode = autoBaseMode;
        autoBaseMode = null;
        notify();
        if (lastId && unlocked && wasPlaying) startPlayback(lastId, mode);
      }
    } else if (SUPPORTED.includes(nextLang)) {
      if (VOICE_INFO[mode]) {
        if (!autoBaseMode) autoBaseMode = mode;
        const mapped = VOICES_BY_LANG[nextLang][VOICE_INFO[mode].g];
        if (mapped !== mode) {
          mode = mapped;
          manualThisPage = false;
          notify();
          if (lastId && unlocked) startPlayback(lastId, mode);
        }
      }
    } else if (!manualThisPage) {
      stop();
    }
  }

  if (typeof MutationObserver === 'function' && document.documentElement) {
    const observer = new MutationObserver(syncPageLang);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
  }

  function play(id, stepKey, force) {
    if (!id) return false;
    lastId = id;
    if (!force && stepKey && stepKey === lastKey) return false;
    lastKey = stepKey || id;
    if (isThirdLang()) return false;
    if (mode === 'off' && !force) return false;
    if (!unlocked && !force) {
      pending = { id, voice: mode };
      return false;
    }
    return startPlayback(id, mode === 'off' ? defaultVoice() : mode);
  }

  function replay() {
    if (!lastId || isThirdLang()) return false;
    return startPlayback(lastId, mode === 'off' ? defaultVoice() : mode);
  }

  function set(next) {
    if (!VALID.includes(next)) return mode;
    mode = next;
    savedMode = next;
    manualThisPage = true;
    autoBaseMode = null;
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    notify();
    if (mode === 'off') stop();
    else if (lastId) startPlayback(lastId, mode);
    return mode;
  }

  function onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  window.Voice = {
    get: () => mode,
    set,
    play,
    stop,
    replay,
    currentId: () => lastId,
    onChange,
    pageLang: () => pageLang,
    isThirdLang
  };
})();
