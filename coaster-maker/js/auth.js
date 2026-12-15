// Coaster Forge 3D — Firebase Auth (@orangeusd.org + Guest), Roster lookup, Firestore progress sync & Class Engineering Leaderboard.
// Never writes admin-only parent docs; never writes undefined values.
(function () {
  const ASSIGNMENT_ID = 'coaster_forge_3d';
  const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
  const TEACHER_IDS = ['rmudry', 'ryan.mudry', 'ryanmudry'];
  const ALLOWED_DOMAIN = '@orangeusd.org';
  const LOCAL_KEY = 'coaster_forge_v2_guest';

  const $ = id => document.getElementById(id);
  const auth = typeof firebase !== 'undefined' && firebase.auth ? firebase.auth() : null;
  const db = typeof firebase !== 'undefined' && firebase.firestore ? firebase.firestore() : null;

  let currentProf = null;
  let saveTimer = 0;

  function isTeacher(email) {
    const e = String(email || '').toLowerCase();
    return TEACHER_EMAILS.includes(e) || TEACHER_IDS.includes(e.split('@')[0]);
  }

  function clean(obj) {
    if (obj === undefined || obj === null) return null;
    if (Array.isArray(obj)) return obj.map(clean);
    if (typeof obj === 'object') {
      const out = {};
      Object.keys(obj).forEach(k => {
        if (obj[k] !== undefined) out[k] = clean(obj[k]);
      });
      return out;
    }
    return obj;
  }

  function setSaveStatus(txt, cls) {
    const el = $('saveIndicator');
    if (!el) return;
    el.textContent = txt;
    el.className = 'save-indicator ' + (cls || '');
  }

  async function lookupRoster(studentId) {
    if (!db) return { period: null, name: null };
    try {
      const snap = await db.collection('roster').doc(studentId).get();
      if (!snap.exists) return { period: null, name: null };
      const d = snap.data() || {};
      const rawP = d.class_period !== undefined ? d.class_period : d.period;
      const period = rawP !== undefined && rawP !== null && rawP !== '' ? Number(rawP) : null;
      return { period: isFinite(period) ? period : null, name: d.name || d.student_name || null };
    } catch (e) {
      return { period: null, name: null };
    }
  }

  function summarizeProgress(progress) {
    const contracts = (progress && progress.contracts) || {};
    let totalPoints = 0;
    let totalStars = 0;
    let passedCount = 0;
    let bestThrill = Number(progress && progress.bestThrill) || 0;
    Object.values(contracts).forEach(c => {
      if (!c) return;
      totalPoints += Number(c.points) || 0;
      totalStars += Number(c.stars) || 0;
      if (c.passed) passedCount += 1;
      if ((Number(c.bestThrill) || 0) > bestThrill) bestThrill = Number(c.bestThrill) || 0;
    });
    const pct = Math.min(100, Math.round((totalPoints / 900) * 100));
    const gradePts = Number(((totalPoints / 900) * 10).toFixed(2));
    return { totalPoints, totalStars, passedCount, bestThrill, pct, gradePts };
  }

  function buildStudentPayload(progress, prof) {
    const sum = summarizeProgress(progress);
    const deviceId = (window.DeviceId && typeof window.DeviceId.get === 'function') ? window.DeviceId.get() : null;
    return clean({
      assignment_id: ASSIGNMENT_ID,
      student_id: prof.studentId,
      student_name: prof.name || prof.studentId,
      email: prof.email || '',
      period: prof.period !== null && prof.period !== undefined ? String(prof.period) : '',
      score: sum.pct,
      points: sum.gradePts,
      max_points: 10,
      engineering_points: sum.totalPoints,
      max_engineering_points: 900,
      stars: sum.totalStars,
      max_stars: 18,
      contracts_passed: sum.passedCount,
      best_thrill: sum.bestThrill,
      completed: sum.passedCount >= 6,
      progress: progress,
      device_id: deviceId,
      updatedAt: Date.now()
    });
  }

  function buildLeaderboardPayload(progress, prof) {
    const sum = summarizeProgress(progress);
    const fullName = String(prof.name || prof.studentId || 'Engineer').trim();
    const parts = fullName.split(/\s+/);
    const displayName = parts.length > 1
      ? `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`
      : fullName.slice(0, 18);
    return clean({
      student_id: prof.studentId,
      display_name: displayName,
      period: prof.period !== null && prof.period !== undefined ? String(prof.period) : (prof.teacher ? 'T' : ''),
      engineering_points: sum.totalPoints,
      stars: sum.totalStars,
      contracts_passed: sum.passedCount,
      best_thrill: sum.bestThrill,
      rank_key: sum.totalPoints * 1000 + sum.bestThrill,
      updatedAt: Date.now()
    });
  }

  async function saveCloudNow(progress) {
    if (!currentProf) return;
    if (currentProf.guest || !db) {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(progress));
        setSaveStatus('Saved locally', 'save-ok');
      } catch (e) {
        setSaveStatus('Local save error', 'save-err');
      }
      return;
    }

    setSaveStatus('Saving…', '');
    try {
      const payload = buildStudentPayload(progress, currentProf);
      await db.collection('student_results').doc(ASSIGNMENT_ID)
        .collection('students').doc(currentProf.studentId)
        .set(payload, { merge: true });

      const sum = summarizeProgress(progress);
      if (sum.totalPoints > 0 || sum.bestThrill > 0) {
        try {
          const lbPayload = buildLeaderboardPayload(progress, currentProf);
          await db.collection('coaster_forge_leaderboard').doc(currentProf.studentId)
            .set(lbPayload, { merge: true });
        } catch (lbErr) {
          console.warn('Leaderboard write skipped:', lbErr && lbErr.message);
        }
      }
      setSaveStatus('Saved ✓', 'save-ok');
    } catch (e) {
      console.error('Firestore save failed:', e);
      setSaveStatus('Save failed', 'save-err');
    }
  }

  function scheduleSave(progress) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveCloudNow(progress), 450);
  }

  async function fetchLeaderboard() {
    if (!db) return [];
    try {
      const snap = await db.collection('coaster_forge_leaderboard')
        .orderBy('rank_key', 'desc')
        .limit(15)
        .get();
      return snap.docs.map(d => d.data());
    } catch (e) {
      console.warn('Leaderboard read failed:', e && e.message);
      return [];
    }
  }

  function updateHeaderUser(prof) {
    const chip = $('userChip');
    if (!chip) return;
    chip.hidden = false;
    $('userName').textContent = prof.name || 'Guest';
    $('userPeriod').textContent = prof.guest ? 'Guest (Not Graded)'
      : prof.teacher ? 'Teacher'
      : (prof.period !== null && prof.period !== undefined ? `P${prof.period}` : '');
    $('btnSignOut').hidden = !!prof.guest;
    $('btnChipSignIn').hidden = !prof.guest;
  }

  function bootAppWith(progress, prof) {
    currentProf = prof;
    const gate = $('loginGate');
    if (gate) gate.hidden = true;
    updateHeaderUser(prof);
    if (prof.guest) setSaveStatus('Guest · Local', '');
    else setSaveStatus('Synced ✓', 'save-ok');
    if (window.CoasterApp && typeof window.CoasterApp.start === 'function') {
      window.CoasterApp.start(progress, {
        prof,
        save: scheduleSave,
        saveNow: saveCloudNow,
        fetchLeaderboard
      });
    }
  }

  function startGuest() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); } catch (e) {}
    const prof = { guest: true, teacher: false, name: 'Guest', period: null, studentId: 'guest', email: '' };
    bootAppWith(saved, prof);
  }

  async function startSignedIn(user) {
    const email = String(user.email || '').toLowerCase();
    const teacher = isTeacher(email);
    if (!teacher && !email.endsWith(ALLOWED_DOMAIN)) {
      const errEl = $('gateError');
      if (errEl) {
        errEl.textContent = `Please sign in with your school ${ALLOWED_DOMAIN} account.`;
        errEl.hidden = false;
      }
      if (auth) await auth.signOut();
      return;
    }
    const studentId = email.split('@')[0];
    const roster = teacher ? { period: 'T', name: user.displayName || 'Mr. Mudry' } : await lookupRoster(studentId);
    const prof = {
      guest: false,
      teacher,
      studentId,
      email,
      name: roster.name || user.displayName || studentId,
      period: roster.period
    };

    let cloudProgress = null;
    if (db) {
      try {
        const snap = await db.collection('student_results').doc(ASSIGNMENT_ID)
          .collection('students').doc(studentId).get();
        if (snap.exists) {
          const d = snap.data() || {};
          if (d.progress) cloudProgress = d.progress;
        }
      } catch (e) {
        console.warn('Could not load saved progress:', e && e.message);
      }
    }
    bootAppWith(cloudProgress, prof);
  }

  function triggerGoogleSignIn() {
    if (!auth) return startGuest();
    const errEl = $('gateError');
    if (errEl) errEl.hidden = true;
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    auth.signInWithPopup(provider).catch(err => {
      if (err && err.code === 'auth/popup-blocked') {
        auth.signInWithRedirect(provider);
      } else if (err && err.code !== 'auth/popup-closed-by-user' && errEl) {
        errEl.textContent = err.message || 'Sign-in failed. Try again or continue as Guest.';
        errEl.hidden = false;
      }
    });
  }

  function initAuth() {
    const btnIn = $('btnGateSignIn');
    const btnGuest = $('btnGateGuest');
    const btnChipIn = $('btnChipSignIn');
    const btnOut = $('btnSignOut');

    if (btnIn) btnIn.addEventListener('click', triggerGoogleSignIn);
    if (btnChipIn) btnChipIn.addEventListener('click', triggerGoogleSignIn);
    if (btnGuest) btnGuest.addEventListener('click', startGuest);
    if (btnOut) btnOut.addEventListener('click', async () => {
      if (auth) await auth.signOut();
      location.reload();
    });

    // If URL has ?guest=1 or Firebase is unavailable, go straight to guest
    if (!auth || new URLSearchParams(location.search).has('guest')) {
      startGuest();
      return;
    }

    let handled = false;
    auth.onAuthStateChanged(user => {
      if (user) {
        handled = true;
        startSignedIn(user);
      } else if (!handled) {
        const gate = $('loginGate');
        if (gate) gate.hidden = false;
      }
    });
  }

  window.CoasterAuth = { initAuth, summarizeProgress, ASSIGNMENT_ID };
  document.addEventListener('DOMContentLoaded', initAuth);
})();
