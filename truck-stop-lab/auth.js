// Truck Stop Lab: Google sign-in, roster lookup and Firestore saving, the same way as Rocket Cart Lab.
// Writes ONLY student_results/unit4_day2_truck_stop_lab/students/{studentId}, never the parent doc.
// The page waits on TSAuth.ready, which gives { key, cloud, profile }. key is where this person's work lives in localStorage.
(function () {
  const ASSIGNMENT_ID = 'unit4_day2_truck_stop_lab', MAX_POINTS = 10;
  const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
  const $ = i => document.getElementById(i);
  let db = null, user = null, id = null, profile = null, go, timer = 0, saving = false, next = null, started = false;
  const ready = new Promise(r => { go = r; });
  const params = new URLSearchParams(location.search);
  const error = t => { $('gateError').textContent = t; $('gateError').hidden = !t; };
  const busy = t => { $('gateStatus').textContent = t || ''; $('btnGateSignIn').hidden = !!t; };
  const mark = (cls, t) => { $('saved').className = cls; $('saved').textContent = t; };
  const docRef = () => db.collection('student_results').doc(ASSIGNMENT_ID).collection('students').doc(id);

  function start(key, cloud, p) {
    if (started) return;
    started = true; profile = p;
    $('loginGate').hidden = true;
    $('whoName').textContent = p.name;
    $('btnOut').textContent = p.guest ? 'Sign in' : 'Sign out';
    $('btnOut').hidden = !!p.preview;
    mark(p.guest ? '' : 'ok', p.preview ? 'Nothing is saved' : p.guest ? 'Not graded' : '✓ Saved');
    go({ key, cloud, profile: p });
  }
  function signIn() {
    if (!db) return;
    error('');
    if (user) return handle(user);          // the last try could not load saved work
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    $('btnGateSignIn').disabled = true;
    firebase.auth().signInWithPopup(provider).catch(e => {
      if (e.code === 'auth/popup-blocked') firebase.auth().signInWithRedirect(provider);
      else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') error(`Google sign-in error: ${e.message || e.code}`);
    }).finally(() => { $('btnGateSignIn').disabled = false; });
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
        const r = await db.collection('roster').doc(id).get(), d = (r.exists && r.data()) || {};
        if (d.class_period !== undefined && d.class_period !== null) period = Number(d.class_period);
        if (d.first_name || d.last_name) name = `${d.first_name || ''} ${d.last_name || ''}`.trim();
      } catch (e) { /* no roster entry: the period stays blank */ }
    }
    try {
      const doc = await docRef().get();
      if (doc.exists) cloud = doc.data();
    } catch (e) {
      // Never start blank here. That would save an empty lab over the student's real work.
      busy(''); return error('Your saved work did not load. Check the internet, then press Sign in again.');
    }
    start(`tsl-${id}`, cloud, { guest: false, teacher, period: teacher ? 'T' : period, name, email });
  }

  // o = { state, back, rec, score, savedAt }. The work goes in as text because Firestore refuses arrays inside arrays.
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
      const s = o.score, stamp = firebase.firestore.FieldValue.serverTimestamp();
      await docRef().set({
        studentId: id, studentName: profile.name || id, email: profile.email || '',
        period: profile.period, class_period: profile.period,
        score: s.points, points: s.points, maxScore: MAX_POINTS, maxPoints: MAX_POINTS, percentage: s.percentage,
        guidedPoints: s.guided, quizBest: s.quizBest, quiz_history: s.attempts, done: s.done, firstTry: s.firstTry, tries: s.tries, minutes: s.minutes, stepSeconds: s.seconds,
        isCompleted: s.points >= MAX_POINTS,
        stateJson: JSON.stringify(o.state), backJson: JSON.stringify(o.back), recJson: JSON.stringify(o.rec), savedAt: o.savedAt,
        updatedAt: stamp, timestamp: stamp
      }, { merge: true });
      if (!next) mark('ok', '✓ Saved');
    } catch (e) {
      console.error('Save error:', e);
      mark('err', 'Not saved yet. Trying again.');
      next = next || o; timer = setTimeout(flush, 8000);
      saving = false; return;
    }
    saving = false;
    if (next) flush();
  }

  $('btnGateSignIn').onclick = signIn;
  $('btnGateGuest').onclick = () => start('truck-stop-lab-2', null, { guest: true, name: 'Guest' });
  $('btnOut').onclick = async () => {
    if (profile.guest) return location.reload();
    if (!confirm('Sign out? Your work is saved to your school account.')) return;
    await flush(); await firebase.auth().signOut(); location.reload();
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && next) flush(); });
  addEventListener('pagehide', () => { if (next) flush(); });

  window.TSAuth = { ready, queue, ASSIGNMENT_ID, isPublic: false };
  if (params.has('preview')) start('tsl-preview', null, { guest: true, preview: true, name: 'Preview' });
  else if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
    error('Google sign-in did not load. Check the internet and refresh, or continue as a guest.');
    $('btnGateSignIn').disabled = true;
  } else {
    db = firebase.firestore();
    firebase.auth().getRedirectResult().catch(e => error(`Sign-in error: ${e.message || e.code}`));
    firebase.auth().onAuthStateChanged(handle);
  }
})();
