// Procedural walker mech for the art-style demos (original design, built from primitives).
// buildMech(THREE, M) -> { group, update(t) }
// M: { hull, accent, dark, metal, glass }  fill materials from the demo's own fillMat().
// About 5.4 units tall, standing on y = 0, facing +z.
window.buildMech = function (THREE, M) {
  const group = new THREE.Group();
  const UP = new THREE.Vector3(0, 1, 0);

  function mesh(geo, mat, parent = group) { const m = new THREE.Mesh(geo, mat); parent.add(m); return m; }
  function at(m, x, y, z) { m.position.set(x, y, z); return m; }

  // A box or cylinder stretched between two points (for limbs, struts, pistons).
  function between(a, b, makeGeo, mat, parent = group) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const m = mesh(makeGeo(dir.length()), mat, parent);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(UP, dir.normalize());
    return m;
  }
  const box = (w, d) => len => new THREE.BoxGeometry(w, len, d);
  const rod = (r, seg = 16) => len => new THREE.CylinderGeometry(r, r, len, seg);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // Cylinder whose axis runs along x (joints, axles).
  function axleX(r, len, mat, x, y, z, parent = group) {
    const m = at(mesh(new THREE.CylinderGeometry(r, r, len, 24), mat, parent), x, y, z);
    m.rotation.z = Math.PI / 2; return m;
  }

  // ---------- Hull: side profile extruded across x, with chamfered edges ----------
  const Y0 = 4.3;
  const prof = new THREE.Shape();
  prof.moveTo(-1.15, -0.7); prof.lineTo(0.85, -0.7); prof.lineTo(1.45, -0.15);
  prof.lineTo(1.05, 0.6); prof.lineTo(-0.9, 0.72); prof.lineTo(-1.25, 0.35); prof.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(prof, {
    depth: 2.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1,
  });
  hullGeo.translate(0, 0, -1.1);
  const hull = at(mesh(hullGeo, M.hull), 0, Y0, 0);
  hull.rotation.y = -Math.PI / 2;           // profile x -> world z (nose points +z)

  // Canopy glass along the upper front slope, and a dark frame behind it
  between(V(0, Y0 - 0.05, 1.5), V(0, Y0 + 0.55, 1.18), box(1.5, 0.06), M.glass);
  between(V(0, Y0 + 0.62, 1.12), V(0, Y0 + 0.74, 0.6), box(1.7, 0.08), M.dark);

  // Accent armour plates on both flanks + hazard chevrons on the nose
  for (const s of [-1, 1]) {
    at(mesh(new THREE.BoxGeometry(0.06, 0.5, 1.4), M.accent), s * 1.22, Y0 + 0.2, 0.1);
    at(mesh(new THREE.BoxGeometry(0.06, 0.16, 1.9), M.dark), s * 1.22, Y0 - 0.35, 0.0);
  }
  for (let i = 0; i < 3; i++) {
    between(V(-0.5 + i * 0.5, Y0 - 0.62, 0.98), V(-0.38 + i * 0.5, Y0 - 0.3, 1.27), box(0.12, 0.04), M.accent);
  }

  // Roof vents
  for (let i = 0; i < 6; i++) {
    at(mesh(new THREE.BoxGeometry(1.1, 0.1, 0.09), M.dark), 0, Y0 + 0.82, -0.75 + i * 0.17);
  }

  // Exhaust stacks with caps at the back
  for (const s of [-1, 1]) {
    at(mesh(new THREE.CylinderGeometry(0.15, 0.17, 1.0, 20), M.metal), s * 0.65, Y0 + 1.0, -0.95);
    at(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), M.dark), s * 0.65, Y0 + 1.52, -0.95);
    at(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20), M.metal), s * 0.65, Y0 + 1.62, -0.95);
  }

  // ---------- Side fuel tanks with straps and brackets ----------
  for (const s of [-1, 1]) {
    const tank = at(mesh(new THREE.CapsuleGeometry(0.42, 1.7, 8, 32), M.hull), s * 1.72, Y0 - 0.1, -0.15);
    tank.rotation.x = Math.PI / 2;
    for (const z of [-0.75, 0.0, 0.55]) {
      at(mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 40), M.dark), s * 1.72, Y0 - 0.1, z);
    }
    at(mesh(new THREE.BoxGeometry(0.4, 0.18, 0.3), M.dark), s * 1.38, Y0 - 0.1, -0.6);
    at(mesh(new THREE.BoxGeometry(0.4, 0.18, 0.3), M.dark), s * 1.38, Y0 - 0.1, 0.35);
    // valve on the tank's nose
    at(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.25, 12), M.metal), s * 1.72, Y0 + 0.28, 0.75);
  }

  // ---------- Sensor turret (animated) ----------
  const turret = at(new THREE.Group(), 0, Y0 + 0.8, 0.55); group.add(turret);
  at(mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.18, 24), M.dark, turret), 0, 0.09, 0);
  at(mesh(new THREE.BoxGeometry(0.55, 0.32, 0.5), M.hull, turret), 0, 0.34, 0);
  at(mesh(new THREE.SphereGeometry(0.11, 20, 12), M.glass, turret), 0.12, 0.36, 0.26);
  at(mesh(new THREE.SphereGeometry(0.07, 16, 10), M.glass, turret), -0.12, 0.36, 0.26);
  between(V(-0.2, 0.5, -0.15), V(-0.3, 1.3, -0.25), rod(0.02, 8), M.metal, turret);
  at(mesh(new THREE.SphereGeometry(0.05, 12, 8), M.accent, turret), -0.3, 1.32, -0.25);

  // ---------- Chin gun pods (animated) ----------
  const guns = at(new THREE.Group(), 0, Y0 - 0.85, 0.75); group.add(guns);
  axleX(0.12, 1.7, M.metal, 0, 0, 0, guns);
  for (const s of [-1, 1]) {
    at(mesh(new THREE.BoxGeometry(0.42, 0.36, 0.8), M.dark, guns), s * 0.6, -0.05, 0.2);
    at(mesh(new THREE.BoxGeometry(0.44, 0.08, 0.5), M.accent, guns), s * 0.6, 0.16, 0.15);
    for (const [bx, by] of [[-0.1, -0.08], [0.1, -0.08], [0, 0.06]]) {
      const b = at(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.75, 12), M.metal, guns), s * 0.6 + bx, by - 0.05, 0.95);
      b.rotation.x = Math.PI / 2;
    }
  }

  // ---------- Pelvis and reverse-jointed legs ----------
  at(mesh(new THREE.BoxGeometry(1.5, 0.55, 1.0), M.dark), 0, 3.45, -0.1);
  axleX(0.2, 2.5, M.metal, 0, 3.3, -0.1);

  for (const s of [-1, 1]) {
    const x = s * 1.05;
    const H = V(x, 3.3, -0.1), K = V(x, 2.0, 0.75), A = V(x, 0.55, -0.15);

    // joints with bolt caps
    for (const P of [H, K, A]) {
      axleX(P === H ? 0.32 : 0.24, 0.7, M.dark, P.x, P.y, P.z);
      axleX(0.12, 0.76, M.metal, P.x, P.y, P.z);
    }
    // thigh (two plates with an accent armour panel) and shin
    between(H, K, box(0.5, 0.62), M.hull);
    between(V(x + s * 0.27, 3.15, 0.05), V(x + s * 0.27, 2.25, 0.6), box(0.04, 0.4), M.accent);
    between(K, A, box(0.4, 0.5), M.hull);
    between(V(x, 1.75, 0.82), V(x, 0.9, 0.2), box(0.42, 0.06), M.dark);   // shin guard edge

    // hydraulic piston: housing on the thigh, rod into the shin
    const p1 = V(x - s * 0.36, 3.0, -0.35), p2 = V(x - s * 0.36, 1.2, 0.05);
    const mid = p1.clone().lerp(p2, 0.55);
    between(p1, mid, rod(0.09), M.dark);
    between(mid, p2, rod(0.05), M.metal);

    // hose from the pelvis to the knee
    const hose = new THREE.CatmullRomCurve3([V(x * 0.55, 3.25, -0.55), V(x * 1.25, 2.8, -0.45), V(x * 1.3, 2.2, 0.45), V(x * 1.15, 2.0, 0.8)]);
    mesh(new THREE.TubeGeometry(hose, 40, 0.05, 10), M.dark);

    // foot: ankle block, three toes, heel spur
    at(mesh(new THREE.BoxGeometry(0.55, 0.35, 0.6), M.dark), x, 0.38, -0.12);
    for (const tx of [-0.28, 0, 0.28]) {
      between(V(x + tx * 0.5, 0.3, 0.0), V(x + tx, 0.12, 0.85), box(0.18, 0.2), M.hull);
      at(mesh(new THREE.BoxGeometry(0.2, 0.14, 0.18), M.accent), x + tx, 0.08, 0.9);
    }
    between(V(x, 0.3, -0.25), V(x, 0.1, -0.85), box(0.22, 0.2), M.hull);
  }

  return {
    group,
    update(t) {
      turret.rotation.y = Math.sin(t * 0.5) * 0.7;
      guns.rotation.x = Math.sin(t * 0.8) * 0.18;
    },
  };
};
