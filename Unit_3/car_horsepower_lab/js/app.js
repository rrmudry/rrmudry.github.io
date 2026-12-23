// Cars & Horsepower — Uncluttered High-School Mechanical Power Lab
// Clean single-focus steps, modern automotive telemetry Canvas, read-aloud support,
// anti-guessing variant rotation + 3-second cooldown + 2-in-a-row streak after a miss, and Firestore sync.

(function () {
  const B = window.CarBookPhysics;
  const Site = window.Site;   // site.class.js or site.public.js
  const $ = id => document.getElementById(id);

  let state = null, cloud = null, profile = null;
  let open = null;   // the open lab (app-open.js, public site only) while it is running
  let animId = null;
  let cooldownTimer = null;
  let anim = { prog: 0, running: false, hp: 10, timeLabel: '', rideId: 'horse' };

  function newState() {
    return {
      v: 3,
      page: 1,
      p1Done: false,
      p2Modes: [],
      p2Done: false,
      p3Slow: false,
      p3Fast: false,
      p3Done: false,
      p4Done: false,
      p5Ran: false,
      p5Done: false,
      p6Seen: [],
      p6Done: false,
      quizIdx: 0,
      quizDone: [false, false, false],
      // Per-check anti-guessing tracker: { v: variantIdx, streak: 0, need: 1, misses: 0 }
      checks: {},
      bestPoints: 0,
      startedAt: Date.now()
    };
  }

  function validState(s) {
    return !!(s && typeof s === 'object' && s.v >= 2 && Array.isArray(s.quizDone));
  }

  function getCheck(key) {
    if (!state.checks) state.checks = {};
    if (!state.checks[key]) state.checks[key] = { v: 0, streak: 0, need: 1, misses: 0 };
    return state.checks[key];
  }

  function saveState() {
    const sc = B.scoreState(state);
    state.bestPoints = Math.max(Number(state.bestPoints || 0), sc.points);
    updateHeaderAndDots();
    if (cloud && cloud.save) cloud.save(state);
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function isDark() { return document.documentElement.classList.contains('theme-dark'); }

  function applyTheme(dark) {
    document.documentElement.classList.toggle('theme-dark', dark);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = dark ? 'dark' : 'light';
    try { localStorage.setItem('chl_theme', dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
    const btn = $('btn-theme-toggle');
    if (btn) btn.textContent = dark ? '☀️ Light' : '🌙 Dark';
    drawScene();
  }

  function cycleFont() {
    const html = document.documentElement;
    let next = 'normal';
    if (html.classList.contains('projector')) {
      html.classList.remove('projector', 'fs-large');
      next = 'normal';
    } else if (html.classList.contains('fs-large')) {
      html.classList.remove('fs-large');
      html.classList.add('projector');
      applyTheme(false);
      next = 'projector';
    } else {
      html.classList.add('fs-large');
      next = 'large';
    }
    try { localStorage.setItem('chl_font', next); } catch (e) { /* ignore */ }
    const btn = $('btn-font-size');
    if (btn) btn.textContent = next === 'projector' ? '🖥️ Projector' : next === 'large' ? '🔤 Large' : '🔤 Normal';
  }

  /* ---------- Sleek Automotive Proving Ground Canvas ---------- */
  function drawVehicle(ctx, x, y, angle, color, accent, isTruck, badge) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    if (isTruck) {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-34, -30, 16, 13);
      ctx.strokeRect(-34, -30, 16, 13);
      ctx.fillRect(-16, -30, 16, 13);
      ctx.strokeRect(-16, -30, 16, 13);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(-36, -16, 74, 18, 4);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(6, -29, 26, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(14, -26, 13, 9);
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(-34, -14, 68, 16, 5);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.lineTo(-10, -26);
      ctx.lineTo(12, -26);
      ctx.lineTo(24, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(-2, -23);
      ctx.lineTo(10, -23);
      ctx.lineTo(19, -14);
      ctx.lineTo(-2, -14);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-20, 4, 8, 0, Math.PI * 2);
    ctx.arc(20, 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(-20, 4, 3.5, 0, Math.PI * 2);
    ctx.arc(20, 4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (badge) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(badge, -4, -3);
    }
    ctx.restore();
  }

  function drawGauge(ctx, x, y, w, h, title, valText, frac, barColor, dark) {
    ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
    ctx.strokeStyle = dark ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = dark ? '#94a3b8' : '#475569';
    ctx.font = '700 11px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 12, y + 19);

    ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
    ctx.font = '800 15px Outfit, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(valText, x + w - 12, y + 20);

    ctx.fillStyle = dark ? '#1e293b' : '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(x + 12, y + 29, w - 24, 12, 6);
    ctx.fill();

    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(x + 12, y + 29, Math.max(8, (w - 24) * Math.min(1, frac)), 12, 6);
    ctx.fill();
  }

  function drawScene() {
    const canvas = $('storyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    // Drawn at 760 x 270, with as many real pixels as the screen shows, so text stays sharp
    const W = 760, H = 270, k = Math.min(3, Math.max(1, (canvas.clientWidth / W) * (window.devicePixelRatio || 1)));
    if (canvas.width !== Math.round(W * k)) { canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); }
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    const dark = isDark();
    const page = state.page;

    ctx.fillStyle = dark ? '#0b1324' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Step 6: True Linear-Scale Automotive Benchmark Bar Chart (0–400 hp)
    if (page === 6) {
      const rides = B.REAL_RIDES;
      const baseY = H - 44;
      const topY = 34;
      const maxH = baseY - topY;
      const axisX = 64;

      [0, 100, 200, 300, 400].forEach(val => {
        const yy = baseY - (val / 400) * maxH;
        ctx.strokeStyle = dark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)';
        ctx.lineWidth = val === 0 ? 1.8 : 1;
        ctx.beginPath(); ctx.moveTo(axisX, yy); ctx.lineTo(W - 36, yy); ctx.stroke();
        ctx.fillStyle = dark ? '#94a3b8' : '#475569';
        ctx.font = '700 11px Outfit, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${val}`, axisX - 8, yy + 4);
      });
      ctx.strokeStyle = dark ? '#475569' : '#64748b';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(axisX, topY); ctx.lineTo(axisX, baseY); ctx.stroke();

      rides.forEach((r, i) => {
        const bx = 94 + i * 160;
        const rawH = (r.hp / 400) * maxH;
        const bh = Math.max(1.5, rawH);
        const rad = Math.min(5, bh / 2);
        const active = anim.rideId === r.id;
        ctx.fillStyle = active ? '#d97706' : (dark ? '#38bdf8' : '#0284c7');
        ctx.beginPath();
        ctx.roundRect(bx, baseY - bh, 94, bh, [rad, rad, 0, 0]);
        ctx.fill();

        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.font = '800 14px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${r.hp} hp`, bx + 47, baseY - bh - 9);

        ctx.font = '700 13px Outfit, sans-serif';
        ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
        ctx.fillText(r.name, bx + 47, baseY + 22);
      });
      return;
    }

    // Step 8: Completion Summary Banner
    if (page === 8) {
      ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
      ctx.strokeStyle = dark ? '#34d399' : '#15803d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(60, 46, W - 120, H - 92, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = dark ? '#34d399' : '#15803d';
      ctx.font = '800 14px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Site.graded ? 'UNIT 3 · ' : ''}MECHANICAL POWER & HORSEPOWER`, W / 2, 92);

      ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
      ctx.font = '900 30px Outfit, sans-serif';
      ctx.fillText('Lab Complete', W / 2, 134);

      ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
      ctx.font = '700 16px Outfit, sans-serif';
      ctx.fillText('P = W ÷ t   ·   1 hp = 746 W   ·   g = 10 m/s²', W / 2, 174);
      return;
    }

    // Test Track Grade (Steps 1–5 & 7)
    const baseY = H - 44;
    const topY = open ? open.topY(baseY) : 98;
    const startX = 128;
    const topX = W - 156;

    ctx.fillStyle = dark ? '#1e293b' : '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(startX, baseY);
    ctx.lineTo(topX, topY);
    ctx.lineTo(W, topY);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = dark ? '#475569' : '#334155';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, baseY);
    ctx.lineTo(startX, baseY);
    ctx.lineTo(topX, topY);
    ctx.lineTo(W - 16, topY);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(20, baseY);
    ctx.lineTo(startX, baseY);
    ctx.lineTo(topX, topY);
    ctx.lineTo(W - 20, topY);
    ctx.stroke();
    ctx.setLineDash([]);

    const gx = W - 62;
    ctx.strokeStyle = dark ? '#38bdf8' : '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, baseY); ctx.lineTo(gx, topY);
    ctx.moveTo(gx - 8, baseY); ctx.lineTo(gx + 8, baseY);
    ctx.moveTo(gx - 8, topY); ctx.lineTo(gx + 8, topY);
    ctx.stroke();
    ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
    ctx.font = '800 13px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? open.hillLabel() : 'h = 10 m', gx, (baseY + topY) / 2 - 6);

    ctx.fillStyle = dark ? '#94a3b8' : '#475569';
    ctx.font = '700 11px Outfit, sans-serif';
    ctx.fillText('START', startX, baseY - 48);
    ctx.fillText('SUMMIT', topX, topY - 48);

    const p = anim.prog;
    let cx, cy, angle;
    if (p <= 0) {
      cx = 76; cy = baseY - 12; angle = 0;
    } else if (p < 1) {
      cx = startX + (topX - startX) * p;
      cy = baseY + (topY - baseY) * p - 12;
      angle = Math.atan2(topY - baseY, topX - startX);
    } else {
      cx = topX + 20; cy = topY - 12; angle = 0;
    }

    if (open) {
      open.draw(ctx, { cx, cy, angle, dark, drawGauge, drawVehicle, prog: p });
      return;
    }

    if (page === 2) {
      const watts = anim.hp * 746;
      drawGauge(ctx, 18, 16, 320, 50, 'ENGINE OUTPUT', `${anim.hp} hp (${watts.toLocaleString()} W)`, anim.hp / 50, '#0284c7', dark);
    }

    if (page === 3 || page === 4) {
      const showHp = page === 4 ? 20 : anim.hp;
      drawGauge(ctx, 18, 16, 265, 50, 'WORK (W)', '75,000 J (Same)', 1.0, '#15803d', dark);
      drawGauge(ctx, 295, 16, 265, 50, 'POWER (P = W ÷ t)', `${showHp} hp`, showHp / 25, '#d97706', dark);
      if (anim.timeLabel) {
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.font = '800 13px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PHOTOGATE TIME: ${anim.timeLabel}`, 20, 88);
      }
    }

    if (page === 5) {
      drawGauge(ctx, 18, 16, 265, 50, 'SEDAN (1× MASS)', '10 hp (10 s)', 0.5, '#dc2626', dark);
      drawGauge(ctx, 295, 16, 275, 50, 'TRUCK (2× MASS)', '20 hp (10 s)', 1.0, '#0284c7', dark);
      const dx = 22 * Math.cos(angle), dy = 22 * Math.sin(angle);
      drawVehicle(ctx, cx + dx, cy + dy - 4, angle, '#dc2626', '#f87171', false, '1×');
      drawVehicle(ctx, cx - dx, cy - dy + 4, angle, '#0284c7', '#38bdf8', true, '2×');
      return;
    }

    drawVehicle(ctx, cx, cy, angle, '#dc2626', '#f87171', false, '');
  }

  function animateClimb(durationMs, hp, timeLabel, onDone) {
    if (animId) cancelAnimationFrame(animId);
    anim.running = true;
    anim.prog = 0;
    anim.hp = hp;
    anim.timeLabel = timeLabel || '';
    const t0 = performance.now();
    function tick(now) {
      const f = Math.min(1, (now - t0) / durationMs);
      anim.prog = f;
      drawScene();
      if (f < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        anim.running = false;
        anim.prog = 1;
        drawScene();
        if (onDone) onDone();
      }
    }
    animId = requestAnimationFrame(tick);
  }

  /* ---------- Guess-Proof Choice Renderer ---------- */
  // First try right -> instant pass. Miss -> 3s read-why cooldown, deals new scenario, requires 2 in a row!
  function renderGuessProofCheck(container, checkKey, variants, alreadyDone, onPass) {
    const ck = getCheck(checkKey);
    const q = variants[ck.v % variants.length];
    const tags = ['A', 'B', 'C', 'D'];
    const streakNote = !alreadyDone && ck.need > 1
      ? `<div class="bubble info" style="padding:0.45rem 0.75rem;font-size:0.86rem;">New scenario · Streak needed: <strong>${ck.streak} / ${ck.need}</strong> right in a row to continue.</div>`
      : '';

    const wrap = document.createElement('div');
    wrap.className = 'action-zone';
    wrap.innerHTML = `
      ${streakNote}
      <p class="story-text" style="margin:0.25rem 0 0;"><strong>Check:</strong> ${q.prompt}</p>
      <div class="choice-grid">
        ${q.options.map((o, idx) => `
          <button type="button" class="choice-card ${alreadyDone && o.id === 'ok' ? 'ok' : ''}" data-opt="${o.id}" ${alreadyDone ? 'disabled' : ''}>
            <span class="choice-tag">${tags[idx]}</span>
            <span>${o.text}</span>
          </button>
        `).join('')}
      </div>
      <div class="bubble ${alreadyDone ? 'ok' : ''}" data-fb ${alreadyDone ? '' : 'hidden'}>${alreadyDone ? '✓ ' + q.explain : ''}</div>
    `;

    const fb = wrap.querySelector('[data-fb]');
    const btns = [...wrap.querySelectorAll('.choice-card')];

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (alreadyDone) return;
        const picked = btn.dataset.opt;
        btns.forEach(b => { b.disabled = true; });
        fb.hidden = false;

        if (picked === 'ok') {
          btn.classList.add('ok');
          ck.streak += 1;
          if (ck.streak >= ck.need) {
            fb.className = 'bubble ok';
            fb.textContent = '✓ ' + q.explain;
            onPass();
            saveState();
          } else {
            // Got 1 of 2 after a miss -> deal fresh scenario for #2
            fb.className = 'bubble ok';
            fb.textContent = `✓ Correct! (${ck.streak} / ${ck.need} in a row) Loading one more scenario to confirm…`;
            ck.v = (ck.v + 1) % variants.length;
            saveState();
            if (cooldownTimer) clearTimeout(cooldownTimer);
            cooldownTimer = setTimeout(() => renderPage(), 1600);
          }
        } else {
          // Missed -> lock 3 seconds so student reads why, require 2 in a row on fresh scenarios
          btn.classList.add('err');
          ck.misses += 1;
          ck.streak = 0;
          ck.need = 2;
          ck.v = (ck.v + 1) % variants.length;
          saveState();
          if (!Site.readTime) {
            fb.className = 'bubble err';
            fb.textContent = `✗ Not quite. ${q.explain}`;
            const again = document.createElement('button');
            Object.assign(again, { type: 'button', className: 'btn-big', textContent: 'Try a new one →' });
            again.addEventListener('click', renderPage);
            wrap.appendChild(again);
            again.focus();
            return;
          }

          let secs = 3;
          fb.className = 'bubble err';
          const updateMsg = () => {
            fb.textContent = `✗ Not quite — ${q.explain} (New scenario in ${secs} s…)`;
          };
          updateMsg();
          if (cooldownTimer) clearInterval(cooldownTimer);
          cooldownTimer = setInterval(() => {
            secs -= 1;
            if (secs > 0) {
              updateMsg();
            } else {
              clearInterval(cooldownTimer);
              cooldownTimer = null;
              renderPage();
            }
          }, 1000);
        }
      });
    });

    container.appendChild(wrap);
    return q.prompt;
  }

  function pageIsUnlocked(p) {
    if (p === 1) return state.p1Done;
    if (p === 2) return state.p2Done;
    if (p === 3) return state.p3Done;
    if (p === 4) return state.p4Done;
    if (p === 5) return state.p5Done;
    if (p === 6) return state.p6Done;
    if (p === 7) return state.quizDone.every(Boolean);
    return true;
  }

  function updateHeaderAndDots() {
    const sc = B.scoreState(state);
    const best = Math.max(Number(state.bestPoints || 0), sc.points);
    if (Site.graded) $('scoreChip').textContent = `${best.toFixed(1)} / 10`;
    $('pageCounter').textContent = `Step ${state.page} of ${B.TOTAL_PAGES}`;

    const dots = $('pageDots');
    dots.innerHTML = '';
    for (let i = 1; i <= B.TOTAL_PAGES; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-dot' + (i === state.page ? ' current' : '') + (pageIsUnlocked(i) && i < 8 ? ' done' : '');
      btn.textContent = i === 8 ? '✓' : String(i);
      btn.setAttribute('aria-label', `Go to step ${i}`);
      btn.addEventListener('click', () => goPage(i));
      dots.appendChild(btn);
    }

    $('btnPrev').disabled = (state.page <= 1);
    $('btnNext').hidden = (state.page >= B.TOTAL_PAGES);
    $('btnNext').disabled = !Site.anyPart && !pageIsUnlocked(state.page);
  }

  function goPage(p) {
    if (animId) cancelAnimationFrame(animId);
    if (cooldownTimer) { clearInterval(cooldownTimer); clearTimeout(cooldownTimer); cooldownTimer = null; }
    state.page = Math.max(1, Math.min(B.TOTAL_PAGES, p));
    anim.prog = 0;
    anim.running = false;
    anim.timeLabel = '';
    renderPage();
    drawScene();
    saveState();
  }

  function renderPage() {
    const p = state.page;
    const h = $('storyHeading');
    const txt = $('storyText');
    const zone = $('actionZone');
    const readBtn = $('btnReadPage');
    zone.innerHTML = '';

    let speakText = '';

    if (p === 1) {
      h.textContent = '1. Lifting Work on a Hill';
      txt.innerHTML = 'Climbing a hill lifts a car against gravity, which requires mechanical <strong>Work (W = m × g × h)</strong>. Run the Sport Sedan up the 10 m test grade.';
      speakText = 'Step 1. Lifting Work on a Hill. Climbing a hill lifts a car against gravity, which requires mechanical Work. Click Run Test Climb to drive the sedan to the summit.';
      zone.innerHTML = `
        <div class="big-btn-row">
          <button type="button" class="btn-big green" id="p1Drive">▶ Run Test Climb</button>
        </div>
        <div class="bubble ok" id="p1Msg" ${state.p1Done ? '' : 'hidden'}>✓ Summit reached! Lifting this 750 kg sedan 10 m takes <strong>75,000 J of Work</strong>. Continue to Step 2.</div>
      `;
      $('p1Drive').addEventListener('click', () => {
        animateClimb(1500, 10, '', () => {
          state.p1Done = true;
          $('p1Msg').hidden = false;
          saveState();
        });
      });
    } else if (p === 2) {
      h.textContent = '2. Engine Power & Horsepower (hp)';
      txt.innerHTML = '<strong>Power (P = W ÷ t)</strong> measures how fast an engine does Work. Car engines are rated in <strong>Horsepower (1 hp = 746 W)</strong>. Test at least two power settings below.';
      speakText = 'Step 2. Engine Power and Horsepower. Power measures how fast an engine does Work. Test at least two power settings below.';
      zone.innerHTML = `
        <div class="big-btn-row">
          <button type="button" class="btn-big ${state.p2Modes.includes(10) ? 'done' : ''}" data-hp="10">10 hp · Eco</button>
          <button type="button" class="btn-big warm ${state.p2Modes.includes(20) ? 'done' : ''}" data-hp="20">20 hp · Sport</button>
          <button type="button" class="btn-big green ${state.p2Modes.includes(50) ? 'done' : ''}" data-hp="50">50 hp · Turbo</button>
        </div>
        <div class="bubble ok" id="p2Msg" ${state.p2Done ? '' : 'hidden'}>✓ Higher horsepower delivers the same lifting Work in much less time. Continue to Step 3.</div>
      `;
      zone.querySelectorAll('[data-hp]').forEach(btn => {
        btn.addEventListener('click', () => {
          const hp = Number(btn.dataset.hp);
          const dur = hp === 50 ? 750 : hp === 20 ? 1400 : 2400;
          if (!state.p2Modes.includes(hp)) state.p2Modes.push(hp);
          if (state.p2Modes.length >= 2) state.p2Done = true;
          animateClimb(dur, hp, '', () => {
            renderPage();
            saveState();
          });
        });
      });
    } else if (p === 3) {
      h.textContent = '3. Slow Climb vs. Fast Climb';
      txt.innerHTML = 'Run the same sedan up the same 10 m grade in <strong>Slow Mode (10 s)</strong> and <strong>Fast Mode (5 s)</strong>. Watch the Work and Power gauges at the top.';
      zone.innerHTML = `
        <div class="big-btn-row">
          <button type="button" class="btn-big ${state.p3Slow ? 'done' : ''}" id="p3SlowBtn">▶ Slow Mode (10 s → 10 hp)</button>
          <button type="button" class="btn-big warm ${state.p3Fast ? 'done' : ''}" id="p3FastBtn">▶ Fast Mode (5 s → 20 hp)</button>
        </div>
      `;
      $('p3SlowBtn').addEventListener('click', () => {
        animateClimb(2200, 10, '10.0 s', () => { state.p3Slow = true; renderPage(); saveState(); });
      });
      $('p3FastBtn').addEventListener('click', () => {
        animateClimb(1100, 20, '5.0 s', () => { state.p3Fast = true; renderPage(); saveState(); });
      });
      let qPrompt = '';
      if ((state.p3Slow && state.p3Fast) || state.p3Done) {
        qPrompt = renderGuessProofCheck(zone, 'p3', B.STEP_CHECKS.p3, state.p3Done, () => { state.p3Done = true; });
      }
      speakText = `Step 3. Slow Climb versus Fast Climb. ${qPrompt || 'Run Slow Mode and Fast Mode to compare Work and Power.'}`;
    } else if (p === 4) {
      h.textContent = '4. Half the Time → Double the Power';
      txt.innerHTML = 'From your two runs: <strong>10 s → 10 hp</strong>, and <strong>5 s → 20 hp</strong>. Because <strong>P = W ÷ t</strong>, time and power have an inverse relationship.';
      const qPrompt = renderGuessProofCheck(zone, 'p4', B.STEP_CHECKS.p4, state.p4Done, () => { state.p4Done = true; });
      speakText = `Step 4. ${qPrompt}`;
    } else if (p === 5) {
      h.textContent = '5. Mass & Cargo Load (1× vs. 2×)';
      txt.innerHTML = 'Compare the Sport Sedan (1× mass) against a Loaded Utility Truck with <strong>twice the mass (2×)</strong> climbing the same grade in 10 s.';
      zone.innerHTML = `
        <div class="big-btn-row">
          <button type="button" class="btn-big green ${state.p5Ran ? 'done' : ''}" id="p5Race">▶ Run Side-by-Side Test</button>
        </div>
      `;
      $('p5Race').addEventListener('click', () => {
        animateClimb(1800, 20, '', () => { state.p5Ran = true; renderPage(); saveState(); });
      });
      let qPrompt = '';
      if (state.p5Ran || state.p5Done) {
        qPrompt = renderGuessProofCheck(zone, 'p5', B.STEP_CHECKS.p5, state.p5Done, () => { state.p5Done = true; });
      }
      speakText = `Step 5. Mass and Cargo Load. ${qPrompt || 'Click Run Side-by-Side Test to compare the sedan and loaded truck.'}`;
    } else if (p === 6) {
      h.textContent = '6. Real-World Horsepower Benchmarks';
      txt.innerHTML = 'Select each benchmark below to inspect its power rating in horsepower and Watts (<strong>1 hp = 746 W</strong>), then answer the check.';
      const curRide = B.REAL_RIDES.find(r => r.id === anim.rideId) || B.REAL_RIDES[0];
      const topDiv = document.createElement('div');
      topDiv.className = 'action-zone';
      topDiv.innerHTML = `
        <div class="rides-grid">
          ${B.REAL_RIDES.map(r => `
            <button type="button" class="ride-btn ${anim.rideId === r.id ? 'active' : ''}" data-ride="${r.id}">
              <span>${r.name}</span>
              <span class="r-hp">${r.hp} hp</span>
            </button>
          `).join('')}
        </div>
        <div class="bubble info">${curRide.blurb}</div>
      `;
      zone.appendChild(topDiv);
      topDiv.querySelectorAll('[data-ride]').forEach(btn => {
        btn.addEventListener('click', () => {
          anim.rideId = btn.dataset.ride;
          if (!state.p6Seen.includes(anim.rideId)) state.p6Seen.push(anim.rideId);
          renderPage();
          drawScene();
        });
      });
      const qPrompt = renderGuessProofCheck(zone, 'p6', B.STEP_CHECKS.p6, state.p6Done, () => { state.p6Done = true; });
      speakText = `Step 6. Real-World Horsepower Benchmarks. ${qPrompt}`;
    } else if (p === 7) {
      const qi = state.quizIdx || 0;
      const allDone = state.quizDone.every(Boolean);
      h.textContent = `7. Mastery Check (${qi + 1} of ${B.QUIZ.length})`;
      txt.innerHTML = 'Answer each scenario carefully. If you miss one, read the explanation and pass 2 fresh scenarios in a row.';
      const qPrompt = renderGuessProofCheck(zone, `q${qi}`, B.QUIZ[qi], state.quizDone[qi], () => {
        state.quizDone[qi] = true;
        renderPage();
      });
      if (state.quizDone[qi] && !allDone) {
        const navDiv = document.createElement('div');
        navDiv.className = 'big-btn-row';
        navDiv.innerHTML = '<button type="button" class="btn-big green" id="btnNextQ">Next Question →</button>';
        zone.appendChild(navDiv);
        $('btnNextQ').addEventListener('click', () => {
          state.quizIdx = Math.min(B.QUIZ.length - 1, qi + 1);
          renderPage();
        });
      }
      speakText = `Mastery Check, question ${qi + 1} of 3. ${qPrompt}`;
    } else if (p === 8) {
      const sc = B.scoreState(state);
      h.textContent = Site.graded ? '8. Completion Certificate' : sc.complete ? '8. Lab Complete' : '8. The Two Big Ideas';
      if (!Site.graded && !sc.complete) txt.textContent = 'You still have steps to finish. The numbers at the top turn green when a step is done.';
      else txt.innerHTML = 'You have completed all steps of the <strong>Cars &amp; Horsepower</strong> Mechanical Power Lab.';
      speakText = Site.graded || sc.complete ? 'Lab complete. You have finished the Cars and Horsepower Mechanical Power Lab.' : 'You still have steps to finish.';
      zone.innerHTML = `
        <div class="trophy-box">
          ${!Site.graded ? '' : `<h3 style="margin:0 0 0.25rem;font-size:1.25rem;">Completion Certificate</h3>
          <p style="margin:0.2rem 0;font-weight:800;">Student: ${profile ? (profile.name || profile.studentId) : 'Guest'} · Score: ${Math.max(state.bestPoints, sc.points).toFixed(1)} / 10</p>
          <p style="margin:0.2rem 0;color:var(--text-muted);font-weight:700;">${Site.course} · Unit 3: Mechanical Power</p>`}
          <div class="trophy-rules">
            <div>✓ <strong>P = W ÷ t:</strong> Same hill = same Work. Half the time → 2× the Power (hp).</div>
            <div>✓ <strong>W = m × g × h:</strong> Twice the mass → 2× Work and 2× Horsepower for the same climb time.</div>
          </div>
          ${Site.graded ? '<button type="button" class="btn-big green" id="btnPrintTrophy" style="max-width:16rem;margin:0 auto;">🖨️ Print Certificate</button>' : ''}
        </div>
      `;
      if (Site.graded) $('btnPrintTrophy').addEventListener('click', () => window.print());
    }

    readBtn.onclick = () => speak(speakText);
    updateHeaderAndDots();
  }

  function start(initialState, cloudAdapter, prof) {
    state = initialState;
    cloud = cloudAdapter;
    profile = prof;

    if (prof.teacher || prof.preview) {
      $('btnMonitor').hidden = false;
    }
    if (Site.graded && (prof.teacher || prof.preview || prof.guest)) {
      $('btnReset').hidden = false;
      $('btnReset').addEventListener('click', () => {
        if (animId) cancelAnimationFrame(animId);
        if (cooldownTimer) { clearInterval(cooldownTimer); clearTimeout(cooldownTimer); cooldownTimer = null; }
        state = newState();
        anim = { prog: 0, running: false, hp: 10, timeLabel: '', rideId: 'horse' };
        try { localStorage.removeItem('unit3_car_horsepower_lab_book_guest_v1'); } catch (e) { /* ignore */ }
        saveState();
        renderPage();
        drawScene();
      });
    }

    $('btn-theme-toggle').addEventListener('click', () => applyTheme(!isDark()));
    $('btn-font-size').addEventListener('click', cycleFont);
    window.addEventListener('resize', drawScene);
    if (prof.open) {
      open = window.OpenLab({ B, $, state, saveState: () => cloud.save(state), drawScene, animateClimb, speak });
      drawScene();
      return;
    }
    $('btnPrev').addEventListener('click', () => goPage(state.page - 1));
    $('btnNext').addEventListener('click', () => goPage(state.page + 1));

    renderPage();
    drawScene();
  }

  // What assets/public-lab/start.js expects of a studio
  const forPublic = () => ({
    newState, validState,
    scoreState: s => ({ progress: { lab: B.scoreState(s).score } }),
    start: (s, c, prof) => start(s, { save: () => c.queueSave() }, prof)
  });

  window.CarBookApp = { newState, validState, start, forPublic, debug: () => ({ state, anim }) };
})();
