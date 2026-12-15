// Coaster Forge 3D — Theme-park Three.js r160 renderer (Ferris wheel, dynamic 3D track, 1–4 cars w/ cheering riders, 4 cameras) + 2D fallback.
(function () {
  const S = {
    host: null,
    gl: null,
    flat: null,
    track: null,
    run: null,
    cam: 'orbit',
    sky: 'day', // day | sunset | night
    trackColor: '#0284c7',
    cars: 3,
    riders: true,
    orbitYaw: -0.58,
    orbitPitch: 0.36,
    orbitZoom: 1.0,
    sparksT: 0
  };

  const SKY_THEMES = {
    day:    { bg: 0xcbe7ff, fog: 0xcbe7ff, hemiSky: 0xe0f2fe, hemiGnd: 0x15803d, hemiInt: 0.95, sunCol: 0xfffbeb, sunInt: 1.35, ground: 0x4ade80, glow: 0.25 },
    sunset: { bg: 0xfdba74, fog: 0xfed7aa, hemiSky: 0xfef3c7, hemiGnd: 0x1e293b, hemiInt: 0.85, sunCol: 0xffedd5, sunInt: 1.25, ground: 0x22c55e, glow: 0.55 },
    night:  { bg: 0x0b1324, fog: 0x0f172a, hemiSky: 0x38bdf8, hemiGnd: 0x064e3b, hemiInt: 0.55, sunCol: 0x93c5fd, sunInt: 0.65, ground: 0x14532d, glow: 0.95 }
  };

  function makeGL(host) {
    const THREE = window.THREE;
    if (!THREE) return null;
    let renderer;
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch (e) {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'stage-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1.5, 0.25, 420);
    const camPos = new THREE.Vector3(20, 26, 72);
    const camLook = new THREE.Vector3(24, 8, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x15803d, 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sun.position.set(42, 75, 48);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -95; sun.shadow.camera.right = 95;
    sun.shadow.camera.top = 95; sun.shadow.camera.bottom = -95;
    sun.shadow.camera.far = 220;
    scene.add(sun);

    // Ground & central park plaza
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.92 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(75, 76, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88 })
    );
    plaza.position.set(28, 0.06, 0);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Distant low-poly park hills + trees
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.95 });
    [[-65, -75, 22, 16], [-10, -88, 28, 22], [65, -80, 24, 18], [115, -55, 26, 20], [-85, 55, 20, 14]].forEach(([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), hillMat);
      m.position.set(x, h * 0.45, z);
      scene.add(m);
    });

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    [[-12, -16], [-6, 18], [18, -26], [38, 24], [62, -22], [75, 22], [10, 32], [52, -38], [-22, 8], [86, -8]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.5, 7), trunkMat);
      trunk.position.set(tx, 1.25, tz);
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(2.0, 4.8, 8), leafMat);
      crown.position.set(tx, 4.4, tz);
      crown.castShadow = true;
      scene.add(trunk, crown);
    });

    // Spinning 3D Ferris Wheel landmark in background
    const ferrisBase = new THREE.Group();
    ferrisBase.position.set(28, 0, -42);
    const fwLegGeo = new THREE.CylinderGeometry(0.35, 0.55, 22, 8);
    const fwLegMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4 });
    [-3.2, 3.2].forEach(zOff => {
      const l1 = new THREE.Mesh(fwLegGeo, fwLegMat);
      l1.position.set(-4.2, 10, zOff); l1.rotation.z = -0.22;
      const l2 = new THREE.Mesh(fwLegGeo, fwLegMat);
      l2.position.set(4.2, 10, zOff); l2.rotation.z = 0.22;
      ferrisBase.add(l1, l2);
    });
    const wheelHub = new THREE.Group();
    wheelHub.position.set(0, 19.5, 0);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.35, metalness: 0.35 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.32, 8, 36), rimMat);
    const rim2 = rim.clone(); rim2.position.z = 1.6;
    const rim1 = rim.clone(); rim1.position.z = -1.6;
    wheelHub.add(rim1, rim2);
    const gondCols = [0x38bdf8, 0xfacc15, 0x34d399, 0xa855f7, 0xf97316, 0xec4899];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 27, 6), fwLegMat);
      spoke.rotation.z = a;
      spoke.position.z = 1.5;
      const spoke2 = spoke.clone(); spoke2.position.z = -1.5;
      const pod = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.5, 2.2),
        new THREE.MeshStandardMaterial({ color: gondCols[i % gondCols.length], emissive: gondCols[i % gondCols.length], emissiveIntensity: 0.2 })
      );
      pod.position.set(Math.cos(a) * 13.5, Math.sin(a) * 13.5, 0);
      wheelHub.add(spoke, spoke2, pod);
    }
    ferrisBase.add(wheelHub);
    scene.add(ferrisBase);

    // Dynamic track group
    const trackGroup = new THREE.Group();
    scene.add(trackGroup);

    // 4-car coaster pool (constant scale, revealed 1..S.cars)
    function makeCar(idx) {
      const isLead = idx === 0;
      const car = new THREE.Group();
      const bodyCol = isLead ? 0xef4444 : [0xf97316, 0xeab308, 0x06b6d4][idx % 3];
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.85, 1.38),
        new THREE.MeshStandardMaterial({ color: bodyCol, metalness: 0.28, roughness: 0.28 })
      );
      body.position.y = 0.56;
      body.castShadow = true;

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.18, 1.43),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      trim.position.y = 0.28;

      const seatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const lapMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 });
      const seatBackGeo = new THREE.BoxGeometry(0.24, 0.48, 1.02);
      const cushionGeo = new THREE.BoxGeometry(0.38, 0.14, 1.02);
      const lapGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.06, 8);
      lapGeo.rotateX(Math.PI / 2);
      [-0.05, -0.78].forEach(sx => {
        const back = new THREE.Mesh(seatBackGeo, seatMat); back.position.set(sx, 0.92, 0);
        const cushion = new THREE.Mesh(cushionGeo, seatMat); cushion.position.set(sx + 0.20, 0.76, 0);
        const lap = new THREE.Mesh(lapGeo, lapMat); lap.position.set(sx + 0.34, 1.02, 0);
        car.add(back, cushion, lap);
      });

      const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12);
      wheelGeo.rotateX(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65 });
      [[0.65, 0.18, 0.58], [0.65, 0.18, -0.58], [-0.65, 0.18, 0.58], [-0.65, 0.18, -0.58]].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat); w.position.set(wx, wy, wz); car.add(w);
      });

      if (isLead) {
        const nose = new THREE.Mesh(
          new THREE.ConeGeometry(0.68, 0.9, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.28, roughness: 0.28 })
        );
        nose.rotation.z = -Math.PI / 2;
        nose.position.set(1.45, 0.52, 0);
        car.add(nose);
      }

      // 4 cheering 3D riders
      const riders = new THREE.Group();
      const armPivots = [];
      const shirtCols = [0x2563eb, 0x16a34a, 0x9333ea, 0xeab308, 0xdb2777, 0x0891b2];
      const skinCols = [0xfdba74, 0xe0ac69, 0x8d5524, 0xfcd5b5];
      const hairCols = [0x1e293b, 0x78350f, 0xd97706, 0x0f172a];
      const torsoGeo = new THREE.CylinderGeometry(0.16, 0.19, 0.52, 10);
      const headGeo = new THREE.SphereGeometry(0.20, 12, 10);
      const hairGeo = new THREE.SphereGeometry(0.19, 10, 8);
      const armGeo = new THREE.CylinderGeometry(0.048, 0.052, 0.46, 8);

      [[0.18, -0.30], [0.18, 0.30], [-0.54, -0.30], [-0.54, 0.30]].forEach(([rx, rz], rIdx) => {
        const cShift = idx * 2 + rIdx;
        const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCols[cShift % shirtCols.length], roughness: 0.55 });
        const skinMat = new THREE.MeshStandardMaterial({ color: skinCols[cShift % skinCols.length], roughness: 0.65 });
        const hairMat = new THREE.MeshStandardMaterial({ color: hairCols[cShift % hairCols.length], roughness: 0.75 });
        const torso = new THREE.Mesh(torsoGeo, shirtMat); torso.position.set(rx, 1.12, rz); torso.castShadow = true;
        const head = new THREE.Mesh(headGeo, skinMat); head.position.set(rx, 1.54, rz); head.castShadow = true;
        const hair = new THREE.Mesh(hairGeo, hairMat); hair.position.set(rx - 0.04, 1.61, rz); hair.scale.set(1.02, 0.85, 1.02);
        riders.add(torso, head, hair);

        [-1, 1].forEach(sideSign => {
          const pivot = new THREE.Group();
          pivot.position.set(rx + 0.04, 1.32, rz + sideSign * 0.18);
          const arm = new THREE.Mesh(armGeo, shirtMat); arm.position.set(0, 0.22, 0);
          pivot.add(arm);
          const baseX = sideSign * 0.35;
          pivot.rotation.set(baseX, 0, -0.18);
          riders.add(pivot);
          armPivots.push({ pivot, baseX, phase: cShift * 1.2 + (sideSign > 0 ? 0.5 : 0) });
        });
      });

      car.userData.riders = riders;
      car.userData.armPivots = armPivots;
      car.add(body, trim, riders);
      scene.add(car);
      return car;
    }

    const carPool = [0, 1, 2, 3].map(makeCar);

    // Spark particles for LSM boost & brakes
    const sparkGroup = new THREE.Group();
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const sparks = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), sparkMat);
      sp.visible = false;
      sparks.push(sp);
      sparkGroup.add(sp);
    }
    scene.add(sparkGroup);

    function rebuildTrack() {
      while (trackGroup.children.length) {
        const ch = trackGroup.children[0];
        trackGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
      }
      if (!S.track || !S.track.pts || S.track.pts.length < 2) return;

      const pts = S.track.pts;
      const spineColor = new THREE.Color(S.trackColor || '#0284c7');
      const spineMat = new THREE.MeshStandardMaterial({ color: spineColor, metalness: 0.42, roughness: 0.28 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.2 });
      const colMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.45 });
      const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
      const boostMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, emissiveIntensity: 0.8 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xf59e0b, emissiveIntensity: 0.55 });
      const brakeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.45 });
      const liftMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35 });

      const cVecs = [], lVecs = [], rVecs = [];
      const stride = Math.max(1, Math.floor(pts.length / 260));
      for (let i = 0; i < pts.length; i += stride) {
        const p = pts[i];
        cVecs.push(new THREE.Vector3(p.x - p.ux * 0.22, p.y - p.uy * 0.22, p.z - p.uz * 0.22));
        lVecs.push(new THREE.Vector3(p.x - p.rx * 0.58, p.y - p.ry * 0.58, p.z - p.rz * 0.58));
        rVecs.push(new THREE.Vector3(p.x + p.rx * 0.58, p.y + p.ry * 0.58, p.z + p.rz * 0.58));
      }
      const lastP = pts[pts.length - 1];
      cVecs.push(new THREE.Vector3(lastP.x - lastP.ux * 0.22, lastP.y - lastP.uy * 0.22, lastP.z - lastP.uz * 0.22));
      lVecs.push(new THREE.Vector3(lastP.x - lastP.rx * 0.58, lastP.y - lastP.ry * 0.58, lastP.z - lastP.rz * 0.58));
      rVecs.push(new THREE.Vector3(lastP.x + lastP.rx * 0.58, lastP.y + lastP.ry * 0.58, lastP.z + lastP.rz * 0.58));

      const segs = Math.min(360, Math.max(60, Math.round(S.track.totalLength / 1.1)));
      const spine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cVecs), segs, 0.2, 8, false), spineMat);
      const railL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lVecs), segs, 0.11, 8, false), railMat);
      const railR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rVecs), segs, 0.11, 8, false), railMat);
      spine.castShadow = true; railL.castShadow = true; railR.castShadow = true;
      trackGroup.add(spine, railL, railR);

      // Station platform & Arch + Finish Arch
      const p0 = pts[0];
      const platform = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.45, 3.6),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
      );
      platform.position.set(5, p0.y - 0.5, 0);
      trackGroup.add(platform);

      const archMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
      const bannerMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.35 });
      const addGate = (pt, colMatGate) => {
        const g = new THREE.Group();
        g.position.set(pt.x, pt.y, pt.z);
        const basis = new THREE.Matrix4().makeBasis(
          new THREE.Vector3(pt.tx, pt.ty, pt.tz),
          new THREE.Vector3(pt.ux, pt.uy, pt.uz),
          new THREE.Vector3(pt.rx, pt.ry, pt.rz)
        );
        g.quaternion.setFromRotationMatrix(basis);
        const postGeo = new THREE.BoxGeometry(0.28, 3.2, 0.28);
        const pL = new THREE.Mesh(postGeo, archMat); pL.position.set(0, 1.5, -1.35);
        const pR = new THREE.Mesh(postGeo, archMat); pR.position.set(0, 1.5, 1.35);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 3.1), colMatGate); top.position.set(0, 3.15, 0);
        g.add(pL, pR, top);
        trackGroup.add(g);
      };
      addGate(pts[Math.min(12, pts.length - 1)], bannerMat);
      addGate(lastP, new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x22c55e, emissiveIntensity: 0.35 }));

      // Cross-ties, zone coils/fins, and support pillars placed smoothly along arc length
      const tieGeo = new THREE.BoxGeometry(0.18, 0.14, 1.36);
      const coilGeo = new THREE.BoxGeometry(0.55, 0.22, 0.44);
      const colGeo = new THREE.CylinderGeometry(0.22, 0.3, 1, 8);
      const basis = new THREE.Matrix4();

      let nextTieS = 0;
      let nextColS = 2;
      for (let s = 0; s <= S.track.totalLength; s += 1.4) {
        const pt = S.track.sampleAt(s);
        if (s >= nextTieS) {
          nextTieS += 1.5;
          const m = new THREE.Mesh(tieGeo, pt.zone === 'lift' ? liftMat : sleeperMat);
          m.position.set(pt.x - pt.ux * 0.08, pt.y - pt.uy * 0.08, pt.z - pt.uz * 0.08);
          basis.makeBasis(
            new THREE.Vector3(pt.tx, pt.ty, pt.tz),
            new THREE.Vector3(pt.ux, pt.uy, pt.uz),
            new THREE.Vector3(pt.rx, pt.ry, pt.rz)
          );
          m.quaternion.setFromRotationMatrix(basis);
          trackGroup.add(m);

          if (pt.zone === 'boost' || pt.zone === 'brake' || pt.zone === 'trim') {
            const modMat = pt.zone === 'boost' ? boostMat : pt.zone === 'trim' ? trimMat : brakeMat;
            const mod = new THREE.Mesh(coilGeo, modMat);
            mod.position.set(pt.x + pt.ux * 0.06, pt.y + pt.uy * 0.06, pt.z + pt.uz * 0.06);
            mod.quaternion.copy(m.quaternion);
            trackGroup.add(mod);
          }
        }

        // Only place vertical pillars below upright sections (skip elevated loop walls & ceiling)
        if (s >= nextColS) {
          nextColS += 8.5;
          if (pt.y > 1.8 && pt.uy > 0.65 && !(pt.zone === 'loop' && pt.y > 4.2)) {
            const hCol = pt.y - 0.25;
            const col = new THREE.Mesh(colGeo, colMat);
            col.scale.set(1, hCol, 1);
            col.position.set(pt.x, hCol * 0.5, pt.z);
            col.castShadow = true;
            trackGroup.add(col);
          }
        }
      }
    }

    function placeCar(carObj, sVal) {
      if (!S.track) return null;
      const pt = S.track.sampleAt(Math.max(0, Math.min(S.track.totalLength, sVal)));
      carObj.position.set(pt.x, pt.y, pt.z);
      const m = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(pt.tx, pt.ty, pt.tz),
        new THREE.Vector3(pt.ux, pt.uy, pt.uz),
        new THREE.Vector3(pt.rx, pt.ry, pt.rz)
      );
      carObj.quaternion.setFromRotationMatrix(m);
      return pt;
    }

    function applySky() {
      const th = SKY_THEMES[S.sky] || SKY_THEMES.day;
      scene.background = new THREE.Color(th.bg);
      scene.fog = new THREE.Fog(th.fog, 110, 300);
      hemi.color.setHex(th.hemiSky);
      hemi.groundColor.setHex(th.hemiGnd);
      hemi.intensity = th.hemiInt;
      sun.color.setHex(th.sunCol);
      sun.intensity = th.sunInt;
      groundMat.color.setHex(th.ground);
      rimMat.emissiveIntensity = th.glow;
    }

    // Orbit drag + wheel zoom controls
    let drag = null;
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', e => {
      if (S.cam !== 'orbit') return;
      drag = { x: e.clientX, y: e.clientY, yaw: S.orbitYaw, pitch: S.orbitPitch };
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove', e => {
      if (!drag) return;
      S.orbitYaw = drag.yaw + (e.clientX - drag.x) * 0.008;
      S.orbitPitch = Math.max(0.12, Math.min(1.25, drag.pitch + (e.clientY - drag.y) * 0.006));
      draw();
    });
    dom.addEventListener('pointerup', () => { drag = null; });
    dom.addEventListener('wheel', e => {
      if (S.cam !== 'orbit') return;
      e.preventDefault();
      S.orbitZoom = Math.max(0.45, Math.min(2.1, S.orbitZoom + e.deltaY * 0.001));
      draw();
    }, { passive: false });

    let lastW = 0, lastH = 0;
    function resize(redraw = false) {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      if (w !== lastW || h !== lastH) {
        lastW = w; lastH = h;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (redraw) draw();
      }
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize(true)) : null;
    if (ro) ro.observe(host);
    const onWinResize = () => resize(true);
    window.addEventListener('resize', onWinResize);
    const onRestored = () => draw();
    dom.addEventListener('webglcontextrestored', onRestored);

    function draw() {
      resize(false);
      applySky();

      // Spin background Ferris wheel gently
      wheelHub.rotation.z = performance.now() * 0.00022;

      const sLead = S.run ? S.run.s : 8.5;
      const gForce = S.run ? S.run.gForce : 1.0;
      const rolling = S.run && S.run.phase === 'running';
      const leadPose = placeCar(carPool[0], sLead);

      const tWave = performance.now() * 0.012;
      carPool.forEach((car, idx) => {
        car.visible = idx < S.cars;
        if (!car.visible) return;
        if (idx > 0) placeCar(car, Math.max(0, sLead - idx * 2.55));
        car.userData.riders.visible = !!S.riders;
        if (S.riders) {
          const airtimeBoost = rolling && gForce < 0.4 ? -0.35 : 0;
          car.userData.armPivots.forEach(p => {
            p.pivot.rotation.x = p.baseX + airtimeBoost + (rolling ? Math.sin(tWave + p.phase) * 0.2 : 0);
          });
        }
      });

      // Boost / Trim / Brake sparks
      const zone = leadPose ? leadPose.zone : 'flat';
      const showSparks = rolling && leadPose && (zone === 'boost' || ((zone === 'brake' || zone === 'trim') && Math.abs(S.run.v) > 2));
      if (showSparks) {
        sparkMat.color.setHex(zone === 'boost' ? 0x22d3ee : zone === 'trim' ? 0xf59e0b : 0xf97316);
        S.sparksT += 0.04;
      }
      sparks.forEach((sp, i) => {
        sp.visible = !!showSparks;
        if (showSparks) {
          const ph = (S.sparksT * 4 + i * 0.19) % 1;
          sp.position.set(
            leadPose.x - leadPose.tx * ph * 3.0 + leadPose.rx * Math.sin(i * 5 + S.sparksT * 10) * 0.6,
            leadPose.y - leadPose.ty * ph * 3.0 + leadPose.uy * (0.2 + ph * 0.7),
            leadPose.z - leadPose.tz * ph * 3.0 + leadPose.rz * Math.cos(i * 4) * 0.6
          );
        }
      });

      // Cameras
      const bounds = S.track ? S.track.bounds : { cx: 25, cy: 10, cz: 0, span: 65 };
      if (S.cam === 'pov' && leadPose) {
        const eye = new THREE.Vector3(
          leadPose.x + leadPose.ux * 1.78 + leadPose.tx * 0.9,
          leadPose.y + leadPose.uy * 1.78 + leadPose.ty * 0.9,
          leadPose.z + leadPose.uz * 1.78 + leadPose.tz * 0.9
        );
        const tgt = eye.clone().add(new THREE.Vector3(leadPose.tx * 16 - leadPose.ux * 0.4, leadPose.ty * 16 - leadPose.uy * 0.4, leadPose.tz * 16 - leadPose.uz * 0.4));
        camera.up.set(leadPose.ux, leadPose.uy, leadPose.uz);
        camera.position.copy(eye);
        camera.lookAt(tgt);
      } else if (S.cam === 'chase' && leadPose) {
        camera.up.set(0, 1, 0);
        const wantPos = new THREE.Vector3(
          leadPose.x - leadPose.tx * 11 + leadPose.ux * 4.5,
          Math.max(4.5, leadPose.y - leadPose.ty * 11 + leadPose.uy * 4.5 + 1.5),
          leadPose.z - leadPose.tz * 11 + leadPose.uz * 4.5
        );
        const wantLook = new THREE.Vector3(leadPose.x + leadPose.tx * 6, leadPose.y + leadPose.ty * 6 + 1, leadPose.z + leadPose.tz * 6);
        camPos.lerp(wantPos, 0.22);
        camLook.lerp(wantLook, 0.25);
        camera.position.copy(camPos);
        camera.lookAt(camLook);
      } else if (S.cam === 'side') {
        camera.up.set(0, 1, 0);
        const dist = Math.max(58, bounds.span * 1.05);
        camera.position.set(bounds.cx, Math.max(16, bounds.cy + 8), bounds.cz + dist);
        camera.lookAt(bounds.cx, bounds.cy * 0.9, bounds.cz);
      } else {
        camera.up.set(0, 1, 0);
        const dist = Math.max(52, bounds.span * 0.98) * S.orbitZoom;
        const px = bounds.cx + Math.cos(S.orbitPitch) * Math.sin(S.orbitYaw) * dist;
        const py = Math.max(5, bounds.cy * 0.8 + Math.sin(S.orbitPitch) * dist);
        const pz = bounds.cz + Math.cos(S.orbitPitch) * Math.cos(S.orbitYaw) * dist;
        camera.position.set(px, py, pz);
        camera.lookAt(bounds.cx, bounds.cy * 0.85, bounds.cz);
      }

      renderer.render(scene, camera);
    }

    resize(false);
    return {
      draw,
      rebuildTrack,
      dispose: () => {
        if (ro) ro.disconnect();
        window.removeEventListener('resize', onWinResize);
        dom.removeEventListener('webglcontextrestored', onRestored);
        renderer.dispose();
      }
    };
  }

  // ---------- 2D Canvas WebGL Fallback ----------
  function makeFlat(host) {
    const cv = document.createElement('canvas');
    cv.className = 'stage-canvas';
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    function draw() {
      const w = Math.max(240, host.clientWidth || 640);
      const h = Math.max(200, host.clientHeight || 420);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.fillStyle = S.sky === 'night' ? '#0b1324' : S.sky === 'sunset' ? '#fed7aa' : '#dbeafe';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, h - 36, w, 36);
      if (!S.track || !S.track.pts.length) return;
      const b = S.track.bounds;
      const xSpan = Math.max(20, b.maxX - b.minX);
      const ySpan = Math.max(18, b.maxY);
      const xOf = x => 32 + ((x - b.minX) / xSpan) * (w - 64);
      const yOf = y => h - 42 - (y / ySpan) * (h - 110);
      ctx.strokeStyle = S.trackColor || '#0284c7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      S.track.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(xOf(p.x), yOf(p.y)) : ctx.lineTo(xOf(p.x), yOf(p.y))));
      ctx.stroke();
      const sLead = S.run ? S.run.s : 8.5;
      const p = S.track.sampleAt(sLead);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(xOf(p.x) - 10, yOf(p.y) - 10, 20, 10);
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
    if (ro) ro.observe(host);
    return { draw, rebuildTrack: draw, dispose: () => { if (ro) ro.disconnect(); } };
  }

  function init(host) {
    if (S.gl && S.gl.dispose) S.gl.dispose();
    if (S.flat && S.flat.dispose) S.flat.dispose();
    S.gl = null; S.flat = null; S.host = host;
    host.innerHTML = '';
    S.gl = makeGL(host);
    if (!S.gl) S.flat = makeFlat(host);
    draw();
    requestAnimationFrame(draw);
    return S.gl ? 'gl' : 'flat';
  }

  function setTrack(track, opts = {}) {
    S.track = track;
    if (opts.trackColor) S.trackColor = opts.trackColor;
    if (opts.cars) S.cars = opts.cars;
    if (opts.riders !== undefined) S.riders = !!opts.riders;
    if (opts.sky) S.sky = opts.sky;
    if (S.gl) S.gl.rebuildTrack();
    else if (S.flat) S.flat.rebuildTrack();
    draw();
  }

  function setConfig(opts = {}) {
    if (opts.cars) S.cars = opts.cars;
    if (opts.riders !== undefined) S.riders = !!opts.riders;
    if (opts.sky) S.sky = opts.sky;
    if (opts.trackColor && opts.trackColor !== S.trackColor) {
      S.trackColor = opts.trackColor;
      if (S.gl) S.gl.rebuildTrack();
    }
    draw();
  }

  function setRun(run) {
    S.run = run;
    draw();
  }

  function setCam(mode) {
    S.cam = ['orbit', 'pov', 'chase', 'side'].includes(mode) ? mode : 'orbit';
    draw();
  }

  function draw() {
    if (S.gl) S.gl.draw();
    else if (S.flat) S.flat.draw();
  }

  window.CoasterForge3D = {
    get mode() { return S.gl ? 'gl' : 'flat'; },
    init, setTrack, setConfig, setRun, setCam, draw
  };
})();
