// ============================================================
// ФАЙЛ 3: РАКЕТА + ВЗРЫВ ПЛАНЕТЫ
// ============================================================
export function initRocket(THREE, scene, camera, app, planetMod) {
  const ROCKET_Z = 1.8;
  const rocketHome = new THREE.Vector3(0, -1.1, ROCKET_Z);
  let baseRocketScale = 0.5;
  let rocket = null, flame = null, flameMat = null, rocketGlow = null, hitBox = null;
  let glowTex = null, ringTex = null;
  let bezCurve = null, explosion = null;
  let hovered = false, hoverAmt = 0;
  let shake = 0;
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(-10, -10);
  const tmpV1 = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
  const dummy = new THREE.Object3D();

  function makeGlowTexture(inner, mid, outer) {
    const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, outer);
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  function makeRingTexture() {
    const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.58, 'rgba(160,220,255,0)');
    g.addColorStop(0.76, 'rgba(200,240,255,0.90)'); g.addColorStop(0.88, 'rgba(120,190,255,0.30)');
    g.addColorStop(1, 'rgba(80,150,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }

  glowTex = makeGlowTexture('rgba(120,200,255,0.95)', 'rgba(60,140,255,0.35)', 'rgba(20,60,160,0)');
  ringTex = makeRingTexture();

  // --- Построение ракеты ---
  rocket = new THREE.Group();
  scene.add(rocket);

  const matWhite = new THREE.MeshStandardMaterial({ color: 0xf6f9ff, roughness: 0.32, metalness: 0.12 });
  const matRed = new THREE.MeshStandardMaterial({ color: 0xff3f57, roughness: 0.38, metalness: 0.12 });
  const matGlass = new THREE.MeshStandardMaterial({ color: 0x8fe6ff, emissive: 0x2ea8ff, emissiveIntensity: 1.6, roughness: 0.12, metalness: 0.35 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x33405c, roughness: 0.65, metalness: 0.35 });

  const bodyPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.115, 0), new THREE.Vector2(0.15, 0.055), new THREE.Vector2(0.168, 0.25), new THREE.Vector2(0.168, 0.58)];
  rocket.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 32), matWhite));
  const nosePts = [new THREE.Vector2(0.168, 0.58), new THREE.Vector2(0.152, 0.715), new THREE.Vector2(0.112, 0.835), new THREE.Vector2(0.058, 0.93), new THREE.Vector2(0, 0.985)];
  rocket.add(new THREE.Mesh(new THREE.LatheGeometry(nosePts, 32), matRed));

  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.019, 10, 24), matRed);
  frame.position.set(0, 0.425, 0.162); rocket.add(frame);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 14), matGlass);
  glass.scale.set(1, 1, 0.55); glass.position.set(0, 0.425, 0.158); rocket.add(glass);

  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(0.265, 0); finShape.lineTo(0.245, 0.255); finShape.lineTo(0, 0.455); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.046, bevelEnabled: true, bevelSize: 0.011, bevelThickness: 0.011, bevelSegments: 2, curveSegments: 6 });
  finGeo.translate(0, 0, -0.023);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(finGeo, matRed);
    fin.rotation.y = i * (Math.PI * 2 / 3) + Math.PI / 6; fin.position.y = 0.015;
    rocket.add(fin);
  }

  const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.138, 0.105, 24), matDark);
  engine.position.y = -0.052; rocket.add(engine);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.02, 8, 24), matRed);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.005; rocket.add(collar);

  const flameGeo = new THREE.ConeGeometry(0.135, 0.6, 16, 1, true);
  flameGeo.rotateX(Math.PI); flameGeo.translate(0, -0.3, 0);
  flameMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uIntensity: { value: 1.0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uIntensity; varying vec2 vUv;
      void main(){ float a=pow(1.0-vUv.y,1.55); float f=0.82+0.18*sin(uTime*26.0+vUv.x*16.0);
      vec3 c=mix(vec3(1.0,0.34,0.04),vec3(1.0,0.96,0.78),a); float al=a*f*uIntensity;
      gl_FragColor=vec4(c*al,al); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.y = -0.1; flame.scale.set(1, 0.55, 1); rocket.add(flame);

  const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x66c4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 });
  rocketGlow = new THREE.Sprite(glowMat);
  rocketGlow.scale.set(2.6, 2.6, 1); rocketGlow.position.set(0, 0.35, -0.4); rocket.add(rocketGlow);

  hitBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.85), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hitBox.position.set(0, 0.46, 0); rocket.add(hitBox);

  rocket.position.copy(rocketHome);
  rocket.scale.setScalar(baseRocketScale);

  // --- События ---
  window.addEventListener('pointermove', (e) => {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (app.state.mode !== 'idle') return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    if (hovered) startLaunch();
  }, { passive: true });

  document.getElementById('btnLaunch').addEventListener('click', (e) => {
    e.stopPropagation();
    startLaunch();
  });

  // --- Запуск ---
  function startLaunch() {
    if (app.state.mode !== 'idle') return;
    app.state.mode = 'launch';
    app.state.launchTime = 0;
    document.getElementById('btnLaunch').classList.add('hidden');
    const p0 = rocketHome.clone();
    const p1 = new THREE.Vector3(rocketHome.x + 0.95, rocketHome.y + 1.55, rocketHome.z + 0.75);
    const p2 = new THREE.Vector3(0, 0, 0);
    bezCurve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    flameMat.uniforms.uIntensity.value = 2.1;
    shake = 0.012;
    console.log('[ROCKET] launch');
  }

  // --- Взрыв ---
  function createExplosion(impact) {
    const group = new THREE.Group(); scene.add(group);
    const ex = { group, t: 0, items: [] };

    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff4d0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1 }));
    flash.position.copy(impact); flash.scale.setScalar(0.6); group.add(flash); ex.flash = flash;

    const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xbfe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1 }));
    ring.position.copy(impact); ring.scale.setScalar(1); group.add(ring); ex.ring = ring;

    const pl = new THREE.PointLight(0xffd9a0, 0, 30, 2); pl.position.copy(impact); group.add(pl); ex.light = pl;

    // Осколки
    const COUNT = 600;
    const debGeo = new THREE.IcosahedronGeometry(1, 0);
    const debMat = new THREE.ShaderMaterial({
      uniforms: { uSunDir: { value: planetMod.sunDirView }, uFade: { value: 1.0 } },
      vertexShader: `
        attribute vec3 instanceColor; varying vec3 vColor; varying vec3 vNormal;
        void main() {
          vColor = instanceColor; mat4 im = instanceMatrix;
          vec4 wp = modelMatrix * im * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * mat3(im) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uSunDir; uniform float uFade; varying vec3 vColor; varying vec3 vNormal;
        void main() {
          vec3 N = normalize(vNormal);
          float ndl = max(dot(N, normalize(uSunDir)), 0.0);
          vec3 col = vColor * (0.28 + 0.95 * ndl) + vColor * 0.10;
          gl_FragColor = vec4(col * uFade, uFade);
        }`,
      transparent: true, depthWrite: true
    });
    const inst = new THREE.InstancedMesh(debGeo, debMat, COUNT);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.frustumCulled = false; group.add(inst);

    const data = []; const color = new THREE.Color();
    const dayImg = planetMod.getDayImageData();
    const TEX_W = planetMod.TEX_W, TEX_H = planetMod.TEX_H;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    for (let i = 0; i < COUNT; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      const dir = new THREE.Vector3(dx, dy, dz);
      const r0 = planetMod.PLANET_R * (0.9 + Math.random() * 0.14);
      const pos = dir.clone().multiplyScalar(r0);
      const speed = 0.75 + Math.random() * 2.5;
      const vel = dir.clone().multiplyScalar(speed);
      vel.x += (Math.random() - 0.5) * 1.1; vel.y += (Math.random() - 0.5) * 1.1; vel.z += (Math.random() - 0.5) * 1.1;
      let cr = 160, cg = 160, cb = 160;
      if (dayImg) {
        const vv = Math.acos(clamp(-dy, -1, 1)) / Math.PI;
        let uu = Math.atan2(dz, -dx) / (Math.PI * 2); uu = ((uu % 1) + 1) % 1;
        const px = Math.min(TEX_W - 1, Math.max(0, Math.floor(uu * TEX_W)));
        const py = Math.min(TEX_H - 1, Math.max(0, Math.floor((1 - vv) * TEX_H)));
        const ix = (py * TEX_W + px) * 4;
        cr = dayImg.data[ix]; cg = dayImg.data[ix + 1]; cb = dayImg.data[ix + 2];
      }
      const bright = 0.65 + Math.random() * 0.55;
      color.setRGB(clamp((cr / 255) * bright, 0, 1), clamp((cg / 255) * bright, 0, 1), clamp((cb / 255) * bright, 0, 1));
      inst.setColorAt(i, color);
      data.push({ pos, vel, size: 0.03 + Math.random() * 0.105, rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 5 });
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    ex.debris = inst; ex.debMat = debMat; ex.data = data; ex.count = COUNT;

    // Частицы
    const PN = 1200;
    const pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 3), pVel = new Float32Array(PN * 3);
    for (let i = 0; i < PN; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      const rr = planetMod.PLANET_R * (0.85 + Math.random() * 0.35);
      pPos[i * 3] = dx * rr; pPos[i * 3 + 1] = dy * rr; pPos[i * 3 + 2] = dz * rr;
      const sp = 1.2 + Math.random() * 5.2;
      pVel[i * 3] = dx * sp + (Math.random() - 0.5) * 1.2;
      pVel[i * 3 + 1] = dy * sp + (Math.random() - 0.5) * 1.2;
      pVel[i * 3 + 2] = dz * sp + (Math.random() - 0.5) * 1.2;
      const warm = Math.random();
      if (warm < 0.5) { pCol[i * 3] = 1; pCol[i * 3 + 1] = 0.72; pCol[i * 3 + 2] = 0.32; }
      else if (warm < 0.8) { pCol[i * 3] = 1; pCol[i * 3 + 1] = 0.93; pCol[i * 3 + 2] = 0.7; }
      else { pCol[i * 3] = 0.62; pCol[i * 3 + 1] = 0.84; pCol[i * 3 + 2] = 1; }
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({ size: 0.085, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, opacity: 1 });
    const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; group.add(points);
    ex.points = points; ex.pMat = pMat; ex.pVel = pVel; ex.pCount = PN;

    explosion = ex;

    // Флеш экрана
    const flashEl = document.getElementById('flash');
    flashEl.style.transition = 'none'; flashEl.style.opacity = '0.95';
    requestAnimationFrame(() => { flashEl.style.transition = 'opacity 0.75s ease'; flashEl.style.opacity = '0'; });

    shake = 0.085;
    console.log('[ROCKET] explosion created');
  }

  function updateExplosion(dt) {
    if (!explosion) return;
    const ex = explosion; ex.t += dt; const t = ex.t;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smoothstep = (e0, e1, x) => { const t2 = clamp((x - e0) / (e1 - e0), 0, 1); return t2 * t2 * (3 - 2 * t2); };

    const fT = clamp(t / 0.5, 0, 1);
    ex.flash.scale.setScalar(0.5 + fT * 9);
    ex.flash.material.opacity = Math.pow(1 - fT, 2.2);
    if (fT >= 1) ex.flash.visible = false;

    const sT = clamp(t / 1.25, 0, 1);
    ex.ring.scale.setScalar(0.8 + sT * 11);
    ex.ring.material.opacity = (1 - sT) * (1 - sT) * 0.95;
    if (sT >= 1) ex.ring.visible = false;

    ex.light.intensity = Math.max(0, 22 * Math.pow(1 - clamp(t / 0.9, 0, 1), 2));

    const fade = 1 - smoothstep(1.7, 3.3, t);
    ex.debMat.uniforms.uFade.value = fade;

    const drag = 1 - Math.min(dt * 0.42, 0.4);
    for (let i = 0; i < ex.count; i++) {
      const d = ex.data[i];
      d.vel.multiplyScalar(drag); d.pos.addScaledVector(d.vel, dt); d.rot += d.rotSpeed * dt;
      dummy.position.copy(d.pos);
      dummy.rotation.set(d.rot, d.rot * 0.73, d.rot * 0.41);
      dummy.scale.setScalar(d.size * fade);
      dummy.updateMatrix(); ex.debris.setMatrixAt(i, dummy.matrix);
    }
    ex.debris.instanceMatrix.needsUpdate = true;

    const pPosAttr = ex.points.geometry.attributes.position;
    const arr = pPosAttr.array; const pDrag = 1 - Math.min(dt * 0.55, 0.5);
    for (let i = 0; i < ex.pCount; i++) {
      ex.pVel[i * 3] *= pDrag; ex.pVel[i * 3 + 1] *= pDrag; ex.pVel[i * 3 + 2] *= pDrag;
      arr[i * 3] += ex.pVel[i * 3] * dt; arr[i * 3 + 1] += ex.pVel[i * 3 + 1] * dt; arr[i * 3 + 2] += ex.pVel[i * 3 + 2] * dt;
    }
    pPosAttr.needsUpdate = true;
    ex.pMat.opacity = Math.pow(fade, 1.4);
    ex.pMat.size = 0.085 * (0.45 + 0.55 * fade);

    if (t > 3.6) {
      scene.remove(ex.group);
      ex.group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material && o.material !== ex.debMat) o.material.dispose();
      });
      ex.debMat.dispose(); ex.pMat.dispose();
      explosion = null;
      app.state.mode = 'done';
      // Сообщаем info-модулю
      if (app.onExplosionDone) app.onExplosionDone();
      console.log('[ROCKET] explosion done -> info');
    }
  }

  function triggerExplosion(impact) {
    if (app.state.mode === 'explode' || app.state.mode === 'done') return;
    app.state.mode = 'explode';
    app.state.launchTime = 0;
    planetMod.destroy();
    rocket.visible = false;
    createExplosion(impact);
  }

  return {
    ROCKET_Z,
    layout(d) {
      const halfTan = Math.tan(THREE.MathUtils.degToRad(42 / 2));
      baseRocketScale = (d - ROCKET_Z) * 0.108;
      if (app.state.mode === 'idle' && rocket) {
        rocketHome.set(0, -0.62 * halfTan * (d - ROCKET_Z), ROCKET_Z);
        rocket.position.copy(rocketHome);
        rocket.scale.setScalar(baseRocketScale);
      }
    },
    update(dt, time) {
      if (!rocket) return;
      const s = app.state;
      if (s.mode === 'idle') {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObject(hitBox, false);
        hovered = hits.length > 0;
      } else hovered = false;
      hoverAmt += ((hovered ? 1 : 0) - hoverAmt) * Math.min(1, dt * 12);

      if (rocket.visible) {
        if (s.mode === 'idle') {
          const bob = Math.sin(time * 1.55) * 0.055;
          const tilt = Math.sin(time * 0.9) * 0.045;
          rocket.position.set(rocketHome.x, rocketHome.y + bob * baseRocketScale * 2, rocketHome.z);
          rocket.rotation.set(Math.sin(time * 1.1 + 1.3) * 0.02, 0, tilt);
          rocket.scale.setScalar(baseRocketScale * (1 + hoverAmt * 0.14));
          rocketGlow.material.opacity = 0.35 + hoverAmt * 0.55 + Math.sin(time * 2.4) * 0.05;
          rocketGlow.scale.setScalar((2.3 + hoverAmt * 1.1) * (1 + Math.sin(time * 2) * 0.04));
          flameMat.uniforms.uTime.value = time;
          flameMat.uniforms.uIntensity.value = 0.75 + hoverAmt * 0.5;
          flame.scale.set(1, 0.42 + Math.sin(time * 18) * 0.07 + hoverAmt * 0.25, 1);
        } else if (s.mode === 'launch') {
          s.launchTime += dt;
          const Tdur = 2.05, tt = Math.min(s.launchTime / Tdur, 1);
          const e = Math.pow(tt, 1.85);
          bezCurve.getPoint(e, tmpV1); rocket.position.copy(tmpV1);
          const e2 = Math.min(e + 0.008, 1);
          bezCurve.getPoint(e2, tmpV2);
          const dir = tmpV2.sub(tmpV1).normalize();
          if (dir.lengthSq() > 0.0001) rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          flameMat.uniforms.uTime.value = time;
          flameMat.uniforms.uIntensity.value = 2.4;
          flame.scale.set(1.15, 1.6 + Math.sin(time * 30) * 0.14, 1.15);
          rocketGlow.material.opacity = 0.55; rocketGlow.scale.setScalar(3.4);
          tmpV2.set(0, 0.98, 0); rocket.localToWorld(tmpV2);
          const dist = tmpV2.length();
          if (dist <= planetMod.PLANET_R + 0.08 || tt >= 1) {
            triggerExplosion(tmpV2.clone().multiplyScalar(0.82));
          }
          shake = Math.max(shake, 0.006);
        }
      }
      if (explosion) updateExplosion(dt);

      if (shake > 0.0002) {
        camera.position.x = (Math.random() - 0.5) * shake;
        camera.position.y = (Math.random() - 0.5) * shake;
        shake *= Math.exp(-dt * 5.2);
      } else if (shake !== 0) {
        shake = 0; camera.position.x = 0; camera.position.y = 0;
      }
    }
  };
}
// В конце rocket.js, внутри return { ... } добавь:

reset() {
  // Возвращаем всё в исходное состояние
  app.state.mode = 'idle';
  app.state.launchTime = 0;
  if (rocket) {
    rocket.visible = true;
    rocket.position.copy(rocketHome);
    rocket.rotation.set(0, 0, 0);
    rocket.scale.setScalar(baseRocketScale);
  }
  if (flameMat) flameMat.uniforms.uIntensity.value = 1.0;
  if (explosion) {
    scene.remove(explosion.group);
    explosion = null;
  }
  shake = 0;
  hovered = false;
  hoverAmt = 0;
  document.getElementById('btnLaunch').classList.remove('hidden');
  console.log('[ROCKET] reset');
}
