import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Each separate mesh costs the processor one drawing step, which is what slows Chromebooks down.
 * This file folds the pieces that never move on their own into one mesh, painting each piece's
 * color and glow onto its vertices so the result looks the same.
 */
function makePaintedMaterial(side) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side });
  mat.userData.shared = true;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 paintGlow;\nvarying vec3 vPaintGlow;')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvPaintGlow = paintGlow;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPaintGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vPaintGlow;');
  };
  mat.customProgramCacheKey = () => 'painted';
  return mat;
}

/** Reads vertex attributes `color` (surface color) and `paintGlow` (light it gives off). */
export const PAINTED = makePaintedMaterial(THREE.FrontSide);
const PAINTED_DOUBLE = makePaintedMaterial(THREE.DoubleSide);
const BLACK = new THREE.Color(0);

/** Color every vertex of a geometry. Existing vertex colors are multiplied by `color`. */
export function paintGeometry(geo, color, glow = BLACK) {
  const n = geo.attributes.position.count;
  const c = new Float32Array(n * 3);
  const g = new Float32Array(n * 3);
  const old = geo.attributes.color;
  const oldGlow = geo.attributes.paintGlow;
  for (let i = 0; i < n; i++) {
    c[i * 3] = color.r * (old ? old.getX(i) : 1);
    c[i * 3 + 1] = color.g * (old ? old.getY(i) : 1);
    c[i * 3 + 2] = color.b * (old ? old.getZ(i) : 1);
    g[i * 3] = glow.r + (oldGlow ? oldGlow.getX(i) : 0);
    g[i * 3 + 1] = glow.g + (oldGlow ? oldGlow.getY(i) : 0);
    g[i * 3 + 2] = glow.b + (oldGlow ? oldGlow.getZ(i) : 0);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('paintGlow', new THREE.BufferAttribute(g, 3));
}

/** Merging needs every geometry to have an index and the same attributes. */
export function normalizeGeometry(geo, keep) {
  for (const name of Object.keys(geo.attributes)) {
    if (!keep.includes(name)) geo.deleteAttribute(name);
  }
  if (!geo.index) {
    const n = geo.attributes.position.count;
    geo.setIndex(Array.from({ length: n }, (_, i) => i));
  }
  return geo;
}

function canPaint(m) {
  return (
    !m.transparent && !m.map && !m.emissiveMap && !m.alphaTest && m.opacity === 1 &&
    m.blending === THREE.NormalBlending && m.side !== THREE.BackSide &&
    (m.isMeshLambertMaterial || m.isMeshBasicMaterial || (m.isMeshStandardMaterial && !m.metalness))
  );
}

function bakePiece(mesh, toFrame, painted) {
  const m = mesh.material;
  let g = mesh.geometry.clone();
  if (painted && m.flatShading && g.index) g = g.toNonIndexed();
  g.applyMatrix4(toFrame);
  if (painted && m.flatShading) g.computeVertexNormals();
  if (painted) {
    if (m.isMeshBasicMaterial) paintGeometry(g, BLACK, m.color);
    else paintGeometry(g, m.color, m.emissive.clone().multiplyScalar(m.emissiveIntensity));
  }
  normalizeGeometry(g, painted ? ['position', 'normal', 'color', 'paintGlow'] : ['position', 'normal', 'uv']);
  if (toFrame.determinant() < 0) {
    const idx = g.index;
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i);
      idx.setX(i, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
  }
  return g;
}

/**
 * Fold everything under `root` except the `moving` objects.
 * Pieces carried by a moving object are folded together and keep moving with it.
 * `bakeLonePieces`: also bake a piece that has nothing to fold with, so its own position is built in.
 */
export function combineMeshes(root, moving = new Set(), { bakeLonePieces = false } = {}) {
  root.updateMatrixWorld(true);
  const frames = new Map();

  const visit = (node, frame) => {
    if (!node.visible) return;
    if (node !== root && moving.has(node)) frame = node;
    const m = node.material;
    const plainMesh = node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh && !node.children.length;
    if (plainMesh && !moving.has(node) && node !== root && !Array.isArray(m) && m.visible && !node.renderOrder) {
      const painted = canPaint(m);
      const key = [painted ? `paint${m.side}` : m.uuid, node.castShadow, node.receiveShadow].join('|');
      if (!frames.has(frame)) frames.set(frame, new Map());
      const groups = frames.get(frame);
      if (!groups.has(key)) groups.set(key, { painted, pieces: [] });
      groups.get(key).pieces.push(node);
    }
    for (const child of node.children) visit(child, frame);
  };
  visit(root, root);

  const toFrame = new THREE.Matrix4();
  for (const [frame, groups] of frames) {
    const inverse = frame.matrixWorld.clone().invert();
    for (const { painted, pieces } of groups.values()) {
      // Nothing to gain from a lone piece that already has its own material
      if (pieces.length === 1 && !painted && !bakeLonePieces) continue;
      const geos = pieces.map((p) => bakePiece(p, toFrame.multiplyMatrices(inverse, p.matrixWorld), painted));
      const first = pieces[0];
      const material = !painted ? first.material : first.material.side === THREE.DoubleSide ? PAINTED_DOUBLE : PAINTED;
      const mesh = new THREE.Mesh(mergeGeometries(geos, false), material);
      mesh.castShadow = first.castShadow;
      mesh.receiveShadow = first.receiveShadow;
      mesh.matrixAutoUpdate = false;
      for (const p of pieces) {
        p.removeFromParent();
        p.geometry.dispose();
      }
      geos.forEach((g) => g.dispose());
      frame.add(mesh);
    }
  }

  // Drop the empty holders that are left over
  const prune = (node) => {
    for (const child of [...node.children]) prune(child);
    if (node !== root && node.isGroup && !node.children.length && !moving.has(node)) node.removeFromParent();
  };
  prune(root);
}

/** Every 3D object a model hands back by name is one its animation may move. */
export function findMovingParts(parts, found = new Set()) {
  for (const value of Object.values(parts)) {
    if (!value || typeof value !== 'object') continue;
    if (value.isObject3D) found.add(value);
    else if (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype) findMovingParts(value, found);
  }
  return found;
}
