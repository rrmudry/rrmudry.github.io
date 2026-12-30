// Castle Crash Lab — Google Sign-In gate, roster lookup, and Firestore progress + score sync.
// Writes ONLY student_results/unit4_day4_castle_crash_lab/students/{studentId} (never parent doc).
const ASSIGNMENT_ID = 'unit4_day4_castle_crash_lab';
const MAX_POINTS = 10;
const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
const GUEST_KEY = 'ccl_state_guest';

const tierForPeriod = p => (p === 0 ? 'honors' : [1, 2, 3].includes(p) ? 'conceptual' : 'cp');

class CastleCrashAuth {
  constructor(onReady) {
    this.onReady = onReady;
    this.started = false;
    this.user = null;
    this.studentId = null;
    this.saveTimer = null;
    this.saving = false;
    this.pending = false;
    this.state = null;
    this.guest = false;
    this.preview = false;
    this.profile = null;

    this.gate = document.getElementById('loginGate');
    this.gateError = document.getElementById('gateError');
    this.gateBtn = document.getElementById('btnGateSignIn');
    this.gateStatus = document.getElementById('gateStatus');
    this.indicator = document.getElementById('saveIndicator');

    if (this.gateBtn) this.gateBtn.addEventListener('click', () => this.signIn());
    const guestBtn = document.getElementById('btnGateGuest');
    if (guestBtn) guestBtn.addEventListener('click', () => this.startGuest());
    const outBtn = document.getElementById('btnSignOut');
    if (outBtn) outBtn.addEventListener('click', () => this.signOut());
    const chipBtn = document.getElementById('btnChipSignIn');
    if (chipBtn) chipBtn.addEventListener('click', () => this.signIn());

    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && this.saveTimer) this.flush(); });
    window.addEventListener('pagehide', () => { if (this.saveTimer) this.flush(); });
    window.addEventListener('beforeunload', e => {
      if (this.saveTimer || this.saving) { this.flush(); e.preventDefault(); e.returnValue = ''; }
    });

    const params = new URLSearchParams(window.location.search);
    if (params.has('preview') || ['conceptual', 'cp', 'honors'].includes(params.get('view'))) {
      this.startPreview(params.get('view') || 'cp');
      return;
    }

    if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
      this.showError('Could not load Google Sign-In. Check your internet connection and refresh, or continue as a guest.');
      if (this.gateBtn) this.gateBtn.disabled = true;
      return;
    }
    this.db = firebase.firestore();
    firebase.auth().getRedirectResult().catch(err => this.showError(`Sign-in error: ${err.message || err.code}`));
    firebase.auth().onAuthStateChanged(user => this.handleUser(user));
  }

  showError(msg) { if (this.gateError) { this.gateError.textContent = msg; this.gateError.hidden = !msg; } }
  setGateBusy(text) { if (this.gateStatus) this.gateStatus.textContent = text || ''; if (this.gateBtn) this.gateBtn.hidden = !!text; }

  signIn() {
    if (!this.db) return;
    this.showError('');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    if (this.gateBtn) this.gateBtn.disabled = true;
    firebase.auth().signInWithPopup(provider)
      .catch(err => {
        if (err.code === 'auth/popup-blocked') firebase.auth().signInWithRedirect(provider);
        else if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
          this.showError(`Google Sign-In error: ${err.message || err.code}`);
        }
      })
      .finally(() => { if (this.gateBtn) this.gateBtn.disabled = false; });
  }

  async signOut() {
    if (!window.confirm('Sign out? Your progress is saved to your school account.')) return;
    await this.flush();
    await firebase.auth().signOut();
    window.location.reload();
  }

  docRef() {
    return this.db.collection('student_results').doc(ASSIGNMENT_ID).collection('students').doc(this.studentId);
  }
  localKey() { return this.guest ? GUEST_KEY : `ccl_state_${this.studentId}`; }

  static readLocal(key) {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      return window.Lesson.valid(s) ? s : null;
    } catch (e) { return null; }
  }

  showChip(name, track) {
    const n = document.getElementById('userName');
    const t = document.getElementById('userTrack');
    const c = document.getElementById('userChip');
    if (n) n.textContent = name;
    if (t) t.textContent = track || '';
    if (c) c.hidden = false;
  }

  startPreview(view) {
    const tier = ['conceptual', 'cp', 'honors'].includes(view) ? view : 'cp';
    this.preview = true; this.guest = true;
    this.state = window.Lesson.newState(tier === 'honors' ? 0 : tier === 'conceptual' ? 1 : 4, tier);
    this.profile = { guest: true, preview: true, tier, period: null, name: 'Preview Student' };
    this.started = true;
    if (this.gate) this.gate.hidden = true;
    this.showChip('Preview', '');
    const outBtn = document.getElementById('btnSignOut');
    if (outBtn) outBtn.hidden = true;
    this.onReady({ state: this.state, cloud: this, profile: this.profile });
    this.setIndicator('guest', 'Nothing saved');
  }

  startGuest() {
    if (this.started) return;
    this.guest = true;
    this.state = CastleCrashAuth.readLocal(GUEST_KEY) || window.Lesson.newState(null, 'cp');
    this.profile = { guest: true, tier: this.state.tier || 'cp', period: null, name: 'Guest' };
    this.started = true;
    if (this.gate) this.gate.hidden = true;
    this.showChip('Guest', 'Not graded');
    const outBtn = document.getElementById('btnSignOut');
    const chipBtn = document.getElementById('btnChipSignIn');
    if (outBtn) outBtn.hidden = true;
    if (chipBtn) chipBtn.hidden = false;
    this.onReady({ state: this.state, cloud: this, profile: this.profile });
    this.setIndicator('guest', 'Local only');
  }

  async handleUser(user) {
    if (!user) return;
    const email = (user.email || '').toLowerCase();
    const isTeacher = TEACHER_EMAILS.includes(email);
    if (!isTeacher && !email.endsWith('@orangeusd.org')) {
      this.showError(`Please sign in with your @orangeusd.org school account (signed in as ${email}).`);
      await firebase.auth().signOut();
      return;
    }
    this.setGateBusy('Loading your saved progress…');
    this.user = user;
    this.guest = false;
    this.studentId = email.split('@')[0];

    let period = null;
    let displayName = user.displayName || this.studentId;
    if (!isTeacher) {
      try {
        const snap = await this.db.collection('roster').doc(this.studentId).get();
        if (snap.exists) {
          const r = snap.data() || {};
          if (r.class_period !== undefined && r.class_period !== null) period = Number(r.class_period);
          if (r.first_name || r.last_name) displayName = `${r.first_name || ''} ${r.last_name || ''}`.trim();
        }
      } catch (e) { /* fallback CP */ }
    }
    const tier = isTeacher ? 'cp' : tierForPeriod(period);
    this.profile = {
      guest: false, teacher: isTeacher, tier,
      period: isTeacher ? 'T' : (period !== null ? period : null),
      name: displayName, email
    };

    let cloudState = null;
    try {
      const doc = await this.docRef().get();
      if (doc.exists && doc.data() && window.Lesson.valid(doc.data().state)) {
        cloudState = doc.data().state;
      }
    } catch (e) { /* first visit */ }

    const localState = CastleCrashAuth.readLocal(this.localKey());
    if (cloudState && localState) {
      this.state = (cloudState.savedAt || 0) >= (localState.savedAt || 0) ? cloudState : localState;
    } else {
      this.state = cloudState || localState || window.Lesson.newState(isTeacher ? null : period, tier);
    }

    this.started = true;
    if (this.gate) this.gate.hidden = true;
    const trackLabel = isTeacher ? 'Teacher' : (tier === 'honors' ? 'Period 0 · Honors' : (period !== null ? `Period ${period}` : ''));
    this.showChip(displayName, trackLabel);
    const outBtn = document.getElementById('btnSignOut');
    const chipBtn = document.getElementById('btnChipSignIn');
    if (outBtn) outBtn.hidden = false;
    if (chipBtn) chipBtn.hidden = true;
    this.onReady({ state: this.state, cloud: this, profile: this.profile });
    this.setIndicator('ok', 'Saved');
  }

  setIndicator(cls, text) {
    if (!this.indicator) return;
    this.indicator.className = `save-indicator save-${cls}`;
    this.indicator.textContent = text;
  }

  queueSave(immediate = false) {
    if (this.preview || !this.state) return;
    this.state.savedAt = Date.now();
    try { localStorage.setItem(this.localKey(), JSON.stringify(this.state)); } catch (e) {}
    if (this.guest) { this.setIndicator('guest', 'Local only'); return; }
    this.setIndicator('busy', 'Saving…');
    if (this.saveTimer) clearTimeout(this.saveTimer);
    if (immediate) return this.flush();
    this.saveTimer = setTimeout(() => this.flush(), 900);
  }

  sanitize(obj) {
    return JSON.parse(JSON.stringify(obj, (k, v) => (v === undefined ? null : v)));
  }

  async flush() {
    if (this.saveTimer) { clearTimeout(this.saveTimer); this.saveTimer = null; }
    if (this.guest || this.preview || !this.user || !this.state) return;
    if (this.saving) { this.pending = true; return; }
    this.saving = true;
    try {
      const s = window.Lesson.scoreState(this.state);
      const cleanPeriod = (this.profile.period !== undefined && this.profile.period !== null) ? this.profile.period : null;
      const payload = this.sanitize({
        studentId: this.studentId,
        studentName: this.profile.name || this.studentId,
        email: this.profile.email || '',
        period: cleanPeriod,
        class_period: cleanPeriod,
        tier: this.profile.tier || 'cp',
        score: s.points,
        points: s.points,
        maxScore: MAX_POINTS,
        maxPoints: MAX_POINTS,
        percentage: s.percentage,
        quizBest: s.quizBest,
        quiz_history: Array.isArray(s.quizHistory) ? s.quizHistory : [],
        done: s.done,
        progress: s.progress,
        firstTry: s.firstTry,
        minutes: s.minutes,
        mistakes: s.mistakes,
        cert: s.cert,
        isCompleted: s.points >= MAX_POINTS,
        state: this.state
      });
      payload.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
      payload.timestamp = firebase.firestore.FieldValue.serverTimestamp();
      await this.docRef().set(payload, { merge: true });
      this.setIndicator('ok', '✓ Saved');
    } catch (e) {
      console.error('Firestore save error:', e);
      this.setIndicator('err', '⚠ Save error');
    } finally {
      this.saving = false;
      if (this.pending) { this.pending = false; this.flush(); }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (window.CCLab && window.CCLab.bootCloud) {
    new CastleCrashAuth(payload => window.CCLab.bootCloud(payload));
  }
});
