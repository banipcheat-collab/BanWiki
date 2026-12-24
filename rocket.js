import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function createRocketModel() {
  const rocket = new THREE.Group();

  const white = new THREE.MeshStandardMaterial({
    color: 0xe7edf8,
    metalness: 0.55,
    roughness: 0.3
  });

  const red = new THREE.MeshStandardMaterial({
    color: 0xd94a52,
    metalness: 0.4,
    roughness: 0.35
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x26344d,
    metalness: 0.8,
    roughness: 0.2
  });

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 1.5, 32),
    white
  );
  rocket.add(body);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.55, 32),
    red
  );
  nose.position.y = 1.02;
  rocket.add(nose);

  const windowFrame = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 24, 24),
    dark
  );
  windowFrame.position.set(0, 0.45, 0.16);
  windowFrame.scale.set(1, 1, 0.35);
  rocket.add(windowFrame);

  const windowGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0x62cfff,
      emissive: 0x1675bc,
      emissiveIntensity: 1.4,
      metalness: 0.6,
      roughness: 0.1
    })
  );
  windowGlass.position.set(0, 0.45, 0.19);
  windowGlass.scale.set(1, 1, 0.3);
  rocket.add(windowGlass);

  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.55, 0.28),
      red
    );

    fin.position.y = -0.55;
    fin.position.x = i === 0 ? 0.22 : i === 1 ? -0.22 : 0;
    fin.position.z = i === 2 ? -0.23 : 0.12;
    fin.rotation.z = i === 0 ? -0.35 : i === 1 ? 0.35 : 0;
    rocket.add(fin);
  }

  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.21, 0.28, 24),
    dark
  );
  nozzle.position.y = -0.85;
  rocket.add(nozzle);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.75, 24),
    new THREE.MeshBasicMaterial({
      color: 0xff9b35,
      transparent: true,
      opacity: 0.9
    })
  );

  flame.position.y = -1.32;
  flame.rotation.x = Math.PI;
  rocket.add(flame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.48, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff3a0 })
  );

  innerFlame.position.y = -1.2;
  innerFlame.rotation.x = Math.PI;
  rocket.add(innerFlame);

  rocket.userData.flame = flame;
  rocket.userData.innerFlame = innerFlame;

  return rocket;
}

function createExplosion(scene, position, radius) {
  const group = new THREE.Group();
  group.position.copy(position);
  scene.add(group);

  const pieces = [];
  const materials = [
    0x287eb5, 0x17649b, 0x4e9a5d, 0x6da34e,
    0x8bc58b, 0xd7f2ff, 0x3c77a3, 0x7a9d54
  ].map(color => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.8,
    metalness: 0.05,
    flatShading: true
  }));

  for (let i = 0; i < 260; i++) {
    const size = 0.08 + Math.random() * 0.24;

    const piece = new THREE.Mesh(
      new THREE.IcosahedronGeometry(size, Math.random() > 0.6 ? 1 : 0),
      materials[Math.floor(Math.random() * materials.length)]
    );

    const direction = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();

    piece.position.copy(direction.clone().multiplyScalar(radius * 0.7));
    piece.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);

    const speed = 3 + Math.random() * 9;

    pieces.push({
      mesh: piece,
      velocity: direction.multiplyScalar(speed),
      rotation: new THREE.Vector3(
        Math.random() * 5,
        Math.random() * 5,
        Math.random() * 5
      )
    });

    group.add(piece);
  }

  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1
    })
  );

  group.add(flash);

  const shockwave = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.7, 48, 48),
    new THREE.MeshBasicMaterial({
      color: 0x75caff,
      wireframe: true,
      transparent: true,
      opacity: 0.8
    })
  );

  group.add(shockwave);

  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = [];

  for (let i = 0; i < 900; i++) {
    dustPositions.push(
      (Math.random() - 0.5) * radius * 2,
      (Math.random() - 0.5) * radius * 2,
      (Math.random() - 0.5) * radius * 2
    );
  }

  dustGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(dustPositions, 3)
  );

  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      color: 0xc4d8ff,
      size: 0.055,
      transparent: true,
      opacity: 0.9
    })
  );

  group.add(dust);

  return {
    group,
    pieces,
    flash,
    shockwave,
    dust,
    materials,
    age: 0
  };
}

export function createRocket(scene, planet) {
  const rocket = createRocketModel();

  rocket.position.set(-7, -3, 3);
  rocket.scale.setScalar(0.65);
  rocket.rotation.z = -0.5;
  scene.add(rocket);

  let running = false;
  let explosion = null;

  function animateExplosion(data, delta) {
    data.age += delta;

    const t = data.age;

    for (const piece of data.pieces) {
      piece.velocity.multiplyScalar(Math.pow(0.985, delta * 60));
      piece.mesh.position.addScaledVector(piece.velocity, delta);
      piece.mesh.rotation.x += piece.rotation.x * delta;
      piece.mesh.rotation.y += piece.rotation.y * delta;
      piece.mesh.rotation.z += piece.rotation.z * delta;
    }

    const flashScale = 1 + t * 9;
    data.flash.scale.setScalar(flashScale);
    data.flash.material.opacity = Math.max(0, 1 - t * 2.5);

    const waveScale = 1 + t * 4;
    data.shockwave.scale.setScalar(waveScale);
    data.shockwave.material.opacity = Math.max(0, 0.8 - t * 0.45);

    data.dust.scale.setScalar(1 + t * 2);
    data.dust.material.opacity = Math.max(0, 0.9 - t * 0.2);

    if (t > 4) {
      scene.remove(data.group);

      for (const piece of data.pieces) {
        piece.mesh.geometry.dispose();
      }

      data.materials.forEach(material => material.dispose());
      data.flash.geometry.dispose();
      data.flash.material.dispose();
      data.shockwave.geometry.dispose();
      data.shockwave.material.dispose();
      data.dust.geometry.dispose();
      data.dust.material.dispose();

      explosion = null;
    }
  }

  async function launch() {
    if (running) return;
    running = true;

    const start = rocket.position.clone();
    const target = new THREE.Vector3(0, -0.4, 0);

    const duration = 3.2;
    const startTime = performance.now();

    while (true) {
      const progress = Math.min(
        (performance.now() - startTime) / (duration * 1000),
        1
      );

      const eased = progress * progress * (3 - 2 * progress);

      rocket.position.lerpVectors(start, target, eased);
      rocket.position.y += Math.sin(progress * Math.PI) * 1.2;
      rocket.lookAt(target);

      rocket.userData.flame.scale.y = 0.7 + Math.random() * 0.8;
      rocket.userData.innerFlame.scale.y = 0.7 + Math.random() * 0.6;

      if (progress >= 1) break;
      await new Promise(requestAnimationFrame);
    }

    scene.remove(rocket);

    const planetData = planet.destroy();

    const explosionPosition = planetData.group.position.clone();

    // Осколки создаются в сцене независимо от уничтожаемой планеты.
    explosion = createExplosion(scene, explosionPosition, planetData.radius);

    scene.remove(planetData.group);

    // Анимация разлёта осколков.
    const explosionStart = performance.now();

    while (performance.now() - explosionStart < 4200) {
      const now = performance.now();
      const delta = Math.min((now - (launch.lastFrame || now)) / 1000, 0.05);
      launch.lastFrame = now;

      if (explosion) animateExplosion(explosion, delta);

      await new Promise(requestAnimationFrame);
    }

    running = false;
  }

  return { launch };
}
