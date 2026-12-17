import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Collapses a group of simple colored primitives into at most two draw calls
 * (one lit, one glowing) by baking material colors into vertex colors.
 * Keeps detailed props cheap enough for Chromebooks.
 */
const BAKED_LIT = new THREE.MeshLambertMaterial({ vertexColors: true });
BAKED_LIT.userData.shared = true;
const BAKED_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
BAKED_GLOW.userData.shared = true;

// Paint swatches: plain objects so a prop can be described without allocating real materials
export const paint = (color, glow = false) => ({ color, glow });

export class PropBuilder {
  constructor() {
    this.lit = [];
    this.glow = [];
  }

  /** Add a primitive. `swatch` comes from paint(); transforms are applied immediately. */
  add(geo, swatch, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    }
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s]))
    );
    g.applyMatrix4(m);
    const c = new THREE.Color(swatch.color);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    (swatch.glow ? this.glow : this.lit).push(g);
    geo.dispose();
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
      this.add(new THREE.CylinderGeometry(radius, radius, len * 1.12, 8), i % 2 ? a : b, {
        p: [mid.x, mid.y, mid.z],
        r: [e.x, e.y, e.z]
      });
    }
    return this;
  }

  build({ shadow = true } = {}) {
    const group = new THREE.Group();
    const pack = (list, mat) => {
      if (!list.length) return;
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      list.forEach((g) => g.dispose());
      mesh.castShadow = shadow;
      group.add(mesh);
    };
    pack(this.lit, BAKED_LIT);
    pack(this.glow, BAKED_GLOW);
    return group;
  }

  /** Geometry only (for shared projectile meshes) */
  buildGeometry() {
    const all = [...this.lit, ...this.glow];
    const geo = mergeGeometries(all, false);
    all.forEach((g) => g.dispose());
    return geo;
  }
}

export const bakedLitMaterial = BAKED_LIT;
