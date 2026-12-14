/**
 * Stuffy Adoption Raffle — Main Application Logic
 *
 * Security & Privacy:
 * - Google Sign-In restricted to @orangeusd.org (plus teacher allowlist)
 * - Student doc ID = email prefix (e.g. 123456), never auth.uid
 * - Authoritative ticket cap enforced via `slots` array in Firestore rules
 * - Admin listeners attached ONLY when isAdminEmail(user.email) is true
 */
(function () {
  'use strict';

  const firebaseConfig = {
    projectId: 'site-6e500',
    appId: '1:591530758858:web:1996cdca7316ffc3781a33',
    storageBucket: 'site-6e500.firebasestorage.app',
    apiKey: 'AIzaSyAji2nTjD2dbmzgk8gySWCy-aiQyKvR1i4',
    authDomain: 'site-6e500.firebaseapp.com',
    messagingSenderId: '591530758858'
  };

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  const db = firebase.firestore();
  const auth = firebase.auth();

  const ADMIN_EMAILS = new Set([
    'rmudry@orangeusd.org',
    'ryan.mudry@gmail.com',
    'ryanmudry@gmail.com'
  ]);

  const COL_ENTRIES = 'stuffy_raffle_entries';
  const COL_TALLIES = 'stuffy_raffle_tallies';
  const COL_CONFIG = 'stuffy_raffle_config';
  const COL_ITEMS = 'stuffy_raffle_items';
  const COL_ROSTER = 'roster';

  // Application state
  const state = {
    user: null,
    studentId: '',
    studentName: '',
    email: '',
    classPeriod: null,
    isAdmin: false,
    activeTab: 'student',

    settings: {
      status: 'open',
      maxTickets: 5,
      oneWinPerStudent: true,
      showDemandToStudents: true,
      showWinnersPublicly: false,
      demandCounts: {}
    },

    firestoreItems: [],
    catalog: [], // Active items shown to students
    allManageItems: [], // All items shown in Manage Stuffies
    liveTallies: {}, // { stuffyId: { tickets: number, students: number } }

    ticketMap: {}, // { stuffyId: count }
    savedTicketMap: {},
    note: '',
    savedNote: '',
    hasSubmitted: false,
    dirty: false,

    searchQuery: '',
    sizeFilter: 'all',
    studentSort: 'number',

    // Admin-only live data
    entries: [],
    drawResults: {
      winners: {}, // { stuffyId: { stuffyId, stuffyName, stuffyNumber, studentId, studentName, period, ticketCount, drawnAt, handedOut, isSecondChance } }
      passedByStuffy: {}, // { stuffyId: [studentId, ...] }
      updatedAt: null
    },

    // Drawing stage UI state
    selectedStuffyId: null,
    pendingReveal: null, // { stuffyId, winner: { ... }, jarTickets: [...] }
    isSpinning: false,
    soundEnabled: true,

    unsubSettings: null,
    unsubTallies: null,
    unsubEntries: null,
    unsubDraw: null,
    unsubItems: null
  };

  // =========================================================================
  // Utilities
  // =========================================================================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isAdminEmail(email) {
    return Boolean(email && ADMIN_EMAILS.has(email.toLowerCase()));
  }

  function isAllowedSchoolEmail(email) {
    if (!email) return false;
    const lower = email.toLowerCase();
    return lower.endsWith('@orangeusd.org') || ADMIN_EMAILS.has(lower);
  }

  function formatPeriod(period) {
    if (period === 0 || period === '0') return 'Period 0';
    if (period !== null && period !== undefined && period !== '' && !Number.isNaN(Number(period))) {
      return `Period ${period}`;
    }
    return 'Other / Staff';
  }

  function shortPeriod(period) {
    if (period === 0 || period === '0') return 'P0';
    if (period !== null && period !== undefined && period !== '' && !Number.isNaN(Number(period))) {
      return `P${period}`;
    }
    return 'Staff';
  }

  let toastTimer = null;
  function showToast(msg, isError) {
    const box = $('toast-box');
    if (!box) return;
    box.textContent = msg;
    box.classList.remove('hidden', 'error');
    if (isError) box.classList.add('error');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      box.classList.add('hidden');
    }, 3600);
  }

  /**
   * Cryptographically fair random integer in [0, maxExclusive) using rejection sampling.
   */
  function cryptoRandomInt(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    const range = 0x100000000;
    const limit = range - (range % maxExclusive);
    const buf = new Uint32Array(1);
    let val = 0;
    do {
      window.crypto.getRandomValues(buf);
      val = buf[0];
    } while (val >= limit);
    return val % maxExclusive;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = cryptoRandomInt(i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // =========================================================================
  // Web Audio Synthesizer (Zero External Assets)
  // =========================================================================
  let audioCtx = null;
  function getAudioCtx() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTickSound(freq) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq || 420, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (_) {}
  }

  function playWinFanfare() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + idx * 0.09;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } catch (_) {}
  }

  function launchConfetti() {
    const layer = $('confetti-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const colors = ['#f59e0b', '#059669', '#0284c7', '#e11d48', '#7c3aed', '#fbbf24'];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${(Math.random() * 0.5).toFixed(2)}s`;
      piece.style.animationDuration = `${(1.8 + Math.random() * 1.1).toFixed(2)}s`;
      layer.appendChild(piece);
    }
    setTimeout(() => {
      layer.innerHTML = '';
    }, 3200);
  }

  // =========================================================================
  // Theme & Universal Root Font Scaling
  // =========================================================================
  function applyTheme(theme) {
    const root = document.documentElement;
    const icon = $('theme-toggle-icon');
    const label = $('theme-toggle-label');
    if (theme === 'dark') {
      root.classList.remove('theme-light');
      if (icon) icon.textContent = '☀️';
      if (label) label.textContent = 'Light Mode';
    } else {
      root.classList.add('theme-light');
      if (icon) icon.textContent = '🌙';
      if (label) label.textContent = 'Dark Mode';
    }
  }

  function applyFontScale(cls) {
    const root = document.documentElement;
    root.classList.remove('font-normal', 'font-large', 'font-huge');
    root.classList.add(cls);
    document.querySelectorAll('.font-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-font') === cls);
    });
  }

  function initDisplayControls() {
    const savedTheme = localStorage.getItem('stuffy_raffle_theme') || 'light';
    applyTheme(savedTheme);

    const savedFont = localStorage.getItem('stuffy_raffle_font') || 'font-normal';
    applyFontScale(savedFont);

    const themeBtn = $('btn-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isLight = document.documentElement.classList.contains('theme-light');
        const next = isLight ? 'dark' : 'light';
        applyTheme(next);
        localStorage.setItem('stuffy_raffle_theme', next);
      });
    }

    document.querySelectorAll('.font-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-font') || 'font-normal';
        applyFontScale(cls);
        localStorage.setItem('stuffy_raffle_font', cls);
      });
    });
  }

  // =========================================================================
  // Catalog Helpers & Image Resizing
  // =========================================================================
  function rebuildCatalog() {
    const source = state.firestoreItems.length > 0
      ? state.firestoreItems.slice()
      : (Array.isArray(window.STUFFY_CATALOG) ? window.STUFFY_CATALOG.slice() : []);

    source.sort((a, b) => (Number(a.number) || 999) - (Number(b.number) || 999));
    state.allManageItems = source;
    state.catalog = source.filter((item) => item.active !== false);
  }

  function findStuffyById(id) {
    return state.allManageItems.find((s) => s.id === id) || null;
  }

  function renderStuffyMediaHtml(stuffy) {
    if (stuffy.image) {
      return `<img src="${escapeHtml(stuffy.image)}" alt="${escapeHtml(stuffy.name)}" loading="lazy" />`;
    }
    const bg = stuffy.accentColor ? `${stuffy.accentColor}1a` : 'rgba(2, 132, 199, 0.1)';
    return `
      <div class="stuffy-placeholder-art" style="background: ${escapeHtml(bg)};">
        <span class="stuffy-placeholder-emoji" aria-hidden="true">${escapeHtml(stuffy.placeholderEmoji || '🧸')}</span>
        <span class="stuffy-placeholder-tag">${stuffy.isPlaceholder ? 'Photo Coming Soon' : 'No Photo Yet'}</span>
      </div>
    `;
  }

  function resizeImageToDataUrl(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // =========================================================================
  // Auth & Initialization
  // =========================================================================
  function showSigninError(msg) {
    const el = $('signin-error');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  function triggerGoogleSignIn() {
    showSigninError('');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ hd: 'orangeusd.org', prompt: 'select_account' });
    auth.signInWithPopup(provider).catch((err) => {
      if (
        err &&
        (err.code === 'auth/popup-blocked' ||
         err.code === 'auth/operation-not-supported-in-this-environment')
      ) {
        auth.signInWithRedirect(provider).catch((redirErr) => {
          showSigninError(`Sign-in failed: ${redirErr.message}`);
        });
      } else if (err && err.code !== 'auth/popup-closed-by-user') {
        showSigninError(`Sign-in error: ${err.message}`);
      }
    });
  }

  function cleanupListeners() {
    if (state.unsubSettings) { state.unsubSettings(); state.unsubSettings = null; }
    if (state.unsubTallies) { state.unsubTallies(); state.unsubTallies = null; }
    if (state.unsubEntries) { state.unsubEntries(); state.unsubEntries = null; }
    if (state.unsubDraw) { state.unsubDraw(); state.unsubDraw = null; }
    if (state.unsubItems) { state.unsubItems(); state.unsubItems = null; }
  }

  function applySettingsDoc(d) {
    if (!d || typeof d !== 'object') return;
    state.settings = {
      status: d.status === 'closed' ? 'closed' : 'open',
      maxTickets: typeof d.maxTickets === 'number' && d.maxTickets >= 1 && d.maxTickets <= 10 ? d.maxTickets : 5,
      oneWinPerStudent: d.oneWinPerStudent !== false,
      showDemandToStudents: d.showDemandToStudents !== false,
      showWinnersPublicly: Boolean(d.showWinnersPublicly),
      demandCounts: d.demandCounts && typeof d.demandCounts === 'object' ? d.demandCounts : {}
    };
  }

  function attachSettingsListener() {
    if (state.unsubSettings) {
      state.unsubSettings();
      state.unsubSettings = null;
    }
    state.unsubSettings = db.collection(COL_CONFIG).doc('settings').onSnapshot(async (doc) => {
      if (!doc.exists) return;
      const wasPublic = state.settings.showWinnersPublicly;
      applySettingsDoc(doc.data() || {});
      if (!wasPublic && state.settings.showWinnersPublicly && !state.isAdmin) {
        await loadPublicWinnersForStudent();
      }
      if (state.activeTab === 'student') renderStudentView();
      if (state.activeTab === 'submissions') renderSubmissionsView();
      if (state.activeTab === 'draw') renderDrawStage();
    }, () => {});
  }

  function attachTalliesListener() {
    if (state.unsubTallies) {
      state.unsubTallies();
      state.unsubTallies = null;
    }
    state.unsubTallies = db.collection(COL_TALLIES).onSnapshot((snap) => {
      const next = {};
      const max = state.settings.maxTickets;
      snap.forEach((doc) => {
        const d = doc.data() || {};
        const slots = Array.isArray(d.slots) ? d.slots.slice(0, max) : [];
        const seenInDoc = new Set();
        slots.forEach((sid) => {
          if (typeof sid !== 'string' || !sid) return;
          if (!next[sid]) next[sid] = { tickets: 0, students: 0 };
          next[sid].tickets += 1;
          if (!seenInDoc.has(sid)) {
            seenInDoc.add(sid);
            next[sid].students += 1;
          }
        });
      });
      state.liveTallies = next;
      if (state.activeTab === 'student') renderStuffyGrid();
    }, () => {});
  }

  async function handleSignedInUser(user) {
    const email = (user.email || '').toLowerCase();
    if (!isAllowedSchoolEmail(email)) {
      showSigninError('Please sign in with your @orangeusd.org school Google account.');
      await auth.signOut();
      return;
    }

    state.user = user;
    state.email = email;
    state.studentId = email.split('@')[0];
    state.studentName = user.displayName || state.studentId;
    state.isAdmin = isAdminEmail(email);

    // Resolve roster entry (handles Period 0 cleanly)
    state.classPeriod = null;
    try {
      const rosterDoc = await db.collection(COL_ROSTER).doc(state.studentId).get();
      if (rosterDoc.exists) {
        const rd = rosterDoc.data() || {};
        if (rd.full_name) state.studentName = rd.full_name;
        const rawPeriod = rd.class_period !== undefined && rd.class_period !== null
          ? rd.class_period
          : rd.period;
        if (rawPeriod !== undefined && rawPeriod !== null && rawPeriod !== '') {
          const parsed = Number(rawPeriod);
          if (!Number.isNaN(parsed)) state.classPeriod = parsed;
        }
      }
    } catch (_) {
      // Teacher/staff accounts may not have a roster doc
    }

    // Header UI
    $('user-pill').classList.remove('hidden');
    $('user-display-name').textContent = state.studentName;
    const pTag = $('user-period-tag');
    if (state.isAdmin) {
      pTag.textContent = 'Teacher';
      pTag.classList.remove('hidden');
    } else if (state.classPeriod !== null && state.classPeriod !== undefined) {
      pTag.textContent = shortPeriod(state.classPeriod);
      pTag.classList.remove('hidden');
    } else {
      pTag.classList.add('hidden');
    }

    $('admin-nav-wrap').classList.toggle('hidden', !state.isAdmin);
    $('view-loading').classList.add('hidden');
    $('view-signin').classList.add('hidden');

    await loadSettingsAndCatalog();
    await loadMySubmission();
    if (state.settings.showWinnersPublicly && !state.isAdmin) {
      await loadPublicWinnersForStudent();
    }

    attachSettingsListener();
    attachTalliesListener();
    if (state.isAdmin) {
      attachAdminListeners();
    }

    switchTab('student');
    renderStudentView();
  }

  async function loadSettingsAndCatalog() {
    // 1. Settings
    try {
      const cfgDoc = await db.collection(COL_CONFIG).doc('settings').get();
      if (cfgDoc.exists) {
        applySettingsDoc(cfgDoc.data() || {});
      }
    } catch (_) {}

    // 2. Catalog items
    try {
      const snap = await db.collection(COL_ITEMS).get();
      state.firestoreItems = snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() || {}) }));
    } catch (_) {
      state.firestoreItems = [];
    }
    rebuildCatalog();
  }

  async function loadMySubmission() {
    state.ticketMap = {};
    state.savedTicketMap = {};
    state.note = '';
    state.savedNote = '';
    state.hasSubmitted = false;
    state.dirty = false;

    try {
      const doc = await db.collection(COL_ENTRIES).doc(state.studentId).get();
      if (doc.exists) {
        const d = doc.data() || {};
        const restored = {};
        if (Array.isArray(d.slots)) {
          d.slots.slice(0, state.settings.maxTickets).forEach((sid) => {
            if (typeof sid === 'string' && sid) {
              restored[sid] = (restored[sid] || 0) + 1;
            }
          });
        } else if (d.tickets && typeof d.tickets === 'object') {
          Object.entries(d.tickets).forEach(([k, v]) => {
            const n = Number(v);
            if (n > 0) restored[k] = n;
          });
        }
        state.ticketMap = { ...restored };
        state.savedTicketMap = { ...restored };
        state.note = typeof d.note === 'string' ? d.note : '';
        state.savedNote = state.note;
        state.hasSubmitted = Boolean(d.submitted);
      }
    } catch (err) {
      showToast('Could not load previous tickets: ' + err.message, true);
    }

    const noteEl = $('student-note');
    if (noteEl) noteEl.value = state.note;
  }

  async function loadPublicWinnersForStudent() {
    try {
      const doc = await db.collection(COL_CONFIG).doc('draw_results').get();
      if (doc.exists) {
        const d = doc.data() || {};
        state.drawResults.winners = d.winners && typeof d.winners === 'object' ? d.winners : {};
      }
    } catch (_) {}
  }

  // =========================================================================
  // Tab Navigation
  // =========================================================================
  function switchTab(tabName) {
    if (tabName !== 'student' && !state.isAdmin) {
      tabName = 'student';
    }
    state.activeTab = tabName;

    ['student', 'manage', 'submissions', 'draw'].forEach((t) => {
      const sec = $(`tab-${t}`);
      if (sec) sec.classList.toggle('hidden', t !== tabName);
    });

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });

    if (tabName === 'student') renderStudentView();
    if (tabName === 'manage') renderManageView();
    if (tabName === 'submissions') renderSubmissionsView();
    if (tabName === 'draw') renderDrawStage();
  }

  // =========================================================================
  // Student Ticket Allocation & Submission
  // =========================================================================
  function totalUsedTickets(map) {
    return Object.values(map || state.ticketMap).reduce((sum, n) => sum + (Number(n) || 0), 0);
  }

  function buildSlotsArray(map) {
    const slots = [];
    const max = state.settings.maxTickets;
    Object.entries(map).forEach(([sid, count]) => {
      const n = Math.max(0, Math.floor(Number(count) || 0));
      for (let i = 0; i < n; i++) {
        if (slots.length < max) slots.push(sid);
      }
    });
    return slots;
  }

  function adjustTicket(stuffyId, delta) {
    if (state.settings.status !== 'open') {
      showToast('The raffle is currently closed.', true);
      return;
    }
    const current = state.ticketMap[stuffyId] || 0;
    const used = totalUsedTickets();
    const max = state.settings.maxTickets;

    if (delta > 0) {
      if (used >= max) {
        showToast(`All ${max} tickets are already placed! Remove one first to switch.`, true);
        return;
      }
      state.ticketMap[stuffyId] = current + 1;
    } else if (delta < 0) {
      if (current <= 0) return;
      if (current === 1) {
        delete state.ticketMap[stuffyId];
      } else {
        state.ticketMap[stuffyId] = current - 1;
      }
    }

    state.dirty = true;
    renderStudentWallet();
    renderStuffyGrid();
  }

  function clearAllTickets() {
    if (state.settings.status !== 'open') return;
    if (totalUsedTickets() === 0) return;
    state.ticketMap = {};
    state.dirty = true;
    renderStudentWallet();
    renderStuffyGrid();
  }

  function requestSubmitTickets() {
    if (state.settings.status !== 'open') {
      showToast('The raffle is closed and no longer accepting changes.', true);
      return;
    }
    const used = totalUsedTickets();
    const max = state.settings.maxTickets;
    if (used === 0) {
      if (!state.hasSubmitted) {
        showToast('Place at least 1 ticket on a stuffy before submitting!', true);
        return;
      }
      $('confirm-title').textContent = 'Clear your saved raffle tickets?';
      $('confirm-body').textContent =
        'You currently have 0 tickets placed. Confirming will remove all of your tickets from the raffle.';
      $('btn-confirm-cancel').textContent = 'Keep Editing';
      $('btn-confirm-proceed').textContent = 'Clear My Tickets';
      $('confirm-modal').classList.remove('hidden');
      return;
    }
    if (used < max) {
      const left = max - used;
      $('confirm-title').textContent = 'You still have unused tickets!';
      $('confirm-body').textContent =
        `You used ${used} out of ${max} free tickets — you still have ${left} ticket${left === 1 ? '' : 's'} left! Do you want to submit now or add more tickets?`;
      $('btn-confirm-cancel').textContent = 'Add More Tickets';
      $('btn-confirm-proceed').textContent = 'Submit Anyway';
      $('confirm-modal').classList.remove('hidden');
      return;
    }
    commitSubmitTickets();
  }

  async function commitSubmitTickets() {
    $('confirm-modal').classList.add('hidden');
    if (state.settings.status !== 'open') return;

    const slots = buildSlotsArray(state.ticketMap);
    const isClearing = slots.length === 0;
    const cleanTickets = {};
    slots.forEach((sid) => {
      cleanTickets[sid] = (cleanTickets[sid] || 0) + 1;
    });

    const noteRaw = ($('student-note') ? $('student-note').value : state.note) || '';
    const cleanNote = isClearing ? '' : noteRaw.trim().slice(0, 160);

    // Sanitize plain fields first, then attach serverTimestamp() AFTER sanitization
    const sanitizedBase = JSON.parse(JSON.stringify({
      student_id: state.studentId,
      student_name: state.studentName || state.studentId,
      email: state.email,
      uid: state.user ? state.user.uid : null,
      class_period: state.classPeriod !== null && state.classPeriod !== undefined ? Number(state.classPeriod) : null,
      slots: slots,
      tickets: cleanTickets,
      totalTickets: slots.length,
      note: cleanNote,
      submitted: !isClearing
    }));

    const payload = {
      ...sanitizedBase,
      submittedAt: isClearing ? null : firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
      const batch = db.batch();
      batch.set(db.collection(COL_ENTRIES).doc(state.studentId), payload);
      if (state.user && state.user.uid) {
        const tallyRef = db.collection(COL_TALLIES).doc(state.user.uid);
        if (isClearing) {
          batch.delete(tallyRef);
        } else {
          batch.set(tallyRef, {
            slots: slots,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
      }
      await batch.commit();
      state.savedTicketMap = { ...cleanTickets };
      state.note = cleanNote;
      state.savedNote = cleanNote;
      state.hasSubmitted = !isClearing;
      state.dirty = false;
      if (isClearing && $('student-note')) {
        $('student-note').value = '';
      }
      renderStudentWallet();
      renderStuffyGrid();
      showToast(
        isClearing
          ? 'All of your raffle tickets have been cleared.'
          : `Saved! ${slots.length} ticket${slots.length === 1 ? '' : 's'} entered into the raffle.`
      );
    } catch (err) {
      showToast('Save failed: ' + err.message, true);
    }
  }

  function renderStudentView() {
    const isOpen = state.settings.status === 'open';
    const banner = $('student-status-banner');
    banner.classList.toggle('status-open', isOpen);
    banner.classList.toggle('status-closed', !isOpen);

    if (isOpen) {
      $('status-banner-title').textContent = '🎟️ Raffle Is Open!';
      $('status-banner-sub').textContent =
        `Place up to ${state.settings.maxTickets} tickets total — stack them on one favorite or spread them out. Click Submit when ready!`;
      $('status-pill-tag').textContent = 'Open for Entries';
      $('status-pill-tag').className = 'save-badge saved';
    } else {
      $('status-banner-title').textContent = '🔒 Raffle Entries Are Locked';
      $('status-banner-sub').textContent = state.settings.showWinnersPublicly
        ? 'The drawing has taken place! Check below to see if you won.'
        : 'Submissions are closed while Mr. Mudry runs the fair drawing!';
      $('status-pill-tag').textContent = 'Entries Closed';
      $('status-pill-tag').className = 'save-badge dirty';
    }

    // Personalized winner banner
    const winBanner = $('student-winner-banner');
    if (state.settings.showWinnersPublicly) {
      const myWins = Object.values(state.drawResults.winners || {}).filter(
        (w) => w && w.studentId && w.studentId.toLowerCase() === state.studentId.toLowerCase()
      );
      if (myWins.length > 0) {
        const w = myWins[0];
        const stuffy = findStuffyById(w.stuffyId);
        const imgHtml = stuffy && stuffy.image
          ? `<img src="${escapeHtml(stuffy.image)}" alt="${escapeHtml(w.stuffyName)}" />`
          : `<div style="font-size:3rem;">🧸</div>`;
        winBanner.innerHTML = `
          ${imgHtml}
          <div>
            <div style="font-family:var(--font-display); font-size:1.35rem; font-weight:700; color:var(--accent-emerald);">
              🎉 Congratulations! You won #${escapeHtml(w.stuffyNumber || '')} ${escapeHtml(w.stuffyName)}!
            </div>
            <div style="color:var(--text-muted); font-size:0.92rem; margin-top:0.2rem;">
              Mr. Mudry will hand it out during ${escapeHtml(formatPeriod(state.classPeriod))}.
            </div>
          </div>
        `;
        winBanner.classList.remove('hidden');
      } else {
        winBanner.classList.add('hidden');
      }
    } else {
      winBanner.classList.add('hidden');
    }

    const noteEl = $('student-note');
    if (noteEl) noteEl.disabled = !isOpen;
    $('btn-clear-tickets').disabled = !isOpen;
    $('btn-submit-top').disabled = !isOpen;
    $('btn-submit-bottom').disabled = !isOpen;

    renderStudentWallet();
    renderStuffyGrid();
  }

  function renderStudentWallet() {
    const used = totalUsedTickets();
    const max = state.settings.maxTickets;
    const left = Math.max(0, max - used);

    $('wallet-used').textContent = String(used);
    $('wallet-max').textContent = String(max);
    $('wallet-left').textContent = String(left);

    const slots = buildSlotsArray(state.ticketMap);
    const stubsEl = $('wallet-stubs');
    stubsEl.innerHTML = '';
    for (let i = 0; i < max; i++) {
      const sid = slots[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = sid ? 'ticket-stub' : 'ticket-stub empty';
      if (sid) {
        const st = findStuffyById(sid);
        btn.textContent = st ? `#${st.number}` : '🎟️';
        btn.title = st ? `Click to jump to #${st.number} ${st.name}` : 'Ticket placed';
        btn.addEventListener('click', () => scrollToStuffyCard(sid));
      } else {
        btn.textContent = '—';
        btn.disabled = true;
      }
      stubsEl.appendChild(btn);
    }

    // Quick pick chips
    const picksEl = $('wallet-picks');
    const entries = Object.entries(state.ticketMap).filter(([, c]) => c > 0);
    if (entries.length === 0) {
      picksEl.classList.add('hidden');
      picksEl.innerHTML = '';
    } else {
      picksEl.classList.remove('hidden');
      picksEl.innerHTML = '<span style="font-weight:700; color:var(--text-muted);">Your picks:</span>';
      entries.forEach(([sid, count]) => {
        const st = findStuffyById(sid);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'pick-chip';
        chip.textContent = st ? `#${st.number} ${st.name} (×${count})` : `${sid} (×${count})`;
        chip.addEventListener('click', () => scrollToStuffyCard(sid));
        picksEl.appendChild(chip);
      });
    }

    const badge = $('save-status-badge');
    const topBtn = $('btn-submit-top');
    const botBtn = $('btn-submit-bottom');

    if (state.dirty) {
      badge.textContent = 'Unsaved changes';
      badge.className = 'save-badge dirty';
      if (state.hasSubmitted && used === 0) {
        topBtn.textContent = 'Clear My Saved Tickets';
        botBtn.textContent = '✓ Clear My Saved Tickets';
      } else {
        topBtn.textContent = state.hasSubmitted ? 'Save Updated Tickets' : 'Submit My Tickets';
        botBtn.textContent = state.hasSubmitted ? '✓ Save Updated Tickets' : '✓ Submit My Tickets';
      }
    } else if (state.hasSubmitted) {
      badge.textContent = 'Submitted ✓';
      badge.className = 'save-badge saved';
      topBtn.textContent = 'Update My Tickets';
      botBtn.textContent = '✓ Submitted (Click to Update)';
    } else {
      badge.textContent = 'Not submitted yet';
      badge.className = 'save-badge';
      topBtn.textContent = 'Submit My Tickets';
      botBtn.textContent = '✓ Submit My Tickets';
    }
  }

  function scrollToStuffyCard(stuffyId) {
    const card = document.querySelector(`[data-stuffy-card="${stuffyId}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function renderStuffyGrid() {
    const grid = $('stuffy-grid');
    if (!grid) return;

    const q = (state.searchQuery || '').trim().toLowerCase();
    const filter = state.sizeFilter;
    const isOpen = state.settings.status === 'open';
    const used = totalUsedTickets();
    const max = state.settings.maxTickets;

    const items = state.catalog.filter((s) => {
      if (filter === 'mine') {
        if ((state.ticketMap[s.id] || 0) <= 0) return false;
      } else if (filter !== 'all') {
        if (s.size !== filter) return false;
      }
      if (q) {
        const hay = `${s.number} ${s.name} ${s.description || ''} ${s.size}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (state.studentSort === 'fewest' || state.studentSort === 'most') {
        const ta = (state.liveTallies[a.id] && state.liveTallies[a.id].tickets) || 0;
        const tb = (state.liveTallies[b.id] && state.liveTallies[b.id].tickets) || 0;
        if (ta !== tb) return state.studentSort === 'fewest' ? ta - tb : tb - ta;
      }
      return (Number(a.number) || 999) - (Number(b.number) || 999);
    });

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
          <p style="margin: 0; font-weight: 700; color: var(--text-muted);">No stuffies match that filter.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';
    items.forEach((stuffy) => {
      const count = state.ticketMap[stuffy.id] || 0;
      const card = document.createElement('article');
      card.className = 'stuffy-card' + (count > 0 ? ' has-tickets' : '');
      card.setAttribute('data-stuffy-card', stuffy.id);

      const tally = state.liveTallies[stuffy.id] || null;
      const demandTickets = tally
        ? tally.tickets
        : (state.settings.demandCounts[stuffy.id] || 0);
      const demandStudents = tally ? tally.students : null;

      let demandHtml = '';
      if (state.settings.showDemandToStudents) {
        if (demandTickets === 0) {
          demandHtml = '<div class="stuffy-demand-pill zero">🎟️ 0 tickets entered yet</div>';
        } else if (demandStudents !== null) {
          demandHtml = `<div class="stuffy-demand-pill">🎟️ ${demandTickets} ticket${demandTickets === 1 ? '' : 's'} entered · ${demandStudents} student${demandStudents === 1 ? '' : 's'}</div>`;
        } else {
          demandHtml = `<div class="stuffy-demand-pill">🎟️ ${demandTickets} ticket${demandTickets === 1 ? '' : 's'} entered</div>`;
        }
      }

      card.innerHTML = `
        <div class="stuffy-photo-wrap" role="button" tabindex="0" aria-label="Zoom photo for ${escapeHtml(stuffy.name)}">
          ${renderStuffyMediaHtml(stuffy)}
          <span class="stuffy-num-badge">#${escapeHtml(stuffy.number)}</span>
          <span class="stuffy-size-badge">${escapeHtml(stuffy.size || 'Medium')}</span>
          ${count > 0 ? `<span class="stuffy-my-badge">🎟️ ×${count}</span>` : ''}
        </div>
        <div class="stuffy-body">
          <h3 class="stuffy-name">${escapeHtml(stuffy.name)}</h3>
          <p class="stuffy-desc">${escapeHtml(stuffy.description || '')}</p>
          ${demandHtml}
          <div class="stepper-row">
            <button type="button" class="stepper-btn minus" aria-label="Remove ticket from ${escapeHtml(stuffy.name)}" ${!isOpen || count <= 0 ? 'disabled' : ''}>−</button>
            <div class="stepper-val">${count === 0 ? '0 tickets' : `${count} ticket${count === 1 ? '' : 's'}`}</div>
            <button type="button" class="stepper-btn plus" aria-label="Add ticket to ${escapeHtml(stuffy.name)}" ${!isOpen || used >= max ? 'disabled' : ''}>+</button>
          </div>
        </div>
      `;

      const photoWrap = card.querySelector('.stuffy-photo-wrap');
      photoWrap.addEventListener('click', () => openLightbox(stuffy));
      photoWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(stuffy);
        }
      });

      card.querySelector('.minus').addEventListener('click', () => adjustTicket(stuffy.id, -1));
      card.querySelector('.plus').addEventListener('click', () => adjustTicket(stuffy.id, 1));

      grid.appendChild(card);
    });
  }

  function openLightbox(stuffy) {
    $('lightbox-title').textContent = `#${stuffy.number} — ${stuffy.name} (${stuffy.size || 'Medium'})`;
    let descText = stuffy.description || '';
    if (state.settings.showDemandToStudents) {
      const tally = state.liveTallies[stuffy.id] || { tickets: 0, students: 0 };
      const statLine = `${tally.tickets} ticket${tally.tickets === 1 ? '' : 's'} entered (${tally.students} student${tally.students === 1 ? '' : 's'})`;
      descText = descText ? `${descText} — ${statLine}` : statLine;
    }
    $('lightbox-desc').textContent = descText;
    $('lightbox-media').innerHTML = stuffy.image
      ? `<img src="${escapeHtml(stuffy.image)}" alt="${escapeHtml(stuffy.name)}" />`
      : `<div style="padding:2.5rem; font-size:4.5rem;">${escapeHtml(stuffy.placeholderEmoji || '🧸')}</div>`;
    $('lightbox-modal').classList.remove('hidden');
  }

  // =========================================================================
  // Admin Live Listeners
  // =========================================================================
  function attachAdminListeners() {
    if (state.unsubEntries) { state.unsubEntries(); state.unsubEntries = null; }
    if (state.unsubDraw) { state.unsubDraw(); state.unsubDraw = null; }
    if (state.unsubItems) { state.unsubItems(); state.unsubItems = null; }

    state.unsubItems = db.collection(COL_ITEMS).onSnapshot((snap) => {
      state.firestoreItems = snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() || {}) }));
      rebuildCatalog();
      if (state.activeTab === 'student') renderStudentView();
      if (state.activeTab === 'manage') renderManageView();
      if (state.activeTab === 'submissions') renderSubmissionsView();
      if (state.activeTab === 'draw') renderDrawStage();
    });

    state.unsubEntries = db.collection(COL_ENTRIES).onSnapshot((snap) => {
      state.entries = snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() || {}) }));
      syncDemandCountsIfEnabled();
      if (state.activeTab === 'submissions') renderSubmissionsView();
      if (state.activeTab === 'draw') renderDrawStage();
    });

    state.unsubDraw = db.collection(COL_CONFIG).doc('draw_results').onSnapshot((doc) => {
      if (doc.exists) {
        const d = doc.data() || {};
        state.drawResults = {
          winners: d.winners && typeof d.winners === 'object' ? d.winners : {},
          passedByStuffy: d.passedByStuffy && typeof d.passedByStuffy === 'object' ? d.passedByStuffy : {},
          updatedAt: d.updatedAt || null
        };
      } else {
        state.drawResults = { winners: {}, passedByStuffy: {}, updatedAt: null };
      }
      if (state.activeTab === 'draw') renderDrawStage();
      if (state.activeTab === 'student') renderStudentView();
    });
  }

  function computeDemandMap() {
    const demand = {};
    state.allManageItems.forEach((s) => { demand[s.id] = 0; });
    const max = state.settings.maxTickets;
    state.entries.forEach((entry) => {
      const slots = Array.isArray(entry.slots) ? entry.slots.slice(0, max) : [];
      slots.forEach((sid) => {
        demand[sid] = (demand[sid] || 0) + 1;
      });
    });
    return demand;
  }

  let lastSyncedDemandJson = '';
  function syncDemandCountsIfEnabled() {
    if (!state.isAdmin || !state.settings.showDemandToStudents) return;
    const demand = computeDemandMap();
    const json = JSON.stringify(demand);
    if (json === lastSyncedDemandJson) return;
    lastSyncedDemandJson = json;
    state.settings.demandCounts = demand;
    db.collection(COL_CONFIG).doc('settings').set({ demandCounts: demand }, { merge: true }).catch(() => {});
  }

  // =========================================================================
  // Admin Tab 2: Manage Stuffies
  // =========================================================================
  function getNextStuffyNumber() {
    const maxNum = state.allManageItems.reduce((m, s) => Math.max(m, Number(s.number) || 0), 0);
    return maxNum + 1;
  }

  async function handleBulkPhotoUpload(files) {
    if (!files || files.length === 0) return;
    const statusEl = $('bulk-upload-status');
    let nextNum = getNextStuffyNumber();
    let uploaded = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      statusEl.textContent = `Resizing & uploading ${i + 1} of ${files.length}...`;
      try {
        const dataUrl = await resizeImageToDataUrl(file, 720, 0.78);
        const cleanBase = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const niceName = cleanBase ? cleanBase.slice(0, 60) : `Stuffy #${nextNum}`;
        const docId = `stuffy-${String(nextNum).padStart(2, '0')}-${Date.now().toString(36).slice(-4)}`;

        await db.collection(COL_ITEMS).doc(docId).set({
          number: nextNum,
          name: niceName,
          size: 'Medium',
          description: '',
          image: dataUrl,
          placeholderEmoji: '🧸',
          accentColor: '#0284c7',
          isPlaceholder: false,
          active: true,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        nextNum++;
        uploaded++;
      } catch (err) {
        showToast(`Failed on ${file.name}: ${err.message}`, true);
      }
    }

    statusEl.textContent = `Uploaded ${uploaded} photo${uploaded === 1 ? '' : 's'}!`;
    showToast(`Added ${uploaded} stuffy photo${uploaded === 1 ? '' : 's'} to catalog.`);
  }

  async function handleAddSingleStuffy(e) {
    e.preventDefault();
    const num = Math.max(1, parseInt($('new-stuffy-number').value, 10) || getNextStuffyNumber());
    const name = $('new-stuffy-name').value.trim();
    const size = $('new-stuffy-size').value || 'Medium';
    const desc = $('new-stuffy-desc').value.trim();
    const fileInput = $('new-stuffy-photo');

    if (!name) return;

    let image = '';
    if (fileInput && fileInput.files && fileInput.files[0]) {
      try {
        image = await resizeImageToDataUrl(fileInput.files[0], 720, 0.78);
      } catch (err) {
        showToast(err.message, true);
        return;
      }
    }

    const docId = `stuffy-${String(num).padStart(2, '0')}-${Date.now().toString(36).slice(-4)}`;
    try {
      await db.collection(COL_ITEMS).doc(docId).set({
        number: num,
        name: name,
        size: size,
        description: desc,
        image: image,
        placeholderEmoji: '🧸',
        accentColor: '#0284c7',
        isPlaceholder: false,
        active: true,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      e.target.reset();
      $('new-stuffy-number').value = num + 1;
      showToast(`Added #${num} ${name}`);
    } catch (err) {
      showToast('Failed to add stuffy: ' + err.message, true);
    }
  }

  async function syncStarterCatalogToFirestore() {
    const starter = Array.isArray(window.STUFFY_CATALOG) ? window.STUFFY_CATALOG : [];
    if (starter.length === 0) return;
    try {
      const batch = db.batch();
      starter.forEach((item) => {
        const ref = db.collection(COL_ITEMS).doc(item.id);
        batch.set(ref, {
          number: item.number,
          name: item.name,
          size: item.size || 'Medium',
          description: item.description || '',
          image: item.image || '',
          placeholderEmoji: item.placeholderEmoji || '🧸',
          accentColor: item.accentColor || '#0284c7',
          isPlaceholder: Boolean(item.isPlaceholder),
          active: item.active !== false,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      });
      await batch.commit();
      showToast(`Synced ${starter.length} items from stuffies.js to Firestore.`);
    } catch (err) {
      showToast('Sync failed: ' + err.message, true);
    }
  }

  async function removePlaceholdersFromFirestore() {
    const placeholders = state.firestoreItems.filter((i) => i.isPlaceholder);
    if (placeholders.length === 0) {
      showToast('No placeholder items in Firestore to remove.');
      return;
    }
    try {
      const batch = db.batch();
      placeholders.forEach((p) => batch.delete(db.collection(COL_ITEMS).doc(p.id)));
      await batch.commit();
      showToast(`Removed ${placeholders.length} placeholder item(s).`);
    } catch (err) {
      showToast('Delete failed: ' + err.message, true);
    }
  }

  function renderManageView() {
    const listEl = $('manage-list');
    $('manage-count').textContent = String(state.allManageItems.length);
    const nextNumInput = $('new-stuffy-number');
    if (nextNumInput && !nextNumInput.matches(':focus')) {
      nextNumInput.value = String(getNextStuffyNumber());
    }

    if (state.allManageItems.length === 0) {
      listEl.innerHTML = '<p style="color:var(--text-muted); margin:0;">No stuffies yet. Upload photos above!</p>';
      return;
    }

    const usingFallback = state.firestoreItems.length === 0;
    listEl.innerHTML = '';

    if (usingFallback) {
      const note = document.createElement('div');
      note.className = 'status-banner';
      note.innerHTML = `
        <span>Currently showing starter placeholders from <code>stuffies.js</code>. Upload photos or click "Load / Sync Starter Catalog" to save editable items in Firestore.</span>
      `;
      listEl.appendChild(note);
    }

    state.allManageItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'manage-item-row';
      row.innerHTML = `
        <div class="manage-thumb">${renderStuffyMediaHtml(item)}</div>
        <div style="display: grid; gap: 0.45rem;">
          <div class="manage-fields">
            <input type="number" class="text-input edit-num" value="${escapeHtml(item.number)}" min="1" title="Number #" />
            <input type="text" class="text-input edit-name" value="${escapeHtml(item.name)}" placeholder="Stuffy name" />
            <select class="select-input edit-size">
              <option value="Small" ${item.size === 'Small' ? 'selected' : ''}>Small</option>
              <option value="Medium" ${item.size === 'Medium' ? 'selected' : ''}>Medium</option>
              <option value="Large" ${item.size === 'Large' ? 'selected' : ''}>Large</option>
            </select>
          </div>
          <input type="text" class="text-input edit-desc" value="${escapeHtml(item.description || '')}" placeholder="Description..." />
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.4rem;">
          <button type="button" class="btn btn-emerald btn-sm btn-save-item">Save</button>
          <label class="btn btn-outline btn-sm" style="cursor: pointer;">
            📷 Photo
            <input type="file" accept="image/*" class="hidden edit-photo-input" />
          </label>
          <button type="button" class="btn btn-outline btn-sm btn-toggle-active">${item.active === false ? 'Unhide' : 'Hide'}</button>
          <button type="button" class="btn btn-rose btn-sm btn-delete-item">Delete</button>
        </div>
      `;

      row.querySelector('.btn-save-item').addEventListener('click', async () => {
        const num = Math.max(1, parseInt(row.querySelector('.edit-num').value, 10) || 1);
        const name = row.querySelector('.edit-name').value.trim();
        const size = row.querySelector('.edit-size').value;
        const desc = row.querySelector('.edit-desc').value.trim();
        await db.collection(COL_ITEMS).doc(item.id).set({
          number: num,
          name: name || item.name,
          size: size,
          description: desc,
          image: item.image || '',
          placeholderEmoji: item.placeholderEmoji || '🧸',
          accentColor: item.accentColor || '#0284c7',
          isPlaceholder: Boolean(item.isPlaceholder && !item.image),
          active: item.active !== false,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        showToast(`Saved #${num} ${name}`);
      });

      row.querySelector('.edit-photo-input').addEventListener('change', async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await resizeImageToDataUrl(file, 720, 0.78);
          await db.collection(COL_ITEMS).doc(item.id).set({
            image: dataUrl,
            isPlaceholder: false,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
          showToast(`Updated photo for ${item.name}`);
        } catch (err) {
          showToast(err.message, true);
        }
      });

      row.querySelector('.btn-toggle-active').addEventListener('click', async () => {
        await db.collection(COL_ITEMS).doc(item.id).set({
          active: item.active === false,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      });

      row.querySelector('.btn-delete-item').addEventListener('click', async () => {
        if (!window.confirm(`Delete "${item.name}" from the catalog?`)) return;
        await db.collection(COL_ITEMS).doc(item.id).delete();
        showToast(`Deleted ${item.name}`);
      });

      listEl.appendChild(row);
    });
  }

  // =========================================================================
  // Admin Tab 3: Live Submissions & Settings
  // =========================================================================
  async function saveSettings() {
    const status = $('cfg-status').value === 'closed' ? 'closed' : 'open';
    const maxTickets = Math.min(10, Math.max(1, parseInt($('cfg-max-tickets').value, 10) || 5));
    const oneWinPerStudent = $('cfg-one-win').checked;
    const showDemandToStudents = $('cfg-show-demand').checked;
    const showWinnersPublicly = $('cfg-show-winners').checked;

    const demandCounts = showDemandToStudents ? computeDemandMap() : {};

    try {
      await db.collection(COL_CONFIG).doc('settings').set({
        status,
        maxTickets,
        oneWinPerStudent,
        showDemandToStudents,
        showWinnersPublicly,
        demandCounts,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      state.settings = { status, maxTickets, oneWinPerStudent, showDemandToStudents, showWinnersPublicly, demandCounts };
      showToast('Raffle settings saved!');
    } catch (err) {
      showToast('Error saving settings: ' + err.message, true);
    }
  }

  function renderSubmissionsView() {
    $('cfg-status').value = state.settings.status;
    $('cfg-max-tickets').value = String(state.settings.maxTickets);
    $('cfg-one-win').checked = state.settings.oneWinPerStudent;
    $('cfg-show-demand').checked = state.settings.showDemandToStudents;
    $('cfg-show-winners').checked = state.settings.showWinnersPublicly;

    const activeEntries = state.entries.filter((e) => Array.isArray(e.slots) && e.slots.length > 0);
    const demand = computeDemandMap();
    const totalTickets = Object.values(demand).reduce((a, b) => a + b, 0);
    const activeStuffies = state.catalog;
    const wantedCount = activeStuffies.filter((s) => (demand[s.id] || 0) > 0).length;
    const unwantedCount = activeStuffies.length - wantedCount;

    $('kpi-students').textContent = String(activeEntries.length);
    $('kpi-tickets').textContent = String(totalTickets);
    $('kpi-wanted').textContent = String(wantedCount);
    $('kpi-unwanted').textContent = String(unwantedCount);

    // Demand bars
    const sortMode = $('demand-sort').value;
    const demandItems = activeStuffies.slice().sort((a, b) => {
      if (sortMode === 'most') return (demand[b.id] || 0) - (demand[a.id] || 0);
      if (sortMode === 'least') return (demand[a.id] || 0) - (demand[b.id] || 0);
      return (Number(a.number) || 0) - (Number(b.number) || 0);
    });
    const maxDemand = Math.max(1, ...demandItems.map((s) => demand[s.id] || 0));

    const demandList = $('demand-list');
    demandList.innerHTML = '';
    demandItems.forEach((s) => {
      const cnt = demand[s.id] || 0;
      const pct = Math.round((cnt / maxDemand) * 100);
      const row = document.createElement('div');
      row.className = 'demand-row';
      row.innerHTML = `
        <span>#${escapeHtml(s.number)} ${escapeHtml(s.name)}</span>
        <div class="demand-track"><div class="demand-fill" style="width:${pct}%"></div></div>
        <span>${cnt} ticket${cnt === 1 ? '' : 's'}</span>
      `;
      demandList.appendChild(row);
    });

    // Student entries table
    const pFilter = $('entries-period-filter').value;
    const q = ($('entries-search').value || '').trim().toLowerCase();

    const filtered = activeEntries.filter((e) => {
      const p = e.class_period;
      if (pFilter === 'other') {
        if (p !== null && p !== undefined && p >= 0 && p <= 6) return false;
      } else if (pFilter !== 'all') {
        if (p !== Number(pFilter)) return false;
      }
      if (q) {
        const hay = `${e.student_name || ''} ${e.student_id || ''} ${e.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const pa = a.class_period !== null && a.class_period !== undefined ? a.class_period : 99;
      const pb = b.class_period !== null && b.class_period !== undefined ? b.class_period : 99;
      if (pa !== pb) return pa - pb;
      return String(a.student_name || '').localeCompare(String(b.student_name || ''));
    });

    $('entries-count').textContent = String(filtered.length);
    const tbody = $('entries-tbody');
    tbody.innerHTML = '';

    filtered.forEach((entry) => {
      const tr = document.createElement('tr');
      const slots = Array.isArray(entry.slots) ? entry.slots.slice(0, state.settings.maxTickets) : [];
      const counts = {};
      slots.forEach((sid) => { counts[sid] = (counts[sid] || 0) + 1; });

      const picksText = Object.entries(counts).map(([sid, cnt]) => {
        const st = findStuffyById(sid);
        return st ? `#${st.number} ${st.name} (×${cnt})` : `${sid} (×${cnt})`;
      }).join(', ');

      tr.innerHTML = `
        <td><strong>${escapeHtml(shortPeriod(entry.class_period))}</strong></td>
        <td>
          <strong>${escapeHtml(entry.student_name || entry.student_id)}</strong>
          <div style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(entry.student_id)}</div>
        </td>
        <td><strong>${slots.length}</strong> / ${state.settings.maxTickets}</td>
        <td>${escapeHtml(picksText || 'None')}</td>
        <td>${escapeHtml(entry.note || '—')}</td>
        <td><button type="button" class="btn btn-rose btn-sm btn-del-entry">Delete</button></td>
      `;

      tr.querySelector('.btn-del-entry').addEventListener('click', async () => {
        if (!window.confirm(`Delete raffle entry for ${entry.student_name || entry.student_id}?`)) return;
        await db.collection(COL_ENTRIES).doc(entry.id).delete();
        if (entry.uid) {
          try { await db.collection(COL_TALLIES).doc(entry.uid).delete(); } catch (_) {}
        }
        showToast('Entry deleted.');
      });

      tbody.appendChild(tr);
    });
  }

  // =========================================================================
  // Admin Tab 4: Fair Drawing Stage
  // =========================================================================
  function getWinnerStudentIds() {
    const set = new Set();
    Object.values(state.drawResults.winners || {}).forEach((w) => {
      if (w && w.studentId) set.add(w.studentId);
    });
    return set;
  }

  function buildJarForStuffy(stuffyId, winnersObj, passedMap) {
    const winners = winnersObj || state.drawResults.winners || {};
    const passed = new Set((passedMap || state.drawResults.passedByStuffy || {})[stuffyId] || []);
    const alreadyWon = new Set();
    if (state.settings.oneWinPerStudent) {
      Object.values(winners).forEach((w) => {
        if (w && w.studentId) alreadyWon.add(w.studentId);
      });
    }

    const jar = [];
    const distinctStudents = new Set();
    const max = state.settings.maxTickets;

    state.entries.forEach((entry) => {
      const sid = entry.student_id || entry.id;
      if (!sid) return;
      if (alreadyWon.has(sid) || passed.has(sid)) return;
      const slots = Array.isArray(entry.slots) ? entry.slots.slice(0, max) : [];
      const countForStuffy = slots.filter((id) => id === stuffyId).length;
      if (countForStuffy > 0) {
        distinctStudents.add(sid);
        for (let i = 0; i < countForStuffy; i++) {
          jar.push({
            studentId: sid,
            studentName: entry.student_name || sid,
            period: entry.class_period !== undefined ? entry.class_period : null,
            ticketCount: countForStuffy
          });
        }
      }
    });

    return { jar, distinctCount: distinctStudents.size };
  }

  function getUndrawnActiveStuffies() {
    const winners = state.drawResults.winners || {};
    return state.catalog.filter((s) => !winners[s.id]);
  }

  async function saveDrawResults(nextWinners, nextPassed) {
    const payload = {
      winners: nextWinners,
      passedByStuffy: nextPassed,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await db.collection(COL_CONFIG).doc('draw_results').set(payload);
  }

  function renderDrawStage() {
    const total = state.catalog.length;
    const winners = state.drawResults.winners || {};
    const drawnCount = state.catalog.filter((s) => Boolean(winners[s.id])).length;

    $('draw-progress-text').textContent = `${drawnCount} / ${total} drawn`;
    $('draw-cap-badge').textContent = `1-Win-Max: ${state.settings.oneWinPerStudent ? 'ON' : 'OFF'}`;

    const undrawn = getUndrawnActiveStuffies();
    const sel = $('stage-stuffy-select');
    sel.innerHTML = '';

    undrawn.forEach((s) => {
      const { jar } = buildJarForStuffy(s.id);
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `#${s.number} ${s.name} (${jar.length} tickets)`;
      sel.appendChild(opt);
    });

    if (undrawn.length === 0) {
      $('stage-empty-state').classList.remove('hidden');
      $('stage-active-area').classList.add('hidden');
      state.selectedStuffyId = null;
    } else {
      $('stage-empty-state').classList.add('hidden');
      $('stage-active-area').classList.remove('hidden');

      if (!state.selectedStuffyId || !undrawn.some((s) => s.id === state.selectedStuffyId)) {
        state.selectedStuffyId = undrawn[0].id;
      }
      sel.value = state.selectedStuffyId;

      const stuffy = findStuffyById(state.selectedStuffyId);
      const { jar, distinctCount } = buildJarForStuffy(stuffy.id);

      $('stage-photo-box').innerHTML = renderStuffyMediaHtml(stuffy);
      $('stage-stuffy-num').textContent = `#${stuffy.number}`;
      $('stage-stuffy-size').textContent = stuffy.size || 'Medium';
      $('stage-jar-stats').textContent = `${jar.length} ticket${jar.length === 1 ? '' : 's'} from ${distinctCount} student${distinctCount === 1 ? '' : 's'}`;
      $('stage-stuffy-name').textContent = stuffy.name;
      $('stage-stuffy-desc').textContent = stuffy.description || '';

      const reel = $('stage-winner-reel');
      const spinBtn = $('btn-spin-draw');
      const confirmBtn = $('btn-confirm-winner');
      const passBtn = $('btn-pass-redraw');

      if (state.pendingReveal && state.pendingReveal.stuffyId === stuffy.id) {
        const w = state.pendingReveal.winner;
        reel.classList.add('revealed');
        reel.innerHTML = `
          <div style="font-size:0.8rem; font-weight:800; color:var(--accent-emerald); text-transform:uppercase;">🎉 Selected Winner</div>
          <div class="winner-big-name">${escapeHtml(w.studentName)}</div>
          <div style="font-size:0.88rem; color:var(--text-muted); font-weight:700;">
            ${escapeHtml(formatPeriod(w.period))} • Had ${w.ticketCount} ticket${w.ticketCount === 1 ? '' : 's'} in this jar
          </div>
        `;
        spinBtn.classList.add('hidden');
        confirmBtn.classList.remove('hidden');
        passBtn.classList.remove('hidden');
      } else {
        reel.classList.remove('revealed');
        reel.innerHTML = jar.length > 0
          ? `<span style="font-size:0.9rem; font-weight:700; color:var(--text-muted);">Ready to draw fairly from ${jar.length} eligible ticket${jar.length === 1 ? '' : 's'}...</span>`
          : `<span style="font-size:0.9rem; font-weight:700; color:var(--accent-amber);">0 eligible tickets left in this jar — use the Second-Chance Bonus Draw below!</span>`;
        spinBtn.classList.remove('hidden');
        spinBtn.disabled = jar.length === 0 || state.isSpinning;
        confirmBtn.classList.add('hidden');
        passBtn.classList.add('hidden');
      }
    }

    renderSecondChanceSection();
    renderWinnersChecklist();
  }

  function pickRandomNextStuffy() {
    const undrawnWithTickets = getUndrawnActiveStuffies().filter((s) => buildJarForStuffy(s.id).jar.length > 0);
    const pool = undrawnWithTickets.length > 0 ? undrawnWithTickets : getUndrawnActiveStuffies();
    if (pool.length === 0) return;
    const chosen = pool[cryptoRandomInt(pool.length)];
    state.selectedStuffyId = chosen.id;
    state.pendingReveal = null;
    renderDrawStage();
  }

  function spinAndDrawWinner() {
    if (state.isSpinning || !state.selectedStuffyId) return;
    const stuffy = findStuffyById(state.selectedStuffyId);
    if (!stuffy) return;
    const { jar } = buildJarForStuffy(stuffy.id);
    if (jar.length === 0) {
      showToast('No eligible tickets in this stuffy jar.', true);
      return;
    }

    state.isSpinning = true;
    $('btn-spin-draw').disabled = true;

    // Pick winner upfront with cryptographically uniform RNG
    const winnerTicket = jar[cryptoRandomInt(jar.length)];
    const reel = $('stage-winner-reel');
    reel.classList.remove('revealed');

    const uniqueNames = Array.from(new Set(jar.map((t) => `${t.studentName} (${shortPeriod(t.period)})`)));
    const totalTicks = 20;
    let tick = 0;

    function step() {
      tick++;
      const fake = uniqueNames[cryptoRandomInt(uniqueNames.length)];
      reel.innerHTML = `
        <div style="font-size:0.78rem; font-weight:800; color:var(--accent-amber);">🎲 Drawing from jar...</div>
        <div class="winner-big-name" style="opacity:0.8;">${escapeHtml(fake)}</div>
      `;
      playTickSound(320 + tick * 18);

      if (tick < totalTicks) {
        const delay = 55 + Math.floor((tick / totalTicks) * 115);
        setTimeout(step, delay);
      } else {
        state.isSpinning = false;
        state.pendingReveal = { stuffyId: stuffy.id, winner: winnerTicket };
        playWinFanfare();
        launchConfetti();
        renderDrawStage();
      }
    }

    step();
  }

  async function confirmPendingWinner() {
    if (!state.pendingReveal) return;
    const { stuffyId, winner } = state.pendingReveal;
    const stuffy = findStuffyById(stuffyId);
    const nextWinners = { ...(state.drawResults.winners || {}) };

    nextWinners[stuffyId] = {
      stuffyId,
      stuffyNumber: stuffy ? stuffy.number : null,
      stuffyName: stuffy ? stuffy.name : stuffyId,
      studentId: winner.studentId,
      studentName: winner.studentName,
      period: winner.period !== undefined ? winner.period : null,
      ticketCount: winner.ticketCount,
      drawnAt: Date.now(),
      handedOut: false,
      isSecondChance: false
    };

    try {
      await saveDrawResults(nextWinners, state.drawResults.passedByStuffy || {});
      state.pendingReveal = null;
      pickRandomNextStuffy();
      showToast(`Confirmed ${winner.studentName} for ${stuffy ? stuffy.name : stuffyId}!`);
    } catch (err) {
      showToast('Could not save winner: ' + err.message, true);
    }
  }

  async function passAndRedraw() {
    if (!state.pendingReveal) return;
    const { stuffyId, winner } = state.pendingReveal;
    const nextPassed = { ...(state.drawResults.passedByStuffy || {}) };
    const arr = Array.isArray(nextPassed[stuffyId]) ? nextPassed[stuffyId].slice() : [];
    if (!arr.includes(winner.studentId)) arr.push(winner.studentId);
    nextPassed[stuffyId] = arr;

    try {
      await saveDrawResults(state.drawResults.winners || {}, nextPassed);
      state.pendingReveal = null;
      renderDrawStage();
      const { jar } = buildJarForStuffy(stuffyId);
      if (jar.length > 0) {
        spinAndDrawWinner();
      } else {
        showToast('No other eligible tickets left for this stuffy.', true);
      }
    } catch (err) {
      showToast('Pass failed: ' + err.message, true);
    }
  }

  async function autoDrawRemaining(smartOrder) {
    const undrawn = getUndrawnActiveStuffies();
    if (undrawn.length === 0) {
      showToast('All stuffies are already drawn!');
      return;
    }

    const modeLabel = smartOrder
      ? 'Smart Max-Homes Order (fewest entrants first)'
      : 'Fair Random Order';
    if (!window.confirm(`Auto-draw all remaining stuffies using ${modeLabel}?`)) return;

    const nextWinners = { ...(state.drawResults.winners || {}) };
    const passed = state.drawResults.passedByStuffy || {};

    let queue = undrawn.slice();
    if (smartOrder) {
      queue.sort((a, b) => {
        const da = buildJarForStuffy(a.id, nextWinners, passed).distinctCount;
        const dbCount = buildJarForStuffy(b.id, nextWinners, passed).distinctCount;
        if (da !== dbCount) return da - dbCount;
        return cryptoRandomInt(3) - 1;
      });
    } else {
      queue = shuffleArray(queue);
    }

    let drawnCount = 0;
    queue.forEach((stuffy) => {
      const { jar } = buildJarForStuffy(stuffy.id, nextWinners, passed);
      if (jar.length === 0) return;
      const win = jar[cryptoRandomInt(jar.length)];
      nextWinners[stuffy.id] = {
        stuffyId: stuffy.id,
        stuffyNumber: stuffy.number,
        stuffyName: stuffy.name,
        studentId: win.studentId,
        studentName: win.studentName,
        period: win.period !== undefined ? win.period : null,
        ticketCount: win.ticketCount,
        drawnAt: Date.now(),
        handedOut: false,
        isSecondChance: false
      };
      drawnCount++;
    });

    try {
      await saveDrawResults(nextWinners, passed);
      state.pendingReveal = null;
      playWinFanfare();
      launchConfetti();
      showToast(`Auto-drew ${drawnCount} winner${drawnCount === 1 ? '' : 's'}!`);
    } catch (err) {
      showToast('Auto-draw failed: ' + err.message, true);
    }
  }

  function getSecondChancePool() {
    const winnersSet = getWinnerStudentIds();
    return state.entries.filter((e) => {
      const sid = e.student_id || e.id;
      const hasTickets = Array.isArray(e.slots) && e.slots.length > 0;
      return sid && hasTickets && (!state.settings.oneWinPerStudent || !winnersSet.has(sid));
    });
  }

  function renderSecondChanceSection() {
    const card = $('second-chance-card');
    const list = $('second-chance-list');
    const zeroTicketStuffies = getUndrawnActiveStuffies().filter((s) => buildJarForStuffy(s.id).jar.length === 0);

    if (zeroTicketStuffies.length === 0 || state.entries.length === 0) {
      card.classList.add('hidden');
      list.innerHTML = '';
      return;
    }

    card.classList.remove('hidden');
    list.innerHTML = '';
    const pool = getSecondChancePool();

    zeroTicketStuffies.forEach((stuffy) => {
      const row = document.createElement('div');
      row.className = 'checklist-row';
      row.style.border = '1.5px solid var(--border-color)';
      row.style.borderRadius = '0.75rem';
      row.innerHTML = `
        <div>
          <strong>#${escapeHtml(stuffy.number)} ${escapeHtml(stuffy.name)}</strong>
          <span style="font-size:0.82rem; color:var(--text-muted); margin-left:0.4rem;">(${pool.length} non-winning entrant${pool.length === 1 ? '' : 's'} eligible)</span>
        </div>
        <button type="button" class="btn btn-purple btn-sm" ${pool.length === 0 ? 'disabled' : ''}>🎁 Draw Second-Chance Winner</button>
      `;

      row.querySelector('button').addEventListener('click', async () => {
        const currentPool = getSecondChancePool();
        if (currentPool.length === 0) {
          showToast('Every entered student has already won a stuffy!', true);
          return;
        }
        const picked = currentPool[cryptoRandomInt(currentPool.length)];
        const sid = picked.student_id || picked.id;
        const nextWinners = { ...(state.drawResults.winners || {}) };
        nextWinners[stuffy.id] = {
          stuffyId: stuffy.id,
          stuffyNumber: stuffy.number,
          stuffyName: stuffy.name,
          studentId: sid,
          studentName: picked.student_name || sid,
          period: picked.class_period !== undefined ? picked.class_period : null,
          ticketCount: 0,
          drawnAt: Date.now(),
          handedOut: false,
          isSecondChance: true
        };
        await saveDrawResults(nextWinners, state.drawResults.passedByStuffy || {});
        playWinFanfare();
        launchConfetti();
        showToast(`Second-Chance Winner: ${picked.student_name || sid} for ${stuffy.name}!`);
      });

      list.appendChild(row);
    });
  }

  function renderWinnersChecklist() {
    const container = $('winners-checklist-container');
    const winnersList = Object.values(state.drawResults.winners || {});
    if (winnersList.length === 0) {
      container.innerHTML = '<p style="color:var(--text-muted); margin:0;">No winners drawn yet.</p>';
      return;
    }

    // Group by period
    const groups = new Map();
    winnersList.forEach((w) => {
      const pKey = (w.period !== null && w.period !== undefined && w.period >= 0 && w.period <= 6)
        ? String(w.period)
        : 'other';
      if (!groups.has(pKey)) groups.set(pKey, []);
      groups.get(pKey).push(w);
    });

    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      if (a === 'other') return 1;
      if (b === 'other') return -1;
      return Number(a) - Number(b);
    });

    container.innerHTML = '';
    sortedKeys.forEach((pKey) => {
      const rows = groups.get(pKey).slice().sort((a, b) =>
        String(a.studentName || '').localeCompare(String(b.studentName || ''))
      );
      const label = pKey === 'other' ? 'Other / Staff' : `Period ${pKey}`;
      const doneCount = rows.filter((r) => r.handedOut).length;

      const block = document.createElement('div');
      block.className = 'checklist-period-block';
      block.innerHTML = `
        <div class="checklist-period-head">
          <span>${escapeHtml(label)} (${rows.length} winner${rows.length === 1 ? '' : 's'})</span>
          <span>${doneCount} / ${rows.length} handed out</span>
        </div>
      `;

      rows.forEach((w) => {
        const row = document.createElement('div');
        row.className = 'checklist-row' + (w.handedOut ? ' handed-out' : '');
        row.innerHTML = `
          <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer; flex:1;">
            <input type="checkbox" ${w.handedOut ? 'checked' : ''} style="width:1.2rem; height:1.2rem; accent-color:var(--accent-emerald);" />
            <span>
              <strong>${escapeHtml(w.studentName)}</strong>
              <span style="color:var(--text-muted); font-size:0.84rem;">(${escapeHtml(w.studentId)})</span>
              — wins <strong>#${escapeHtml(w.stuffyNumber || '')} ${escapeHtml(w.stuffyName)}</strong>
              ${w.isSecondChance ? '<span class="save-badge" style="margin-left:0.35rem;">🎁 Bonus Draw</span>' : ''}
            </span>
          </label>
          <button type="button" class="btn btn-outline btn-sm no-print">Undo</button>
        `;

        row.querySelector('input[type="checkbox"]').addEventListener('change', async (ev) => {
          const nextWinners = { ...(state.drawResults.winners || {}) };
          if (nextWinners[w.stuffyId]) {
            nextWinners[w.stuffyId] = { ...nextWinners[w.stuffyId], handedOut: ev.target.checked };
            await saveDrawResults(nextWinners, state.drawResults.passedByStuffy || {});
          }
        });

        row.querySelector('button').addEventListener('click', async () => {
          if (!window.confirm(`Remove ${w.studentName} as winner of ${w.stuffyName} so it can be re-drawn?`)) return;
          const nextWinners = { ...(state.drawResults.winners || {}) };
          delete nextWinners[w.stuffyId];
          await saveDrawResults(nextWinners, state.drawResults.passedByStuffy || {});
        });

        block.appendChild(row);
      });

      container.appendChild(block);
    });
  }

  async function resetAllDrawResults() {
    if (!window.confirm('Reset ALL drawn winners? (Student raffle tickets will NOT be deleted.)')) return;
    if (!window.confirm('Are you sure? This clears the current winner list so you can draw fresh.')) return;
    try {
      await saveDrawResults({}, {});
      state.pendingReveal = null;
      showToast('Draw results reset. Student tickets are untouched.');
    } catch (err) {
      showToast('Reset failed: ' + err.message, true);
    }
  }

  function exportWinnersCsv() {
    const winners = Object.values(state.drawResults.winners || {});
    if (winners.length === 0) {
      showToast('No winners to export yet.', true);
      return;
    }
    const headers = ['Period', 'Student ID', 'Student Name', 'Stuffy #', 'Stuffy Name', 'Tickets In Jar', 'Second Chance', 'Handed Out'];
    const csvRows = [headers.join(',')];
    winners.forEach((w) => {
      const vals = [
        shortPeriod(w.period),
        w.studentId,
        w.studentName,
        w.stuffyNumber || '',
        w.stuffyName,
        w.ticketCount || 0,
        w.isSecondChance ? 'Yes' : 'No',
        w.handedOut ? 'Yes' : 'No'
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      csvRows.push(vals.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stuffy_raffle_winners_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // =========================================================================
  // Wire UI Event Listeners
  // =========================================================================
  function bindEvents() {
    $('btn-google-signin').addEventListener('click', triggerGoogleSignIn);
    $('btn-signout').addEventListener('click', async () => {
      cleanupListeners();
      await auth.signOut();
    });

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    // Student controls
    $('btn-clear-tickets').addEventListener('click', clearAllTickets);
    $('btn-submit-top').addEventListener('click', requestSubmitTickets);
    $('btn-submit-bottom').addEventListener('click', requestSubmitTickets);
    $('student-note').addEventListener('input', (e) => {
      state.note = e.target.value;
      state.dirty = true;
      renderStudentWallet();
    });

    $('stuffy-search').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderStuffyGrid();
    });

    const sortSel = $('stuffy-sort');
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        state.studentSort = e.target.value || 'number';
        renderStuffyGrid();
      });
    }

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.sizeFilter = pill.getAttribute('data-filter') || 'all';
        document.querySelectorAll('.filter-pill').forEach((p) => {
          p.classList.toggle('active', p === pill);
        });
        renderStuffyGrid();
      });
    });

    // Modals
    $('btn-close-lightbox').addEventListener('click', () => $('lightbox-modal').classList.add('hidden'));
    $('lightbox-modal').addEventListener('click', (e) => {
      if (e.target === $('lightbox-modal')) $('lightbox-modal').classList.add('hidden');
    });
    $('btn-confirm-cancel').addEventListener('click', () => $('confirm-modal').classList.add('hidden'));
    $('btn-confirm-proceed').addEventListener('click', commitSubmitTickets);

    // Manage Stuffies
    $('bulk-photo-input').addEventListener('change', (e) => {
      handleBulkPhotoUpload(e.target.files);
      e.target.value = '';
    });
    $('add-stuffy-form').addEventListener('submit', handleAddSingleStuffy);
    $('btn-sync-starter').addEventListener('click', syncStarterCatalogToFirestore);
    $('btn-delete-placeholders').addEventListener('click', removePlaceholdersFromFirestore);

    // Submissions & Settings
    $('btn-save-settings').addEventListener('click', saveSettings);
    $('demand-sort').addEventListener('change', renderSubmissionsView);
    $('entries-period-filter').addEventListener('change', renderSubmissionsView);
    $('entries-search').addEventListener('input', renderSubmissionsView);

    // Fair Drawing Stage
    $('btn-sound-toggle').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      $('btn-sound-toggle').textContent = state.soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    });
    $('stage-stuffy-select').addEventListener('change', (e) => {
      state.selectedStuffyId = e.target.value;
      state.pendingReveal = null;
      renderDrawStage();
    });
    $('btn-pick-random-stuffy').addEventListener('click', pickRandomNextStuffy);
    $('btn-spin-draw').addEventListener('click', spinAndDrawWinner);
    $('btn-confirm-winner').addEventListener('click', confirmPendingWinner);
    $('btn-pass-redraw').addEventListener('click', passAndRedraw);
    $('btn-autodraw-random').addEventListener('click', () => autoDrawRemaining(false));
    $('btn-autodraw-smart').addEventListener('click', () => autoDrawRemaining(true));
    $('btn-reset-draw').addEventListener('click', resetAllDrawResults);
    $('btn-print-checklist').addEventListener('click', () => window.print());
    $('btn-export-csv').addEventListener('click', exportWinnersCsv);
  }

  // =========================================================================
  // Boot
  // =========================================================================
  initDisplayControls();
  bindEvents();

  auth.onAuthStateChanged((user) => {
    if (user) {
      handleSignedInUser(user);
    } else {
      cleanupListeners();
      state.user = null;
      state.isAdmin = false;
      $('user-pill').classList.add('hidden');
      $('admin-nav-wrap').classList.add('hidden');
      ['student', 'manage', 'submissions', 'draw'].forEach((t) => $(`tab-${t}`).classList.add('hidden'));
      $('view-loading').classList.add('hidden');
      $('view-signin').classList.remove('hidden');
    }
  });
})();
