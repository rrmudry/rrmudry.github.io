import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PAINTED, paintGeometry, normalizeGeometry } from './CombineMeshes.js';

/**
 * Collapses a group of simple colored primitives into one draw call by painting
 * their colors onto the vertices. Keeps detailed props cheap enough for Chromebooks.
 */
const BAKED_LIT = new THREE.MeshLambertMaterial({ vertexColors: true });
BAKED_LIT.userData.shared = true;
const BLACK = new THREE.Color(0);

// Paint swatches: plain objects so a prop can be described without allocating real materials
export const paint = (color, glow = false) => ({ color, glow });

// Fast mode: rebuild each primitive with fewer sides and skip specks too small to see
let simpleShapes = false;
export function withSimpleShapes(on, build) {
  const before = simpleShapes;
  simpleShapes = on;
  try {
    return build();
  } finally {
    simpleShapes = before;
  }
}
const fewer = (n, least) => Math.min(n, Math.max(least, Math.round(n * 0.5)));

/** Same shape with about half the sides, or null when it is already simple. */
export function simplifyGeometry(geo) {
  const q = geo.parameters;
  switch (geo.type) {
    case 'CylinderGeometry':
      return new THREE.CylinderGeometry(q.radiusTop, q.radiusBottom, q.height, fewer(q.radialSegments, 5), 1, q.openEnded, q.thetaStart, q.thetaLength);
    case 'ConeGeometry':
      return new THREE.ConeGeometry(q.radius, q.height, fewer(q.radialSegments, 4), 1, q.openEnded, q.thetaStart, q.thetaLength);
    case 'SphereGeometry':
      return new THREE.SphereGeometry(q.radius, fewer(q.widthSegments, 5), fewer(q.heightSegments, 3), q.phiStart, q.phiLength, q.thetaStart, q.thetaLength);
    case 'TorusGeometry':
      return new THREE.TorusGeometry(q.radius, q.tube, 3, fewer(q.tubularSegments, 7), q.arc);
    case 'TubeGeometry':
      return new THREE.TubeGeometry(q.path, fewer(q.tubularSegments, 4), q.radius, 3, q.closed);
    case 'CapsuleGeometry':
      return new THREE.CapsuleGeometry(q.radius, q.length, 1, 5);
    default:
      return null;
  }
}

export class PropBuilder {
  constructor() {
    this.pieces = [];
  }

  /** Add a primitive. `swatch` comes from paint(); transforms are applied immediately. */
  add(geo, swatch, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
    let g = geo;
    if (simpleShapes) {
      geo.computeBoundingSphere();
      if (geo.boundingSphere.radius * Math.max(...[].concat(s)) < 0.03) return this;
      g = simplifyGeometry(geo) || geo;
    }
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s]))
    );
    g.applyMatrix4(m);
    const c = new THREE.Color(swatch.color);
    // Glowing pieces ignore the lights, so their color counts only as glow
    paintGeometry(g, swatch.glow ? BLACK : c, swatch.glow ? c : BLACK);
    normalizeGeometry(g, ['position', 'normal', 'color', 'paintGlow']);
    this.pieces.push(g);
    return this;
  }

  /** Striped candy-cane rod along a list of points */
  caneRod(points, radius, stripe = 0.16, a = paint(0xdc2626), b = paint(0xfff7f7)) {
    const curve = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)));
    const steps = Math.max(2, Math.round(curve.getLength() / stripe));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < steps; i++) {
      const p0 = curve.getPointAt(i / steps);
      const p1 = curve.getPointAt((i + 1) / steps);
      const dir = p1.clone().sub(p0);
      const len = dir.length();
      const e = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(up, dir.normalize())
      );
      const mid = p0.add(p1).multiplyScalar(0.5);
      // Every other stripe is a hair thicker so overlapping ends don't flicker
      const rad = i % 2 ? radius * 1.035 : radius;
      this.add(new THREE.CylinderGeometry(rad, rad, len * 1.12, 8), i % 2 ? a : b, {
        p: [mid.x, mid.y, mid.z],
        r: [e.x, e.y, e.z]
      });
    }
    return this;
  }

  build({ shadow = true } = {}) {
    const group = new THREE.Group();
    if (this.pieces.length) {
      const mesh = new THREE.Mesh(mergeGeometries(this.pieces, false), PAINTED);
      this.pieces.forEach((g) => g.dispose());
      mesh.castShadow = shadow;
      group.add(mesh);
    }
    return group;
  }

  /** Geometry only (for shared projectile meshes) */
  buildGeometry() {
    const geo = mergeGeometries(this.pieces, false);
    this.pieces.forEach((g) => g.dispose());
    return geo;
  }
}

export const bakedLitMaterial = BAKED_LIT;
