// Ракета внизу экрана + режим кабины + взрыв Солнца
export function initRocket(THREE, scene, camera, app, sunGroup, sunMesh, sunCorona1, sunCorona2, sunLight) {
  const rocketGroup = new THREE.Group();
  scene.add(rocketGroup);

  // Позиция ракеты внизу экрана
  const rocketHome = new THREE.Vector3(0, -2.2, -4.5);
  rocketGroup.position.copy(rocketHome);

  /* ============================================================
     КРАСИВАЯ 3D-РАКЕТА С ДЕТАЛЯМИ
     ============================================================ */
  const matWhite  = new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.30, metalness: 0.25 });
  const matRed    = new THREE.MeshStandardMaterial({ color: 0xff2a2a, roughness: 0.38, metalness: 0.25, emissive: 0x330000, emissiveIntensity: 0.6 });
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.55, metalness: 0.65 });
  const matMetal  = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, roughness: 0.35, metalness: 0.85 });
  const matGlass  = new THREE.MeshStandardMaterial({ color: 0x88ddff, emissive: 0x2288ff, emissiveIntensity: 1.3, roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.92 });

  // ----- КОРПУС (сегментированный, с обтекателем) -----
  const bodyPts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.14, 0.00),
    new THREE.Vector2(0.19, 0.07),
    new THREE.Vector2(0.21, 0.20),
    new THREE.Vector2(0.21, 0.58),
    new THREE.Vector2(0.20, 0.64),
    new THREE.Vector2(0.185, 0.68)
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 48), matWhite);
  rocketGroup.add(body);

  // Красные полосы на корпусе
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.212, 0.018, 10, 48),
      matRed
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14 + i * 0.18;
    rocketGroup.add(ring);
  }

  // Технические панели (тонкие металлические линии)
  for (let i = 0; i < 4; i++) {
    const line = new THREE.Mesh(
      new THREE.TorusGeometry(0.213, 0.006, 6, 48),
      matMetal
    );
    line.rotation.x = Math.PI / 2;
    line.position.y = 0.08 + i * 0.16;
    rocketGroup.add(line);
  }

  // ----- НОСОВОЙ ОБТЕКАТЕЛЬ -----
  const nosePts = [
    new THREE.Vector2(0.185, 0.68),
    new THREE.Vector2(0.17, 0.80),
    new THREE.Vector2(0.13, 0.90),
    new THREE.Vector2(0.075, 0.98),
    new THREE.Vector2(0.03, 1.03),
    new THREE.Vector2(0.00, 1.05)
  ];
  const nose = new THREE.Mesh(new THREE.LatheGeometry(nosePts, 48), matRed);
  rocketGroup.add(nose);

  // Блик-обтекатель на носу (тонкое кольцо)
  const noseRing = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.012, 8, 48), matMetal);
  noseRing.rotation.x = Math.PI / 2;
  noseRing.position.y = 0.685;
  rocketGroup.add(noseRing);

  // Антенна на носу
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8), matMetal);
  antenna.position.set(0, 1.13, 0);
  rocketGroup.add(antenna);
  const antennaBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), matRed);
  antennaBall.position.set(0, 1.22, 0);
  rocketGroup.add(antennaBall);

  // ----- БОЛЬШОЙ ИЛЛЮМИНАТОР С ПЕРЕПЛЁТОМ -----
  const winFrame = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 12, 32), matRed);
  winFrame.position.set(0, 0.46, 0.19);
  rocketGroup.add(winFrame);

  const winGlass = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 18), matGlass);
  winGlass.scale.set(1, 1, 0.55);
  winGlass.position.set(0, 0.46, 0.185);
  rocketGroup.add(winGlass);

  // Переплёт (крестовина)
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.17, 0.02), matMetal);
  crossV.position.set(0, 0.46, 0.235);
  rocketGroup.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.02), matMetal);
  crossH.position.set(0, 0.46, 0.235);
  rocketGroup.add(crossH);

  // Второй маленький иллюминатор
  const win2Frame = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 10, 24), matRed);
  win2Frame.position.set(0, 0.70, 0.165);
  rocketGroup.add(win2Frame);
  const win2Glass = new THREE.Mesh(new THREE.SphereGeometry(0.046, 18, 14), matGlass);
  win2Glass.scale.set(1, 1, 0.55);
  win2Glass.position.set(0, 0.70, 0.16);
  rocketGroup.add(win2Glass);

  // ----- КРЫЛЬЯ С РЁБРАМИ -----
  function makeFin(side) {
    const g = new THREE.Group();

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.34, 0);
    shape.lineTo(0.30, 0.30);
    shape.lineTo(0.05, 0.56);
    shape.lineTo(0, 0.56);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8
    });
    geo.translate(0, 0, -0.025);

    const fin = new THREE.Mesh(geo, matRed);
    g.add(fin);

    // Ребро жёсткости
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.40, 0.07), matMetal);
    rib.position.set(0.16, 0.22, 0);
    rib.rotation.z = -0.35;
    g.add(rib);

    // Кончик крыла
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), matMetal);
    tip.position.set(0.32, 0.02, 0);
    g.add(tip);

    g.position.y = 0.02;
    g.rotation.y = side;
    return g;
  }
  for (let i = 0; i < 3; i++) {
    const side = i * (Math.PI * 2 / 3) + Math.PI / 6;
    rocketGroup.add(makeFin(side));
  }

  // ----- ДВИГАТЕЛЬНЫЙ ОТСЕК -----
  const engineBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.14, 32), matDark);
  engineBase.position.y = -0.07;
  rocketGroup.add(engineBase);

  const engineCollar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.024, 10, 32), matRed);
  engineCollar.rotation.x = Math.PI / 2;
  engineCollar.position.y = 0.0;
  rocketGroup.add(engineCollar);

  // Три сопла
  const nozzles = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 16, 1, true), matMetal);
    nozzle.position.set(Math.cos(a) * 0.075, -0.16, Math.sin(a) * 0.075);
    nozzles.add(nozzle);

    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 0.14, 16), matDark);
    inner.position.set(Math.cos(a) * 0.075, -0.16, Math.sin(a) * 0.075);
    nozzles.add(inner);
  }
  rocketGroup.add(nozzles);

  // Руль высоты (маленькие плоскости у двигателя)
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3) + Math.PI / 3;
    const finS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.02), matRed);
    finS.position.set(Math.cos(a) * 0.17, -0.05, Math.sin(a) * 0.17);
    finS.rotation.y = -a;
    rocketGroup.add(finS);
  }

  // ----- ПЛАМЯ -----
  const flameGeo = new THREE.ConeGeometry(0.16, 0.9, 20, 1, true);
  flameGeo.rotateX(Math.PI);
  flameGeo.translate(0, -0.45, 0);
  const flameMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      void main(){
        float a = pow(1.0 - vUv.y, 1.5);
        float f = 0.78 + 0.22 * sin(uTime * 30.0 + vUv.x * 16.0);
        vec3 c = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.96, 0.78), a);
        gl_FragColor = vec4(c * a * f, a * f);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.y = -0.16;
  flame.scale.set(1, 0.55, 1);
  rocketGroup.add(flame);

  // ----- СВЕЧЕНИЕ -----
  const glowTex = (() => {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, 'rgba(255,130,80,0.95)');
    g.addColorStop(0.4, 'rgba(255,40,20,0.45)');
    g.addColorStop(1, 'rgba(255,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.65
  }));
  glow.scale.set(2.6, 2.6, 1);
  glow.position.set(0, 0.42, -0.35);
  rocketGroup.add(glow);

  // ----- ХИТБОКС -----
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.6, 0.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitBox.position.set(0, 0.5, 0);
  rocketGroup.add(hitBox);

  function updateRocketScale() {
    const dist = camera.position.distanceTo(rocketHome);
    const scale = dist * 0.13;
    rocketGroup.scale.setScalar(scale);
  }
  updateRocketScale();

  /* ============================================================
     КАБИНА ПИЛОТА (режим первого лица)
     ============================================================ */
  const cockpitGroup = new THREE.Group();
  cockpitGroup.visible = false;
  scene.add(cockpitGroup);

  // Всё в кабине крепится к камере, чтобы всегда быть перед глазами
  const cockpitRig = new THREE.Group();
  cockpitGroup.add(cockpitRig);

  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.85, metalness: 0.35 });
  const cabinMat2 = new THREE.MeshStandardMaterial({ color: 0x2a2a33, roughness: 0.7, metalness: 0.5 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x0e0e12, roughness: 0.6, metalness: 0.7 });
  const ledMat   = new THREE.MeshBasicMaterial({ color: 0xff3020 });

  // Пол
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), cabinMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.65, -0.6);
  cockpitRig.add(floor);

  // Потолок
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), cabinMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 0.75, -0.6);
  cockpitRig.add(ceiling);

  // Боковые стенки
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), cabinMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-1.0, 0.05, -0.6);
  cockpitRig.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), cabinMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(1.0, 0.05, -0.6);
  cockpitRig.add(rightWall);

  // Задняя стенка
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), cabinMat);
  backWall.position.set(0, 0.05, 0.55);
  cockpitRig.add(backWall);

  // Передняя панель с большим иллюминатором
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 0.25), cabinMat2);
  dash.position.set(0, -0.35, -1.35);
  cockpitRig.add(dash);

  // Приборная панель
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.12), panelMat);
  panel.position.set(0, -0.28, -1.18);
  panel.rotation.x = -0.35;
  cockpitRig.add(panel);

  // Индикаторы на панели
  for (let i = 0; i < 7; i++) {
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), ledMat);
    led.position.set(-0.45 + i * 0.15, -0.26, -1.23);
    cockpitRig.add(led);
  }

  // Рамка иллюминатора (большое окно вперёд)
  const windowFrame = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.06, 12, 48),
    cabinMat2
  );
  windowFrame.position.set(0, 0.15, -1.6);
  cockpitRig.add(windowFrame);

  // Вертикальная и горизонтальная перекладины окна
  const wCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.06), cabinMat2);
  wCrossV.position.set(0, 0.15, -1.62);
  cockpitRig.add(wCrossV);

  const wCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.06), cabinMat2);
  wCrossH.position.set(0, 0.15, -1.62);
  cockpitRig.add(wCrossH);

  // Кресло (спинка и подголовник)
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.12), panelMat);
  seatBack.position.set(0, -0.2, 0.25);
  cockpitRig.add(seatBack);

  const seatHead = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), panelMat);
  seatHead.position.set(0, 0.3, 0.25);
  cockpitRig.add(seatHead);

  // Боковые стойки кабины (для ощущения пространства)
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), cabinMat2);
  pillarL.position.set(-0.95, 0.05, -0.5);
  cockpitRig.add(pillarL);

  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), cabinMat2);
  pillarR.position.set(0.95, 0.05, -0.5);
  cockpitRig.add(pillarR);

  // Лёгкое свечение в кабине от приборов
  const cabinLight = new THREE.PointLight(0xff3020, 0.6, 3, 2);
  cabinLight.position.set(0, -0.1, -1.0);
  cockpitRig.add(cabinLight);

  // Камера крепится к кабине
  const cabinAnchor = new THREE.Object3D();
  cabinAnchor.position.set(0, 0.1, -0.6);
  cockpitGroup.add(cabinAnchor);
  // Примечание: кабину мы будем позиционировать вокруг камеры каждый кадр

  /* ============================================================
     ВЗАИМОДЕЙСТВИЕ
     ============================================================ */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-10, -10);
  let hovered = false;
  let hoverAmt = 0;

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener('pointerdown', () => {
    if (app.state.mode !== 'main') return;
    if (hovered) startLaunch();
  }, { passive: true });

  /* ============================================================
     ПОЛЁТ И ВЗРЫВ
     ============================================================ */
  let flightT = 0;
  let flightDuration = 4.5;
  let exploded = false;
  let explosionT = 0;
  let explosionGroup = null;
  let shake = 0;
  let baseCamPos = new THREE.Vector3(0, 0, 0);
  let baseCamQuat = new THREE.Quaternion();
  let cockpitStartPos = new THREE.Vector3(0, 0, 0);

  function startLaunch() {
    if (app.state.mode !== 'main') return;
    app.state.mode = 'cockpit';
    flightT = 0;
    exploded = false;
    explosionT = 0;

    rocketGroup.visible = false;
    cockpitGroup.visible = true;

    baseCamPos.copy(camera.position);
    baseCamQuat.copy(camera.quaternion);
    cockpitStartPos.copy(camera.position);

    // Помещаем кабину так, чтобы камера оказалась внутри
    cockpitGroup.position.set(0, 0, 0);
    cockpitGroup.quaternion.identity();
  }

  function createExplosion(center) {
    const group = new THREE.Group();
    scene.add(group);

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

    const light = new THREE.PointLight(0xffcc88, 0, 300, 1.4);
    light.position.copy(center);
    group.add(light);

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

    const fT = clamp(t / 0.6, 0, 1);
    ex.flash.scale.setScalar(4 + fT * 36);
    ex.flash.material.opacity = Math.pow(1 - fT, 2);
    if (fT >= 1) ex.flash.visible = false;

    const sT = clamp(t / 1.4, 0, 1);
    ex.ring.scale.setScalar(2 + sT * 55);
    ex.ring.material.opacity = (1 - sT) * (1 - sT);
    if (sT >= 1) ex.ring.visible = false;

    ex.light.intensity = Math.max(0, 18 * Math.pow(1 - clamp(t / 1.0, 0, 1), 2));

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

  /* ============================================================
     ОБНОВЛЕНИЕ
     ============================================================ */
  return {
    onResize() {
      updateRocketScale();
    },
    update(dt, time) {
      // --- Главный режим ---
      if (app.state.mode === 'main') {
        const bob = Math.sin(time * 1.6) * 0.08;
        rocketGroup.position.y = rocketHome.y + bob * rocketGroup.scale.x;

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(hitBox, false);
        hovered = hits.length > 0;
        hoverAmt += ((hovered ? 1 : 0) - hoverAmt) * Math.min(1, dt * 12);

        rocketGroup.scale.setScalar((camera.position.distanceTo(rocketHome) * 0.13) * (1 + hoverAmt * 0.12));

        flameMat.uniforms.uTime.value = time;
        flame.scale.set(1, 0.5 + Math.sin(time * 20) * 0.08 + hoverAmt * 0.3, 1);
        glow.material.opacity = 0.45 + hoverAmt * 0.4 + Math.sin(time * 2.4) * 0.05;
      }

      // --- Режим кабины ---
      if (app.state.mode === 'cockpit') {
        flightT += dt;
        const t = Math.min(flightT / flightDuration, 1);
        const ease = t * t * (3 - 2 * t);

        // Камера летит к Солнцу
        const targetPos = sunGroup.position.clone();
        const startPos = new THREE.Vector3(0, 0, 0);
        camera.position.lerpVectors(startPos, targetPos, ease * 0.92);

        // Лёгкое покачивание (ощущение полёта)
        const bobX = Math.sin(time * 3.1) * 0.025 * (0.4 + ease);
        const bobY = Math.cos(time * 2.3) * 0.02 * (0.4 + ease);
        camera.position.x += bobX;
        camera.position.y += bobY;

        // Камера смотрит вперёд, на Солнце
        camera.lookAt(sunGroup.position);

        // Кабина всегда вокруг камеры
        cockpitGroup.position.copy(camera.position);
        cockpitGroup.quaternion.copy(camera.quaternion);

        // Вращение кабины — лёгкий крен
        cockpitRig.rotation.z = Math.sin(time * 1.5) * 0.02;

        if (t >= 1 && !exploded) {
          exploded = true;
          app.state.mode = 'explode';
          explosionT = 0;

          sunMesh.visible = false;
          sunCorona1.visible = false;
          sunCorona2.visible = false;
          sunLight.intensity = 0;

          createExplosion(sunGroup.position.clone());
        }
      }

      // --- Взрыв ---
      if (app.state.mode === 'explode') {
        explosionT += dt;
        updateExplosion(dt);

        // Кабина трясётся
        cockpitGroup.position.copy(camera.position);
        cockpitGroup.quaternion.copy(camera.quaternion);

        if (shake > 0.001) {
          camera.position.x += (Math.random() - 0.5) * shake;
          camera.position.y += (Math.random() - 0.5) * shake;
          camera.position.z += (Math.random() - 0.5) * shake * 0.5;
          shake *= Math.exp(-dt * 3.2);
        }
        camera.lookAt(sunGroup.position);
      }

      // --- Сброс после закрытия инфо-окна ---
      if (app.state.mode === 'reset') {
        app.state.mode = 'main';
        rocketGroup.visible = true;
        cockpitGroup.visible = false;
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
