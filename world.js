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
        ctx.fillStyle = s.at(4);
        ctx.fillRect(s.at(0), s.at(1), s.at(2), s.at(3));
        ctx.fillStyle = s.at(5);
        ctx.fillRect(s.at(0), s.at(1), s.at(2), 1);
        ctx.fillRect(s.at(0), s.at(1), 1, s.at(3));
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
    doorTop: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#8c5c2b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#543518';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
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
      ctx.fillStyle = '#6e4720';
      ctx.fillRect(2, 13, 12, 3);
      ctx.fillStyle = '#3b3b3b';
      ctx.fillRect(11, 14, 2, 2);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(12, 14, 1, 2);
    }),
    doorBottom: createPixelTexture(16, (ctx) => {
      ctx.fillStyle = '#8c5c2b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#543518';
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillRect(0, 14, 16, 2);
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
  sunLight.shadow.mapSize.width = 512;
  sunLight.shadow.mapSize.height = 512;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  const d = 16;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const sunTex = createPixelTexture(16, (ctx) => {
    ctx.fillStyle = '#ffdf4d';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, 4, 8, 8);
  });

  const moonTex = createPixelTexture(16, (ctx) => {
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#eceff1';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#90a4ae';
    ctx.fillRect(5, 5, 3, 2);
    ctx.fillRect(9, 8, 3, 3);
    ctx.fillRect(5, 10, 2, 2);
  });
  const celestialPivot = new THREE.Group();
  scene.add(celestialPivot);

  const sunMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 5.5),
    new THREE.MeshBasicMaterial({ map: sunTex, fog: false, side: THREE.DoubleSide })
  );
  sunMesh.position.set(0, 38, 0);
  sunMesh.rotation.x = Math.PI / 2;
  celestialPivot.add(sunMesh);

  const moonMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 4.5),
    new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, side: THREE.DoubleSide })
  );
  moonMesh.position.set(0, -38, 0);
  moonMesh.rotation.x = -Math.PI / 2;
  celestialPivot.add(moonMesh);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 80;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = hash(i, 1, 91) * Math.PI * 2;
    const phi = hash(i, 2, 92) * Math.PI * 0.48;
    const rad = 46;
    starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * rad;
    starPositions[i * 3 + 1] = Math.cos(phi) * rad;
    starPositions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * rad;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.45,
    transparent: true,
    opacity: 0,
    fog: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  const cloudMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92
  });
  const clouds = new Array();
  const cloudShapes = new Array(
    new Array(new Array(0, 0, 5, 3), new Array(1, 1, 3, 2)),
    new Array(new Array(0, 0, 6, 2), new Array(2, -1, 3, 3)),
    new Array(new Array(0, 0, 4, 4), new Array(2, 1, 3, 2)),
    new Array(new Array(0, 0, 7, 3), new Array(1, 0, 4, 4)),
    new Array(new Array(0, 0, 5, 2), new Array(1, 1, 4, 2))
  );

  for (let i = 0; i < 6; i++) {
    const cloudGroup = new THREE.Group();
    const pattern = cloudShapes[i % cloudShapes.length];
    for (let p = 0; p < pattern.length; p++) {
      const part = pattern[p];
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(part.at(2), 0.85, part.at(3)),
        cloudMat
      );
      block.position.set(part.at(0), 0, part.at(1));
      cloudGroup.add(block);
    }
    const cx = -36 + hash(i, 3, 95) * 72;
    const cy = 14.5 + hash(i, 4, 96) * 3.5;
    const cz = -36 + hash(i, 5, 97) * 72;
    cloudGroup.position.set(cx, cy, cz);
    scene.add(cloudGroup);
    clouds.push({
      mesh: cloudGroup,
      speed: 0.55 + hash(i, 6, 98) * 0.35
    });
  }

  const colDaySky = new THREE.Color(0x87b8e8);
  const colSunsetSky = new THREE.Color(0xd97448);
  const colNightSky = new THREE.Color(0x0b1124);
  const colTempSky = new THREE.Color();

  const colDaySun = new THREE.Color(0xfff7e6);
  const colSunsetSun = new THREE.Color(0xff944d);
  const colNightMoon = new THREE.Color(0x5c7cfa);
  const colTempLight = new THREE.Color();

  const HALF_CYCLE_SEC = 300.0;
  const FULL_CYCLE_SEC = HALF_CYCLE_SEC * 2.0;
  let worldTime = 75.0;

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
      base.position.set(c.at(0) + 0.5, 0.35, c.at(1) + 0.5);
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
      post.position.set(p.at(0), p.at(1), p.at(2));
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

  const swordPivot = new THREE.Group();

const swordCanvas = document.createElement('canvas');
swordCanvas.width = 16; swordCanvas.height = 16;
{
  const ctx = swordCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const palette = { '.': null, 'O': '#0e3f44', 'D': '#1e8c93', 'C': '#33ebcb', 'L': '#9efcf0', 'G': '#145a60', 'B': '#25a7b0', 'W': '#684e1e', 'H': '#493615' };
  const grid = [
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
  ];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const c = palette[grid[y][x]];
    if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
}
const swordTex = new THREE.CanvasTexture(swordCanvas);
swordTex.magFilter = THREE.NearestFilter;
swordTex.minFilter = THREE.NearestFilter;
swordTex.generateMipmaps = false;

const swordMat = new THREE.MeshLambertMaterial({
  map: swordTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide
});
const swordMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), swordMat);
swordMesh.rotation.set(0.18, -1.25, 0.32);
swordPivot.add(swordMesh);
swordPivot.position.set(0.52, -0.34, -0.62);
camera.add(swordPivot);
scene.add(camera);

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
        ctx.fillStyle = '#335428';
        ctx.fillRect(2, 5, 4, 1);
        ctx.fillRect(10, 5, 4, 1);
        ctx.fillStyle = '#181818';
        ctx.fillRect(2, 6, 4, 2);
        ctx.fillRect(10, 6, 4, 2);
        ctx.fillStyle = '#ff2424';
        ctx.fillRect(3, 6, 2, 2);
        ctx.fillRect(11, 6, 2, 2);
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
        ctx.fillStyle = '#0d0d0d';
        ctx.fillRect(2, 4, 4, 4);
        ctx.fillRect(10, 4, 4, 4);
        ctx.fillStyle = '#ff1e1e';
        ctx.fillRect(3, 5, 2, 2);
        ctx.fillRect(11, 5, 2, 2);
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
        ctx.fillStyle = '#9e7254';
        ctx.fillRect(3, 3, 10, 1);
        ctx.fillStyle = '#472f1c';
        ctx.fillRect(2, 6, 12, 2);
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
        ctx.fillStyle = '#8c8c8c';
        ctx.fillRect(2, 1, 1, 4);
        ctx.fillRect(13, 10, 1, 5);
        ctx.fillStyle = '#858585';
        ctx.fillRect(2, 6, 12, 2);
        ctx.fillStyle = '#1e1e1e';
        ctx.fillRect(2, 8, 4, 2);
        ctx.fillRect(10, 8, 4, 2);
        ctx.fillStyle = '#29b6f6';
        ctx.fillRect(3, 8, 2, 2);
        ctx.fillRect(11, 8, 2, 2);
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

  function createReallyWorldLogoSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 310;
    const ctx = canvas.getContext('2d');

    const cx = canvas.width / 2;
    const topY = 18;
    const hexH = 195;
    const hexW = 166;
    const midY = topY + hexH / 2;
    const sideTopY = topY + 46;
    const sideBotY = topY + hexH - 46;
    const botY = topY + hexH;

    ctx.beginPath();
    ctx.moveTo(cx, topY + 6);
    ctx.lineTo(cx + hexW / 2, sideTopY + 6);
    ctx.lineTo(cx + hexW / 2, sideBotY + 6);
    ctx.lineTo(cx, botY + 6);
    ctx.lineTo(cx - hexW / 2, sideBotY + 6);
    ctx.lineTo(cx - hexW / 2, sideTopY + 6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + hexW / 2, sideTopY);
    ctx.lineTo(cx + hexW / 2, sideBotY);
    ctx.lineTo(cx, botY);
    ctx.lineTo(cx - hexW / 2, sideBotY);
    ctx.lineTo(cx - hexW / 2, sideTopY);
    ctx.closePath();
    ctx.fillStyle = '#181818';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 56, sideTopY + 12);
    ctx.lineTo(cx - 6, topY + 26);
    ctx.lineTo(cx - 6, midY + 14);
    ctx.lineTo(cx - 38, midY + 4);
    ctx.lineTo(cx - 38, botY - 28);
    ctx.lineTo(cx - 56, sideBotY - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(cx - 38, sideTopY + 22);
    ctx.lineTo(cx - 22, topY + 42);
    ctx.lineTo(cx - 22, midY - 6);
    ctx.lineTo(cx - 38, midY - 11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff9f0a';
    ctx.beginPath();
    ctx.moveTo(cx + 4, topY + 26);
    ctx.lineTo(cx + 18, topY + 30);
    ctx.lineTo(cx + 18, midY + 18);
    ctx.lineTo(cx + 4, midY + 14);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 24, topY + 32);
    ctx.lineTo(cx + 38, topY + 36);
    ctx.lineTo(cx + 38, midY + 24);
    ctx.lineTo(cx + 24, midY + 20);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 44, topY + 38);
    ctx.lineTo(cx + 58, sideTopY + 12);
    ctx.lineTo(cx + 58, sideBotY - 10);
    ctx.lineTo(cx + 4, botY - 16);
    ctx.lineTo(cx + 4, midY + 14);
    ctx.lineTo(cx + 44, midY + 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.moveTo(cx + 4, botY - 32);
    ctx.lineTo(cx + 40, botY - 42);
    ctx.lineTo(cx + 40, botY - 26);
    ctx.lineTo(cx + 4, botY - 14);
    ctx.closePath();
    ctx.fill();

    const fontSpec = '900 54px "Arial Black", "Trebuchet MS", sans-serif';
    ctx.font = fontSpec;
    ctx.textBaseline = 'middle';
    const textY = 262;
    const wReally = ctx.measureText('Really').width;
    const wWorld = ctx.measureText('World').width;
    const startX = cx - (wReally + wWorld) / 2;

    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0a0a0a';

    ctx.textAlign = 'left';
    ctx.strokeText('Really', startX, textY);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Really', startX, textY);

    ctx.strokeText('World', startX + wReally, textY);
    ctx.fillStyle = '#ff9f0a';
    ctx.fillText('World', startX + wReally, textY);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.95, 1.16, 1);
    return sprite;
  }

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
        foot.position.set(f.at(0), f.at(1), f.at(2));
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

    if (config.isReallyWorld) {
      const rwSprite = createReallyWorldLogoSprite();
      rwSprite.position.set(0, scaledTop + 0.96, 0);
      root.add(rwSprite);
    } else {
      const labelSprite = createLabelSprite(config.label, config.labelColor);
      labelSprite.position.set(0, scaledTop + 0.54, 0);
      root.add(labelSprite);
    }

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
    isReallyWorld: true,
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
    isReallyWorld: false,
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
    isReallyWorld: false,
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
    isReallyWorld: false,
    label: 'Скоро будет',
    labelColor: '#b3e5fc',
    url: 'info/info_creeper.html'
  });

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

  let touchId = null;
  let dragDistance = 0;
  domElement.addEventListener('touchstart', (e) => {
    if (app.isModalOpen || touchId !== null) return;
    const t = e.changedTouches.item(0);
    touchId = t.identifier;
    prevX = t.clientX;
    prevY = t.clientY;
    dragDistance = 0;
  }, { passive: true });

  domElement.addEventListener('touchmove', (e) => {
    if (app.isModalOpen || touchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches.item(i);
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
      if (e.changedTouches.item(i).identifier === touchId) {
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
      const c = colliders.at(i);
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
      const mob = hits.at(0).object.userData.mob;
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

    worldTime = (worldTime + dt) % FULL_CYCLE_SEC;
    const cycleAngle = (worldTime / FULL_CYCLE_SEC) * Math.PI * 2.0;
    celestialPivot.rotation.z = cycleAngle - Math.PI / 2;

    const sunHeight = Math.sin(cycleAngle);
    sunLight.position.set(
      Math.cos(cycleAngle) * 24,
      Math.max(4, Math.abs(sunHeight) * 26),
      10
    );

    if (sunHeight >= 0.2) {
      colTempSky.copy(colDaySky);
      colTempLight.copy(colDaySun);
      sunLight.intensity = 1.3;
      hemiLight.intensity = 0.9;
      starMat.opacity = 0;
    } else if (sunHeight > -0.2) {
      const t = (sunHeight + 0.2) / 0.4;
      const sunsetFactor = 1.0 - Math.abs(t - 0.5) * 2.0;
      if (t >= 0.5) {
        colTempSky.lerpColors(colSunsetSky, colDaySky, (t - 0.5) * 2.0);
        colTempLight.lerpColors(colSunsetSun, colDaySun, (t - 0.5) * 2.0);
      } else {
        colTempSky.lerpColors(colNightSky, colSunsetSky, t * 2.0);
        colTempLight.lerpColors(colNightMoon, colSunsetSun, t * 2.0);
      }
      sunLight.intensity = 0.45 + t * 0.85 + sunsetFactor * 0.15;
      hemiLight.intensity = 0.35 + t * 0.55;
      starMat.opacity = Math.max(0, (0.5 - t) * 1.8);
    } else {
      colTempSky.copy(colNightSky);
      colTempLight.copy(colNightMoon);
      sunLight.intensity = 0.42;
      hemiLight.intensity = 0.34;
      starMat.opacity = 0.9;
    }

    scene.background.copy(colTempSky);
    scene.fog.color.copy(colTempSky);
    sunLight.color.copy(colTempLight);
    cloudMat.color.copy(colTempSky).lerp(new THREE.Color(0xffffff), sunHeight > -0.1 ? 0.88 : 0.25);

    for (let i = 0; i < clouds.length; i++) {
      const c = clouds.at(i);
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 40) {
        c.mesh.position.x = -40;
      }
    }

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

    const idleSwayX = Math.cos(bobTime * 0.5) * (moving ? 0.024 : 0.008);
    const idleSwayY = Math.abs(Math.sin(bobTime * 0.5)) * (moving ? 0.026 : 0.008);

    let swingRotX = 0;
    let swingRotY = 0;
    let swingPosZ = 0;
    let swingPosX = 0;
    let swingPosY = 0;
    let swingRotZ = 0;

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
      const mob = mobs.at(i);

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
