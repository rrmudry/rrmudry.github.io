// Shared device check for student studios.
// Gives each browser a random device ID (stored only in that browser) and adds it, with the device type,
// screen size and time zone, to every save a student makes in student_results, practice_results or physics_labs.
// Nothing here can identify the device outside this site, and it reads nothing private from the device.
// Load it right after the Firebase Firestore script.
(function () {
  if (typeof window === 'undefined' || window.MudryDevice) return;
  const KEY = 'mudry_device_id';
  const FIRST_KEY = 'mudry_device_first';

  const randomId = () => {
    try {
      const b = new Uint8Array(8);
      crypto.getRandomValues(b);
      return 'd' + Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      return 'd' + Math.random().toString(16).slice(2, 18).padEnd(16, '0');
    }
  };

  let id = null, firstSeen = null, stored = true;
  try {
    id = localStorage.getItem(KEY);
    firstSeen = Number(localStorage.getItem(FIRST_KEY)) || null;
    if (!id || !/^d[0-9a-f]{16}$/.test(id)) {
      id = randomId();
      firstSeen = Date.now();
      localStorage.setItem(KEY, id);
      localStorage.setItem(FIRST_KEY, String(firstSeen));
    }
  } catch (e) {
    stored = false;
    id = randomId();
    firstSeen = Date.now();
  }

  const ua = (navigator && navigator.userAgent) || '';
  const os = /CrOS/.test(ua) ? 'ChromeOS'
    : /iPhone|iPad|iPod/.test(ua) ? 'iOS'
      : /Android/.test(ua) ? 'Android'
        : /Windows/.test(ua) ? 'Windows'
          : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
            : /Linux/.test(ua) ? 'Linux' : 'Other';
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
      : /Firefox\//.test(ua) ? 'Firefox'
        : /Chrome\//.test(ua) ? 'Chrome'
          : /Safari\//.test(ua) ? 'Safari' : 'Other';
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }
  const scr = (typeof screen !== 'undefined' && screen.width) ? `${screen.width}x${screen.height}` : '';

  const info = {
    id,
    os,
    browser,
    mobile: /Mobi|iPhone|iPad|Android/.test(ua),
    screen: scr,
    tz,
    stored,
    firstSeen
  };

  window.MudryDevice = { id, info, get: () => Object.assign({}, info) };

  // ---------- Attach the device to every student save ----------
  const STUDENT_DOC = /^(student_results|practice_results)\/[^/]+\/students\/[^/]+$|^physics_labs\/[^/]+$/;
  const isStudentDoc = ref => !!(ref && typeof ref.path === 'string' && STUDENT_DOC.test(ref.path));
  const plain = d => d && typeof d === 'object' && !Array.isArray(d) && Object.getPrototypeOf(d) === Object.prototype;

  function deviceFields(FV) {
    return {
      device: Object.assign({}, info, { lastSeen: Date.now() }),
      deviceSeen: { [id]: { os, browser, mobile: info.mobile, screen: scr, tz, last: FV ? FV.serverTimestamp() : Date.now() } }
    };
  }

  function patch() {
    const fb = window.firebase;
    if (!fb || !fb.firestore || !fb.firestore.DocumentReference) return false;
    const FV = fb.firestore.FieldValue;
    const DR = fb.firestore.DocumentReference.prototype;
    if (DR.__mudryDevice) return true;
    DR.__mudryDevice = true;

    const origSet = DR.set;
    DR.set = function (data, opts) {
      try {
        if (isStudentDoc(this) && plain(data) && !(opts && opts.mergeFields)) {
          const extra = deviceFields(FV);
          // A full overwrite (no merge) keeps only the current device; merged saves also keep the history map.
          data = (opts && opts.merge) ? Object.assign({}, data, extra) : Object.assign({}, data, { device: extra.device });
        }
      } catch (e) { /* never block a save */ }
      return origSet.call(this, data, opts);
    };

    const origUpdate = DR.update;
    DR.update = function (data) {
      try {
        if (arguments.length === 1 && isStudentDoc(this) && plain(data)) {
          const extra = deviceFields(FV);
          data = Object.assign({}, data, { device: extra.device, [`deviceSeen.${id}`]: extra.deviceSeen[id] });
          return origUpdate.call(this, data);
        }
      } catch (e) { /* never block a save */ }
      return origUpdate.apply(this, arguments);
    };

    const WB = fb.firestore.WriteBatch && fb.firestore.WriteBatch.prototype;
    if (WB && !WB.__mudryDevice) {
      WB.__mudryDevice = true;
      const bSet = WB.set;
      WB.set = function (ref, data, opts) {
        try {
          if (isStudentDoc(ref) && plain(data) && !(opts && opts.mergeFields)) {
            const extra = deviceFields(FV);
            data = (opts && opts.merge) ? Object.assign({}, data, extra) : Object.assign({}, data, { device: extra.device });
          }
        } catch (e) { /* never block a save */ }
        return bSet.call(this, ref, data, opts);
      };
    }
    return true;
  }

  if (!patch()) {
    // Firebase loaded after this file: keep trying briefly.
    let tries = 0;
    const t = setInterval(() => { if (patch() || ++tries > 100) clearInterval(t); }, 100);
  }

  // ---------- One-line notice on the sign-in screen ----------
  function addNotice() {
    try {
      if (document.querySelector('.mudry-device-note')) return;
      const host = document.querySelector('#loginGate .gate-card, .gate-card, #loginGate, #gate');
      if (!host) return;
      const p = document.createElement('p');
      p.className = 'mudry-device-note';
      p.textContent = '🔒 This page records which device you use to keep your work secure.';
      p.style.cssText = 'margin:0.6rem 0 0;font-size:0.78rem;line-height:1.3;opacity:0.75;text-align:center;';
      host.appendChild(p);
    } catch (e) { /* ignore */ }
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addNotice);
    else addNotice();
  }
})();
