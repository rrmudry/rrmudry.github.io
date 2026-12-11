// Jumpeez Pop-Up Energy Lab — Google Sign-In gate, roster lookup, and Firestore progress + score sync.
// Path: student_results/unit3_day14_jumpeez_lab/students/{studentId}
const ASSIGNMENT_ID = 'unit3_day14_jumpeez_lab';
const MAX_POINTS = 10;
const TEACHER_EMAILS = ['rmudry@orangeusd.org', 'ryan.mudry@gmail.com', 'ryanmudry@gmail.com'];
const GUEST_KEY = 'jl_state_guest';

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
    this.stalled = false;
    this.profile = null;
    this.rosterDirectory = null;
    this._rosterListeners = [];
    this.mysteryCatalog = null;
    this._catalogListeners = [];
    this.periodGroups = null;
    this._groupListeners = [];

    this.gate = document.getElementById('loginGate');
    this.gateError = document.getElementById('gateError');
    this.gateBtn = document.getElementById('btnGateSignIn');
    this.gateStatus = document.getElementById('gateStatus');
    this.indicator = document.getElementById('saveIndicator');

    this.gateBtn.addEventListener('click', () => this.signIn());
    document.getElementById('btnGateGuest').addEventListener('click', () => this.startGuest());
    document.getElementById('btnSignOut').addEventListener('click', () => this.signOut());
    document.getElementById('btnChipSignIn').addEventListener('click', () => this.signIn());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && this.saveTimer) this.flush();
    });
    window.addEventListener('pagehide', () => { if (this.saveTimer) this.flush(); });
    window.addEventListener('beforeunload', e => {
      if (this.saveTimer || this.saving) {
        this.flush();
        e.preventDefault();
        e.returnValue = '';
      }
    });

    const params = new URLSearchParams(window.location.search);
    this.asPeriod = params.get('asPeriod');
    this.freshStart = params.has('fresh') || params.has('reset');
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
  localKey() { return this.guest ? GUEST_KEY : `jl_state_${this.studentId}`; }

  static readLocal(key) {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      return JumpeezLab.validState(s) ? s : null;
    } catch (e) { return null; }
  }

  showChip(name, track) {
    document.getElementById('userName').textContent = name;
    document.getElementById('userTrack').textContent = track || '';
    document.getElementById('userChip').hidden = false;
  }

  onRosterReady(fn) {
    if (this.rosterDirectory) fn(this.rosterDirectory);
    else this._rosterListeners.push(fn);
  }

  onCatalogReady(fn) {
    if (this.mysteryCatalog) fn(this.mysteryCatalog);
    else this._catalogListeners.push(fn);
  }

  onGroupsReady(fn) {
    if (this.periodGroups !== null) fn(this.periodGroups);
    else this._groupListeners.push(fn);
  }

  samplePeriodGroups() {
    const s = window.JL ? window.JL.sampleData() : null;
    if (!s) return [];
    return [{
      id: '4_sample_lead',
      leaderId: 'sample_lead',
      leaderName: 'Alex Rivera',
      teamName: 'Foam Rockets',
      period: 4,
      memberNames: ['Alex Rivera', 'Jordan Kim', 'Preview Student'],
      guidedPoints: 4.5,
      trialsCount: 5,
      sharedState: {
        setup: s.setup,
        prediction: 'lower',
        parts: { setup: { i: 4, far: 4, done: true }, measure: { i: 5, far: 5, done: true }, graph: { i: 8, far: 8, done: true }, predict: { i: 0, far: 0, done: false } },
        pg: { s_team: { ok: true }, g_pe: { ok: true }, g_axes: { ok: true }, g_pat: { ok: true } },
        trials: s.trials,
        graph: { plotted: 5, eAvg: window.JL.avgEnergy(s.trials) },
        mysteries: { A: null, B: null, C: null },
        current: 'predict'
      }
    }];
  }

  sampleMysteryCatalog() {
    return [
      { id: 'top_01', name: '#01 — Mini Star', desc: '5-point star' },
      { id: 'top_02', name: '#02 — Hex Nut', desc: 'Chunky 6-sided hex nut' },
      { id: 'top_03', name: '#03 — Royal Crown', desc: '6-point royal crown' },
      { id: 'top_04', name: '#04 — UFO Saucer', desc: 'Flying saucer disc' },
      { id: 'top_05', name: '#05 — Cog Gear', desc: '8-tooth gear' },
      { id: 'top_06', name: '#06 — Stepped Pyramid', desc: '3-tier stepped pyramid' },
      { id: 'top_07', name: '#07 — Ninja Shuriken', desc: '4-blade ninja shuriken' },
      { id: 'top_08', name: '#08 — Lucky Clover', desc: '4-leaf clover' },
      { id: 'top_09', name: '#09 — Lotus Flower', desc: '6-petal lotus flower' },
      { id: 'top_10', name: '#10 — Volcano Crater', desc: 'Ridged volcano crater' },
      { id: 'top_11', name: '#11 — Top Hat', desc: "Gentleman's top hat" },
      { id: 'top_12', name: '#12 — Twisted Vortex', desc: 'Helical 6-fin vortex' },
      { id: 'top_13', name: '#13 — Cut Diamond', desc: '12-facet cut diamond' },
      { id: 'top_14', name: '#14 — Castle Rook', desc: 'Medieval castle rook' }
    ];
  }

  sampleRosterDirectory() {
    const sample = ['Alex Rivera', 'Jordan Kim', 'Maya Patel', 'Sam Torres'];
    return { '0': sample, '1': sample, '2': sample, '3': sample, '4': sample, '5': sample, '6': sample };
  }

  startPreview(view) {
    const tier = ['conceptual', 'cp', 'honors'].includes(view) ? view : 'cp';
    this.preview = true; this.guest = true;
    this.rosterDirectory = this.sampleRosterDirectory();
    this.mysteryCatalog = this.sampleMysteryCatalog();
    this.periodGroups = this.samplePeriodGroups();
    this.state = JumpeezLab.newState();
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
    this.rosterDirectory = this.sampleRosterDirectory();
    this.mysteryCatalog = this.sampleMysteryCatalog();
    this.state = StudioAuth.readLocal(GUEST_KEY) || JumpeezLab.newState();
    this.profile = { guest: true, tier: 'cp', period: null, name: 'Guest Student' };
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
    let rosterLoaded = false;
    let displayName = user.displayName || this.studentId;
    if (!isTeacher) {
      try {
        const snap = await this.db.collection('roster').doc(this.studentId).get();
        rosterLoaded = true;
        if (snap.exists) {
          const r = snap.data() || {};
          if (r.class_period !== undefined && r.class_period !== null) period = Number(r.class_period);
          if (r.first_name || r.last_name) displayName = `${r.first_name || ''} ${r.last_name || ''}`.trim();
        }
      } catch (e) { /* fallback to default CP */ }
    }
    const simStudent = isTeacher && this.asPeriod !== null && /^[0-6]$/.test(this.asPeriod);
    const simPeriod = simStudent ? Number(this.asPeriod) : null;
    if (simStudent) period = simPeriod;
    const tier = simStudent ? tierForPeriod(simPeriod) : (isTeacher ? 'cp' : tierForPeriod(period));
    this.profile = {
      guest: false,
      teacher: isTeacher,
      simStudent,
      rosterLoaded: isTeacher ? true : rosterLoaded,
      tier,
      period: simStudent ? simPeriod : (isTeacher ? 'T' : (period !== null ? period : null)),
      name: displayName,
      email
    };

    if (isTeacher && this.freshStart) {
      try { localStorage.removeItem(this.localKey()); } catch (e) { /* ignore */ }
      this.state = JumpeezLab.newState();
      try {
        const u = new URL(window.location.href);
        u.searchParams.delete('fresh');
        u.searchParams.delete('reset');
        window.history.replaceState({}, '', u.toString());
      } catch (e) { /* ignore */ }
    } else {
      let cloudState = null;
      try {
        const doc = await this.docRef().get();
        if (doc.exists && doc.data() && JumpeezLab.validState(doc.data().state)) {
          cloudState = doc.data().state;
        }
      } catch (e) { /* offline or first visit */ }

      const localState = StudioAuth.readLocal(this.localKey());
      if (cloudState && localState) {
        this.state = (cloudState.savedAt || 0) >= (localState.savedAt || 0) ? cloudState : localState;
      } else {
        this.state = cloudState || localState || JumpeezLab.newState();
      }
    }

    this.started = true;
    this.gate.hidden = true;
    const trackLabel = simStudent
      ? `Period ${simPeriod} (Test)`
      : (isTeacher ? 'Teacher' : (tier === 'honors' ? 'Period 0 · Honors' : (period !== null ? `Period ${period}` : '')));
    this.showChip(displayName, trackLabel);
    document.getElementById('btnSignOut').hidden = false;
    document.getElementById('btnChipSignIn').hidden = true;
    this.onReady({ state: this.state, cloud: this, profile: this.profile });
    this.setIndicator('ok', 'Saved');

    await this.refreshCatalog();
    await this.loadPeriodGroups();
  }

  async loadPeriodGroups() {
    if (this.guest || this.preview || !this.db) return this.periodGroups || [];
    const p = this.profile && this.profile.period;
    const periodNum = (p !== null && p !== undefined && p !== 'T') ? Number(p) : null;
    try {
      const col = this.db.collection('jumpeez_groups');
      const snap = (periodNum !== null && Number.isInteger(periodNum) && periodNum >= 0 && periodNum <= 6)
        ? await col.where('period', '==', periodNum).get()
        : await col.get();
      const list = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (d && d.sharedState) list.push(Object.assign({ id: doc.id }, d));
      });
      list.sort((a, b) => (b.guidedPoints || 0) - (a.guidedPoints || 0) || (b.trialsCount || 0) - (a.trialsCount || 0));
      this.periodGroups = list;
    } catch (e) {
      this.periodGroups = [];
    }
    this._groupListeners.forEach(fn => { try { fn(this.periodGroups); } catch (e) {} });
    this._groupListeners = [];
    return this.periodGroups;
  }

  buildGroupSnapshot(score) {
    const p = this.profile && this.profile.period;
    const period = Number(p);
    if (!Number.isInteger(period) || period < 0 || period > 6) return null;
    const st = this.state;
    const SHARED_KEYS = ['setup', 'prediction', 'parts', 'pg', 'trials', 'graph', 'mysteries', 'current'];
    const sharedState = {};
    SHARED_KEYS.forEach(k => { if (st[k] !== undefined) sharedState[k] = st[k]; });
    const gm = (st.setup && Array.isArray(st.setup.groupMembers)) ? st.setup.groupMembers : [];
    const leaderName = String((this.profile && this.profile.name) || this.studentId).slice(0, 100);
    const memberNames = gm.map(m => String((m && m.name) || '').trim()).filter(Boolean).slice(0, 8);
    if (!memberNames.some(n => n.toLowerCase() === leaderName.toLowerCase()) && memberNames.length < 8) {
      memberNames.unshift(leaderName);
    }
    const trialsCount = Math.min(5, Math.max(0, Array.isArray(st.trials) ? st.trials.filter(Boolean).length : 0));
    const guidedPoints = Math.min(6, Math.max(0, Math.round(((score && score.guidedPoints) || 0) * 10) / 10));
    const snap = this.sanitize({
      leaderId: String(this.studentId).toLowerCase().slice(0, 64),
      leaderName,
      teamName: String((st.setup && st.setup.team) || '').slice(0, 64),
      period,
      memberNames,
      sharedState,
      guidedPoints,
      trialsCount,
      updatedAt: Date.now()
    });
    snap.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
    return { groupId: `${period}_${String(this.studentId).toLowerCase()}`, data: snap };
  }

  async refreshCatalog() {
    if (this.guest || this.preview || !this.db) return this.mysteryCatalog;
    try {
      const cfg = await this.db.collection('student_results').doc(ASSIGNMENT_ID).get();
      if (cfg.exists && cfg.data()) {
        const d = cfg.data();
        if (d.rosterDirectory) {
          this.rosterDirectory = d.rosterDirectory;
          this._rosterListeners.forEach(fn => { try { fn(this.rosterDirectory); } catch (e) {} });
          this._rosterListeners = [];
        }
        if (Array.isArray(d.mysteryCatalog) && d.mysteryCatalog.length) {
          this.mysteryCatalog = d.mysteryCatalog;
          this._catalogListeners.forEach(fn => { try { fn(this.mysteryCatalog); } catch (e) {} });
          this._catalogListeners = [];
        }
      }
    } catch (e) { /* assignment config optional */ }
    return this.mysteryCatalog;
  }

  setIndicator(cls, text) {
    if (!this.indicator) return;
    this.indicator.className = `save-indicator save-${cls}`;
    this.indicator.textContent = text;
  }

  queueSave(immediate = false) {
    if (this.preview || !this.state) return;
    this.state.savedAt = Date.now();
    try { localStorage.setItem(this.localKey(), JSON.stringify(this.state)); } catch (e) { /* ignore */ }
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
      const score = JumpeezLab.scoreState(this.state);
      const payload = this.sanitize({
        studentId: this.studentId,
        studentName: this.profile.name || this.studentId,
        email: this.profile.email || '',
        period: this.profile.period !== undefined && this.profile.period !== null ? this.profile.period : null,
        class_period: this.profile.period !== undefined && this.profile.period !== null ? this.profile.period : null,
        tier: this.profile.tier || 'cp',
        score: score.points,
        points: score.points,
        guidedPoints: score.guidedPoints,
        quizPoints: score.quizPoints,
        quizOnly: !!this.state.quizOnly,
        maxScore: MAX_POINTS,
        maxPoints: MAX_POINTS,
        percentage: score.percentage,
        quizBest: score.quizBest,
        quiz_history: Array.isArray(score.quizHistory) ? score.quizHistory : [],
        done: score.done,
        progress: score.progress,
        firstTry: score.firstTry,
        minutes: score.minutes,
        mistakes: score.mistakes,
        cert: score.cert,
        isCompleted: score.points >= MAX_POINTS,
        teamName: (this.state.setup && this.state.setup.team) || '',
        groupMembers: (this.state.setup && Array.isArray(this.state.setup.groupMembers)) ? this.state.setup.groupMembers : [],
        isTeacherTest: !!(this.profile && (this.profile.simStudent || this.profile.teacher)),
        state: this.state
      });
      // Attach Firestore serverTimestamp sentinels AFTER JSON sanitization so they stay real Timestamps
      payload.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
      payload.timestamp = firebase.firestore.FieldValue.serverTimestamp();
      await this.docRef().set(payload, { merge: true });
      // Also publish sanitized Parts 1-4 shared lab data for group leaders so teammates can load it on their own logins
      if (!this.state.quizOnly && !this.state.importedFrom && !(this.profile && this.profile.teacher && !this.profile.simStudent)) {
        const gSnap = this.buildGroupSnapshot(score);
        if (gSnap) {
          try {
            await this.db.collection('jumpeez_groups').doc(gSnap.groupId).set(gSnap.data, { merge: true });
          } catch (gErr) {
            console.warn('Shared group snapshot sync skipped:', gErr.message || gErr);
          }
        }
      }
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
    window.JumpeezLab.start(state, cloud, profile);
  });
});
