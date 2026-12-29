import * as THREE from 'three';
import { usingFastModels } from './ModelDetail.js';

/**
 * Round primitives with enough sides for cel shading. The hard line between light and shadow shows
 * every facet, so spheres, posts and cones need more sides than they did with soft lighting.
 * Shapes with 3 or 4 sides are meant to be pyramids and prisms and are left alone.
 * Specks keep their original sides too: nobody can see the difference, and they add up.
 * Fast mode (Chromebooks) keeps the original side counts.
 */
const SPECK = 0.12;
const sides = (n, least, size) => (n === undefined || n < 5 || size < SPECK || usingFastModels() ? n : Math.max(n, least));

export const sphere = (r, w, h, ...rest) => new THREE.SphereGeometry(r, sides(w, 16, r), sides(h, 10, r), ...rest);
export const cylinder = (top, bottom, h, n, ...rest) => new THREE.CylinderGeometry(top, bottom, h, sides(n, 16, Math.max(top, bottom)), ...rest);
export const cone = (r, h, n, ...rest) => new THREE.ConeGeometry(r, h, sides(n, 16, r), ...rest);
export const torus = (r, tube, n, around, ...rest) => new THREE.TorusGeometry(r, tube, sides(n, 8, tube), sides(around, 20, r), ...rest);
