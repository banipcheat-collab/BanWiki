// ФАЙЛ 2: МУЛЬТЯШНАЯ ПЛАНЕТА + 3D ГОРЫ + 3D ОБЛАКА
export function initPlanet(THREE, scene, app, camera) {
  const PLANET_R = 1.55;
  const heightMapRes = 128;
  const heightMap = new Float32Array(heightMapRes * heightMapRes);
  const sunDirWorld = new THREE.Vector3(0.72, 0.46, 0.52).normalize();
  const sunDirView  = new THREE.Vector3(0.72, 0.46, 0.52).normalize();

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp  = (a, b, t) => a + (b - a) * t;

  // --- ПРОЦЕДУРНЫЙ ШУМ (упрощённый) ---
  function hash(x, y, z) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
    n = (n ^ (n >>> 13)) >>> 0;
    return (n & 0xffffff) / 0xffffff;
  }
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const c000 = hash(xi, yi, zi),     c100 = hash(xi + 1, yi, zi);
    const c010 = hash(xi, yi + 1, zi), c110 = hash(xi + 1, yi + 1, zi);
    const c001 = hash(xi, yi, zi + 1), c101 = hash(xi + 1, yi, zi + 1);
    const c011 = hash(xi, yi + 1, zi + 1), c111 = hash(xi + 1, yi + 1, zi + 1);
    const x00 = lerp(c000, c100, u), x10 = lerp(c010, c110, u);
    const x01 = lerp(c001, c101, u), x11 = lerp(c011, c111, u);
    return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
  }
  function fbm(x, y, z, oct) {
    let a = 0.5, f = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) { sum += a * noise(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2; }
    return sum / norm;
  }

  // --- ЗАПОЛНЕНИЕ КАРТЫ ВЫСОТ ---
  for (let j = 0; j < heightMapRes; j++) {
    const v = (j + 0.5) / heightMapRes;
    const phi = v * Math.PI;
    const sp = Math.sin(phi), cp = Math.cos(phi);
    for (let i = 0; i < heightMapRes; i++) {
      const u = (i + 0.5) / heightMapRes;
      const th = u * Math.PI * 2;
      const dx = sp * Math.cos(th), dy = cp, dz = sp * Math.sin(th);
      const cont = fbm(dx * 1.8 + 10, dy * 1.8 + 5, dz * 1.8 + 15, 4);
      const det  = fbm(dx * 6, dy * 6, dz * 6, 3);
      heightMap[j * heightMapRes + i] = cont * 0.7 + det * 0.3;
    }
  }
  function sampleHeight(u, v) {
    const fx = u * heightMapRes - 0.5, fy = v * heightMapRes - 0.5;
    let x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    x0 = ((x0 % heightMapRes) + heightMapRes) % heightMapRes;
    const x1 = (x0 + 1) % heightMapRes;
    y0 = clamp(y0, 0, heightMapRes - 1);
    const y1 = clamp(y0 + 1, 0, heightMapRes - 1);
    const a = heightMap[y0 * heightMapRes + x0], b = heightMap[y0 * heightMapRes + x1];
    const c = heightMap[y1 * heightMapRes + x0], d = heightMap[y1 * heightMapRes + x1];
    return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
  }

  // --- ГЕНЕРАЦИЯ ТЕКСТУРЫ ПЛАНЕТЫ (мультяшная) ---
  const W = 1024, H = 512;
  const dayCanvas = document.createElement('canvas'); dayCanvas.width = W; dayCanvas.height = H;
  const dctx = dayCanvas.getContext('2d');
  const dImg = dctx.createImageData(W, H);

  const SEA = 0.5;
  const C_SAND   = [250, 225, 150];
  const C_GRASS  = [100, 200, 100];
  const C_FOREST = [40, 130, 70];
  const C_ROCK   = [140, 120, 110];
  const C_SNOW   = [255, 255, 255];
  const C_DESERT = [240, 200, 130];

  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    const lat = (v - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      const e = sampleHeight(u, v);
      let r, g, b;
      if (e < SEA) {
        const t = (SEA - e) / 0.2;
        r = lerp(100, 20, clamp(t, 0, 1));
        g = lerp(210, 60, clamp(t, 0, 1));
        b = lerp(240, 120, clamp(t, 0, 1));
      } else {
        const hh = clamp((e - SEA) / 0.3, 0, 1);
        r = C_GRASS[0]; g = C_GRASS[1]; b = C_GRASS[2];
        if (hh > 0.25) { r = C_FOREST[0]; g = C_FOREST[1]; b = C_FOREST[2]; }
        if (hh > 0.55) { r = C_ROCK[0];   g = C_ROCK[1];   b = C_ROCK[2]; }
        if (hh > 0.78) { r = C_SNOW[0];   g = C_SNOW[1];   b = C_SNOW[2]; }
        const be = 1 - clamp(hh / 0.08, 0, 1);
        r = lerp(r, C_SAND[0], be); g = lerp(g, C_SAND[1], be); b = lerp(b, C_SAND[2], be);
      }
      // Полярные шапки
      const pol = clamp((Math.abs(lat) - 1.1) / 0.3, 0, 1);
      r = lerp(r, 255, pol); g = lerp(g, 255, pol); b = lerp(b, 255, pol);

      const idx = (y * W + x) * 4;
      dImg.data[idx] = r; dImg.data[idx + 1] = g; dImg.data[idx + 2] = b; dImg.data[idx + 3] = 255;
    }
  }
  dctx.putImageData(dImg, 0, 0);

  // --- ТЕКСТУРА ДЛЯ НОЧИ (тёмная) ---
  const nightCanvas = document.createElement('canvas'); nightCanvas.width = W; nightCanvas.height = H;
  const nctx = nightCanvas.getContext('2d');
  const nImg = nctx.createImageData(W, H);
  for (let i = 0; i < W * H * 4; i += 4) {
    nImg.data[i] = 10; nImg.data[i + 1] = 20; nImg.data[i + 2] = 40; nImg.data[i + 3] = 255;
  }
  nctx.putImageData(nImg, 0, 0);

  const dayTex = new THREE.CanvasTexture(dayCanvas);
  const nightTex = new THREE.CanvasTexture(nightCanvas);
  dayTex.wrapS = THREE.RepeatWrapping; dayTex.wrapT = THREE.ClampToEdgeWrapping;
  nightTex.wrapS = THREE.RepeatWrapping; nightTex.wrapT = THREE.ClampToEdgeWrapping;

  // --- МАТЕРИАЛ ПЛАНЕТЫ ---
  const planetMat = new THREE.MeshStandardMaterial({
    map: dayTex,
    roughness: 0.8,
    metalness: 0.0,
    emissive: new THREE.Color(0x000000)
  });

  // --- СФЕРА ПЛАНЕТЫ ---
  const planetGeo = new THREE.SphereGeometry(PLANET_R, 96, 64);
  const planet = new THREE.Mesh(planetGeo, planetMat);
  scene.add(planet);

  // --- 3D ГОРЫ (торчащие из поверхности) ---
  const mountainsGroup = new THREE.Group();
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9, flatShading: true });
  const mountainGeo = new THREE.ConeGeometry(0.08, 0.25, 4);
  const mountainCount = 140;
  for (let i = 0; i < mountainCount; i++) {
    const u = Math.random(), v = Math.random();
    const e = sampleHeight(u, v);
    if (e < SEA + 0.05) continue;
    const phi = v * Math.PI, th = u * Math.PI * 2;
    const sp = Math.sin(phi);
    const dx = sp * Math.cos(th), dy = Math.cos(phi), dz = sp * Math.sin(th);
    const r = PLANET_R + 0.02 + (e - SEA) * 0.4;
    const m = new THREE.Mesh(mountainGeo, mountainMat);
    m.position.set(dx * r, dy * r, dz * r);
    m.lookAt(0, 0, 0);
    m.rotateX(Math.PI / 2);
    const scale = 0.5 + Math.random() * 1.2;
    m.scale.set(scale, scale * 1.2, scale);
    mountainsGroup.add(m);
  }
  planet.add(mountainsGroup);

  // --- 3D ОБЛАКА (пузыри, летающие вокруг) ---
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.3, metalness: 0.0,
    transparent: true, opacity: 0.92, flatShading: false
  });
  const cloudGeo = new THREE.SphereGeometry(1, 10, 8);
  const cloudCount = 16;
  const cloudData = [];
  for (let i = 0; i < cloudCount; i++) {
    const g = new THREE.Group();
    const s = 0.14 + Math.random() * 0.16;
    const parts = 3 + Math.floor(Math.random() * 3);
    for (let k = 0; k < parts; k++) {
      const p = new THREE.Mesh(cloudGeo, cloudMat);
      p.position.set((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s * 2);
      p.scale.setScalar(s * (0.6 + Math.random() * 0.7));
      g.add(p);
    }
    // Радиус орбиты облака
    const orbit = PLANET_R * (1.15 + Math.random() * 0.35);
    const angle = Math.random() * Math.PI * 2;
    const tilt = (Math.random() - 0.5) * 0.8;
    g.position.set(Math.cos(angle) * orbit, tilt, Math.sin(angle) * orbit);
    g.userData = { orbit, angle, speed: 0.08 + Math.random() * 0.08, tilt };
    cloudsGroup.add(g);
    cloudData.push(g);
  }
  scene.add(cloudsGroup);

  // --- АТМОСФЕРА (свечение) ---
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0x62bcff) },
      uStrength: { value: 1.0 }
    },
    vertexShader: `
      varying vec3 vN;
      void main() {
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vN;
      void main() {
        float f = pow(1.0 - abs(vN.z), 3.0);
        gl_FragColor = vec4(uColor * f * uStrength, f * uStrength * 0.8);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R * 1.12, 48, 32), atmoMat);
  scene.add(atmo);

  // --- ВРАЩЕНИЕ МЫШЬЮ (полное 360°) ---
  let dragging = false, lastX = 0, lastY = 0;
  let rotX = 0, rotY = 0;
  let targetRotX = 0, targetRotY = 0;

  const canvas = app.renderer.domElement;
  canvas.addEventListener('pointerdown', (e) => {
    if (app.state.mode !== 'idle') return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch(_) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    targetRotY += dx * 0.007;
    targetRotX += dy * 0.007;
    targetRotX = clamp(targetRotX, -Math.PI, Math.PI);
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', endDrag);

  let destroyed = false;
  let nightLerp = 0;

  return {
    PLANET_R,
    sunDirWorld, sunDirView,
    getDayImageData: () => dImg,
    destroy() {
      destroyed = true;
      planet.visible = false;
      cloudsGroup.visible = false;
      atmo.visible = false;
    },
    reset() {
      destroyed = false;
      planet.visible = true;
      cloudsGroup.visible = true;
      atmo.visible = true;
      planetMat.emissive.setHex(0x000000);
      planetMat.map = dayTex;
      planetMat.needsUpdate = true;
    },
    update(dt, time) {
      if (destroyed) return;
      const s = app.state;
      nightLerp += (s.night - nightLerp) * Math.min(1, dt * 4);

      // День/ночь — плавно меняем цвет эмиссии и атмосферу
      const atmoDay = new THREE.Color(0x62bcff), atmoNight = new THREE.Color(0x7d6bff);
      atmoMat.uniforms.uColor.value.copy(atmoDay).lerp(atmoNight, nightLerp);
      atmoMat.uniforms.uStrength.value = lerp(1.0, 1.3, nightLerp);

      planetMat.emissive.copy(new THREE.Color(0x000000).lerp(new THREE.Color(0x0a1030), nightLerp));
      planetMat.emissiveIntensity = nightLerp * 0.8;

      // Плавное вращение к цели
      rotX += (targetRotX - rotX) * Math.min(1, dt * 8);
      rotY += (targetRotY - rotY) * Math.min(1, dt * 8);

      // Авто-вращение (медленное)
      targetRotY += dt * 0.05;

      planet.rotation.y = rotY;
      planet.rotation.x = rotX;
      mountainsGroup.rotation.copy(planet.rotation);
      atmo.rotation.copy(planet.rotation);

      // Облака летают по орбитам вокруг планеты
      for (const c of cloudData) {
        const d = c.userData;
        d.angle += dt * d.speed;
        const x = Math.cos(d.angle) * d.orbit;
        const z = Math.sin(d.angle) * d.orbit;
        c.position.set(x, d.tilt, z);
        c.rotation.y += dt * 0.2;
      }
      cloudsGroup.rotation.y = planet.rotation.y;
      cloudsGroup.rotation.x = planet.rotation.x;
    }
  };
}
