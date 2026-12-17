// Standalone Real-Time Battle Royale Tanks engine (Solo + 2-Player Co-op Driver/Shooter)
// Runs at 60fps on the projector (host.html) while phones/Chromebooks send lightweight
// { x, y, f, a? } controls over Firebase Realtime Database (RTDB).
(function () {
  'use strict';

  const W = 960;
  const H = 480;
  const TANK_R = 16;
  const BULLET_R = 4.5;
  const TANK_SPEED = 150;
  const BULLET_SPEED = 365;
  const RELOAD_SEC = 0.65;
  const MATCH_MAX_SEC = 80;
  const DEFAULT_COUNTDOWN_SEC = 3.0;

  const COLORS = [
    '#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
    '#14b8a6', '#e11d48', '#eab308', '#8b5cf6', '#0ea5e9'
  ];

  // Deterministic tank color by key (uid in solo, teamId in co-op)
  function tankColor(key) {
    let h = 0;
    const s = String(key || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return COLORS[h % COLORS.length];
  }

  const ARENAS = {
    bunker: () => ({
      id: 'bunker',
      title: 'Bunker Bash',
      goal: 'Drive, dodge & blast other tanks! Stay inside the shrinking storm ring!',
      tip: 'Use cover blocks to shield yourself and bounce shells around corners!',
      bounces: 1,
      bg: '#2b3326',
      grid: 'rgba(255,255,255,0.05)',
      wallFill: '#64748b',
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
      id: 'ricochet',
      title: 'Ricochet Arena',
      goal: 'Shells bounce TWICE off walls! Bank shots around the bunkers!',
      tip: 'Bank shots off walls to hit tanks hiding behind cover!',
      bounces: 2,
      bg: '#252a38',
      grid: 'rgba(125,211,252,0.06)',
      wallFill: '#475569',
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
      id: 'desert',
      title: 'Storm Showdown',
      goal: 'Wide-open desert with a FAST shrinking storm ring. Last tank standing wins!',
      tip: 'Keep moving! A moving tank is much harder to hit than a parked one.',
      bounces: 1,
      fastStorm: true,
      bg: '#4b3b28',
      grid: 'rgba(255,240,200,0.06)',
      wallFill: '#a16207',
      walls: [
        { x: 310, y: 165, w: 46, h: 46 },
        { x: 604, y: 165, w: 46, h: 46 },
        { x: 310, y: 269, w: 46, h: 46 },
        { x: 604, y: 269, w: 46, h: 46 }
      ]
    }),
    crossroads: () => ({
      id: 'crossroads',
      title: 'Crossroads Fortress',
      goal: 'Control the center fortress or flank around the corner pillars!',
      tip: 'Coordinate flanks! Shooters can cover one lane while drivers dodge the other.',
      bounces: 1,
      bg: '#243038',
      grid: 'rgba(255,255,255,0.055)',
      wallFill: '#52606d',
      walls: [
        // Central split cross
        { x: 420, y: 150, w: 120, h: 26 },
        { x: 420, y: 304, w: 120, h: 26 },
        { x: 335, y: 196, w: 26, h: 88 },
        { x: 599, y: 196, w: 26, h: 88 },
        // Outer corner cover pillars
        { x: 165, y: 115, w: 38, h: 38 },
        { x: 757, y: 115, w: 38, h: 38 },
        { x: 165, y: 327, w: 38, h: 38 },
        { x: 757, y: 327, w: 38, h: 38 }
      ]
    }),
    factory: () => ({
      id: 'factory',
      title: 'Factory Maze',
      goal: 'Tight steel corridors with DOUBLE wall bounces! Watch every angle!',
      tip: 'Don\'t get trapped in a corner when the storm ring closes in!',
      bounces: 2,
      bg: '#2c2533',
      grid: 'rgba(216,180,254,0.06)',
      wallFill: '#6b7280',
      walls: [
        { x: 195, y: 110, w: 28, h: 125 },
        { x: 195, y: 290, w: 120, h: 26 },
        { x: 737, y: 245, w: 28, h: 125 },
        { x: 645, y: 164, w: 120, h: 26 },
        { x: 390, y: 125, w: 180, h: 26 },
        { x: 390, y: 329, w: 180, h: 26 },
        { x: 467, y: 215, w: 26, h: 50 }
      ]
    })
  };

  const ARENA_LIST = Object.keys(ARENAS);

  function planArenas(rounds, pick) {
    const out = [];
    if (pick && ARENAS[pick]) {
      for (let i = 0; i < rounds; i++) out.push(ARENAS[pick]());
      return out;
    }
    const bag = [...ARENA_LIST].sort(() => Math.random() - 0.5);
    for (let i = 0; i < rounds; i++) {
      const key = bag[i % bag.length];
      out.push(ARENAS[key]());
    }
    return out;
  }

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

  function createMatch(level, crewEntries, opts, sfx) {
    const options = opts || {};
    const mode = options.mode === 'coop' ? 'coop' : 'solo';
    const walls = level.walls || [];
    const maxBounces = level.bounces ?? 1;
    const countdownTotal = typeof options.countdownSec === 'number' ? options.countdownSec : DEFAULT_COUNTDOWN_SEC;

    const tanks = [];
    const bullets = [];
    const particles = [];
    const pickups = [];
    const killFeed = [];

    // Spawn tanks evenly around a safe outer ring inside the arena
    const n = crewEntries.length;
    const spawnRx = 372;
    const spawnRy = 182;
    const startOffset = Math.random() * Math.PI * 2;
    crewEntries.forEach((c, i) => {
      const ang = (i / Math.max(1, n)) * Math.PI * 2 + startOffset;
      const sx = W / 2 + Math.cos(ang) * spawnRx;
      const sy = H / 2 + Math.sin(ang) * spawnRy;
      const faceCenter = Math.atan2(H / 2 - sy, W / 2 - sx);
      const t = {
        id: c.id,
        mode,
        driverUid: c.driverUid || null,
        driverName: c.driverName || 'Bot',
        driverAvatar: c.driverAvatar || '🤖',
        driverBot: !!c.driverBot,
        gunnerUid: c.gunnerUid || null,
        gunnerName: c.gunnerName || 'Bot',
        gunnerAvatar: c.gunnerAvatar || '🤖',
        gunnerBot: !!c.gunnerBot,
        memberUids: Array.isArray(c.memberUids) ? c.memberUids : [],
        hasHuman: !c.driverBot || !c.gunnerBot,
        displayName: c.displayName || c.driverName || 'Tank',
        color: c.color || tankColor(c.id),
        x: sx,
        y: sy,
        bodyAngle: faceCenter,
        angle: faceCenter,
        hp: 3,
        maxHp: 3,
        alive: true,
        kills: 0,
        eliminatedAt: 0,
        reload: 0.25,
        lastFireSeq: 0,
        hitFlash: 0,
        stormTick: 0,
        speedBoost: 0,
        rapidFire: 0,
        // Bot AI state
        botTurn: Math.random() * 1.5,
        botDirX: Math.cos(ang + Math.PI),
        botDirY: Math.sin(ang + Math.PI),
        botFireCd: 0.8 + Math.random() * 1.2
      };
      t.x = clamp(t.x, TANK_R + 12, W - TANK_R - 12);
      t.y = clamp(t.y, TANK_R + 12, H - TANK_R - 12);
      for (const w of walls) resolveCircleRect(t, TANK_R + 6, w);
      tanks.push(t);
    });

    const inputs = {}; // uid -> { x, y, f, a }
    let countdown = countdownTotal;
    let lastCountInt = Math.ceil(countdownTotal);
    let goBanner = 0;
    let totalTime = 0;
    let elapsed = 0;
    let stormR = Math.hypot(W / 2, H / 2) + 20;
    const stormMinR = 56;
    const stormShrinkSpeed = level.fastStorm ? 11.5 : 7.8;
    let pickupTimer = 5.5;
    let ended = false;
    let endHold = 0;

    if (countdownTotal > 0 && sfx && sfx.countdown) {
      sfx.countdown(lastCountInt);
    }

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
        ownerId: tank.id,
        ownerName: tank.displayName,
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
          text: killerName ? `💥 ${killerName} blasted ${target.displayName}!` : `⛈️ ${target.displayName} lost to the storm!`,
          ttl: 4.2
        });
        if (killFeed.length > 4) killFeed.pop();
        if (sfx && sfx.bonk) sfx.bonk();
      } else if (sfx && sfx.tick) {
        sfx.tick();
      }
    }

    function updateBotDrive(bot, dt) {
      bot.botTurn -= dt;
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

      const spd = TANK_SPEED * 0.78 * (bot.speedBoost > 0 ? 1.35 : 1);
      bot.x += bot.botDirX * spd * dt;
      bot.y += bot.botDirY * spd * dt;
      bot.bodyAngle = Math.atan2(bot.botDirY, bot.botDirX);
    }

    function updateBotGunner(bot, dt) {
      bot.botFireCd -= dt;
      let nearest = null;
      let bestD = Infinity;
      for (const other of tanks) {
        if (!other.alive || other === bot) continue;
        const d = Math.hypot(other.x - bot.x, other.y - bot.y);
        if (d < bestD) { bestD = d; nearest = other; }
      }
      if (nearest && bestD < 360) {
        const desired = Math.atan2(nearest.y - bot.y, nearest.x - bot.x);
        let diff = desired - bot.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        bot.angle += diff * Math.min(1, dt * 6.5);
        if (bot.botFireCd <= 0 && Math.abs(diff) < 0.35) {
          bot.botFireCd = 1.0 + Math.random() * 0.9;
          fireShell(bot);
        }
      } else if (bot.driverBot) {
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
      totalTime += safeDt;

      // 3-second map-load countdown so everyone can find their tank!
      if (countdown > 0) {
        countdown = Math.max(0, countdown - safeDt);
        const curInt = Math.ceil(countdown);
        if (curInt < lastCountInt && curInt > 0) {
          lastCountInt = curInt;
          if (sfx && sfx.countdown) sfx.countdown(curInt);
        }
        if (countdown === 0) {
          goBanner = 0.85;
          if (sfx && sfx.go) sfx.go();
        }
        // Allow human gunners to wiggle/aim their turret during countdown to confirm which tank is theirs,
        // while keeping hulls frozen and absorbing any early fire taps so nobody misfires.
        for (const t of tanks) {
          if (!t.gunnerBot && t.gunnerUid) {
            const gInp = inputs[t.gunnerUid];
            if (gInp) {
              if (gInp.a !== null) {
                let diff = gInp.a - t.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                t.angle += diff * Math.min(1, safeDt * 18);
              } else if (t.mode === 'coop' && Math.hypot(gInp.x, gInp.y) > 0.14) {
                const aimAng = Math.atan2(gInp.y, gInp.x);
                let diff = aimAng - t.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                t.angle += diff * Math.min(1, safeDt * 18);
              }
              if (gInp.f > t.lastFireSeq) t.lastFireSeq = gInp.f;
            }
          }
        }
        return;
      }

      if (goBanner > 0) goBanner = Math.max(0, goBanner - safeDt);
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

        let movedAngle = null;

        // 1) Hull driving (Driver)
        if (t.driverBot) {
          updateBotDrive(t, safeDt);
        } else if (t.driverUid) {
          const dInp = inputs[t.driverUid];
          if (dInp) {
            const mag = Math.hypot(dInp.x, dInp.y);
            if (mag > 0.14) {
              const nx = dInp.x / Math.max(1, mag);
              const ny = dInp.y / Math.max(1, mag);
              const spd = TANK_SPEED * (t.speedBoost > 0 ? 1.38 : 1);
              t.x += nx * spd * safeDt;
              t.y += ny * spd * safeDt;
              movedAngle = Math.atan2(ny, nx);
              let bDiff = movedAngle - t.bodyAngle;
              while (bDiff > Math.PI) bDiff -= Math.PI * 2;
              while (bDiff < -Math.PI) bDiff += Math.PI * 2;
              t.bodyAngle += bDiff * Math.min(1, safeDt * 12);
            }
          }
        }

        // 2) Turret aiming & firing (Shooter)
        if (t.gunnerBot) {
          updateBotGunner(t, safeDt);
        } else if (t.gunnerUid) {
          const gInp = inputs[t.gunnerUid];
          if (gInp) {
            if (gInp.a !== null) {
              let diff = gInp.a - t.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              t.angle += diff * Math.min(1, safeDt * 20);
            } else if (t.mode === 'coop') {
              // In co-op, shooter can also aim with stick or WASD/arrows
              const gMag = Math.hypot(gInp.x, gInp.y);
              if (gMag > 0.14) {
                const aimAng = Math.atan2(gInp.y, gInp.x);
                let diff = aimAng - t.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                t.angle += diff * Math.min(1, safeDt * 18);
              }
            } else if (movedAngle !== null) {
              // Solo single-stick fallback: turret follows hull drive direction
              let diff = movedAngle - t.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              t.angle += diff * Math.min(1, safeDt * 14);
            }

            if (gInp.f > t.lastFireSeq) {
              t.lastFireSeq = gInp.f;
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

      // Tank-vs-tank soft pushback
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

        // Tank hit check (0.16s muzzle grace)
        let hit = false;
        for (const t of tanks) {
          if (!t.alive) continue;
          if (t.id === b.ownerId && b.age < 0.16) continue;
          if (Math.hypot(t.x - b.x, t.y - b.y) < TANK_R + BULLET_R) {
            const ownerTank = tanks.find((x) => x.id === b.ownerId) || null;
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
        ctx.fillStyle = level.wallFill || '#64748b';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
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
      const inCountdown = countdown > 0;
      for (const t of tanks) {
        if (!t.alive) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.beginPath();
          ctx.arc(t.x, t.y, 13, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        // Pulsing "find yourself!" spotlight ring around human tanks during the 3-second countdown
        if (inCountdown && t.hasHuman) {
          const ping = (totalTime * 1.6) % 1;
          const ringR = TANK_R + 10 + ping * 26;
          ctx.save();
          ctx.beginPath();
          ctx.arc(t.x, t.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = t.color;
          ctx.globalAlpha = 1 - ping;
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(t.x, t.y, TANK_R + 8, 0, Math.PI * 2);
          ctx.strokeStyle = '#fef08a';
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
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

        // Turret dome & high-contrast barrel rotated independently by aim angle
        ctx.rotate(t.angle);

        // Short high-visibility aim sight line so students can instantly see turret direction on the projector
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.58)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(25, 0);
        ctx.lineTo(48, 0);
        ctx.stroke();
        ctx.restore();

        // Bright white barrel + yellow muzzle tip with bold dark outline for maximum projector contrast
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.fillRect(4, -4, 22, 8);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(20, -4, 6, 8);
        ctx.strokeRect(4, -4, 22, 8);

        // Turret dome with crisp white rim
        ctx.fillStyle = t.hitFlash > 0 ? '#fef08a' : t.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 10.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Nameplate + HP pips
        ctx.save();
        const fontSize = inCountdown && t.hasHuman ? 13 : 12;
        ctx.font = `800 ${fontSize}px system-ui`;
        ctx.textAlign = 'center';
        const label = t.mode === 'coop'
          ? `🚗 ${t.driverName} · 🎯 ${t.gunnerName}`
          : `${t.driverAvatar} ${t.driverName}`;
        const tw = ctx.measureText(label).width + 12;
        const tagY = t.y - 36;
        ctx.fillStyle = inCountdown && t.hasHuman ? 'rgba(15,23,42,0.92)' : 'rgba(0,0,0,0.68)';
        ctx.fillRect(t.x - tw / 2, tagY, tw, 17);
        if (inCountdown && t.hasHuman) {
          ctx.strokeStyle = t.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(t.x - tw / 2, tagY, tw, 17);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, t.x, tagY + 13);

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
        ctx.fillStyle = 'rgba(15,23,42,0.82)';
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
      ctx.fillStyle = 'rgba(15,23,42,0.84)';
      ctx.fillRect(12, 12, 220, 28);
      ctx.font = '900 15px system-ui';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      const unitLabel = mode === 'coop' ? 'Crews' : 'Alive';
      ctx.fillText(`🛡️ ${unitLabel}: ${alive}/${tanks.length}   ⏱ ${timeLeft}s`, 20, 31);
      ctx.restore();

      // 3-Second Map-Load Countdown Overlay ("FIND YOUR TANK!")
      if (inCountdown) {
        const num = Math.max(1, Math.ceil(countdown));
        const frac = countdown - Math.floor(countdown);
        const popScale = 1 + (1 - frac) * 0.14;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.strokeStyle = '#f2c230';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 190, H / 2 - 86, 380, 172, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = '900 18px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mode === 'coop' ? '🔍 FIND YOUR CREW TANK!' : '🔍 FIND YOUR TANK!', W / 2, H / 2 - 52);

        ctx.save();
        ctx.translate(W / 2, H / 2 + 8);
        ctx.scale(popScale, popScale);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 78px system-ui';
        ctx.fillText(String(num), 0, 0);
        ctx.restore();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 13px system-ui';
        ctx.fillText('Aim your turret to spot your tank — battle starts on GO!', W / 2, H / 2 + 64);
        ctx.restore();
      } else if (goBanner > 0) {
        const alpha = clamp(goBanner / 0.85, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(22, 163, 74, 0.9)';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 120, H / 2 - 44, 240, 88, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 54px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GO!', W / 2, H / 2 + 2);
        ctx.restore();
      }
    }

    function getResults() {
      const ordered = [...tanks].sort((a, b) => {
        if (a.alive !== b.alive) return a.alive ? -1 : 1;
        if (a.alive && b.alive) return (b.kills - a.kills) || (b.hp - a.hp);
        return (b.eliminatedAt - a.eliminatedAt) || (b.kills - a.kills);
      });
      const results = {};
      const crewResults = [];
      const total = ordered.length;
      ordered.forEach((t, idx) => {
        const place = idx + 1;
        const basePts = place === 1 ? 1000 : Math.round(250 + ((total - place) / Math.max(1, total - 1)) * 600);
        const pts = basePts + t.kills * 150;
        const entry = {
          tankId: t.id,
          place,
          pts,
          kills: t.kills,
          alive: t.alive,
          hit: place === 1,
          end: t.alive ? 'winner' : 'blasted',
          displayName: t.displayName,
          driverName: t.driverName,
          driverAvatar: t.driverAvatar,
          gunnerName: t.gunnerName,
          gunnerAvatar: t.gunnerAvatar,
          color: t.color,
          memberUids: t.memberUids
        };
        crewResults.push(entry);
        // Award every human member of this tank crew the same placement & points
        for (const uid of t.memberUids) {
          results[uid] = {
            pts,
            place,
            kills: t.kills,
            hit: place === 1,
            end: t.alive ? 'winner' : 'blasted',
            teamName: t.displayName
          };
        }
      });
      return { results, crewResults, champ: ordered[0] || null };
    }

    return {
      setInput,
      step,
      draw,
      getResults,
      isEnded: () => ended,
      isCountingDown: () => countdown > 0,
      getCountdown: () => countdown,
      getAliveCount: () => tanks.filter((t) => t.alive).length
    };
  }

  window.TankRoyaleEngine = { ARENAS, ARENA_LIST, tankColor, createMatch, planArenas };
})();
