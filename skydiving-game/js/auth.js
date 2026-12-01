// Terminal Velocity Lab — Google Sign-In, Roster Period Lookup, and Firestore Sync
// Student doc path: student_results/terminal_velocity_lab/students/{emailPrefix}
// Admin-only parent doc is never written from client code.

const ASSIGNMENT_ID = 'terminal_velocity_lab';
const MAX_POINTS = 10;
const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
const GUEST_KEY = 'tvlab_state_guest';
const tierForPeriod = p => (p === 0 ? 'honors' : [1, 2, 3].includes(p) ? 'conceptual' : 'cp');

class LabAuth {
  constructor(onReady) {
    this.onReady = onReady;
    this.started = false; this.guest = false; this.preview = false; this.stalled = false;
    this.saving = false; this.pending = false; this.saveTimer = null;
    this.gate = document.getElementById('loginGate');
    this.gateBtn = document.getElementById('btnGateSignIn');
    this.indicator = document.getElementById('saveIndicator');

    this.gateBtn.addEventListener('click', () => this.signIn());
    document.getElementById('btnGateGuest').addEventListener('click', () => this.startGuest());
    document.getElementById('btnSignOut').addEventListener('click', () => this.signOut());
    document.getElementById('btnChipSignIn').addEventListener('click', () => {
      if (this.preview) location.href = location.pathname; else this.signIn();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && this.saveTimer) this.flush(); });
    window.addEventListener('pagehide', () => { if (this.saveTimer) this.flush(); });

    const q = new URLSearchParams(location.search);
    if (q.has('preview') || (q.has('teacher') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
      this.startPreview(q);
      return;
    }
    if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) {
      this.showError('Could not load Google Sign-In. Refresh, or continue as a guest.');
      this.gateBtn.disabled = true;
      return;
    }
    this.db = firebase.firestore();
    firebase.auth().getRedirectResult().catch(err => this.showError(`Sign-in error: ${err.message || err.code}`));
    firebase.auth().onAuthStateChanged(user => this.handleUser(user));
  }

  showError(msg) { const el = document.getElementById('gateError'); el.textContent = msg; el.hidden = !msg; }
  setGateBusy(text) { document.getElementById('gateStatus').textContent = text || ''; this.gateBtn.hidden = !!text; }
  setIndicator(text) { this.indicator.textContent = text; }

  signIn() {
    if (!this.db) return;
    this.showError('');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    firebase.auth().signInWithPopup(provider).catch(err => {
      if (err.code === 'auth/popup-blocked') firebase.auth().signInWithRedirect(provider);
      else if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        this.showError(`Google Sign-In error: ${err.message || err.code}`);
      }
    });
  }

  async signOut() {
    if (!window.confirm('Sign out? Your work is saved to your school account.')) return;
    await this.flush();
    await firebase.auth().signOut();
    location.reload();
  }

  docRef() {
    return this.db.collection('student_results').doc(ASSIGNMENT_ID).collection('students').doc(this.studentId);
  }
  localKey() { return this.guest ? GUEST_KEY : `tvlab_state_${this.studentId}`; }
  static readLocal(key) {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      return window.TVLab.validState(s) ? s : null;
    } catch (e) { return null; }
  }

  begin(state, name, profile) {
    this.state = state; this.profile = profile; this.started = true;
    this.gate.hidden = true;
    document.getElementById('userName').textContent = name;
    this.onReady({ state, cloud: this, profile });
  }

  startPreview(q) {
    this.preview = true; this.guest = true;
    const view = q.get('view');
    const tier = ['conceptual', 'cp', 'honors'].includes(view) ? view : 'cp';
    const teacherPreview = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && q.has('teacher');
    this.begin(
      window.TVLab.newState(tier),
      teacherPreview ? '🧑‍🏫 Teacher preview' : '👁 Preview',
      { guest: true, preview: true, teacherPreview, tier, period: null, name: 'Preview' }
    );
    this.setIndicator('Nothing is saved');
    const chip = document.getElementById('btnChipSignIn');
    chip.hidden = false; chip.textContent = '🔑 Sign in with Google';
  }

  startGuest() {
    if (this.started) return;
    this.guest = true;
    this.begin(
      LabAuth.readLocal(GUEST_KEY) || window.TVLab.newState('cp'),
      '👤 Guest',
      { guest: true, tier: 'cp', period: null, name: 'Guest' }
    );
    const chip = document.getElementById('btnChipSignIn');
    chip.hidden = !this.db; chip.textContent = '🔑 Sign in with Google';
    this.setIndicator('💾 This device only');
  }

  async lookupPeriod(email) {
    if (TEACHER_EMAILS.includes(email)) return { period: 'T', teacher: true };
    try {
      const snap = await this.db.collection('roster').doc(this.studentId).get();
      if (snap.exists) {
        const d = snap.data();
        const p = d.class_period !== undefined && d.class_period !== null ? d.class_period
          : d.period !== undefined && d.period !== null ? d.period : null;
        if (p !== null) {
          const num = parseInt(p, 10);
          return { period: Number.isNaN(num) ? p : num };
        }
      }
    } catch (e) { console.warn('Roster lookup failed:', e); }
    return { period: null };
  }

  async handleUser(user) {
    if (!user) {
      if (this.started && !this.guest) location.reload();
      if (this.started) return;
      this.gate.hidden = false; this.setGateBusy('');
      return;
    }
    const email = (user.email || '').toLowerCase();
    if (!email.endsWith('@orangeusd.org') && !TEACHER_EMAILS.includes(email)) {
      this.showError(`${email} is not a school account. Use your @orangeusd.org account.`);
      firebase.auth().signOut();
      return;
    }
    if (this.started && this.guest) { this.flushLocal(); location.reload(); return; }
    if (this.started) return;

    this.user = user;
    this.studentId = email.split('@')[0];
    this.setGateBusy('Loading your saved work…');
    let cloudDoc = null;
    for (let tryNum = 1; ; tryNum++) {
      try {
        const snap = await this.docRef().get();
        cloudDoc = snap.exists ? snap.data() : null;
        break;
      } catch (e) {
        this.setGateBusy(`Can't reach the server. Retrying… (try ${tryNum})`);
        await new Promise(r => setTimeout(r, Math.min(10000, 2000 * tryNum)));
      }
    }
    const roster = await this.lookupPeriod(email);
    const tier = tierForPeriod(roster.period);
    const cloudState = cloudDoc && window.TVLab.validState(cloudDoc.labState) ? cloudDoc.labState : null;
    const localState = LabAuth.readLocal(this.localKey());
    let state = cloudState;
    if (localState && (!state || (localState.savedAt || 0) > (state.savedAt || 0))) state = localState;
    const guestState = LabAuth.readLocal(GUEST_KEY);
    if (!state && guestState) {
      state = guestState;
      try { localStorage.removeItem(GUEST_KEY); } catch (e) { /* ignore */ }
    }
    if (!state) state = window.TVLab.newState(tier);
    if (cloudDoc) state.bestPoints = Math.max(state.bestPoints || 0, cloudDoc.score || 0);
    document.getElementById('btnSignOut').hidden = false;
    this.begin(state, user.displayName || this.studentId, {
      guest: false, period: roster.period, teacher: !!roster.teacher,
      tier, name: user.displayName || this.studentId
    });
    if (state !== cloudState) this.queueSave(true); else this.setIndicator('☁️ Saved');
  }

  flushLocal() {
    if (!this.state || this.preview) return;
    try { localStorage.setItem(this.localKey(), JSON.stringify(this.state)); } catch (e) { /* blocked */ }
  }

  queueSave(immediate = false) {
    if (!this.state || this.preview) return;
    this.state.savedAt = Date.now();
    this.flushLocal();
    if (this.guest) return;
    clearTimeout(this.saveTimer);
    if (!this.stalled) this.setIndicator('⏳ Saving…');
    this.saveTimer = setTimeout(() => this.flush(), immediate ? 0 : 1500);
  }

  async flush() {
    clearTimeout(this.saveTimer); this.saveTimer = null;
    if (!this.state || !this.studentId || this.guest) return;
    if (this.saving) { this.pending = true; return; }
    this.saving = true;
    const payload = window.TVLab.buildPayload(this.state, this.studentId, this.profile, this.user);
    const slow = setTimeout(() => { this.stalled = true; this.setIndicator('⚠️ No connection: kept on this device'); }, 6000);
    try {
      await this.docRef().set(payload, { mergeFields: Object.keys(payload) });
      this.stalled = false; this.setIndicator('☁️ Saved');
    } catch (e) {
      console.error('Firestore save failed:', e);
      this.setIndicator('⚠️ Not saved: retrying');
      this.saveTimer = setTimeout(() => this.flush(), 8000);
    } finally {
      clearTimeout(slow); this.saving = false;
      if (this.pending) { this.pending = false; this.flush(); }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.labAuth = new LabAuth(({ state, cloud, profile }) => window.TVLab.start(state, cloud, profile));
});
