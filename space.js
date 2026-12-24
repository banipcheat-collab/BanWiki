// Живой космос: яркие мерцающие звёзды, каменные метеориты, дальние 3D-планеты
export function initSpace(THREE, scene, camera, app) {
  /* ===================== ЗВЁЗДЫ (ярче) ===================== */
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

  /* ===================== ДАЛЬНИЕ 3D-ПЛАНЕТЫ ===================== */
  function makePlanetTexture(baseColor, spotColor, iceColor) {
    const w = 512, h = 256;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');

    // База
    x.fillStyle = baseColor;
    x.fillRect(0, 0, w, h);

    // Пятна/полосы
    for (let i = 0; i < 160; i++) {
      const px = Math.random() * w;
      const py = Math.random() * h;
      const rx = 8 + Math.random() * 55;
      const ry = 4 + Math.random() * 22;
      x.beginPath();
      x.ellipse(px, py, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      x.fillStyle = spotColor;
      x.globalAlpha = 0.10 + Math.random() * 0.22;
      x.fill();
    }
    x.globalAlpha = 1;

    // Полярные шапки
    const gTop = x.createLinearGradient(0, 0, 0, 28);
    gTop.addColorStop(0, iceColor);
    gTop.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gTop;
    x.fillRect(0, 0, w, 28);

    const gBot = x.createLinearGradient(0, h, 0, h - 28);
    gBot.addColorStop(0, iceColor);
    gBot.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gBot;
    x.fillRect(0, h - 28, w, 28);

    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  }

  function createFarPlanet(opts) {
    const group = new THREE.Group();

    const geo = new THREE.SphereGeometry(opts.radius, 48, 32);
    const mat = new THREE.MeshStandardMaterial({
      map: opts.tex,
      roughness: 0.85,
      metalness: 0.05,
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
          float f = pow(1.0 - abs(vN.z), 2.8);
          gl_FragColor = vec4(uColor * f * uStrength, f * uStrength * 0.75);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    });
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(opts.radius * 1.12, 32, 24), atmoMat);
    group.add(atmo);

    // Кольцо (опционально)
    if (opts.ring) {
      const ringGeo = new THREE.RingGeometry(opts.radius * 1.45, opts.radius * 2.05, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: opts.ringColor || 0xc0b8a8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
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

  const farPlanets = [
    // Красная планета — слева сверху, далеко
    createFarPlanet({
      radius: 3.4, x: -22, y: 8, z: -40, scale: 1,
      tex: makePlanetTexture('#8a3020', '#d06040', 'rgba(255,180,140,0.7)'),
      atmoColor: 0xff7755, atmo: 0.7, glowColor: 0x3a0a00, glow: 0.55,
      speed: 0.03, tilt: 0.35
    }),
    // Синяя ледяная — справа сверху, далеко
    createFarPlanet({
      radius: 4.2, x: 26, y: 11, z: -52, scale: 1,
      tex: makePlanetTexture('#1e3a66', '#4f8fd0', 'rgba(210,240,255,0.85)'),
      atmoColor: 0x66aaff, atmo: 0.9, glowColor: 0x061a3a, glow: 0.5,
      speed: 0.02, tilt: -0.2
    }),
    // Газовый гигант с кольцом — справа снизу, далеко
    createFarPlanet({
      radius: 5.2, x: 20, y: -12, z: -62, scale: 1,
      tex: makePlanetTexture('#6a5a3a', '#c0a870', 'rgba(255,240,200,0.6)'),
      atmoColor: 0xffd090, atmo: 0.6, glowColor: 0x2a1e08, glow: 0.45,
      speed: 0.015, tilt: 0.18,
      ring: true, ringColor: 0xd8c8a0
    }),
    // Тёмно-фиолетовая — слева снизу, очень далеко
    createFarPlanet({
      radius: 2.6, x: -28, y: -9, z: -72, scale: 1,
      tex: makePlanetTexture('#2a1e4a', '#7a5ac0', 'rgba(210,190,255,0.7)'),
      atmoColor: 0xaa88ff, atmo: 0.8, glowColor: 0x150a2a, glow: 0.55,
      speed: 0.025, tilt: -0.3
    })
  ];

  /* ===================== КАМЕННЫЕ МЕТЕОРИТЫ ===================== */
  // Метеорит: неровная каменная глыба (IcosahedronGeometry с деформацией)
  // + слабый красно-голубой шлейф (два тонких вытянутых конуса, low opacity)
  // + маленькое свечение-искра.
  // Летают редко (большой интервал) и по разным направлениям, в т.ч. в глубину.

  const METEOR_COUNT = 7;
  const meteors = [];

  // Процедурная деформация камня
  function makeRockGeometry() {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = v.clone().normalize();
      // Шум на основе направления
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

  // Слабое красно-голубое свечение-спрайт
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

  // Тонкий хвост (конус), красно-голубой, малозаметный
  const trailGeo = new THREE.ConeGeometry(1, 1, 8, 1, true);
  trailGeo.translate(0, 0.5, 0); // основание в +Y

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
          // Затухание от основания (y=0) к кончику (y=1)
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

    // Старт — на сфере далеко за пределами экрана
    const R = 55 + Math.random() * 25;
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));

    const start = new THREE.Vector3(
      s * Math.cos(th) * R,
      u * R,
      s * Math.sin(th) * R
    );

    // Направление полёта — случайное, с большим разбросом,
    // включая «в глубину» (по Z). Не обязательно через центр.
    const target = new THREE.Vector3(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 40 - 10
    );

    const dir = target.clone().sub(start).normalize();

    // Длина пути: до противоположной стороны
    const dist = 70 + Math.random() * 40;
    const end = start.clone().addScaledVector(dir, dist);

    d.p0.copy(start);
    d.p1.copy(end);
    d.forward.copy(dir);
    d.duration = 9 + Math.random() * 8;     // долго летит (редко)
    d.t = initial ? Math.random() * 0.8 - 0.8 : -Math.random() * 6; // задержка перед стартом
    d.size = 0.18 + Math.random() * 0.32;
    d.spin = new THREE.Vector3(
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2,
      (Math.random() - 0.5) * 1.2
    );
  }

  for (let i = 0; i < METEOR_COUNT; i++) {
    const group = new THREE.Group();

    // Каменная глыба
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

    // Слабый шлейф (два тонких конуса: красный и голубой, немного смещены)
    const trailRed = new THREE.Mesh(trailGeo, trailMatRed);
    const trailBlue = new THREE.Mesh(trailGeo, trailMatBlue);
    group.add(trailRed);
    group.add(trailBlue);

    // Маленькая искра-свечение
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
        // Перерождение с новой задержкой
        spawnMeteor(m, false);
        m.visible = false;
        continue;
      }

      m.visible = true;

      tmp.copy(d.p0).lerp(d.p1, progress);
      m.position.copy(tmp);

      // Ориентация: локальная +Y (основание хвоста) смотрит назад
      back.copy(d.forward).multiplyScalar(-1);
      m.quaternion.setFromUnitVectors(up, back);

      // Вращение камня
      d.rock.rotation.x += d.spin.x * dt;
      d.rock.rotation.y += d.spin.y * dt;
      d.rock.rotation.z += d.spin.z * dt;

      const size = d.size;
      d.rock.scale.setScalar(size);

      // Хвосты: тонкие, слабо заметные, красно-голубые
      d.trailRed.scale.set(size * 0.55, size * 9.0, size * 0.55);
      d.trailRed.position.set(0, size * 0.5, 0);

      d.trailBlue.scale.set(size * 0.42, size * 7.0, size * 0.42);
      d.trailBlue.position.set(size * 0.12, size * 0.45, -size * 0.10);

      // Свечение
      d.glow.scale.setScalar(size * 6.5);
      d.glow.material.opacity = 0.40;

      // Плавное появление/исчезновение
      const fadeIn  = Math.min(1, progress / 0.08);
      const fadeOut = Math.min(1, (1 - progress) / 0.12);
      const vis = Math.min(fadeIn, fadeOut);
      d.glow.material.opacity = 0.40 * vis;
      d.trailRed.material.uniforms.uOpacity.value = 0.26 * vis;
      d.trailBlue.material.uniforms.uOpacity.value = 0.24 * vis;
      d.rock.material.emissiveIntensity = 0.35 * vis;
    }
  }

  /* ===================== ОБНОВЛЕНИЕ ===================== */
  return {
    update(dt, time) {
      starMat.uniforms.uTime.value = time;

      // Медленное вращение дальних планет
      for (const p of farPlanets) {
        p.mesh.rotation.y += dt * p.speed;
      }

      updateMeteors(dt);
    },
    onResize() {
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  };
}
