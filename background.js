// ============================================================
// ФАЙЛ 1: ФОН (звёзды + день/ночь)
// ============================================================
export function initBackground(THREE, scene, app) {
  // Звёзды
  const N = 4200;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const size = new Float32Array(N);
  const phase = new Float32Array(N);

  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 32 + Math.random() * 95;
    pos[i * 3] = s * Math.cos(th) * r;
    pos[i * 3 + 1] = u * r;
    pos[i * 3 + 2] = s * Math.sin(th) * r;

    const t = Math.random();
    let cr, cg, cb;
    if (t < 0.58) { cr = 1; cg = 1; cb = 1; }
    else if (t < 0.8) { cr = 0.74; cg = 0.86; cb = 1; }
    else if (t < 0.93) { cr = 1; cg = 0.91; cb = 0.74; }
    else { cr = 1; cg = 0.72; cb = 0.58; }
    const b = 0.55 + Math.random() * 0.45;
    col[i * 3] = cr * b;
    col[i * 3 + 1] = cg * b;
    col[i * 3 + 2] = cb * b;
    size[i] = 0.7 + Math.random() * 2.4;
    phase[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uIntensity: { value: 0.72 }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uIntensity;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        float tw = 0.55 + 0.45 * sin(uTime * 1.7 + aPhase);
        vAlpha = tw * uIntensity;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = aSize * uPixelRatio * (128.0 / dist) * (0.65 + 0.55 * tw);
        gl_PointSize = clamp(gl_PointSize, 1.0, 40.0);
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
        vec3 c = vColor + vec3(core * 0.85);
        gl_FragColor = vec4(c * vAlpha, a * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const stars = new THREE.Points(geo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // Кнопки день/ночь
  const btnDay = document.getElementById('btnDay');
  const btnNight = document.getElementById('btnNight');

  function setNight(on) {
    app.state.nightTarget = on ? 1 : 0;
    document.body.classList.toggle('night', on);
    btnDay.classList.toggle('active', !on);
    btnNight.classList.toggle('active', on);
    console.log('[BG] night =', on);
  }

  btnDay.addEventListener('click', () => setNight(false));
  btnNight.addEventListener('click', () => setNight(true));

  return {
    update(dt, time) {
      starMat.uniforms.uTime.value = time;
      starMat.uniforms.uIntensity.value = 0.62 + app.state.night * 0.38;
      const s = app.state;
      s.night += (s.nightTarget - s.night) * Math.min(1, dt * 2.6);
      if (Math.abs(s.nightTarget - s.night) < 0.0015) s.night = s.nightTarget;
    },
    onResize() {
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  };
}
