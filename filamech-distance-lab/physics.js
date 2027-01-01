/* Robot Walk Lab: Distance & Displacement physics and rules.
   No DOM code here, so Jest can test it directly.
   1D convention: +x = East, -x = West (meters).
   2D convention: +x = East, -x = West, +y = North, -y = South (meters).
   scene.js maps math (x, y) to Three.js (x, 0, -y). */
(function (root) {
  const BOTS = ['maintenance', 'prism', 'breakwater', 'hero', 'sleek'];
  const BOT_LABELS = {
    maintenance: 'Maintenance',
    prism: 'Prism',
    breakwater: 'Breakwater',
    hero: 'Hero',
    sleek: 'Sleek'
  };
  const XMIN = -8, XMAX = 8, GMIN = -6, GMAX = 6;
  const TOL = 0.15, TOL2D = 0.2;

  const pick = (a, not) => {
    const b = not === undefined ? a : a.filter(x => x !== not);
    return b[Math.floor(Math.random() * b.length)];
  };
  const r2 = n => Math.round(n * 100) / 100;
  const r1 = n => Math.round(n * 10) / 10;

  function dir1D(dx) {
    if (Math.abs(dx) < 1e-9) return 'None';
    return dx > 0 ? 'East' : 'West';
  }

  function compass(dx, dy) {
    const ex = Math.abs(dx) > 1e-9, ey = Math.abs(dy) > 1e-9;
    if (!ex && !ey) return 'None';
    if (ex && !ey) return dx > 0 ? 'East' : 'West';
    if (!ex && ey) return dy > 0 ? 'North' : 'South';
    return (dy > 0 ? 'N' : 'S') + (dx > 0 ? 'E' : 'W');
  }

  function walk1D(legs) {
    let x = 0, distance = 0;
    const waypoints = [{ x: 0, y: 0 }];
    for (const raw of legs) {
      const leg = Number(raw) || 0;
      distance += Math.abs(leg);
      x += leg;
      waypoints.push({ x: r2(x), y: 0 });
    }
    const endX = r2(x);
    return {
      startX: 0,
      endX,
      legs: legs.map(Number),
      distance: r2(distance),
      displacement: endX,
      dispMag: r2(Math.abs(endX)),
      dir: dir1D(endX),
      waypoints
    };
  }

  function walk2D(legs) {
    let x = 0, y = 0, distance = 0;
    const waypoints = [{ x: 0, y: 0 }];
    for (const leg of legs) {
      const dx = Number(leg.dx) || 0;
      const dy = Number(leg.dy) || 0;
      distance += Math.hypot(dx, dy);
      x += dx;
      y += dy;
      waypoints.push({ x: r2(x), y: r2(y) });
    }
    const dx = r2(x), dy = r2(y);
    const displacement = r2(Math.hypot(dx, dy));
    return {
      legs: legs.map(l => ({ dx: Number(l.dx) || 0, dy: Number(l.dy) || 0 })),
      distance: r2(distance),
      dx,
      dy,
      displacement,
      endX: dx,
      endY: dy,
      compass: compass(dx, dy),
      waypoints
    };
  }

  function formatLeg1D(leg) {
    if (leg === 0) return '0 m';
    return `${Math.abs(leg)}\u00a0m ${leg > 0 ? 'E' : 'W'}`;
  }

  function formatLegs1D(legs) {
    return legs.map(formatLeg1D).join(', then ');
  }

  function formatLeg2D(l) {
    const parts = [];
    if (l.dx) parts.push(`${Math.abs(l.dx)}\u00a0m ${l.dx > 0 ? 'E' : 'W'}`);
    if (l.dy) parts.push(`${Math.abs(l.dy)}\u00a0m ${l.dy > 0 ? 'N' : 'S'}`);
    return parts.join(', ') || '0 m';
  }

  function formatLegs2D(legs) {
    return legs.map(formatLeg2D).join(' → ');
  }

  function formatDisp1D(disp) {
    const mag = r2(Math.abs(disp));
    if (mag < 1e-9) return '0\u00a0m';
    return `${mag}\u00a0m ${disp > 0 ? 'East' : 'West'}`;
  }

  /* Diagnostic checker for 1D readings.
     typedDir should be 'East', 'West', or 'None' (ignored if actual displacement is 0). */
  function check1D(typedDist, typedDisp, typedDir, actual) {
    if (!Number.isFinite(typedDist) || !Number.isFinite(typedDisp)) {
      return { ok: false, distOk: false, dispOk: false, dirOk: false, hint: 'Type a number in both boxes first.' };
    }
    const dist = Math.abs(typedDist);
    const dispMag = Math.abs(typedDisp);
    const distOk = Math.abs(dist - actual.distance) <= TOL;
    const dispOk = Math.abs(dispMag - actual.dispMag) <= TOL;
    const isZero = actual.dispMag < 1e-9;
    const dirOk = isZero || typedDir === actual.dir;

    if (distOk && dispOk && dirOk) {
      return { ok: true, distOk: true, dispOk: true, dirOk: true, hint: '' };
    }

    // Catch classic misconception: swapped distance and displacement
    if (!distOk && !dispOk &&
        Math.abs(dist - actual.dispMag) <= TOL &&
        Math.abs(dispMag - actual.distance) <= TOL) {
      return {
        ok: false, distOk: false, dispOk: false, dirOk,
        hint: 'Those two are swapped. Distance is the full blue path walked. Displacement is the straight orange arrow from 0 m to the finish.'
      };
    }

    // Catch entering total distance for displacement on a turn-around
    if (distOk && !dispOk && Math.abs(dispMag - actual.distance) <= TOL && actual.distance !== actual.dispMag) {
      return {
        ok: false, distOk: true, dispOk: false, dirOk,
        hint: 'That is the total distance, not displacement. For displacement, look only at where the robot stopped relative to 0 m.'
      };
    }

    // Catch right displacement size, wrong direction
    if (distOk && dispOk && !dirOk) {
      return {
        ok: false, distOk: true, dispOk: true, dirOk: false,
        hint: 'Both numbers match, but check the direction of the orange arrow from 0 m (East + or West −).'
      };
    }

    if (!distOk && dispOk && dirOk) {
      const how = typedDist < actual.distance ? 'too low' : 'too high';
      return {
        ok: false, distOk: false, dispOk: true, dirOk: true,
        hint: `Your displacement is right, but your distance is ${how}. Add the length of every leg the robot walked (no minus signs).`
      };
    }

    if (distOk && !dispOk) {
      return {
        ok: false, distOk: true, dispOk: false, dirOk,
        hint: isZero
          ? 'Your distance is right! Now look at where the robot finished: it returned right back to 0 m.'
          : 'Your distance is right! Now read the meter mark under the robot’s feet relative to 0 m for displacement.'
      };
    }

    return {
      ok: false, distOk, dispOk, dirOk,
      hint: 'Distance adds the length of every blue leg. Displacement is just Start (0 m) straight to Finish.'
    };
  }

  /* Diagnostic checker for 2D readings. */
  function check2D(typedDist, typedDisp, actual, tier = 'standard') {
    if (!Number.isFinite(typedDist) || !Number.isFinite(typedDisp)) {
      return { ok: false, distOk: false, dispOk: false, hint: 'Type a number in both boxes first.' };
    }
    const distOk = Math.abs(typedDist - actual.distance) <= TOL;
    const dispOk = Math.abs(typedDisp - actual.displacement) <= TOL2D;
    if (distOk && dispOk) return { ok: true, distOk: true, dispOk: true, hint: '' };

    if (!distOk && !dispOk &&
        Math.abs(typedDist - actual.displacement) <= TOL2D &&
        Math.abs(typedDisp - actual.distance) <= TOL) {
      return {
        ok: false, distOk: false, dispOk: false,
        hint: 'Those two are swapped. Distance adds every blue leg walked. Displacement is the straight orange arrow from START to FINISH.'
      };
    }
    if (distOk && !dispOk && actual.displacement === 0) {
      return {
        ok: false, distOk: true, dispOk: false,
        hint: 'Your distance is right! Because the robot finished back at START (0, 0), the displacement is 0 m.'
      };
    }
    if (distOk && !dispOk) {
      const hint = actual.dx !== 0 && actual.dy !== 0
        ? (tier === 'honors'
            ? 'Your distance is right! For the straight orange diagonal, use a² + b² = c² with the East/West and North/South gaps from START.'
            : 'Your distance is right! Drag the orange measuring crosshair from START onto the robot and read the CAD dimension.')
        : 'Your distance is right! Look at the straight orange arrow from (0, 0) to the robot and count grid squares.';
      return { ok: false, distOk: true, dispOk: false, hint };
    }
    if (!distOk && dispOk) {
      return {
        ok: false, distOk: false, dispOk: true,
        hint: 'Your displacement is right! For distance, add the length of every single leg along the blue path.'
      };
    }
    return {
      ok: false, distOk: false, dispOk: false,
      hint: tier === 'honors'
        ? 'Count every grid square along the blue path for distance, then find the straight orange shortcut from START to FINISH.'
        : 'Count every blue square for distance, then drag the orange measuring crosshair onto the robot to read the CAD dimension.'
    };
  }

  /* Step 0 distance-only check (teaches distance before displacement) */
  function checkDistOnly(typedDist, actual) {
    if (!Number.isFinite(typedDist)) {
      return { ok: false, hint: 'Type a number in meters.' };
    }
    if (typedDist < 0) {
      return { ok: false, hint: 'Distance is never negative. Count total meters walked.' };
    }
    if (Math.abs(typedDist - actual.distance) <= TOL) {
      return { ok: true, hint: '' };
    }
    if (actual.legs.length > 1 && Math.abs(typedDist - actual.dispMag) <= TOL) {
      return { ok: false, hint: 'You subtracted the turn-around! Distance ADDS every leg, even when turning back.' };
    }
    const how = typedDist < actual.distance ? 'too low' : 'too high';
    return { ok: false, hint: `Slightly ${how}. Add every blue segment from START to the robot.` };
  }

  /* Curated pools for concise introductory flow */
  const STEP0_A_TARGET = 5;            // 5 m East (student sets slider)
  const STEP0_B_WALK = [4, -2];        // distance 6 m (turns add to distance!)
  const PRED_WALK = [6, -2];           // distance 8 m, displacement +4 m East

  const TURNAROUND_POOLS = {
    zero: [[4, -4], [5, -5], [6, -6], [7, -7]],
    overshoot: [[3, -7], [2, -6], [3, -8], [4, -7]]
  };

  function dealTurnarounds() {
    return [
      pick(TURNAROUND_POOLS.zero),
      pick(TURNAROUND_POOLS.overshoot)
    ];
  }

  const GRID_2D_POOLS = {
    tri: [
      [{ dx: 3, dy: 0 }, { dx: 0, dy: 4 }],
      [{ dx: 4, dy: 0 }, { dx: 0, dy: 3 }],
      [{ dx: -3, dy: 0 }, { dx: 0, dy: 4 }],
      [{ dx: 0, dy: 3 }, { dx: 4, dy: 0 }]
    ],
    uPath: [
      [{ dx: 4, dy: 0 }, { dx: 0, dy: 3 }, { dx: -4, dy: 0 }],
      [{ dx: 3, dy: 0 }, { dx: 0, dy: 4 }, { dx: -3, dy: 0 }],
      [{ dx: -5, dy: 0 }, { dx: 0, dy: 4 }, { dx: 5, dy: 0 }],
      [{ dx: 0, dy: 4 }, { dx: 3, dy: 0 }, { dx: 0, dy: -4 }]
    ],
    rect: [
      [{ dx: 3, dy: 0 }, { dx: 0, dy: 3 }, { dx: -3, dy: 0 }, { dx: 0, dy: -3 }],
      [{ dx: 4, dy: 0 }, { dx: 0, dy: 2 }, { dx: -4, dy: 0 }, { dx: 0, dy: -2 }],
      [{ dx: -3, dy: 0 }, { dx: 0, dy: 4 }, { dx: 3, dy: 0 }, { dx: 0, dy: -4 }]
    ]
  };

  function deal2DTrials() {
    return [
      pick(GRID_2D_POOLS.tri),
      pick(GRID_2D_POOLS.uPath),
      pick(GRID_2D_POOLS.rect)
    ];
  }

  /* Step 4 Missions: 2-leg 1D walks where both legs are non-zero integers in [-7, 7].
     Every mission satisfies |disp| < dist, (dist + disp) even, and stays inside [-8, 8]. */
  const MISSION_POOL = [
    { targetDisp: 2, targetDist: 8 },
    { targetDisp: -2, targetDist: 8 },
    { targetDisp: 0, targetDist: 10 },
    { targetDisp: 0, targetDist: 8 },
    { targetDisp: 4, targetDist: 8 },
    { targetDisp: -4, targetDist: 8 },
    { targetDisp: 3, targetDist: 9 },
    { targetDisp: -3, targetDist: 9 },
    { targetDisp: 2, targetDist: 10 },
    { targetDisp: -2, targetDist: 10 },
    { targetDisp: 4, targetDist: 10 },
    { targetDisp: -4, targetDist: 10 },
    { targetDisp: 1, targetDist: 9 },
    { targetDisp: -1, targetDist: 9 },
    { targetDisp: 0, targetDist: 12 },
    { targetDisp: 2, targetDist: 12 }
  ];

  function dealMission(exclude) {
    const ok = MISSION_POOL.filter(m => !exclude || m.targetDisp !== exclude.targetDisp || m.targetDist !== exclude.targetDist);
    return { ...pick(ok) };
  }

  function checkMission(mission, leg1, leg2) {
    const l1 = Number(leg1) || 0, l2 = Number(leg2) || 0;
    const w = walk1D([l1, l2]);
    if (l1 === 0 || l2 === 0) {
      return { ok: false, walk: w, hint: 'Both legs must be non-zero so the robot takes two steps.' };
    }
    if (Math.abs(l1) > 7 || Math.abs(l2) > 7 || Math.abs(w.endX) > XMAX) {
      return { ok: false, walk: w, hint: 'Keep the robot on the −8 m to +8 m track.' };
    }
    const distOk = w.distance === mission.targetDist;
    const dispOk = w.displacement === mission.targetDisp;
    if (distOk && dispOk) return { ok: true, walk: w, hint: '' };
    if (dispOk && !distOk) {
      const need = w.distance < mission.targetDist ? 'farther' : 'less far';
      return {
        ok: false, walk: w,
        hint: `You finished at the right spot (${formatDisp1D(w.displacement)}), but your distance was ${w.distance} m instead of ${mission.targetDist} m. Walk ${need} out and back.`
      };
    }
    if (distOk && !dispOk) {
      return {
        ok: false, walk: w,
        hint: `Your distance is right (${w.distance} m), but you finished at ${formatDisp1D(w.displacement)} instead of ${formatDisp1D(mission.targetDisp)}.`
      };
    }
    return {
      ok: false, walk: w,
      hint: `You walked ${w.distance} m and finished at ${formatDisp1D(w.displacement)}. Aim for distance ${mission.targetDist} m and finish at ${formatDisp1D(mission.targetDisp)}.`
    };
  }

  /* Validate Step 2 Build-a-Walk challenges */
  function checkBuild(kind, leg1, leg2) {
    const l1 = Number(leg1) || 0, l2 = Number(leg2) || 0;
    const w = walk1D([l1, l2]);
    if (l1 === 0 || l2 === 0) {
      return { ok: false, walk: w, hint: 'Use two non-zero legs so the robot actually makes two moves.' };
    }
    if (Math.abs(l1) > 7 || Math.abs(l2) > 7 || Math.abs(w.endX) > XMAX) {
      return { ok: false, walk: w, hint: 'Keep the robot on the −8 m to +8 m track.' };
    }
    if (kind === 'zero') {
      if (w.displacement === 0 && w.distance >= 6) return { ok: true, walk: w, hint: '' };
      if (w.displacement !== 0) {
        return { ok: false, walk: w, hint: 'The robot did not finish back at 0 m. Leg 2 needs to undo Leg 1.' };
      }
      return { ok: false, walk: w, hint: `Good return to 0 m, but walk at least 6 m total (you walked ${w.distance} m).` };
    }
    // kind === 'equal'
    if (w.distance === w.dispMag && w.distance >= 6) return { ok: true, walk: w, hint: '' };
    if (w.distance !== w.dispMag) {
      return { ok: false, walk: w, hint: 'When the robot turns around, distance becomes bigger than displacement. Try sending both legs the same direction.' };
    }
    return { ok: false, walk: w, hint: `Great match, but walk at least 6 m total (you walked ${w.distance} m).` };
  }

  root.DD = {
    BOTS, BOT_LABELS, XMIN, XMAX, GMIN, GMAX, TOL, TOL2D,
    STEP0_A_TARGET, STEP0_B_WALK,
    PRED_WALK, TURNAROUND_POOLS, GRID_2D_POOLS, MISSION_POOL,
    pick, r1, r2, dir1D, compass,
    walk1D, walk2D,
    formatLeg1D, formatLegs1D, formatLeg2D, formatLegs2D, formatDisp1D,
    checkDistOnly, check1D, check2D, checkBuild, checkMission,
    dealTurnarounds, deal2DTrials, dealMission
  };
  if (typeof module !== 'undefined') module.exports = root.DD;
})(typeof window !== 'undefined' ? window : globalThis);
