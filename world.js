export function initWorld(THREE, scene, camera, app, domElement) {
  function createPixelTexture(size, drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function hash(x, y, seed = 1) {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  const textures = {
    grassTop: createPixelTexture(16, (ctx) => {
      const shades = new Array('#5d9c3a', '#68ad41', '#528c32', '#73bd49');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = shades[Math.floor(hash(x, y, 1) * shades.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
    }),
    grassSide: createPixelTexture(16, (ctx) => {
      const dirt = new Array('#866043', '#79553a', '#966c4c', '#694931');
      const grass = new Array('#5d9c3a', '#68ad41', '#4f8730');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const grassDepth = 3 + Math.floor(hash(x, 0, 2) * 3);
          if (y < grassDepth) {
            ctx.fillStyle = grass[Math.floor(hash(x, y, 3) * grass.length)];
          } else if (y === grassDepth) {
            ctx.fillStyle = '#3f6e25';
          } else {
            ctx.fillStyle = dirt[Math.floor(hash(x, y, 4) * dirt.length)];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    dirt: createPixelTexture(16, (ctx) => {
      const dirt = new Array('#866043', '#79553a', '#966c4c', '#694931');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = dirt[Math.floor(hash(x, y, 5) * dirt.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    pathTop: createPixelTexture(16, (ctx) => {
      const tones = new Array('#d7c187', '#c7b075', '#e3ce96', '#b8a065');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 6) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = 'rgba(95, 76, 38, 0.22)';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
    }),
    cobble: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#5c5c5c';
      ctx.fillRect(0, 0, 16, 16);
      const stones = new Array(
        new Array(1, 1, 6, 4, '#8c8c8c', '#a3a3a3'),
        new Array(8, 1, 7, 5, '#7a7a7a', '#969696'),
        new Array(1, 6, 4, 4, '#7d7d7d', '#999999'),
        new Array(6, 7, 5, 4, '#8f8f8f', '#ababab'),
        new Array(12, 7, 3, 4, '#737373', '#8c8c8c'),
        new Array(1, 11, 7, 4, '#858585', '#9e9e9e'),
        new Array(9, 12, 6, 3, '#787878', '#919191')
      );
      stones.forEach((s) => {
        ctx.fillStyle = s[4];
        ctx.fillRect(s[0], s[1], s[2], s[3]);
        ctx.fillStyle = s[5];
        ctx.fillRect(s[0], s[1], s[2], 1);
        ctx.fillRect(s[0], s[1], 1, s[3]);
      });
    }),
    planks: createPixelTexture(16, (ctx) => {
      const tones = new Array('#ba9156', '#ab8349', '#c79e61', '#9c763f');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 8) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#6b4d24';
      ctx.fillRect(0, 3, 16, 1);
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillStyle = '#d4ad72';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 4, 16, 1);
      ctx.fillRect(0, 8, 16, 1);
      ctx.fillRect(0, 12, 16, 1);
      ctx.fillStyle = '#6b4d24';
      ctx.fillRect(7, 0, 1, 4);
      ctx.fillRect(14, 4, 1, 4);
      ctx.fillRect(3, 8, 1, 4);
      ctx.fillRect(11, 12, 1, 4);
    }),
    roofTile: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#521d14';
      ctx.fillRect(0, 0, 16, 16);
      const rows = new Array(0, 4, 8, 12);
      rows.forEach((y, idx) => {
        const shift = (idx % 2) * 4;
        for (let x = -4; x < 16; x += 8) {
          ctx.fillStyle = '#9c3e2e';
          ctx.fillRect(x + shift + 1, y, 7, 3);
          ctx.fillStyle = '#bd5240';
          ctx.fillRect(x + shift + 1, y, 7, 1);
        }
      });
    }),
    // Верхняя половина настоящей двери Minecraft (с 4 окошками и петлями)
    doorTop: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#8c5c2b';
      ctx.fillRect(0, 0, 16, 16);
      // Тёмная рама по краям (кроме низа, где стык с нижней половиной)
      ctx.fillStyle = '#543518';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      // Окошки в верхней части двери
      ctx.fillStyle = '#472c12';
      ctx.fillRect(3, 3, 4, 4);
      ctx.fillRect(9, 3, 4, 4);
      ctx.fillRect(3, 8, 4, 4);
      ctx.fillRect(9, 8, 4, 4);
      ctx.fillStyle = '#a8d8ea';
      ctx.fillRect(4, 4, 2, 2);
      ctx.fillRect(10, 4, 2, 2);
      ctx.fillRect(4, 9, 2, 2);
      ctx.fillRect(10, 9, 2, 2);
      // Поперечина и ручка у самого низа верхней створки
      ctx.fillStyle = '#6e4720';
      ctx.fillRect(2, 13, 12, 3);
      ctx.fillStyle = '#3b3b3b';
      ctx.fillRect(11, 14, 2, 2);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(12, 14, 1, 2);
    }),
    // Нижняя половина настоящей двери Minecraft (филёнка без ручки)
    doorBottom: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#8c5c2b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#543518';
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillRect(0, 14, 16, 2);
      // Две деревянные филёнки
      ctx.fillStyle = '#6e4720';
      ctx.fillRect(3, 1, 10, 5);
      ctx.fillRect(3, 8, 10, 5);
      ctx.fillStyle = '#a36e39';
      ctx.fillRect(4, 2, 8, 3);
      ctx.fillRect(4, 9, 8, 3);
    }),
    windowGlass: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#543518';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#9ce0ff';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#543518';
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(2, 7, 12, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(10, 10, 2, 2);
    }),
    water: createPixelTexture(16, (ctx) => {
      const tones = new Array('#2a66c7', '#367ae6', '#2155ab', '#488df5');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 10) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    log: createPixelTexture(16, (ctx) => {
      const tones = new Array('#634726', '#4f381d', '#75552f');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = (x % 4 === 0) ? '#3d2a14' : tones[Math.floor(hash(x, y, 11) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  };

  const hemiLight = new THREE.HemisphereLight(0xe6f4ff, 0x5c7a44, 0.9);
  hemiLight.position.set(0, 25, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff7e6, 1.3);
  sunLight.position.set(14, 24, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 55;
  const d = 15;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const colliders = new Array();
  function addCollider(minX, maxX, minZ, maxZ) {
    colliders.push({ minX, maxX, minZ, maxZ });
  }

  const CHUNK_HALF = 8.0;

  const grassMaterials = new Array(
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassTop }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide })
  );

  const pathMaterials = new Array(
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.pathTop }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt })
  );

  const matCobble = new THREE.MeshLambertMaterial({ map: textures.cobble });
  const matPlanks = new THREE.MeshLambertMaterial({ map: textures.planks });
  const matRoof = new THREE.MeshLambertMaterial({ map: textures.roofTile });
  const matDoorTop = new THREE.MeshLambertMaterial({ map: textures.doorTop });
  const matDoorBottom = new THREE.MeshLambertMaterial({ map: textures.doorBottom });
  const matWindow = new THREE.MeshLambertMaterial({ map: textures.windowGlass });
  const matWater = new THREE.MeshLambertMaterial({ map: textures.water });
  const matLog = new THREE.MeshLambertMaterial({ map: textures.log });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const groundGroup = new THREE.Group();
  for (let gx = -8; gx < 8; gx++) {
    for (let gz = -8; gz < 8; gz++) {
      const isPath = (gx === -1 || gx === 0 || gz === -1 || gz === 0);
      const block = new THREE.Mesh(boxGeo, isPath ? pathMaterials : grassMaterials);
      block.position.set(gx + 0.5, -0.5, gz + 0.5);
      block.receiveShadow = true;
      groundGroup.add(block);
    }
  }
  scene.add(groundGroup);

  function buildBanWikiBanner() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const text = 'BanWiki';
    const fontSize = 84;
    const fontSpec = `900 ${fontSize}px "Courier New", Consolas, monospace`;
    ctx.font = fontSpec;

    const metrics = ctx.measureText(text);
    const padX = 36;
    const padY = 26;
    canvas.width = Math.ceil(metrics.width + padX * 2);
    canvas.height = fontSize + padY * 2;

    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    for (let offset = 10; offset >= 1; offset--) {
      ctx.fillStyle = '#0d0000';
      ctx.fillText(text, cx + offset * 0.5, cy + offset);
    }

    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0a0a0a';
    ctx.strokeText(text, cx, cy);

    const grad = ctx.createLinearGradient(0, cy - fontSize * 0.45, 0, cy + fontSize * 0.45);
    grad.addColorStop(0.0, '#ff3b3b');
    grad.addColorStop(0.55, '#c91414');
    grad.addColorStop(1.0, '#3b0505');
    ctx.fillStyle = grad;
    ctx.fillText(text, cx, cy);

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ff8080';
    ctx.strokeText(text, cx, cy - 1);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true
    });
    const sprite = new THREE.Sprite(mat);
    const h = 1.65;
    const w = h * (canvas.width / canvas.height);
    sprite.scale.set(w, h, 1);
    sprite.position.set(0, 6.2, 0);
    scene.add(sprite);
    return sprite;
  }

  const banWikiSprite = buildBanWikiBanner();
  function buildWell() {
    const well = new THREE.Group();
    const rimCoords = new Array(
      new Array(-1, -1),
      new Array(0, -1),
      new Array(-1, 0),
      new Array(0, 0)
    );
    rimCoords.forEach((c) => {
      const base = new THREE.Mesh(boxGeo, matCobble);
      base.position.set(c[0] + 0.5, 0.35, c[1] + 0.5);
      base.scale.set(1, 0.7, 1);
      base.castShadow = true;
      base.receiveShadow = true;
      well.add(base);
    });

    const waterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.08, 1.5),
      matWater
    );
    waterMesh.position.set(0, 0.68, 0);
    well.add(waterMesh);

    const postGeo = new THREE.BoxGeometry(0.24, 1.9, 0.24);
    const posts = new Array(
      new Array(-0.86, 1.55, -0.86),
      new Array(0.86, 1.55, -0.86),
      new Array(-0.86, 1.55, 0.86),
      new Array(0.86, 1.55, 0.86)
    );
    posts.forEach((p) => {
      const post = new THREE.Mesh(postGeo, matLog);
      post.position.set(p[0], p[1], p[2]);
      post.castShadow = true;
      well.add(post);
    });

    const rLow = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, 2.3), matRoof);
    rLow.position.set(0, 2.55, 0);
    rLow.castShadow = true;
    well.add(rLow);

    const rTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 2.3), matRoof);
    rTop.position.set(0, 2.8, 0);
    rTop.castShadow = true;
    well.add(rTop);

    scene.add(well);
    addCollider(-1.0, 1.0, -1.0, 1.0);
  }

  buildWell();

  function buildHouse(startX, startZ, doorSide) {
    const house = new THREE.Group();
    const w = 4;
    const dLen = 4;

    for (let x = 0; x < w; x++) {
      for (let z = 0; z < dLen; z++) {
        const block = new THREE.Mesh(boxGeo, matCobble);
        block.position.set(startX + x + 0.5, 0.5, startZ + z + 0.5);
        block.castShadow = true;
        block.receiveShadow = true;
        house.add(block);
      }
    }

    let doorPos = { x: 1, z: dLen - 1 };
    let winPos = { x: 2, z: dLen - 1 };
    if (doorSide === 'north') {
      doorPos = { x: 1, z: 0 };
      winPos = { x: 2, z: 0 };
    }

    for (let y = 1; y <= 2; y++) {
      for (let x = 0; x < w; x++) {
        for (let z = 0; z < dLen; z++) {
          const isEdge = (x === 0 || x === w - 1 || z === 0 || z === dLen - 1);
          if (!isEdge) continue;

          const isCorner = (x === 0 || x === w - 1) && (z === 0 || z === dLen - 1);
          let mat = isCorner ? matLog : matPlanks;

          if (x === doorPos.x && z === doorPos.z) {
            mat = (y === 2) ? matDoorTop : matDoorBottom;
          } else if (y === 2 && x === winPos.x && z === winPos.z) {
            mat = matWindow;
          }

          const wallBlock = new THREE.Mesh(boxGeo, mat);
          wallBlock.position.set(startX + x + 0.5, y + 0.5, startZ + z + 0.5);
          wallBlock.castShadow = true;
          wallBlock.receiveShadow = true;
          house.add(wallBlock);
        }
      }
    }

    const frontBackZ = new Array(0, dLen - 1);
    for (let i = 0; i < frontBackZ.length; i++) {
      const z = frontBackZ[i];
      for (let x = 1; x <= 2; x++) {
        const gable = new THREE.Mesh(boxGeo, matPlanks);
        gable.position.set(startX + x + 0.5, 3.5, startZ + z + 0.5);
        gable.castShadow = true;
        gable.receiveShadow = true;
        house.add(gable);
      }
    }

    const zMin = startZ - 0.35;
    const zMax = startZ + dLen + 0.35;
    const roofDepth = zMax - zMin;
    const roofCenterZ = (zMin + zMax) / 2;

    const eaveLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, roofDepth), matRoof);
    eaveLeft.position.set(startX - 0.05, 3.25, roofCenterZ);
    eaveLeft.castShadow = true;
    eaveLeft.receiveShadow = true;
    house.add(eaveLeft);

    const eaveRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, roofDepth), matRoof);
    eaveRight.position.set(startX + w + 0.05, 3.25, roofCenterZ);
    eaveRight.castShadow = true;
    eaveRight.receiveShadow = true;
    house.add(eaveRight);

    const midLeft = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.5, roofDepth), matRoof);
    midLeft.position.set(startX + 0.95, 3.75, roofCenterZ);
    midLeft.castShadow = true;
    midLeft.receiveShadow = true;
    house.add(midLeft);

    const midRight = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.5, roofDepth), matRoof);
    midRight.position.set(startX + w - 0.95, 3.75, roofCenterZ);
    midRight.castShadow = true;
    midRight.receiveShadow = true;
    house.add(midRight);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, roofDepth), matRoof);
    ridge.position.set(startX + w / 2, 4.25, roofCenterZ);
    ridge.castShadow = true;
    ridge.receiveShadow = true;
    house.add(ridge);

    scene.add(house);
    addCollider(startX, startX + w, startZ, startZ + dLen);
  }

  buildHouse(-7, -7, 'south');
  buildHouse( 3, -7, 'south');
  buildHouse(-7,  3, 'north');
  buildHouse( 3,  3, 'north');

  // 3D Алмазный меч от первого лица как в Minecraft
  const swordPivot = new THREE.Group();
  const swordVoxelGroup = new THREE.Group();

  const swordGrid = new Array(
    '.............OOO',
    '............OLCO',
    '...........OLCDO',
    '..........OLCDO.',
    '.........OLCDO..',
    '........OLCDO...',
    '.......OLCDO....',
    '..GG..OLCDO.....',
    '.GBBGOLCDO......',
    '..GBBLCDO.......',
    '...GGBBO........',
    '...HWGBBG.......',
    '..HWW.GBBG......',
    '.HWW...GG.......',
    'GGG.............',
    'GBG.............'
  );

  const swordColorMap = {
    'O': 0x0e3f44,
    'D': 0x1e8c93,
    'C': 0x33ebcb,
    'L': 0x9efcf0,
    'G': 0x145a60,
    'B': 0x25a7b0,
    'W': 0x684e1e,
    'H': 0x493615
  };

  const pixelSize = 0.036;
  const pixelGeo = new THREE.BoxGeometry(pixelSize, pixelSize, pixelSize * 0.9);
  const matCache = {};

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = swordGrid[y][x];
      if (ch === '.') continue;
      if (!matCache[ch]) {
        matCache[ch] = new THREE.MeshLambertMaterial({ color: swordColorMap[ch] });
      }
      const voxel = new THREE.Mesh(pixelGeo, matCache[ch]);
      voxel.position.set(
        (x - 3) * pixelSize,
        (13 - y) * pixelSize,
        0
      );
      swordVoxelGroup.add(voxel);
    }
  }

  // Классический наклон меча в правой руке в Minecraft (лезвием вперёд и вверх)
  swordVoxelGroup.rotation.set(0.18, -1.25, 0.32);
  swordPivot.add(swordVoxelGroup);
  swordPivot.position.set(0.52, -0.34, -0.62);
  camera.add(swordPivot);
  scene.add(camera);
  // Детализированные текстуры мобов 16x16
  function createFaceTexture(type) {
    return createPixelTexture(16, (ctx) => {
      if (type === 'zombie') {
        const bg = new Array('#4f7e40', '#5a8f49', '#436e36', '#659e53', '#3b612f');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = bg[Math.floor(hash(x, y, 41) * bg.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Тёмная тень над бровями
        ctx.fillStyle = '#335428';
        ctx.fillRect(2, 5, 4, 1);
        ctx.fillRect(10, 5, 4, 1);
        // Глазницы + красные глаза 2x2
        ctx.fillStyle = '#181818';
        ctx.fillRect(2, 6, 4, 2);
        ctx.fillRect(10, 6, 4, 2);
        ctx.fillStyle = '#ff2424';
        ctx.fillRect(3, 6, 2, 2);
        ctx.fillRect(11, 6, 2, 2);
        // Нос и рот
        ctx.fillStyle = '#36592b';
        ctx.fillRect(6, 9, 4, 2);
        ctx.fillStyle = '#294520';
        ctx.fillRect(5, 12, 6, 2);
      } else if (type === 'creeper') {
        const bg = new Array('#3ea32f', '#4ec43d', '#318725', '#61d94e', '#28701d', '#73e861');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = bg[Math.floor(hash(x, y, 42) * bg.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Глаза крипера (4x4 с красными зрачками 2x2 по заданию)
        ctx.fillStyle = '#0d0d0d';
        ctx.fillRect(2, 4, 4, 4);
        ctx.fillRect(10, 4, 4, 4);
        ctx.fillStyle = '#ff1e1e';
        ctx.fillRect(3, 5, 2, 2);
        ctx.fillRect(11, 5, 2, 2);
        // Классический грустный рот крипера
        ctx.fillStyle = '#0d0d0d';
        ctx.fillRect(6, 8, 4, 2);
        ctx.fillRect(4, 10, 8, 4);
        ctx.fillRect(4, 14, 2, 2);
        ctx.fillRect(10, 14, 2, 2);
      } else if (type === 'villager') {
        const bg = new Array('#c99c7b', '#ba8d6e', '#d6a887', '#ad8062');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = bg[Math.floor(hash(x, y, 43) * bg.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Складки на лбу
        ctx.fillStyle = '#9e7254';
        ctx.fillRect(3, 3, 10, 1);
        // Сросшаяся бровь
        ctx.fillStyle = '#472f1c';
        ctx.fillRect(2, 6, 12, 2);
        // Глаза жителя (белок + зелёно-тёмный зрачок)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 8, 4, 2);
        ctx.fillRect(10, 8, 4, 2);
        ctx.fillStyle = '#1f140c';
        ctx.fillRect(4, 8, 2, 2);
        ctx.fillRect(10, 8, 2, 2);
      } else if (type === 'golem') {
        const bg = new Array('#d4d4d4', '#c2c2c2', '#e3e3e3', '#b3b0aa');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = bg[Math.floor(hash(x, y, 44) * bg.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Трещины на лице голема
        ctx.fillStyle = '#8c8c8c';
        ctx.fillRect(2, 1, 1, 4);
        ctx.fillRect(13, 10, 1, 5);
        // Надбровная дуга
        ctx.fillStyle = '#858585';
        ctx.fillRect(2, 6, 12, 2);
        // Голубые светящиеся глаза
        ctx.fillStyle = '#1e1e1e';
        ctx.fillRect(2, 8, 4, 2);
        ctx.fillRect(10, 8, 4, 2);
        ctx.fillStyle = '#29b6f6';
        ctx.fillRect(3, 8, 2, 2);
        ctx.fillRect(11, 8, 2, 2);
        // Лиана на голове
        ctx.fillStyle = '#4a8532';
        ctx.fillRect(12, 0, 3, 5);
        ctx.fillStyle = '#63ad45';
        ctx.fillRect(13, 1, 1, 3);
      }
    });
  }

  function createDetailedBodyTex(style) {
    return createPixelTexture(16, (ctx) => {
      if (style === 'zombieSkin') {
        const c = new Array('#4f7e40', '#5a8f49', '#436e36', '#659e53');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 51) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
      } else if (style === 'zombieShirt') {
        const c = new Array('#298a80', '#21736a', '#32a195', '#1b5e57');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 52) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Воротник и потёртости рубашки
        ctx.fillStyle = '#4f7e40';
        ctx.fillRect(5, 0, 6, 2);
        ctx.fillStyle = '#174f49';
        ctx.fillRect(2, 11, 3, 3);
        ctx.fillRect(11, 7, 2, 4);
      } else if (style === 'zombiePants') {
        const c = new Array('#3a3e8a', '#2f3373', '#454aa1', '#26295e');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 53) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        ctx.fillStyle = '#242424';
        ctx.fillRect(0, 14, 16, 2);
      } else if (style === 'creeperBody') {
        const c = new Array('#3ea32f', '#4ec43d', '#318725', '#61d94e', '#28701d', '#73e861');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 61) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Тёмные коготки на лапах
        ctx.fillStyle = '#183b12';
        ctx.fillRect(1, 14, 3, 2);
        ctx.fillRect(6, 14, 4, 2);
        ctx.fillRect(12, 14, 3, 2);
      } else if (style === 'villagerSkin') {
        const c = new Array('#c99c7b', '#ba8d6e', '#d6a887', '#ad8062');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 71) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
      } else if (style === 'villagerRobe') {
        const c = new Array('#6e4627', '#5c391f', '#80522e', '#4d2f19');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 72) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Вертикальные складки и пояс жителя
        ctx.fillStyle = '#422714';
        ctx.fillRect(4, 0, 1, 16);
        ctx.fillRect(11, 0, 1, 16);
        ctx.fillStyle = '#331d0e';
        ctx.fillRect(0, 10, 16, 2);
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(7, 10, 2, 2);
      } else if (style === 'golemIron' || style === 'golemChest') {
        const c = new Array('#d4d4d4', '#c2c2c2', '#e3e3e3', '#b3b0aa');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            ctx.fillStyle = c[Math.floor(hash(x, y, 81) * c.length)];
            ctx.fillRect(x, y, 1, 1);
          }
        }
        // Швы железных пластин
        ctx.fillStyle = '#8f8f8f';
        ctx.fillRect(0, 0, 16, 1);
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(0, 0, 1, 16);
        ctx.fillRect(15, 0, 1, 16);
        if (style === 'golemChest') {
          ctx.fillStyle = '#4a8532';
          ctx.fillRect(3, 1, 2, 10);
          ctx.fillRect(4, 5, 3, 5);
          ctx.fillStyle = '#63ad45';
          ctx.fillRect(3, 2, 1, 6);
          ctx.fillStyle = '#e53935';
          ctx.fillRect(5, 8, 2, 2);
        }
      }
    });
  }

  function createHeartTexture() {
    return createPixelTexture(8, (ctx) => {
      const grid = new Array(
        '.RR..RR.',
        'RRRRRRRR',
        'RWRRRRRR',
        'RRRRRRRR',
        '.RRRRRR.',
        '..RRRR..',
        '...RR...',
        '........'
      );
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const c = grid[y][x];
          if (c === 'R') {
            ctx.fillStyle = '#e52521';
            ctx.fillRect(x, y, 1, 1);
          } else if (c === 'W') {
            ctx.fillStyle = '#ff9e9d';
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    });
  }

  const sharedHeartTex = createHeartTexture();

  function createLabelSprite(text, fillColor) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const fontSize = 36;
    const fontSpec = `bold ${fontSize}px "Courier New", Consolas, monospace`;
    ctx.font = fontSpec;

    const metrics = ctx.measureText(text);
    const padX = 28;
    const padY = 18;
    canvas.width = Math.ceil(metrics.width + padX * 2);
    canvas.height = fontSize + padY * 2;

    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.fillStyle = '#111111';
    ctx.fillText(text, cx + 3, cy + 3);

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(text, cx, cy);

    ctx.fillStyle = fillColor;
    ctx.fillText(text, cx, cy);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true
    });
    const sprite = new THREE.Sprite(mat);

    const worldHeight = 0.36;
    const worldWidth = worldHeight * (canvas.width / canvas.height);
    sprite.scale.set(worldWidth, worldHeight, 1);
    return sprite;
  }

  const mobs = new Array();
  const mobHitboxes = new Array();
  function spawnMob(config) {
    const root = new THREE.Group();
    root.position.set(config.x, 0, config.z);
    root.rotation.y = config.rotY || 0;

    const bodyGroup = new THREE.Group();
    const scale = config.scale || 1.0;
    bodyGroup.scale.setScalar(scale);
    root.add(bodyGroup);

    const materialsList = new Array();
    function regMat(tex) {
      const m = new THREE.MeshLambertMaterial({ map: tex });
      materialsList.push(m);
      return m;
    }

    const faceMat = regMat(createFaceTexture(config.type));
    let topY = 2.0;

    if (config.type === 'zombie') {
      const skinMat = regMat(createDetailedBodyTex('zombieSkin'));
      const shirtMat = regMat(createDetailedBodyTex('zombieShirt'));
      const pantsMat = regMat(createDetailedBodyTex('zombiePants'));

      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.5),
        new Array(skinMat, skinMat, skinMat, skinMat, faceMat, skinMat)
      );
      head.position.set(0, 1.75, 0);
      head.castShadow = true;
      bodyGroup.add(head);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.25), shirtMat);
      torso.position.set(0, 1.125, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const armGeo = new THREE.BoxGeometry(0.25, 0.75, 0.25);
      const lArm = new THREE.Mesh(armGeo, skinMat);
      const rArm = new THREE.Mesh(armGeo, skinMat);
      lArm.rotation.x = -Math.PI / 2;
      rArm.rotation.x = -Math.PI / 2;
      lArm.position.set(-0.375, 1.375, 0.25);
      rArm.position.set(0.375, 1.375, 0.25);
      lArm.castShadow = true;
      rArm.castShadow = true;
      bodyGroup.add(lArm, rArm);

      const legGeo = new THREE.BoxGeometry(0.25, 0.75, 0.25);
      const lLeg = new THREE.Mesh(legGeo, pantsMat);
      const rLeg = new THREE.Mesh(legGeo, pantsMat);
      lLeg.position.set(-0.125, 0.375, 0);
      rLeg.position.set(0.125, 0.375, 0);
      lLeg.castShadow = true;
      rLeg.castShadow = true;
      bodyGroup.add(lLeg, rLeg);
      topY = 2.05;

    } else if (config.type === 'creeper') {
      const skinMat = regMat(createDetailedBodyTex('creeperBody'));
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.5),
        new Array(skinMat, skinMat, skinMat, skinMat, faceMat, skinMat)
      );
      head.position.set(0, 1.5, 0);
      head.castShadow = true;
      bodyGroup.add(head);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.85, 0.28), skinMat);
      torso.position.set(0, 0.825, 0);
      torso.castShadow = true;
      bodyGroup.add(torso);

      const footGeo = new THREE.BoxGeometry(0.24, 0.4, 0.26);
      const feetCoords = new Array(
        new Array(-0.13, 0.2, 0.22),
        new Array(0.13, 0.2, 0.22),
        new Array(-0.13, 0.2, -0.22),
        new Array(0.13, 0.2, -0.22)
      );
      feetCoords.forEach((f) => {
        const foot = new THREE.Mesh(footGeo, skinMat);
        foot.position.set(f[0], f[1], f[2]);
        foot.castShadow = true;
        bodyGroup.add(foot);
      });
      topY = 1.8;

    } else if (config.type === 'villager') {
      const skinMat = regMat(createDetailedBodyTex('villagerSkin'));
      const robeMat = regMat(createDetailedBodyTex('villagerRobe'));

      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.62, 0.5),
        new Array(skinMat, skinMat, skinMat, skinMat, faceMat, skinMat)
      );
      head.position.set(0, 1.81, 0);
      head.castShadow = true;
      bodyGroup.add(head);

      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.14), skinMat);
      nose.position.set(0, 1.62, 0.31);
      nose.castShadow = true;
      bodyGroup.add(nose);

      const robe = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.5, 0.34), robeMat);
      robe.position.set(0, 0.75, 0);
      robe.castShadow = true;
      bodyGroup.add(robe);

      const sideArmGeo = new THREE.BoxGeometry(0.22, 0.46, 0.22);
      const lArm = new THREE.Mesh(sideArmGeo, robeMat);
      const rArm = new THREE.Mesh(sideArmGeo, robeMat);
      lArm.rotation.x = -0.55;
      rArm.rotation.x = -0.55;
      lArm.position.set(-0.38, 1.25, 0.12);
      rArm.position.set(0.38, 1.25, 0.12);
      lArm.castShadow = true;
      rArm.castShadow = true;

      const centerArms = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.24), robeMat);
      centerArms.position.set(0, 1.08, 0.24);
      centerArms.castShadow = true;
      bodyGroup.add(lArm, rArm, centerArms);
      topY = 2.15;

    } else if (config.type === 'golem') {
      const ironMat = regMat(createDetailedBodyTex('golemIron'));
      const chestMat = regMat(createDetailedBodyTex('golemChest'));

      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.56, 0.46),
        new Array(ironMat, ironMat, ironMat, ironMat, faceMat, ironMat)
      );
      head.position.set(0, 1.98, 0.06);
      head.castShadow = true;
      bodyGroup.add(head);

      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.12), ironMat);
      nose.position.set(0, 1.81, 0.34);
      nose.castShadow = true;
      bodyGroup.add(nose);

      const chest = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.72, 0.55),
        new Array(ironMat, ironMat, ironMat, ironMat, chestMat, ironMat)
      );
      chest.position.set(0, 1.36, 0);
      chest.castShadow = true;
      bodyGroup.add(chest);

      const waist = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.36), ironMat);
      waist.position.set(0, 0.84, 0);
      waist.castShadow = true;
      bodyGroup.add(waist);

      const armGeo = new THREE.BoxGeometry(0.24, 1.38, 0.32);
      const lArm = new THREE.Mesh(armGeo, ironMat);
      const rArm = new THREE.Mesh(armGeo, ironMat);
      lArm.position.set(-0.6, 1.0, 0.04);
      rArm.position.set(0.6, 1.0, 0.04);
      lArm.castShadow = true;
      rArm.castShadow = true;
      bodyGroup.add(lArm, rArm);

      const legGeo = new THREE.BoxGeometry(0.32, 0.68, 0.34);
      const lLeg = new THREE.Mesh(legGeo, ironMat);
      const rLeg = new THREE.Mesh(legGeo, ironMat);
      lLeg.position.set(-0.22, 0.34, 0);
      rLeg.position.set(0.22, 0.34, 0);
      lLeg.castShadow = true;
      rLeg.castShadow = true;
      bodyGroup.add(lLeg, rLeg);
      topY = 2.3;
    }

    const heartMat = new THREE.SpriteMaterial({
      map: sharedHeartTex,
      transparent: true
    });
    const heartSprite = new THREE.Sprite(heartMat);
    const scaledTop = topY * scale;
    heartSprite.position.set(0, scaledTop + 0.16, 0);
    heartSprite.scale.set(0.34, 0.34, 1);
    root.add(heartSprite);

    const labelSprite = createLabelSprite(config.label, config.labelColor);
    labelSprite.position.set(0, scaledTop + 0.54, 0);
    root.add(labelSprite);

    const hitGeo = new THREE.BoxGeometry(1.05 * scale, (topY + 0.1) * scale, 1.05 * scale);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(hitGeo, hitMat);
    hitbox.position.set(0, ((topY + 0.1) * scale) / 2, 0);
    root.add(hitbox);

    scene.add(root);

    const mobObj = {
      id: config.type,
      title: config.label,
      url: config.url,
      root,
      hitbox,
      materialsList,
      alive: true,
      dyingTimer: 0,
      respawnTimer: 0,
      phase: Math.random() * Math.PI * 2
    };

    hitbox.userData.mob = mobObj;
    mobs.push(mobObj);
    mobHitboxes.push(hitbox);
  }
  spawnMob({
    type: 'zombie',
    x: 0.0,
    z: -4.2,
    rotY: 0,
    scale: 1.0,
    label: 'Информация ReallyWorld',
    labelColor: '#fff59d',
    url: 'info/info_zombie.html'
  });

  spawnMob({
    type: 'villager',
    x: 0.0,
    z: 4.2,
    rotY: Math.PI,
    scale: 1.0,
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_villager.html'
  });

  spawnMob({
    type: 'golem',
    x: -4.2,
    z: 0.0,
    rotY: Math.PI / 2,
    scale: 1.35,
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_golem.html'
  });

  spawnMob({
    type: 'creeper',
    x: 4.2,
    z: 0.0,
    rotY: -Math.PI / 2,
    scale: 1.0,
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_creeper.html'
  });

  // Игрок: позиция, прыжок, обзор мышью без зажатия (Pointer Lock)
  const player = {
    pos: new THREE.Vector3(0.0, 0.0, 6.4),
    eyeHeight: 1.62,
    velY: 0,
    onGround: true,
    yaw: 0,
    pitch: 0,
    radius: 0.34,
    speed: 4.6
  };
  camera.position.set(player.pos.x, player.pos.y + player.eyeHeight, player.pos.z);

  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  domElement.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || app.isModalOpen) return;

    // Если курсор ещё не захвачен — захватываем его и совершаем удар
    if (document.pointerLockElement !== domElement && !app.cursorUnlocked && domElement.requestPointerLock) {
      domElement.requestPointerLock();
    }
    triggerAttack();

    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('mousemove', (e) => {
    if (app.isModalOpen) return;

    if (document.pointerLockElement === domElement) {
      const sens = 0.0024;
      player.yaw -= (e.movementX || 0) * sens;
      player.pitch -= (e.movementY || 0) * sens;
    } else if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      const sens = 0.0042;
      player.yaw -= dx * sens;
      player.pitch -= dy * sens;
    }

    const limit = Math.PI / 2 - 0.05;
    player.pitch = Math.max(-limit, Math.min(limit, player.pitch));
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Сенсорное управление
  let touchId = null;
  let dragDistance = 0;
  domElement.addEventListener('touchstart', (e) => {
    if (app.isModalOpen || touchId !== null) return;
    const t = e.changedTouches[0];
    touchId = t.identifier;
    prevX = t.clientX;
    prevY = t.clientY;
    dragDistance = 0;
  }, { passive: true });

  domElement.addEventListener('touchmove', (e) => {
    if (app.isModalOpen || touchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === touchId) {
        const dx = t.clientX - prevX;
        const dy = t.clientY - prevY;
        prevX = t.clientX;
        prevY = t.clientY;
        dragDistance += Math.abs(dx) + Math.abs(dy);

        const sens = 0.0055;
        player.yaw -= dx * sens;
        player.pitch -= dy * sens;
        const limit = Math.PI / 2 - 0.05;
        player.pitch = Math.max(-limit, Math.min(limit, player.pitch));
      }
    }
  }, { passive: true });

  domElement.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchId) {
        if (dragDistance < 10 && !app.isModalOpen) {
          triggerAttack();
        }
        touchId = null;
      }
    }
  });

  function triggerJump() {
    if (app.isModalOpen) return;
    if (player.onGround) {
      player.velY = 7.4;
      player.onGround = false;
    }
  }

  function checkCollision(nx, nz) {
    const r = player.radius;
    if (nx - r < -CHUNK_HALF || nx + r > CHUNK_HALF || nz - r < -CHUNK_HALF || nz + r > CHUNK_HALF) {
      return true;
    }
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  const raycaster = new THREE.Raycaster();
  const centerNDC = new THREE.Vector2(0, 0);
  let swingTime = 0;
  let isSwinging = false;
  let bobTime = 0;

  function triggerAttack() {
    if (app.isModalOpen) return;
    isSwinging = true;
    swingTime = 0;

    raycaster.setFromCamera(centerNDC, camera);
    raycaster.far = 4.5;

    const hits = raycaster.intersectObjects(mobHitboxes, false);
    if (hits.length > 0) {
      const mob = hits[0].object.userData.mob;
      if (mob && mob.alive && mob.dyingTimer <= 0) {
        mob.dyingTimer = 0.22;
        mob.materialsList.forEach((m) => {
          m.emissive.setHex(0xff0000);
          m.emissiveIntensity = 0.85;
        });
      }
    }
  }

  function setActiveSlot(index) {
    swordPivot.visible = (index === 0);
  }

  function update(dt) {
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    let forward = 0;
    let strafe = 0;
    if (!app.isModalOpen) {
      if (app.keys['KeyW'] || app.keys['ArrowUp']) forward += 1;
      if (app.keys['KeyS'] || app.keys['ArrowDown']) forward -= 1;
      if (app.keys['KeyA'] || app.keys['ArrowLeft']) strafe -= 1;
      if (app.keys['KeyD'] || app.keys['ArrowRight']) strafe += 1;
      if (app.keys['Space']) triggerJump();
    }

    const moving = (forward !== 0 || strafe !== 0);
    if (moving) {
      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);

      let vx = -sin * forward + cos * strafe;
      let vz = -cos * forward - sin * strafe;
      const len = Math.hypot(vx, vz) || 1;
      vx = (vx / len) * player.speed * dt;
      vz = (vz / len) * player.speed * dt;

      if (!checkCollision(player.pos.x + vx, player.pos.z)) {
        player.pos.x += vx;
      }
      if (!checkCollision(player.pos.x, player.pos.z + vz)) {
        player.pos.z += vz;
      }

      if (player.onGround) {
        bobTime += dt * 10;
      }
    } else {
      bobTime += dt * 2.2;
    }

    // Физика прыжка и гравитации
    if (!player.onGround || player.pos.y > 0) {
      player.velY -= 21.0 * dt;
      player.pos.y += player.velY * dt;
      if (player.pos.y <= 0) {
        player.pos.y = 0;
        player.velY = 0;
        player.onGround = true;
      }
    }

    const headBob = (moving && player.onGround) ? Math.sin(bobTime) * 0.045 : 0;
    camera.position.set(player.pos.x, player.pos.y + player.eyeHeight + headBob, player.pos.z);

    // Покачивание и взмах меча как в Minecraft
    const idleSwayX = Math.cos(bobTime * 0.5) * (moving ? 0.024 : 0.008);
    const idleSwayY = Math.abs(Math.sin(bobTime * 0.5)) * (moving ? 0.026 : 0.008);

    let swingRotX = 0;
    let swingRotY = 0;
    let swingRotZ = 0;
    let swingPosX = 0;
    let swingPosY = 0;
    let swingPosZ = 0;

    if (isSwinging) {
      swingTime += dt * 5.8;
      if (swingTime >= 1) {
        isSwinging = false;
        swingTime = 0;
      } else {
        const s = Math.sin(swingTime * Math.PI);
        swingRotX = -s * 1.1;
        swingRotY = s * 0.55;
        swingRotZ = s * 0.45;
        swingPosX = -s * 0.16;
        swingPosY = -s * 0.08;
        swingPosZ = -s * 0.14;
      }
    }

    swordPivot.position.set(
      0.52 + idleSwayX + swingPosX,
      -0.34 - idleSwayY + swingPosY,
      -0.62 + swingPosZ
    );
    swordPivot.rotation.set(swingRotX, swingRotY, swingRotZ);

    const now = performance.now() * 0.002;
    if (banWikiSprite) {
      banWikiSprite.position.y = 6.2 + Math.sin(now * 1.2) * 0.12;
    }

    for (let i = 0; i < mobs.length; i++) {
      const mob = mobs[i];

      if (mob.alive) {
        mob.root.position.y = Math.sin(now + mob.phase) * 0.025;

        if (mob.dyingTimer > 0) {
          mob.dyingTimer -= dt;
          if (mob.dyingTimer <= 0) {
            mob.alive = false;
            mob.root.visible = false;
            mob.respawnTimer = 4.0;
            mob.materialsList.forEach((m) => {
              m.emissive.setHex(0x000000);
              m.emissiveIntensity = 0;
            });
            app.openInfo(mob.title, mob.url);
          }
        }
      } else {
        mob.respawnTimer -= dt;
        if (mob.respawnTimer <= 0) {
          mob.alive = true;
          mob.dyingTimer = 0;
          mob.root.visible = true;
        }
      }
    }
  }

  return {
    update,
    triggerAttack,
    triggerJump,
    setActiveSlot
  };
}
