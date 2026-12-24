// Полноценная 3D-солнечная система: Солнце в центре, планеты на орбитах, реализм
export function initSpace(THREE, scene, camera, app) {

  /* ===================== ЗВЁЗДНЫЙ ФОН ===================== */
  const STAR_COUNT = 3500;
  const starPos   = new Float32Array(STAR_COUNT * 3);
  const starCol   = new Float32Array(STAR_COUNT * 3);
  const starSize  = new Float32Array(STAR_COUNT);
  const starPhase = new Float32Array(STAR_COUNT);

  for (let i = 0; i < STAR_COUNT; i++) {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 180 + Math.random() * 300;

    starPos[i * 3]     = s * Math.cos(th) * r;
    starPos[i * 3 + 1] = u * r;
    starPos[i * 3 + 2] = s * Math.sin(th) * r;

    const t = Math.random();
    let cr, cg, cb;
    if (t < 0.60)      { cr = 1.00; cg = 1.00; cb = 1.00; }
    else if (t < 0.82) { cr = 0.80; cg = 0.90; cb = 1.00; }
    else if (t < 0.94) { cr = 1.00; cg = 0.78; cb = 0.70; }
    else               { cr = 1.00; cg = 0.55; cb = 0.45; }
    const b = 0.65 + Math.random() * 0.45;
    starCol[i * 3]     = cr * b;
    starCol[i * 3 + 1] = cg * b;
    starCol[i * 3 + 2] = cb * b;

    starSize[i]  = 1.0 + Math.random() * 2.4;
    starPhase[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCol, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));

  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        float tw = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
        vAlpha = 0.82 + 0.18 * tw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = aSize * uPixelRatio * (220.0 / dist) * (0.75 + 0.45 * tw);
        gl_PointSize = clamp(gl_PointSize, 1.2, 36.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 d = gl_PointCoord - vec2(0.5);
        float r = length(d);
        if (r > 0.5) discard;
        float a = smoothstep(0.5, 0.0, r);
        a = a * a;
        float core = smoothstep(0.20, 0.0, r);
        vec3 c = vColor + vec3(core * 1.0);
        gl_FragColor = vec4(c * vAlpha, a * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  /* ===================== ШУМ ДЛЯ ТЕКСТУР ===================== */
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
    const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
    const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
    const y0 = x00 + (x10 - x00) * v;
    const y1 = x01 + (x11 - x01) * v;
    return y0 + (y1 - y0) * w;
  }
  function fbm(x, y, z, oct) {
    let a = 0.5, f = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) { sum += a * noise(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2; }
    return sum / norm;
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ===================== СОЛНЦЕ ===================== */
  // Солнце: сфера с шейдером, который рисует кипящую поверхность
  // (яркие пятна, тёмные области, солнечные гранулы) + корона-спрайт.

  function makeSunTexture() {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(W, H);

    for (let y = 0; y < H; y++) {
      const v = (y + 0.5) / H;
      const phi = v * Math.PI;
      for (let x = 0; x < W; x++) {
        const u = (x + 0.5) / W;
        const th = u * Math.PI * 2;
        const dx = Math.sin(phi) * Math.cos(th);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(th);

        const gran = fbm(dx * 9, dy * 9, dz * 9, 4);
        const big  = fbm(dx * 2.2, dy * 2.2, dz * 2.2, 3);
        let n = gran * 0.65 + big * 0.35;

        // Раскалённая поверхность: от тёмно-красного до жёлто-белого
        const r = 255;
        const g = clamp(lerp(90, 250, n), 0, 255);
        const b = clamp(lerp(10, 150, n * n), 0, 255);

        const idx = (y * W + x) * 4;
        img.data[idx]     = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  }

  function makeGlowSpriteTex(inner, mid, outer) {
    const s = 256;
    const c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0.0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1.0, outer);
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  const sunTex = makeSunTexture();

  const sunGeo = new THREE.SphereGeometry(10, 64, 48);
  const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  scene.add(sun);

  // Корона (несколько спрайтов)
  const coronaTex1 = makeGlowSpriteTex(
    'rgba(255,245,220,0.95)', 'rgba(255,170,60,0.55)', 'rgba(255,80,0,0)'
  );
  const coronaTex2 = makeGlowSpriteTex(
    'rgba(255,220,160,0.75)', 'rgba(255,130,40,0.30)', 'rgba(255,40,0,0)'
  );

  const corona1 = new THREE.Sprite(new THREE.SpriteMaterial({
    map: coronaTex1, color: 0xffffff, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95
  }));
  corona1.scale.set(68, 68, 1);
  scene.add(corona1);

  const corona2 = new THREE.Sprite(new THREE.SpriteMaterial({
    map: coronaTex2, color: 0xffffff, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85
  }));
  corona2.scale.set(120, 120, 1);
  scene.add(corona2);

  // Свет от Солнца
  const sunLight = new THREE.PointLight(0xfff0d0, 3.2, 600, 1.6);
  scene.add(sunLight);

  const sunAmbient = new THREE.AmbientLight(0xffe6c0, 0.22);
  scene.add(sunAmbient);

  /* ===================== ТЕКСТУРЫ ПЛАНЕТ ===================== */
  function makePlanetTexture(opts) {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(W, H);

    const base = opts.base;
    const spot = opts.spot;
    const ice  = opts.ice;
    const noiseScale = opts.noiseScale || 3.0;
    const stripe = opts.stripe || 0.0;
    const crater = opts.crater || 0.0;
    const poles = opts.poles !== false;

    for (let y = 0; y < H; y++) {
      const v = (y + 0.5) / H;
      const lat = (v - 0.5) * Math.PI;
      for (let x = 0; x < W; x++) {
        const u = (x + 0.5) / W;
        const phi = v * Math.PI;
        const theta = u * Math.PI * 2;
        const dx = Math.sin(phi) * Math.cos(theta);
        const dy = Math.cos(phi);
        const dz = Math.sin(phi) * Math.sin(theta);

        let n = fbm(dx * noiseScale, dy * noiseScale, dz * noiseScale, 4);

        if (stripe > 0) {
          const s = 0.5 + 0.5 * Math.sin(v * Math.PI * 12 + n * 3.5);
          n = lerp(n, s, stripe);
        }
        if (crater > 0) {
          const cNoise = fbm(dx * 8 + 11, dy * 8 + 7, dz * 8 + 3, 3);
          const cMask = clamp((cNoise - 0.55) * 3, 0, 1) * crater;
          n = lerp(n, 0.25, cMask);
        }

        let r = base[0], g = base[1], b = base[2];
        const t = clamp((n - 0.35) / 0.45, 0, 1);
        r = lerp(r, spot[0], t);
        g = lerp(g, spot[1], t);
        b = lerp(b, spot[2], t);

        if (poles) {
          const pol = clamp((Math.abs(lat) - 1.05) / 0.35, 0, 1);
          r = lerp(r, ice[0], pol);
          g = lerp(g, ice[1], pol);
          b = lerp(b, ice[2], pol);
        }

        const idx = (y * W + x) * 4;
        img.data[idx]     = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  /* ===================== ПЛАНЕТЫ И ОРБИТЫ ===================== */
  function createOrbitLine(radius, color) {
    const segments = 128;
    const geo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({
      color, transparent: true, opacity: 0.18,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    return new THREE.Line(geo, mat);
  }

  function createPlanet(opts) {
    const group = new THREE.Group();

    const geo = new THREE.SphereGeometry(opts.radius, 64, 48);
    const mat = new THREE.MeshStandardMaterial({
      map: opts.tex,
      roughness: 0.9,
      metalness: 0.02,
      emissive: new THREE.Color(opts.glowColor || 0x000000),
      emissiveIntensity: opts.glow || 0.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    // Атмосфера
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(opts.atmoColor || 0x88aaff) },
        uStrength: { value: opts.atmo || 0.8 }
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
          float f = pow(1.0 - abs(vN.z), 2.5);
          gl_FragColor = vec4(uColor * f * uStrength, f * uStrength * 0.75);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    });
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(opts.radius * 1.12, 32, 24), atmoMat);
    group.add(atmo);

    // Кольцо
    if (opts.ring) {
      const ringGeo = new THREE.RingGeometry(opts.radius * 1.45, opts.radius * 2.15, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: opts.ringColor || 0xc8bca8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.40,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.3;
      group.add(ring);
    }

    group.scale.setScalar(opts.scale || 1);

    // Обёртка: вращается по орбите
    const orbitGroup = new THREE.Group();
    orbitGroup.add(group);
    group.position.x = opts.orbitRadius;
    scene.add(orbitGroup);

    // Линия орбиты
    const orbitLine = createOrbitLine(opts.orbitRadius, opts.orbitColor || 0x5588cc);
    orbitLine.rotation.x = opts.orbitTilt || 0;
    scene.add(orbitLine);

    return {
      orbitGroup,
      group,
      mesh,
      orbitRadius: opts.orbitRadius,
      speed: opts.speed || 0.05,
      angle: Math.random() * Math.PI * 2,
      tiltX: opts.orbitTilt || 0,
      spinSpeed: opts.spinSpeed || 0.15,
      orbitLine
    };
  }

  // Планеты Солнечной системы (стилизованные)
  const planets = [
    // Меркурий — маленький, серый, каменистый
    createPlanet({
      radius: 0.55, orbitRadius: 18, speed: 0.42, spinSpeed: 0.5,
      tex: makePlanetTexture({
        base: [110, 100, 95], spot: [160, 150, 140], ice: [200, 200, 200],
        noiseScale: 4.0, crater: 0.9, poles: false
      }),
      atmoColor: 0xaaaaaa, atmo: 0.25, glowColor: 0x000000, glow: 0.0,
      orbitColor: 0x556677
    }),
    // Венера — жёлтая, плотные облака
    createPlanet({
      radius: 0.85, orbitRadius: 25, speed: 0.32, spinSpeed: 0.35,
      tex: makePlanetTexture({
        base: [180, 140, 60], spot: [240, 210, 120], ice: [255, 240, 200],
        noiseScale: 2.5, stripe: 0.2, poles: false
      }),
      atmoColor: 0xffcc66, atmo: 0.7, glowColor: 0x332200, glow: 0.35,
      orbitColor: 0x887755
    }),
    // Земля — синяя с континентами (пока без отдельной детализации)
    createPlanet({
      radius: 0.95, orbitRadius: 33, speed: 0.24, spinSpeed: 0.45,
      tex: makePlanetTexture({
        base: [20, 80, 160], spot: [80, 180, 90], ice: [240, 250, 255],
        noiseScale: 2.2, stripe: 0.0, poles: true
      }),
      atmoColor: 0x66aaff, atmo: 1.0, glowColor: 0x061a3a, glow: 0.35,
      orbitColor: 0x4477aa
    }),
    // Марс — красный
    createPlanet({
      radius: 0.72, orbitRadius: 41, speed: 0.18, spinSpeed: 0.4,
      tex: makePlanetTexture({
        base: [120, 50, 30], spot: [200, 110, 70], ice: [230, 200, 180],
        noiseScale: 3.2, crater: 0.6, poles: true
      }),
      atmoColor: 0xff7755, atmo: 0.5, glowColor: 0x2a0800, glow: 0.35,
      orbitColor: 0xaa5544
    }),
    // Юпитер — газовый гигант с полосами
    createPlanet({
      radius: 2.4, orbitRadius: 58, speed: 0.10, spinSpeed: 0.6,
      tex: makePlanetTexture({
        base: [170, 140, 100], spot: [230, 200, 150], ice: [255, 240, 220],
        noiseScale: 2.0, stripe: 0.8, poles: false
      }),
      atmoColor: 0xffcc88, atmo: 0.65, glowColor: 0x2a1a08, glow: 0.3,
      orbitColor: 0x887755
    }),
    // Сатурн — с кольцом
    createPlanet({
      radius: 2.0, orbitRadius: 78, speed: 0.07, spinSpeed: 0.4,
      tex: makePlanetTexture({
        base: [190, 170, 120], spot: [240, 220, 170], ice: [255, 245, 220],
        noiseScale: 2.1, stripe: 0.7, poles: false
      }),
      atmoColor: 0xffdd99, atmo: 0.55, glowColor: 0x2a2008, glow: 0.25,
      orbitColor: 0x998866,
      ring: true, ringColor: 0xd8c8a0
    }),
    // Уран — ледяной голубой
    createPlanet({
      radius: 1.5, orbitRadius: 98, speed: 0.05, spinSpeed: 0.3,
      tex: makePlanetTexture({
        base: [70, 160, 180], spot: [140, 220, 240], ice: [220, 250, 255],
        noiseScale: 2.3, stripe: 0.3, poles: false
      }),
      atmoColor: 0x88ddff, atmo: 0.8, glowColor: 0x062a33, glow: 0.3,
      orbitColor: 0x5599aa
    }),
    // Нептун — тёмно-синий
    createPlanet({
      radius: 1.45, orbitRadius: 116, speed: 0.04, spinSpeed: 0.3,
      tex: makePlanetTexture({
        base: [30, 60, 150], spot: [70, 120, 220], ice: [200, 220, 255],
        noiseScale: 2.4, stripe: 0.3, poles: false
      }),
      atmoColor: 0x4466ff, atmo: 0.9, glowColor: 0x050f2a, glow: 0.35,
      orbitColor: 0x445588
    })
  ];

  /* ===================== КАМЕННЫЕ МЕТЕОРИТЫ ===================== */
  const METEOR_COUNT = 14;
  const meteors = [];

  function makeRockGeometry() {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = v.clone().normalize();
      const f = 0.72
        + 0.22 * Math.sin(n.x * 5.1 + n.y * 3.3)
        + 0.16 * Math.sin(n.y * 4.7 + n.z * 6.1)
        + 0.10 * Math.sin(n.z * 7.3 + n.x * 2.9);
      v.multiplyScalar(f);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const rockGeos = [makeRockGeometry(), makeRockGeometry(), makeRockGeometry(), makeRockGeometry()];

  const trailGeo = new THREE.ConeGeometry(1, 1, 8, 1, true);
  trailGeo.translate(0, 0.5, 0);

  function makeTrailMat(color) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: 0.28 }
      },
      vertexShader: `
        varying float vY;
        void main() {
          vY = position.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vY;
        void main() {
          float fade = pow(1.0 - clamp(vY, 0.0, 1.0), 1.6);
          gl_FragColor = vec4(uColor, fade * uOpacity);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
  }

  const trailMatRed  = makeTrailMat(0xff3a1a);
  const trailMatBlue = makeTrailMat(0x4a8aff);

  function spawnMeteor(m, initial) {
    const d = m.userData;
    const R = 110 + Math.random() * 70;
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));

    const start = new THREE.Vector3(
      s * Math.cos(th) * R,
      u * R,
      s * Math.sin(th) * R
    );

    const target = new THREE.Vector3(
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 60
    );

    const dir = target.clone().sub(start).normalize();
    const dist = 120 + Math.random() * 80;
    const end = start.clone().addScaledVector(dir, dist);

    d.p0.copy(start);
    d.p1.copy(end);
    d.forward.copy(dir);
    d.duration = 14 + Math.random() * 10;
    d.t = initial ? Math.random() * 0.8 - 0.8 : -Math.random() * 10;
    d.size = 0.35 + Math.random() * 0.5;
    d.spin = new THREE.Vector3(
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2
    );
  }

  for (let i = 0; i < METEOR_COUNT; i++) {
    const group = new THREE.Group();

    const rockGeo = rockGeos[i % rockGeos.length];
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x8a7f76,
      roughness: 0.95,
      metalness: 0.05,
      flatShading: true,
      emissive: new THREE.Color(0x2a0a00),
      emissiveIntensity: 0.35
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    group.add(rock);

    const trailRed = new THREE.Mesh(trailGeo, trailMatRed);
    const trailBlue = new THREE.Mesh(trailGeo, trailMatBlue);
    group.add(trailRed);
    group.add(trailBlue);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: coronaTex2,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.45
    }));
    group.add(glow);

    group.userData = {
      rock, trailRed, trailBlue, glow,
      p0: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      forward: new THREE.Vector3(0, 0, 1),
      t: 0,
      duration: 14,
      size: 0.4,
      spin: new THREE.Vector3(),
      visible: false
    };

    scene.add(group);
    meteors.push(group);
    spawnMeteor(group, true);
  }

  const up = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3();
  const back = new THREE.Vector3();

  function updateMeteors(dt) {
    for (const m of meteors) {
      const d = m.userData;

      if (d.t < 0) {
        d.t += dt;
        m.visible = false;
        continue;
      }

      d.t += dt;
      const progress = d.t / d.duration;

      if (progress >= 1) {
        spawnMeteor(m, false);
        m.visible = false;
        continue;
      }

      m.visible = true;

      tmp.copy(d.p0).lerp(d.p1, progress);
      m.position.copy(tmp);

      back.copy(d.forward).multiplyScalar(-1);
      m.quaternion.setFromUnitVectors(up, back);

      d.rock.rotation.x += d.spin.x * dt;
      d.rock.rotation.y += d.spin.y * dt;
      d.rock.rotation.z += d.spin.z * dt;

      const size = d.size;
      d.rock.scale.setScalar(size);

      d.trailRed.scale.set(size * 0.55, size * 9.0, size * 0.55);
      d.trailRed.position.set(0, size * 0.5, 0);

      d.trailBlue.scale.set(size * 0.42, size * 7.0, size * 0.42);
      d.trailBlue.position.set(size * 0.12, size * 0.45, -size * 0.10);

      const fadeIn  = Math.min(1, progress / 0.08);
      const fadeOut = Math.min(1, (1 - progress) / 0.12);
      const vis = Math.min(fadeIn, fadeOut);

      d.glow.material.opacity = 0.35 * vis;
      d.trailRed.material.uniforms.uOpacity.value = 0.24 * vis;
      d.trailBlue.material.uniforms.uOpacity.value = 0.22 * vis;
      d.rock.material.emissiveIntensity = 0.30 * vis;
    }
  }

  /* ===================== КАМЕРА ===================== */
  // Отодвигаем камеру, чтобы было видно всю систему
  camera.position.set(0, 45, 150);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  /* ===================== ОБНОВЛЕНИЕ ===================== */
  return {
    update(dt, time) {
      starMat.uniforms.uTime.value = time;

      // Солнце пульсирует
      sun.rotation.y += dt * 0.04;
      const pulse = 1 + Math.sin(time * 1.2) * 0.015;
      sun.scale.setScalar(pulse);
      corona1.scale.setScalar(68 * pulse);
      corona2.scale.setScalar(120 * (1 + Math.sin(time * 0.9) * 0.02));

      // Планеты вращаются по орбитам
      for (const p of planets) {
        p.angle += dt * p.speed * 0.55;
        p.orbitGroup.rotation.y = p.angle;
        p.mesh.rotation.y += dt * p.spinSpeed;
      }

      updateMeteors(dt);
    },
    onResize() {
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  };
}
