// Майнкрафт-мир: 1 чанк 16×16, деревня, невидимый барьер, 4 моба с 16×16 текстурами
export function initWorld(THREE, scene, camera, app) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const CHUNK = 16;
  const HALF  = CHUNK / 2;
  const GROUND_Y = 0;

  /* ============================================================
     ПИКСЕЛЬНЫЕ ТЕКСТУРЫ 16×16
     ============================================================ */
  function makeGrassTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const base = ['#5d9c3a','#6aae42','#4f8a32','#74b84a','#5a9636'];
    for (let py = 0; py < 16; py++) {
      for (let px = 0; px < 16; px++) {
        x.fillStyle = base[Math.floor(Math.random() * base.length)];
        x.fillRect(px, py, 1, 1);
      }
    }
    // тёмные пиксели для разнообразия
    for (let i = 0; i < 12; i++) {
      x.fillStyle = '#3f6e28';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  function makePathTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const base = ['#c8b070','#bda266','#d6c07e','#b0955a','#c9b174'];
    for (let py = 0; py < 16; py++) {
      for (let px = 0; px < 16; px++) {
        x.fillStyle = base[Math.floor(Math.random() * base.length)];
        x.fillRect(px, py, 1, 1);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  function makeWoodTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    // Доски
    x.fillStyle = '#8a6239'; x.fillRect(0, 0, 16, 16);
    for (let py = 0; py < 16; py += 4) {
      x.fillStyle = '#6e4a28'; x.fillRect(0, py, 16, 1);
      x.fillStyle = '#a07442'; x.fillRect(0, py + 1, 16, 1);
    }
    // Вертикальные швы
    x.fillStyle = '#5a3a1c';
    x.fillRect(5, 0, 1, 16); x.fillRect(11, 0, 1, 16);
    // Пятна
    for (let i = 0; i < 20; i++) {
      x.fillStyle = 'rgba(80,50,25,.4)';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  function makeRoofTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#a04230'; x.fillRect(0, 0, 16, 16);
    // Черепица (сетка)
    for (let py = 0; py < 16; py += 4) {
      for (let px = 0; px < 16; px += 4) {
        const off = ((px / 4) + (py / 4)) % 2 === 0 ? 0 : 2;
        x.fillStyle = '#8f3626';
        x.fillRect(px + off, py, 2, 1);
        x.fillStyle = '#b24e3a';
        x.fillRect(px + off, py + 1, 2, 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  function makeStoneTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const base = ['#8a8a90','#7d7d84','#96969c','#727279','#88888f'];
    for (let py = 0; py < 16; py++) {
      for (let px = 0; px < 16; px++) {
        x.fillStyle = base[Math.floor(Math.random() * base.length)];
        x.fillRect(px, py, 1, 1);
      }
    }
    // Трещины
    x.fillStyle = '#5a5a60';
    x.fillRect(4, 3, 3, 1); x.fillRect(9, 10, 4, 1); x.fillRect(2, 12, 1, 2);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  // Текстуры мобов 16×16
  function makeZombieTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#4a9c3a'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 30; i++) {
      x.fillStyle = Math.random() < 0.5 ? '#3f8a32' : '#57ad45';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  function makeVillagerTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#c89a6a'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 25; i++) {
      x.fillStyle = Math.random() < 0.5 ? '#b98a5c' : '#d6aa7a';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  function makeGolemTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#d8d0c0'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 25; i++) {
      x.fillStyle = Math.random() < 0.5 ? '#c8c0b0' : '#e4dccc';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    // Трещины
    x.fillStyle = '#8a8070'; x.fillRect(3, 5, 2, 1); x.fillRect(10, 11, 3, 1);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  function makeCreeperTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#4caf50'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 30; i++) {
      x.fillStyle = Math.random() < 0.5 ? '#43a047' : '#5cbb60';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  function makeClothesTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#5a5a9a'; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 25; i++) {
      x.fillStyle = Math.random() < 0.5 ? '#4a4a88' : '#6a6aaa';
      x.fillRect(Math.floor(Math.random()*16), Math.floor(Math.random()*16), 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }

  const grassTex = makeGrassTexture();
  const pathTex  = makePathTexture();
  const woodTex  = makeWoodTexture();
  const roofTex  = makeRoofTexture();
  const stoneTex = makeStoneTexture();

  const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1.0, metalness: 0.0 });
  const matPath  = new THREE.MeshStandardMaterial({ map: pathTex,  roughness: 1.0, metalness: 0.0 });
  const matWood  = new THREE.MeshStandardMaterial({ map: woodTex,  roughness: 0.95, metalness: 0.0 });
  const matRoof  = new THREE.MeshStandardMaterial({ map: roofTex,  roughness: 0.95, metalness: 0.0 });
  const matStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 1.0, metalness: 0.0 });

  const matZombieSkin   = new THREE.MeshStandardMaterial({ map: makeZombieTexture(), roughness: 1.0 });
  const matVillagerSkin = new THREE.MeshStandardMaterial({ map: makeVillagerTexture(), roughness: 1.0 });
  const matGolemSkin    = new THREE.MeshStandardMaterial({ map: makeGolemTexture(), roughness: 0.9 });
  const matCreeperSkin  = new THREE.MeshStandardMaterial({ map: makeCreeperTexture(), roughness: 1.0 });
  const matClothes      = new THREE.MeshStandardMaterial({ map: makeClothesTexture(), roughness: 1.0 });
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
     ЗЕМЛЯ
     ============================================================ */
  const groundGeo = new THREE.BoxGeometry(CHUNK, 1, CHUNK);
  const ground = new THREE.Mesh(groundGeo, matGrass);
  ground.position.set(0, GROUND_Y - 0.5, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  // Дорожка
  const pathH = new THREE.Mesh(new THREE.BoxGeometry(CHUNK - 2, 0.06, 2.0), matPath);
  pathH.position.set(0, GROUND_Y + 0.03, 0);
  pathH.receiveShadow = true;
  scene.add(pathH);

  const pathV = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, CHUNK - 2), matPath);
  pathV.position.set(0, GROUND_Y + 0.035, 0);
  pathV.receiveShadow = true;
  scene.add(pathV);

  /* ============================================================
     НЕВИДИМЫЙ БАРЬЕР
     ============================================================ */
  const wallThick = 0.5;
  const wallH = 3.2;
  const wallMat = new THREE.MeshBasicMaterial({ visible: false });

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), wallMat);
  wallN.position.set(0, wallH / 2, -HALF + wallThick / 2);
  scene.add(wallN);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(CHUNK, wallH, wallThick), wallMat);
  wallS.position.set(0, wallH / 2, HALF - wallThick / 2);
  scene.add(wallS);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), wallMat);
  wallW.position.set(-HALF + wallThick / 2, wallH / 2, 0);
  scene.add(wallW);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, CHUNK), wallMat);
  wallE.position.set(HALF - wallThick / 2, wallH / 2, 0);
  scene.add(wallE);

  /* ============================================================
     ДЕРЕВНЯ
     ============================================================ */
  function buildHouse(x, z, rotY) {
    const g = new THREE.Group();

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.6), matWood);
    base.position.y = 1.2; base.castShadow = true; base.receiveShadow = true;
    g.add(base);

    const found = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.35, 3.9), matStone);
    found.position.y = 0.17; found.castShadow = true; found.receiveShadow = true;
    g.add(found);

    const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 2.6), matRoof);
    roofL.position.set(0, 2.75, -0.95); roofL.rotation.x = -0.62; roofL.castShadow = true;
    g.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 2.6), matRoof);
    roofR.position.set(0, 2.75, 0.95); roofR.rotation.x = 0.62; roofR.castShadow = true;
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

  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.9, 8), matStone);
  well.position.set(0, 0.45, 0);
  well.castShadow = true;
  scene.add(well);

  /* ============================================================
     НАДПИСИ И СЕРДЕЧКИ
     ============================================================ */
  function makeLabelTexture(text, topColor, bottomColor, fontSize) {
    const fs = fontSize || 48;
    const pad = 20;

    const measure = document.createElement('canvas');
    const mx = measure.getContext('2d');
    const font = 'bold ' + fs + 'px "Minecraft", "Press Start 2P", "Courier New", monospace';
    mx.font = font;
    const textW = Math.ceil(mx.measureText(text).width);

    const W = Math.max(64, textW + pad * 2);
    const H = fs + pad * 2;

    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.font = font;
    x.textAlign = 'center';
    x.textBaseline = 'middle';

    x.fillStyle = 'rgba(0,0,0,.9)';
    x.fillText(text, W / 2 + 4, H / 2 + 4);

    x.lineWidth = 8;
    x.strokeStyle = '#000000';
    x.strokeText(text, W / 2, H / 2);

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
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, 8, 8);
    const rows = [
      '01100110','11111111','11111111','11111111',
      '01111110','00111100','00011000','00000000'
    ];
    for (let py = 0; py < 8; py++) {
      for (let px = 0; px < 8; px++) {
        if (rows[py][px] === '1') {
          x.fillStyle = (py < 2 && px < 4) ? '#ff8080' : '#e61e1e';
          x.fillRect(px, py, 1, 1);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  }
  const heartTex = makeHeartTexture();

  /* ============================================================
     МОБЫ
     ============================================================ */
  const mobs = [];

  function createMob(opts) {
    const g = new THREE.Group();

    // Тело
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.32), opts.bodyMat);
    body.position.y = 0.95; body.castShadow = true;
    g.add(body);

    // Голова
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), opts.headMat);
    head.position.y = 1.62; head.castShadow = true;
    g.add(head);

    // Глаза (2×2 пикселя)
    if (opts.eyes) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: opts.eyes });
      const eGeo = new THREE.BoxGeometry(0.08, 0.08, 0.02);
      const eL = new THREE.Mesh(eGeo, eyeMat); eL.position.set(-0.11, 1.66, 0.225); g.add(eL);
      const eR = new THREE.Mesh(eGeo, eyeMat); eR.position.set( 0.11, 1.66, 0.225); g.add(eR);
    }

    // Руки и ноги
    const armGeo = new THREE.BoxGeometry(0.18, 0.75, 0.18);
    const armL = new THREE.Mesh(armGeo, opts.armMat); armL.position.set(-0.38, 1.02, 0); armL.castShadow = true; g.add(armL);
    const armR = new THREE.Mesh(armGeo, opts.armMat); armR.position.set( 0.38, 1.02, 0); armR.castShadow = true; g.add(armR);

    const legGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const legL = new THREE.Mesh(legGeo, opts.legMat); legL.position.set(-0.15, 0.325, 0); legL.castShadow = true; g.add(legL);
    const legR = new THREE.Mesh(legGeo, opts.legMat); legR.position.set( 0.15, 0.325, 0); legR.castShadow = true; g.add(legR);

    // Сердечко
    const heart = new THREE.Sprite(new THREE.SpriteMaterial({
      map: heartTex, transparent: true, depthTest: false, depthWrite: false
    }));
    heart.scale.set(0.3, 0.3, 1);
    heart.position.y = 2.25;
    g.add(heart);

    // Надпись
    const lbl = makeLabelTexture(opts.label, opts.labelTop, opts.labelBottom, opts.fontSize || 48);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: lbl.texture, transparent: true, depthTest: false, depthWrite: false
    }));
    const labelH = 0.46;
    label.scale.set(labelH * lbl.aspect, labelH, 1);
    label.position.y = 2.78;
    g.add(label);

    g.position.set(opts.x, GROUND_Y, opts.z);
    g.userData = {
      key: opts.key, hp: 1, alive: true,
      baseY: GROUND_Y, bob: Math.random() * Math.PI * 2,
      hitFlash: 0, heart, label, group: g
    };

    scene.add(g);
    mobs.push(g);
    return g;
  }

  createMob({
    key: 'zombie', x: -1.8, z: 1.8,
    bodyMat: matZombieSkin, headMat: matZombieSkin, armMat: matZombieSkin, legMat: matClothes,
    eyes: 0xff2020,
    label: 'Информация ReallyWorld', labelTop: '#ffffff', labelBottom: '#ffd84a',
    fontSize: 44
  });

  createMob({
    key: 'villager', x: 1.8, z: 1.8,
    bodyMat: matClothes, headMat: matVillagerSkin, armMat: matVillagerSkin, legMat: matClothes,
    eyes: 0x222222,
    label: 'Скоро будет', labelTop: '#ffffff', labelBottom: '#bfe6ff',
    fontSize: 52
  });

  const golem = createMob({
    key: 'golem', x: -1.8, z: -1.8,
    bodyMat: matGolemSkin, headMat: matGolemSkin, armMat: matGolemSkin, legMat: matGolemSkin,
    eyes: 0x66ccff,
    label: 'Скоро будет', labelTop: '#ffffff', labelBottom: '#bfe6ff',
    fontSize: 52
  });
  golem.scale.set(1.35, 1.35, 1.35);

  createMob({
    key: 'creeper', x: 1.8, z: -1.8,
    bodyMat: matCreeperSkin, headMat: matCreeperSkin, armMat: matCreeperSkin, legMat: matCreeperSkin,
    eyes: 0xff2020,
    label: 'Скоро будет', labelTop: '#ffffff', labelBottom: '#bfe6ff',
    fontSize: 52
  });

  /* ============================================================
     АЛМАЗНЫЙ МЕЧ В РУКЕ
     ============================================================ */
  const handGroup = new THREE.Group();
  camera.add(handGroup);

  const swordBladeTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 8;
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
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#6b3f1d'; x.fillRect(0, 0, 8, 8);
    x.fillStyle = '#4a2a12'; x.fillRect(0, 3, 8, 1); x.fillRect(0, 6, 8, 1);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    return t;
  })();

  const swordGuardTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 8;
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

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.08, 0.08);
  bladeShape.lineTo(0.08, 0.08);
  bladeShape.lineTo(0.07, 0.60);
  bladeShape.lineTo(0, 0.80);
  bladeShape.lineTo(-0.07, 0.60);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.035, bevelEnabled: false, curveSegments: 1 });
  bladeGeo.translate(0, 0, -0.0175);
  const blade = new THREE.Mesh(bladeGeo, matBlade);
  handGroup.add(blade);

  handGroup.position.set(0.42, -0.40, -0.72);
  handGroup.rotation.set(-0.15, 0.35, -0.20);
  handGroup.scale.setScalar(0.95);

  if (!camera.parent) scene.add(camera);

  let swingT = 0, swinging = false;
  function startSwing() { swinging = true; swingT = 0; }

  /* ============================================================
     ИГРОК
     ============================================================ */
  const player = { pos: new THREE.Vector3(0, 1.65, 6.0), speed: 3.6 };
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
    for (const m of mobs) if (m.userData.alive) targets.push(m);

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

    if (app.onOpenInfo && d.key) {
      setTimeout(() => {
        if (app.state.mode === 'play') app.onOpenInfo(d.key);
      }, 180);
    }

    setTimeout(() => {
      m.visible = false;
      setTimeout(() => {
        if (d.alive) return;
        d.alive = true; d.hp = 1; m.visible = true;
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
            if (!o.userData._origEmissive) o.userData._origEmissive = o.material.emissive.getHex();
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
