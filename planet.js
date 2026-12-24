// ============================================================
// ФАЙЛ 2: ПЛАНЕТА (процедурная, вращается, можно крутить мышью)
// ============================================================
export function initPlanet(THREE, scene, app, camera) {
  const PLANET_R = 1.55;
  const TEX_W = 1024, TEX_H = 512;
  const HF_W = 256, HF_H = 128;
  const SEA = 0.5;
  const heightField = new Float32Array(HF_W * HF_H);
  const biomeField = new Float32Array(HF_W * HF_H);
  const sunDirWorld = new THREE.Vector3(0.72, 0.46, 0.52).normalize();
  const sunDirView = new THREE.Vector3(0.72, 0.46, 0.52).normalize();

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

  function hash3i(x, y, z) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
    n = n ^ (n >>> 13); n = Math.imul(n, 1274126177); n = n ^ (n >>> 16);
    return (n >>> 0) / 4294967295;
  }
  function vnoise3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const c000 = hash3i(xi, yi, zi), c100 = hash3i(xi + 1, yi, zi);
    const c010 = hash3i(xi, yi + 1, zi), c110 = hash3i(xi + 1, yi + 1, zi);
    const c001 = hash3i(xi, yi, zi + 1), c101 = hash3i(xi + 1, yi, zi + 1);
    const c011 = hash3i(xi, yi + 1, zi + 1), c111 = hash3i(xi + 1, yi + 1, zi + 1);
    const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
    const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
    const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
    return y0 + (y1 - y0) * w;
  }
  function fbm3(x, y, z, oct) {
    let a = 0.5, f = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) { sum += a * vnoise3(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2; }
    return sum / norm;
  }
  function sampleField(arr, W, H, u, v) {
    const fx = u * W - 0.5, fy = v * H - 0.5;
    let x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    x0 = ((x0 % W) + W) % W; const x1 = (x0 + 1) % W;
    y0 = clamp(y0, 0, H - 1); const y1 = clamp(y0 + 1, 0, H - 1);
    const a = arr[y0 * W + x0], b = arr[y0 * W + x1];
    const c = arr[y1 * W + x0], d = arr[y1 * W + x1];
    return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
  }

  function buildFields() {
    for (let j = 0; j < HF_H; j++) {
      const v = (j + 0.5) / HF_H, phi = v * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      for (let i = 0; i < HF_W; i++) {
        const u = (i + 0.5) / HF_W, th = u * Math.PI * 2;
        const dx = sp * Math.cos(th), dy = cp, dz = sp * Math.sin(th);
        const cont = fbm3(dx * 1.65 + 5.2, dy * 1.65 + 2.1, dz * 1.65 + 9.4, 5);
        const det = fbm3(dx * 5.6 + 1.7, dy * 5.6 + 8.3, dz * 5.6 + 3.9, 4);
        heightField[j * HF_W + i] = cont * 0.72 + det * 0.28;
        biomeField[j * HF_W + i] = fbm3(dx * 2.7 + 21, dy * 2.7 + 13, dz * 2.7 + 31, 3);
      }
    }
  }

  const C_SAND = [236, 218, 166], C_GRASS = [104, 180, 96], C_FOREST = [46, 116, 72];
  const C_ROCK = [126, 116, 104], C_SNOW = [246, 250, 255], C_DESERT = [216, 186, 120];

  function planetColor(e, biome, lat, out) {
    let r, g, b;
    if (e < SEA) {
      const t = smoothstep(0, 0.105, SEA - e);
      r = lerp(98, 11, t); g = lerp(208, 46, t); b = lerp(216, 112, t);
    } else {
      const hh = clamp((e - SEA) / 0.20, 0, 1);
      r = C_GRASS[0]; g = C_GRASS[1]; b = C_GRASS[2];
      const des = smoothstep(0.55, 0.72, biome) * (1 - smoothstep(0.15, 0.35, hh));
      r = lerp(r, C_DESERT[0], des); g = lerp(g, C_DESERT[1], des); b = lerp(b, C_DESERT[2], des);
      const fo = smoothstep(0.12, 0.38, hh);
      r = lerp(r, C_FOREST[0], fo); g = lerp(g, C_FOREST[1], fo); b = lerp(b, C_FOREST[2], fo);
      const ro = smoothstep(0.55, 0.78, hh);
      r = lerp(r, C_ROCK[0], ro); g = lerp(g, C_ROCK[1], ro); b = lerp(b, C_ROCK[2], ro);
      const sn = smoothstep(0.82, 0.96, hh);
      r = lerp(r, C_SNOW[0], sn); g = lerp(g, C_SNOW[1], sn); b = lerp(b, C_SNOW[2], sn);
      const be = (1 - smoothstep(SEA, SEA + 0.032, e)) * 0.92;
      r = lerp(r, C_SAND[0], be); g = lerp(g, C_SAND[1], be); b = lerp(b, C_SAND[2], be);
    }
    const pol = smoothstep(1.02, 1.32, Math.abs(lat) + (biome - 0.5) * 0.55);
    r = lerp(r, C_SNOW[0], pol); g = lerp(g, C_SNOW[1], pol); b = lerp(b, C_SNOW[2], pol);
    out[0] = r; out[1] = g; out[2] = b;
  }

  let dayImageData = null;

  function buildTextures() {
    const dayC = document.createElement('canvas'); dayC.width = TEX_W; dayC.height = TEX_H;
    const dctx = dayC.getContext('2d'); const dImg = dctx.createImageData(TEX_W, TEX_H);
    const nightC = document.createElement('canvas'); nightC.width = TEX_W; nightC.height = TEX_H;
    const nctx = nightC.getContext('2d'); const nImg = nctx.createImageData(TEX_W, TEX_H);
    const col = [0, 0, 0];
    for (let y = 0; y < TEX_H; y++) {
      const v = (y + 0.5) / TEX_H, lat = (v - 0.5) * Math.PI;
      for (let x = 0; x < TEX_W; x++) {
        const u = (x + 0.5) / TEX_W;
        const e = sampleField(heightField, HF_W, HF_H, u, v);
        const biome = sampleField(biomeField, HF_W, HF_H, u, v);
        planetColor(e, biome, lat, col);
        const idx = (y * TEX_W + x) * 4;
        dImg.data[idx] = col[0]; dImg.data[idx + 1] = col[1]; dImg.data[idx + 2] = col[2]; dImg.data[idx + 3] = 255;
        const lum = (0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]) / 255;
        nImg.data[idx] = 6 + lum * 26; nImg.data[idx + 1] = 10 + lum * 34; nImg.data[idx + 2] = 26 + lum * 58; nImg.data[idx + 3] = 255;
      }
    }
    dctx.putImageData(dImg, 0, 0); nctx.putImageData(nImg, 0, 0);
    dayImageData = dImg;

    // огни городов
    const lightsC = document.createElement('canvas'); lightsC.width = TEX_W; lightsC.height = TEX_H;
    const lctx = lightsC.getContext('2d');
    lctx.fillStyle = '#000'; lctx.fillRect(0, 0, TEX_W, TEX_H);
    lctx.globalCompositeOperation = 'lighter';
    const drawDot = (x, y, rad, warm) => {
      const g = lctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(' + warm + ',0.95)'); g.addColorStop(0.3, 'rgba(' + warm + ',0.52)');
      g.addColorStop(1, 'rgba(' + warm + ',0)');
      lctx.fillStyle = g; lctx.beginPath(); lctx.arc(x, y, rad, 0, 6.28318); lctx.fill();
    };
    let placed = 0;
    for (let i = 0; i < 1400 && placed < 2500; i++) {
      const u0 = Math.random(), v0 = 0.06 + Math.random() * 0.88;
      if (sampleField(heightField, HF_W, HF_H, u0, v0) < SEA + 0.022) continue;
      const cl = 1 + Math.floor(Math.random() * 7);
      for (let k = 0; k < cl && placed < 2500; k++) {
        const uu = ((u0 + (Math.random() - 0.5) * 0.038) % 1 + 1) % 1;
        const vv = clamp(v0 + (Math.random() - 0.5) * 0.030, 0.02, 0.98);
        if (sampleField(heightField, HF_W, HF_H, uu, vv) < SEA + 0.014) continue;
        const px = uu * TEX_W, py = vv * TEX_H, rad = 1.6 + Math.random() * 4.2;
        const warm = Math.random() < 0.26 ? '255,172,92' : '255,224,150';
        drawDot(px, py, rad, warm);
        if (px < 24) drawDot(px + TEX_W, py, rad, warm);
        if (px > TEX_W - 24) drawDot(px - TEX_W, py, rad, warm);
        placed++;
      }
    }

    // облака
    const CLW = 512, CLH = 256;
    const cloudC = document.createElement('canvas'); cloudC.width = CLW; cloudC.height = CLH;
    const cctx = cloudC.getContext('2d'); const cImg = cctx.createImageData(CLW, CLH);
    for (let y = 0; y < CLH; y++) {
      const v = (y + 0.5) / CLH, phi = v * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      for (let x = 0; x < CLW; x++) {
        const u = (x + 0.5) / CLW, th = u * Math.PI * 2;
        const dx = sp * Math.cos(th), dy = cp, dz = sp * Math.sin(th);
        const warp = fbm3(dx * 1.3 + 70, dy * 1.3 + 5, dz * 1.3 + 90, 2);
        const n = fbm3(dx * 2.4 + warp * 1.7, dy * 2.4 + warp * 1.7, dz * 2.4 + warp * 1.7, 4);
        const a = smoothstep(0.515, 0.70, n) * 255;
        const idx = (y * CLW + x) * 4;
        cImg.data[idx] = 255; cImg.data[idx + 1] = 255; cImg.data[idx + 2] = 255; cImg.data[idx + 3] = a;
      }
    }
    cctx.putImageData(cImg, 0, 0);
    return { dayC, nightC, lightsC, cloudC };
  }

  console.log('[PLANET] генерация...');
  buildFields();
  const tex = buildTextures();
  console.log('[PLANET] текстуры готовы');

  const mkTex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = app.renderer.capabilities.getMaxAnisotropy();
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true; t.needsUpdate = true; return t;
  };
  const dayTex = mkTex(tex.dayC), nightTex = mkTex(tex.nightC);
  const lightsTex = mkTex(tex.lightsC), cloudTex = mkTex(tex.cloudC);

  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      tDay: { value: dayTex }, tNight: { value: nightTex }, tLights: { value: lightsTex },
      uNight: { value: 0 }, uSunDir: { value: sunDirView },
      uAtmoColor: { value: new THREE.Color(0x5ab8ff) }, uAtmoStrength: { value: 1.0 }
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;
      void main() {
        vUv = uv; vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = mv.xyz; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tLights;
      uniform float uNight; uniform vec3 uSunDir; uniform vec3 uAtmoColor; uniform float uAtmoStrength;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal); vec3 V = normalize(-vViewPos); vec3 L = normalize(uSunDir);
        float ndl = dot(N, L); float dayLight = smoothstep(-0.22, 0.42, ndl);
        vec3 dayC = texture2D(tDay, vUv).rgb; vec3 nightC = texture2D(tNight, vUv).rgb;
        vec3 lights = texture2D(tLights, vUv).rgb;
        vec3 dayCol = dayC * (0.20 + 0.98 * dayLight) + dayC * vec3(0.07, 0.11, 0.19);
        vec3 nightCol = nightC * (0.55 + 0.70 * dayLight) + lights * (1.30 - 0.92 * dayLight);
        vec3 col = mix(dayCol, nightCol, uNight);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        col += uAtmoColor * rim * uAtmoStrength * mix(1.0, 0.78, uNight);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R, 96, 64), planetMat);
  scene.add(planet);

  const cloudsMat = new THREE.ShaderMaterial({
    uniforms: { tClouds: { value: cloudTex }, uNight: { value: 0 }, uSunDir: { value: sunDirView } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal;
      void main() { vUv = uv; vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tClouds; uniform float uNight; uniform vec3 uSunDir;
      varying vec2 vUv; varying vec3 vNormal;
      void main() {
        vec3 N = normalize(vNormal);
        float ndl = smoothstep(-0.18, 0.45, dot(N, normalize(uSunDir)));
        vec4 c = texture2D(tClouds, vUv);
        vec3 col = mix(vec3(1.0), vec3(0.62, 0.68, 0.90), uNight);
        col *= (0.30 + 0.80 * ndl);
        gl_FragColor = vec4(col, c.a * 0.88);
      }`,
    transparent: true, depthWrite: false
  });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R * 1.022, 64, 48), cloudsMat);
  scene.add(clouds);

  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0x62bcff) }, uStrength: { value: 1.0 } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV;
      void main() { vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        f = pow(f, 2.6);
        gl_FragColor = vec4(uColor * f * uStrength, f * uStrength * 0.92);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(PLANET_R * 1.24, 48, 36), atmoMat);
  scene.add(atmo);

  // Вращение мышью (drag)
  let dragging = false, lastX = 0, lastY = 0;
  let rotY = 0, rotX = 0;
  const canvas = app.renderer.domElement;

  canvas.addEventListener('pointerdown', (e) => {
    if (app.state.mode !== 'idle') return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    rotY += dx * 0.005;
    rotX = clamp(rotX + dy * 0.005, -1.2, 1.2);
  });
  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  });

  let destroyed = false;

  return {
    PLANET_R,
    sunDirWorld, sunDirView,
    getDayImageData: () => dayImageData,
    TEX_W, TEX_H,
    destroy() {
      destroyed = true;
      planet.visible = false;
      clouds.visible = false;
      atmo.visible = false;
    },
    update(dt) {
      if (destroyed) return;
      const s = app.state;
      planetMat.uniforms.uNight.value = s.night;
      cloudsMat.uniforms.uNight.value = s.night;
      const atmoDay = new THREE.Color(0x5ab8ff), atmoNight = new THREE.Color(0x7d6bff);
      planetMat.uniforms.uAtmoColor.value.copy(atmoDay).lerp(atmoNight, s.night);
      planetMat.uniforms.uAtmoStrength.value = lerp(1.0, 1.25, s.night);
      const aDay = new THREE.Color(0x62bcff), aNight = new THREE.Color(0x8a72ff);
      atmoMat.uniforms.uColor.value.copy(aDay).lerp(aNight, s.night);
      atmoMat.uniforms.uStrength.value = lerp(1.0, 1.35, s.night);

      // Авто-вращение + ручное
      planet.rotation.y += dt * 0.055 + (dragging ? 0 : 0);
      clouds.rotation.y += dt * 0.083;

      // Применяем ручное вращение всей группы
      planet.rotation.y += rotY * 0.02;
      planet.rotation.x = rotX * 0.5;
      clouds.rotation.y += rotY * 0.02;
      clouds.rotation.x = rotX * 0.5;
      atmo.rotation.y += rotY * 0.02;
      atmo.rotation.x = rotX * 0.5;
      rotY *= 0.92;
    }
  };
}
