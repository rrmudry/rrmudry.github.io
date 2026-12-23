// Coaster Forge 3D — the public site's stand-in for auth.js: no accounts, and progress stays in this browser.
(function () {
  const KEY = 'coaster_forge_public_v1';
  const save = progress => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { /* storage blocked */ } };
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* nothing saved yet, or storage blocked */ }
  window.CoasterApp.start(saved, { save, saveNow: save });
})();
