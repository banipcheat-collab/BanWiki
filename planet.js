import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createPlanet(scene) {
  const planetGroup = new THREE.Group();
  scene.add(planetGroup);

  const radius = 3;
  const geometry = new THREE.SphereGeometry(radius, 96, 96);

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  const oceanGradient = ctx.createLinearGradient(0, 0, 0, 1024);
  oceanGradient.addColorStop(0, '#287eb5');
  oceanGradient.addColorStop(0.5, '#17649b');
  oceanGradient.addColorStop(1, '#0a356b');

  ctx.fillStyle = oceanGradient;
  ctx.fillRect(0, 0, 2048, 1024);

  function drawLand(points, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#8bc58b';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  drawLand([
    [180, 220], [300, 120], [490, 150], [580, 280],
    [520, 390], [420, 440], [350, 600], [240, 520],
    [170, 390]
  ], '#4e9a5d');

  drawLand([
    [540, 520], [670, 470], [750, 590], [710, 800],
    [630, 900], [560, 760], [520, 620]
  ], '#6da34e');

  drawLand([
    [900, 180], [1050, 100], [1230, 170], [1310, 300],
    [1200, 420], [1080, 390], [980, 500], [870, 350]
  ], '#5d9c54');

  drawLand([
    [1110, 510], [1270, 460], [1420, 560], [1380, 760],
    [1250, 870], [1140, 740]
  ], '#8aa64d');

  drawLand([
    [1530, 200], [1690, 150], [1850, 260], [1810, 430],
    [1690, 510], [1550, 390]
  ], '#4e985e');

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 1024;

    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.09})`;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const planetMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.82,
    metalness: 0.03
  });

  const planet = new THREE.Mesh(geometry, planetMaterial);
  planetGroup.add(planet);

  // Полярные ледяные шапки
  const iceMaterial = new THREE.MeshStandardMaterial({
    color: 0xd7f2ff,
    roughness: 0.9
  });

  const northIce = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.002, 64, 32, 0, Math.PI * 2, 0, 0.22),
    iceMaterial
  );
  planetGroup.add(northIce);

  const southIce = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.002, 64, 32, 0, Math.PI * 2, Math.PI - 0.22, 0.22),
    iceMaterial
  );
  planetGroup.add(southIce);

  // Облака
  const cloudGroup = new THREE.Group();
  planetGroup.add(cloudGroup);

  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    roughness: 1,
    depthWrite: false
  });

  for (let i = 0; i < 35; i++) {
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(0.12 + Math.random() * 0.28, 12, 12),
      cloudMaterial
    );

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * 1.025;

    cloud.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );

    cloud.lookAt(cloud.position.clone().multiplyScalar(2));
    cloud.scale.set(1.7, 0.55, 1);
    cloudGroup.add(cloud);
  }

  // Атмосфера
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.09, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x48aaff,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide
    })
  );
  planetGroup.add(atmosphere);

  // Свет
  const sunLight = new THREE.DirectionalLight(0xffffff, 3);
  sunLight.position.set(-7, 4, 8);
  scene.add(sunLight);

  const ambient = new THREE.AmbientLight(0x7895d5, 0.5);
  scene.add(ambient);

  // Миниатюрные домики на поверхности
  const houseGroup = new THREE.Group();
  planetGroup.add(houseGroup);

  for (let i = 0; i < 12; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = 0.8 + Math.random() * 1.6;

    const position = new THREE.Vector3(
      radius * 1.008 * Math.sin(phi) * Math.cos(theta),
      radius * 1.008 * Math.cos(phi),
      radius * 1.008 * Math.sin(phi) * Math.sin(theta)
    );

    const house = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.09, 0.1),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0xf2c47a : 0xe7e9f4,
        roughness: 0.8
      })
    );

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.09, 4),
      new THREE.MeshStandardMaterial({ color: 0x9d493e })
    );

    roof.position.y = 0.085;
    roof.rotation.y = Math.PI / 4;

    house.add(body, roof);
    house.position.copy(position);
    house.lookAt(position.clone().multiplyScalar(2));
    houseGroup.add(house);
  }

  planetGroup.position.set(0, -0.4, 0);
  planetGroup.scale.setScalar(1);

  let mode = 'day';
  let destroyed = false;

  function setMode(value) {
    if (destroyed) return;

    mode = value;

    if (mode === 'night') {
      sunLight.intensity = 0.35;
      ambient.intensity = 0.18;
      atmosphere.material.opacity = 0.2;
    } else {
      sunLight.intensity = 3;
      ambient.intensity = 0.5;
      atmosphere.material.opacity = 0.12;
    }
  }

  function update(delta) {
    if (destroyed) return;

    planetGroup.rotation.y += delta * 0.12;
    cloudGroup.rotation.y -= delta * 0.2;
    houseGroup.rotation.y = planetGroup.rotation.y;
  }

  function destroy() {
    destroyed = true;
    return {
      group: planetGroup,
      radius,
      scene,
      update
    };
  }

  return {
    group: planetGroup,
    radius,
    setMode,
    update,
    destroy
  };
}
