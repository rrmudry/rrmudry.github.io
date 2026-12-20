(() => {
  'use strict';

  /* ========================================================================
     Marine Creatures Roster & Custom Inline SVGs
     ======================================================================== */
  const CREATURES = {
    octopus: {
      id: 'octopus',
      name: 'Octopus',
      title: 'Inkblot Tactician',
      cssVar: '--coral',
      glowVar: '--coral-glow',
      hexDark: '#fb7185',
      hexLight: '#be123c',
      particles: ['🐙', '🫧', '🐚'],
      svg: `
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <radialGradient id="octoGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#fda4af"/>
              <stop offset="100%" stop-color="#e11d48"/>
            </radialGradient>
          </defs>
          <path d="M22 62 C10 68, 12 84, 24 82 C30 80, 28 70, 34 68
                   C32 78, 34 90, 44 88 C48 87, 46 74, 50 70
                   C54 74, 52 87, 56 88 C66 90, 68 78, 66 68
                   C72 70, 70 80, 76 82 C88 84, 90 68, 78 62 Z"
                fill="url(#octoGrad)" stroke="#9f1239" stroke-width="2.5" stroke-linejoin="round"/>
          <ellipse cx="50" cy="43" rx="28" ry="26" fill="url(#octoGrad)" stroke="#9f1239" stroke-width="2.5"/>
          <circle cx="39" cy="43" r="6" fill="#ffffff"/>
          <circle cx="61" cy="43" r="6" fill="#ffffff"/>
          <circle cx="40" cy="43" r="3.2" fill="#0f172a"/>
          <circle cx="62" cy="43" r="3.2" fill="#0f172a"/>
          <path d="M43 54 Q50 59 57 54" fill="none" stroke="#881337" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="28" cy="34" r="3" fill="#fecdd3" opacity="0.7"/>
        </svg>`
    },
    shark: {
      id: 'shark',
      name: 'Shark',
      title: 'Apex Fin',
      cssVar: '--cyan',
      glowVar: '--cyan-glow',
      hexDark: '#38bdf8',
      hexLight: '#0369a1',
      particles: ['🦈', '🌊', '🐟'],
      svg: `
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="sharkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <path d="M50 10 C58 22, 62 32, 60 40 L40 40 C40 28, 44 18, 50 10 Z"
                fill="#0369a1" stroke="#0c4a6e" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M16 58 C18 38, 36 30, 52 30 C70 30, 86 42, 86 58 C86 72, 70 80, 50 80 C30 80, 14 72, 16 58 Z"
                fill="url(#sharkGrad)" stroke="#0c4a6e" stroke-width="2.5"/>
          <path d="M24 62 C32 74, 68 74, 78 62 C70 76, 30 76, 24 62 Z" fill="#e0f2fe"/>
          <path d="M32 60 Q50 70 68 60" fill="#0f172a" stroke="#0c4a6e" stroke-width="2"/>
          <path d="M37 61 L40 66 L43 62 L46 66 L50 62 L54 66 L57 62 L60 66 L63 61"
                fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="35" cy="48" r="4.5" fill="#0f172a"/>
          <circle cx="36.5" cy="46.5" r="1.5" fill="#ffffff"/>
          <circle cx="65" cy="48" r="4.5" fill="#0f172a"/>
          <circle cx="66.5" cy="46.5" r="1.5" fill="#ffffff"/>
        </svg>`
    },
    turtle: {
      id: 'turtle',
      name: 'Sea Turtle',
      title: 'Current Rider',
      cssVar: '--kelp',
      glowVar: '--kelp-glow',
      hexDark: '#34d399',
      hexLight: '#047857',
      particles: ['🐢', '🌿', '🫧'],
      svg: `
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <ellipse cx="22" cy="36" rx="11" ry="6" transform="rotate(-30 22 36)" fill="#34d399" stroke="#065f46" stroke-width="2.2"/>
          <ellipse cx="78" cy="36" rx="11" ry="6" transform="rotate(30 78 36)" fill="#34d399" stroke="#065f46" stroke-width="2.2"/>
          <ellipse cx="26" cy="76" rx="9" ry="5" transform="rotate(35 26 76)" fill="#34d399" stroke="#065f46" stroke-width="2.2"/>
          <ellipse cx="74" cy="76" rx="9" ry="5" transform="rotate(-35 74 76)" fill="#34d399" stroke="#065f46" stroke-width="2.2"/>
          <circle cx="50" cy="22" r="12" fill="#6ee7b7" stroke="#065f46" stroke-width="2.2"/>
          <circle cx="45" cy="19" r="2.3" fill="#0f172a"/>
          <circle cx="55" cy="19" r="2.3" fill="#0f172a"/>
          <ellipse cx="50" cy="56" rx="25" ry="28" fill="#10b981" stroke="#065f46" stroke-width="2.8"/>
          <polygon points="50,38 61,47 57,62 43,62 39,47" fill="#059669" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="50" y1="28" x2="50" y2="38" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="39" y1="47" x2="26" y2="52" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="61" y1="47" x2="74" y2="52" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="43" y1="62" x2="34" y2="76" stroke="#a7f3d0" stroke-width="2"/>
          <line x1="57" y1="62" x2="66" y2="76" stroke="#a7f3d0" stroke-width="2"/>
        </svg>`
    },
    jellyfish: {
      id: 'jellyfish',
      name: 'Jellyfish',
      title: 'Abyssal Glow',
      cssVar: '--violet',
      glowVar: '--violet-glow',
      hexDark: '#c084fc',
      hexLight: '#7e22ce',
      particles: ['🪼', '✨', '🫧'],
      svg: `
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="jellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#e9d5ff"/>
              <stop offset="100%" stop-color="#9333ea"/>
            </linearGradient>
          </defs>
          <path d="M32 54 Q26 70 32 86" fill="none" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M44 56 Q48 72 42 88" fill="none" stroke="#e879f9" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M56 56 Q52 72 58 88" fill="none" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M68 54 Q74 70 68 86" fill="none" stroke="#e879f9" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M22 50 C22 24, 78 24, 78 50 C78 56, 70 56, 64 53 C58 50, 54 56, 50 56 C46 56, 42 50, 36 53 C30 56, 22 56, 22 50 Z"
                fill="url(#jellyGrad)" stroke="#6b21a8" stroke-width="2.5"/>
          <circle cx="41" cy="39" r="3.2" fill="#0f172a"/>
          <circle cx="59" cy="39" r="3.2" fill="#0f172a"/>
          <path d="M45 45 Q50 49 55 45" fill="none" stroke="#3b0764" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="34" cy="29" r="3.5" fill="#ffffff" opacity="0.65"/>
        </svg>`
    }
  };

  const CREATURE_ORDER = ['octopus', 'shark', 'turtle', 'jellyfish'];

  /* ========================================================================
     Web Audio Synthesizer (Zero External Assets)
     ======================================================================== */
  class OceanAudio {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem('marine_ttt_muted') === 'true';
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playCreatureSound(creatureId) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (creatureId === 'octopus') {
        // Bubbly double bloop
        [340, 520].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + i * 0.08 + 0.09);
          gain.gain.setValueAtTime(0.16, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.11);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.12);
        });
      } else if (creatureId === 'shark') {
        // Deep sub-bass jaw pulse + sonar ping
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, now);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (creatureId === 'turtle') {
        // Warm aquatic marimba chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } else {
        // Bioluminescent jellyfish harmonic bell
        [660, 990].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(i === 0 ? 0.14 : 0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.29);
        });
      }
    }

    playWinFanfare() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.16, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.26);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.28);
      });
    }

    playDrawSound() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [330, 262].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.14, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.2);
      });
    }
  }

  /* ========================================================================
     Particle Celebration Engine
     ======================================================================== */
  class ParticleEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rafId = null;
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    burst(emojis, accentColor) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const count = 65;
      for (let i = 0; i < count; i++) {
        const useEmoji = i % 2 === 0;
        this.particles.push({
          x: this.canvas.width * (0.2 + Math.random() * 0.6),
          y: this.canvas.height * 0.45,
          vx: (Math.random() - 0.5) * 11,
          vy: -Math.random() * 12 - 3,
          gravity: 0.26,
          size: useEmoji ? 20 + Math.random() * 14 : 6 + Math.random() * 6,
          emoji: emojis[i % emojis.length],
          color: accentColor,
          useEmoji,
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.15
        });
      }
      if (!this.rafId) this.loop();
    }

    loop() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles = this.particles.filter((p) => p.alpha > 0.02 && p.y < this.canvas.height + 60);
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rot += p.vRot;
        p.alpha *= 0.985;

        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        if (p.useEmoji) {
          this.ctx.font = `${p.size}px system-ui, sans-serif`;
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';
          this.ctx.fillText(p.emoji, 0, 0);
        } else {
          this.ctx.fillStyle = p.color;
          this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
        this.ctx.restore();
      }
      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(() => this.loop());
      } else {
        this.rafId = null;
      }
    }
  }

  /* ========================================================================
     Game State & DOM References
     ======================================================================== */
  const state = {
    mode: 'ai',           // 'ai' | '2p' | '3p' | '4p'
    gridSize: 3,          // 3 for ai/2p/3p, 4 for 4p (3-in-a-row wins)
    players: ['octopus', 'shark'],
    turnIndex: 0,
    board: Array(9).fill(null),
    gameOver: false,
    aiThinking: false,
    difficulty: 'medium',
    numpadLayout: 'off',
    scores: { octopus: 0, shark: 0, turtle: 0, jellyfish: 0, draws: 0 },
    streak: 0,
    activeCellIndex: 0,
    twoPlayerPickSlot: 0
  };

  const audio = new OceanAudio();
  const particles = new ParticleEngine(document.getElementById('particleCanvas'));

  const dom = {
    modeBtns: document.querySelectorAll('.mode-btn'),
    aiDifficultyGroup: document.getElementById('aiDifficultyGroup'),
    difficultySelect: document.getElementById('difficultySelect'),
    numpadSelect: document.getElementById('numpadSelect'),
    rosterGrid: document.getElementById('rosterGrid'),
    rosterHint: document.getElementById('rosterHint'),
    scoreCards: document.getElementById('scoreCards'),
    streakPill: document.getElementById('streakPill'),
    streakCount: document.getElementById('streakCount'),
    statusAvatar: document.getElementById('statusAvatar'),
    statusText: document.getElementById('statusText'),
    gameBoard: document.getElementById('gameBoard'),
    winLineSvg: document.getElementById('winLineSvg'),
    winLine: document.getElementById('winLine'),
    newRoundBtn: document.getElementById('newRoundBtn'),
    resetScoresBtn: document.getElementById('resetScoresBtn'),
    muteBtn: document.getElementById('muteBtn'),
    soundIcon: document.getElementById('soundIcon'),
    themeBtn: document.getElementById('btn-theme-toggle'),
    themeIcon: document.getElementById('themeIcon')
  };

  /* ========================================================================
     Winning Line Calculation (3x3 and 4x4 with 3-in-a-row)
     ======================================================================== */
  function getWinningLines(size) {
    const lines = [];
    const need = 3;
    const dirs = [
      [0, 1],  // horizontal
      [1, 0],  // vertical
      [1, 1],  // diagonal down-right
      [1, -1]  // diagonal down-left
    ];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        for (const [dr, dc] of dirs) {
          const endR = r + dr * (need - 1);
          const endC = c + dc * (need - 1);
          if (endR >= 0 && endR < size && endC >= 0 && endC < size) {
            lines.push([
              r * size + c,
              (r + dr) * size + (c + dc),
              endR * size + endC
            ]);
          }
        }
      }
    }
    return lines;
  }

  function checkWinner(board, size) {
    const lines = getWinningLines(size);
    for (const line of lines) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line };
      }
    }
    if (board.every((cell) => cell !== null)) {
      return { winner: 'draw', line: null };
    }
    return null;
  }

  /* ========================================================================
     Minimax AI (3x3)
     ======================================================================== */
  function chooseAiMove() {
    const aiCreature = state.players[1];
    const humanCreature = state.players[0];
    const emptyIndices = state.board
      .map((v, i) => (v === null ? i : -1))
      .filter((i) => i !== -1);

    if (emptyIndices.length === 0) return -1;

    if (state.difficulty === 'easy') {
      if (Math.random() < 0.25) {
        const block = findImmediateMove(humanCreature);
        if (block !== -1) return block;
      }
      return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }

    if (state.difficulty === 'medium') {
      const win = findImmediateMove(aiCreature);
      if (win !== -1) return win;
      const block = findImmediateMove(humanCreature);
      if (block !== -1) return block;
      if (Math.random() < 0.55) {
        const strategic = [4, 0, 2, 6, 8].filter((i) => state.board[i] === null);
        if (strategic.length > 0) return strategic[0];
      }
      return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }

    // Hard: Unbeatable Minimax
    let bestScore = -Infinity;
    let bestMove = emptyIndices[0];
    for (const idx of emptyIndices) {
      state.board[idx] = aiCreature;
      const score = minimax(state.board, 0, false, aiCreature, humanCreature);
      state.board[idx] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
    }
    return bestMove;
  }

  function findImmediateMove(targetCreature) {
    const lines = getWinningLines(3);
    for (const [a, b, c] of lines) {
      const vals = [state.board[a], state.board[b], state.board[c]];
      const countTarget = vals.filter((v) => v === targetCreature).length;
      const countEmpty = vals.filter((v) => v === null).length;
      if (countTarget === 2 && countEmpty === 1) {
        if (state.board[a] === null) return a;
        if (state.board[b] === null) return b;
        return c;
      }
    }
    return -1;
  }

  function minimax(board, depth, isMaximizing, aiId, humanId) {
    const res = checkWinner(board, 3);
    if (res) {
      if (res.winner === aiId) return 10 - depth;
      if (res.winner === humanId) return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = aiId;
          best = Math.max(best, minimax(board, depth + 1, false, aiId, humanId));
          board[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = humanId;
          best = Math.min(best, minimax(board, depth + 1, true, aiId, humanId));
          board[i] = null;
        }
      }
      return best;
    }
  }

  /* ========================================================================
     Rendering
     ======================================================================== */
  function renderRoster() {
    dom.rosterGrid.innerHTML = '';

    if (state.mode === 'ai') {
      dom.rosterHint.textContent = 'Pick your champion — AI commands the rival!';
    } else if (state.mode === '2p') {
      dom.rosterHint.textContent = `Click to set Player ${state.twoPlayerPickSlot + 1}’s creature.`;
    } else if (state.mode === '3p') {
      dom.rosterHint.textContent = '3-Player Reef Rumble: Octopus → Shark → Sea Turtle';
    } else {
      dom.rosterHint.textContent = '4-Player Abyssal Chaos (4×4, 3-in-a-row wins!)';
    }

    CREATURE_ORDER.forEach((id) => {
      const c = CREATURES[id];
      const slotIdx = state.players.indexOf(id);
      const isSelected = slotIdx !== -1;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `creature-card${isSelected ? ' selected' : ''}`;
      btn.style.setProperty('--creature-color', `var(${c.cssVar})`);
      btn.style.setProperty('--creature-glow', `var(${c.glowVar})`);
      btn.setAttribute('aria-pressed', String(isSelected));

      let badgeText = '';
      if (state.mode === 'ai' && slotIdx === 0) badgeText = 'YOU';
      else if (state.mode === 'ai' && slotIdx === 1) badgeText = 'AI';
      else if (slotIdx !== -1) badgeText = `P${slotIdx + 1}`;

      btn.innerHTML = `
        ${badgeText ? `<span class="creature-badge">${badgeText}</span>` : ''}
        <div class="creature-avatar">${c.svg}</div>
        <span class="creature-name">${c.name}</span>
        <span class="creature-title">${c.title}</span>
      `;

      btn.addEventListener('click', () => handleCreaturePick(id));
      dom.rosterGrid.appendChild(btn);
    });
  }

  function renderScoreboard() {
    dom.scoreCards.innerHTML = '';
    const activeId = state.players[state.turnIndex];

    state.players.forEach((id, idx) => {
      const c = CREATURES[id];
      const pill = document.createElement('div');
      pill.className = `score-pill${!state.gameOver && id === activeId ? ' active-turn' : ''}`;
      pill.style.setProperty('--creature-color', `var(${c.cssVar})`);
      pill.style.setProperty('--creature-glow', `var(${c.glowVar})`);
      const label = state.mode === 'ai' ? (idx === 0 ? 'You' : 'AI') : `P${idx + 1}`;
      pill.innerHTML = `${c.svg}<span>${label} (${c.name}): <strong>${state.scores[id]}</strong></span>`;
      dom.scoreCards.appendChild(pill);
    });

    const drawPill = document.createElement('div');
    drawPill.className = 'score-pill';
    drawPill.innerHTML = `<span>🤝 Draws: <strong>${state.scores.draws}</strong></span>`;
    dom.scoreCards.appendChild(drawPill);

    dom.streakPill.classList.toggle('hidden', state.mode !== 'ai');
    dom.streakCount.textContent = String(state.streak);
  }

  function getNumpadKeyForIndex(index) {
    if (state.gridSize !== 3 || state.numpadLayout === 'off') return '';
    const phoneMap = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const physicalMap = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
    return state.numpadLayout === 'phone' ? phoneMap[index] : physicalMap[index];
  }

  function renderBoard() {
    const size = state.gridSize;
    dom.gameBoard.className = `game-board grid-${size}x${size}`;
    dom.gameBoard.innerHTML = '';

    for (let r = 0; r < size; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'grid-row';
      rowEl.setAttribute('role', 'row');

      for (let c = 0; c < size; c++) {
        const idx = r * size + c;
        const occupant = state.board[idx];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `cell${occupant ? ' occupied' : ''}`;
        cell.setAttribute('role', 'gridcell');
        cell.dataset.index = String(idx);
        cell.tabIndex = idx === state.activeCellIndex ? 0 : -1;

        const occupantName = occupant ? CREATURES[occupant].name : 'Empty';
        cell.setAttribute('aria-label', `Row ${r + 1}, Column ${c + 1}: ${occupantName}`);

        const keyBadge = getNumpadKeyForIndex(idx);
        if (keyBadge && !occupant) {
          const badge = document.createElement('span');
          badge.className = 'key-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = keyBadge;
          cell.appendChild(badge);
        }

        if (occupant) {
          const wrapper = document.createElement('span');
          wrapper.innerHTML = CREATURES[occupant].svg;
          const svg = wrapper.firstElementChild;
          svg.classList.add('marker-svg');
          cell.appendChild(svg);
        }

        cell.addEventListener('click', () => handleCellClick(idx));
        cell.addEventListener('focus', () => {
          state.activeCellIndex = idx;
          updateRovingTabindex();
        });

        rowEl.appendChild(cell);
      }
      dom.gameBoard.appendChild(rowEl);
    }
  }

  function updateRovingTabindex() {
    const cells = dom.gameBoard.querySelectorAll('.cell');
    cells.forEach((cell) => {
      const idx = Number(cell.dataset.index);
      cell.tabIndex = idx === state.activeCellIndex ? 0 : -1;
    });
  }

  function updateStatusBanner(message, creatureId = null) {
    dom.statusAvatar.innerHTML = creatureId ? CREATURES[creatureId].svg : '';
    dom.statusText.textContent = message;
  }

  function drawWinLine(line, winnerId) {
    const size = state.gridSize;
    const cellSpan = 300 / size;
    const getCenter = (idx) => {
      const r = Math.floor(idx / size);
      const c = idx % size;
      return { x: c * cellSpan + cellSpan / 2, y: r * cellSpan + cellSpan / 2 };
    };

    const start = getCenter(line[0]);
    const end = getCenter(line[2]);
    const isLight = document.body.classList.contains('light-mode');
    const color = isLight ? CREATURES[winnerId].hexLight : CREATURES[winnerId].hexDark;

    dom.winLine.setAttribute('x1', String(start.x));
    dom.winLine.setAttribute('y1', String(start.y));
    dom.winLine.setAttribute('x2', String(end.x));
    dom.winLine.setAttribute('y2', String(end.y));
    dom.winLine.setAttribute('stroke', color);

    const len = Math.hypot(end.x - start.x, end.y - start.y);
    dom.winLine.style.strokeDasharray = String(len);
    dom.winLine.style.strokeDashoffset = String(len);

    requestAnimationFrame(() => {
      dom.winLine.style.strokeDashoffset = '0';
    });

    const cells = dom.gameBoard.querySelectorAll('.cell');
    const cObj = CREATURES[winnerId];
    line.forEach((idx) => {
      const cell = cells[idx];
      if (cell) {
        cell.classList.add('win-cell');
        cell.style.setProperty('--creature-color', `var(${cObj.cssVar})`);
        cell.style.setProperty('--creature-glow', `var(${cObj.glowVar})`);
      }
    });
  }

  function clearWinLine() {
    dom.winLine.style.strokeDasharray = '0';
    dom.winLine.style.strokeDashoffset = '0';
    dom.winLine.setAttribute('x1', '0');
    dom.winLine.setAttribute('y1', '0');
    dom.winLine.setAttribute('x2', '0');
    dom.winLine.setAttribute('y2', '0');
  }

  /* ========================================================================
     Gameplay Actions
     ======================================================================== */
  function handleCreaturePick(id) {
    if (state.mode === 'ai') {
      const currentAi = state.players[1];
      const nextAi = id === currentAi
        ? CREATURE_ORDER.find((c) => c !== id)
        : currentAi;
      state.players = [id, nextAi];
      resetRound();
    } else if (state.mode === '2p') {
      const otherSlot = state.twoPlayerPickSlot === 0 ? 1 : 0;
      if (state.players[otherSlot] === id) {
        // Swap
        state.players[otherSlot] = state.players[state.twoPlayerPickSlot];
      }
      state.players[state.twoPlayerPickSlot] = id;
      state.twoPlayerPickSlot = otherSlot;
      resetRound();
    }
  }

  function setMode(newMode) {
    state.mode = newMode;
    state.gridSize = newMode === '4p' ? 4 : 3;
    dom.modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === newMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    dom.aiDifficultyGroup.classList.toggle('hidden', newMode !== 'ai');

    if (newMode === 'ai' || newMode === '2p') {
      state.players = ['octopus', 'shark'];
    } else if (newMode === '3p') {
      state.players = ['octopus', 'shark', 'turtle'];
    } else {
      state.players = ['octopus', 'shark', 'turtle', 'jellyfish'];
    }
    resetRound();
  }

  function handleCellClick(idx) {
    if (state.gameOver || state.aiThinking || state.board[idx] !== null) return;
    placeMove(idx);
  }

  function placeMove(idx) {
    const activeId = state.players[state.turnIndex];
    state.board[idx] = activeId;
    state.activeCellIndex = idx;
    audio.playCreatureSound(activeId);

    renderBoard();

    const result = checkWinner(state.board, state.gridSize);
    if (result) {
      finishGame(result);
      return;
    }

    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    const nextId = state.players[state.turnIndex];
    renderScoreboard();

    if (state.mode === 'ai' && state.turnIndex === 1) {
      state.aiThinking = true;
      updateStatusBanner(`${CREATURES[nextId].name} (AI) is plotting…`, nextId);
      setTimeout(() => {
        state.aiThinking = false;
        const aiIdx = chooseAiMove();
        if (aiIdx !== -1 && !state.gameOver) {
          placeMove(aiIdx);
        }
      }, 360);
    } else {
      updateStatusBanner(`${CREATURES[nextId].name}’s Turn — Pick a reef tile!`, nextId);
    }
  }

  function finishGame(result) {
    state.gameOver = true;
    if (result.winner === 'draw') {
      state.scores.draws += 1;
      if (state.mode === 'ai') state.streak = 0;
      audio.playDrawSound();
      updateStatusBanner('Tide’s a Draw! Both reefs stand strong.');
    } else {
      const winId = result.winner;
      const winCreature = CREATURES[winId];
      state.scores[winId] += 1;
      if (state.mode === 'ai') {
        state.streak = winId === state.players[0] ? state.streak + 1 : 0;
      }
      audio.playWinFanfare();
      drawWinLine(result.line, winId);
      const isLight = document.body.classList.contains('light-mode');
      particles.burst(winCreature.particles, isLight ? winCreature.hexLight : winCreature.hexDark);
      updateStatusBanner(`${winCreature.name} Rules the Reef! Victory!`, winId);
    }
    renderScoreboard();
  }

  function resetRound() {
    state.board = Array(state.gridSize * state.gridSize).fill(null);
    state.turnIndex = 0;
    state.gameOver = false;
    state.aiThinking = false;
    state.activeCellIndex = 0;
    clearWinLine();
    renderRoster();
    renderScoreboard();
    renderBoard();
    const firstId = state.players[0];
    updateStatusBanner(`${CREATURES[firstId].name}’s Turn — Pick a reef tile!`, firstId);
  }

  /* ========================================================================
     Accessible Spatial Navigation (Live Geometry Arrow Keys + Numpad)
     ======================================================================== */
  function findSpatialCandidate(currentEl, direction) {
    const candidates = Array.from(dom.gameBoard.querySelectorAll('.cell'))
      .filter((el) => el !== currentEl && el.checkVisibility());
    const cur = currentEl.getBoundingClientRect();
    const curCx = cur.left + cur.width / 2;
    const curCy = cur.top + cur.height / 2;
    const tol = 2;

    const inDir = candidates.filter((el) => {
      const r = el.getBoundingClientRect();
      if (direction === 'ArrowRight') return r.left >= cur.right - tol;
      if (direction === 'ArrowLeft') return r.right <= cur.left + tol;
      if (direction === 'ArrowDown') return r.top >= cur.bottom - tol;
      if (direction === 'ArrowUp') return r.bottom <= cur.top + tol;
      return false;
    });

    if (inDir.length === 0) return null;

    const isHoriz = direction === 'ArrowLeft' || direction === 'ArrowRight';
    const aligned = [];
    const fallback = [];

    for (const el of inDir) {
      const r = el.getBoundingClientRect();
      const gap = isHoriz
        ? (direction === 'ArrowRight' ? r.left - cur.right : cur.left - r.right)
        : (direction === 'ArrowDown' ? r.top - cur.bottom : cur.top - r.bottom);
      const perpOffset = isHoriz
        ? Math.abs((r.top + r.height / 2) - curCy)
        : Math.abs((r.left + r.width / 2) - curCx);
      const overlaps = isHoriz
        ? r.bottom > cur.top + tol && r.top < cur.bottom - tol
        : r.right > cur.left + tol && r.left < cur.right - tol;

      (overlaps ? aligned : fallback).push({ el, gap: Math.max(0, gap), perpOffset });
    }

    if (aligned.length > 0) {
      aligned.sort((a, b) => a.gap - b.gap || a.perpOffset - b.perpOffset);
      return aligned[0].el;
    }
    fallback.sort((a, b) => (a.gap + 2.5 * a.perpOffset) - (b.gap + 2.5 * b.perpOffset));
    return fallback[0].el;
  }

  dom.gameBoard.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;

    const target = e.composedPath()[0];
    if (!(target instanceof HTMLElement) || !target.classList.contains('cell')) return;

    const nextEl = findSpatialCandidate(target, e.key);
    if (!nextEl) return; // Let native viewport scrolling happen

    e.preventDefault();
    state.activeCellIndex = Number(nextEl.dataset.index);
    updateRovingTabindex();
    nextEl.focus();
    nextEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  document.addEventListener('keydown', (e) => {
    if (state.gridSize !== 3 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.matches('input, textarea, select')) return;
    if (/^[1-9]$/.test(e.key)) {
      const phoneIdx = Number(e.key) - 1;
      const physicalMap = { '7': 0, '8': 1, '9': 2, '4': 3, '5': 4, '6': 5, '1': 6, '2': 7, '3': 8 };
      const idx = state.numpadLayout === 'phone' ? phoneIdx : physicalMap[e.key];
      handleCellClick(idx);
    }
  });

  /* ========================================================================
     Theme, Audio & Event Wiring
     ======================================================================== */
  function applyTheme(isLight) {
    document.body.classList.toggle('light-mode', isLight);
    dom.themeBtn.setAttribute('aria-pressed', String(isLight));
    dom.themeBtn.setAttribute('aria-label', isLight ? 'Switch to deep ocean dark mode' : 'Switch to high-contrast light mode');
    dom.themeIcon.textContent = isLight ? '🌙' : '☀️';
    dom.themeBtn.querySelector('.btn-label').textContent = isLight ? 'Dark Mode' : 'Light Mode';
    localStorage.setItem('marine_ttt_theme', isLight ? 'light' : 'dark');
  }

  function applyMuteUI() {
    dom.muteBtn.setAttribute('aria-pressed', String(audio.muted));
    dom.muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute sound effects' : 'Mute sound effects');
    dom.soundIcon.textContent = audio.muted ? '🔇' : '🔊';
  }

  dom.modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  dom.difficultySelect.addEventListener('change', (e) => {
    state.difficulty = e.target.value;
    resetRound();
  });

  dom.numpadSelect.addEventListener('change', (e) => {
    state.numpadLayout = e.target.value;
    renderBoard();
  });

  dom.newRoundBtn.addEventListener('click', resetRound);

  dom.resetScoresBtn.addEventListener('click', () => {
    state.scores = { octopus: 0, shark: 0, turtle: 0, jellyfish: 0, draws: 0 };
    state.streak = 0;
    resetRound();
  });

  dom.muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    localStorage.setItem('marine_ttt_muted', String(audio.muted));
    applyMuteUI();
  });

  dom.themeBtn.addEventListener('click', () => {
    applyTheme(!document.body.classList.contains('light-mode'));
  });

  // Init
  applyTheme(localStorage.getItem('marine_ttt_theme') === 'light');
  applyMuteUI();
  resetRound();
})();
