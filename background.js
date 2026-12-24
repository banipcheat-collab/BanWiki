import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createBackground(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030511);
  scene.fog = new THREE.FogExp2(0x030511, 0.0015);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
  );
  camera.position.set(0, 1, 15);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  scene.add(new THREE.AmbientLight(0x7183c7, 1.1));

  const mainLight = new THREE.PointLight(0x9ab5ff, 180, 100);
  mainLight.position.set(-7, 6, 10);
  scene.add(mainLight);

  const starGeometry = new THREE.BufferGeometry();
  const starPositions = [];
  const starColors = [];

  for (let i = 0; i < 1800; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 180,
      (Math.random() - 0.5) * 100,
      (Math.random() - 0.5) * 120 - 20
    );

    const brightness = 0.5 + Math.random() * 0.5;
    starColors.push(brightness, brightness, 1);
  }

  starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
  );
  starGeometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(starColors, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true
    })
  );
  scene.add(stars);

  const nebulaGroup = new THREE.Group();
  scene.add(nebulaGroup);

  const nebulaColors = [0x422a91, 0x174d8b, 0x772c8e, 0x153b70];

  for (let i = 0; i < 18; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: nebulaColors[i % nebulaColors.length],
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 24),
      material
    );

    cloud.position.set(
      (Math.random() - 0.5) * 90,
      (Math.random() - 0.5) * 45,
      -25 - Math.random() * 45
    );

    cloud.scale.set(
      5 + Math.random() * 9,
      3 + Math.random() * 6,
      1.5
    );

    nebulaGroup.add(cloud);
  }

  const meteorites = [];

  function createMeteor() {
    const group = new THREE.Group();

    const rock = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.12 + Math.random() * 0.16, 1),
      new THREE.MeshStandardMaterial({
        color: 0x9aa2b8,
        roughness: 0.9,
        emissive: 0x272b42
      })
    );

    group.add(rock);

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 1.8, 8),
      new THREE.MeshBasicMaterial({
        color: 0x82baff,
        transparent: true,
        opacity: 0.45
      })
    );

    tail.rotation.x = Math.PI / 2;
    tail.position.z = 0.9;
    group.add(tail);

    group.position.set(
      18 + Math.random() * 10,
      8 + Math.random() * 15,
      -5 - Math.random() * 25
    );

    group.rotation.z = -0.5;
    scene.add(group);

    meteorites.push({
      mesh: group,
      speed: 0.025 + Math.random() * 0.045
    });
  }

  for (let i = 0; i < 5; i++) createMeteor();

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    stars.rotation.z += delta * 0.002;
    nebulaGroup.rotation.z += delta * 0.001;

    for (const meteor of meteorites) {
      meteor.mesh.position.x -= meteor.speed * 60 * delta;
      meteor.mesh.position.y -= meteor.speed * 22 * delta;

      if (meteor.mesh.position.x < -25) {
        meteor.mesh.position.set(
          20 + Math.random() * 20,
          8 + Math.random() * 15,
          -5 - Math.random() * 25
        );
      }
    }

    sceneObjects.onFrame?.(delta, time);
    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = window.innerWidth < 600 ? 18 : 15;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  return {
    scene,
    camera,
    renderer,
    onFrame: null
  };
}
