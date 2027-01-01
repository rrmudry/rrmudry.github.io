/**
 * Origin: viewer/motion.js from Filamech (https://github.com/daniloc/filamech)
 * Copyright 2026 Danilo Campos (https://pandora.associates)
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * Note: Logic is unmodified from upstream (attribution header added).
 */
import * as THREE from 'three'

/**
 * Reusable motion controller for articulated Filamech glTF 2.0 (.glb) humanoids.
 *
 * Usage:
 *   const gltf = await new GLTFLoader().loadAsync('./maintenance.glb')
 *   const bot = new HumanoidController(gltf)
 *   scene.add(bot.root)
 *   bot.setState('Walk')
 *   // In your render loop:
 *   bot.update(dt)
 */
export class HumanoidController {
  /**
   * @param {{ scene: THREE.Object3D, animations?: THREE.AnimationClip[] }} gltf
   * @param {{
   *   walkSpeed?: number,
   *   runSpeed?: number,
   *   turnRate?: number,
   *   accel?: number,
   *   defaultState?: string,
   *   fadeSeconds?: number,
   * }} [options]
   */
  constructor(gltf, options = {}) {
    this.root = gltf.scene
    this.mixer = new THREE.AnimationMixer(this.root)
    const loco = gltf.asset?.extras?.filamech?.locomotion ?? {}
    /** @type {Map<string, number>} */
    this.clipSpeeds = new Map()
    for (const [name, info] of Object.entries(loco)) {
      if (typeof info?.speed === 'number' && info.speed > 0) {
        this.clipSpeeds.set(name.toLowerCase(), info.speed)
      }
    }
    this.walkSpeed = options.walkSpeed ?? loco.Walk?.speed ?? 0.9
    this.runSpeed = options.runSpeed ?? loco.Run?.speed ?? 2.1
    this.speedScale = options.speedScale ?? 1
    this.turnRate = options.turnRate ?? 2.4
    this.accel = options.accel ?? 6.5
    this.defaultFade = options.fadeSeconds ?? 0.22

    /** @type {Map<string, THREE.AnimationAction>} */
    this.actions = new Map()
    /** @type {Map<string, string>} */
    this.canonicalNames = new Map()
    /** @type {string[]} */
    this.clipNames = []

    for (const clip of gltf.animations ?? []) {
      const action = this.mixer.clipAction(clip)
      action.enabled = true
      action.setLoop(THREE.LoopRepeat, Infinity)
      const key = clip.name.toLowerCase()
      this.actions.set(key, action)
      this.canonicalNames.set(key, clip.name)
      this.clipNames.push(clip.name)
    }

    /** @type {Map<string, THREE.Object3D>} */
    this.nodes = new Map()
    this.root.traverse((obj) => {
      if (obj.name) this.nodes.set(obj.name, obj)
    })

    /** @type {Map<string, THREE.Quaternion>} */
    this.jointOffsets = new Map()
    this._offsetEuler = new THREE.Euler(0, 0, 0, 'XYZ')

    this.state = ''
    this.timeScale = this.speedScale
    this.speed = 0
    this.targetSpeed = 0
    this.turnInput = 0
    this.heading = 0
    this._driving = false
    this._forwardInput = 0
    this._sprint = false
    this._manualState = null

    const startState = options.defaultState ?? (this.actions.has('stand') ? 'Stand' : this.clipNames[0])
    if (startState) this.setState(startState, 0)
  }

  /**
   * Return the FK-calibrated base ground speed (m/s) for a locomotion clip.
   * @param {string} name
   */
  getLocomotionSpeed(name) {
    const key = String(name).toLowerCase()
    if (this.clipSpeeds.has(key)) return this.clipSpeeds.get(key)
    if (key === 'walk') return this.walkSpeed
    if (key === 'run') return this.runSpeed
    return 0
  }

  /**
   * Crossfade to a named animation clip (case-insensitive: 'Stand', 'Walk', 'Run', ...).
   * @param {string} name
   * @param {number} [fadeSeconds]
   * @param {boolean} [fromDrive]
   */
  setState(name, fadeSeconds = this.defaultFade, fromDrive = false) {
    if (!fromDrive) {
      this._driving = false
      this._forwardInput = 0
      this._sprint = false
      this.speed = 0
      this.targetSpeed = 0
      this.turnInput = 0
      this.timeScale = this.speedScale
    }
    const key = String(name).toLowerCase()
    const next = this.actions.get(key)
    if (!next) return false
    const canonical = this.canonicalNames.get(key) ?? name
    if (this.state === canonical) return true

    const prev = this.state ? this.actions.get(this.state.toLowerCase()) : undefined
    next.reset()
    next.setEffectiveTimeScale(this.timeScale)
    next.setEffectiveWeight(1)
    next.play()
    if (prev && prev !== next && fadeSeconds > 0) {
      prev.crossFadeTo(next, fadeSeconds, false)
    } else if (prev && prev !== next) {
      prev.stop()
    }
    this.state = canonical
    return true
  }

  get isDriving() {
    return this._driving
  }

  /**
   * Drive locomotion in the ground plane. When forward is non-zero the controller
   * smoothly ramps velocity and switches between Stand, Walk, and Run while
   * keeping animation cadence locked 1:1 to the calibrated stride speed.
   * @param {{ forward?: number, turn?: number, sprint?: boolean }} input
   */
  setLocomotion({ forward = 0, turn = 0, sprint = false } = {}) {
    const f = THREE.MathUtils.clamp(forward, -1, 1)
    const t = THREE.MathUtils.clamp(turn, -1, 1)
    this._forwardInput = f
    this._sprint = !!sprint
    this.turnInput = t
    const maxSpeed = (sprint ? this.runSpeed : this.walkSpeed) * this.speedScale
    this.targetSpeed = f * maxSpeed
    this._driving = Math.abs(f) > 0.01 || Math.abs(t) > 0.01
    if (this._driving) this._manualState = null
  }

  /**
   * Scale both animation cadence and ground speed together to preserve foot lock.
   * @param {number} scale
   */
  setSpeedScale(scale) {
    this.speedScale = Math.max(0.05, scale)
    if (this._driving) {
      const maxSpeed = (this._sprint ? this.runSpeed : this.walkSpeed) * this.speedScale
      this.targetSpeed = this._forwardInput * maxSpeed
    } else {
      this.setTimeScale(this.speedScale)
    }
  }

  /**
   * Directly set normalized locomotion speed (0 = Stand, ~0.5 = Walk, 1 = Run).
   * @param {number} normalized
   */
  setSpeed(normalized) {
    const n = THREE.MathUtils.clamp(normalized, 0, 1)
    if (n < 0.08) {
      this.targetSpeed = 0
      this.setState('Stand')
      this.setTimeScale(1)
    } else if (n < 0.65) {
      this.targetSpeed = n * this.runSpeed
      this.setState('Walk')
      this.setTimeScale(THREE.MathUtils.clamp(n / 0.44, 0.55, 1.5))
    } else {
      this.targetSpeed = n * this.runSpeed
      this.setState('Run')
      this.setTimeScale(THREE.MathUtils.clamp(n / 0.9, 0.75, 1.6))
    }
  }

  /**
   * Set playback speed multiplier for the active animation.
   * @param {number} scale
   */
  setTimeScale(scale) {
    this.timeScale = Math.max(0, scale)
    const active = this.state ? this.actions.get(this.state.toLowerCase()) : undefined
    if (active) active.setEffectiveTimeScale(this.timeScale)
  }

  /**
   * Layer an additive local Euler offset (radians) on top of the active animation.
   * @param {string} jointName
   * @param {number} rx
   * @param {number} ry
   * @param {number} rz
   */
  setJointOffset(jointName, rx = 0, ry = 0, rz = 0) {
    if (Math.abs(rx) < 1e-5 && Math.abs(ry) < 1e-5 && Math.abs(rz) < 1e-5) {
      this.jointOffsets.delete(jointName)
      return
    }
    this._offsetEuler.set(rx, ry, rz, 'XYZ')
    this.jointOffsets.set(jointName, new THREE.Quaternion().setFromEuler(this._offsetEuler))
  }

  clearJointOffsets() {
    this.jointOffsets.clear()
  }

  resetPosition() {
    this.root.position.set(0, 0, 0)
    this.heading = 0
    this.root.rotation.y = 0
    this.speed = 0
    this.targetSpeed = 0
  }

  /**
   * Advance locomotion, animation playback, and procedural joint offsets.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    const safeDt = Math.min(Math.max(dt, 0), 0.1)

    if (this._driving || Math.abs(this.speed) > 0.005) {
      const alpha = 1 - Math.exp(-this.accel * safeDt)
      this.speed += (this.targetSpeed - this.speed) * alpha
      if (Math.abs(this.speed) < 0.01 && Math.abs(this.targetSpeed) < 0.01) {
        this.speed = 0
      }

      if (Math.abs(this.turnInput) > 0.001) {
        this.heading += this.turnInput * this.turnRate * safeDt
        this.root.rotation.y = this.heading
      }

      if (Math.abs(this.speed) > 0.001) {
        this.root.position.x += Math.sin(this.heading) * this.speed * safeDt
        this.root.position.z += Math.cos(this.heading) * this.speed * safeDt
      }

      const absSpeed = Math.abs(this.speed)
      const switchThreshold = Math.max(this.walkSpeed * 1.15, (this.walkSpeed + this.runSpeed) * 0.5) * this.speedScale
      if (absSpeed < 0.02 * this.speedScale) {
        if (this.actions.has('stand')) this.setState('Stand', this.defaultFade, true)
        this.setTimeScale(this.speedScale)
      } else if (absSpeed < switchThreshold) {
        if (this.actions.has('walk')) this.setState('Walk', this.defaultFade, true)
        const rate = THREE.MathUtils.clamp(absSpeed / this.walkSpeed, 0.05, 3.0)
        this.setTimeScale(this.speed < 0 ? -rate : rate)
      } else {
        if (this.actions.has('run')) this.setState('Run', this.defaultFade, true)
        const rate = THREE.MathUtils.clamp(absSpeed / this.runSpeed, 0.05, 3.0)
        this.setTimeScale(this.speed < 0 ? -rate : rate)
      }
    }

    this.mixer.update(safeDt)

    for (const [name, offset] of this.jointOffsets) {
      const node = this.nodes.get(name)
      if (node) node.quaternion.multiply(offset)
    }
  }

  dispose() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.root)
  }
}
