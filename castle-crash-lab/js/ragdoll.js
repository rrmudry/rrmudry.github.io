/* Castle Crash Lab — the knight's body in a crash. This is a picture, not a measurement: CC.makeCrash() treats the cart and
   everything on it as one object, and nothing here changes a number that students read.
   The body is a set of points joined by fixed lengths, stepped at 480 Hz from first contact. The same crash always gives the
   same motion, and the frames are kept, so a replay at any speed shows exactly what happened the first time.
   The lap belt holds the hips to the cart until the cart has stopped. In a safe crash the knight braces and sits back up.
   In a dangerous one (o.limp) the knight goes limp, the helmet comes off, and the belt lets go when the crash is over. The
   knight is then thrown up and to the near side of the track, where the class can see the fall.
   Units are meters. x is measured from where the cart is at first contact, y from the scene's ground, +z is the knight's right. */
(function () {
  'use strict';
  const NOSE = 1.75, DECK = .68, HIP = 1.0, WALL_TOP = 1.6, HZ = 480, KEEP = 2, G = 10;
  // name: [x, y, z, radius, how easily it moves, how firmly the knight holds that pose]
  const PARTS = {
    hipL: [-.08, 0, -.13, .13, 1, 0], hipR: [-.08, 0, .13, .13, 1, 0], shL: [-.12, .56, -.25, .14, .6, 65], shR: [-.12, .56, .25, .14, .6, 65], neck: [-.12, .64, 0, .1, .6, 65],
    head: [-.07, .9, 0, .23, .8, 75], elbL: [.03, .3, -.38, .08, 1.2, 35], elbR: [.03, .3, .38, .08, 1.2, 35], handL: [.33, .32, -.2, .09, 1.4, 45], handR: [.33, .32, .2, .09, 1.4, 45],
    kneeL: [.4, .13, -.18, .1, 1, 420], kneeR: [.4, .13, .18, .1, 1, 420], footL: [.6, -.24, -.18, .08, 1, 700], footR: [.6, -.24, .18, .08, 1, 700],
    cape1: [-.34, .36, 0, .04, 2, 0], cape2: [-.38, .1, 0, .04, 2, 0], cape3: [-.42, -.14, 0, .04, 2, 0], helm: [-.07, .92, 0, .24, 1, 0]
  };
  const NAMES = Object.keys(PARTS), N = NAMES.length, I = {}; NAMES.forEach((n, i) => { I[n] = i; });
  const REST = NAMES.map(n => [PARTS[n][0], PARTS[n][1] + HIP, PARTS[n][2]]), R = NAMES.map(n => PARTS[n][3]), W = NAMES.map(n => PARTS[n][4]), HOLD = NAMES.map(n => PARTS[n][5]);
  const far = (a, b) => Math.hypot(REST[a][0] - REST[b][0], REST[a][1] - REST[b][1], REST[a][2] - REST[b][2]);
  const pairs = s => s.split(' ').map(p => p.split('-').map(n => I[n])), bones = pairs('hipL-hipR hipL-shL hipL-shR hipR-shL hipR-shR shL-shR shL-neck shR-neck hipL-neck hipR-neck neck-head shL-elbL elbL-handL shR-elbR elbR-handR hipL-kneeL kneeL-footL hipR-kneeR kneeR-footR neck-cape1 cape1-cape2 cape2-cape3').map(([a, b]) => [a, b, far(a, b)]);
  // Joints cannot fold flat, and limbs cannot pass through the body: these pairs never come closer than this.
  const apart = [...pairs('hipL-head hipR-head').map(p => [...p, .72]), ...pairs('shL-head shR-head').map(p => [...p, .27]), ...pairs('shL-kneeL shR-kneeR').map(p => [...p, .34]), ...pairs('head-kneeL head-kneeR').map(p => [...p, .36]),
    ...pairs('shL-handL shR-handR').map(p => [...p, .26]), ...pairs('hipL-footL hipR-footR').map(p => [...p, .36]), ...pairs('kneeL-kneeR footL-footR handL-handR').map(p => [...p, .2]), ...pairs('neck-handL neck-handR').map(p => [...p, .24])];

  function create(o) {
    const run = o.run, full = o.full || 0, depth = o.depth || 0, limp = !!o.limp, dt = 1 / HZ, frames = [];
    let asleep = false, free = false; const p = new Float64Array(N * 3), q = new Float64Array(N * 3), v = new Float64Array(N * 3); let n = 0;
    REST.forEach((r, i) => { p.set(r, i * 3); v[i * 3] = run.v0; });
    if (limp) NAMES.forEach((m, i) => { v[i * 3 + 2] = { head: .5, handR: .9, handL: -.4, elbR: .5, helm: .8, neck: .25, shR: .25 }[m] || 0; });   // a little sideways, so the fall is not flat
    const save = () => frames.push(Float32Array.from(p));
    const push = (i, axis, by, drift) => {                 // move a point out of something solid, with friction along the surface
      const k = i * 3; p[k + axis] += by; const most = Math.abs(by) * .25;
      for (let a = 0; a < 3; a++) if (a !== axis) { const slip = p[k + a] - q[k + a] - (a ? 0 : drift); p[k + a] -= Math.max(-most, Math.min(most, slip)); }
    };
    const block = (i, x0, x1, top, z, drift) => {          // a box standing on the ground: leave by the nearest face
      const k = i * 3, r = R[i], a = p[k] - (x0 - r), b = x1 + r - p[k], c = top + r - p[k + 1], d = z + r - Math.abs(p[k + 2]); if (a <= 0 || b <= 0 || c <= 0 || d <= 0) return;
      const m = Math.min(a, b, c, d); if (m === c) push(i, 1, c, drift); else if (m === a) push(i, 0, -a, drift); else if (m === b) push(i, 0, b, drift); else push(i, 2, p[k + 2] < 0 ? -d : d, drift);
    };
    function step() {
      const t = (n + 1) * dt, now = run.at(t), was = run.at(n * dt), cx = now.x, drift = now.x - was.x, held = !limp || t < run.T, most = now.v < 0 || t > run.T ? run.deep : Math.max(0, now.x), front = NOSE + Math.min(most, depth), wall = NOSE + full;
      if (limp && !free && t >= run.T) { free = true; for (let i = 0; i < N; i++) { v[i * 3 + 1] += Math.min(3.4, .5 * run.v0); v[i * 3 + 2] += 1.5; } }   // the belt lets go: up, and toward the camera
      for (let i = 0; i < N; i++) {
        const k = i * 3, h = limp ? 0 : HOLD[i], c = limp ? .2 : h ? .8 * Math.sqrt(h) : 2.5;
        for (let a = 0; a < 3; a++) { const rest = REST[i][a] + (a ? 0 : cx), vc = a || (limp && !h) ? 0 : now.v; v[k + a] += ((h ? h * (rest - p[k + a]) : a === 1 ? -G : 0) - c * (v[k + a] - vc)) * dt; q[k + a] = p[k + a]; p[k + a] += v[k + a] * dt; }
      }
      for (let it = 0; it < 4; it++) {
        const join = (a, b, L, min) => { const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.hypot(x, y, z) || 1e-9; if (min && d >= L) return; const s = (d - L) / d / (W[a] + W[b]); p[i] += x * s * W[a]; p[i + 1] += y * s * W[a]; p[i + 2] += z * s * W[a]; p[j] -= x * s * W[b]; p[j + 1] -= y * s * W[b]; p[j + 2] -= z * s * W[b]; };
        for (const [a, b, L] of bones) join(a, b, L); for (const [a, b, L] of apart) join(a, b, L, true);
        const [f, u] = chest(); for (const [a, m, b, way] of HINGES) bend(a, m, b, f, way); drape(f, u);
        if (!limp) p.set([p[I.head * 3], p[I.head * 3 + 1] + .02, p[I.head * 3 + 2]], I.helm * 3);
        if (held) for (const i of [I.hipL, I.hipR]) p.set([REST[i][0] + cx, REST[i][1], REST[i][2]], i * 3);
      }
      for (let i = 0; i < N; i++) {
        if (held && (i === I.hipL || i === I.hipR)) continue; const k = i * 3;
        block(i, cx - 1.17, cx + 1.17, DECK, .56, drift); block(i, cx - .3, cx + .16, HIP - .14, .28, drift); block(i, cx + .95, Math.max(cx + 1.2, Math.min(cx + NOSE, front)), .86, .2, drift);
        if (full && p[k + 1] < WALL_TOP + R[i]) block(i, front, wall + 5, WALL_TOP, 1, 0);
        if (p[k] > wall - R[i]) push(i, 0, wall - R[i] - p[k], 0);
        block(i, -60, wall, 0, .72, 0); if (p[k + 1] < R[i] - .4) push(i, 1, R[i] - .4 - p[k + 1], 0);   // the track, then the grass below it
      }
      let fast = 0; for (let k = 0; k < N * 3; k++) { v[k] = Math.max(-14, Math.min(14, (p[k] - q[k]) / dt)); fast = Math.max(fast, Math.abs(v[k])); }
      asleep = t > run.T + .8 && run.vf === 0 && fast < .04;
      if (++n % KEEP === 0) save();
    }
    const HINGES = [[I.hipL, I.kneeL, I.footL, 1], [I.hipR, I.kneeR, I.footR, 1], [I.shL, I.elbL, I.handL, -1], [I.shR, I.elbR, I.handR, -1]], s3 = (i, c) => p[i * 3 + c];
    function chest() {                                     // unit vectors out of the chest and up the spine
      const side = [0, 1, 2].map(c => s3(I.shR, c) - s3(I.shL, c)), up = [0, 1, 2].map(c => s3(I.neck, c) - (s3(I.hipL, c) + s3(I.hipR, c)) / 2), f = [up[1] * side[2] - up[2] * side[1], up[2] * side[0] - up[0] * side[2], up[0] * side[1] - up[1] * side[0]], unit = w => { const L = Math.hypot(...w) || 1; return w.map(c => c / L); };
      return [unit(f), unit(up)];
    }
    // Knees and elbows bend one way only: the middle joint is pushed to its proper side of the line between the ends.
    function bend(a, m, b, f, way) {
      let d = -.02; for (let c = 0; c < 3; c++) d += f[c] * way * (s3(m, c) - (s3(a, c) + s3(b, c)) / 2); if (d >= 0) return;
      for (let c = 0; c < 3; c++) { const w = f[c] * way * d; p[m * 3 + c] -= w * .5; p[a * 3 + c] += w * .25; p[b * 3 + c] += w * .25; }
    }
    // The cape may fly over the head, but it does not pass through the body.
    function drape(f, u) {
      for (const i of [I.cape1, I.cape2, I.cape3]) { let out = 0, h = 0; for (let c = 0; c < 3; c++) { const w = s3(i, c) - s3(I.neck, c); out += w * f[c]; h += w * u[c]; } if (h > 0 || h < -.75) continue; const to = out < 0 ? -.19 : .24; if (Math.abs(out) < Math.abs(to)) for (let c = 0; c < 3; c++) p[i * 3 + c] += f[c] * (to - out) * .15; }
    }
    save();
    // Every point's [x, y, z] at time t, as one flat list in the order of Ragdoll.I. The list is reused by the next call.
    const out = new Float64Array(N * 3), END = Math.min(run.T + 6, 12);
    // How far the loose helmet has turned: it tumbles in the air and rolls to a stop.
    const spin = t => 9 * (1 - Math.exp(-1.6 * Math.max(0, t)));
    return { limp, spin, pose(t) {
      if (t <= 0) { REST.forEach((r, i) => { out[i * 3] = r[0] + run.at(t).x; out[i * 3 + 1] = r[1]; out[i * 3 + 2] = r[2]; }); return out; }
      const f = Math.min(t, END) * HZ / KEEP, i = Math.floor(f), u = f - i; while (frames.length < i + 2) if (asleep) frames.push(frames[frames.length - 1]); else step(); for (let k = 0; k < N * 3; k++) out[k] = frames[i][k] + (frames[i + 1][k] - frames[i][k]) * u; return out;
    } };
  }
  // Remember the last few crashes, so the same crash is worked out once.
  const kept = new Map();
  function of(a, full) {
    const key = JSON.stringify([a.m, a.run.v0, a.run.pulse, full, a.kind ? a.depth : 0, !!a.pop]); let r = kept.get(key);
    if (!r) { r = create({ run: a.run, full, depth: a.kind ? a.depth : 0, limp: a.pop }); kept.set(key, r); if (kept.size > 8) kept.delete(kept.keys().next().value); } return r;
  }
  window.Ragdoll = { create, of, I, NAMES, REST, bones, R, NOSE };
})();
