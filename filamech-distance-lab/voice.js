// Pre-recorded neural-voice instructor playback. Lazy-loads audio/voice/<voice>/<id>.mp3 on demand.
(function () {
  const KEY = 'lab_voice';
  const VALID = ['andrew', 'ava', 'off'];
  let mode = 'andrew';
  try {
    const saved = localStorage.getItem(KEY);
    if (VALID.includes(saved)) mode = saved;
  } catch (e) { /* storage blocked */ }

  let audio = null;
  let unlocked = false;
  let lastKey = '';
  let lastId = '';
  let pending = null;

  function stop() {
    pending = null;
    if (audio) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    }
  }

  function startPlayback(id, voiceOverride) {
    const v = voiceOverride || (mode === 'off' ? 'andrew' : mode);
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
    if (pending && mode !== 'off') {
      const { id, voice } = pending;
      pending = null;
      startPlayback(id, voice);
    }
  }
  addEventListener('pointerdown', unlock, { once: true, capture: true });
  addEventListener('keydown', unlock, { once: true, capture: true });

  function play(id, stepKey, force) {
    if (!id) return false;
    lastId = id;
    if (!force && stepKey && stepKey === lastKey) return false;
    lastKey = stepKey || id;
    if (mode === 'off' && !force) return false;
    if (!unlocked && !force) {
      pending = { id, voice: mode };
      return false;
    }
    return startPlayback(id, mode === 'off' ? 'andrew' : mode);
  }

  function replay() {
    if (!lastId) return false;
    return startPlayback(lastId, mode === 'off' ? 'andrew' : mode);
  }

  function set(next) {
    if (!VALID.includes(next)) return mode;
    mode = next;
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    if (mode === 'off') stop();
    else if (lastId) startPlayback(lastId, mode);
    return mode;
  }

  window.Voice = {
    get: () => mode,
    set,
    play,
    stop,
    replay,
    currentId: () => lastId
  };
})();
