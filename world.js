// Майнкрафт-мир: 1 чанк 16×16, деревня, барьер, 4 моба, вид от первого лица
export function initWorld(THREE, scene, camera, app) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ============================================================
     КОНСТАНТЫ ЧАНКА
     ============================================================ */
  const CHUNK = 16;          // 16×16 блоков
  const HALF  = CHUNK / 2;   // 8
  const GROUND_Y = 0;        // уровень земли

  /* ============================================================
     МАТЕРИАЛЫ (процедурные текстуры canvas)
     ============================================================ */
  function makeGrassTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#5d9c3a';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) {
      const px = Math.random() * s, py = Math.random() * s;
      const g = 130 + Math.floor(Math.random() * 60);
      x.fillStyle = 'rgb(' + (60 + Math.floor(Math.random()*30)) + ',' + g + ',' + (40 + Math.floor(Math.random()*30)) + ')';
      x.fillRect(px, py, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  function makeDirtTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#7a5433';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 200; i++) {
      const px = Math.random() * s, py = Math.random() * s;
      x.fillStyle = 'rgb(' + (90 + Math.floor(Math.random()*40)) + ',' + (60 + Math.floor(Math.random()*30)) + ',' + (35 + Math.floor(Math.random()*25)) + ')';
      x.fillRect(px, py, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  function makePathTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#c8b070';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 180; i++) {
      const px = Math.random() * s, py = Math.random() * s;
      x.fillStyle = 'rgb(' + (190 + Math.floor(Math.random()*40)) + ',' + (170 + Math.floor(Math.random()*30)) + ',' + (110 + Math.floor(Math.random()*30)) + ')';
      x.fillRect(px, py, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  function makeWoodTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#8a6239';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      x.fillStyle = 'rgba(60,40,20,.35)';
      x.fillRect(0, i * 12 + 4, s, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  function makeRoofTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#a04230';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = 'rgba(80,20,10,.4)';
      x.fillRect(Math.random()*s, Math.random()*s, 4, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  function makeStoneTexture() {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    x.fillStyle = '#8a8a90';
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 120; i++) {
      x.fillStyle = 'rgba(' + (120 + Math.floor(Math.random()*40)) + ',' + (120 + Math.floor(Math.random()*40)) + ',' + (125 + Math.floor(Math.random()*40)) + ',.6)';
      x.fillRect(Math.random()*s, Math.random()*s, 3, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  const grassTex = makeGrassTexture();
  const dirtTex  = makeDirtTexture();
  const pathTex  = makePathTexture();
  const woodTex  = makeWoodTexture();
  const roofTex  = makeRoofTexture();
  const stoneTex = makeStoneTexture();

  const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1.0, metalness: 0.0 });
  const matDirt  = new THREE.MeshStandardMaterial({ map: dirtTex,  roughness: 1.0, metalness: 0.0 });
  const matPath  = new THREE.MeshStandardMaterial({ map: pathTex,  roughness: 1.0, metalness: 0.0 });
  const matWood  = new THREE.MeshStandardMaterial({ map: woodTex,  roughness: 0.9, metalness: 0.0 });
  const matRoof  = new THREE.MeshStandardMaterial({ map: roofTex,  roughness: 0.9, metalness: 0.0 });
  const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95, metalness: 0.0 });
  const matBarrier = new THREE.MeshBasicMaterial({ color: 0xaa2222, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
  const matSkin  = new THREE.MeshStandardMaterial({ color: 0x4a9c3a, roughness: 0.9 }); // зомби
  const matSkinVillager = new THREE.MeshStandardMaterial({ color: 0xc89a6a, roughness: 0.9 });
  const matSkinGolem = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.85 });
  const matSkinCreeper = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.9 });
  const matClothes = new THREE.MeshStandardMaterial({ color: 0x6a6a9a, roughness: 0.9 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });

  /* ============================================================
     СВЕТ
     ============================================================ */
  scene.fog = new THREE.Fog(0x87b8e8, 20, 55);

  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x4a6b3a, 1.0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4e0, 1.8);
  sun.position.set(12, 22, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  scene.add(sun);

  /* ============================================================
     ЗЕМЛЯ (1 чанк 16×16)
     ============================================================ */
  const groundGeo = new THREE.BoxGeometry(CHUNK, 1, CHUNK);
  const ground = new THREE.Mesh(groundGeo, matGrass);
  ground.position.set(0, GROUND_Y - 0.5, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  // Дорожка (крест по центру, ширина 2 блока, длина 10)
  const pathH = new THREE.Mesh(new THREE.BoxGeometry(CHUNK - 2, 0.06, 2.0), matPath);
  pathH.position.set(0, GROUND_Y + 0.03, 0);
  pathH.receiveShadow = true;
  scene.add(pathH);

  const pathV = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, CHUNK - 2), matPath);
  pathV.position.set(0, GROUND_Y + 0.035, 0);
  pathV.receiveShadow = true;
  scene.add(pathV);

  /* ============================================================
     БАРЬЕР ПО ПЕРИМЕТРУ (невидимая стена, но с красным намёком)
     ============================================================ */
  const wallH = 3.2;
  const wallThick = 0.4;
  const wallGroup = new THREE.Group();

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), matBarrier);
  wallN.position.set(0, wallH / 2, -HALF + wallThick / 2);
  wallGroup.add(wallN);

  const wallS = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), matBarrier);
  wallS.position.set(0, wallH / 2, HALF - wallThick / 2);
  wallGroup.add(wallS);

  const wallW = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), matBarrier);
  wallW.position.set(-HALF + wallThick / 2, wallH / 2, 0);
  wallGroup.add(wallW);

  const wallE = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), matBarrier);
  wallE.position.set(HALF - wallThick / 2, wallH / 2, 0);
  wallGroup.add(wallE);

  scene.add(wallGroup);

  /* ============================================================
     ДЕРЕВНЯ (4 домика по углам)
     ============================================================ */
  function buildHouse(x, z, rotY) {
    const g = new THREE.Group();

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.6), matWood);
    base.position.y = 1.2;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    // Фундамент
    const found = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.35, 3.9), matStone);
    found.position.y = 0.17;
    found.castShadow = true; found.receiveShadow = true;
    g.add(found);

    // Крыша (двускатная из двух наклонных плоскостей)
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 2.6), matRoof);
    roofL.position.set(0, 2.75, -0.95);
    roofL.rotation.x = -0.62;
    roofL.castShadow = true;
    g.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 2.6), matRoof);
    roofR.position.set(0, 2.75, 0.95);
    roofR.rotation.x = 0.62;
    roofR.castShadow = true;
    g.add(roofR);

    // Дверь (тёмная панель на передней стене)
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.12), matDark);
    door.position.set(0, 0.9, 1.82);
    g.add(door);

    // Окошко
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.12), new THREE.MeshStandardMaterial({ color: 0x8fd6ff, emissive: 0x224466, emissiveIntensity: 0.5 }));
    win.position.set(1.1, 1.6, 1.82);
    g.add(win);

    g.position.set(x, GROUND_Y, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  buildHouse(-5.5, -5.5, Math.PI * 0.25);
  buildHouse( 5.5, -5.5, -Math.PI * 0.25);
  buildHouse(-5.5,  5.5, Math.PI * 0.75);
  buildHouse( 5.5,  5.5, -Math.PI * 0.75);

  // Колодец в центре (просто каменный круг)
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.9, 12), matStone);
  well.position.set(0, 0.45, 0);
  well.castShadow = true;
  scene.add(well);

  /* ============================================================
     ХЕЛПЕР ДЛЯ 3D-НАДПИСИ НАД ГОЛОВОЙ
     ============================================================ */
  function makeLabelTexture(text, colorTop, colorBottom) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.font = 'bold 64px "Segoe UI", Arial, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    // Обводка
    x.lineWidth = 10;
    x.strokeStyle = 'rgba(0,0,0,.85)';
    x.strokeText(text, c.width / 2, c.height / 2);
    // Градиентная заливка
    const g = x.createLinearGradient(0, 20, 0, 108);
    g.addColorStop(0, colorTop);
    g.addColorStop(1, colorBottom);
    x.fillStyle = g;
    x.fillText(text, c.width / 2, c.height / 2);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  function makeHeartTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 64, 64);
    // Пиксельное сердечко
    x.fillStyle = '#000';
    x.fillRect(6, 12, 52, 40);
    x.fillStyle = '#ff2b2b';
    x.fillRect(8, 14, 48, 36);
    x.fillStyle = '#ff6b6b';
    x.fillRect(12, 18, 16, 12);
    x.fillRect(36, 18, 16, 12);
    x.fillStyle = '#ff2b2b';
    x.fillRect(18, 14, 8, 8);
    x.fillRect(38, 14, 8, 8);
    // Выемка сверху
    x.clearRect(26, 10, 12, 8);
    x.fillStyle = '#000';
    x.fillRect(26, 8, 12, 6);
    x.fillStyle = '#ff2b2b';
    x.fillRect(28, 10, 8, 4);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }

  const heartTex = makeHeartTexture();

  /* ============================================================
     МОБЫ
     ============================================================ */
  const mobs = [];
  const infoMap = {
    zombie:   'zombie',
    villager: 'villager',
    golem:    'golem',
    creeper:  'creeper'
  };

  function createMob(opts) {
    const g = new THREE.Group();

    // Тело
    const bodyMat = opts.bodyMat;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.32), bodyMat);
    body.position.y = 0.95;
    body.castShadow = true;
    g.add(body);

    // Голова
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), opts.headMat);
    head.position.y = 1.62;
    head.castShadow = true;
    g.add(head);

    // Руки
    const armGeo = new THREE.BoxGeometry(0.18, 0.75, 0.18);
    const armL = new THREE.Mesh(armGeo, opts.armMat);
    armL.position.set(-0.38, 1.02, 0);
    armL.castShadow = true;
    g.add(armL);
    const armR = new THREE.Mesh(armGeo, opts.armMat);
    armR.position.set(0.38, 1.02, 0);
    armR.castShadow = true;
    g.add(armR);

    // Ноги
    const legGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const legL = new THREE.Mesh(legGeo, opts.legMat);
    legL.position.set(-0.15, 0.325, 0);
    legL.castShadow = true;
    g.add(legL);
    const legR = new THREE.Mesh(legGeo, opts.legMat);
    legR.position.set(0.15, 0.325, 0);
    legR.castShadow = true;
    g.add(legR);

    // Глаза (для зомби/крипера — красные, для жителя — тёмные)
    if (opts.eyes) {
      const eyeGeo = new THREE.BoxGeometry(0.07, 0.07, 0.02);
      const eyeMat = new THREE.MeshBasicMaterial({ color: opts.eyes });
      const eL = new THREE.Mesh(eyeGeo, eyeMat);
      eL.position.set(-0.1, 1.66, 0.215);
      g.add(eL);
      const eR = new THREE.Mesh(eyeGeo, eyeMat);
      eR.position.set(0.1, 1.66, 0.215);
      g.add(eR);
    }

    // Сердечко 1 HP над головой
    const heart = new THREE.Sprite(new THREE.SpriteMaterial({
      map: heartTex, transparent: true, depthTest: false, depthWrite: false
    }));
    heart.scale.set(0.35, 0.35, 1);
    heart.position.y = 2.25;
    g.add(heart);

    // 3D-надпись над головой
    const labelTex = makeLabelTexture(opts.label, opts.labelTop, opts.labelBottom);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelTex, transparent: true, depthTest: false, depthWrite: false
    }));
    label.scale.set(2.2, 0.55, 1);
    label.position.y = 2.75;
    g.add(label);

    g.position.set(opts.x, GROUND_Y, opts.z);
    g.userData = {
      key: opts.key,
      hp: 1,
      alive: true,
      baseY: GROUND_Y,
      bob: Math.random() * Math.PI * 2,
      hitFlash: 0,
      heart,
      label,
      group: g
    };

    scene.add(g);
    mobs.push(g);
    return g;
  }

  // Зомби — «Информация ReallyWorld» (бело-жёлтая надпись)
  createMob({
    key: 'zombie',
    x: -1.8, z: 1.8,
    bodyMat: matSkin, headMat: matSkin, armMat: matSkin, legMat: matClothes,
    eyes: 0xff2020,
    label: 'Информация ReallyWorld',
    labelTop: '#ffffff', labelBottom: '#ffd84a'
  });

  // Житель
  createMob({
    key: 'villager',
    x: 1.8, z: 1.8,
    bodyMat: matClothes, headMat: matSkinVillager, armMat: matSkinVillager, legMat: matClothes,
    eyes: 0x222222,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff'
  });

  // Голем (больше остальных)
  const golem = createMob({
    key: 'golem',
    x: -1.8, z: -1.8,
    bodyMat: matSkinGolem, headMat: matSkinGolem, armMat: matSkinGolem, legMat: matSkinGolem,
    eyes: 0x66ccff,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff'
  });
  golem.scale.set(1.35, 1.35, 1.35);

  // Крипер
  createMob({
    key: 'creeper',
    x: 1.8, z: -1.8,
    bodyMat: matSkinCreeper, headMat: matSkinCreeper, armMat: matSkinCreeper, legMat: matSkinCreeper,
    eyes: 0xff2020,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff'
  });

  /* ============================================================
     МЕЧ В РУКЕ (вид от первого лица)
     ============================================================ */
  const handGroup = new THREE.Group();
  camera.add(handGroup);

  // Процедурный алмазный меч
  const swordMatDiamond = new THREE.MeshStandardMaterial({
    color: 0x7fe6ff, emissive: 0x1d6ea8, emissiveIntensity: 0.55,
    roughness: 0.25, metalness: 0.45
  });
  const swordMatHandle = new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.85 });
  const swordMatGuard  = new THREE.MeshStandardMaterial({ color: 0x2fa8ff, roughness: 0.5, metalness: 0.3 });

  // Рукоять
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.06), swordMatHandle);
  handle.position.set(0, -0.10, 0);
  handGroup.add(handle);

  // Гарда
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.07), swordMatGuard);
  guard.position.set(0, 0.04, 0);
  handGroup.add(guard);

  // Клинок (заострённый)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.075, 0.06);
  bladeShape.lineTo(0.075, 0.06);
  bladeShape.lineTo(0.06, 0.62);
  bladeShape.lineTo(0, 0.78);
  bladeShape.lineTo(-0.06, 0.62);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.045, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 4
  });
  bladeGeo.translate(0, 0, -0.0225);
  const blade = new THREE.Mesh(bladeGeo, swordMatDiamond);
  handGroup.add(blade);

  // Блик на клинке
  const glint = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.5, 0.01),
    new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.65 })
  );
  glint.position.set(-0.018, 0.36, 0.026);
  handGroup.add(glint);

  // Позиция меча в руке (справа внизу)
  handGroup.position.set(0.42, -0.40, -0.72);
  handGroup.rotation.set(-0.15, 0.35, -0.20);
  handGroup.scale.setScalar(0.95);

  if (!camera.parent) scene.add(camera);

  // Анимация взмаха
  let swingT = 0;
  let swinging = false;

  function startSwing() {
    swinging = true;
    swingT = 0;
  }

  /* ============================================================
     ИГРОК (вид от первого лица)
     ============================================================ */
  const player = {
    pos: new THREE.Vector3(0, 1.65, 6.0), // старт на дорожке
    radius: 0.35,
    speed: 3.6
  };

  camera.position.copy(player.pos);

  /* ============================================================
     КОЛЛИЗИИ С БАРЬЕРОМ
     ============================================================ */
  const limit = HALF - wallThick - 0.35;

  function resolveCollisions(pos) {
    pos.x = clamp(pos.x, -limit, limit);
    pos.z = clamp(pos.z, -limit, limit);
  }

  /* ============================================================
     АТАКА
     ============================================================ */
  const raycaster = new THREE.Raycaster();
  const centerNDC = new THREE.Vector2(0, 0);

  function attack() {
    startSwing();

    // Луч из центра экрана
    raycaster.setFromCamera(centerNDC, camera);
    raycaster.far = 4.5;

    // Собираем живых мобов
    const targets = [];
    for (const m of mobs) {
      if (m.userData.alive) targets.push(m);
    }

    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      // Находим корневую группу моба
      let obj = hits[0].object;
      while (obj && !obj.userData.key) obj = obj.parent;
      if (obj && obj.userData.alive) {
        killMob(obj);
      }
    }
  }

  function killMob(m) {
    const d = m.userData;
    if (!d.alive) return;
    d.alive = false;

    // Эффект «смерти» — быстрый разлёт частей и исчезновение
    d.hitFlash = 1.0;

    // Открываем инфо-окно
    const key = infoMap[d.key];
    if (app.onOpenInfo && key) {
      setTimeout(() => {
        if (app.state.mode === 'play') app.onOpenInfo(key);
      }, 180);
    }

    // Убираем моба через полсекунды (после вспышки)
    setTimeout(() => {
      m.visible = false;
      // Возвращаем моба через 3 секунды (чтобы можно было убить снова)
      setTimeout(() => {
        if (d.alive) return;
        // Возрождаем
        d.alive = true;
        d.hp = 1;
        m.visible = true;
      }, 4000);
    }, 450);
  }

  /* ============================================================
     ОБНОВЛЕНИЕ
     ============================================================ */
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();

  function updatePlayer(dt) {
    const keys = app.controls.keys;

    // Обзор уже применён в index.html (camera.rotation).
    // Направления движения из yaw камеры.
    const yaw = app.controls.yaw;

    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));

    const move = new THREE.Vector3();
    if (keys['KeyW']) move.add(forward);
    if (keys['KeyS']) move.sub(forward);
    if (keys['KeyD']) move.add(right);
    if (keys['KeyA']) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      player.pos.addScaledVector(move, player.speed * dt);
    }

    resolveCollisions(player.pos);
    camera.position.copy(player.pos);
  }

  function updateMobs(dt, time) {
    for (const m of mobs) {
      const d = m.userData;

      // Лёгкое парение/дыхание
      d.bob += dt * 2.2;
      const bob = Math.sin(d.bob) * 0.04;
      m.position.y = d.baseY + (d.alive ? bob : -0.6);

      // Вспышка при смерти
      if (d.hitFlash > 0) {
        d.hitFlash = Math.max(0, d.hitFlash - dt * 2.4);
        const k = d.hitFlash;
        m.traverse(o => {
          if (o.isMesh && o.material && o.material.emissive) {
            if (!o.userData._origEmissive) {
              o.userData._origEmissive = o.material.emissive.getHex();
            }
            o.material.emissive.setRGB(k, 0.2 * k, 0.2 * k);
          }
        });
      } else {
        m.traverse(o => {
          if (o.isMesh && o.material && o.material.emissive && o.userData._origEmissive !== undefined) {
            o.material.emissive.setHex(o.userData._origEmissive);
          }
        });
      }

      // Надписи и сердечки всегда лицом к камере (спрайты уже билборд)
      if (d.heart) d.heart.visible = d.alive;
      if (d.label) d.label.visible = d.alive;
    }
  }

  function updateSword(dt) {
    if (swinging) {
      swingT += dt * 3.6;
      if (swingT >= 1) {
        swingT = 0;
        swinging = false;
      }
      const s = Math.sin(swingT * Math.PI);
      // Взмах: поворот и небольшой сдвиг
      handGroup.rotation.x = -0.15 - s * 1.15;
      handGroup.rotation.z = -0.20 + s * 0.35;
      handGroup.position.y = -0.40 + s * 0.06;
    } else {
      // Лёгкое покачивание в покое
      const t = app.state.time;
      handGroup.rotation.x = -0.15 + Math.sin(t * 1.4) * 0.015;
      handGroup.rotation.z = -0.20 + Math.sin(t * 1.1) * 0.012;
      handGroup.position.y = -0.40 + Math.sin(t * 1.6) * 0.008;
    }
  }

  return {
    update(dt, time, frozen) {
      if (!frozen) {
        updatePlayer(dt);
      }
      updateMobs(dt, time);
      updateSword(dt);
    },
    attack,
    player
  };
}
