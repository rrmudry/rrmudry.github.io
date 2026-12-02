/* ==========================================================================
   Classroom Chess Arena — Main Controller (chess/js/app.js)
   Supports:
   1. Open Online Match Lobby (Isolated named app 'chess' + Anonymous Auth)
      - Player display name (saved in localStorage; no login required)
      - Start a New Game -> 5-character room code Waiting Room
      - Open Games list + 5-character room code join form + Live Games watch/resume
      - In-place Rematch (swapping White/Black and incrementing round)
   2. Single Player vs. Chessbot (4 difficulty tiers)
   3. Two Players on 1 Device (Pass & Play with digital chess clocks)
   ========================================================================== */

(function () {
  'use strict';

  const FIREBASE_CONFIG = {
    projectId: 'site-6e500',
    appId: '1:591530758858:web:1996cdca7316ffc3781a33',
    storageBucket: 'site-6e500.firebasestorage.app',
    apiKey: 'AIzaSyAji2nTjD2dbmzgk8gySWCy-aiQyKvR1i4',
    authDomain: 'site-6e500.firebaseapp.com',
    messagingSenderId: '591530758858'
  };

  const GAMES_COL = 'chess_games';
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const HEARTBEAT_MS = 15000;
  const OPEN_STALE_MS = 60000;
  const LIVE_STALE_MS = 180000;
  const OPP_AWAY_MS = 45000;

  let db = null;
  let auth = null;
  let myUid = null;
  let onlineInitPromise = null;

  const store = {
    get(key) {
      try { return localStorage.getItem('chess_' + key); } catch (e) { return null; }
    },
    set(key, val) {
      try {
        if (val == null) localStorage.removeItem('chess_' + key);
        else localStorage.setItem('chess_' + key, String(val));
      } catch (e) {}
    }
  };

  // Sanitize payload before writing to Firestore (prevents undefined values)
  function sanitize(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Escape HTML for safe rendering of names & codes
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------
  const el = {
    btnHome: document.getElementById('btnHome'),
    navModeBadge: document.getElementById('navModeBadge'),
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    btnSound: document.getElementById('btnSound'),

    // Views
    viewMenu: document.getElementById('viewMenu'),
    viewLounge: document.getElementById('viewLounge'),
    viewGame: document.getElementById('viewGame'),

    // Menu controls
    menuHeading: document.getElementById('menuHeading'),
    menuAuthStatus: document.getElementById('menuAuthStatus'),
    btnOpenLounge: document.getElementById('btnOpenLounge'),
    botDiffRow: document.getElementById('botDiffRow'),
    botColorRow: document.getElementById('botColorRow'),
    btnStartBot: document.getElementById('btnStartBot'),
    localTimeRow: document.getElementById('localTimeRow'),
    btnStartLocal: document.getElementById('btnStartLocal'),

    // Open Lobby Sub-Views
    loungeBoot: document.getElementById('loungeBoot'),
    loungeBootSpinner: document.getElementById('loungeBootSpinner'),
    loungeBootMsg: document.getElementById('loungeBootMsg'),
    btnRetryConnect: document.getElementById('btnRetryConnect'),

    loungeLobby: document.getElementById('loungeLobby'),
    lobbyHeading: document.getElementById('lobbyHeading'),
    createGameForm: document.getElementById('createGameForm'),
    playerNameInput: document.getElementById('playerNameInput'),
    onlineTimeRow: document.getElementById('onlineTimeRow'),
    btnCreateGame: document.getElementById('btnCreateGame'),
    openGamesCount: document.getElementById('openGamesCount'),
    openGamesList: document.getElementById('openGamesList'),
    joinCodeForm: document.getElementById('joinCodeForm'),
    joinCodeInput: document.getElementById('joinCodeInput'),
    btnJoinCode: document.getElementById('btnJoinCode'),
    lobbyMsg: document.getElementById('lobbyMsg'),
    liveGamesCount: document.getElementById('liveGamesCount'),
    liveMatchesList: document.getElementById('liveMatchesList'),

    loungeWaiting: document.getElementById('loungeWaiting'),
    waitingHeading: document.getElementById('waitingHeading'),
    waitCode: document.getElementById('waitCode'),
    waitMeta: document.getElementById('waitMeta'),
    btnCopyCode: document.getElementById('btnCopyCode'),
    btnCancelGame: document.getElementById('btnCancelGame'),

    // Game Arena controls
    barTop: document.getElementById('barTop'),
    discTop: document.getElementById('discTop'),
    nameTop: document.getElementById('nameTop'),
    trayTop: document.getElementById('trayTop'),
    clockTop: document.getElementById('clockTop'),

    boardGrid: document.getElementById('boardGrid'),

    barBottom: document.getElementById('barBottom'),
    discBottom: document.getElementById('discBottom'),
    nameBottom: document.getElementById('nameBottom'),
    trayBottom: document.getElementById('trayBottom'),
    clockBottom: document.getElementById('clockBottom'),

    gameStatusBanner: document.getElementById('gameStatusBanner'),
    drawOfferBanner: document.getElementById('drawOfferBanner'),
    btnAcceptDraw: document.getElementById('btnAcceptDraw'),
    btnDeclineDraw: document.getElementById('btnDeclineDraw'),
    moveCounter: document.getElementById('moveCounter'),
    btnCopyScoreSheet: document.getElementById('btnCopyScoreSheet'),
    evalBarWhite: document.getElementById('evalBarWhite'),
    evalScorePill: document.getElementById('evalScorePill'),
    accWhite: document.getElementById('accWhite'),
    chipsWhite: document.getElementById('chipsWhite'),
    accBlack: document.getElementById('accBlack'),
    chipsBlack: document.getElementById('chipsBlack'),
    moveLogWrap: document.getElementById('moveLogWrap'),
    moveTableBody: document.getElementById('moveTableBody'),

    btnFlipBoard: document.getElementById('btnFlipBoard'),
    btnHint: document.getElementById('btnHint'),
    btnOfferDraw: document.getElementById('btnOfferDraw'),
    btnResign: document.getElementById('btnResign'),

    postGameActions: document.getElementById('postGameActions'),
    btnRematch: document.getElementById('btnRematch'),
    btnBackToLounge: document.getElementById('btnBackToLounge'),

    promoModal: document.getElementById('promoModal'),
    promoChoices: document.getElementById('promoChoices'),
    toast: document.getElementById('toast')
  };

  // ------------------------------------------------------------------
  // Application State
  // ------------------------------------------------------------------
  let currentView = 'menu'; // 'menu' | 'lounge' | 'game'
  let lobbySubView = 'boot'; // 'boot' | 'lobby' | 'waiting'

  // Menu / Lobby options
  let selectedBotDiff = 'medium';
  let selectedBotSide = 'w';
  let selectedLocalSec = 300;
  let selectedOnlineSec = 300;

  // Lobby real-time state
  let openGames = [];
  let liveMatches = [];
  let unsubOpenGames = null;
  let unsubLiveGames = null;
  let lobbyPruneTimer = null;

  // Active Game state
  let gameMode = null; // 'online' | 'bot' | 'local' | 'spectate'
  let chessState = null;
  let myColor = 'w'; // 'w' | 'b'
  let boardFlipped = false; // false = White at bottom, true = Black at bottom
  let selectedSq = null; // [r, c]
  let legalTargets = []; // moves from selectedSq
  let hintMove = null; // { from: [r,c], to: [r,c] }
  let pendingPromoMove = null; // { from: [r,c], to: [r,c] }
  let botThinking = false;

  // Online Match Session state
  let activeMatchId = null;
  let activeMatchDoc = null;
  let activeRole = null; // 'host' | 'guest' | null
  let activeRound = 0;
  let renderedBoardKey = '';
  let unsubActiveMatch = null;
  let gameHeartbeatTimer = null;
  let lastAwayToastAt = 0;

  // Clocks & Game Over state
  let timeControlSec = 300;
  let timeLeftMs = { w: 300000, b: 300000 };
  let turnStartedAt = 0;
  let gameEnded = false;
  let gameEndBannerText = '';
  let clockInterval = null;
  let topPlayerMeta = { name: 'Opponent', color: 'b' };
  let bottomPlayerMeta = { name: 'You', color: 'w' };

  // ------------------------------------------------------------------
  // Toast & Lobby Message Helpers
  // ------------------------------------------------------------------
  let toastTimeout = null;
  function showToast(msg, duration = 3200) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.toast.hidden = true;
    }, duration);
  }

  function setLobbyMessage(msg = '', isInfo = false) {
    if (!el.lobbyMsg) return;
    el.lobbyMsg.textContent = msg;
    el.lobbyMsg.classList.toggle('info', Boolean(isInfo));
  }

  function clearInputError(inputEl) {
    if (!inputEl) return;
    inputEl.removeAttribute('aria-invalid');
    if (inputEl === el.playerNameInput) {
      inputEl.setAttribute('aria-describedby', 'nameHelp');
    } else if (inputEl === el.joinCodeInput) {
      inputEl.setAttribute('aria-describedby', 'lobbyMsg');
    }
  }

  function flagInputError(inputEl, message, focus = true) {
    setLobbyMessage(message, false);
    if (!inputEl) return;
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.setAttribute('aria-describedby', 'lobbyMsg');
    if (focus) inputEl.focus();
  }

  // ------------------------------------------------------------------
  // Theme, Font Scale, and Sound Controls
  // ------------------------------------------------------------------
  function initThemeAndScale() {
    const savedTheme = store.get('theme') || 'dark';
    applyTheme(savedTheme);

    el.btnThemeToggle.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    const savedScale = store.get('scale') || 'normal';
    applyScale(savedScale);

    document.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyScale(btn.dataset.scale));
    });

    updateSoundButton();
    el.btnSound.addEventListener('click', () => {
      ChessAudio.toggleMute();
      updateSoundButton();
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    store.set('theme', theme);
    el.btnThemeToggle.textContent = theme === 'light' ? '🌙 Dark' : '☀️ Light';
  }

  function applyScale(scale) {
    document.documentElement.setAttribute('data-scale', scale);
    store.set('scale', scale);
    document.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scale === scale);
    });
  }

  function updateSoundButton() {
    const muted = ChessAudio.isMuted();
    el.btnSound.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  // ------------------------------------------------------------------
  // View Switching
  // ------------------------------------------------------------------
  function showView(viewName) {
    currentView = viewName;
    el.viewMenu.hidden = viewName !== 'menu';
    el.viewLounge.hidden = viewName !== 'lounge';
    el.viewGame.hidden = viewName !== 'game';

    if (viewName === 'menu') {
      el.navModeBadge.textContent = 'Free-Time Arena';
    } else if (viewName === 'lounge') {
      el.navModeBadge.textContent = lobbySubView === 'waiting' ? 'Waiting Room' : 'Online Match Lobby';
    }
  }

  function showLobbySubView(mode) {
    const prevMode = lobbySubView;
    lobbySubView = mode;
    el.loungeBoot.hidden = mode !== 'boot';
    el.loungeLobby.hidden = mode !== 'lobby';
    el.loungeWaiting.hidden = mode !== 'waiting';

    if (currentView === 'lounge') {
      el.navModeBadge.textContent = mode === 'waiting' ? 'Waiting Room' : 'Online Match Lobby';
    }

    if (prevMode !== mode && currentView === 'lounge') {
      if (mode === 'waiting' && el.waitingHeading) {
        el.waitingHeading.focus();
      } else if (mode === 'lobby') {
        if (!el.playerNameInput.value.trim()) el.playerNameInput.focus();
        else if (el.lobbyHeading) el.lobbyHeading.focus();
      }
    }
  }

  el.btnHome.addEventListener('click', async () => {
    // If waiting in an open room, cancel it so no orphan waiting game lingers
    if (activeMatchDoc && activeMatchDoc.status === 'waiting' && activeRole === 'host' && activeMatchId) {
      const code = activeMatchId;
      cleanupActiveMatchListener();
      store.set('active_game', null);
      if (db) db.collection(GAMES_COL).doc(code).delete().catch(() => {});
      showView('menu');
      return;
    }

    if (currentView === 'game' && !gameEnded && gameMode === 'online') {
      await openLobbyView('Game stays active below — click Resume to jump back in.', true);
      return;
    }

    stopLocalClock();
    if (gameMode === 'spectate' || (gameMode === 'online' && gameEnded)) {
      cleanupActiveMatchListener();
      if (gameMode === 'online' && gameEnded) store.set('active_game', null);
    }
    showView('menu');
  });

  // ------------------------------------------------------------------
  // Segmented Option Rows (Menu & Lobby)
  // ------------------------------------------------------------------
  function wireSegmentedRow(container, onSelect) {
    if (!container) return;
    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onSelect(btn);
      });
    });
  }

  wireSegmentedRow(el.botDiffRow, (btn) => { selectedBotDiff = btn.dataset.diff; });
  wireSegmentedRow(el.botColorRow, (btn) => { selectedBotSide = btn.dataset.side; });
  wireSegmentedRow(el.localTimeRow, (btn) => { selectedLocalSec = Number(btn.dataset.sec); });
  wireSegmentedRow(el.onlineTimeRow, (btn) => { selectedOnlineSec = Number(btn.dataset.sec); });

  el.btnOpenLounge.addEventListener('click', () => openLobbyView());
  el.btnStartBot.addEventListener('click', () => startBotGame());
  el.btnStartLocal.addEventListener('click', () => startLocalGame());

  // ------------------------------------------------------------------
  // Isolated Anonymous Firebase App ('chess')
  // ------------------------------------------------------------------
  function withTimeout(promise, ms, label) {
    let timer = null;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error(label || 'Request timed out.');
        err.code = 'timeout';
        reject(err);
      }, ms);
    });
    return Promise.race([
      Promise.resolve(promise).finally(() => clearTimeout(timer)),
      timeout
    ]);
  }

  function getFriendlyAuthError(err) {
    const code = String((err && err.code) || '');
    const msg = String((err && err.message) || '');
    const tag = (code || msg).replace(/\s+/g, ' ').trim().slice(0, 60);
    const suffix = tag ? ` (${tag})` : '';
    if (/admin-restricted|operation-not-allowed/.test(code)) {
      return 'Guest sign-in is currently turned off for this site. Enable Anonymous Auth in Firebase Console.' + suffix;
    }
    return 'Could not reach the game server. Check your internet connection and try again.' + suffix;
  }

  async function ensureOnlineReady() {
    if (db && myUid) return myUid;
    if (onlineInitPromise) return onlineInitPromise;

    onlineInitPromise = (async () => {
      if (typeof firebase === 'undefined' && window.__chessFirebaseReady) {
        await withTimeout(window.__chessFirebaseReady, 12000, 'Firebase SDK timed out.');
      }
      if (typeof firebase === 'undefined') {
        throw new Error('Firebase SDK did not load.');
      }
      const app = (firebase.apps || []).find((a) => a.name === 'chess')
        || firebase.initializeApp(FIREBASE_CONFIG, 'chess');
      db = app.firestore();
      auth = app.auth();

      let user = auth.currentUser || await new Promise((resolve) => {
        let off = null;
        let settled = false;
        const finish = (u) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (off) {
            try { off(); } catch (e) {}
          } else {
            Promise.resolve().then(() => {
              if (off) { try { off(); } catch (e) {} }
            });
          }
          resolve(u || null);
        };
        const timer = setTimeout(() => finish(auth.currentUser), 6000);
        off = auth.onAuthStateChanged(
          (u) => finish(u),
          () => finish(auth.currentUser)
        );
      });
      if (!user) {
        const cred = await withTimeout(auth.signInAnonymously(), 12000, 'Anonymous sign-in timed out.');
        user = cred && cred.user;
      }
      if (!user || !user.uid) {
        throw new Error('Anonymous sign-in did not return a user.');
      }
      myUid = user.uid;
      return myUid;
    })();

    try {
      return await onlineInitPromise;
    } catch (err) {
      onlineInitPromise = null;
      throw err;
    }
  }

  function roleIn(game) {
    if (!game || !myUid) return null;
    if (game.host && game.host.uid === myUid) return 'host';
    if (game.guest && game.guest.uid === myUid) return 'guest';
    return null;
  }

  function gameRef(code) {
    return db.collection(GAMES_COL).doc(code);
  }

  async function openLobbyView(notice = '', isInfo = false) {
    showView('lounge');

    if (!db || !myUid) {
      showLobbySubView('boot');
      el.loungeBootSpinner.hidden = false;
      el.btnRetryConnect.hidden = true;
      el.loungeBootMsg.textContent = 'Connecting to online lobby…';
      try {
        await ensureOnlineReady();
      } catch (err) {
        console.warn('[Classroom Chess] Online connect failed:', err);
        el.loungeBootSpinner.hidden = true;
        el.loungeBootMsg.textContent = getFriendlyAuthError(err);
        el.btnRetryConnect.hidden = false;
        return;
      }
    }

    if (currentView !== 'lounge') return;
    showLobbySubView('lobby');
    setLobbyMessage(notice, isInfo);
    startLobbyListeners();
  }

  if (el.btnRetryConnect) {
    el.btnRetryConnect.addEventListener('click', () => openLobbyView());
  }

  // ------------------------------------------------------------------
  // Lobby Real-Time Listeners (Open Games & Live Games)
  // ------------------------------------------------------------------
  function startLobbyListeners() {
    stopLobbyListeners();
    if (!db) return;

    unsubOpenGames = db.collection(GAMES_COL).where('status', '==', 'waiting').onSnapshot(
      (snap) => {
        openGames = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        renderOpenGames();
      },
      (err) => {
        console.warn('[Classroom Chess] Open games listener error:', err);
        if (el.openGamesList) {
          const detail = esc((err && (err.code || err.message)) || 'connection error');
          el.openGamesList.innerHTML = `<li class="player-row empty-row">Could not load open games (${detail}).</li>`;
        }
      }
    );

    unsubLiveGames = db.collection(GAMES_COL).where('status', '==', 'live').onSnapshot(
      (snap) => {
        liveMatches = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        renderLiveMatches();
      },
      (err) => {
        console.warn('[Classroom Chess] Live games listener error:', err);
        if (el.liveMatchesList) {
          const detail = esc((err && (err.code || err.message)) || 'connection error');
          el.liveMatchesList.innerHTML = `<li class="player-row empty-row">Could not load live games (${detail}).</li>`;
        }
      }
    );

    // Periodically re-filter stale waiting/live rooms even if no snapshot arrives
    lobbyPruneTimer = setInterval(() => {
      renderOpenGames();
      renderLiveMatches();
    }, HEARTBEAT_MS);
  }

  function stopLobbyListeners() {
    if (unsubOpenGames) { unsubOpenGames(); unsubOpenGames = null; }
    if (unsubLiveGames) { unsubLiveGames(); unsubLiveGames = null; }
    if (lobbyPruneTimer) { clearInterval(lobbyPruneTimer); lobbyPruneTimer = null; }
  }

  function formatTimeControlLabel(sec) {
    const s = Number(sec || 0);
    if (s === 180) return '⚡ 3m';
    if (s === 300) return '⏱️ 5m';
    if (s === 600) return '🕰️ 10m';
    return '∞ Casual';
  }

  function renderOpenGames() {
    if (!el.openGamesList) return;
    const now = Date.now();
    const visible = openGames
      .filter((g) => g.host && g.host.uid !== myUid && g.lastSeen && (now - (g.lastSeen.host || 0)) < OPEN_STALE_MS)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    el.openGamesCount.textContent = String(visible.length);

    if (!visible.length) {
      el.openGamesList.innerHTML = `
        <li class="player-row empty-row">
          No open games yet — click <strong>Start a New Game</strong> above!
        </li>`;
      return;
    }

    el.openGamesList.innerHTML = visible.map((g) => {
      const hostName = g.host?.name || 'Player';
      const tcLabel = formatTimeControlLabel(g.timeControlSec);
      const joinLabel = `Join ${hostName}'s game (room code ${g.id})`;
      return `
        <li class="player-row">
          <div>
            <div style="font-weight: 800;">
              ♟️ ${esc(hostName)}
              <span class="game-badge">${esc(tcLabel)}</span>
            </div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">
              Room code <strong style="font-family: 'JetBrains Mono', ui-monospace, monospace;">${esc(g.id)}</strong>
            </div>
          </div>
          <button
            type="button"
            class="btn primary"
            data-join-code="${esc(g.id)}"
            aria-label="${esc(joinLabel)}"
            style="min-height: 44px; padding: 0.4rem 0.9rem;"
          >
            Join
          </button>
        </li>`;
    }).join('');

    el.openGamesList.querySelectorAll('[data-join-code]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-join-code');
        if (code) joinGame(code, btn);
      });
    });
  }

  function renderLiveMatches() {
    if (!el.liveMatchesList) return;
    const now = Date.now();
    const filtered = liveMatches
      .filter((m) => {
        const freshest = Math.max(m.updatedAt || 0, m.lastSeen?.host || 0, m.lastSeen?.guest || 0);
        return (now - freshest) < LIVE_STALE_MS;
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    el.liveGamesCount.textContent = String(filtered.length);

    if (!filtered.length) {
      el.liveMatchesList.innerHTML = `
        <li class="player-row empty-row">
          No live games right now. Start a new game to create a board!
        </li>`;
      return;
    }

    el.liveMatchesList.innerHTML = filtered.map((m) => {
      const isMine = Boolean(roleIn(m));
      const wName = m.white?.name || 'White';
      const bName = m.black?.name || 'Black';
      const moveNum = Math.floor((m.seq || 0) / 2) + 1;
      const tcLabel = formatTimeControlLabel(m.timeControlSec);
      const btnText = isMine ? '▶️ Resume' : '👀 Watch';
      const btnClass = isMine ? 'btn primary' : 'btn';
      const ariaLabel = isMine
        ? `Resume game: ${wName} versus ${bName}`
        : `Watch game: ${wName} versus ${bName}`;

      return `
        <li class="player-row${isMine ? ' me' : ''}">
          <div style="font-size: 0.86rem;">
            <div>
              <strong>⬜ ${esc(wName)}</strong> vs <strong>⬛ ${esc(bName)}</strong>
              <span class="game-badge">${esc(tcLabel)}</span>
            </div>
            <div style="font-size: 0.76rem; color: var(--text-muted);">
              Move ${moveNum} · ${m.turn === 'w' ? 'White' : 'Black'}'s turn · Room ${esc(m.id)}
            </div>
          </div>
          <button
            type="button"
            class="${btnClass}"
            data-open-match="${esc(m.id)}"
            aria-label="${esc(ariaLabel)}"
            style="min-height: 44px; padding: 0.35rem 0.75rem; font-size: 0.82rem;"
          >
            ${btnText}
          </button>
        </li>`;
    }).join('');

    el.liveMatchesList.querySelectorAll('[data-open-match]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mId = btn.getAttribute('data-open-match');
        const m = liveMatches.find((x) => x.id === mId);
        if (!m) return;
        const isParticipant = Boolean(roleIn(m));
        enterOnlineGame(mId, !isParticipant, isParticipant);
      });
    });
  }

  // ------------------------------------------------------------------
  // Lobby Forms, Name Validation, Create / Join / Cancel
  // ------------------------------------------------------------------
  function getSavedName() {
    return (store.get('player_name') || '').trim().replace(/\s+/g, ' ').slice(0, 16);
  }

  function getValidatedPlayerName() {
    const raw = (el.playerNameInput ? el.playerNameInput.value : '') || '';
    const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!cleaned) {
      flagInputError(el.playerNameInput, 'Enter your player name first.', true);
      return null;
    }
    clearInputError(el.playerNameInput);
    if (el.playerNameInput) el.playerNameInput.value = cleaned;
    store.set('player_name', cleaned);
    return cleaned;
  }

  function generateRoomCode() {
    let out = '';
    for (let i = 0; i < 5; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  el.playerNameInput.addEventListener('input', () => {
    if (el.playerNameInput.value.trim()) {
      clearInputError(el.playerNameInput);
      if (!el.lobbyMsg.classList.contains('info')) setLobbyMessage('');
    }
  });

  el.playerNameInput.addEventListener('blur', () => {
    const val = el.playerNameInput.value.trim().replace(/\s+/g, ' ').slice(0, 16);
    if (val) {
      el.playerNameInput.value = val;
      store.set('player_name', val);
      clearInputError(el.playerNameInput);
    }
  });

  el.joinCodeInput.addEventListener('input', () => {
    el.joinCodeInput.value = el.joinCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    clearInputError(el.joinCodeInput);
    if (!el.lobbyMsg.classList.contains('info')) setLobbyMessage('');
  });

  el.createGameForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await createGame();
  });

  el.joinCodeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await joinGame(el.joinCodeInput.value, el.btnJoinCode);
  });

  async function createGame() {
    const name = getValidatedPlayerName();
    if (!name) return;

    setLobbyMessage('');
    el.btnCreateGame.disabled = true;
    try {
      await ensureOnlineReady();
      const now = Date.now();
      const sec = Number(selectedOnlineSec);
      const initMs = sec > 0 ? sec * 1000 : 0;
      const payload = sanitize({
        status: 'waiting',
        host: { uid: myUid, name },
        guest: null,
        uids: [myUid],
        white: null,
        black: null,
        round: 1,
        turn: 'w',
        seq: 0,
        moves: [],
        timeControlSec: sec,
        timeLeftMs: { w: initMs, b: initMs },
        turnStartedAt: 0,
        createdAt: now,
        updatedAt: now,
        lastSeen: { host: now, guest: 0 },
        drawOfferBy: null,
        winner: null,
        outcome: null,
        reason: null,
        endedAt: null,
        leftBy: null
      });

      let code = '';
      for (let attempt = 0; attempt < 4; attempt++) {
        const candidate = generateRoomCode();
        const ref = gameRef(candidate);
        const existing = await ref.get();
        if (!existing.exists) {
          await ref.set(payload);
          code = candidate;
          break;
        }
      }
      if (!code) throw new Error('Could not allocate an open room code. Please try again.');

      enterOnlineGame(code, false, false);
    } catch (err) {
      console.warn('[Classroom Chess] Create game failed:', err);
      setLobbyMessage(err.message || 'Could not create a game. Please try again.');
    } finally {
      el.btnCreateGame.disabled = false;
    }
  }

  async function joinGame(rawCode, triggerBtn = el.btnJoinCode) {
    const name = getValidatedPlayerName();
    if (!name) return;

    const cleanCode = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length !== 5) {
      flagInputError(el.joinCodeInput, 'Enter the 5-letter room code.', true);
      return;
    }

    clearInputError(el.joinCodeInput);
    setLobbyMessage('');
    if (triggerBtn) triggerBtn.disabled = true;
    if (el.btnJoinCode && triggerBtn !== el.btnJoinCode) el.btnJoinCode.disabled = true;

    try {
      await ensureOnlineReady();
      const ref = gameRef(cleanCode);
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new Error('No open game found with that code.');
        const g = snap.data();
        if (g.host && g.host.uid === myUid) return;
        if (g.guest && g.guest.uid === myUid) return;
        if (g.status !== 'waiting' || g.guest) throw new Error('That game already has two players.');

        const guestPlayer = { uid: myUid, name };
        const hostIsWhite = Math.random() < 0.5;
        const now = Date.now();
        const sec = Number(g.timeControlSec || 0);
        const initMs = sec > 0 ? sec * 1000 : 0;

        tx.update(ref, sanitize({
          guest: guestPlayer,
          uids: [g.host.uid, myUid],
          white: hostIsWhite ? g.host : guestPlayer,
          black: hostIsWhite ? guestPlayer : g.host,
          status: 'live',
          turn: 'w',
          seq: 0,
          moves: [],
          round: 1,
          timeLeftMs: { w: initMs, b: initMs },
          turnStartedAt: now,
          updatedAt: now,
          'lastSeen.guest': now,
          drawOfferBy: null,
          winner: null,
          outcome: null,
          reason: null,
          endedAt: null,
          leftBy: null
        }));
      });

      el.joinCodeInput.value = '';
      enterOnlineGame(cleanCode, false, false);
    } catch (err) {
      console.warn('[Classroom Chess] Join game failed:', err);
      setLobbyMessage(err.message || 'Could not join that game.');
    } finally {
      if (triggerBtn) triggerBtn.disabled = false;
      if (el.btnJoinCode) el.btnJoinCode.disabled = false;
    }
  }

  el.btnCopyCode.addEventListener('click', async () => {
    const code = activeMatchId || el.waitCode.textContent;
    if (!code || code === '-----') return;
    try {
      await navigator.clipboard.writeText(code);
      showToast(`📋 Room code ${code} copied!`);
    } catch (e) {
      showToast(`Room code: ${code}`);
    }
  });

  el.btnCancelGame.addEventListener('click', async () => {
    const code = activeMatchId;
    cleanupActiveMatchListener();
    store.set('active_game', null);
    await openLobbyView();
    if (db && code) {
      gameRef(code).delete().catch(() => {});
    }
  });

  window.addEventListener('beforeunload', () => {
    if (db && activeMatchId && activeMatchDoc && activeMatchDoc.status === 'waiting' && activeRole === 'host') {
      gameRef(activeMatchId).delete().catch(() => {});
    }
  });

  // ------------------------------------------------------------------
  // Starting Local / Bot / Online Games
  // ------------------------------------------------------------------
  function startBotGame() {
    cleanupActiveMatchListener();
    gameMode = 'bot';
    chessState = ChessEngine.createGame();
    myColor = selectedBotSide === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : selectedBotSide;
    boardFlipped = myColor === 'b';
    selectedSq = null;
    legalTargets = [];
    hintMove = null;
    botThinking = false;
    gameEnded = false;
    gameEndBannerText = '';

    timeControlSec = 0; // Casual untimed vs Bot
    timeLeftMs = { w: 0, b: 0 };
    stopLocalClock();

    const diffNames = { easy: 'Rookie', medium: 'Club', hard: 'Tactician', master: 'Master' };
    const botLabel = `🤖 Chessbot (${diffNames[selectedBotDiff] || 'Club'})`;
    const humanLabel = getSavedName() || 'You';

    if (myColor === 'w') {
      bottomPlayerMeta = { name: humanLabel, color: 'w' };
      topPlayerMeta = { name: botLabel, color: 'b' };
    } else {
      bottomPlayerMeta = { name: humanLabel, color: 'b' };
      topPlayerMeta = { name: botLabel, color: 'w' };
    }

    el.navModeBadge.textContent = `vs. ${botLabel}`;
    el.btnOfferDraw.hidden = true;
    el.btnHint.hidden = false;
    el.btnResign.hidden = false;
    el.drawOfferBanner.hidden = true;
    el.postGameActions.hidden = true;
    el.btnRematch.hidden = false;

    showView('game');
    renderFullArena();
    ChessAudio.notify();

    if (chessState.turn !== myColor) {
      triggerBotTurn();
    }
  }

  function startLocalGame() {
    cleanupActiveMatchListener();
    gameMode = 'local';
    chessState = ChessEngine.createGame();
    myColor = 'w';
    boardFlipped = false;
    selectedSq = null;
    legalTargets = [];
    hintMove = null;
    botThinking = false;
    gameEnded = false;
    gameEndBannerText = '';

    timeControlSec = selectedLocalSec;
    const initMs = timeControlSec > 0 ? timeControlSec * 1000 : 0;
    timeLeftMs = { w: initMs, b: initMs };
    turnStartedAt = Date.now();

    bottomPlayerMeta = { name: 'White Player', color: 'w' };
    topPlayerMeta = { name: 'Black Player', color: 'b' };

    el.navModeBadge.textContent = '2-Player Pass & Play';
    el.btnOfferDraw.hidden = false;
    el.btnHint.hidden = false;
    el.btnResign.hidden = false;
    el.drawOfferBanner.hidden = true;
    el.postGameActions.hidden = true;
    el.btnRematch.hidden = false;

    showView('game');
    renderFullArena();
    startClockLoop();
    ChessAudio.notify();
  }

  function enterOnlineGame(code, spectateOnly = false, resuming = false) {
    cleanupActiveMatchListener();
    if (!spectateOnly) stopLobbyListeners();

    activeMatchId = code;
    activeMatchDoc = null;
    activeRole = null;
    activeRound = 0;
    lastAwayToastAt = 0;
    gameMode = spectateOnly ? 'spectate' : 'online';
    selectedSq = null;
    legalTargets = [];
    hintMove = null;
    gameEnded = false;
    gameEndBannerText = '';

    if (!spectateOnly) store.set('active_game', code);

    el.btnHint.hidden = true; // Fair play in online matches
    el.btnOfferDraw.hidden = spectateOnly;
    el.btnResign.hidden = spectateOnly;
    el.btnRematch.hidden = spectateOnly;
    el.postGameActions.hidden = true;
    el.drawOfferBanner.hidden = true;

    if (resuming) showToast('👋 Welcome back to your chess game!');

    if (!spectateOnly) {
      gameHeartbeatTimer = setInterval(() => {
        if (!db || !activeMatchId || !activeRole) return;
        gameRef(activeMatchId).update({ ['lastSeen.' + activeRole]: Date.now() }).catch(() => {});
        checkOpponentOnline();
      }, HEARTBEAT_MS);
    }

    unsubActiveMatch = gameRef(code).onSnapshot(
      (snap) => {
        if (!snap.exists) {
          const wasGuest = activeRole === 'guest';
          cleanupActiveMatchListener();
          store.set('active_game', null);
          openLobbyView(wasGuest ? 'The host closed that waiting room.' : 'That game is no longer active.', true);
          return;
        }

        const data = { id: snap.id, ...snap.data() };
        const firstSnap = activeMatchDoc === null;
        const prevSeq = activeMatchDoc ? Number(activeMatchDoc.seq || 0) : -1;
        const prevRound = activeRound;
        activeMatchDoc = data;
        activeRole = roleIn(data);

        if (!spectateOnly && !activeRole) {
          cleanupActiveMatchListener();
          store.set('active_game', null);
          openLobbyView('That game is full.');
          return;
        }

        if (firstSnap && resuming && !spectateOnly && activeRole) {
          gameRef(code).update({ ['lastSeen.' + activeRole]: Date.now() }).catch(() => {});
        }

        // State 1: Abandoned by one player
        if (data.status === 'abandoned') {
          const otherRole = activeRole === 'host' ? 'guest' : 'host';
          const oppName = (data[otherRole] && data[otherRole].name) || 'Your opponent';
          store.set('active_game', null);

          if (!spectateOnly && data.leftBy === activeRole) {
            cleanupActiveMatchListener();
            openLobbyView();
            return;
          }

          if (gameEnded && currentView === 'game') {
            // Keep post-game board & Move Score Record open, just stop heartbeat & disable rematch
            if (gameHeartbeatTimer) { clearInterval(gameHeartbeatTimer); gameHeartbeatTimer = null; }
            el.btnRematch.hidden = true;
            showToast(`${oppName} returned to the lobby.`, 4000);
            return;
          }

          cleanupActiveMatchListener();
          openLobbyView(`${oppName} left the game.`, true);
          return;
        }

        // State 2: Waiting for second player
        if (data.status === 'waiting') {
          showView('lounge');
          showLobbySubView('waiting');
          el.waitCode.textContent = code;
          el.waitMeta.textContent = `Time control: ${formatTimeControlLabel(data.timeControlSec)}`;
          stopLocalClock();
          return;
        }

        // State 3: Live or Done
        const round = Number(data.round || 1);
        const roundChanged = round !== prevRound;
        activeRound = round;

        if (!spectateOnly && data.black?.uid === myUid) {
          myColor = 'b';
        } else {
          myColor = 'w';
        }

        if (roundChanged) {
          boardFlipped = myColor === 'b';
          selectedSq = null;
          legalTargets = [];
          hintMove = null;
          gameEnded = false;
          gameEndBannerText = '';
          if (prevRound > 0) {
            showToast(`🔄 Round ${round} started — colors swapped!`);
          }
          ChessAudio.notify();
        }

        // Reconstruct ChessEngine state from flat algebraic moves list
        let st = ChessEngine.createGame();
        const movesArr = Array.isArray(data.moves) ? data.moves : [];
        for (const m of movesArr) {
          const fromRc = ChessEngine.parseSq(m.from);
          const toRc = ChessEngine.parseSq(m.to);
          if (fromRc && toRc) {
            const next = ChessEngine.makeMove(st, fromRc, toRc, m.promo || 'q');
            if (next) st = next;
          }
        }
        chessState = st;

        // Play move sound when sequence advances in the same round
        if (!roundChanged && prevSeq !== -1 && Number(data.seq || 0) > prevSeq && st.history.length > 0) {
          const last = st.history[st.history.length - 1];
          playSoundForMove(st, last);
        }

        timeControlSec = Number(data.timeControlSec || 0);
        timeLeftMs = data.timeLeftMs || { w: 0, b: 0 };
        turnStartedAt = Number(data.turnStartedAt || Date.now());

        const wName = data.white?.name || 'White';
        const bName = data.black?.name || 'Black';
        if (boardFlipped) {
          bottomPlayerMeta = { name: bName, color: 'b' };
          topPlayerMeta = { name: wName, color: 'w' };
        } else {
          bottomPlayerMeta = { name: wName, color: 'w' };
          topPlayerMeta = { name: bName, color: 'b' };
        }

        showView('game');
        el.navModeBadge.textContent = spectateOnly
          ? `👀 Spectating · ${code}`
          : `⚔️ Online Match · ${code}`;

        // Incoming draw offer banner
        if (!spectateOnly && data.status === 'live' && data.drawOfferBy && data.drawOfferBy !== myColor) {
          el.drawOfferBanner.hidden = false;
        } else {
          el.drawOfferBanner.hidden = true;
        }

        if (data.status === 'done') {
          gameEnded = true;
          gameEndBannerText = data.reason || 'Game Over.';
          el.postGameActions.hidden = false;
          el.btnRematch.hidden = spectateOnly;
          el.btnOfferDraw.hidden = true;
          el.btnResign.hidden = true;
          stopLocalClock();
        } else {
          gameEnded = false;
          el.postGameActions.hidden = true;
          el.btnOfferDraw.hidden = spectateOnly;
          el.btnResign.hidden = spectateOnly;
          startClockLoop();
        }

        // Only rebuild board DOM when round/seq/end-state changes so heartbeats & draw offers never interrupt clicks/drags
        const boardKey = `${round}:${Number(data.seq || 0)}:${data.status === 'done' ? 'done' : 'live'}`;
        if (boardKey !== renderedBoardKey) {
          renderedBoardKey = boardKey;
          renderFullArena();
        } else {
          renderPlayerBars();
          renderClocks();
        }
      },
      (err) => {
        console.warn('[Classroom Chess] Active game listener error:', err);
        showToast('Connection to game interrupted.');
      }
    );
  }

  function checkOpponentOnline() {
    const g = activeMatchDoc;
    if (!g || !activeRole || g.status !== 'live') return;
    const otherRole = activeRole === 'host' ? 'guest' : 'host';
    const seen = (g.lastSeen && g.lastSeen[otherRole]) || 0;
    const oppName = (g[otherRole] && g[otherRole].name) || 'Opponent';
    if (seen > 0 && Date.now() - seen > OPP_AWAY_MS && Date.now() - lastAwayToastAt > OPP_AWAY_MS) {
      lastAwayToastAt = Date.now();
      showToast(`${oppName} seems to be away. Their moves will appear when they return.`, 4000);
    }
  }

  function cleanupActiveMatchListener() {
    if (unsubActiveMatch) {
      unsubActiveMatch();
      unsubActiveMatch = null;
    }
    if (gameHeartbeatTimer) {
      clearInterval(gameHeartbeatTimer);
      gameHeartbeatTimer = null;
    }
    activeMatchId = null;
    activeMatchDoc = null;
    activeRole = null;
    activeRound = 0;
    renderedBoardKey = '';
    stopLocalClock();
  }

  // ------------------------------------------------------------------
  // Rendering the 8x8 Board, Player Bars, Clocks, and Move Log
  // ------------------------------------------------------------------
  function renderFullArena() {
    if (!chessState) return;
    renderPlayerBars();
    renderBoard();
    renderStatusAndMoveLog();
    renderClocks();
  }

  function renderPlayerBars() {
    const topColor = boardFlipped ? 'w' : 'b';
    const bottomColor = boardFlipped ? 'b' : 'w';

    const wName = (gameMode === 'online' || gameMode === 'spectate')
      ? (activeMatchDoc?.white?.name || 'White')
      : (myColor === 'w' ? bottomPlayerMeta.name : topPlayerMeta.name);
    const bName = (gameMode === 'online' || gameMode === 'spectate')
      ? (activeMatchDoc?.black?.name || 'Black')
      : (myColor === 'b' ? bottomPlayerMeta.name : topPlayerMeta.name);

    el.discTop.className = `color-disc ${topColor}`;
    el.discBottom.className = `color-disc ${bottomColor}`;
    el.nameTop.textContent = topColor === 'w' ? wName : bName;
    el.nameBottom.textContent = bottomColor === 'w' ? wName : bName;

    el.barTop.classList.toggle('active-turn', !gameEnded && chessState.turn === topColor);
    el.barBottom.classList.toggle('active-turn', !gameEnded && chessState.turn === bottomColor);

    const mat = ChessEngine.materialBalance(chessState.board);
    el.trayTop.innerHTML = formatCapturedTray(topColor, mat.diff);
    el.trayBottom.innerHTML = formatCapturedTray(bottomColor, mat.diff);
  }

  function formatCapturedTray(sideColor, diff) {
    const capturedList = (chessState.captured[sideColor] || []).slice().sort((a, b) => {
      return (ChessEngine.MATERIAL_PTS[b[1]] || 0) - (ChessEngine.MATERIAL_PTS[a[1]] || 0);
    });
    const glyphs = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };
    const icons = capturedList.map((code) => glyphs[code[1]] || '').join('');
    const adv = sideColor === 'w' ? diff : -diff;
    const advHtml = adv > 0 ? `<span class="mat-badge">+${adv}</span>` : '';
    return `<span>${icons}</span>${advHtml}`;
  }

  function renderBoard() {
    if (!chessState || !el.boardGrid) return;
    const lastMv = chessState.history.length ? chessState.history[chessState.history.length - 1] : null;
    const inChk = ChessEngine.inCheck(chessState.board, chessState.turn);

    let html = '';
    for (let vRow = 0; vRow < 8; vRow++) {
      for (let vCol = 0; vCol < 8; vCol++) {
        const r = boardFlipped ? 7 - vRow : vRow;
        const c = boardFlipped ? 7 - vCol : vCol;
        const isLight = (r + c) % 2 === 0;
        const piece = chessState.board[r][c];

        const classes = ['sq', isLight ? 'light' : 'dark'];
        if (selectedSq && selectedSq[0] === r && selectedSq[1] === c) classes.push('selected');
        if (lastMv && ((lastMv.from[0] === r && lastMv.from[1] === c) || (lastMv.to[0] === r && lastMv.to[1] === c))) {
          classes.push('last-move');
        }
        if (hintMove && ((hintMove.from[0] === r && hintMove.from[1] === c) || (hintMove.to[0] === r && hintMove.to[1] === c))) {
          classes.push('hint-sq');
        }
        if (inChk && piece === chessState.turn + 'k') {
          classes.push('in-check');
        }

        const isTarget = legalTargets.some((m) => m.to[0] === r && m.to[1] === c);
        if (isTarget) {
          classes.push(piece ? 'legal-capture' : 'legal-move');
        }

        const rankCoord = vCol === 0 ? `<span class="coord rank">${8 - r}</span>` : '';
        const fileCoord = vRow === 7 ? `<span class="coord file">${ChessEngine.FILES[c]}</span>` : '';
        const svg = piece ? ChessEngine.pieceSVG(piece) : '';

        html += `<div class="${classes.join(' ')}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${ChessEngine.sqName(r, c)}">${rankCoord}${fileCoord}${svg}</div>`;
      }
    }

    el.boardGrid.innerHTML = html;

    el.boardGrid.querySelectorAll('.sq').forEach((sqEl) => {
      const r = Number(sqEl.getAttribute('data-r'));
      const c = Number(sqEl.getAttribute('data-c'));

      sqEl.addEventListener('click', () => handleSquareClick(r, c));

      const piece = chessState.board[r][c];
      if (piece && canControlTurn(piece[0])) {
        sqEl.setAttribute('draggable', 'true');
        sqEl.addEventListener('dragstart', () => {
          selectSquare(r, c);
        });
      }
      sqEl.addEventListener('dragover', (e) => e.preventDefault());
      sqEl.addEventListener('drop', (e) => {
        e.preventDefault();
        if (selectedSq && (selectedSq[0] !== r || selectedSq[1] !== c)) {
          handleSquareClick(r, c);
        }
      });
    });
  }

  function renderStatusAndMoveLog() {
    if (!chessState) return;

    const status = ChessEngine.evaluateStatus(chessState);
    el.gameStatusBanner.className = 'status-banner';

    if (gameEnded) {
      el.gameStatusBanner.classList.add('over');
      el.gameStatusBanner.textContent = gameEndBannerText || status.reason || 'Game Over';
    } else if (status.over) {
      gameEnded = true;
      gameEndBannerText = status.reason;
      el.gameStatusBanner.classList.add('over');
      el.gameStatusBanner.textContent = status.reason;
      el.postGameActions.hidden = false;
      stopLocalClock();
    } else {
      const sideLabel = chessState.turn === 'w' ? 'White' : 'Black';
      if (status.inCheck) {
        el.gameStatusBanner.classList.add('check');
        el.gameStatusBanner.textContent = `⚠️ ${sideLabel} is in Check! (${sideLabel} to move)`;
      } else if (botThinking) {
        el.gameStatusBanner.textContent = '🤖 Chessbot is thinking…';
      } else {
        el.gameStatusBanner.textContent = `${sideLabel} to move`;
      }
    }

    const summary = ChessEngine.summarizeMoveScores(chessState);
    if (el.evalBarWhite) el.evalBarWhite.style.width = `${summary.whiteBarPct}%`;
    if (el.evalScorePill) el.evalScorePill.textContent = summary.evalText;
    if (el.accWhite) el.accWhite.textContent = summary.w.accuracy !== null ? `${summary.w.accuracy}%` : '—%';
    if (el.accBlack) el.accBlack.textContent = summary.b.accuracy !== null ? `${summary.b.accuracy}%` : '—%';
    if (el.chipsWhite) el.chipsWhite.innerHTML = formatScoreChips(summary.w);
    if (el.chipsBlack) el.chipsBlack.innerHTML = formatScoreChips(summary.b);

    const hist = chessState.history;
    el.moveCounter.textContent = `Move ${chessState.fullMove}`;
    let rowsHtml = '';
    for (let i = 0; i < hist.length; i += 2) {
      const num = Math.floor(i / 2) + 1;
      rowsHtml += `<tr><td class="num">${num}.</td><td>${formatMoveScoreCell(hist[i])}</td><td>${formatMoveScoreCell(hist[i + 1])}</td></tr>`;
    }
    el.moveTableBody.innerHTML = rowsHtml;
    el.moveLogWrap.scrollTop = el.moveLogWrap.scrollHeight;
  }

  function formatScoreChips(s) {
    if (!s || !s.moves) return '<span>0 moves</span>';
    const parts = [];
    const starCount = (s.great || 0) + (s.best || 0);
    if (starCount > 0) parts.push(`<span class="grade-badge grade-best" title="Great / Best moves">★${starCount}</span>`);
    if (s.good > 0) parts.push(`<span class="grade-badge grade-good" title="Good moves">✓${s.good}</span>`);
    if (s.inaccuracy > 0) parts.push(`<span class="grade-badge grade-inaccuracy" title="Inaccuracies">?!${s.inaccuracy}</span>`);
    if (s.mistake > 0) parts.push(`<span class="grade-badge grade-mistake" title="Mistakes">?${s.mistake}</span>`);
    if (s.blunder > 0) parts.push(`<span class="grade-badge grade-blunder" title="Blunders">??${s.blunder}</span>`);
    return parts.join('') || `<span>${s.moves}m</span>`;
  }

  function formatMoveScoreCell(mv) {
    if (!mv || !mv.san) return '';
    const grade = mv.grade || 'best';
    const sym = mv.symbol || '★';
    const label = mv.gradeLabel || 'Best';
    const evalTxt = mv.evalText || '0.0';
    const tip = `${label} (${mv.moveScore ?? 100} pts · Eval ${evalTxt})`;
    return `
      <div class="move-cell-inner" title="${esc(tip)}">
        <span class="move-san">${esc(mv.san)}</span>
        <span class="move-meta">
          <span class="grade-badge grade-${esc(grade)}">${esc(sym)}</span>
          <span class="eval-num">${esc(evalTxt)}</span>
        </span>
      </div>`;
  }

  // ------------------------------------------------------------------
  // Digital Chess Clocks
  // ------------------------------------------------------------------
  function startClockLoop() {
    stopLocalClock();
    renderClocks();
    if (timeControlSec <= 0) return;
    clockInterval = setInterval(() => {
      renderClocks();
    }, 250);
  }

  function stopLocalClock() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  }

  function getLiveRemainingMs() {
    if (timeControlSec <= 0) return { w: 0, b: 0 };
    const elapsed = gameEnded ? 0 : Math.max(0, Date.now() - turnStartedAt);
    return {
      w: chessState.turn === 'w' ? Math.max(0, (timeLeftMs.w || 0) - elapsed) : Math.max(0, timeLeftMs.w || 0),
      b: chessState.turn === 'b' ? Math.max(0, (timeLeftMs.b || 0) - elapsed) : Math.max(0, timeLeftMs.b || 0)
    };
  }

  function formatClockMs(ms) {
    if (timeControlSec <= 0) return '∞';
    const totalSec = Math.ceil(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderClocks() {
    if (!chessState) return;
    const topColor = boardFlipped ? 'w' : 'b';
    const bottomColor = boardFlipped ? 'b' : 'w';
    const rem = getLiveRemainingMs();

    el.clockTop.textContent = formatClockMs(rem[topColor]);
    el.clockBottom.textContent = formatClockMs(rem[bottomColor]);

    el.clockTop.classList.toggle('low-time', timeControlSec > 0 && rem[topColor] > 0 && rem[topColor] < 30000);
    el.clockBottom.classList.toggle('low-time', timeControlSec > 0 && rem[bottomColor] > 0 && rem[bottomColor] < 30000);

    if (!gameEnded && timeControlSec > 0) {
      if (rem.w <= 0) handleFlagTimeout('w');
      else if (rem.b <= 0) handleFlagTimeout('b');
    }
  }

  function handleFlagTimeout(flaggedSide) {
    if (gameEnded) return;
    const winner = flaggedSide === 'w' ? 'b' : 'w';
    const reason = `⏰ Time out! ${winner === 'w' ? 'White' : 'Black'} wins on time.`;
    if (gameMode === 'online') {
      finishOnlineMatch(winner, 'timeout', reason);
    } else if (gameMode === 'local') {
      gameEnded = true;
      gameEndBannerText = reason;
      el.postGameActions.hidden = false;
      stopLocalClock();
      ChessAudio.gameOver(true);
      renderFullArena();
    }
  }

  // ------------------------------------------------------------------
  // Board Interaction & Move Execution
  // ------------------------------------------------------------------
  function canControlTurn(pieceColor) {
    if (gameEnded || !chessState) return false;
    if (pieceColor !== chessState.turn) return false;
    if (gameMode === 'spectate') return false;
    if (gameMode === 'bot') return chessState.turn === myColor && !botThinking;
    if (gameMode === 'online') return chessState.turn === myColor;
    return true; // 'local'
  }

  function updateBoardSelectionClasses() {
    if (!chessState || !el.boardGrid) return;
    el.boardGrid.querySelectorAll('.sq').forEach((sqEl) => {
      const r = Number(sqEl.getAttribute('data-r'));
      const c = Number(sqEl.getAttribute('data-c'));
      const piece = chessState.board[r][c];
      const isSelected = Boolean(selectedSq && selectedSq[0] === r && selectedSq[1] === c);
      const isTarget = legalTargets.some((m) => m.to[0] === r && m.to[1] === c);
      const isHint = Boolean(hintMove && ((hintMove.from[0] === r && hintMove.from[1] === c) || (hintMove.to[0] === r && hintMove.to[1] === c)));
      sqEl.classList.toggle('selected', isSelected);
      sqEl.classList.toggle('legal-move', isTarget && !piece);
      sqEl.classList.toggle('legal-capture', isTarget && Boolean(piece));
      sqEl.classList.toggle('hint-sq', isHint);
    });
  }

  function selectSquare(r, c) {
    const piece = chessState.board[r][c];
    if (!piece || !canControlTurn(piece[0])) return;
    selectedSq = [r, c];
    legalTargets = ChessEngine.legalMovesFrom(chessState, r, c);
    updateBoardSelectionClasses();
  }

  function handleSquareClick(r, c) {
    if (!chessState || gameEnded) return;

    if (selectedSq) {
      const matching = legalTargets.filter((m) => m.to[0] === r && m.to[1] === c);
      if (matching.length > 0) {
        if (matching.some((m) => m.promo)) {
          openPromotionModal(selectedSq, [r, c], chessState.turn);
          return;
        }
        executePlayerMove(selectedSq, [r, c], 'q');
        return;
      }
    }

    const clickedPiece = chessState.board[r][c];
    if (clickedPiece && canControlTurn(clickedPiece[0])) {
      selectSquare(r, c);
    } else {
      selectedSq = null;
      legalTargets = [];
      updateBoardSelectionClasses();
    }
  }

  function openPromotionModal(from, to, color) {
    pendingPromoMove = { from, to };
    const choices = [
      { code: 'q', name: 'Queen' },
      { code: 'r', name: 'Rook' },
      { code: 'b', name: 'Bishop' },
      { code: 'n', name: 'Knight' }
    ];
    el.promoChoices.innerHTML = choices.map((ch) => `
      <button type="button" class="promo-btn" data-promo="${ch.code}">
        ${ChessEngine.pieceSVG(color + ch.code)}
        <span>${ch.name}</span>
      </button>
    `).join('');

    el.promoModal.hidden = false;
    const firstBtn = el.promoChoices.querySelector('.promo-btn');
    if (firstBtn) firstBtn.focus();

    el.promoChoices.querySelectorAll('.promo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const promo = btn.getAttribute('data-promo') || 'q';
        el.promoModal.hidden = true;
        if (pendingPromoMove) {
          const { from: f, to: t } = pendingPromoMove;
          pendingPromoMove = null;
          executePlayerMove(f, t, promo);
        }
      });
    });
  }

  function playSoundForMove(stateAfter, lastMove) {
    const status = ChessEngine.evaluateStatus(stateAfter);
    if (status.over) {
      const won = status.winner === myColor || gameMode === 'local';
      ChessAudio.gameOver(won);
    } else if (status.inCheck) {
      ChessAudio.check();
    } else if (lastMove.castle) {
      ChessAudio.castle();
    } else if (lastMove.captured) {
      ChessAudio.capture();
    } else {
      ChessAudio.move();
    }
  }

  function executePlayerMove(from, to, promoChoice = 'q') {
    hintMove = null;
    selectedSq = null;
    legalTargets = [];

    if (gameMode === 'online') {
      commitOnlineMove(from, to, promoChoice);
      return;
    }

    if (gameMode === 'local' && timeControlSec > 0) {
      const now = Date.now();
      const side = chessState.turn;
      timeLeftMs[side] = Math.max(0, (timeLeftMs[side] || 0) - (now - turnStartedAt));
      turnStartedAt = now;
    }

    const next = ChessEngine.makeMove(chessState, from, to, promoChoice);
    if (!next) return;
    chessState = next;
    const last = chessState.history[chessState.history.length - 1];
    playSoundForMove(chessState, last);
    renderFullArena();

    const status = ChessEngine.evaluateStatus(chessState);
    if (status.over) {
      gameEnded = true;
      gameEndBannerText = status.reason;
      el.postGameActions.hidden = false;
      stopLocalClock();
      renderFullArena();
      return;
    }

    if (gameMode === 'bot' && chessState.turn !== myColor) {
      triggerBotTurn();
    }
  }

  function triggerBotTurn() {
    botThinking = true;
    renderStatusAndMoveLog();
    setTimeout(() => {
      if (gameEnded || gameMode !== 'bot') return;
      const mv = ChessEngine.chooseBotMove(chessState, selectedBotDiff);
      botThinking = false;
      if (!mv) return;
      const next = ChessEngine.makeMove(chessState, mv.from, mv.to, mv.promo || 'q');
      if (!next) return;
      chessState = next;
      const last = chessState.history[chessState.history.length - 1];
      playSoundForMove(chessState, last);
      renderFullArena();
    }, 320);
  }

  // ------------------------------------------------------------------
  // Online Move & Match Resolution Transactions (chess_games/{code})
  // ------------------------------------------------------------------
  async function commitOnlineMove(from, to, promoChoice = 'q') {
    if (!db || !activeMatchId || !activeMatchDoc) return;
    const ref = gameRef(activeMatchId);
    const roleSnapshot = activeRole;

    try {
      await db.runTransaction(async (tx) => {
        const mSnap = await tx.get(ref);
        if (!mSnap.exists) return;
        const mData = mSnap.data();
        if (mData.status !== 'live' || mData.turn !== myColor) return;

        // Replay existing flat moves to verify legality & compute next state
        let st = ChessEngine.createGame();
        const prevMoves = Array.isArray(mData.moves) ? mData.moves : [];
        for (const pm of prevMoves) {
          const f = ChessEngine.parseSq(pm.from);
          const t = ChessEngine.parseSq(pm.to);
          if (f && t) {
            const nxt = ChessEngine.makeMove(st, f, t, pm.promo || 'q');
            if (nxt) st = nxt;
          }
        }

        const nextSt = ChessEngine.makeMove(st, from, to, promoChoice);
        if (!nextSt) return;

        const lastHist = nextSt.history[nextSt.history.length - 1];
        const now = Date.now();
        const updatedTimeLeft = { ...(mData.timeLeftMs || { w: 0, b: 0 }) };
        if (Number(mData.timeControlSec || 0) > 0) {
          const elapsed = Math.max(0, now - Number(mData.turnStartedAt || now));
          updatedTimeLeft[myColor] = Math.max(0, (updatedTimeLeft[myColor] || 0) - elapsed);
        }

        const newMoves = prevMoves.concat([
          sanitize({
            from: ChessEngine.sqName(from[0], from[1]),
            to: ChessEngine.sqName(to[0], to[1]),
            promo: promoChoice && lastHist.promo ? promoChoice : null,
            san: lastHist.san,
            by: myColor,
            at: now
          })
        ]);

        const stInfo = ChessEngine.evaluateStatus(nextSt);
        const patch = {
          moves: newMoves,
          seq: newMoves.length,
          turn: nextSt.turn,
          timeLeftMs: updatedTimeLeft,
          turnStartedAt: now,
          updatedAt: now,
          drawOfferBy: null
        };
        if (roleSnapshot) patch['lastSeen.' + roleSnapshot] = now;

        if (stInfo.over) {
          patch.status = 'done';
          patch.winner = stInfo.winner;
          patch.outcome = stInfo.outcome;
          patch.reason = stInfo.reason;
          patch.endedAt = now;
        }

        tx.update(ref, sanitize(patch));
      });
    } catch (e) {
      console.warn('[Classroom Chess] Move transaction error:', e);
      showToast('Move sync interrupted — retrying.');
    }
  }

  async function finishOnlineMatch(winner, outcome, reason) {
    if (!db || !activeMatchId || !activeMatchDoc) return;
    const ref = gameRef(activeMatchId);

    try {
      await db.runTransaction(async (tx) => {
        const mSnap = await tx.get(ref);
        if (!mSnap.exists) return;
        const mData = mSnap.data();
        if (mData.status !== 'live') return;

        const now = Date.now();
        tx.update(ref, sanitize({
          status: 'done',
          winner,
          outcome,
          reason,
          drawOfferBy: null,
          endedAt: now,
          updatedAt: now
        }));
      });
    } catch (e) {
      console.warn('[Classroom Chess] Finish match error:', e);
    }
  }

  // ------------------------------------------------------------------
  // Action Bar Buttons: Flip, Hint, Offer Draw, Resign, Rematch
  // ------------------------------------------------------------------
  el.btnFlipBoard.addEventListener('click', () => {
    boardFlipped = !boardFlipped;
    renderFullArena();
  });

  if (el.btnCopyScoreSheet) {
    el.btnCopyScoreSheet.addEventListener('click', async () => {
      if (!chessState) return;
      const summary = ChessEngine.summarizeMoveScores(chessState);
      const wName = (gameMode === 'online' || gameMode === 'spectate')
        ? (activeMatchDoc?.white?.name || 'White')
        : (myColor === 'w' ? bottomPlayerMeta.name : topPlayerMeta.name);
      const bName = (gameMode === 'online' || gameMode === 'spectate')
        ? (activeMatchDoc?.black?.name || 'Black')
        : (myColor === 'b' ? bottomPlayerMeta.name : topPlayerMeta.name);
      const wAcc = summary.w.accuracy !== null ? `${summary.w.accuracy}%` : '—';
      const bAcc = summary.b.accuracy !== null ? `${summary.b.accuracy}%` : '—';

      const lines = [
        '♟️ Classroom Chess — Move Score Record',
        `White: ${wName} (Accuracy: ${wAcc})`,
        `Black: ${bName} (Accuracy: ${bAcc})`,
        `Status: ${el.gameStatusBanner.textContent}`,
        '----------------------------------------'
      ];

      const hist = chessState.history;
      for (let i = 0; i < hist.length; i += 2) {
        const num = Math.floor(i / 2) + 1;
        const w = hist[i];
        const b = hist[i + 1];
        const wStr = w ? `${w.san}${w.symbol || ''} (${w.evalText || '0.0'})` : '';
        const bStr = b ? `${b.san}${b.symbol || ''} (${b.evalText || '0.0'})` : '';
        lines.push(`${String(num).padStart(2, ' ')}. ${wStr.padEnd(16, ' ')} ${bStr}`);
      }

      const text = lines.join('\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('📋 Move Score Record copied to clipboard!');
      } catch (e) {
        showToast('📋 Score record ready.');
      }
    });
  }

  el.btnHint.addEventListener('click', () => {
    if (!chessState || gameEnded || gameMode === 'online' || gameMode === 'spectate') return;
    const best = ChessEngine.chooseBotMove(chessState, 'hard');
    if (best) {
      hintMove = { from: best.from, to: best.to };
      renderBoard();
      showToast(`💡 Suggested move: ${ChessEngine.sqName(best.from[0], best.from[1])} → ${ChessEngine.sqName(best.to[0], best.to[1])}`);
    }
  });

  el.btnOfferDraw.addEventListener('click', async () => {
    if (gameEnded) return;
    if (gameMode === 'local') {
      gameEnded = true;
      gameEndBannerText = '🤝 Draw agreed by both players.';
      el.postGameActions.hidden = false;
      stopLocalClock();
      ChessAudio.gameOver(false);
      renderFullArena();
      return;
    }
    if (gameMode === 'online' && db && activeMatchId) {
      await gameRef(activeMatchId).update({
        drawOfferBy: myColor,
        updatedAt: Date.now()
      }).catch(() => {});
      showToast('🤝 Draw offer sent to your opponent.');
    }
  });

  el.btnAcceptDraw.addEventListener('click', () => {
    if (gameMode === 'online') {
      finishOnlineMatch('draw', 'draw-agreed', '🤝 Draw by mutual agreement.');
    }
  });

  el.btnDeclineDraw.addEventListener('click', async () => {
    if (gameMode === 'online' && db && activeMatchId) {
      await gameRef(activeMatchId).update({
        drawOfferBy: null,
        updatedAt: Date.now()
      }).catch(() => {});
    }
  });

  el.btnResign.addEventListener('click', () => {
    if (gameEnded || !chessState) return;
    if (gameMode === 'online') {
      const winner = myColor === 'w' ? 'b' : 'w';
      const mySideName = myColor === 'w' ? 'White' : 'Black';
      const winSideName = winner === 'w' ? 'White' : 'Black';
      finishOnlineMatch(winner, 'resign', `🏳️ ${mySideName} resigned. ${winSideName} wins!`);
    } else if (gameMode === 'bot') {
      gameEnded = true;
      gameEndBannerText = '🏳️ You resigned. Chessbot wins.';
      el.postGameActions.hidden = false;
      ChessAudio.gameOver(false);
      renderFullArena();
    } else if (gameMode === 'local') {
      const loser = chessState.turn === 'w' ? 'White' : 'Black';
      const winner = chessState.turn === 'w' ? 'Black' : 'White';
      gameEnded = true;
      gameEndBannerText = `🏳️ ${loser} resigned. ${winner} wins!`;
      el.postGameActions.hidden = false;
      stopLocalClock();
      ChessAudio.gameOver(true);
      renderFullArena();
    }
  });

  el.btnRematch.addEventListener('click', async () => {
    if (gameMode === 'bot') {
      startBotGame();
      return;
    }
    if (gameMode === 'local') {
      startLocalGame();
      return;
    }
    if (gameMode === 'online' && db && activeMatchId && activeMatchDoc) {
      const ref = gameRef(activeMatchId);
      const roleSnapshot = activeRole;
      el.btnRematch.disabled = true;
      try {
        await db.runTransaction(async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists) return;
          const g = snap.data();
          if (g.status !== 'done' || !g.host || !g.guest) return;

          const now = Date.now();
          const sec = Number(g.timeControlSec || 0);
          const initMs = sec > 0 ? sec * 1000 : 0;
          const patch = {
            status: 'live',
            round: (g.round || 1) + 1,
            white: g.black,
            black: g.white,
            turn: 'w',
            seq: 0,
            moves: [],
            timeLeftMs: { w: initMs, b: initMs },
            turnStartedAt: now,
            updatedAt: now,
            drawOfferBy: null,
            winner: null,
            outcome: null,
            reason: null,
            endedAt: null,
            leftBy: null
          };
          if (roleSnapshot) patch['lastSeen.' + roleSnapshot] = now;
          tx.update(ref, sanitize(patch));
        });
      } catch (e) {
        console.warn('[Classroom Chess] Rematch error:', e);
        showToast('Could not start rematch.');
      } finally {
        el.btnRematch.disabled = false;
      }
    }
  });

  el.btnBackToLounge.addEventListener('click', async () => {
    if (gameMode === 'online') {
      const code = activeMatchId;
      const role = activeRole;
      cleanupActiveMatchListener();
      store.set('active_game', null);
      if (db && code) {
        gameRef(code).update({
          status: 'abandoned',
          leftBy: role || 'player',
          updatedAt: Date.now()
        }).catch(() => {});
      }
      await openLobbyView();
    } else if (gameMode === 'spectate') {
      cleanupActiveMatchListener();
      await openLobbyView();
    } else {
      stopLocalClock();
      showView('menu');
    }
  });

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  async function boot() {
    initThemeAndScale();

    const savedName = getSavedName();
    if (savedName && el.playerNameInput) {
      el.playerNameInput.value = savedName;
    }

    const savedGame = store.get('active_game');
    const isMock = new URLSearchParams(location.search).has('mock');

    try {
      await ensureOnlineReady();
      if (el.menuAuthStatus) {
        el.menuAuthStatus.textContent = 'Connected — pick a name & play with a room code (no login required).';
      }

      if (savedGame) {
        const snap = await gameRef(savedGame).get().catch(() => null);
        if (snap && snap.exists) {
          const g = { id: snap.id, ...snap.data() };
          if (roleIn(g) && g.status !== 'abandoned') {
            enterOnlineGame(savedGame, false, true);
            return;
          }
        }
        store.set('active_game', null);
      }

      if (isMock && currentView === 'menu') {
        await openLobbyView();
      }
    } catch (err) {
      console.warn('[Classroom Chess] Background online connect failed:', err);
      if (el.menuAuthStatus) {
        el.menuAuthStatus.textContent = 'Online lobby offline right now — Chessbot & 2-Player Local are ready!';
      }
      if (currentView === 'lounge') {
        el.loungeBootSpinner.hidden = true;
        el.loungeBootMsg.textContent = getFriendlyAuthError(err);
        el.btnRetryConnect.hidden = false;
      }
    }
  }

  boot();
})();
