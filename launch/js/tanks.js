// Real-Time Top-Down Battle Royale Tanks engine for Launch Party!
// Runs at 60fps on the teacher's projector (host.html) while student phones/Chromebooks
// send ultra-lightweight { x, y, f } controls over Firebase Realtime Database (RTDB).
(function () {
  'use strict';

  const W = 960;
  const H = 480;
  const TANK_R = 16;
  const BULLET_R = 4.5;
  const TANK_SPEED = 148;
  const BULLET_SPEED = 360;
  const RELOAD_SEC = 0.65;
  const MATCH_MAX_SEC = 75;

  const COLORS = [
    '#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
    '#14b8a6', '#e11d48', '#eab308', '#8b5cf6', '#0ea5e9'
  ];

  // Deterministic tank color by uid so phone controller and projector match 1:1
  function tankColor(uid) {
    let h = 0;
    const s = String(uid || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return COLORS[h % COLORS.length];
  }

  const ARENAS = {
    bunker: () => ({
      game: 'tanks',
      id: 'bunker',
      title: 'Tank Royale!',
      goal: 'Drive, dodge & blast other tanks! Stay inside the shrinking storm ring!',
      tip: 'Use cover blocks to shield yourself and bounce shells around corners!',
      live: true,
      bounces: 1,
      bg: '#2b3326',
      grid: 'rgba(255,255,255,0.05)',
      walls: [
        { x: 220, y: 120, w: 36, h: 100 },
        { x: 704, y: 120, w: 36, h: 100 },
        { x: 220, y: 260, w: 36, h: 100 },
        { x: 704, y: 260, w: 36, h: 100 },
        { x: 430, y: 195, w: 100, h: 28 },
        { x: 430, y: 257, w: 100, h: 28 }
      ]
    }),
    ricochet: () => ({
      game: 'tanks',
      id: 'ricochet',
      title: 'Ricochet Arena!',
      goal: 'Shells bounce TWICE off walls! Bank shots around the bunkers!',
      tip: 'Bank shots off walls to hit tanks hiding behind cover!',
      live: true,
      bounces: 2,
      bg: '#252a38',
      grid: 'rgba(125,211,252,0.06)',
      walls: [
        { x: 185, y: 170, w: 110, h: 28 },
        { x: 665, y: 170, w: 110, h: 28 },
        { x: 185, y: 282, w: 110, h: 28 },
        { x: 665, y: 282, w: 110, h: 28 },
        { x: 466, y: 95, w: 28, h: 105 },
        { x: 466, y: 280, w: 28, h: 105 }
      ]
    }),
    desert: () => ({
      game: 'tanks',
      id: 'desert',
      title: 'Storm Showdown!',
      goal: 'Wide-open desert with a FAST shrinking storm ring. Last tank standing wins!',
      tip: 'Keep moving! A moving tank is much harder to hit than a parked one.',
      live: true,
      bounces: 1,
      fastStorm: true,
      bg: '#4b3b28',
      grid: 'rgba(255,240,200,0.06)',
      walls: [
        { x: 310, y: 165, w: 46, h: 46 },
        { x: 604, y: 165, w: 46, h: 46 },
        { x: 310, y: 269, w: 46, h: 46 },
        { x: 604, y: 269, w: 46, h: 46 }
      ]
    })
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function circleHitsRect(cx, cy, r, rect) {
    const nx = clamp(cx, rect.x, rect.x + rect.w);
    const ny = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }

  function resolveCircleRect(ent, r, rect) {
    const nx = clamp(ent.x, rect.x, rect.x + rect.w);
    const ny = clamp(ent.y, rect.y, rect.y + rect.h);
    const dx = ent.x - nx;
    const dy = ent.y - ny;
    const dSq = dx * dx + dy * dy;
    if (dSq >= r * r) return false;
    if (dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      ent.x += (dx / d) * (r - d);
      ent.y += (dy / d) * (r - d);
    } else {
      // Inside rect center fallback
      const left = ent.x - rect.x;
      const right = rect.x + rect.w - ent.x;
      const top = ent.y - rect.y;
      const bot = rect.y + rect.h - ent.y;
      const m = Math.min(left, right, top, bot);
      if (m === left) ent.x = rect.x - r;
      else if (m === right) ent.x = rect.x + rect.w + r;
      else if (m === top) ent.y = rect.y - r;
      else ent.y = rect.y + rect.h + r;
    }
    return true;
  }

  function createMatch(level, playerEntries, sfx) {
    const walls = level.walls || [];
    const maxBounces = level.bounces ?? 1;
    const tanks = [];
    const bullets = [];
    const particles = [];
    const pickups = [];
    const killFeed = []; // { text, ttl }

    // Spawn tanks evenly around a safe outer ring inside the arena
    const n = playerEntries.length;
    const spawnRx = 370;
    const spawnRy = 182;
    playerEntries.forEach((p, i) => {
      const ang = (i / Math.max(1, n)) * Math.PI * 2 + 0.25;
      let sx = W / 2 + Math.cos(ang) * spawnRx;
      let sy = H / 2 + Math.sin(ang) * spawnRy;
      const t = {
        uid: p.uid,
        name: p.name,
        avatar: p.avatar || '🙂',
        bot: !!p.bot,
        color: tankColor(p.uid),
        x: sx,
        y: sy,
        bodyAngle: Math.atan2(H / 2 - sy, W / 2 - sx),
        angle: Math.atan2(H / 2 - sy, W / 2 - sx),
        hp: 3,
        maxHp: 3,
        alive: true,
        kills: 0,
        eliminatedAt: 0,
        reload: 0.4,
        lastFireSeq: 0,
        hitFlash: 0,
        stormTick: 0,
        speedBoost: 0,
        rapidFire: 0,
        // Bot AI state
        botTurn: Math.random() * 1.5,
        botDirX: Math.cos(ang + Math.PI),
        botDirY: Math.sin(ang + Math.PI),
        botFireCd: 1.0 + Math.random() * 1.5
      };
      for (const w of walls) resolveCircleRect(t, TANK_R + 4, w);
      tanks.push(t);
    });

    const inputs = {}; // uid -> { x, y, f }
    let elapsed = 0;
    let stormR = Math.hypot(W / 2, H / 2) + 20;
    const stormMinR = 56;
    const stormShrinkSpeed = level.fastStorm ? 11.5 : 7.8;
    let pickupTimer = 5.5;
    let ended = false;
    let endHold = 0;

    function spawnBurst(x, y, color, count = 12, speed = 130) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.35 + Math.random() * 0.75);
        particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 2.5 + Math.random() * 3.5,
          color,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7
        });
      }
    }

    function fireShell(tank) {
      const cd = tank.rapidFire > 0 ? RELOAD_SEC * 0.45 : RELOAD_SEC;
      if (tank.reload > 0 || !tank.alive) return;
      tank.reload = cd;
      const bx = tank.x + Math.cos(tank.angle) * (TANK_R + 6);
      const by = tank.y + Math.sin(tank.angle) * (TANK_R + 6);
      bullets.push({
        ownerUid: tank.uid,
        ownerName: tank.name,
        color: tank.color,
        x: bx,
        y: by,
        vx: Math.cos(tank.angle) * BULLET_SPEED,
        vy: Math.sin(tank.angle) * BULLET_SPEED,
        bouncesLeft: maxBounces,
        age: 0,
        maxAge: 2.6
      });
      spawnBurst(bx, by, '#fef08a', 4, 80);
      if (sfx && sfx.thud) sfx.thud();
    }

    function damageTank(target, killerName, killerTank) {
      if (!target.alive) return;
      target.hp -= 1;
      target.hitFlash = 0.22;
      spawnBurst(target.x, target.y, '#fb923c', 10, 140);
      if (target.hp <= 0) {
        target.alive = false;
        target.eliminatedAt = elapsed;
        if (killerTank && killerTank !== target) killerTank.kills++;
        spawnBurst(target.x, target.y, target.color, 22, 190);
        spawnBurst(target.x, target.y, '#fef08a', 14, 150);
        killFeed.unshift({
          text: killerName ? `💥 ${killerName} blasted ${target.name}!` : `⛈️ ${target.name} lost to the storm!`,
          ttl: 4.0
        });
        if (killFeed.length > 4) killFeed.pop();
        if (sfx && sfx.bonk) sfx.bonk();
      } else if (sfx && sfx.tick) {
        sfx.tick();
      }
    }

    function updateBot(bot, dt) {
      bot.botTurn -= dt;
      bot.botFireCd -= dt;

      // Steer back toward center if near storm edge
      const dxC = W / 2 - bot.x;
      const dyC = H / 2 - bot.y;
      const distC = Math.hypot(dxC, dyC);
      if (distC > stormR - 48) {
        bot.botDirX = dxC / (distC || 1);
        bot.botDirY = dyC / (distC || 1);
        bot.botTurn = 0.5;
      } else if (bot.botTurn <= 0) {
        bot.botTurn = 0.7 + Math.random() * 1.1;
        const a = Math.random() * Math.PI * 2;
        bot.botDirX = Math.cos(a);
        bot.botDirY = Math.sin(a);
      }

      // Find nearest living enemy tank to aim & shoot at
      let nearest = null;
      let bestD = Infinity;
      for (const other of tanks) {
        if (!other.alive || other === bot) continue;
        const d = Math.hypot(other.x - bot.x, other.y - bot.y);
        if (d < bestD) { bestD = d; nearest = other; }
      }

      const spd = TANK_SPEED * 0.78 * (bot.speedBoost > 0 ? 1.35 : 1);
      bot.x += bot.botDirX * spd * dt;
      bot.y += bot.botDirY * spd * dt;
      bot.bodyAngle = Math.atan2(bot.botDirY, bot.botDirX);

      if (nearest && bestD < 340) {
        const desired = Math.atan2(nearest.y - bot.y, nearest.x - bot.x);
        let diff = desired - bot.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        bot.angle += diff * Math.min(1, dt * 6);
        if (bot.botFireCd <= 0 && Math.abs(diff) < 0.35) {
          bot.botFireCd = 1.05 + Math.random() * 0.9;
          fireShell(bot);
        }
      } else {
        bot.angle = Math.atan2(bot.botDirY, bot.botDirX);
      }
    }

    function setInput(uid, val) {
      if (!val) { delete inputs[uid]; return; }
      inputs[uid] = {
        x: clamp(Number(val.x) || 0, -1, 1),
        y: clamp(Number(val.y) || 0, -1, 1),
        f: Number(val.f) || 0,
        a: typeof val.a === 'number' && Number.isFinite(val.a) ? val.a : null
      };
    }

    function step(dt) {
      const safeDt = Math.min(dt, 0.05);
      elapsed += safeDt;

      // Shrink Battle Royale storm ring after 4s grace period
      if (elapsed > 4) {
        stormR = Math.max(stormMinR, stormR - stormShrinkSpeed * safeDt);
      }

      // Periodically drop a power-up crate inside the safe zone
      pickupTimer -= safeDt;
      if (pickupTimer <= 0 && pickups.length < 3) {
        pickupTimer = 7.5;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * Math.max(40, stormR - 70);
        const px = clamp(W / 2 + Math.cos(a) * r, 45, W - 45);
        const py = clamp(H / 2 + Math.sin(a) * r, 45, H - 45);
        if (!walls.some((w) => circleHitsRect(px, py, 18, w))) {
          const kinds = ['heal', 'speed', 'rapid'];
          pickups.push({ x: px, y: py, kind: kinds[Math.floor(Math.random() * kinds.length)], phase: Math.random() * 6 });
        }
      }

      // Update tanks
      let aliveCount = 0;
      for (const t of tanks) {
        if (!t.alive) continue;
        aliveCount++;
        if (t.reload > 0) t.reload = Math.max(0, t.reload - safeDt);
        if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - safeDt);
        if (t.speedBoost > 0) t.speedBoost = Math.max(0, t.speedBoost - safeDt);
        if (t.rapidFire > 0) t.rapidFire = Math.max(0, t.rapidFire - safeDt);

        if (t.bot) {
          updateBot(t, safeDt);
        } else {
          const inp = inputs[t.uid];
          if (inp) {
            const mag = Math.hypot(inp.x, inp.y);
            if (mag > 0.14) {
              const nx = inp.x / Math.max(1, mag);
              const ny = inp.y / Math.max(1, mag);
              const spd = TANK_SPEED * (t.speedBoost > 0 ? 1.38 : 1);
              t.x += nx * spd * safeDt;
              t.y += ny * spd * safeDt;
              const moveAngle = Math.atan2(ny, nx);
              let bDiff = moveAngle - t.bodyAngle;
              while (bDiff > Math.PI) bDiff -= Math.PI * 2;
              while (bDiff < -Math.PI) bDiff += Math.PI * 2;
              t.bodyAngle += bDiff * Math.min(1, safeDt * 12);

              // If no independent mouse aim is sent (single-stick mobile), turret follows drive direction
              if (inp.a === null) {
                let diff = moveAngle - t.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                t.angle += diff * Math.min(1, safeDt * 14);
              }
            }
            // Independent mouse / turret aim!
            if (inp.a !== null) {
              let diff = inp.a - t.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              t.angle += diff * Math.min(1, safeDt * 20);
            }
            if (inp.f > t.lastFireSeq) {
              t.lastFireSeq = inp.f;
              fireShell(t);
            }
          }
        }

        // Keep inside arena bounds + resolve cover walls
        t.x = clamp(t.x, TANK_R + 8, W - TANK_R - 8);
        t.y = clamp(t.y, TANK_R + 8, H - TANK_R - 8);
        for (const w of walls) resolveCircleRect(t, TANK_R, w);

        // Pickups
        for (let pi = pickups.length - 1; pi >= 0; pi--) {
          const pk = pickups[pi];
          if (Math.hypot(t.x - pk.x, t.y - pk.y) < TANK_R + 13) {
            if (pk.kind === 'heal') t.hp = Math.min(t.maxHp, t.hp + 1);
            else if (pk.kind === 'speed') t.speedBoost = 7.0;
            else if (pk.kind === 'rapid') t.rapidFire = 6.5;
            spawnBurst(pk.x, pk.y, '#4ade80', 10, 110);
            if (sfx && sfx.hit) sfx.hit();
            pickups.splice(pi, 1);
          }
        }

        // Storm ring damage
        const distCenter = Math.hypot(t.x - W / 2, t.y - H / 2);
        if (distCenter > stormR) {
          t.stormTick += safeDt;
          if (t.stormTick >= 1.6) {
            t.stormTick = 0;
            damageTank(t, null, null);
          }
        } else {
          t.stormTick = 0;
        }
      }

      // Tank-vs-tank soft pushback so tanks don't stack on top of each other
      for (let i = 0; i < tanks.length; i++) {
        const a = tanks[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < tanks.length; j++) {
          const b = tanks[j];
          if (!b.alive) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minD = TANK_R * 2;
          if (d > 0.01 && d < minD) {
            const push = (minD - d) * 0.5;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * push; a.y -= ny * push;
            b.x += nx * push; b.y += ny * push;
          }
        }
      }

      // Update bullets + wall ricochets + tank hits
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.age += safeDt;
        if (b.age >= b.maxAge) { bullets.splice(i, 1); continue; }

        const prevX = b.x;
        const prevY = b.y;
        b.x += b.vx * safeDt;
        b.y += b.vy * safeDt;

        let bounced = false;
        if (b.x < BULLET_R + 6 || b.x > W - BULLET_R - 6) {
          b.x = clamp(b.x, BULLET_R + 6, W - BULLET_R - 6);
          b.vx = -b.vx;
          bounced = true;
        }
        if (b.y < BULLET_R + 6 || b.y > H - BULLET_R - 6) {
          b.y = clamp(b.y, BULLET_R + 6, H - BULLET_R - 6);
          b.vy = -b.vy;
          bounced = true;
        }

        if (!bounced) {
          for (const w of walls) {
            if (circleHitsRect(b.x, b.y, BULLET_R, w)) {
              const hitX = prevX < w.x || prevX > w.x + w.w;
              const hitY = prevY < w.y || prevY > w.y + w.h;
              if (hitX) b.vx = -b.vx;
              if (hitY || !hitX) b.vy = -b.vy;
              b.x = prevX;
              b.y = prevY;
              bounced = true;
              break;
            }
          }
        }

        if (bounced) {
          if (b.bouncesLeft > 0) {
            b.bouncesLeft--;
            spawnBurst(b.x, b.y, '#fde047', 4, 70);
          } else {
            spawnBurst(b.x, b.y, '#fb923c', 6, 90);
            bullets.splice(i, 1);
            continue;
          }
        }

        // Check tank hits (0.16s owner grace so you don't hit yourself at the muzzle)
        let hit = false;
        for (const t of tanks) {
          if (!t.alive) continue;
          if (t.uid === b.ownerUid && b.age < 0.16) continue;
          if (Math.hypot(t.x - b.x, t.y - b.y) < TANK_R + BULLET_R) {
            const ownerTank = tanks.find((x) => x.uid === b.ownerUid) || null;
            damageTank(t, b.ownerName, ownerTank);
            bullets.splice(i, 1);
            hit = true;
            break;
          }
        }
        if (hit) continue;
      }

      // Particles & kill feed
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= safeDt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = killFeed.length - 1; i >= 0; i--) {
        killFeed[i].ttl -= safeDt;
        if (killFeed[i].ttl <= 0) killFeed.splice(i, 1);
      }

      // End condition: <= 1 tank left (when n > 1) or time limit reached
      const doneNow = (n > 1 && aliveCount <= 1) || (n === 1 && aliveCount === 0) || elapsed >= MATCH_MAX_SEC;
      if (doneNow) {
        endHold += safeDt;
        if (endHold >= 1.6) ended = true;
      }
    }

    function draw(ctx) {
      // Arena floor + tactical grid
      ctx.fillStyle = level.bg || '#2b3326';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = level.grid || 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Arena border
      ctx.strokeStyle = '#1b1b1b';
      ctx.lineWidth = 10;
      ctx.strokeRect(3, 3, W - 6, H - 6);

      // Cover bunker walls
      for (const w of walls) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(w.x + 4, w.y + 5, w.w, w.h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(w.x + 3, w.y + 3, w.w - 6, 5);
      }

      // Power-up crates
      for (const pk of pickups) {
        const pulse = 1 + Math.sin(elapsed * 5 + pk.phase) * 0.1;
        ctx.save();
        ctx.translate(pk.x, pk.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = pk.kind === 'heal' ? '#16a34a' : pk.kind === 'speed' ? '#0284c7' : '#d97706';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#fff';
        ctx.stroke();
        ctx.font = '14px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pk.kind === 'heal' ? '❤️' : pk.kind === 'speed' ? '⚡' : '🔥', 0, 1);
        ctx.restore();
      }

      // Tanks
      for (const t of tanks) {
        if (!t.alive) {
          // Scorched wreck mark
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.beginPath();
          ctx.arc(t.x, t.y, 13, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.save();
        ctx.translate(t.x, t.y);

        // Hull & treads rotated by bodyAngle
        ctx.save();
        ctx.rotate(t.bodyAngle);
        ctx.fillStyle = '#111827';
        ctx.fillRect(-16, -15, 32, 6);
        ctx.fillRect(-16, 9, 32, 6);

        ctx.fillStyle = t.hitFlash > 0 ? '#ffffff' : t.color;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-14, -11, 28, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Turret dome & barrel rotated independently by aim angle!
        ctx.rotate(t.angle);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.fillRect(4, -3.5, 19, 7);
        ctx.strokeRect(4, -3.5, 19, 7);

        ctx.fillStyle = t.hitFlash > 0 ? '#fef08a' : t.color;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Name tag + emoji + HP pips above tank
        ctx.save();
        ctx.font = '800 12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        const label = `${t.avatar} ${t.name}`;
        const tw = ctx.measureText(label).width + 10;
        ctx.fillRect(t.x - tw / 2, t.y - 34, tw, 15);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, t.x, t.y - 22);

        // 3 HP pips
        for (let h = 0; h < t.maxHp; h++) {
          ctx.fillStyle = h < t.hp ? '#4ade80' : 'rgba(255,255,255,0.22)';
          ctx.fillRect(t.x - 13 + h * 9, t.y + 19, 7, 4);
        }
        ctx.restore();
      }

      // Bullets
      for (const b of bullets) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, BULLET_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Battle Royale shrinking storm ring overlay
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.arc(W / 2, H / 2, stormR, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, stormR, 0, Math.PI * 2);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.restore();

      // Top-right live Kill Feed
      killFeed.forEach((k, idx) => {
        ctx.save();
        ctx.font = '800 13px system-ui';
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        const kw = ctx.measureText(k.text).width + 16;
        ctx.fillRect(W - kw - 12, 12 + idx * 24, kw, 20);
        ctx.fillStyle = '#fde047';
        ctx.fillText(k.text, W - 20, 26 + idx * 24);
        ctx.restore();
      });

      // Top-left Survivors & Time remaining pill
      const alive = tanks.filter((t) => t.alive).length;
      const timeLeft = Math.max(0, Math.ceil(MATCH_MAX_SEC - elapsed));
      ctx.save();
      ctx.fillStyle = 'rgba(15,23,42,0.82)';
      ctx.fillRect(12, 12, 195, 28);
      ctx.font = '900 15px system-ui';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(`🛡️ Alive: ${alive}/${tanks.length}   ⏱ ${timeLeft}s`, 20, 31);
      ctx.restore();
    }

    function getResults() {
      // Rank: surviving tanks first (by kills + hp), then eliminated tanks by survival time
      const ordered = [...tanks].sort((a, b) => {
        if (a.alive !== b.alive) return a.alive ? -1 : 1;
        if (a.alive && b.alive) return (b.kills - a.kills) || (b.hp - a.hp);
        return (b.eliminatedAt - a.eliminatedAt) || (b.kills - a.kills);
      });
      const results = {};
      const total = ordered.length;
      ordered.forEach((t, idx) => {
        const place = idx + 1;
        const basePts = place === 1 ? 1000 : Math.round(250 + ((total - place) / Math.max(1, total - 1)) * 600);
        const pts = basePts + t.kills * 150;
        results[t.uid] = {
          pts,
          place,
          kills: t.kills,
          hit: place === 1,
          end: t.alive ? 'winner' : 'blasted'
        };
      });
      return { results, champ: ordered[0] || null };
    }

    return {
      setInput,
      step,
      draw,
      getResults,
      isEnded: () => ended,
      getAliveCount: () => tanks.filter((t) => t.alive).length
    };
  }

  window.LaunchTanks = { ARENAS, tankColor, createMatch };
})();
