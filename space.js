// Живой космос: звёзды, каменные метеориты, реалистичные 3D-планеты
export function initSpace(THREE, scene, camera, app) {
  /* ===================== ЗВЁЗДЫ ===================== */
  const STAR_COUNT = 2800;
  const starPos   = new Float32Array(STAR_COUNT * 3);
  const starCol   = new Float32Array(STAR_COUNT * 3);
  const starSize  = new Float32Array(STAR_COUNT);
  const starPhase = new Float32Array(STAR_COUNT);

  for (let i = 0; i < STAR_COUNT; i++) {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 70 + Math.random() * 140;

    starPos[i * 3]     = s * Math.cos(th) * r;
    starPos[i * 3 + 1] = u * r;
    starPos[i * 3 + 2] = s * Math.sin(th) * r;

    const t = Math.random();
    let cr, cg, cb;
    if (t < 0.62)      { cr = 1.00; cg = 1.00; cb = 1.00; }
    else if (t < 0.84) { cr = 0.80; cg = 0.90; cb = 1.00; }
    else if (t < 0.95) { cr = 1.00; cg = 0.74; cb = 0.68; }
    else               { cr = 1.00; cg = 0.50; cb = 0.42; }
    const b = 0.75 + Math.random() * 0.45;
    starCol[i * 3]     = cr * b;
    starCol[i * 3 + 1] = cg * b;
    starCol[i * 3 + 2] = cb * b;

    starSize[i]  = 1.1 + Math.random() * 2.8;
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
        float tw = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase);
        vAlpha = 0.85 + 0.15 * tw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = aSize * uPixelRatio * (135.0 / dist) * (0.75 + 0.45 * tw);
        gl_PointSize = clamp(gl_PointSize, 1.2, 48.0);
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
        vec3 c = vColor + vec3(core * 1.1);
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

  /* ===================== РЕАЛИСТИЧНЫЕ ПЛАНЕТЫ ===================== */
  // Процедурные текстуры с шумом, пятнами, полосами, полярными шапками.
  // Используем MeshStandardMaterial + emissive для лёгкого свечения,
  // и шейдер атмосферы.

  function makePlanetTexture(opts) {
    const W = 1024, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(W, H);

    const base = opts.base;      // [r,g,b]
    const spot = opts.spot;      // [r,g,b]
    const ice  = opts.ice;       // [r,g,b]
    const noiseScale = opts.noiseScale || 3.0;
    const stripe = opts.stripe || 0.0;
    const crater = opts.crater || 0.0;
    const poles = opts.poles !== false;

    // Простой шум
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
      return (x00 + (x10 - x00) * v) + ((x01 + (x11 - x01) * v) - (x00 + (x10 - x00) * v)) * w;
    }
    function fbm(x, y, z, oct) {
      let a = 0.5, f = 1, sum = 0, norm = 0;
      for (let i = 0; i < oct; i++) { sum += a * noise(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2; }
      return sum / norm;
    }
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;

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
        // Полосы (газовые гиганты)
        if (stripe > 0) {
          const s = 0.5 + 0.5 * Math.sin(v * Math.PI * 10 + n * 3.0);
          n = lerp(n, s, stripe);
        }
        // Кратеры (каменистые планеты)
        if (crater > 0) {
          const cNoise = fbm(dx * 8 + 11, dy * 8 + 7, dz * 8 + 3, 3);
          const cMask = clamp((cNoise - 0.55) * 3, 0, 1) * crater;
          n = lerp(n, 0.25, cMask);
        }

        // Цвет
        let r = base[0], g = base[1], b = base[2];
        const t = clamp((n - 0.35) / 0.45, 0, 1);
        r = lerp(r, spot[0], t);
        g = lerp(g, spot[1], t);
        b = lerp(b, spot[2], t);

        // Полярные шапки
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

    // Атмосферное свечение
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
      const ringGeo = new THREE.RingGeometry(opts.radius * 1.45, opts.radius * 2.1, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: opts.ringColor || 0xc8bca8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.35;
      group.add(ring);
    }

    group.position.set(opts.x, opts.y, opts.z);
    group.rotation.z = opts.tilt || 0;
    group.rotation.y = Math.random() * Math.PI * 2;
    group.scale.setScalar(opts.scale || 1);

    scene.add(group);
    return { group, mesh, speed: opts.speed || 0.04 };
  }

  const planets = [
    // 1. Красная каменистая — как Марс
    createPlanet({
      radius: 3.2, x: -22, y: 8, z: -40,
      tex: makePlanetTexture({
        base: [120, 50, 30], spot: [200, 110, 70], ice: [230, 200, 180],
        noiseScale: 3.5, crater: 0.7, poles: true
      }),
      atmoColor: 0xff7755, atmo: 0.65, glowColor: 0x3a0a00, glow: 0.55,
      speed: 0.03, tilt: 0.35
    }),
    // 2. Ледяная синяя — как Нептун
    createPlanet({
      radius: 4.0, x: 26, y: 11, z: -52,
      tex: makePlanetTexture({
        base: [30, 70, 130], spot: [90, 150, 210], ice: [220, 240, 255],
        noiseScale: 2.8, stripe: 0.25, poles: true
      }),
      atmoColor: 0x66aaff, atmo: 0.9, glowColor: 0x061a3a, glow: 0.5,
      speed: 0.02, tilt: -0.2
    }),
    // 3. Газовый гигант с кольцом — как Сатурн
    createPlanet({
      radius: 5.0, x: 20, y: -12, z: -62,
      tex: makePlanetTexture({
        base: [120, 100, 60], spot: [200, 170, 110], ice: [255, 240, 200],
        noiseScale: 2.2, stripe: 0.75, poles: false
      }),
      atmoColor: 0xffd090, atmo: 0.6, glowColor: 0x2a1e08, glow: 0.45,
      speed: 0.015, tilt: 0.18,
      ring: true, ringColor: 0xd8c8a0
    }),
    // 4. Фиолетовая — как далёкий мир
    createPlanet({
      radius: 2.6, x: -28, y: -9, z: -72,
      tex: makePlanetTexture({
        base: [50, 30, 90], spot: [130, 90, 200], ice: [210, 190, 255],
        noiseScale: 3.0, crater: 0.4, poles: true
      }),
      atmoColor: 0xaa88ff, atmo: 0.8, glowColor: 0x150a2a, glow: 0.55,
      speed: 0.025, tilt: -0.3
    })
  ];

  /* ===================== КАМЕННЫЕ МЕТЕОРИТЫ ===================== */
  const METEOR_COUNT = 7;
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

  function makeMeteorGlowTex() {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0.0, 'rgba(255,210,190,0.95)');
    g.addColorStop(0.25, 'rgba(255,90,60,0.55)');
    g.addColorStop(0.55, 'rgba(80,140,255,0.30)');
    g.addColorStop(1.0, 'rgba(40,70,160,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }
  const meteorGlowTex = makeMeteorGlowTex();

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

    const R = 55 + Math.random() * 25;
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));

    const start = new THREE.Vector3(
      s * Math.cos(th) * R,
      u * R,
      s * Math.sin(th) * R
    );

    const target = new THREE.Vector3(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 40 - 10
    );

    const dir = target.clone().sub(start).normalize();

    const dist = 70 + Math.random() * 40;
    const end = start.clone().addScaledVector(dir, dist);

    d.p0.copy(start);
    d.p1.copy(end);
    d.forward.copy(dir);
    d.duration = 9 + Math.random() * 8;
    d.t = initial ? Math.random() * 0.8 - 0.8 : -Math.random() * 6;
    d.size = 0.18 + Math.random() * 0.32;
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
      map: meteorGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.55
    }));
    group.add(glow);

    group.userData = {
      rock, trailRed, trailBlue, glow,
      p0: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      forward: new THREE.Vector3(0, 0, 1),
      t: 0,
      duration: 10,
      size: 0.3,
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

      d.glow.material.opacity = 0.40 * vis;
      d.trailRed.material.uniforms.uOpacity.value = 0.26 * vis;
      d.trailBlue.material.uniforms.uOpacity.value = 0.24 * vis;
      d.rock.material.emissiveIntensity = 0.35 * vis;
    }
  }

  /* ===================== СВЕТ ===================== */
  // В index.html света нет, поэтому добавляем здесь (в сцену)
  if (!scene.children.some(o => o.isLight)) {
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfff2e0, 2.2);
    sun.position.set(30, 20, 10);
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x4466ff, 0.6);
    fill.position.set(-20, -10, 20);
    scene.add(fill);
  }

  console.log('[BanWiki] space initialized:', {
    stars: STAR_COUNT,
    planets: planets.length,
    meteors: METEOR_COUNT
  });

  return {
    update(dt, time) {
      starMat.uniforms.uTime.value = time;
      for (const p of planets) p.mesh.rotation.y += dt * p.speed;
      updateMeteors(dt);
    },
    onResize() {
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  };
}
