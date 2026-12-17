import * as THREE from 'three';
import { getEnemyBlueprint } from './EnemyModels.js';
import { usingFastModels } from './ModelDetail.js';

const HP_BACK = new THREE.Color(0x0f172a);
const HP_BOSS = new THREE.Color(0xef4444);
const HP_HIGH = new THREE.Color(0x4ade80);
const HP_MID = new THREE.Color(0xfacc15);
const HP_LOW = new THREE.Color(0xef4444);

/** One drawing step for any number of copies of the same shape. Grows as needed. */
class Stamp {
  constructor(scene, geometry, material, { shadow = false, tinted = false } = {}) {
    Object.assign(this, { scene, geometry, material, shadow, tinted, used: 0, mesh: null });
    this.grow(32);
  }

  grow(capacity) {
    const old = this.mesh;
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (this.tinted) {
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    mesh.castShadow = this.shadow;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    if (old) {
      mesh.instanceMatrix.array.set(old.instanceMatrix.array);
      if (this.tinted) mesh.instanceColor.array.set(old.instanceColor.array);
      this.scene.remove(old);
      old.dispose();
    }
    this.capacity = capacity;
    this.mesh = mesh;
    this.scene.add(mesh);
  }

  add(matrix, color) {
    if (this.used === this.capacity) this.grow(this.capacity * 2);
    this.mesh.setMatrixAt(this.used, matrix);
    if (color) this.mesh.setColorAt(this.used, color);
    this.used++;
  }

  finish() {
    const { mesh, used } = this;
    mesh.visible = used > 0;
    mesh.count = used;
    if (used) {
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, used * 16);
      mesh.instanceMatrix.needsUpdate = true;
      if (this.tinted) {
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceColor.addUpdateRange(0, used * 3);
        mesh.instanceColor.needsUpdate = true;
      }
    }
    this.used = 0;
  }
}

/**
 * Draws every enemy in the game. Big waves used to cost several drawing steps per enemy;
 * now each kind of enemy costs one or two steps no matter how many are marching.
 * Enemy objects only keep track of where they are. This copies them to the screen before each frame.
 */
export class EnemyCrowd {
  constructor(scene, getEnemies) {
    this.scene = scene;
    this.kinds = new Map();

    this.bars = new Stamp(
      scene,
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
      { tinted: true }
    );
    const ring = new THREE.RingGeometry(0.32, 0.56, 12);
    ring.rotateX(-Math.PI / 2);
    this.flyerShadows = new Stamp(
      scene,
      ring,
      new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );

    this._m = new THREE.Matrix4();
    this._pos = new THREE.Vector3();
    this._toward = new THREE.Vector3();
    this._scale = new THREE.Vector3();
    this._right = new THREE.Vector3();

    scene.onBeforeRender = (renderer, _scene, camera) => this.sync(getEnemies(), camera);
  }

  getKind(typeId) {
    const key = `${typeId}|${usingFastModels()}`;
    let stamps = this.kinds.get(key);
    if (!stamps) {
      stamps = getEnemyBlueprint(typeId).pieces.map((piece) => ({
        joint: piece.joint,
        stamp: new Stamp(this.scene, piece.geometry, piece.material, { shadow: true })
      }));
      this.kinds.set(key, stamps);
    }
    return stamps;
  }

  sync(enemies, camera) {
    const { _m: m, _pos: pos, _scale: scale } = this;
    this._toward.set(0, 0, 1).applyQuaternion(camera.quaternion);
    this._right.set(1, 0, 0).applyQuaternion(camera.quaternion);

    for (const e of enemies) {
      if (e.dead || e.reachedEnd || !e.group.visible) continue;
      e.group.updateMatrixWorld();
      for (const { joint, stamp } of this.getKind(e.typeId)) stamp.add(e[joint].matrixWorld);

      const at = e.group.position;
      if (e.isFlying) this.flyerShadows.add(m.makeTranslation(at.x, 0.14, at.z));

      if (e.hpBar.visible) {
        const w = e.hpBar.width;
        const tall = e.isBoss ? 0.22 : 0.14;
        pos.set(at.x, at.y + e.hpBarHeight, at.z);
        this.bars.add(m.compose(pos, camera.quaternion, scale.set(w + 0.08, tall + 0.06, 1)), HP_BACK);

        const ratio = Math.max(0.001, e.hpBar.ratio);
        // Slide the fill so it drains toward the left edge, just in front of the backing
        pos.addScaledVector(this._toward, 0.01);
        pos.addScaledVector(this._right, (-(1 - ratio) * w) / 2);
        const color = e.isBoss ? HP_BOSS : ratio > 0.55 ? HP_HIGH : ratio > 0.25 ? HP_MID : HP_LOW;
        this.bars.add(m.compose(pos, camera.quaternion, scale.set(w * ratio, tall, 1)), color);
      }
    }

    for (const stamps of this.kinds.values()) for (const { stamp } of stamps) stamp.finish();
    this.bars.finish();
    this.flyerShadows.finish();
  }
}
