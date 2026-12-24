// Модуль живого космоса: мерцающие звёзды + летающие метеориты
export function initSpace(THREE, scene, camera, app) {
  /* ===================== ЗВЁЗДЫ ===================== */
  const STAR_COUNT = 2600;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const starSize = new Float32Array(STAR_COUNT);
  const starPhase = new Float32Array(STAR_COUNT);

  for (let i = 0; i < STAR_COUNT; i++) {
    // Равномерно по сфере большого радиуса
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 60 + Math.random() * 120;

    starPos[i * 3]     = s * Math.cos(th) * r;
    starPos[i * 3 + 1] = u * r;
    starPos[i * 3 + 2] = s * Math.sin(th) * r;

    // Цвета: белые, голубоватые, красноватые
    const t = Math.random();
    let cr, cg, cb;
    if (t < 0.60)      { cr = 1.00; cg = 1.00; cb = 1.00; }
    else if (t < 0.82) { cr = 0.80; cg = 0.88; cb = 1.00; }
    else if (t < 0.94) { cr = 1.00; cg = 0.72; cb = 0.66; }
    else               { cr = 1.00; cg = 0.45; cb = 0.38; }
    const b = 0.55 + Math.random() * 0.45;
    starCol[i * 3]     = cr * b;
    starCol[i * 3 + 1] = cg * b;
    starCol[i * 3 + 2] = cb * b;

    starSize[i] = 0.7 + Math.random() * 2.6;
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
        float tw = 0.45 + 0.55 * sin(uTime * 1.8 + aPhase);
        vAlpha = tw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = aSize * uPixelRatio * (120.0 / dist) * (0.6 + 0.6 * tw);
        gl_PointSize = clamp(gl_PointSize, 1.0, 42.0);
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
        float core = smoothstep(0.18, 0.0, r);
        vec3 c = vColor + vec3(core * 0.9);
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

  /* ===================== МЕТЕОРИТЫ ===================== */
  // Каждый метеорит — это светящаяся голова + вытянутый хвост.
  // Летят по прямым линиям, при выходе за пределы — перерождаются.

  const METEOR_COUNT = 16;
  const meteors = [];

  const headGeo = new THREE.SphereGeometry(1, 10, 8);
  const headMat = new THREE.MeshBasicMaterial({
    color: 0xffd0c0, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false
  });

  // Хвост — конус, направленный назад
  const tailGeo = new THREE.ConeGeometry(1, 1, 8, 1, true);
  tailGeo.translate(0, 0.5, 0); // вершина в 0, основание в +1 по Y
  const tailMat = new THREE.MeshBasicMaterial({
    color: 0xff4020, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });

  // Свечение вокруг головы
  function makeGlowTex() {
    const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    g.addColorStop(0, 'rgba(255,220,200,1)');
    g.addColorStop(0.3, 'rgba(255,90,50,0.6)');
    g.addColorStop(1, 'rgba(255,40,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }
  const glowTex = makeGlowTex();

  function spawnMeteor(m, randomStart) {
    // Позиция: далеко с одной стороны
    const radius = 40 + Math.random() * 30;
    const dir = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();

    // Точка старта — на сфере радиуса radius
    const start = dir.clone().multiplyScalar(radius);

    // Точка финиша — примерно противоположная сторона, но с разбросом
    const endDir = dir.clone().multiplyScalar(-1);
    endDir.x += (Math.random() - 0.5) * 0.8;
    endDir.y += (Math.random() - 0.5) * 0.8;
    endDir.z += (Math.random() - 0.5) * 0.8;
    endDir.normalize();
    const end = endDir.clone().multiplyScalar(radius);

    m.userData.p0.copy(start);
    m.userData.p1.copy(end);
    m.userData.t = randomStart ? Math.random() : 0;
    m.userData.speed = 0.25 + Math.random() * 0.35; // доля пути в секунду
    m.userData.size = 0.25 + Math.random() * 0.55;

    // Ориентация: хвост смотрит назад, т.е. в сторону p0
    const forward = end.clone().sub(start).normalize();
    m.userData.forward.copy(forward);
  }

  for (let i = 0; i < METEOR_COUNT; i++) {
    const group = new THREE.Group();

    const head = new THREE.Mesh(headGeo, headMat);
    group.add(head);

    const tail = new THREE.Mesh(tailGeo, tailMat);
    group.add(tail);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xff8050, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9
    }));
    glow.scale.set(3, 3, 1);
    group.add(glow);

    group.userData = {
      head, tail, glow,
      p0: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      forward: new THREE.Vector3(0, 0, 1),
      t: 0,
      speed: 0.3,
      size: 0.4,
      delay: Math.random() * 2.5
    };

    scene.add(group);
    meteors.push(group);
    spawnMeteor(group, true);
    // Немного разнесём старты
    group.userData.delay = Math.random() * 4;
    group.userData.t = -group.userData.delay;
  }

  /* ===================== ОБНОВЛЕНИЕ ===================== */
  const tmp = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function updateMeteors(dt) {
    for (const m of meteors) {
      const d = m.userData;
      d.t += dt * d.speed;

      if (d.t > 1.15) {
        // Перерождение
        spawnMeteor(m, false);
        d.t = 0;
        continue;
      }

      // Невидим до старта
      if (d.t < 0) {
        m.visible = false;
        continue;
      }
      m.visible = true;

      const tt = Math.min(d.t, 1);
      tmp.copy(d.p0).lerp(d.p1, tt);
      m.position.copy(tmp);

      // Ориентация: локальная +Y конуса смотрит назад (в сторону p0)
      // Значит локальная +Y должна быть противоположна forward.
      const back = d.forward.clone().multiplyScalar(-1);
      m.quaternion.setFromUnitVectors(up, back);

      // Хвост тянется позади головы (в сторону p0), т.е. по локальной +Y
      const size = d.size;
      d.head.scale.setScalar(size);
      d.tail.scale.set(size * 0.7, size * 12, size * 0.7);
      d.tail.position.set(0, size * 0.6, 0); // от головы назад
      d.glow.scale.setScalar(size * 9);

      // Прозрачность на подлёте к концу
      const fade = 1 - Math.max(0, (d.t - 0.85) / 0.3);
      d.head.material.opacity = 0.95 * fade;
      d.tail.material.opacity = 0.55 * fade;
      d.glow.material.opacity = 0.9 * fade;
    }
  }

  return {
    update(dt, time) {
      starMat.uniforms.uTime.value = time;
      updateMeteors(dt);
    },
    onResize(w, h) {
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  };
}
