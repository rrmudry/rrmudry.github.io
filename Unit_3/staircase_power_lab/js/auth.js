// Staircase Mechanical Power Lab — Firebase Auth, @orangeusd.org gate, roster lookup,
// and Firestore auto-save. Never writes the admin-only parent doc; never writes undefined.

(function () {
  const ASSIGNMENT_ID = 'unit3_staircase_power_lab';
  const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
  const TEACHER_IDS = ['rmudry', 'ryan.mudry', 'ryanmudry'];
  const ALLOWED_DOMAIN = '@orangeusd.org';
  const GUEST_KEY = `${ASSIGNMENT_ID}_guest_v1`;

  const $ = id => document.getElementById(id);
  const auth = typeof firebase !== 'undefined' && firebase.auth ? firebase.auth() : null;
  const db = typeof firebase !== 'undefined' && firebase.firestore ? firebase.firestore() : null;

  const params = new URLSearchParams(location.search);
  const isPreview = params.has('preview');
  const previewView = params.get('view') || 'cp';
  const isTeacher = email => {
    const e = String(email || '').toLowerCase();
    return TEACHER_EMAILS.includes(e) || TEACHER_IDS.includes(e.split('@')[0]);
  };
  const tierForPeriod = p => (String(p) === '0' ? 'honors' : ['1', '2', '3'].includes(String(p)) ? 'conceptual' : 'cp');

  // Remove any undefined values so Firestore never throws Unsupported field value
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

  function buildPayload(st, prof) {
    const bestPts = Number(st.bestPoints || 0);
    const pct = Math.round((bestPts / 10) * 100);
    return clean({
      assignment_id: ASSIGNMENT_ID,
      student_id: prof.studentId,
      student_name: prof.name,
      email: prof.email,
      period: prof.period !== null && prof.period !== undefined ? String(prof.period) : '',
      tier: prof.tier,
      score: pct,
      points: Number(bestPts.toFixed(2)),
      max_points: 10,
      completed: !!st.complete,
      audit_runs: Number(st.auditRuns || 0),
      audit_fixes: Number(st.fixes || 0),
      mistakes: st.mistakes || {},
      state: st,
      updatedAt: Date.now()
    });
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

  function showApp(state, cloud, prof) {
    $('loginGate').hidden = true;
    $('userChip').hidden = false;
    $('userName').textContent = prof.name || 'Guest';
    $('userTrack').textContent = prof.preview ? 'Preview'
      : prof.guest ? 'Guest'
      : prof.teacher ? 'Teacher'
      : prof.period !== null && prof.period !== undefined
        ? `Period ${prof.period}${prof.period === 0 ? ' · Honors' : ''}`
        : '';
    $('btnSignOut').hidden = !!(prof.guest || prof.preview);
    $('btnChipSignIn').hidden = !prof.guest;
    if (prof.preview) setSaveStatus('Nothing is saved', '');
    else if (prof.guest) setSaveStatus('Saved on this device', '');
    window.StairLabApp.start(state, cloud, prof);
  }

  function startGuest() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(GUEST_KEY)); } catch (e) { /* ignore */ }
    const st = window.StairLabApp.validState(saved) ? saved : window.StairLabApp.newState();
    const prof = { guest: true, preview: false, teacher: false, name: 'Guest', tier: 'cp', period: null, studentId: 'guest', email: '' };
    const cloud = {
      studentId: 'guest',
      save(s) {
        try { localStorage.setItem(GUEST_KEY, JSON.stringify(s)); setSaveStatus('Saved on this device', 'save-ok'); }
        catch (e) { setSaveStatus('Could not save locally', 'save-err'); }
      }
    };
    showApp(st, cloud, prof);
  }

  function startPreview() {
    const t = ['conceptual', 'cp', 'honors'].includes(previewView) ? previewView : 'cp';
    const st = window.StairLabApp.newState();
    const prof = { guest: false, preview: true, teacher: false, name: 'Preview', tier: t, period: t === 'honors' ? 0 : 4, studentId: 'preview', email: '' };
    showApp(st, { studentId: 'preview', save() {} }, prof);
  }

  async function startSignedIn(user) {
    const email = String(user.email || '').toLowerCase();
    const teacher = isTeacher(email);
    if (!teacher && !email.endsWith(ALLOWED_DOMAIN)) {
      $('gateError').textContent = `Access restricted. Please sign in with your school ${ALLOWED_DOMAIN} Google account.`;
      $('gateError').hidden = false;
      $('gateStatus').textContent = '';
      if (auth) await auth.signOut();
      return;
    }

    const studentId = email.split('@')[0];
    $('gateStatus').textContent = 'Loading your saved lab…';
    const roster = teacher ? { period: null, name: user.displayName || 'Teacher' } : await lookupRoster(studentId);
    const tier = teacher ? 'honors' : (roster.period !== null ? tierForPeriod(roster.period) : 'cp');
    const prof = {
      guest: false, preview: false, teacher,
      studentId, email,
      name: roster.name || user.displayName || studentId,
      period: teacher ? 'T' : roster.period,
      tier
    };

    const ref = db ? db.collection('student_results').doc(ASSIGNMENT_ID).collection('students').doc(studentId) : null;
    let st = window.StairLabApp.newState();
    if (ref) {
      try {
        const snap = await ref.get();
        if (snap.exists) {
          const d = snap.data() || {};
          if (window.StairLabApp.validState(d.state)) st = d.state;
          if (typeof d.points === 'number') st.bestPoints = Math.max(st.bestPoints || 0, d.points);
        }
      } catch (e) {
        console.warn('Could not load saved state:', e);
      }
    }

    let saving = false;
    const cloud = {
      studentId,
      async save(s) {
        if (!ref || saving) return;
        saving = true;
        setSaveStatus('Saving…', '');
        try {
          const payload = buildPayload(s, prof);
          payload.timestamp = firebase.firestore.FieldValue.serverTimestamp();
          await ref.set(payload, { merge: true });
          setSaveStatus('Saved', 'save-ok');
        } catch (e) {
          console.error('Firestore save failed:', e);
          setSaveStatus('Save failed — retry', 'save-err');
        } finally {
          saving = false;
        }
      }
    };
    showApp(st, cloud, prof);
  }

  function init() {
    if (isPreview) return startPreview();
    $('btnGateGuest').addEventListener('click', startGuest);
    $('btnChipSignIn').addEventListener('click', () => { $('loginGate').hidden = false; });
    $('btnSignOut').addEventListener('click', async () => { if (auth) await auth.signOut(); location.reload(); });
    $('btnGateSignIn').addEventListener('click', async () => {
      if (!auth) return;
      $('gateError').hidden = true;
      $('gateStatus').textContent = 'Opening Google sign-in…';
      try {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ hd: 'orangeusd.org' });
        await auth.signInWithPopup(provider);
      } catch (e) {
        $('gateStatus').textContent = '';
        $('gateError').textContent = e.message || 'Sign-in did not complete. Try again.';
        $('gateError').hidden = false;
      }
    });

    if (auth) {
      auth.onAuthStateChanged(user => {
        if (user) startSignedIn(user);
        else $('gateStatus').textContent = '';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
