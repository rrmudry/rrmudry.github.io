// Roller Coaster Energy Lab — 3D Theme-Park Roller Coaster (Three.js r160) + 2D Canvas WebGL fallback.
// World coordinates: x maps progress u in [0, 1] -> x in [-26, +26], height h in meters -> y in [0.5, 36] (scale 0.85).
// Dual steel tubular rails, truss support columns, A/B/C/D illuminated station portals, 2-car coaster train,
// friction spark particles, genuine rollback animation when mechanical energy runs out, and 3 camera modes.

(function () {
  const CE = window.CE;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]fast\b/.test(location.search) ? 5 : 1;

  const S = {
    host: null, gl: null, flat: null, visible: true, cam: 'park',
    cfg: { m: 500, hA: 20, hC: 10, hD: 15, friction: false, fricDrop: 6, loaded: false },
    u: 0.04, speedSign: 1, rolling: false, run: null, raf: 0, last: 0, sparksT: 0
  };

  const trackX = u => -26 + u * 52;
  const trackY = (u, cfg) => 0.9 + CE.trackHeight(u, cfg.hA, cfg.hC, cfg.hD) * 0.52;
  const trackZ = u => Math.sin(u * Math.PI * 2.15) * 4.5;

  function makeState(u, extra) {
    return Object.assign(
      CE.energyAt(u, S.cfg),
      { friction: !!S.cfg.friction, loaded: !!S.cfg.loaded, rolling: S.rolling },
      extra
    );
  }

  function stop() {
    S.run = null;
    S.rolling = false;
  }

  function configure(nextCfg) {
    const prevKey = `${S.cfg.hA}|${S.cfg.hC}|${S.cfg.hD}|${S.cfg.friction}`;
    Object.assign(S.cfg, { loaded: false }, nextCfg);
    const nextKey = `${S.cfg.hA}|${S.cfg.hC}|${S.cfg.hD}|${S.cfg.friction}`;
    if (S.gl && prevKey !== nextKey) S.gl.rebuildTrack();
    drawNow();
  }

  function parkAt(u, nextCfg) {
    stop();
    if (nextCfg) configure(nextCfg);
    S.u = Math.max(0.01, Math.min(0.98, u));
    S.speedSign = 1;
    const st = makeState(S.u);
    drawNow();
    return st;
  }

  function runRide({ cfg, pauseAtU = null, onFrame, onDone }) {
    stop();
    if (cfg) configure(cfg);
    const check = CE.clearsTrack(S.cfg);
    const targetEnd = pauseAtU !== null ? pauseAtU : CE.STATION_U.D;
    S.u = CE.STATION_U.A;
    S.speedSign = 1;
    S.rolling = true;
    S.run = {
      targetEnd,
      stallU: !check.clears && targetEnd >= check.stallU ? check.stallU : null,
      phase: 'forward', // forward | pause_top | rollback
      pauseT: 0,
      onFrame,
      onDone
    };
    kick();
  }

  function stepRide(dt) {
    const R = S.run;
    if (!R) return;
    const st = CE.energyAt(S.u, S.cfg);
    const vVis = Math.max(2.6, st.v) * (calm ? 0.65 : 1) * 0.0135;

    if (R.phase === 'forward') {
      S.speedSign = 1;
      S.u += vVis * dt;
      if (R.stallU && S.u >= R.stallU - 0.008) {
        S.u = R.stallU - 0.008;
        R.phase = 'pause_top';
        R.pauseT = 0;
        const stallState = makeState(S.u, { v: 0, stalled: true, rolling: true });
        R.onFrame && R.onFrame(stallState);
        return;
      }
      if (S.u >= R.targetEnd) {
        S.u = R.targetEnd;
        S.rolling = false;
        S.run = null;
        const finalSt = makeState(S.u, { stalled: false, rolling: false });
        R.onFrame && R.onFrame(finalSt);
        R.onDone && R.onDone(finalSt);
        return;
      }
      const cur = makeState(S.u, { stalled: false, rolling: true });
      R.onFrame && R.onFrame(cur);
    } else if (R.phase === 'pause_top') {
      R.pauseT += dt;
      if (R.pauseT >= 0.45) R.phase = 'rollback';
    } else if (R.phase === 'rollback') {
      S.speedSign = -1;
      S.u -= vVis * dt;
      const cur = makeState(Math.max(CE.STATION_U.B, S.u), { stalled: true, rolling: true });
      R.onFrame && R.onFrame(cur);
      if (S.u <= CE.STATION_U.B) {
        S.u = CE.STATION_U.B;
        S.rolling = false;
        S.run = null;
        const doneSt = makeState(S.u, { v: 0, stalled: true, rolling: false });
        R.onFrame && R.onFrame(doneSt);
        R.onDone && R.onDone(doneSt);
      }
    }
  }

  function frame(now) {
    S.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000)) * FAST;
    S.last = now;
    if (S.run) stepRide(dt);
    if (S.cfg.friction && S.rolling) S.sparksT += dt;
    drawNow();
    if ((S.run || (S.cfg.friction && S.rolling)) && S.visible) {
      S.raf = requestAnimationFrame(frame);
    }
  }

  function kick() {
    if (!S.visible || S.raf) return;
    S.last = performance.now();
    S.raf = requestAnimationFrame(frame);
  }

  function drawNow() {
    if (S.gl) S.gl.draw();
    else if (S.flat) S.flat.draw();
  }

  // ---------- Three.js WebGL Engine ----------
  function makeGL(host) {
    const THREE = window.THREE;
    if (!THREE) return null;
    let renderer;
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch (e) { return null; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'view3d-canvas';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1.5, 0.2, 260);
    const camPos = new THREE.Vector3(0, 18, 48);
    const camLook = new THREE.Vector3(0, 9, 0);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x15803d, 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sun.position.set(18, 42, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
    sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -16;
    scene.add(sun);

    // Park terrain & plaza grid
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 140),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.16, 18),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.85 })
    );
    plaza.position.set(0, 0.08, 0);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Decorative theme-park pylons/trees
    const treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
    [[-24, -12], [-12, 11], [2, -13], [14, 12], [24, -11], [-18, -14], [20, 13]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.2, 7), trunkMat);
      trunk.position.set(tx, 1.1, tz);
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.7, 4.2, 8), leafMat);
      crown.position.set(tx, 3.8, tz);
      crown.castShadow = true;
      treeGroup.add(trunk, crown);
    });
    scene.add(treeGroup);

    // Track group (rebuilt dynamically when hill heights change)
    const trackGroup = new THREE.Group();
    scene.add(trackGroup);
    let curve = null;

    function buildLabelSprite(text, bgColor) {
      const cv = document.createElement('canvas');
      cv.width = 160; cv.height = 72;
      const c = cv.getContext('2d');
      c.fillStyle = bgColor;
      c.beginPath(); c.roundRect(6, 6, 148, 60, 14); c.fill();
      c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
      c.fillStyle = '#ffffff';
      c.font = '900 34px Outfit, system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, 80, 38);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      spr.scale.set(4.8, 2.15, 1);
      return spr;
    }

    function rebuildTrack() {
      while (trackGroup.children.length) {
        const ch = trackGroup.children[0];
        trackGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
      }
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        pts.push(new THREE.Vector3(trackX(u), trackY(u, S.cfg), trackZ(u)));
      }
      curve = new THREE.CatmullRomCurve3(pts);

      // Left and right steel rails + glowing spine tube
      const railColor = S.cfg.friction ? 0xf97316 : 0x0284c7;
      const spineMat = new THREE.MeshStandardMaterial({ color: railColor, metalness: 0.45, roughness: 0.3 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.22 });
      const up = new THREE.Vector3(0, 1, 0);

      const leftPts = [], rightPts = [];
      const sleeperGeo = new THREE.BoxGeometry(0.18, 0.14, 1.35);
      const colGeo = new THREE.CylinderGeometry(0.16, 0.2, 1, 8);
      const colMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 });

      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const p = curve.getPoint(u);
        const tan = curve.getTangent(u).normalize();
        const side = new THREE.Vector3().crossVectors(tan, up).normalize();
        leftPts.push(p.clone().addScaledVector(side, 0.55));
        rightPts.push(p.clone().addScaledVector(side, -0.55));

        if (i % 2 === 0) {
          const sleeper = new THREE.Mesh(sleeperGeo, colMat);
          sleeper.position.copy(p).add(new THREE.Vector3(0, -0.06, 0));
          sleeper.lookAt(p.clone().add(tan));
          trackGroup.add(sleeper);
        }
        if (i % 6 === 0 && p.y > 1.2) {
          const hCol = p.y - 0.1;
          const col = new THREE.Mesh(colGeo, colMat);
          col.scale.set(1, hCol, 1);
          col.position.set(p.x, hCol / 2, p.z);
          col.castShadow = true;
          trackGroup.add(col);
        }
      }

      const spine = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.16, 8, false), spineMat);
      spine.position.y = -0.18;
      spine.castShadow = true;
      const railL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts), 96, 0.1, 8, false), railMat);
      const railR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts), 96, 0.1, 8, false), railMat);
      railL.castShadow = true; railR.castShadow = true;
      trackGroup.add(spine, railL, railR);

      // Station rings and height badges A, B, C, D
      const stCols = { A: '#7c3aed', B: '#0284c7', C: '#0f766e', D: '#d97706' };
      Object.entries(CE.STATION_U).forEach(([k, su]) => {
        const p = curve.getPoint(su);
        const tan = curve.getTangent(su);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.45, 0.09, 10, 28),
          new THREE.MeshStandardMaterial({ color: stCols[k], emissive: stCols[k], emissiveIntensity: 0.35 })
        );
        ring.position.copy(p).add(new THREE.Vector3(0, 0.7, 0));
        ring.lookAt(p.clone().add(new THREE.Vector3(0, 0.7, 0)).add(tan));
        trackGroup.add(ring);

        const hVal = k === 'A' ? S.cfg.hA : k === 'B' ? 0 : k === 'C' ? S.cfg.hC : S.cfg.hD;
        const badge = buildLabelSprite(`${k}: ${CE.fmt(hVal, 0)}m`, stCols[k]);
        badge.position.copy(p).add(new THREE.Vector3(0, 2.5, 0));
        trackGroup.add(badge);
      });
    }

    // Glossy 2-car coaster train (constant physical size; riders fill seats when loaded = true)
    const train = new THREE.Group();
    function makeCar(isLead) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.85, 1.35),
        new THREE.MeshStandardMaterial({ color: isLead ? 0xef4444 : 0xf97316, metalness: 0.25, roughness: 0.28 })
      );
      body.position.y = 0.58;
      body.castShadow = true;
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 0.18, 1.4),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
      );
      trim.position.y = 0.28;

      // Two open seat rows with cushions + lap bars so empty seats are clearly visible
      const seatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const lapMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 });
      const seatBackGeo = new THREE.BoxGeometry(0.24, 0.48, 1.02);
      const cushionGeo = new THREE.BoxGeometry(0.38, 0.14, 1.02);
      const lapGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.06, 8);
      lapGeo.rotateX(Math.PI / 2);

      [-0.05, -0.78].forEach(sx => {
        const back = new THREE.Mesh(seatBackGeo, seatMat);
        back.position.set(sx, 0.92, 0);
        const cushion = new THREE.Mesh(cushionGeo, seatMat);
        cushion.position.set(sx + 0.20, 0.76, 0);
        const lap = new THREE.Mesh(lapGeo, lapMat);
        lap.position.set(sx + 0.34, 1.02, 0);
        car.add(back, cushion, lap);
      });

      const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12);
      wheelGeo.rotateX(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
      [[0.65, 0.18, 0.58], [0.65, 0.18, -0.58], [-0.65, 0.18, 0.58], [-0.65, 0.18, -0.58]].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, wy, wz);
        car.add(w);
      });
      if (isLead) {
        const nose = new THREE.Mesh(
          new THREE.ConeGeometry(0.68, 0.85, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.25, roughness: 0.28 })
        );
        nose.rotation.z = -Math.PI / 2;
        nose.position.set(1.42, 0.52, 0);
        car.add(nose);
      }

      // 4 stylized cheering riders (2 rows x 2 seats) toggled in Full (loaded) mode
      const riders = new THREE.Group();
      const armPivots = [];
      const shirtCols = isLead ? [0x2563eb, 0x16a34a, 0x9333ea, 0xeab308] : [0x0891b2, 0xdb2777, 0x4f46e5, 0x10b981];
      const skinCols = [0xfdba74, 0xe0ac69, 0x8d5524, 0xfcd5b5];
      const hairCols = [0x1e293b, 0x78350f, 0xd97706, 0x0f172a];
      const torsoGeo = new THREE.CylinderGeometry(0.16, 0.19, 0.52, 10);
      const headGeo = new THREE.SphereGeometry(0.20, 12, 10);
      const hairGeo = new THREE.SphereGeometry(0.19, 10, 8);
      const armGeo = new THREE.CylinderGeometry(0.048, 0.052, 0.46, 8);
      const seats = [[0.18, -0.30], [0.18, 0.30], [-0.54, -0.30], [-0.54, 0.30]];

      seats.forEach(([rx, rz], idx) => {
        const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCols[idx % shirtCols.length], roughness: 0.55 });
        const skinMat = new THREE.MeshStandardMaterial({ color: skinCols[(idx + (isLead ? 0 : 2)) % skinCols.length], roughness: 0.65 });
        const hairMat = new THREE.MeshStandardMaterial({ color: hairCols[(idx + (isLead ? 1 : 0)) % hairCols.length], roughness: 0.75 });

        const torso = new THREE.Mesh(torsoGeo, shirtMat);
        torso.position.set(rx, 1.12, rz);
        torso.castShadow = true;

        const head = new THREE.Mesh(headGeo, skinMat);
        head.position.set(rx, 1.54, rz);
        head.castShadow = true;

        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(rx - 0.04, 1.61, rz);
        hair.scale.set(1.02, 0.85, 1.02);

        riders.add(torso, head, hair);

        [-1, 1].forEach(sideSign => {
          const pivot = new THREE.Group();
          pivot.position.set(rx + 0.04, 1.32, rz + sideSign * 0.18);
          const arm = new THREE.Mesh(armGeo, shirtMat);
          arm.position.set(0, 0.22, 0);
          pivot.add(arm);
          const baseX = sideSign * 0.35;
          pivot.rotation.set(baseX, 0, -0.18);
          riders.add(pivot);
          armPivots.push({ pivot, baseX, phase: idx * 1.3 + (sideSign > 0 ? 0.5 : 0) });
        });
      });

      riders.visible = false;
      car.userData.riders = riders;
      car.userData.armPivots = armPivots;
      car.add(body, trim, riders);
      return car;
    }
    const leadCar = makeCar(true);
    const trailCar = makeCar(false);
    train.add(leadCar);
    scene.add(train);
    scene.add(trailCar);

    // Friction spark particles under wheels
    const sparkGroup = new THREE.Group();
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
    const sparks = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), sparkMat);
      m.visible = false;
      sparks.push(m);
      sparkGroup.add(m);
    }
    scene.add(sparkGroup);

    rebuildTrack();

    function placeCarOnCurve(obj, uVal) {
      if (!curve) return;
      const u = Math.max(0.005, Math.min(0.995, uVal));
      const p = curve.getPoint(u);
      const tan = curve.getTangent(u).normalize();
      obj.position.copy(p).add(new THREE.Vector3(0, 0.1, 0));
      const m = new THREE.Matrix4();
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(tan, up).normalize();
      const orthoUp = new THREE.Vector3().crossVectors(side, tan).normalize();
      m.makeBasis(tan, orthoUp, side);
      obj.quaternion.setFromRotationMatrix(m);
      return { p, tan, orthoUp };
    }

    function findTrailingU(uLead, targetDist = 2.55) {
      if (!curve) return Math.max(0.005, uLead - 0.048);
      const pLead = curve.getPoint(Math.max(0.005, Math.min(0.995, uLead)));
      let lo = 0.002, hi = Math.max(0.003, uLead);
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) * 0.5;
        if (curve.getPoint(mid).distanceTo(pLead) > targetDist) lo = mid;
        else hi = mid;
      }
      return (lo + hi) * 0.5;
    }

    function syncTheme() {
      const dark = document.documentElement.classList.contains('theme-dark');
      scene.background = new THREE.Color(dark ? 0x0b1324 : 0xdbeafe);
      scene.fog = new THREE.Fog(dark ? 0x0b1324 : 0xdbeafe, 65, 165);
    }

    let lastW = 0, lastH = 0;
    function resize(redraw = false) {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      if (w !== lastW || h !== lastH) {
        lastW = w;
        lastH = h;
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
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    function draw() {
      resize(false);
      syncTheme();
      const pose = placeCarOnCurve(train, S.u);
      placeCarOnCurve(trailCar, findTrailingU(S.u, 2.55));
      const hasRiders = !!S.cfg.loaded;
      leadCar.userData.riders.visible = hasRiders;
      trailCar.userData.riders.visible = hasRiders;
      if (hasRiders) {
        const t = performance.now() * 0.012;
        [leadCar, trailCar].forEach(c => {
          c.userData.armPivots.forEach(p => {
            p.pivot.rotation.x = p.baseX + (S.rolling && !calm ? Math.sin(t + p.phase) * 0.18 : 0);
          });
        });
      }

      // Friction sparks
      const showSparks = S.cfg.friction && S.rolling && pose;
      sparks.forEach((sp, i) => {
        sp.visible = !!showSparks;
        if (showSparks) {
          const ph = ((S.sparksT * 5 + i * 0.21) % 1);
          sp.position.copy(pose.p)
            .addScaledVector(pose.tan, -ph * 2.4 * S.speedSign)
            .add(new THREE.Vector3((Math.sin(i * 7 + S.sparksT * 12)) * 0.65, ph * 0.9, (Math.cos(i * 5)) * 0.65));
        }
      });

      // Cameras
      if (S.cam === 'pov' && pose) {
        const eye = pose.p.clone().addScaledVector(pose.orthoUp, 1.75).addScaledVector(pose.tan, 0.95);
        const target = eye.clone().addScaledVector(pose.tan, 12).add(new THREE.Vector3(0, -0.5, 0));
        camPos.lerp(eye, 0.35);
        camLook.lerp(target, 0.35);
      } else if (S.cam === 'side') {
        camPos.set(0, 17, 58);
        camLook.set(0, 13.5, 0);
      } else {
        camPos.set(-8, 21, 55);
        camLook.set(0, 14.0, 0);
      }
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      renderer.render(scene, camera);
    }

    resize(false);
    return {
      draw,
      rebuildTrack,
      dispose: () => {
        if (ro) ro.disconnect();
        window.removeEventListener('resize', onWinResize);
        renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
        renderer.dispose();
      }
    };
  }

  // ---------- 2D Canvas WebGL Fallback ----------
  function makeFlat(host) {
    const cv = document.createElement('canvas');
    cv.className = 'view3d-canvas';
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    function draw() {
      const w = Math.max(200, host.clientWidth || 640);
      const h = Math.max(150, host.clientHeight || 400);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const dark = document.documentElement.classList.contains('theme-dark');
      ctx.fillStyle = dark ? '#0b1324' : '#e0f2fe';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = dark ? '#14532d' : '#86efac';
      ctx.fillRect(0, h - 38, w, 38);

      const xOf = u => 36 + u * (w - 72);
      const maxH = Math.max(32, S.cfg.hA, S.cfg.hD);
      const yOf = u => h - 42 - (CE.trackHeight(u, S.cfg.hA, S.cfg.hC, S.cfg.hD) / maxH) * (h - 130);

      ctx.strokeStyle = S.cfg.friction ? '#ea580c' : '#0284c7';
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        if (i === 0) ctx.moveTo(xOf(u), yOf(u)); else ctx.lineTo(xOf(u), yOf(u));
      }
      ctx.stroke();

      Object.entries(CE.STATION_U).forEach(([k, su]) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(xOf(su), yOf(su), 5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px Outfit, sans-serif';
        ctx.fillText(k, xOf(su) - 4, yOf(su) - 10);
      });

      const cx = xOf(S.u), cy = yOf(S.u);
      if (S.cfg.loaded) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        [-7, 0, 7].forEach((dx, idx) => {
          const hx = cx + dx, hy = cy - 19;
          ctx.fillStyle = ['#2563eb', '#16a34a', '#9333ea'][idx];
          ctx.beginPath(); ctx.arc(hx, hy, 3.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(hx - 4, hy - 5); ctx.lineTo(hx, hy + 2); ctx.lineTo(hx + 4, hy - 5);
          ctx.stroke();
        });
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - 12, cy - 15, 24, 11);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 12, cy - 7, 24, 3);
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
    if (ro) ro.observe(host);
    return { draw, dispose: () => { if (ro) ro.disconnect(); } };
  }

  function init(host) {
    if (S.gl && S.gl.dispose) S.gl.dispose();
    if (S.flat && S.flat.dispose) S.flat.dispose();
    S.gl = null;
    S.flat = null;
    S.host = host;
    host.innerHTML = '';
    S.gl = makeGL(host);
    if (!S.gl) S.flat = makeFlat(host);
    drawNow();
    requestAnimationFrame(() => { if (S.visible) drawNow(); });
    return S.gl ? 'gl' : 'flat';
  }

  function setVisible(v) {
    S.visible = !!v;
    if (S.host) S.host.style.visibility = v ? 'visible' : 'hidden';
    if (v) drawNow();
  }

  function setCam(mode) {
    S.cam = ['park', 'pov', 'side'].includes(mode) ? mode : 'park';
    drawNow();
  }

  window.Coaster3D = {
    get mode() { return S.gl ? 'gl' : 'flat'; },
    init, setVisible, setCam, configure, parkAt, runRide, stop,
    state: () => makeState(S.u)
  };
})();
