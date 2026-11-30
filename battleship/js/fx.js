// Particle effects: fire, smoke, splashes, sparks, shell trails, ripples, flash light.
import * as THREE from 'three';

const VERT = `
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
attribute float aSoft;
uniform float uScale;
varying float vAlpha;
varying vec3 vColor;
varying float vSoft;
void main() {
  vAlpha = aAlpha; vColor = aColor; vSoft = aSoft;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uScale / max(0.1, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
varying float vAlpha;
varying vec3 vColor;
varying float vSoft;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p) * 2.0;
  if (d > 1.0) discard;
  float a = mix(1.0 - smoothstep(0.6, 1.0, d), pow(1.0 - d, 1.6), vSoft);
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

class Pool {
  constructor(scene, max, blending) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.soft = new Float32Array(max);
    this.p = Array.from({ length: max }, () => ({ life: 0 }));
    this.free = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSoft', new THREE.BufferAttribute(this.soft, 1).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 400 } },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, blending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = blending === THREE.AdditiveBlending ? 3 : 2;
    scene.add(this.points);
  }
  spawn(o) {
    // find a dead slot (ring search), else overwrite the oldest-ish slot
    for (let k = 0; k < this.max; k++) {
      const i = (this.free + k) % this.max;
      if (this.p[i].life <= 0) { this.free = i + 1; Object.assign(this.p[i], o, { age: 0 }); return; }
    }
    const i = this.free % this.max; this.free = i + 1; Object.assign(this.p[i], o, { age: 0 });
  }
  update(dt, wind) {
    for (let i = 0; i < this.max; i++) {
      const q = this.p[i];
      if (q.life <= 0) { this.size[i] = 0; this.alpha[i] = 0; continue; }
      q.age += dt;
      if (q.age >= q.life) { q.life = 0; this.size[i] = 0; this.alpha[i] = 0; continue; }
      const t = q.age / q.life;
      q.vy -= (q.grav || 0) * dt;
      const drag = Math.exp(-(q.drag || 0) * dt);
      q.vx = q.vx * drag + wind.x * (q.windK || 0) * dt;
      q.vy *= drag;
      q.vz = q.vz * drag + wind.z * (q.windK || 0) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.floor !== undefined && q.y < q.floor) { q.life = 0; this.size[i] = 0; this.alpha[i] = 0; continue; }
      this.pos[i * 3] = q.x; this.pos[i * 3 + 1] = q.y; this.pos[i * 3 + 2] = q.z;
      this.size[i] = q.s0 + (q.s1 - q.s0) * t;
      const fadeIn = q.fadeIn ? Math.min(1, t / q.fadeIn) : 1;
      this.alpha[i] = q.a0 * fadeIn * Math.pow(1 - t, q.fadePow || 1);
      const c = q.colorFn ? q.colorFn(t) : q.c;
      this.col[i * 3] = c[0]; this.col[i * 3 + 1] = c[1]; this.col[i * 3 + 2] = c[2];
      this.soft[i] = q.soft || 0;
    }
    for (const k of ['position', 'aColor', 'aSize', 'aAlpha', 'aSoft']) this.geo.attributes[k].needsUpdate = true;
  }
}

const rand = (a, b) => a + Math.random() * (b - a);
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const FIRE_COLOR = (t) => (t < 0.25 ? lerp3([1, 0.95, 0.7], [1, 0.6, 0.15], t / 0.25) : lerp3([1, 0.6, 0.15], [0.6, 0.12, 0.03], (t - 0.25) / 0.75));
const DARK_SMOKE = (t) => lerp3([0.22, 0.2, 0.19], [0.5, 0.5, 0.52], t);
const GREY_SMOKE = (t) => lerp3([0.55, 0.55, 0.55], [0.75, 0.76, 0.78], t);

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.glow = new Pool(scene, 2500, THREE.AdditiveBlending);
    this.smoke = new Pool(scene, 3000, THREE.NormalBlending);
    this.water = new Pool(scene, 2000, THREE.NormalBlending);
    this.wind = new THREE.Vector3(0.5, 0, -0.25);
    this.emitters = [];
    this.ripples = [];
    this.rippleGeo = new THREE.RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2);
    this.flash = new THREE.PointLight(0xffaa55, 0, 18, 1.6);
    scene.add(this.flash);
    this.flashT = 0;
  }

  setScale(camera, renderer) {
    const h = renderer.domElement.height;
    const s = h * 0.5 * camera.projectionMatrix.elements[5];
    for (const p of [this.glow, this.smoke, this.water]) p.mat.uniforms.uScale.value = s; // aSize is the particle's diameter in world units
  }

  ripple(x, z, { max = 2.2, life = 1.4, color = 0xffffff, opacity = 0.7 } = {}) {
    const m = new THREE.Mesh(this.rippleGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    m.position.set(x, 0.06, z);
    m.scale.setScalar(0.1);
    this.scene.add(m);
    this.ripples.push({ m, age: 0, life, max, opacity });
  }

  flashAt(x, y, z, intensity = 60, color = 0xffaa55) {
    this.flash.position.set(x, y, z);
    this.flash.color.set(color);
    this.flash.intensity = intensity;
    this.flashT = intensity;
  }

  splash(x, z, big = 1) {
    for (let i = 0; i < 140 * big; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.35, up = rand(3.5, 8.5) * (Math.random() < 0.3 ? 1.25 : 1);
      this.water.spawn({
        x: x + Math.cos(a) * r, y: 0.1, z: z + Math.sin(a) * r,
        vx: Math.cos(a) * rand(0.2, 1.4), vy: up, vz: Math.sin(a) * rand(0.2, 1.4),
        grav: 11, drag: 0.4, life: rand(0.9, 1.6), s0: rand(0.12, 0.22), s1: rand(0.04, 0.1),
        a0: 0.9, c: [0.85, 0.93, 1.0], soft: 0.2, floor: -0.05,
      });
    }
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2;
      this.water.spawn({
        x, y: 0.2, z, vx: Math.cos(a) * rand(1, 2.6), vy: rand(0.4, 1.4), vz: Math.sin(a) * rand(1, 2.6),
        grav: 1, drag: 1.6, life: rand(1.2, 2.2), s0: 0.5, s1: 1.6, a0: 0.45, fadeIn: 0.1, c: [0.92, 0.96, 1], soft: 1,
      });
    }
    this.ripple(x, z, { max: 1.6, life: 1.6 });
    setTimeout(() => this.ripple(x, z, { max: 2.6, life: 2.2, opacity: 0.45 }), 250);
  }

  explosion(x, y, z, big = 1) {
    this.flashAt(x, y + 0.8, z, 90 * big);
    for (let i = 0; i < 120 * big; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.5, sp = rand(1.5, 5.5);
      this.glow.spawn({
        x, y: y + 0.2, z,
        vx: Math.cos(th) * Math.cos(ph) * sp, vy: Math.sin(ph) * sp + 1.5, vz: Math.sin(th) * Math.cos(ph) * sp,
        grav: -0.5, drag: 3, life: rand(0.5, 1.1), s0: rand(0.7, 1.3), s1: rand(1.4, 2.4), a0: 1, colorFn: FIRE_COLOR, soft: 1,
      });
    }
    for (let i = 0; i < 70 * big; i++) {
      const th = Math.random() * Math.PI * 2, sp = rand(3, 9);
      this.glow.spawn({
        x, y: y + 0.2, z, vx: Math.cos(th) * sp * 0.6, vy: rand(3, 9), vz: Math.sin(th) * sp * 0.6,
        grav: 12, drag: 0.6, life: rand(0.6, 1.5), s0: 0.09, s1: 0.03, a0: 1, c: [1, 0.75, 0.35], floor: 0,
      });
    }
    for (let i = 0; i < 50 * big; i++) {
      const th = Math.random() * Math.PI * 2, sp = rand(0.5, 2.2);
      this.smoke.spawn({
        x: x + rand(-0.3, 0.3), y: y + rand(0.2, 1), z: z + rand(-0.3, 0.3),
        vx: Math.cos(th) * sp, vy: rand(1, 3), vz: Math.sin(th) * sp,
        drag: 1.2, windK: 1, life: rand(2.5, 4.5), s0: 1, s1: rand(3, 5), a0: 0.75, fadeIn: 0.08, colorFn: DARK_SMOKE, soft: 1,
      });
    }
    this.ripple(x, z, { max: 3, life: 1.2, color: 0xffd8a0, opacity: 0.6 });
  }

  muzzle(x, y, z, dir) {
    this.flashAt(x, y, z, 30, 0xffcc77);
    for (let i = 0; i < 30; i++) {
      const sp = rand(2, 6);
      this.glow.spawn({ x, y, z, vx: dir.x * sp + rand(-0.6, 0.6), vy: dir.y * sp + rand(-0.3, 0.6), vz: dir.z * sp + rand(-0.6, 0.6),
        drag: 5, life: rand(0.15, 0.35), s0: 0.6, s1: 0.2, a0: 1, colorFn: FIRE_COLOR, soft: 1 });
    }
    for (let i = 0; i < 20; i++) {
      const sp = rand(0.5, 2.5);
      this.smoke.spawn({ x, y, z, vx: dir.x * sp, vy: dir.y * sp + 0.4, vz: dir.z * sp, drag: 2, windK: 1,
        life: rand(1.5, 2.5), s0: 0.4, s1: 1.8, a0: 0.5, colorFn: GREY_SMOKE, soft: 1 });
    }
  }

  trail(x, y, z) {
    this.glow.spawn({ x, y, z, vx: 0, vy: 0, vz: 0, life: 0.22, s0: 0.7, s1: 0.15, a0: 1, colorFn: FIRE_COLOR, soft: 1 });
    this.smoke.spawn({ x: x + rand(-0.03, 0.03), y, z: z + rand(-0.03, 0.03), vx: 0, vy: 0.15, vz: 0, drag: 1, windK: 0.6,
      life: rand(0.9, 1.4), s0: 0.18, s1: 0.7, a0: 0.4, colorFn: GREY_SMOKE, soft: 1 });
  }

  // Persistent burning fire at a hit. Returns the emitter so it can be scaled down later.
  addFire(x, y, z, strength = 1) {
    const e = { x, y, z, strength, accF: 0, accS: 0 };
    this.emitters.push(e);
    return e;
  }
  clearFires() { this.emitters.length = 0; }

  update(dt) {
    for (const e of this.emitters) {
      e.accF += dt * 22 * e.strength;
      e.accS += dt * 8 * e.strength;
      while (e.accF > 1) {
        e.accF -= 1;
        this.glow.spawn({ x: e.x + rand(-0.15, 0.15), y: e.y, z: e.z + rand(-0.15, 0.15), vx: rand(-0.15, 0.15), vy: rand(0.8, 1.6), vz: rand(-0.15, 0.15),
          drag: 0.5, windK: 0.4, life: rand(0.45, 0.8), s0: rand(0.5, 0.8) * e.strength, s1: 0.15, a0: 0.95, colorFn: FIRE_COLOR, soft: 1 });
      }
      while (e.accS > 1) {
        e.accS -= 1;
        this.smoke.spawn({ x: e.x + rand(-0.1, 0.1), y: e.y + 0.45, z: e.z + rand(-0.1, 0.1), vx: 0, vy: rand(0.7, 1.2), vz: 0,
          drag: 0.25, windK: 0.9, life: rand(3, 4.5), s0: 0.45, s1: rand(2.2, 3.2) * e.strength, a0: 0.7, fadeIn: 0.15, colorFn: DARK_SMOKE, soft: 1 });
      }
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.age += dt;
      const t = r.age / r.life;
      if (t >= 1) { this.scene.remove(r.m); r.m.material.dispose(); this.ripples.splice(i, 1); continue; }
      r.m.scale.setScalar(0.1 + r.max * (1 - Math.pow(1 - t, 2)));
      r.m.material.opacity = r.opacity * (1 - t);
    }
    if (this.flash.intensity > 0) this.flash.intensity = Math.max(0, this.flash.intensity - dt * this.flashT * 3.5);
    this.glow.update(dt, this.wind);
    this.smoke.update(dt, this.wind);
    this.water.update(dt, this.wind);
  }
}
