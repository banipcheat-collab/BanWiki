export function initWorld(THREE, scene, camera, app, domElement) {
  // Вспомогательная функция создания 16x16 пиксельных текстур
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

  // Детерминированный псевдорандом для шума текстур
  function hash(x, y, seed = 1) {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  // Набор процедурных 16x16 текстур
  const textures = {
    grassTop: createPixelTexture(16, (ctx) => {
      const shades = ['#599838', '#63a83f', '#4e8830', '#6db547'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = shades[Math.floor(hash(x, y, 1) * shades.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    grassSide: createPixelTexture(16, (ctx) => {
      const dirt = ['#866043', '#79553a', '#936a4a', '#6d4c33'];
      const grass = ['#599838', '#63a83f', '#4e8830'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const grassDepth = 3 + Math.floor(hash(x, 0, 2) * 3);
          if (y < grassDepth) {
            ctx.fillStyle = grass[Math.floor(hash(x, y, 3) * grass.length)];
          } else {
            ctx.fillStyle = dirt[Math.floor(hash(x, y, 4) * dirt.length)];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    dirt: createPixelTexture(16, (ctx) => {
      const dirt = ['#866043', '#79553a', '#936a4a', '#6d4c33'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = dirt[Math.floor(hash(x, y, 5) * dirt.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    pathTop: createPixelTexture(16, (ctx) => {
      const tones = ['#d2bd86', '#c5af76', '#dec994', '#b8a168'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 6) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    stone: createPixelTexture(16, (ctx) => {
      const tones = ['#7d7d7d', '#8c8c8c', '#6e6e6e', '#999999'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 7) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(0, 5, 16, 1);
      ctx.fillRect(0, 12, 16, 1);
      ctx.fillRect(7, 0, 1, 5);
      ctx.fillRect(12, 6, 1, 6);
      ctx.fillRect(4, 13, 1, 3);
    }),
    planks: createPixelTexture(16, (ctx) => {
      const tones = ['#b58d53', '#a67f47', '#c29a5e', '#99733e'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 8) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#7c5b2e';
      ctx.fillRect(0, 3, 16, 1);
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(6, 0, 1, 3);
      ctx.fillRect(13, 4, 1, 3);
      ctx.fillRect(3, 8, 1, 3);
      ctx.fillRect(10, 12, 1, 3);
    }),
    roofTile: createPixelTexture(16, (ctx) => {
      const tones = ['#8b3a2b', '#9e4433', '#783023', '#ad4e3b'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 9) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#5c2218';
      for (let y = 0; y < 16; y += 4) {
        ctx.fillRect(0, y, 16, 1);
        const shift = (y / 4) % 2 === 0 ? 0 : 4;
        for (let x = shift; x < 16; x += 8) {
          ctx.fillRect(x, y, 1, 4);
        }
      }
    }),
    door: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#7c5328';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#5a3a19';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(2, 2, 12, 5);
      ctx.fillRect(2, 9, 12, 5);
      ctx.fillStyle = '#9b6b37';
      ctx.fillRect(3, 3, 10, 3);
      ctx.fillRect(3, 10, 10, 3);
      ctx.fillStyle = '#e5c158';
      ctx.fillRect(12, 8, 2, 2);
    }),
    windowGlass: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#5b3c1e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#a8e4ff';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#5b3c1e';
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(2, 7, 12, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(10, 10, 2, 2);
    }),
    water: createPixelTexture(16, (ctx) => {
      const tones = ['#2c69c9', '#3577de', '#2359b0', '#4488ee'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash(x, y, 10) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    log: createPixelTexture(16, (ctx) => {
      const tones = ['#684c2a', '#594022', '#755630'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[x % 3 === 0 ? 1 : Math.floor(hash(x, y, 11) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  };

  // Освещение
  const hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x5c7a44, 0.85);
  hemiLight.position.set(0, 25, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e0, 1.35);
  sunLight.position.set(14, 22, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 50;
  const d = 14;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  // Коллизии (массив AABB { minX, maxX, minZ, maxZ })
  const colliders = [];
  function addCollider(minX, maxX, minZ, maxZ) {
    colliders.push({ minX, maxX, minZ, maxZ });
  }

  // Границы чанка 16x16 (-8.0 .. +8.0)
  const CHUNK_HALF = 8.0;

  // Материалы блоков
  const grassMaterials = [
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassTop }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide }),
    new THREE.MeshLambertMaterial({ map: textures.grassSide })
  ];

  const pathMaterials = [
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.pathTop }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt }),
    new THREE.MeshLambertMaterial({ map: textures.dirt })
  ];

  const matStone = new THREE.MeshLambertMaterial({ map: textures.stone });
  const matPlanks = new THREE.MeshLambertMaterial({ map: textures.planks });
  const matRoof = new THREE.MeshLambertMaterial({ map: textures.roofTile });
  const matDoor = new THREE.MeshLambertMaterial({ map: textures.door });
  const matWindow = new THREE.MeshLambertMaterial({ map: textures.windowGlass });
  const matWater = new THREE.MeshLambertMaterial({ map: textures.water });
  const matLog = new THREE.MeshLambertMaterial({ map: textures.log });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Построение площадки 16x16 и дорожки-креста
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
  // Колодец в центре
  function buildWell() {
    const well = new THREE.Group();
    const rimCoords = [
      [-1, -1], [0, -1],
      [-1,  0], [0,  0]
    ];
    rimCoords.forEach(([bx, bz]) => {
      const base = new THREE.Mesh(boxGeo, matStone);
      base.position.set(bx + 0.5, 0.4, bz + 0.5);
      base.scale.set(1, 0.8, 1);
      base.castShadow = true;
      base.receiveShadow = true;
      well.add(base);
    });

    const waterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.1, 1.5),
      matWater
    );
    waterMesh.position.set(0, 0.78, 0);
    well.add(waterMesh);

    const postGeo = new THREE.BoxGeometry(0.25, 2.0, 0.25);
    const posts = [
      [-0.85, 1.4, -0.85],
      [ 0.85, 1.4, -0.85],
      [-0.85, 1.4,  0.85],
      [ 0.85, 1.4,  0.85]
    ];
    posts.forEach(([px, py, pz]) => {
      const post = new THREE.Mesh(postGeo, matLog);
      post.position.set(px, py, pz);
      post.castShadow = true;
      well.add(post);
    });

    const roof1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, 2.3), matRoof);
    roof1.position.set(0, 2.45, 0);
    roof1.castShadow = true;
    well.add(roof1);

    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 1.4), matRoof);
    roof2.position.set(0, 2.7, 0);
    roof2.castShadow = true;
    well.add(roof2);

    scene.add(well);
    addCollider(-1.0, 1.0, -1.0, 1.0);
  }

  buildWell();

  // Деревенский домик (4x4 блока)
  function buildHouse(startX, startZ, doorSide) {
    const house = new THREE.Group();
    const w = 4;
    const dLen = 4;

    for (let x = 0; x < w; x++) {
      for (let z = 0; z < dLen; z++) {
        const block = new THREE.Mesh(boxGeo, matStone);
        block.position.set(startX + x + 0.5, 0.5, startZ + z + 0.5);
        block.castShadow = true;
        block.receiveShadow = true;
        house.add(block);
      }
    }

    let doorPos = { x: 1, z: 0 };
    let winPos = { x: 2, z: 0 };
    if (doorSide === 'south') {
      doorPos = { x: 1, z: dLen - 1 };
      winPos = { x: 2, z: dLen - 1 };
    } else if (doorSide === 'north') {
      doorPos = { x: 1, z: 0 };
      winPos = { x: 2, z: 0 };
    } else if (doorSide === 'east') {
      doorPos = { x: w - 1, z: 1 };
      winPos = { x: w - 1, z: 2 };
    } else if (doorSide === 'west') {
      doorPos = { x: 0, z: 1 };
      winPos = { x: 0, z: 2 };
    }

    for (let y = 1; y <= 2; y++) {
      for (let x = 0; x < w; x++) {
        for (let z = 0; z < dLen; z++) {
          const isEdge = (x === 0 || x === w - 1 || z === 0 || z === dLen - 1);
          if (!isEdge) continue;

          let mat = matPlanks;
          if (x === doorPos.x && z === doorPos.z) {
            mat = matDoor;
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

    for (let x = -0.3; x <= w - 0.7; x += 1) {
      for (let z = -0.3; z <= dLen - 0.7; z += 1) {
        const rBlock = new THREE.Mesh(boxGeo, matRoof);
        rBlock.position.set(startX + x + 0.5, 3.5, startZ + z + 0.5);
        rBlock.castShadow = true;
        rBlock.receiveShadow = true;
        house.add(rBlock);
      }
    }

    for (let x = 0.5; x < w - 0.5; x += 1) {
      for (let z = -0.2; z <= dLen - 0.8; z += 1) {
        const rBlock = new THREE.Mesh(boxGeo, matRoof);
        rBlock.position.set(startX + x + 0.5, 4.5, startZ + z + 0.5);
        rBlock.castShadow = true;
        rBlock.receiveShadow = true;
        house.add(rBlock);
      }
    }

    for (let z = -0.1; z <= dLen - 0.9; z += 1) {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 1.0), matRoof);
      ridge.position.set(startX + w / 2, 5.3, startZ + z + 0.5);
      ridge.castShadow = true;
      house.add(ridge);
    }

    scene.add(house);
    addCollider(startX, startX + w, startZ, startZ + dLen);
  }

  buildHouse(-7, -7, 'south');
  buildHouse( 3, -7, 'south');
  buildHouse(-7,  3, 'north');
  buildHouse( 3,  3, 'north');

  // 3D меч в правой руке
  function createSwordPartTexture(colors) {
    return createPixelTexture(8, (ctx) => {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          ctx.fillStyle = colors[Math.floor(hash(x, y, 21) * colors.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });
  }

  const bladeTex = createSwordPartTexture(['#7ef7ff', '#aefcff', '#4ce0ec', '#c9fdff']);
  const guardTex = createSwordPartTexture(['#1b5e91', '#2874a6', '#154360', '#3498db']);
  const hiltTex = createSwordPartTexture(['#6e3b1e', '#592e16', '#824726', '#4a2511']);

  const swordPivot = new THREE.Group();
  const swordMeshGroup = new THREE.Group();

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.045, 0);
  bladeShape.lineTo(0.045, 0);
  bladeShape.lineTo(0.045, 0.48);
  bladeShape.lineTo(0.0, 0.58);
  bladeShape.lineTo(-0.045, 0.48);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.018,
    bevelEnabled: false
  });
  bladeGeo.translate(0, 0, -0.009);

  const bladeMat = new THREE.MeshLambertMaterial({ map: bladeTex });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.y = 0.14;
  swordMeshGroup.add(blade);

  const guardGeo = new THREE.BoxGeometry(0.22, 0.045, 0.036);
  const guardMat = new THREE.MeshLambertMaterial({ map: guardTex });
  const guard = new THREE.Mesh(guardGeo, guardMat);
  guard.position.y = 0.12;
  swordMeshGroup.add(guard);

  const hiltGeo = new THREE.BoxGeometry(0.042, 0.14, 0.03);
  const hiltMat = new THREE.MeshLambertMaterial({ map: hiltTex });
  const hilt = new THREE.Mesh(hiltGeo, hiltMat);
  hilt.position.y = 0.03;
  swordMeshGroup.add(hilt);

  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 0.036), guardMat);
  pommel.position.y = -0.04;
  swordMeshGroup.add(pommel);

  swordMeshGroup.rotation.set(-0.35, -0.45, 0.25);
  swordPivot.add(swordMeshGroup);
  swordPivot.position.set(0.42, -0.34, -0.62);
  camera.add(swordPivot);
  scene.add(camera);
  // Мобы на дорожке и их 3D-спрайты
  function createMobSkinTexture(baseColors, eyeColor, isFace = false) {
    return createPixelTexture(16, (ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = baseColors[Math.floor(hash(x, y, 33) * baseColors.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      if (isFace) {
        ctx.fillStyle = eyeColor;
        ctx.fillRect(3, 6, 2, 2);
        ctx.fillRect(11, 6, 2, 2);
        ctx.fillStyle = '#1b1b1b';
        ctx.fillRect(6, 11, 4, 2);
      }
    });
  }

  function createHeartTexture() {
    return createPixelTexture(8, (ctx) => {
      const grid = [
        '.RR..RR.',
        'RRRRRRRR',
        'RWRRRRRR',
        'RRRRRRRR',
        '.RRRRRR.',
        '..RRRR..',
        '...RR...',
        '........'
      ];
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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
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

  const mobs = [];
  const mobHitboxes = [];

  function spawnMob(config) {
    const root = new THREE.Group();
    root.position.set(config.x, 0, config.z);
    root.rotation.y = config.rotY || 0;

    const bodyGroup = new THREE.Group();
    bodyGroup.scale.setScalar(config.scale || 1.0);
    root.add(bodyGroup);

    const headTex = createMobSkinTexture(config.skinColors, config.eyeColor, true);
    const skinTex = createMobSkinTexture(config.skinColors, config.eyeColor, false);
    const clothTex = createMobSkinTexture(config.clothColors, config.eyeColor, false);
    const pantsTex = createMobSkinTexture(config.pantsColors, config.eyeColor, false);

    const matHeadFront = new THREE.MeshLambertMaterial({ map: headTex });
    const matSkin = new THREE.MeshLambertMaterial({ map: skinTex });
    const matCloth = new THREE.MeshLambertMaterial({ map: clothTex });
    const matPants = new THREE.MeshLambertMaterial({ map: pantsTex });

    const headMaterials = [
      matSkin,
      matSkin,
      matSkin,
      matSkin,
      matHeadFront,
      matSkin
    ];

    const materialsList = [matHeadFront, matSkin, matCloth, matPants];

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), headMaterials);
    head.position.set(0, 1.5, 0);
    head.castShadow = true;
    bodyGroup.add(head);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.25), matCloth);
    torso.position.set(0, 0.875, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const armGeo = new THREE.BoxGeometry(0.25, 0.75, 0.25);
    const leftArm = new THREE.Mesh(armGeo, matSkin);
    const rightArm = new THREE.Mesh(armGeo, matSkin);

    if (config.armsForward) {
      leftArm.rotation.x = -Math.PI / 2;
      rightArm.rotation.x = -Math.PI / 2;
      leftArm.position.set(-0.375, 1.1, 0.25);
      rightArm.position.set(0.375, 1.1, 0.25);
    } else {
      leftArm.position.set(-0.375, 0.875, 0);
      rightArm.position.set(0.375, 0.875, 0);
    }
    leftArm.castShadow = true;
    rightArm.castShadow = true;
    bodyGroup.add(leftArm, rightArm);

    const legGeo = new THREE.BoxGeometry(0.25, 0.5, 0.25);
    const leftLeg = new THREE.Mesh(legGeo, matPants);
    const rightLeg = new THREE.Mesh(legGeo, matPants);
    leftLeg.position.set(-0.125, 0.25, 0);
    rightLeg.position.set(0.125, 0.25, 0);
    leftLeg.castShadow = true;
    rightLeg.castShadow = true;
    bodyGroup.add(leftLeg, rightLeg);

    const heartMat = new THREE.SpriteMaterial({
      map: sharedHeartTex,
      transparent: true
    });
    const heartSprite = new THREE.Sprite(heartMat);
    const topY = 1.85 * (config.scale || 1.0);
    heartSprite.position.set(0, topY + 0.15, 0);
    heartSprite.scale.set(0.32, 0.32, 1);
    root.add(heartSprite);

    const labelSprite = createLabelSprite(config.label, config.labelColor);
    labelSprite.position.set(0, topY + 0.52, 0);
    root.add(labelSprite);

    const hitGeo = new THREE.BoxGeometry(0.95 * (config.scale || 1), 1.9 * (config.scale || 1), 0.95 * (config.scale || 1));
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(hitGeo, hitMat);
    hitbox.position.set(0, 0.95 * (config.scale || 1), 0);
    root.add(hitbox);

    scene.add(root);

    const mobObj = {
      id: config.id,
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
  // Размещение 4 мобов на дорожке-кресте
  spawnMob({
    id: 'zombie',
    x: 0.0,
    z: -4.2,
    rotY: 0,
    scale: 1.0,
    armsForward: true,
    skinColors: ['#4d7c3f', '#588c48', '#416b34'],
    eyeColor: '#ff1e1e',
    clothColors: ['#2a8c82', '#23756d', '#32a196'],
    pantsColors: ['#3b3f8c', '#303475', '#464ba3'],
    label: 'Информация ReallyWorld',
    labelColor: '#fff59d',
    url: 'info/info_zombie.html'
  });

  spawnMob({
    id: 'villager',
    x: 0.0,
    z: 4.2,
    rotY: Math.PI,
    scale: 1.0,
    armsForward: false,
    skinColors: ['#c89b7b', '#b88b6c', '#d4a686'],
    eyeColor: '#231812',
    clothColors: ['#6d4628', '#5c3a20', '#7d5130'],
    pantsColors: ['#4d311c', '#3e2716', '#5c3b22'],
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_villager.html'
  });

  spawnMob({
    id: 'golem',
    x: -4.2,
    z: 0.0,
    rotY: Math.PI / 2,
    scale: 1.35,
    armsForward: false,
    skinColors: ['#c7c7c7', '#b5b5b5', '#d6d6d6', '#a3a3a3'],
    eyeColor: '#38b6ff',
    clothColors: ['#b8b8b8', '#a6a6a6', '#c9c9c9'],
    pantsColors: ['#9c9c9c', '#8a8a8a', '#adadad'],
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_golem.html'
  });

  spawnMob({
    id: 'creeper',
    x: 4.2,
    z: 0.0,
    rotY: -Math.PI / 2,
    scale: 1.0,
    armsForward: false,
    skinColors: ['#41a832', '#52c240', '#348c27', '#63d450'],
    eyeColor: '#ff1e1e',
    clothColors: ['#41a832', '#52c240', '#348c27'],
    pantsColors: ['#348c27', '#2b7520', '#41a832'],
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_creeper.html'
  });

  // Игрок: позиция, обзор мышью и коллизии
  const player = {
    pos: new THREE.Vector3(0.0, 1.62, 6.4),
    yaw: 0,
    pitch: 0,
    radius: 0.34,
    speed: 4.6
  };
  camera.position.copy(player.pos);

  let isDragging = false;
  let dragDistance = 0;
  let prevX = 0;
  let prevY = 0;

  domElement.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || app.isModalOpen) return;
    isDragging = true;
    dragDistance = 0;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging || app.isModalOpen) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    dragDistance += Math.abs(dx) + Math.abs(dy);

    const sens = 0.0042;
    player.yaw -= dx * sens;
    player.pitch -= dy * sens;
    const limit = Math.PI / 2 - 0.05;
    player.pitch = Math.max(-limit, Math.min(limit, player.pitch));
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button !== 0) return;
    if (isDragging && dragDistance < 8 && !app.isModalOpen) {
      triggerAttack();
    }
    isDragging = false;
  });

  let touchId = null;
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

  // Атака мечом и Raycasting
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

  // Обновление кадра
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

      bobTime += dt * 10;
    } else {
      bobTime += dt * 2.2;
    }

    const headBob = moving ? Math.sin(bobTime) * 0.045 : 0;
    camera.position.set(player.pos.x, player.pos.y + headBob, player.pos.z);

    const idleSwayX = Math.cos(bobTime * 0.5) * (moving ? 0.022 : 0.008);
    const idleSwayY = Math.abs(Math.sin(bobTime * 0.5)) * (moving ? 0.025 : 0.008);

    let swingRotX = 0;
    let swingRotY = 0;
    let swingPosZ = 0;

    if (isSwinging) {
      swingTime += dt * 5.2;
      if (swingTime >= 1) {
        isSwinging = false;
        swingTime = 0;
      } else {
        const s = Math.sin(swingTime * Math.PI);
        swingRotX = -s * 1.15;
        swingRotY = s * 0.45;
        swingPosZ = -s * 0.14;
      }
    }

    swordPivot.position.set(
      0.42 + idleSwayX,
      -0.34 - idleSwayY,
      -0.62 + swingPosZ
    );
    swordPivot.rotation.set(swingRotX, swingRotY, 0);

    const now = performance.now() * 0.002;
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
    setActiveSlot
  };
}
