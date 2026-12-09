// Roller Coaster Energy Lab — Google Sign-In gate, roster lookup, and Firestore progress + score sync.
// Path: student_results/unit3_day12_coaster_energy_studio/students/{studentId}
const ASSIGNMENT_ID = 'unit3_day12_coaster_energy_studio';
const MAX_POINTS = 10;
const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
const GUEST_KEY = 'ces_state_guest';

const tierForPeriod = p => (p === 0 ? 'honors' : [1, 2, 3].includes(p) ? 'conceptual' : 'cp');

class StudioAuth {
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

    this.gateBtn.addEventListener('click', () => this.signIn());
    document.getElementById('btnGateGuest').addEventListener('click', () => this.startGuest());
    document.getElementById('btnSignOut').addEventListener('click', () => this.signOut());
    document.getElementById('btnChipSignIn').addEventListener('click', () => this.signIn());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && this.saveTimer) this.flush(); });
    window.addEventListener('pagehide', () => { if (this.saveTimer) this.flush(); });
    window.addEventListener('beforeunload', e => {
      if (this.saveTimer || this.saving) { this.flush(); e.preventDefault(); e.returnValue = ''; }
    });

    const params = new URLSearchParams(window.location.search);
    if (params.has('preview')) {
      this.startPreview(params.get('view') || 'cp');
      return;
    }

    if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
      this.showError('Could not load Google Sign-In. Check your internet connection and refresh, or continue as a guest.');
      this.gateBtn.disabled = true;
      return;
    }
    this.db = firebase.firestore();
    firebase.auth().getRedirectResult().catch(err => this.showError(`Sign-in error: ${err.message || err.code}`));
    firebase.auth().onAuthStateChanged(user => this.handleUser(user));
  }

  showError(msg) { this.gateError.textContent = msg; this.gateError.hidden = !msg; }
  setGateBusy(text) { this.gateStatus.textContent = text || ''; this.gateBtn.hidden = !!text; }

  signIn() {
    if (!this.db) return;
    this.showError('');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    this.gateBtn.disabled = true;
    firebase.auth().signInWithPopup(provider)
      .catch(err => {
        if (err.code === 'auth/popup-blocked') firebase.auth().signInWithRedirect(provider);
        else if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
          this.showError(`Google Sign-In error: ${err.message || err.code}`);
        }
      })
      .finally(() => { this.gateBtn.disabled = false; });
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
  localKey() { return this.guest ? GUEST_KEY : `ces_state_${this.studentId}`; }

  static readLocal(key) {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      return window.CoasterLab.validState(s) ? s : null;
    } catch (e) { return null; }
  }

  showChip(name, track) {
    document.getElementById('userName').textContent = name;
    document.getElementById('userTrack').textContent = track || '';
    document.getElementById('userChip').hidden = false;
  }

  startPreview(view) {
    const tier = ['conceptual', 'cp', 'honors'].includes(view) ? view : 'cp';
    this.preview = true; this.guest = true;
    this.state = window.CoasterLab.newState();
    this.profile = { guest: true, preview: true, previewView: tier, tier, period: null, name: 'Preview Student' };
    this.started = true; this.gate.hidden = true;
    this.showChip('👁 Preview', '');
    document.getElementById('btnSignOut').hidden = true;
    this.onReady({ state: this.state, cloud: this, profile: this.profile });
    this.setIndicator('guest', 'Nothing is saved');
  }

  startGuest() {
    if (this.started) return;
    this.guest = true;
    this.state = StudioAuth.readLocal(GUEST_KEY) || window.CoasterLab.newState();
    this.profile = { guest: true, tier: 'cp', period: null, name: 'Guest' };
    this.started = true; this.gate.hidden = true;
    this.showChip('Guest', 'Not graded');
    document.getElementById('btnSignOut').hidden = true;
    document.getElementById('btnChipSignIn').hidden = false;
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
      if (doc.exists && doc.data() && window.CoasterLab.validState(doc.data().state)) {
        cloudState = doc.data().state;
      }
    } catch (e) { /* first visit */ }

    const localState = StudioAuth.readLocal(this.localKey());
    if (cloudState && localState) {
      this.state = (cloudState.savedAt || 0) >= (localState.savedAt || 0) ? cloudState : localState;
    } else {
      this.state = cloudState || localState || window.CoasterLab.newState();
    }

    this.started = true;
    this.gate.hidden = true;
    const trackLabel = isTeacher ? 'Teacher' : (tier === 'honors' ? 'Period 0 · Honors' : (period !== null ? `Period ${period}` : ''));
    this.showChip(displayName, trackLabel);
    document.getElementById('btnSignOut').hidden = false;
    document.getElementById('btnChipSignIn').hidden = true;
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
    this.setIndicator('busy', '⏳ Saving…');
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
      const s = window.CoasterLab.scoreState(this.state);
      const payload = this.sanitize({
        studentId: this.studentId,
        studentName: this.profile.name || this.studentId,
        email: this.profile.email || '',
        period: this.profile.period !== undefined && this.profile.period !== null ? this.profile.period : null,
        class_period: this.profile.period !== undefined && this.profile.period !== null ? this.profile.period : null,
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
      // Attach Firestore serverTimestamp sentinels AFTER JSON sanitization so they stay real Timestamps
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
  new StudioAuth(({ state, cloud, profile }) => {
    window.CoasterLab.start(state, cloud, profile);
  });
});
