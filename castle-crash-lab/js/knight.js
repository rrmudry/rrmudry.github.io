/* Castle Crash Lab — the knight: a straw dummy in full armor, built from one mesh for each part of the body.
   Ragdoll says where the joints are; this file only hangs the armor on them. Each limb is modeled along +y from its first joint
   to its second, with +x toward the front of the body and +z toward the knight's right. */
(function () {
  'use strict';
  if (!window.THREE || !window.Kit || !window.Ragdoll) return;
  const { T, V3, TAU, PAL, M4, merge, box, ball, cone, cyl } = window.Kit, { I } = window.Ragdoll;
  const STEEL = '#c3cde2', STEEL2 = '#8d99b8', MAIL = '#565f7d', INK = '#1b1330', RED = PAL.crimson, RED2 = '#b51f38', GOLD = PAL.gold, STRAW = '#f0c66a', SACK = '#e9d3a1', H = Math.PI / 2;
  const dome = (r, k = H) => new T.SphereGeometry(r, 16, 8, 0, TAU, 0, k), ring = (r, w) => new T.TorusGeometry(r, w, 6, 20);

  // The seat bolts to the cart: a cushion, a low back, and a rail for the knight's hands. Origin: the cart.
  const SEAT = merge([[box(.5, .2, .62), RED, M4(-.06, .8, 0)], [box(.54, .07, .66), GOLD, M4(-.06, .71, 0)], [box(.08, .5, .6), '#8a4f26', M4(-.31, .92, 0, 0, 0, .1)], [box(.1, .07, .66), GOLD, M4(-.335, 1.17, 0, 0, 0, .1)],
    ...[-.36, .36].map(z => [cyl(.028, .036, .66, 8), PAL.grip, M4(.45, 1.0, z, 0, 0, .1)]), [cyl(.034, .034, .86, 8), GOLD, M4(.42, 1.32, 0, H)]]);

  const TORSO = merge([
    [new T.SphereGeometry(.28, 16, 12), STEEL, M4(.015, .4, 0, 0, 0, 0, .82, 1, 1)], [cyl(.235, .17, .3, 14), STEEL2, M4(0, .2, 0, 0, 0, 0, .86, 1, 1)],         // breastplate and waist
    [cyl(.185, .3, .24, 14, 1), RED, M4(.02, .02, 0, 0, 0, 0, .95, 1, 1)], [cyl(.305, .31, .035, 14), GOLD, M4(.02, -.1, 0, 0, 0, 0, .95, 1, 1)],              // cloth skirt
    [cyl(.195, .195, .07, 14), PAL.grip, M4(0, .13, 0, 0, 0, 0, .95, 1, 1.02)], [box(.05, .1, .12), GOLD, M4(.19, .13, 0)],                                    // belt and buckle
    [new T.SphereGeometry(.286, 12, 12, Math.PI - .42, .84, .5, 1.75), RED, M4(.02, .4, 0, 0, 0, 0, .84, 1, 1)],                                              // red panel down the front
    [box(.03, .2, .05), GOLD, M4(.26, .42, 0)], [box(.03, .05, .17), GOLD, M4(.262, .46, 0)],                                                                  // gold cross
    [cyl(.12, .17, .12, 12), MAIL, M4(0, .63, 0)], [ring(.155, .03), GOLD, M4(0, .6, 0, H)]]);
  // The dummy's head is a straw sack with stitched eyes. It shows when the helmet comes off.
  const HEAD = merge([[ball(.18, 2), SACK, M4(0, -.01, 0, 0, 0, 0, 1, 1.1, .95)], [cyl(.09, .12, .14, 10), STRAW, M4(0, -.2, 0)], [ring(.1, .025), RED2, M4(0, -.17, 0, H)],
    ...[-.075, .075].flatMap(z => [[box(.03, .1, .022), INK, M4(.165, .03, z, .8)], [box(.03, .1, .022), INK, M4(.165, .03, z, -.8)]]), [box(.03, .02, .15), INK, M4(.165, -.075, 0)],
    ...[0, 1, 2, 3, 4].map(i => [cone(.028, .2, 5), STRAW, M4(-.02 + (i % 2) * .05, .23, -.08 + i * .04, (i - 2) * .28, 0, (i % 2) * .4 - .2)])]);
  const crest = [...Array(9).keys()].map(i => { const a = .5 - i * .29; return [new T.SphereGeometry(.105, 8, 6), i % 2 ? RED2 : RED, M4(Math.sin(a) * .3 - .02, .1 + Math.cos(a) * .27, 0, 0, 0, -a, .75, 1.25 - Math.abs(i - 3.5) * .06, .55)]; });
  const HELM = merge([[cyl(.225, .245, .24, 16), STEEL, M4(0, -.07, 0)], [dome(.225), STEEL, M4(0, .05, 0)], [cyl(.255, .275, .06, 16), GOLD, M4(0, -.2, 0)],
    [new T.SphereGeometry(.24, 16, 8, Math.PI - 1.15, 2.3, .95, 1.15), STEEL2, M4(.018, 0, 0)], [new T.CylinderGeometry(.258, .258, .05, 16, 1, true, H - 1, 2), INK, M4(.012, .045, 0)],     // visor and eye slit
    [box(.05, .3, .045), GOLD, M4(.245, -.03, 0)], ...[-1, 1].flatMap(s => [[cyl(.05, .05, .05, 10), GOLD, M4(-.01, .03, s * .235, H)], ...[0, 1, 2].map(i => [box(.03, .022, .05), INK, M4(.225 - i * .012, -.07 - i * .045, s * .1)])]),
    [new T.TorusGeometry(.235, .025, 6, 16, Math.PI * .8), GOLD, M4(0, .04, 0, 0, 0, .35)], ...crest]);
  const UPPER = L => merge([[cyl(.066, .078, L, 10), MAIL, M4(0, L / 2, 0)], [cyl(.088, .098, L * .5, 10), STEEL2, M4(0, L * .56, 0)], [dome(.17, 1.75), STEEL, M4(0, .03, 0, Math.PI, 0, 0, 1, 1, .95)], [ring(.158, .022), GOLD, M4(0, .06, 0, H)], [ball(.095, 1), GOLD, M4(0, L, 0)]]);
  const FORE = L => merge([[cyl(.09, .068, L * .78, 10), STEEL, M4(0, L * .48, 0)], [cyl(.125, .082, .11, 10), GOLD, M4(0, L * .72, 0, Math.PI)], [box(.13, .15, .13), STEEL2, M4(0, L + .02, 0)], [box(.05, .1, .15), MAIL, M4(.065, L + .035, 0)]]);
  const THIGH = L => merge([[cyl(.1, .128, L, 10), MAIL, M4(0, L / 2, 0)], [cyl(.117, .15, L * .66, 10), STEEL, M4(.012, L * .47, 0)], [ring(.135, .02), GOLD, M4(.012, L * .3, 0, H)], [ball(.12, 2), GOLD, M4(0, L, 0)]]);
  const SHIN = L => merge([[cyl(.085, .108, L * .86, 10), STEEL, M4(0, L * .48, 0)], [ring(.105, .02), GOLD, M4(0, L * .2, 0, H)], [box(.3, .12, .16), STEEL2, M4(.09, L + .015, 0)], [box(.09, .1, .165), GOLD, M4(.235, L + .02, 0)], [ball(.095, 1), STEEL2, M4(0, L - .03, 0)]]);
  const CLOTH = (L, w0, w1, edge) => { const g = new T.BoxGeometry(.03, L * 1.12, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (p.getY(i) > 0 ? w1 : w0)); return merge([[g, RED, M4(0, L / 2, 0)], ...(edge ? [[box(.04, .05, w1), GOLD, M4(0, L, 0)]] : [])]); };

  function create(scene, mat) {
    const len = (a, b) => Math.hypot(...[0, 1, 2].map(c => window.Ragdoll.REST[I[a]][c] - window.Ragdoll.REST[I[b]][c])), add = g => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; };
    const torso = add(TORSO), head = add(HEAD), helm = add(HELM), limbs = [], capes = [];
    const arm = UPPER(len('shL', 'elbL')), fore = FORE(len('elbL', 'handL')), thigh = THIGH(len('hipL', 'kneeL')), shin = SHIN(len('kneeL', 'footL'));
    for (const s of ['L', 'R']) limbs.push([add(arm), I['sh' + s], I['elb' + s]], [add(fore), I['elb' + s], I['hand' + s]], [add(thigh), I['hip' + s], I['knee' + s]], [add(shin), I['knee' + s], I['foot' + s]]);
    [['neck', 'cape1', .4, .52], ['cape1', 'cape2', .52, .6], ['cape2', 'cape3', .6, .68]].forEach(([a, b, w0, w1], i) => capes.push([add(CLOTH(len(a, b), w0, w1, i === 2)), I[a], I[b]]));
    const A = new V3(), B = new V3(), X = new V3(), Y = new V3(), Z = new V3(), side = new V3(), back = new V3(), up = new V3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
    let p, dx = 0; const at = (i, v) => v.set(p[i * 3] + dx, p[i * 3 + 1], p[i * 3 + 2]);
    function hang(m, from, y, z) { Y.copy(y).normalize(); X.crossVectors(Y, z).normalize(); Z.crossVectors(X, Y); m.matrix.makeBasis(X, Y, Z).setPosition(from); }
    return { pose(doll, t, touch) {
      p = doll.pose(t); dx = touch; at(I.shR, A); at(I.shL, B); side.subVectors(A, B).normalize();
      at(I.hipL, A); at(I.hipR, B); A.add(B).multiplyScalar(.5); at(I.neck, B); up.subVectors(B, A).normalize(); hang(torso, A, up, side); back.setFromMatrixColumn(torso.matrix, 0).multiplyScalar(-.13);
      at(I.head, A); Y.subVectors(A, B); X.copy(back).multiplyScalar(-.55); Y.sub(X.multiplyScalar(.7)).addScaledVector(up, .06); hang(head, A.clone(), Y.clone(), side);
      if (doll.limp && t > 0) { at(I.helm, A); const spin = doll.spin(t); Q.setFromEuler(E.set(spin * .35, spin * .2, -spin)); helm.matrix.makeRotationFromQuaternion(Q).setPosition(A); } else { helm.matrix.copy(head.matrix); M.makeTranslation(0, .02, 0); helm.matrix.multiply(M); }
      for (const [m, a, b] of limbs) { at(a, A); at(b, B); hang(m, A, B.sub(A), side); }
      for (const [m, a, b] of capes) { at(a, A); at(b, B); if (a === I.neck) A.add(back); hang(m, A, B.sub(A), side); }
    } };
  }
  window.Knight = { SEAT, create };
})();
