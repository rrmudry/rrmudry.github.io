/* Castle Crash Lab — the knight's body in a crash. This is a picture, not a measurement: CC.makeCrash() treats the cart and
   everything on it as one object, and nothing here changes a number that students read.
   The body is ten solid pieces (torso, head, and an upper and lower piece for each arm and leg) held together by joints with
   human limits: knees and elbows are hinges, and hips, shoulders and neck turn only so far. Each piece carries spheres that
   fill its armor, so it is the armor that meets the wall, the barrier, the cart and the ground, not only the joints.
   It is stepped at a fixed rate from first contact, and the frames are kept, so every replay shows the same motion.
   The lap belt holds the hips to the cart until the cart has stopped. In a safe crash the knight braces and sits back up.
   In a dangerous one (o.limp) the knight goes limp and the belt lets go when the crash is over. The knight is thrown up and to
   the near side of the track, where the class can see the fall, and the helmet comes off when it hits something.
   Units are meters. x is measured from where the cart is at first contact, y from the scene's ground, +z is the knight's right. */
(function () {
  'use strict';
  const NOSE = 1.75, HIP = 1.0, DECK = .68, HZ = 480, KEEP = 4, G = 10, DT = 1 / HZ;
  // ---------- Vectors and quaternions as plain arrays ----------
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.sqrt(dot(a, a)), scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => scale(a, 1 / (len(a) || 1)), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const inv = q => [-q[0], -q[1], -q[2], q[3]], turn = (q, v) => { const t = scale(cross(q, v), 2); return add(add(v, t, q[3]), cross(q, t)); }, back = (q, v) => turn(inv(q), v), norm = q => { const L = Math.hypot(q[0], q[1], q[2], q[3]); return [q[0] / L, q[1] / L, q[2] / L, q[3] / L]; };
  function facing(y, z) {                                  // the rotation whose +y runs along a limb and whose +z is as close to z as it can be
    const Y = unit(y), X = unit(cross(Y, z)), Z = cross(X, Y), m = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]], w = Math.sqrt(Math.max(0, 1 + m[0] + m[4] + m[8])) / 2;
    if (w > .1) return norm([(m[7] - m[5]) / 4 / w, (m[2] - m[6]) / 4 / w, (m[3] - m[1]) / 4 / w, w]);
    const i = m[0] > m[4] && m[0] > m[8] ? 0 : m[4] > m[8] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, at = (r, c) => m[r * 3 + c], s = 2 * Math.sqrt(1 + at(i, i) - at(j, j) - at(k, k)), q = [0, 0, 0, 0];
    q[i] = s / 4; q[j] = (at(j, i) + at(i, j)) / s; q[k] = (at(k, i) + at(i, k)) / s; q[3] = (at(k, j) - at(j, k)) / s; return norm(q);
  }

  // ---------- The seated pose: hands on the knees. Measured from the middle of the hips. ----------
  const J = { hip: [-.08, 0, 0], neck: [-.12, .64, 0], head: [-.07, .9, 0] }; [['L', -1], ['R', 1]].forEach(([n, s]) => Object.assign(J, { ['hip' + n]: [-.06, 0, .13 * s], ['sh' + n]: [-.12, .54, .27 * s], ['elb' + n]: [-.03, .25, .4 * s], ['hand' + n]: [.27, .27, .24 * s], ['knee' + n]: [.4, .1, .19 * s], ['foot' + n]: [.58, -.25, .19 * s] }));
  Object.keys(J).forEach(k => { J[k] = [J[k][0], J[k][1] + HIP, J[k][2]]; });
  // Each piece: the joint it starts at, the joint it runs to, mass, thickness, how firmly a braced knight holds it, and spheres [x, y, z, r].
  // In a piece, +y runs from its first joint to its second, and +z is the knight's right. So +x is the front
  // of the torso and head, but the back of a leg that points down: toes are at -x.
  const P = [], piece = (name, from, to, axis, mass, thick, hold, balls) => { const y = add(J[to], J[from], -1), L = len(y); P.push({ name, o: J[from], q: facing(y, axis), L, mass, thick, hold, balls: balls(L) }); };
  piece('torso', 'hip', 'neck', [0, 0, 1], 30, .24, 160, () => [[.015, .4, 0, .275], [0, .16, -.05, .2], [0, .16, .05, .2], [.02, -.01, -.09, .22], [.02, -.01, .09, .22]]);
  P.push({ name: 'head', o: J.head, q: [0, 0, 0, 1], L: 0, mass: 6, thick: .22, hold: 120, balls: [[0, -.02, 0, .27], [-.04, .3, 0, .12], [-.27, .13, 0, .1]] });
  for (const s of ['L', 'R']) {
    const bendAxis = (a, b, c) => { const n = unit(cross(add(J[b + s], J[a + s], -1), add(J[c + s], J[b + s], -1))); return n[2] < 0 ? scale(n, -1) : n; }, arm = bendAxis('sh', 'elb', 'hand'), leg = bendAxis('hip', 'knee', 'foot');
    piece('upper' + s, 'sh' + s, 'elb' + s, arm, 4, .12, 90, L => [[0, .03, 0, .165], [0, L * .6, 0, .1], [0, L, 0, .1]]);
    piece('fore' + s, 'elb' + s, 'hand' + s, arm, 3, .12, 90, L => [[0, L * .42, 0, .095], [0, L * .72, 0, .12], [.01, L + .03, 0, .1]]);
    piece('thigh' + s, 'hip' + s, 'knee' + s, leg, 9, .14, 800, L => [[.01, L * .36, 0, .15], [0, L * .7, 0, .13], [0, L, 0, .125]]);
    piece('shin' + s, 'knee' + s, 'foot' + s, leg, 5, .13, 800, L => [[0, L * .5, 0, .115], [-.02, L + .01, 0, .095], [-.2, L + .02, 0, .08]]);
  }
  P.push({ name: 'helm', o: add(J.head, [0, .02, 0]), q: [0, 0, 0, 1], L: 0, mass: 2, thick: .24, hold: 0, balls: [[0, -.04, 0, .265], [-.04, .28, 0, .12], [-.27, .13, 0, .1]] });
  const B = {}; P.forEach((b, i) => { b.i = i; B[b.name] = i; b.c = [0, b.L / 2, 0]; b.x = add(b.o, turn(b.q, b.c)); const r2 = Math.max(.1, b.thick) ** 2, side = b.mass * (b.L * b.L / 12 + r2 * .4), along = b.mass * r2 * .5; b.im = 1 / b.mass; b.ii = [1 / side, 1 / along, 1 / side]; });
  const HEAD = B.head, HELM = B.helm, BARE = [[0, -.02, 0, .19]], local = (i, w) => back(P[i].q, add(w, P[i].x, -1));

  // ---------- Joints ----------
  // hinge: [least, most] angle about +z. Others: how far the piece may swing from `aim` (in the parent) and twist about itself.
  const joints = []; const link = (a, b, at, o) => { const A = B[a], C = B[b]; joints.push(Object.assign({ a: A, b: C, ra: local(A, J[at]), rb: local(C, J[at]) }, o)); };
  link('torso', 'head', 'neck', { aim: [0, 1, 0], swing: .6, twist: .7 });
  for (const [s, z] of [['L', -1], ['R', 1]]) {
    link('torso', 'upper' + s, 'sh' + s, { aim: unit([.62, -.62, .42 * z]), swing: 1.35, twist: .7 }); link('upper' + s, 'fore' + s, 'elb' + s, { hinge: [.12, 2.2] });
    link('torso', 'thigh' + s, 'hip' + s, { aim: unit([.8, -.6, .1 * z]), swing: .95, twist: .3 }); link('thigh' + s, 'shin' + s, 'knee' + s, { hinge: [-2.1, -.06] });
  }
  joints.forEach(j => { if (j.hinge) return; const z = back(P[j.a].q, turn(P[j.b].q, [0, 0, 1])); j.za = unit(add(z, j.aim, -dot(z, j.aim))); });
  // Pieces that are not joined push each other apart. Spheres that already touch in the seated pose only have to keep that distance.
  const near = [], joined = (a, b) => joints.some(j => (j.a === a && j.b === b) || (j.a === b && j.b === a));
  P.forEach((a, i) => P.forEach((b, k) => { if (k <= i || i === HELM || k === HELM || joined(i, k)) return; const pair = []; near.push([i, k, (a.L + b.L) / 2 + .62, pair]); a.balls.forEach((s, m) => b.balls.forEach((t, n) => { if ((i === HEAD && m) || (k === HEAD && n)) return; const d = len(add(add(b.o, turn(b.q, t)), add(a.o, turn(a.q, s)), -1)); pair.push([m, n, Math.min(s[3] + t[3], d)]); })); }));
  const CAPE = [[-.33, 1.46, 0], [-.36, 1.31, 0], [-.385, 1.16, 0], [-.4, 1.01, 0], [-.41, .86, 0]], CLASP = local(B.torso, [-.27, 1.58, 0]), CAPE_L = CAPE.map((c, i) => len(add(i ? CAPE[i - 1] : [-.27, 1.58, 0], c, -1)));
  const SIZE = (P.length * 7) + CAPE.length * 3;

  function create(o) {
    const run = o.run, full = o.full || 0, depth = o.depth || 0, load = o.blocks || 0, limp = !!o.limp, frames = [];
    const S = P.map(b => ({ x: b.x.slice(), q: b.q.slice(), v: [run.v0, 0, 0], w: [0, 0, 0], im: b.im, ii: b.ii, balls: b.balls.map(s => [...add(s, b.c, -1), s[3]]) })), cape = CAPE.map(c => ({ x: c.slice(), v: [run.v0, 0, 0] }));
    let n = 0, free = false, helmOn = true, asleep = false;
    if (limp) { S[B.torso].w = [0, .5, 0]; S[B.upperR].w = [.8, 0, 0]; S[HEAD].w = [.4, .5, 0]; }   // a little sideways, so the fall is not flat
    const save = () => { const f = new Float32Array(SIZE); S.forEach((s, i) => { f.set(add(s.x, turn(s.q, P[i].c), -1), i * 7); f.set(s.q, i * 7 + 3); }); cape.forEach((c, i) => f.set(c.x, P.length * 7 + i * 3)); frames.push(f); };
    const spinBy = (s, r) => { const L = len(r); if (L > .4) r = scale(r, .4 / L); const d = mul([r[0], r[1], r[2], 0], s.q); s.q = norm([s.q[0] + d[0] / 2, s.q[1] + d[1] / 2, s.q[2] + d[2] / 2, s.q[3] + d[3] / 2]); };
    const give = (s, r) => { const l = back(s.q, r); return turn(s.q, [l[0] * s.ii[0], l[1] * s.ii[1], l[2] * s.ii[2]]); };                      // inverse inertia × r
    const ease = (s, r, d) => { const c = cross(r, d); return s.im + dot(c, give(s, c)); };                                                   // how easily a point moves along d
    // Move point rb of piece b by c, and point ra of piece a the other way, each by its share. Either piece may be null (the world).
    function shift(a, ra, b, rb, c) { const L = len(c); if (L < 1e-9) return; const d = scale(c, 1 / L), p = scale(d, L / ((a ? ease(a, ra, d) : 0) + (b ? ease(b, rb, d) : 0))); if (b) { b.x = add(b.x, p, b.im); spinBy(b, give(b, cross(rb, p))); } if (a) { a.x = add(a.x, p, -a.im); spinBy(a, scale(give(a, cross(ra, p)), -1)); } }
    function twist(a, b, r) { const L = len(r); if (L < 1e-7) return; const d = scale(r, 1 / L), wa = a ? dot(d, give(a, d)) : 0, wb = dot(d, give(b, d)), k = L / (wa + wb); spinBy(b, scale(give(b, d), k)); if (a) spinBy(a, scale(give(a, d), -k)); }
    // Keep the signed angle from d1 to d2 about the axis inside [lo, hi] by turning piece b (and a the other way).
    function limit(a, b, axis, d1, d2, lo, hi) { const g = Math.atan2(dot(cross(d1, d2), axis), dot(d1, d2)), want = clamp(g, lo, hi); if (g !== want) twist(a, b, scale(axis, want - g)); }
    function hold(j) {
      const a = S[j.a], b = S[j.b];
      if (j.hinge) { const za = turn(a.q, [0, 0, 1]), zb = turn(b.q, [0, 0, 1]); twist(a, b, cross(zb, za)); limit(a, b, unit(turn(a.q, [0, 0, 1])), turn(a.q, [0, 1, 0]), turn(b.q, [0, 1, 0]), j.hinge[0], j.hinge[1]); }
      else {
        const aim = turn(a.q, j.aim), y = turn(b.q, [0, 1, 0]), axis = cross(aim, y); if (len(axis) > 1e-5) limit(a, b, unit(axis), aim, y, -j.swing, j.swing);
        const m = add(turn(a.q, j.aim), turn(b.q, [0, 1, 0])); if (len(m) > .2) { const u = unit(m), za = turn(a.q, j.za), zb = turn(b.q, [0, 0, 1]); limit(a, b, u, unit(add(za, u, -dot(za, u))), unit(add(zb, u, -dot(zb, u))), -j.twist, j.twist); }
      }
      const ra = turn(a.q, j.ra), rb = turn(b.q, j.rb); shift(a, ra, b, rb, add(add(a.x, ra), add(b.x, rb), -1));
    }
    // The solid things a sphere can meet: [x0, x1, y0, y1, z0, z1, moves with the cart]
    function solids(cx, front, wall, broke) {
      const list = [[wall - .1, wall + 6, -2, 12, -4, 1.45, 0], [-60, wall, -.5, 0, -.74, .74, 0], [-60, wall + 6, -3, -.42, -9, 9, 0]];
      if (full) list.push([front, wall, 0, 1.62, -.96, .96, 0]);
      list.push([cx - 1.17, cx + 1.17, .3, DECK, -.57, .57, 1], [cx + .94, cx + 1.26, DECK, .87, -.26, .26, 1]);
      if (free) { list.push([cx - .3, cx + .19, DECK, .9, -.31, .31, 1], [cx - .37, cx - .27, DECK, 1.2, -.31, .31, 1], [cx + 1.26, cx + NOSE - broke, .5, .82, -.18, .18, 1]);
        if (load) list.push([cx - 1.06, cx - .54, DECK, DECK + .32 * Math.min(3, load), load > 3 ? -.49 : .05, .49, 1]); }
      return list;
    }
    function meet(s, ball, box, was, drift) {              // push one sphere out of one box, with friction. Returns true if they touched.
      const r = turn(s.q, ball), c = add(s.x, r), R = ball[3]; if (c[0] < box[0] - R || c[0] > box[1] + R || c[1] < box[2] - R || c[1] > box[3] + R || c[2] < box[4] - R || c[2] > box[5] + R) return false;
      const e = [clamp(c[0], box[0], box[1]), clamp(c[1], box[2], box[3]), clamp(c[2], box[4], box[5])]; let d = add(c, e, -1), L = len(d), deep;
      if (L > 1e-6) { deep = R - L; if (deep <= 0) return false; d = scale(d, 1 / L); }
      else { const f = [c[0] - box[0], box[1] - c[0], c[1] - box[2], box[3] - c[1], c[2] - box[4], box[5] - c[2]], k = f.indexOf(Math.min(...f)); d = [0, 0, 0]; d[k >> 1] = k % 2 ? 1 : -1; deep = f[k] + R; }
      const old = add(add(add(was.x, turn(was.q, ball)), c, -1), [box[6] * drift, 0, 0]), by = clamp(dot(old, d) + 1e-4, 0, deep), rc = add(r, d, -R); shift(null, null, s, rc, scale(d, by));
      const rest = Math.min(deep - by, .0007); if (rest > 0) { s.x = add(s.x, d, rest); was.x = add(was.x, d, rest); }                                                  // an overlap that was already there is eased out without adding speed
      const now = add(s.x, turn(s.q, back(was.q, turn(was.q, ball)))), then = add(was.x, turn(was.q, ball)), slip = add(add(now, then, -1), [box[6] * drift, 0, 0], -1), along = add(slip, d, -dot(slip, d)), A = len(along);
      if (A > 1e-9) shift(null, null, s, rc, scale(along, -Math.min(1, .45 * by / A))); return true;
    }
    function step() {
      const t = (n + 1) * DT, now = run.at(t), was = run.at(n * DT), cx = now.x, drift = now.x - was.x, held = !limp || t < run.T, most = now.v < 0 || t > run.T ? run.deep : Math.max(0, now.x), front = NOSE + Math.min(most, depth), wall = NOSE + full, broke = clamp(most - depth, 0, .42);
      if (!held && !free) { free = true; const up = Math.min(2.4, .36 * run.v0); for (const s of S) { s.v[1] += up; s.v[2] += 1.3; } }                                 // the belt lets go
      const calm = limp ? .3 + 14 * clamp((t - run.T - 1.3) / .6, 0, 1) : 0, prev = S.map(s => ({ x: s.x, q: s.q }));
      if (limp) for (const j of joints) { const a = S[j.a], b = S[j.b], d = add(b.w, a.w, -1), k = 7 * DT, m = P[j.a].mass + P[j.b].mass; a.w = add(a.w, d, k * P[j.b].mass / m); b.w = add(b.w, d, -k * P[j.a].mass / m); }   // stiff straps at the joints
      S.forEach((s, i) => {
        if (i === HELM && helmOn) return; const h = limp ? 0 : P[i].hold;
        if (h) { let e = mul(P[i].q, inv(s.q)); if (e[3] < 0) e = scale(e, -1).concat(-e[3]); for (let c = 0; c < 3; c++) s.w[c] += (h * 2 * e[c] - .95 * Math.sqrt(h) * s.w[c]) * DT; } else { s.v[1] -= G * DT; const k = 1 - calm * DT; s.v = scale(s.v, calm > 1 ? k : 1); s.w = scale(s.w, k); }
        s.x = add(s.x, s.v, DT); spinBy(s, scale(s.w, DT));
      });
      const things = solids(cx, front, wall, broke), hip = back(P[B.torso].q, add(J.hip, P[B.torso].x, -1)), belt = [J.hip[0] + cx, J.hip[1], 0];
      for (let it = 0; it < 3; it++) {
        for (const j of joints) hold(j);
        if (held) { const T = S[B.torso]; twist(null, T, cross(turn(T.q, [0, 0, 1]), [0, 0, 1])); limit(null, T, [0, 0, 1], [0, 1, 0], turn(T.q, [0, 1, 0]), -1.25, .2); const r = turn(T.q, hip); shift(null, null, T, r, add(belt, add(T.x, r), -1)); }
        for (const [a, b, reach, pair] of near) {
          const A = S[a], C = S[b], dx = C.x[0] - A.x[0], dy = C.x[1] - A.x[1], dz = C.x[2] - A.x[2]; if (dx * dx + dy * dy + dz * dz > reach * reach) continue; const us = A.balls.map(v => turn(A.q, v)), ws = C.balls.map(v => turn(C.q, v));
          for (const [m, k, d] of pair) { const u = us[m], w = ws[k]; if (!u || !w) continue; const x = C.x[0] + w[0] - A.x[0] - u[0], y = C.x[1] + w[1] - A.x[1] - u[1], z = C.x[2] + w[2] - A.x[2] - u[2], L2 = x * x + y * y + z * z; if (L2 < d * d && L2 > 1e-12) { const L = Math.sqrt(L2); shift(A, u, C, w, scale([x, y, z], Math.min(d - L, .004) / L)); } }
        }
        S.forEach((s, i) => { if (i === HELM && helmOn) return; for (const ball of s.balls) for (const box of things) if (meet(s, ball, box, prev[i], drift) && i === HEAD && helmOn && limp && t > .02) knock = true; });
      }
      S.forEach((s, i) => { if (i === HELM && helmOn) return; const d = mul(s.q, inv(prev[i].q)), k = (d[3] < 0 ? -2 : 2) / DT; s.v = scale(add(s.x, prev[i].x, -1), HZ); s.w = [d[0] * k, d[1] * k, d[2] * k]; const V = len(s.v), Q = len(s.w); if (V > 12) s.v = scale(s.v, 12 / V); if (Q > 22) s.w = scale(s.w, 22 / Q); });
      const H = S[HELM], K = S[HEAD]; if (helmOn) { H.x = add(K.x, turn(K.q, [0, .02, 0])); H.q = K.q; H.v = K.v.slice(); H.w = K.w.slice(); }
      if (knock && helmOn) { helmOn = false; K.balls = BARE; const u = turn(K.q, [0, 1, 0]); H.v = add(scale(K.v, .3), [-1.1 + u[0], 2.6, 1.5 + u[2]]); H.w = [2, 1, 5]; }
      // The cape: points on a string, kept outside the body, the wall and the ground.
      const T = S[B.torso]; cape.forEach(c => { c.p = c.x; const k = 1 - 3 * DT; c.v = [held ? c.v[0] + (now.v - c.v[0]) * 3 * DT : c.v[0] * k, c.v[1] * k - G * DT, c.v[2] * k]; c.x = add(c.x, c.v, DT); });
      for (let it = 0; it < 4; it++) { let up = add(T.x, turn(T.q, CLASP)); cape.forEach((c, i) => { const d = add(c.x, up, -1), L = len(d) || 1, s = (CAPE_L[i] - L) / L; if (i) { const u = cape[i - 1]; u.x = add(u.x, d, -s / 2); c.x = add(c.x, d, s / 2); } else c.x = add(c.x, d, s); up = c.x; });
        for (let i = 1; i < cape.length; i++) { const c = cape[i], from = i > 1 ? cape[i - 2].x : add(T.x, turn(T.q, CLASP)), d = add(c.x, from, -1), L = len(d) || 1, least = .9 * (CAPE_L[i] + CAPE_L[i - 1]); if (L < least) c.x = add(c.x, d, (least - L) / L * .5); }   // cloth bends, but does not fold up small
        for (const c of cape) { for (const m of [B.torso, B.thighL, B.thighR]) for (const ball of S[m].balls) { const g = add(c.x, add(S[m].x, turn(S[m].q, ball)), -1), L = len(g), R = ball[3] + .02; if (L < R && L > 1e-6) c.x = add(c.x, g, (R - L) / L); } c.x[0] = Math.min(c.x[0], wall - .13); if (full && c.x[1] < 1.62 && Math.abs(c.x[2]) < .96) c.x[0] = Math.min(c.x[0], front - .03); c.x[1] = Math.max(c.x[1], Math.abs(c.x[2]) < .74 ? .03 : -.39); } }
      cape.forEach(c => { c.v = scale(add(c.x, c.p, -1), HZ); const V = len(c.v); if (V > 9) c.v = scale(c.v, 9 / V); });
      asleep = t > run.T + 1.95 && run.vf === 0; if (++n % KEEP === 0) save();
    }
    const advance = () => { for (let i = 0; i < KEEP; i++) step(); };   // one more frame. Work is also done ahead of time, before contact.
    let knock = false; save();
    // Where everything is at time t: 7 numbers for each piece in the order of Ragdoll.P (its first joint, then its rotation), then
    // the points of the cape. The list is reused by the next call.
    const out = new Float64Array(SIZE), END = Math.min(run.T + 6, 12);
    return { limp, pose(t) {
      if (t <= 0) { for (let i = 0; i < 5 && !asleep; i++) advance(); const x = run.at(t).x; out.set(frames[0]); for (let i = 0; i < P.length; i++) out[i * 7] += x; for (let i = 0; i < CAPE.length; i++) out[P.length * 7 + i * 3] += x; return out; }
      const f = Math.min(t, END) * HZ / KEEP, i = Math.floor(f), u = f - i; while (frames.length < i + 2) if (asleep) frames.push(frames[frames.length - 1]); else advance();
      const a = frames[i], b = frames[i + 1]; for (let k = 0; k < SIZE; k++) out[k] = a[k] + (b[k] - a[k]) * u;
      for (let k = 3; k < P.length * 7; k += 7) { const s = a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3] < 0 ? -1 : 1, q = norm([0, 1, 2, 3].map(c => a[k + c] * (1 - u) + b[k + c] * u * s)); out.set(q, k); } return out;
    } };
  }
  // Remember the last few crashes, so the same crash is worked out once.
  const kept = new Map();
  function of(a, full) {
    const load = Math.max(0, Math.round((a.m - 60) / 20)), key = JSON.stringify([a.m, a.run.v0, a.run.pulse, full, a.kind ? a.depth : 0, !!a.pop]); let r = kept.get(key);
    if (!r) { r = create({ run: a.run, full, depth: a.kind ? a.depth : 0, blocks: load, limp: a.pop }); kept.set(key, r); if (kept.size > 8) kept.delete(kept.keys().next().value); } return r;
  }
  // A point of a piece in the world, from a pose. joint() finds a named joint, such as 'kneeL'.
  const point = (p, name, v) => { const k = B[name] * 7; return add([p[k], p[k + 1], p[k + 2]], turn([p[k + 3], p[k + 4], p[k + 5], p[k + 6]], v)); };
  const ENDS = { hip: ['torso', 0], neck: ['torso', 1], head: ['head', 0], helm: ['helm', 0] }; for (const s of ['L', 'R']) Object.assign(ENDS, { ['sh' + s]: ['upper' + s, 0], ['elb' + s]: ['fore' + s, 0], ['hand' + s]: ['fore' + s, 1], ['hip' + s]: ['thigh' + s, 0], ['knee' + s]: ['shin' + s, 0], ['foot' + s]: ['shin' + s, 1] });
  const joint = (p, name) => { if (name.startsWith('cape')) { const k = P.length * 7 + (name[4] - 1) * 3; return [p[k], p[k + 1], p[k + 2]]; } const [b, e] = ENDS[name]; return point(p, b, [0, e * P[B[b]].L, 0]); };
  window.Ragdoll = { create, of, P, B, joints, joint, point, NOSE, CLASP: add(CLASP, P[B.torso].c), CAPE_L };
})();
