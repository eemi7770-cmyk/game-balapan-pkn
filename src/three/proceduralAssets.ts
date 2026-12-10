import * as THREE from 'three';

export interface KartParts {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  frontWheelPivots: THREE.Object3D[];
  flames: THREE.Mesh[];
  bodyGroup: THREE.Group;
}

export function createRoadTexture(roadHex: number, kerbA: number, kerbB: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const roadColor = new THREE.Color(roadHex);
  ctx.fillStyle = `#${roadColor.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 3, 3);
  }

  // Kerbs left & right
  const cA = `#${new THREE.Color(kerbA).getHexString()}`;
  const cB = `#${new THREE.Color(kerbB).getHexString()}`;
  const kerbW = 34;
  const segments = 4;
  const segH = 512 / segments;
  for (let i = 0; i < segments; i++) {
    ctx.fillStyle = i % 2 === 0 ? cA : cB;
    ctx.fillRect(0, i * segH, kerbW, segH);
    ctx.fillRect(512 - kerbW, i * segH, kerbW, segH);
  }

  // Crisp white edge lines
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(kerbW + 8, 0, 10, 512);
  ctx.fillRect(512 - kerbW - 18, 0, 10, 512);

  // Dashed lane lines (3 lanes)
  ctx.fillStyle = '#FDE047';
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(178, y, 10, 74);
    ctx.fillRect(324, y, 10, 74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 70);
  return tex;
}

export function createGrassTexture(grassHex: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(grassHex);
  const lighter = base.clone().offsetHSL(0.01, 0.04, 0.06);
  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = `#${lighter.getHexString()}`;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      if ((x / 32 + y / 32) % 2 === 0) {
        ctx.fillRect(x, y, 32, 32);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 110);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.65)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.28)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createBannerTexture(title: string, subtitle: string, bgHex: string, textHex = '#FFFFFF'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);

  // Border frame
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 150);

  // Corner star accents
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(44, 80, 16, 0, Math.PI * 2);
  ctx.arc(468, 80, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Fredoka, sans-serif';
  ctx.fillText(title, 256, 74);
  ctx.font = 'bold 26px Plus Jakarta Sans, sans-serif';
  ctx.fillText(subtitle, 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCheckeredTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const size = 32;
  for (let y = 0; y < 128; y += size) {
    for (let x = 0; x < 512; x += size) {
      const dark = (x / size + y / size) % 2 === 0;
      ctx.fillStyle = dark ? '#1E293B' : '#FFFFFF';
      ctx.fillRect(x, y, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildKartMesh(
  primaryHex: number,
  trimHex: number,
  shadowTex: THREE.CanvasTexture,
  skinTone = 0xf1b98e,
): KartParts {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Soft contact shadow directly on ground
  const shadowGeo = new THREE.PlaneGeometry(3.2, 4.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  // Materials with calibrated roughness/metalness variation
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: primaryHex,
    roughness: 0.25,
    metalness: 0.15,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    roughness: 0.35,
    metalness: 0.2,
  });
  const darkPlasticMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.7,
    metalness: 0.1,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });

  // 1. Sculpted rounded kart chassis (ExtrudeGeometry)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.82, -1.35);
  hullShape.lineTo(0.82, -1.35);
  hullShape.quadraticCurveTo(0.95, -0.4, 0.72, 0.85);
  hullShape.quadraticCurveTo(0.55, 1.45, 0, 1.52);
  hullShape.quadraticCurveTo(-0.55, 1.45, -0.72, 0.85);
  hullShape.quadraticCurveTo(-0.95, -0.4, -0.82, -1.35);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.rotateY(Math.PI); // Nose faces -Z
  const hullMesh = new THREE.Mesh(hullGeo, paintMat);
  hullMesh.position.y = 0.34;
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  bodyGroup.add(hullMesh);

  // 2. Front nose bumper & stripe
  const bumperGeo = new THREE.BoxGeometry(1.5, 0.24, 0.35);
  const bumper = new THREE.Mesh(bumperGeo, trimMat);
  bumper.position.set(0, 0.42, -1.52);
  bumper.castShadow = true;
  bodyGroup.add(bumper);

  // 3. Cute cartoon headlights
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const hlGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16);
  hlGeo.rotateX(Math.PI / 2);
  [-0.5, 0.5].forEach((x) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(x, 0.58, -1.36);
    bodyGroup.add(hl);
  });

  // 4. Seat & Steering Wheel
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.55, 0.2), darkPlasticMat);
  seatBack.position.set(0, 0.88, 0.38);
  seatBack.rotation.x = -0.2;
  bodyGroup.add(seatBack);

  const steerRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 20), darkPlasticMat);
  steerRing.position.set(0, 0.94, -0.58);
  steerRing.rotation.x = Math.PI / 3;
  bodyGroup.add(steerRing);

  // 5. Rear Spoiler Wing
  const wingStandGeo = new THREE.BoxGeometry(0.1, 0.44, 0.22);
  [-0.52, 0.52].forEach((x) => {
    const stand = new THREE.Mesh(wingStandGeo, darkPlasticMat);
    stand.position.set(x, 0.95, 1.18);
    stand.castShadow = true;
    bodyGroup.add(stand);
  });
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 0.4), trimMat);
  wingBlade.position.set(0, 1.2, 1.24);
  wingBlade.rotation.x = 0.16;
  wingBlade.castShadow = true;
  bodyGroup.add(wingBlade);

  // 6. Twin Exhausts + Turbo Flame Cones
  const pipeGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.45, 14);
  pipeGeo.rotateX(Math.PI / 2);
  const flameGeo = new THREE.ConeGeometry(0.14, 0.65, 12);
  flameGeo.rotateX(Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
  const flames: THREE.Mesh[] = [];

  [-0.36, 0.36].forEach((x) => {
    const pipe = new THREE.Mesh(pipeGeo, metalMat);
    pipe.position.set(x, 0.52, 1.38);
    bodyGroup.add(pipe);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(x, 0.52, 1.85);
    flame.visible = false;
    bodyGroup.add(flame);
    flames.push(flame);
  });

  // 7. Cartoon Driver Character (Torso, Head, Helmet, Goggles)
  const driver = new THREE.Group();
  driver.position.set(0, 0.72, 0.02);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.34, 6, 12), paintMat);
  torso.position.y = 0.28;
  torso.castShadow = true;
  driver.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 16),
    new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.55 }),
  );
  head.position.y = 0.76;
  driver.add(head);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
    paintMat,
  );
  helmet.position.y = 0.8;
  helmet.rotation.x = -0.15;
  helmet.castShadow = true;
  driver.add(helmet);

  const helmetStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.72), trimMat);
  helmetStripe.position.set(0, 1.08, 0.02);
  driver.add(helmetStripe);

  const goggles = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.16, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.5 }),
  );
  goggles.position.set(0, 0.94, -0.32);
  driver.add(goggles);

  bodyGroup.add(driver);

  // 8. 4 Chunky Wheels (Front wheels inside steering pivots)
  const wheels: THREE.Object3D[] = [];
  const frontWheelPivots: THREE.Object3D[] = [];

  const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.34, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.36, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPositions: [number, number, number, boolean][] = [
    [-0.98, 0.38, -0.92, true],
    [0.98, 0.38, -0.92, true],
    [-1.04, 0.42, 0.9, false],
    [1.04, 0.42, 0.9, false],
  ];

  wheelPositions.forEach(([x, y, z, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const wheelSpinGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, darkPlasticMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, metalMat);
    if (!isFront) {
      wheelSpinGroup.scale.set(1.12, 1.12, 1.12);
    }
    wheelSpinGroup.add(tire, rim);

    pivot.add(wheelSpinGroup);
    group.add(pivot);
    wheels.push(wheelSpinGroup);
    if (isFront) {
      frontWheelPivots.push(pivot);
    }
  });

  return { group, wheels, frontWheelPivots, flames, bodyGroup };
}

export function buildStarMesh(): THREE.Group {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  const outer = 0.72;
  const inner = 0.34;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.78,
  });

  const star = new THREE.Mesh(geo, mat);
  star.castShadow = true;
  group.add(star);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.05, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.65;
  group.add(ring);

  return group;
}

export function buildConeMesh(): THREE.Group {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.14, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
  );
  base.position.y = 0.07;
  base.castShadow = true;
  group.add(base);

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.15, 16),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 }),
  );
  cone.position.y = 0.7;
  cone.castShadow = true;
  group.add(cone);

  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.31, 0.26, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }),
  );
  stripe.position.y = 0.62;
  group.add(stripe);

  return group;
}

export function buildQuizGate(gateNumber: number, accentHex: number): THREE.Group {
  const group = new THREE.Group();

  const pillarMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.7 });

  // Left & Right Pillars (road width = 14 -> half = 7)
  [-7.4, 7.4].forEach((x) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.4), goldMat);
    base.position.set(x, 0.4, 0);
    base.castShadow = true;
    group.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 6.2, 16), pillarMat);
    col.position.set(x, 3.5, 0);
    col.castShadow = true;
    group.add(col);
  });

  // Top Banner Sign
  const bannerTex = createBannerTexture(
    `GERBANG KUIS ${gateNumber}`,
    'Jawab Benar = Mega Turbo!',
    '#0284C7',
    '#FFFFFF',
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(15.4, 2.3, 0.6),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.4 }),
  );
  sign.position.set(0, 6.2, 0);
  sign.castShadow = true;
  group.add(sign);

  // Translucent energy curtain
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(13.6, 5.1),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  curtain.position.set(0, 2.6, 0);
  group.add(curtain);

  return group;
}

export function buildFinishArch(): THREE.Group {
  const group = new THREE.Group();

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.8 });

  [-7.6, 7.6].forEach((x) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.6), goldMat);
    base.position.set(x, 0.5, 0);
    base.castShadow = true;
    group.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 7.2, 16), pillarMat);
    col.position.set(x, 4.1, 0);
    col.castShadow = true;
    group.add(col);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), goldMat);
    finial.position.set(x, 8.2, 0);
    group.add(finial);
  });

  const checkTex = createCheckeredTexture();
  const checkBar = new THREE.Mesh(
    new THREE.BoxGeometry(15.6, 1.8, 0.8),
    new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.45 }),
  );
  checkBar.position.set(0, 6.9, 0);
  group.add(checkBar);

  const bannerTex = createBannerTexture('GARIS FINIS JUARA!', 'Selamat Sampai Tujuan', '#DC2626', '#FEF08A');
  const titleSign = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 1.8, 0.7),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.35 }),
  );
  titleSign.position.set(0, 8.6, 0);
  group.add(titleSign);

  // Ground checkered finish strip
  const groundStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.2),
    new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.6 }),
  );
  groundStrip.rotation.x = -Math.PI / 2;
  groundStrip.position.y = 0.04;
  group.add(groundStrip);

  return group;
}

export function buildCartoonTree(variant: number): THREE.Group {
  const group = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const leafColors = [0x16a34a, 0x22c55e, 0x15803d];
  const leafMat = new THREE.MeshStandardMaterial({
    color: leafColors[variant % leafColors.length],
    roughness: 0.75,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 3.2, 8), trunkMat);
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  group.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), leafMat);
  canopy1.position.y = 4.0;
  canopy1.castShadow = true;
  group.add(canopy1);

  const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), leafMat);
  canopy2.position.set(0.65, 3.4, 0.4);
  group.add(canopy2);

  return group;
}

export function buildStartArch(): THREE.Group {
  const group = new THREE.Group();

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.7 });

  [-7.6, 7.6].forEach((x) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.4), goldMat);
    base.position.set(x, 0.4, 0);
    base.castShadow = true;
    group.add(base);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 6.2, 16), pillarMat);
    col.position.set(x, 3.5, 0);
    col.castShadow = true;
    group.add(col);
  });

  const bannerTex = createBannerTexture('GARIS START', 'Siap Melaju Juara Pancasila!', '#DC2626', '#FFFFFF');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(15.4, 2.1, 0.6),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.4 }),
  );
  sign.position.set(0, 6.2, 0);
  sign.castShadow = true;
  group.add(sign);

  const groundStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
  );
  groundStrip.rotation.x = -Math.PI / 2;
  groundStrip.position.y = 0.04;
  group.add(groundStrip);

  return group;
}

export function buildCartoonBuilding(variant: number): THREE.Group {
  const group = new THREE.Group();
  const wallPalette = [0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xdcfce7];
  const roofPalette = [0xdc2626, 0x0284c7, 0xd97706, 0x16a34a];
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallPalette[variant % wallPalette.length],
    roughness: 0.75,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: roofPalette[variant % roofPalette.length],
    roughness: 0.55,
  });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.2,
    metalness: 0.35,
  });

  const height = 5 + (variant % 3) * 2.2;
  const width = 4.6 + (variant % 2) * 1.4;
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, 4.4), wallMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.82, 2.2, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + 1.1;
  roof.castShadow = true;
  group.add(roof);

  // Front windows
  const rows = Math.floor(height / 2.3);
  for (let r = 0; r < rows; r++) {
    [-1.1, 1.1].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.14), windowMat);
      win.position.set(wx, 1.5 + r * 2.1, 2.22);
      group.add(win);
    });
  }

  return group;
}

export function buildFlagPole(): THREE.Group {
  const group = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.3 }),
  );
  pole.position.y = 2.3;
  group.add(pole);

  const redCloth = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.55, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }),
  );
  redCloth.position.set(0.95, 4.2, 0);
  group.add(redCloth);

  const whiteCloth = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.55, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
  );
  whiteCloth.position.set(0.95, 3.65, 0);
  group.add(whiteCloth);

  return group;
}
