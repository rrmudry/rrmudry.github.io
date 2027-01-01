// Robot Walk Lab: Google sign-in, roster lookup and Firestore saving.
// Writes ONLY student_results/unit2_distance_displacement_lab/students/{studentId}, never the parent doc.
// The page waits on DDAuth.ready, which gives { key, cloud, profile }.
(function () {
  const ASSIGNMENT_ID = 'unit2_distance_displacement_lab', MAX_POINTS = 10;
  const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
  const $ = i => document.getElementById(i);
  let db = null, user = null, id = null, profile = null, go, timer = 0, saving = false, next = null, started = false;
  const ready = new Promise(r => { go = r; });
  const params = new URLSearchParams(location.search);
  const error = t => { if ($('gateError')) { $('gateError').textContent = t; $('gateError').hidden = !t; } };
  const busy = t => { if ($('gateStatus')) $('gateStatus').textContent = t || ''; if ($('btnGateSignIn')) $('btnGateSignIn').hidden = !!t; };
  const mark = (cls, t) => { if ($('saved')) { $('saved').className = cls; $('saved').textContent = t; } };
  const docRef = () => db.collection('student_results').doc(ASSIGNMENT_ID).collection('students').doc(id);
  const clean = (v, fallback = null) => (v !== undefined && v !== null ? v : fallback);

  function start(key, cloud, p) {
    if (started) return;
    started = true; profile = p;
    if ($('loginGate')) $('loginGate').hidden = true;
    if ($('whoName')) $('whoName').textContent = p.name;
    if ($('btnOut')) {
      $('btnOut').textContent = p.guest ? 'Sign in' : 'Sign out';
      $('btnOut').hidden = !!p.preview;
    }
    mark(p.guest ? '' : 'ok', p.preview ? 'Preview (not saved)' : p.guest ? 'Guest (not graded)' : '✓ Saved');
    go({ key, cloud, profile: p });
  }

  function signIn() {
    if (!db) return;
    error('');
    if (user) return handle(user);
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    $('btnGateSignIn').disabled = true;
    firebase.auth().signInWithPopup(provider).catch(e => {
      if (e.code === 'auth/popup-blocked') firebase.auth().signInWithRedirect(provider);
      else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
        error(`Google sign-in error: ${e.message || e.code}`);
      }
    }).finally(() => { if ($('btnGateSignIn')) $('btnGateSignIn').disabled = false; });
  }

  async function handle(u) {
    if (!u || started) return;
    const email = (u.email || '').toLowerCase(), teacher = TEACHER_EMAILS.includes(email);
    if (!teacher && !email.endsWith('@orangeusd.org')) {
      error(`Please sign in with your @orangeusd.org school account (signed in as ${email}).`);
      return firebase.auth().signOut();
    }
    busy('Loading your saved work…');
    user = u; id = email.split('@')[0];
    let period = null, name = u.displayName || id, cloud = null;
    if (!teacher) {
      try {
        const r = await db.collection('roster').doc(id).get();
        const d = (r.exists && r.data()) || {};
        if (d.class_period !== undefined && d.class_period !== null) period = Number(d.class_period);
        if (d.first_name || d.last_name) name = `${d.first_name || ''} ${d.last_name || ''}`.trim();
      } catch (e) { /* no roster entry */ }
    }
    try {
      const doc = await docRef().get();
      if (doc.exists) cloud = doc.data();
    } catch (e) {
      busy('');
      return error('Your saved work did not load. Check the internet, then press Sign in again.');
    }
    start(`ddl-${id}`, cloud, { guest: false, teacher, period: teacher ? 'T' : period, name, email });
  }

  function queue(o, now) {
    if (!profile || profile.guest) return;
    next = o; mark('busy', 'Saving…'); clearTimeout(timer);
    timer = setTimeout(flush, now ? 0 : 900);
  }

  async function flush() {
    clearTimeout(timer); timer = 0;
    if (saving || !next) return;
    const o = next; next = null; saving = true;
    try {
      const s = o.score || {};
      const stamp = firebase.firestore.FieldValue.serverTimestamp();
      const payload = {
        studentId: clean(id, ''),
        studentName: clean(profile.name, id),
        email: clean(profile.email, ''),
        period: clean(profile.period, null),
        class_period: clean(profile.period, null),
        score: clean(s.points, 0),
        points: clean(s.points, 0),
        maxScore: MAX_POINTS,
        maxPoints: MAX_POINTS,
        percentage: clean(s.percentage, 0),
        guidedPoints: clean(s.guided, 0),
        quizBest: clean(s.quizBest, 0),
        quiz_history: Array.isArray(s.attempts) ? s.attempts : [],
        done: clean(s.done, {}),
        firstTry: clean(s.firstTry, 0),
        tries: clean(s.tries, {}),
        minutes: clean(s.minutes, 0),
        stepSeconds: clean(s.seconds, {}),
        isCompleted: Number(s.points || 0) >= MAX_POINTS,
        stateJson: JSON.stringify(clean(o.state, {})),
        backJson: JSON.stringify(Array.isArray(o.back) ? o.back : []),
        recJson: JSON.stringify(clean(o.rec, {})),
        savedAt: clean(o.savedAt, Date.now()),
        updatedAt: stamp,
        timestamp: stamp
      };
      await docRef().set(payload, { merge: true });
      if (!next) mark('ok', '✓ Saved');
    } catch (e) {
      console.error('Save error:', e);
      mark('err', 'Not saved yet. Trying again.');
      next = next || o;
      timer = setTimeout(flush, 8000);
      saving = false;
      return;
    }
    saving = false;
    if (next) flush();
  }

  if ($('btnGateSignIn')) $('btnGateSignIn').onclick = signIn;
  if ($('btnGateGuest')) $('btnGateGuest').onclick = () => start('filamech-distance-lab-guest', null, { guest: true, name: 'Guest' });
  if ($('btnOut')) {
    $('btnOut').onclick = async () => {
      if (profile.guest) return location.reload();
      if (!confirm('Sign out? Your work is saved to your school account.')) return;
      await flush();
      await firebase.auth().signOut();
      location.reload();
    };
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && next) flush(); });
  addEventListener('pagehide', () => { if (next) flush(); });

  window.DDAuth = { ready, queue, ASSIGNMENT_ID, isPublic: false };
  if (params.has('preview')) start('ddl-preview', null, { guest: true, preview: true, name: 'Preview' });
  else if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
    error('Google sign-in did not load. Check the internet and refresh, or continue as a guest.');
    if ($('btnGateSignIn')) $('btnGateSignIn').disabled = true;
  } else {
    db = firebase.firestore();
    firebase.auth().getRedirectResult().catch(e => error(`Sign-in error: ${e.message || e.code}`));
    firebase.auth().onAuthStateChanged(handle);
  }
})();
