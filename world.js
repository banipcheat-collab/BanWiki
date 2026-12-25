// Майнкрафт-мир: 1 чанк 16×16, деревня, барьер, 4 моба, пиксельные текстуры 8×8
export function initWorld(THREE, scene, camera, app) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const CHUNK = 16;
  const HALF  = CHUNK / 2;
  const GROUND_Y = 0;

  /* ============================================================
     ПИКСЕЛЬНЫЕ ТЕКСТУРЫ 8×8
     ============================================================ */
  function makePixelTexture(size, palette, seed) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;

    // Детерминированный ПСЧ
    let s = seed || 1;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const idx = Math.floor(rnd() * palette.length);
        x.fillStyle = palette[idx];
        x.fillRect(px, py, 1, 1);
      }
    }

    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }

  // Палитры в стиле Minecraft (8×8)
  const grassTex = makePixelTexture(8, ['#5d9c3a', '#6aae42', '#4f8a32', '#74b84a', '#5a9636'], 11);
  const dirtTex  = makePixelTexture(8, ['#7a5433', '#6a4628', '#8a6040', '#5e3e22', '#84603c'], 23);
  const pathTex  = makePixelTexture(8, ['#c8b070', '#bda266', '#d6c07e', '#b0955a', '#c9b174'], 37);
  const woodTex  = makePixelTexture(8, ['#8a6239', '#7a5530', '#9a7042', '#6e4a28', '#93703f'], 41);
  const roofTex  = makePixelTexture(8, ['#a04230', '#8f3626', '#b24e3a', '#7e2c1e', '#a84a38'], 53);
  const stoneTex = makePixelTexture(8, ['#8a8a90', '#7d7d84', '#96969c', '#727279', '#88888f'], 67);
  const barrierTex = (() => {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    // Красно-чёрная клетка
    x.fillStyle = '#3a0a0a';
    x.fillRect(0, 0, 16, 16);
    for (let py = 0; py < 16; py += 4) {
      for (let px = 0; px < 16; px += 4) {
        const even = ((px / 4) + (py / 4)) % 2 === 0;
        x.fillStyle = even ? '#ff2a2a' : '#8a0e0e';
        x.fillRect(px, py, 4, 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  })();

  // Текстуры мобов (8×8)
  const zombieSkinTex = makePixelTexture(8, ['#4a9c3a', '#3f8a32', '#57ad45', '#357a2a', '#52a03e'], 71);
  const villagerSkinTex = makePixelTexture(8, ['#c89a6a', '#b98a5c', '#d6aa7a', '#a87c50', '#caa070'], 83);
  const golemSkinTex = makePixelTexture(8, ['#d8d0c0', '#c8c0b0', '#e4dccc', '#b8b0a0', '#d2caba'], 97);
  const creeperSkinTex = makePixelTexture(8, ['#4caf50', '#43a047', '#5cbb60', '#3a8e3e', '#52b356'], 101);
  const clothesTex = makePixelTexture(8, ['#5a5a9a', '#4a4a88', '#6a6aaa', '#40407a', '#6060a0'], 113);

  const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1.0, metalness: 0.0 });
  const matDirt  = new THREE.MeshStandardMaterial({ map: dirtTex,  roughness: 1.0, metalness: 0.0 });
  const matPath  = new THREE.MeshStandardMaterial({ map: pathTex,  roughness: 1.0, metalness: 0.0 });
  const matWood  = new THREE.MeshStandardMaterial({ map: woodTex,  roughness: 0.95, metalness: 0.0 });
  const matRoof  = new THREE.MeshStandardMaterial({ map: roofTex,  roughness: 0.95, metalness: 0.0 });
  const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 1.0, metalness: 0.0 });
  const matBarrier = new THREE.MeshBasicMaterial({ map: barrierTex, side: THREE.DoubleSide });

  const matZombieSkin   = new THREE.MeshStandardMaterial({ map: zombieSkinTex, roughness: 1.0 });
  const matVillagerSkin = new THREE.MeshStandardMaterial({ map: villagerSkinTex, roughness: 1.0 });
  const matGolemSkin    = new THREE.MeshStandardMaterial({ map: golemSkinTex, roughness: 0.9 });
  const matCreeperSkin  = new THREE.MeshStandardMaterial({ map: creeperSkinTex, roughness: 1.0 });
  const matClothes      = new THREE.MeshStandardMaterial({ map: clothesTex, roughness: 1.0 });
  const matDark         = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });

  /* ============================================================
     СВЕТ
     ============================================================ */
  scene.fog = new THREE.Fog(0x87b8e8, 22, 60);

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

  // Дорожка-крест
  const pathH = new THREE.Mesh(new THREE.BoxGeometry(CHUNK - 2, 0.06, 2.0), matPath);
  pathH.position.set(0, GROUND_Y + 0.03, 0);
  pathH.receiveShadow = true;
  scene.add(pathH);

  const pathV = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, CHUNK - 2), matPath);
  pathV.position.set(0, GROUND_Y + 0.035, 0);
  pathV.receiveShadow = true;
  scene.add(pathV);

  /* ============================================================
     БАРЬЕР ПО ПЕРИМЕТРУ (в стиле Minecraft)
     ============================================================ */
  const wallH = 3.2;
  const wallThick = 0.5;
  const wallGroup = new THREE.Group();

  // Текстура барьера: клетка 4×4 пикселя, растянутая на стену
  const wallTexN = barrierTex.clone(); wallTexN.needsUpdate = true;
  wallTexN.repeat.set(CHUNK * 2, wallH * 2);
  const wallTexS = wallTexN.clone(); wallTexS.needsUpdate = true;
  const wallTexW = barrierTex.clone(); wallTexW.needsUpdate = true;
  wallTexW.repeat.set(CHUNK * 2, wallH * 2);
  const wallTexE = wallTexW.clone(); wallTexE.needsUpdate = true;

  const matWallN = new THREE.MeshBasicMaterial({ map: wallTexN, side: THREE.DoubleSide });
  const matWallS = new THREE.MeshBasicMaterial({ map: wallTexS, side: THREE.DoubleSide });
  const matWallW = new THREE.MeshBasicMaterial({ map: wallTexW, side: THREE.DoubleSide });
  const matWallE = new THREE.MeshBasicMaterial({ map: wallTexE, side: THREE.DoubleSide });

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), matWallN);
  wallN.position.set(0, wallH / 2, -HALF + wallThick / 2);
  wallGroup.add(wallN);

  const wallS = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), matWallS);
  wallS.position.set(0, wallH / 2, HALF - wallThick / 2);
  wallGroup.add(wallS);

  const wallW = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), matWallW);
  wallW.position.set(-HALF + wallThick / 2, wallH / 2, 0);
  wallGroup.add(wallW);

  const wallE = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), matWallE);
  wallE.position.set(HALF - wallThick / 2, wallH / 2, 0);
  wallGroup.add(wallE);

  scene.add(wallGroup);

  /* ============================================================
     ДЕРЕВНЯ (4 домика)
     ============================================================ */
  function buildHouse(x, z, rotY) {
    const g = new THREE.Group();

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.6), matWood);
    base.position.y = 1.2;
    base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    const found = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.35, 3.9), matStone);
    found.position.y = 0.17;
    found.castShadow = true; found.receiveShadow = true;
    g.add(found);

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

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.12), matDark);
    door.position.set(0, 0.9, 1.82);
    g.add(door);

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.8, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x8fd6ff, emissive: 0x224466, emissiveIntensity: 0.6 })
    );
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

  // Колодец в центре
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.9, 8), matStone);
  well.position.set(0, 0.45, 0);
  well.castShadow = true;
  scene.add(well);

  /* ============================================================
     ПИКСЕЛЬНАЯ 3D-НАДПИСЬ НАД ГОЛОВОЙ
     ============================================================ */
  function makeLabelTexture(text, topColor, bottomColor, opts) {
    const o = opts || {};
    const fontSize = o.fontSize || 56;
    const pad = 24;

    // Сначала измерим текст
    const measure = document.createElement('canvas');
    const mx = measure.getContext('2d');
    mx.font = 'bold ' + fontSize + 'px "Minecraft", "Press Start 2P", monospace, "Segoe UI", Arial';
    const metrics = mx.measureText(text);
    const textW = Math.ceil(metrics.width);

    const W = Math.max(64, textW + pad * 2);
    const H = fontSize + pad * 2;

    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.font = 'bold ' + fontSize + 'px "Minecraft", "Press Start 2P", monospace, "Segoe UI", Arial';
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    // Тень (чёрная, смещённая)
    x.fillStyle = 'rgba(0,0,0,.9)';
    x.fillText(text, W / 2 + 5, H / 2 + 5);

    // Обводка (толстая)
    x.lineWidth = 10;
    x.strokeStyle = '#000000';
    x.strokeText(text, W / 2, H / 2);

    // Градиентная заливка
    const g = x.createLinearGradient(0, pad, 0, H - pad);
    g.addColorStop(0, topColor);
    g.addColorStop(0.5, topColor);
    g.addColorStop(0.5, bottomColor);
    g.addColorStop(1, bottomColor);
    x.fillStyle = g;
    x.fillText(text, W / 2, H / 2);

    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;

    return { texture: t, aspect: W / H };
  }

  function makeHeartTexture() {
    const c = document.createElement('canvas');
    c.width = 8; c.height = 8;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, 8, 8);
    // Пиксельное сердечко 8×8
    const rows = [
      '01100110',
      '11111111',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000',
      '00000000'
    ];
    for (let py = 0; py < 8; py++) {
      for (let px = 0; px < 8; px++) {
        if (rows[py][px] === '1') {
          x.fillStyle = (py < 2 && px < 4) ? '#ff8080' : '#e61e1e';
          x.fillRect(px, py, 1, 1);
        }
      }
    }
    // Чёрная обводка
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

  function createMob(opts) {
    const g = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.32), opts.bodyMat);
    body.position.y = 0.95;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), opts.headMat);
    head.position.y = 1.62;
    head.castShadow = true;
    g.add(head);

    const armGeo = new THREE.BoxGeometry(0.18, 0.75, 0.18);
    const armL = new THREE.Mesh(armGeo, opts.armMat);
    armL.position.set(-0.38, 1.02, 0);
    armL.castShadow = true;
    g.add(armL);
    const armR = new THREE.Mesh(armGeo, opts.armMat);
    armR.position.set(0.38, 1.02, 0);
    armR.castShadow = true;
    g.add(armR);

    const legGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const legL = new THREE.Mesh(legGeo, opts.legMat);
    legL.position.set(-0.15, 0.325, 0);
    legL.castShadow = true;
    g.add(legL);
    const legR = new THREE.Mesh(legGeo, opts.legMat);
    legR.position.set(0.15, 0.325, 0);
    legR.castShadow = true;
    g.add(legR);

    // Глаза (пиксельные, 2×2 на лице)
    if (opts.eyes) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: opts.eyes });
      const eGeo = new THREE.BoxGeometry(0.08, 0.08, 0.02);
      const eL = new THREE.Mesh(eGeo, eyeMat);
      eL.position.set(-0.11, 1.66, 0.225);
      g.add(eL);
      const eR = new THREE.Mesh(eGeo, eyeMat);
      eR.position.set(0.11, 1.66, 0.225);
      g.add(eR);
    }

    // Сердечко 1 HP
    const heart = new THREE.Sprite(new THREE.SpriteMaterial({
      map: heartTex, transparent: true, depthTest: false, depthWrite: false
    }));
    heart.scale.set(0.32, 0.32, 1);
    heart.position.y = 2.25;
    g.add(heart);

    // 3D-надпись
    const lbl = makeLabelTexture(opts.label, opts.labelTop, opts.labelBottom, opts.labelOpts);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: lbl.texture, transparent: true, depthTest: false, depthWrite: false
    }));
    // Ширина спрайта = aspect * высота; высота ~0.45
    const labelH = 0.48;
    label.scale.set(labelH * lbl.aspect, labelH, 1);
    label.position.y = 2.78;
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

  // ЗОМБИ — «Информация ReallyWorld» (бело-жёлтая, крупнее)
  createMob({
    key: 'zombie',
    x: -1.8, z: 1.8,
    bodyMat: matZombieSkin, headMat: matZombieSkin, armMat: matZombieSkin, legMat: matClothes,
    eyes: 0xff2020,
    label: 'Информация ReallyWorld',
    labelTop: '#ffffff', labelBottom: '#ffd84a',
    labelOpts: { fontSize: 44 }
  });

  // ЖИТЕЛЬ
  createMob({
    key: 'villager',
    x: 1.8, z: 1.8,
    bodyMat: matClothes, headMat: matVillagerSkin, armMat: matVillagerSkin, legMat: matClothes,
    eyes: 0x222222,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff',
    labelOpts: { fontSize: 52 }
  });

  // ГОЛЕМ (крупнее)
  const golem = createMob({
    key: 'golem',
    x: -1.8, z: -1.8,
    bodyMat: matGolemSkin, headMat: matGolemSkin, armMat: matGolemSkin, legMat: matGolemSkin,
    eyes: 0x66ccff,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff',
    labelOpts: { fontSize: 52 }
  });
  golem.scale.set(1.35, 1.35, 1.35);

  // КРИПЕР
  createMob({
    key: 'creeper',
    x: 1.8, z: -1.8,
    bodyMat: matCreeperSkin, headMat: matCreeperSkin, armMat: matCreeperSkin, legMat: matCreeperSkin,
    eyes: 0xff2020,
    label: 'Скоро будет',
    labelTop: '#ffffff', labelBottom: '#bfe6ff',
    labelOpts: { fontSize: 52 }
  });

  /* ============================================================
     ПИКСЕЛЬНЫЙ АЛМАЗНЫЙ МЕЧ В РУКЕ
     ============================================================ */
  const handGroup = new THREE.Group();
  camera.add(handGroup);

  // Пиксельные текстуры для меча
  const swordBladeTex = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#7fe6ff'; x.fillRect(0, 0, 8, 8);
    x.fillStyle = '#bdf6ff'; x.fillRect(0, 0, 2, 8);
    x.fillStyle = '#4fc4e8'; x.fillRect(6, 0, 2, 8);
    x.fillStyle = '#2b8fb8'; x.fillRect(7, 0, 1, 8);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  })();

  const swordHandleTex = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#6b3f1d'; x.fillRect(0, 0, 8, 8);
    x.fillStyle = '#4a2a12'; x.fillRect(0, 3, 8, 1); x.fillRect(0, 6, 8, 1);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  })();

  const swordGuardTex = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#2fa8ff'; x.fillRect(0, 0, 8, 8);
    x.fillStyle = '#1d7fe0'; x.fillRect(0, 4, 8, 2);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  })();

  const matBlade  = new THREE.MeshStandardMaterial({ map: swordBladeTex, roughness: 0.25, metalness: 0.4, emissive: 0x1d6ea8, emissiveIntensity: 0.35 });
  const matHandle = new THREE.MeshStandardMaterial({ map: swordHandleTex, roughness: 0.9 });
  const matGuard  = new THREE.MeshStandardMaterial({ map: swordGuardTex, roughness: 0.5, metalness: 0.3 });

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.07), matHandle);
  handle.position.set(0, -0.10, 0);
  handGroup.add(handle);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), matGuard);
  guard.position.set(0, 0.05, 0);
  handGroup.add(guard);

  // Клинок (плоский, пиксельный)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.08, 0.08);
  bladeShape.lineTo(0.08, 0.08);
  bladeShape.lineTo(0.07, 0.60);
  bladeShape.lineTo(0, 0.80);
  bladeShape.lineTo(-0.07, 0.60);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.035, bevelEnabled: false, curveSegments: 1
  });
  bladeGeo.translate(0, 0, -0.0175);
  // UV под 8×8 текстуру
  {
    const uv = bladeGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 1.0, uv.getY(i) * 1.0);
    }
    uv.needsUpdate = true;
  }
  const blade = new THREE.Mesh(bladeGeo, matBlade);
  handGroup.add(blade);

  // Позиция в руке (справа внизу)
  handGroup.position.set(0.42, -0.40, -0.72);
  handGroup.rotation.set(-0.15, 0.35, -0.20);
  handGroup.scale.setScalar(0.95);

  if (!camera.parent) scene.add(camera);

  let swingT = 0;
  let swinging = false;

  function startSwing() {
    swinging = true;
    swingT = 0;
  }

  /* ============================================================
     ИГРОК
     ============================================================ */
  const player = {
    pos: new THREE.Vector3(0, 1.65, 6.0),
    radius: 0.35,
    speed: 3.6
  };
  camera.position.copy(player.pos);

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
    raycaster.setFromCamera(centerNDC, camera);
    raycaster.far = 4.5;

    const targets = [];
    for (const m of mobs) {
      if (m.userData.alive) targets.push(m);
    }

    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData.key) obj = obj.parent;
      if (obj && obj.userData.alive) killMob(obj);
    }
  }

  function killMob(m) {
    const d = m.userData;
    if (!d.alive) return;
    d.alive = false;
    d.hitFlash = 1.0;

    const key = d.key;
    if (app.onOpenInfo && key) {
      setTimeout(() => {
        if (app.state.mode === 'play') app.onOpenInfo(key);
      }, 180);
    }

    setTimeout(() => {
      m.visible = false;
      setTimeout(() => {
        if (d.alive) return;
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

      d.bob += dt * 2.2;
      const bob = Math.sin(d.bob) * 0.04;
      m.position.y = d.baseY + (d.alive ? bob : -0.6);

      if (d.hitFlash > 0) {
        d.hitFlash = Math.max(0, d.hitFlash - dt * 2.4);
        const k = d.hitFlash;
        m.traverse(o => {
          if (o.isMesh && o.material && o.material.emissive) {
            if (!o.userData._origEmissive) {
              o.userData._origEmissive = o.material.emissive.getHex();
            }
            o.material.emissive.setRGB(k, 0.15 * k, 0.15 * k);
          }
        });
      } else {
        m.traverse(o => {
          if (o.isMesh && o.material && o.material.emissive && o.userData._origEmissive !== undefined) {
            o.material.emissive.setHex(o.userData._origEmissive);
          }
        });
      }

      if (d.heart) d.heart.visible = d.alive;
      if (d.label) d.label.visible = d.alive;
    }
  }

  function updateSword(dt) {
    if (swinging) {
      swingT += dt * 3.6;
      if (swingT >= 1) { swingT = 0; swinging = false; }
      const s = Math.sin(swingT * Math.PI);
      handGroup.rotation.x = -0.15 - s * 1.15;
      handGroup.rotation.z = -0.20 + s * 0.35;
      handGroup.position.y = -0.40 + s * 0.06;
    } else {
      const t = app.state.time;
      handGroup.rotation.x = -0.15 + Math.sin(t * 1.4) * 0.015;
      handGroup.rotation.z = -0.20 + Math.sin(t * 1.1) * 0.012;
      handGroup.position.y = -0.40 + Math.sin(t * 1.6) * 0.008;
    }
  }

  return {
    update(dt, time, frozen) {
      if (!frozen) updatePlayer(dt);
      updateMobs(dt, time);
      updateSword(dt);
    },
    attack,
    player
  };
}
