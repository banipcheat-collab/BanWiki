// Ракета внизу экрана + режим первого лица + взрыв Солнца
export function initRocket(THREE, scene, camera, app, sunGroup, sunMesh, sunCorona1, sunCorona2, sunLight) {
  const rocketGroup = new THREE.Group();
  scene.add(rocketGroup);

  // Позиция ракеты внизу экрана (в 3D-пространстве перед камерой)
  const rocketHome = new THREE.Vector3(0, -2.2, -4.5);
  rocketGroup.position.copy(rocketHome);

  /* ===== Построение 3D-ракеты ===== */
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.35, metalness: 0.2 });
  const matRed   = new THREE.MeshStandardMaterial({ color: 0xff2a2a, roughness: 0.4, metalness: 0.2, emissive: 0x330000, emissiveIntensity: 0.6 });
  const matGlass = new THREE.MeshStandardMaterial({ color: 0x88ddff, emissive: 0x2288ff, emissiveIntensity: 1.2, roughness: 0.1, metalness: 0.4 });
  const matDark  = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7, metalness: 0.4 });

  const bodyPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.12, 0),
    new THREE.Vector2(0.16, 0.06),
    new THREE.Vector2(0.18, 0.25),
    new THREE.Vector2(0.18, 0.6)
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 32), matWhite);
  rocketGroup.add(body);

  const nosePts = [
    new THREE.Vector2(0.18, 0.6),
    new THREE.Vector2(0.16, 0.75),
    new THREE.Vector2(0.11, 0.87),
    new THREE.Vector2(0.06, 0.96),
    new THREE.Vector2(0, 1.02)
  ];
  const nose = new THREE.Mesh(new THREE.LatheGeometry(nosePts, 32), matRed);
  rocketGroup.add(nose);

  // Иллюминатор
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 10, 24), matRed);
  frame.position.set(0, 0.45, 0.17);
  rocketGroup.add(frame);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.065, 18, 14), matGlass);
  glass.scale.set(1, 1, 0.55);
  glass.position.set(0, 0.45, 0.165);
  rocketGroup.add(glass);

  // Крылья
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.28, 0);
  finShape.lineTo(0.25, 0.26);
  finShape.lineTo(0, 0.48);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 });
  finGeo.translate(0, 0, -0.025);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(finGeo, matRed);
    fin.rotation.y = i * (Math.PI * 2 / 3) + Math.PI / 6;
    fin.position.y = 0.02;
    rocketGroup.add(fin);
  }

  // Двигатель
  const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.12, 24), matDark);
  engine.position.y = -0.06;
  rocketGroup.add(engine);

  // Пламя
  const flameGeo = new THREE.ConeGeometry(0.15, 0.7, 16, 1, true);
  flameGeo.rotateX(Math.PI);
  flameGeo.translate(0, -0.35, 0);
  const flameMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv;
      void main(){ float a=pow(1.0-vUv.y,1.6); float f=0.8+0.2*sin(uTime*28.0+vUv.x*14.0);
      vec3 c=mix(vec3(1.0,0.3,0.05),vec3(1.0,0.95,0.75),a); gl_FragColor=vec4(c*a*f,a*f); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.y = -0.12;
  flame.scale.set(1, 0.5, 1);
  rocketGroup.add(flame);

  // Свечение
  const glowTex = (() => {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, 'rgba(255,120,80,0.9)');
    g.addColorStop(0.4, 'rgba(255,40,20,0.4)');
    g.addColorStop(1, 'rgba(255,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6
  }));
  glow.scale.set(2.4, 2.4, 1);
  glow.position.set(0, 0.4, -0.3);
  rocketGroup.add(glow);

  // Хитбокс для клика
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.4, 0.8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitBox.position.set(0, 0.5, 0);
  rocketGroup.add(hitBox);

  // Масштабируем ракету под экран
  function updateRocketScale() {
    const dist = camera.position.distanceTo(rocketHome);
    const scale = dist * 0.12;
    rocketGroup.scale.setScalar(scale);
  }
  updateRocketScale();

  /* ===== Взаимодействие ===== */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-10, -10);
  let hovered = false;
  let hoverAmt = 0;

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  function onClick(e) {
    if (app.state.mode !== 'main') return;
    if (hovered) startLaunch();
  }
  window.addEventListener('pointerdown', onClick, { passive: true });

  /* ===== Режим первого лица и взрыв ===== */
  let flightT = 0;
  let flightDuration = 4.5;
  let exploded = false;
  let explosionT = 0;
  let explosionGroup = null;
  let shake = 0;
  let baseCamPos = new THREE.Vector3(0, 0, 0);
  let baseCamQuat = new THREE.Quaternion();

  function startLaunch() {
    if (app.state.mode !== 'main') return;
    app.state.mode = 'cockpit';
    flightT = 0;
    exploded = false;
    explosionT = 0;
    rocketGroup.visible = false;

    // Запоминаем камеру
    baseCamPos.copy(camera.position);
    baseCamQuat.copy(camera.quaternion);
  }

  function createExplosion(center) {
    const group = new THREE.Group();
    scene.add(group);

    // Вспышка
    const flashTex = (() => {
      const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,220,160,0.8)');
      g.addColorStop(0.6, 'rgba(255,90,30,0.35)');
      g.addColorStop(1, 'rgba(255,0,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, s, s);
      return new THREE.CanvasTexture(c);
    })();

    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: flashTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1
    }));
    flash.position.copy(center);
    flash.scale.setScalar(4);
    group.add(flash);

    // Ударная волна
    const ringTex = (() => {
      const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.6, 'rgba(255,200,150,0)');
      g.addColorStop(0.78, 'rgba(255,240,220,0.9)');
      g.addColorStop(0.9, 'rgba(255,120,60,0.3)');
      g.addColorStop(1, 'rgba(255,0,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, s, s);
      return new THREE.CanvasTexture(c);
    })();
    const ring = new THREE.Sprite(new THREE.SpriteMaterial({
      map: ringTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 1
    }));
    ring.position.copy(center);
    ring.scale.setScalar(2);
    group.add(ring);

    // Свет
    const light = new THREE.PointLight(0xffcc88, 0, 300, 1.4);
    light.position.copy(center);
    group.add(light);

    // Осколки
    const COUNT = 500;
    const debGeo = new THREE.IcosahedronGeometry(1, 0);
    const debMat = new THREE.MeshStandardMaterial({
      color: 0xffaa44, roughness: 0.6, metalness: 0.2,
      emissive: 0xff4400, emissiveIntensity: 0.8, flatShading: true
    });
    const inst = new THREE.InstancedMesh(debGeo, debMat, COUNT);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.frustumCulled = false;
    group.add(inst);

    const data = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < COUNT; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const dir = new THREE.Vector3(s * Math.cos(th), u, s * Math.sin(th));
      const speed = 5 + Math.random() * 18;
      data.push({
        pos: center.clone(),
        vel: dir.multiplyScalar(speed),
        size: 0.06 + Math.random() * 0.22,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 6
      });
    }

    // Частицы
    const PN = 900;
    const pPos = new Float32Array(PN * 3);
    const pCol = new Float32Array(PN * 3);
    const pVel = new Float32Array(PN * 3);
    for (let i = 0; i < PN; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      pPos[i*3]   = center.x + dx * 2;
      pPos[i*3+1] = center.y + dy * 2;
      pPos[i*3+2] = center.z + dz * 2;
      const sp = 6 + Math.random() * 26;
      pVel[i*3]   = dx * sp;
      pVel[i*3+1] = dy * sp;
      pVel[i*3+2] = dz * sp;
      const w = Math.random();
      if (w < 0.5)      { pCol[i*3] = 1.0; pCol[i*3+1] = 0.7;  pCol[i*3+2] = 0.3; }
      else if (w < 0.8) { pCol[i*3] = 1.0; pCol[i*3+1] = 0.95; pCol[i*3+2] = 0.75; }
      else              { pCol[i*3] = 0.7; pCol[i*3+1] = 0.85; pCol[i*3+2] = 1.0; }
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.35, map: flashTex, vertexColors: true, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, opacity: 1
    });
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    group.add(points);

    explosionGroup = {
      group, flash, ring, light, inst, debMat, data, dummy, points, pMat, pVel, pCount: PN, t: 0
    };

    // Экранная вспышка
    const flashEl = document.getElementById('flash');
    flashEl.style.transition = 'none';
    flashEl.style.opacity = '0.95';
    requestAnimationFrame(() => {
      flashEl.style.transition = 'opacity 0.8s ease';
      flashEl.style.opacity = '0';
    });

    shake = 0.35;
  }

  function updateExplosion(dt) {
    const ex = explosionGroup;
    if (!ex) return;
    ex.t += dt;
    const t = ex.t;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    // Вспышка
    const fT = clamp(t / 0.6, 0, 1);
    ex.flash.scale.setScalar(4 + fT * 36);
    ex.flash.material.opacity = Math.pow(1 - fT, 2);
    if (fT >= 1) ex.flash.visible = false;

    // Ударная волна
    const sT = clamp(t / 1.4, 0, 1);
    ex.ring.scale.setScalar(2 + sT * 55);
    ex.ring.material.opacity = (1 - sT) * (1 - sT);
    if (sT >= 1) ex.ring.visible = false;

    // Свет
    ex.light.intensity = Math.max(0, 18 * Math.pow(1 - clamp(t / 1.0, 0, 1), 2));

    // Осколки
    const fade = 1 - clamp((t - 1.8) / 2.2, 0, 1);
    const drag = 1 - Math.min(dt * 0.35, 0.35);
    for (let i = 0; i < ex.data.length; i++) {
      const d = ex.data[i];
      d.vel.multiplyScalar(drag);
      d.pos.addScaledVector(d.vel, dt);
      d.rot += d.rotSpeed * dt;
      ex.dummy.position.copy(d.pos);
      ex.dummy.rotation.set(d.rot, d.rot * 0.7, d.rot * 0.4);
      ex.dummy.scale.setScalar(d.size * fade);
      ex.dummy.updateMatrix();
      ex.inst.setMatrixAt(i, ex.dummy.matrix);
    }
    ex.inst.instanceMatrix.needsUpdate = true;
    ex.debMat.emissiveIntensity = 0.8 * fade;

    // Частицы
    const arr = ex.points.geometry.attributes.position.array;
    const pDrag = 1 - Math.min(dt * 0.45, 0.45);
    for (let i = 0; i < ex.pCount; i++) {
      ex.pVel[i*3] *= pDrag; ex.pVel[i*3+1] *= pDrag; ex.pVel[i*3+2] *= pDrag;
      arr[i*3]   += ex.pVel[i*3] * dt;
      arr[i*3+1] += ex.pVel[i*3+1] * dt;
      arr[i*3+2] += ex.pVel[i*3+2] * dt;
    }
    ex.points.geometry.attributes.position.needsUpdate = true;
    ex.pMat.opacity = Math.pow(fade, 1.3);

    if (t > 4.0) {
      scene.remove(ex.group);
      ex.group.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material && o.material !== ex.debMat) o.material.dispose();
      });
      ex.debMat.dispose();
      ex.pMat.dispose();
      explosionGroup = null;
      app.state.mode = 'done';
      if (app.onExplosionDone) app.onExplosionDone();
    }
  }

  /* ===== Обновление ===== */
  return {
    onResize() {
      updateRocketScale();
    },
    update(dt, time) {
      // Парение ракеты в главном режиме
      if (app.state.mode === 'main') {
        const bob = Math.sin(time * 1.6) * 0.08;
        rocketGroup.position.y = rocketHome.y + bob * rocketGroup.scale.x;

        // Наведение
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(hitBox, false);
        hovered = hits.length > 0;
        hoverAmt += ((hovered ? 1 : 0) - hoverAmt) * Math.min(1, dt * 12);

        rocketGroup.scale.setScalar((camera.position.distanceTo(rocketHome) * 0.12) * (1 + hoverAmt * 0.12));

        flameMat.uniforms.uTime.value = time;
        flame.scale.set(1, 0.45 + Math.sin(time * 20) * 0.08 + hoverAmt * 0.3, 1);
        glow.material.opacity = 0.4 + hoverAmt * 0.4 + Math.sin(time * 2.4) * 0.05;
      }

      // Полёт от первого лица
      if (app.state.mode === 'cockpit') {
        flightT += dt;
        const t = Math.min(flightT / flightDuration, 1);
        const ease = t * t * (3 - 2 * t);

        // Двигаемся к Солнцу
        const targetPos = sunGroup.position.clone();
        const startPos = new THREE.Vector3(0, 0, 0);
        camera.position.lerpVectors(startPos, targetPos, ease * 0.92);

        // Камера смотрит на Солнце
        camera.lookAt(sunGroup.position);

        // Лёгкая тряска при полёте
        const flightShake = 0.02 + ease * 0.06;
        camera.position.x += (Math.random() - 0.5) * flightShake;
        camera.position.y += (Math.random() - 0.5) * flightShake;

        // Когда долетели — взрыв
        if (t >= 1 && !exploded) {
          exploded = true;
          app.state.mode = 'explode';
          explosionT = 0;

          // Скрываем Солнце
          sunMesh.visible = false;
          sunCorona1.visible = false;
          sunCorona2.visible = false;
          sunLight.intensity = 0;

          createExplosion(sunGroup.position.clone());
        }
      }

      if (app.state.mode === 'explode') {
        explosionT += dt;
        updateExplosion(dt);

        // Тряска экрана
        if (shake > 0.001) {
          camera.position.x += (Math.random() - 0.5) * shake;
          camera.position.y += (Math.random() - 0.5) * shake;
          camera.position.z += (Math.random() - 0.5) * shake * 0.5;
          shake *= Math.exp(-dt * 3.2);
        }
        camera.lookAt(sunGroup.position);
      }

      // Возврат в главный режим после закрытия инфо-окна
      if (app.state.mode === 'reset') {
        app.state.mode = 'main';
        rocketGroup.visible = true;
        camera.position.set(0, 0, 0);
        camera.quaternion.copy(baseCamQuat);
        sunMesh.visible = true;
        sunCorona1.visible = true;
        sunCorona2.visible = true;
        sunLight.intensity = 2.4;
        shake = 0;
      }
    }
  };
}
