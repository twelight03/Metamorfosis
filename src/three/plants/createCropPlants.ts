import * as THREE from 'three';
import { smoothstep } from './utils/smoothStep.js';
import type { PlantInstance, PlantPartId } from './createPlant';

function tagPart(obj: THREE.Object3D, part: PlantPartId) {
  obj.traverse((child) => {
    child.userData.plantPart = part;
  });
}

function createRootsCluster(seedColor = 0x4b3621): THREE.Group {
  const g = new THREE.Group();
  const seed = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 10),
    new THREE.MeshStandardMaterial({ color: seedColor, roughness: 0.72 }),
  );
  seed.scale.set(1.2, 0.78, 0.9);
  seed.position.set(0, 0.03, 0);
  seed.castShadow = true;
  g.add(seed);

  const rootMat = new THREE.MeshStandardMaterial({ color: 0xb6956c, roughness: 0.88 });
  [0.15, 1.35, 2.55, 3.8, 5.05].forEach((ang, idx) => {
    const len = 0.32 + (idx % 3) * 0.08;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(Math.cos(ang) * len * 0.5, 0.04, Math.sin(ang) * len * 0.5),
      new THREE.Vector3(Math.cos(ang + 0.2) * len, -0.02, Math.sin(ang + 0.2) * len),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.018, 8, false), rootMat);
    mesh.castShadow = true;
    g.add(mesh);
  });

  tagPart(g, 'roots');
  return g;
}

/**
 * Tanaman Tomat Prosedural (Bab 4 IPAS hlm. 82):
 * Biji → Akar & Batang → Daun Majemuk → Bunga Kuning → Buah Tomat (hijau matang menjadi merah mengilap).
 */
export function createTomatoPlant(
  position: THREE.Vector3,
  options: { scale?: number } = {},
): PlantInstance {
  const { scale = 1.45 } = options;
  const group = new THREE.Group();
  group.position.copy(position);
  group.position.y += 0.05;
  group.scale.setScalar(scale);

  const windMovement = new THREE.Group();
  group.add(windMovement);

  const roots = createRootsCluster(0x9c7b4c);
  windMovement.add(roots);

  // Batang utama melengkung alami
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 0.48, 0.03),
    new THREE.Vector3(-0.04, 1.05, -0.02),
    new THREE.Vector3(0.03, 1.62, 0.01),
  ]);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7d31, roughness: 0.78 });
  const stem = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 28, 0.045, 10, false), stemMat);
  stem.castShadow = true;
  stem.receiveShadow = true;
  tagPart(stem, 'stem');
  windMovement.add(stem);

  // Cabang daun majemuk bergerigi
  const leafMat = new THREE.MeshPhysicalMaterial({
    color: 0x2f8532,
    roughness: 0.45,
    clearcoat: 0.25,
    side: THREE.DoubleSide,
  });

  const leafletShape = new THREE.Shape();
  leafletShape.moveTo(0, 0);
  leafletShape.quadraticCurveTo(0.12, 0.09, 0.24, 0.04);
  leafletShape.quadraticCurveTo(0.32, 0.0, 0.24, -0.04);
  leafletShape.quadraticCurveTo(0.12, -0.09, 0, 0);
  const leafletGeo = new THREE.ShapeGeometry(leafletShape, 10);

  const branchSpecs: { y: number; yaw: number; pitch: number; len: number }[] = [
    { y: 0.42, yaw: 0.3, pitch: 0.45, len: 0.58 },
    { y: 0.68, yaw: 2.35, pitch: 0.4, len: 0.62 },
    { y: 0.94, yaw: 4.35, pitch: 0.36, len: 0.6 },
    { y: 1.18, yaw: 1.35, pitch: 0.32, len: 0.52 },
    { y: 1.38, yaw: 3.45, pitch: 0.28, len: 0.46 },
  ];

  const leafBranches: { group: THREE.Group; baseRot: THREE.Euler }[] = [];
  branchSpecs.forEach((b) => {
    const bg = new THREE.Group();
    bg.position.set(0, b.y, 0);
    bg.rotation.set(0, b.yaw, b.pitch);

    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(b.len * 0.5, 0.05, 0),
      new THREE.Vector3(b.len, -0.04, 0),
    ]);
    const twig = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 10, 0.015, 6, false), stemMat);
    twig.castShadow = true;
    bg.add(twig);

    // 5 helai daun majemuk per cabang
    [0.25, 0.52, 0.78].forEach((t) => {
      const x = b.len * t;
      for (const side of [1, -1]) {
        const lf = new THREE.Mesh(leafletGeo, leafMat);
        lf.position.set(x, 0.02, 0);
        lf.rotation.set(-Math.PI / 2 + side * 0.18, 0, side * 0.95);
        lf.scale.setScalar(0.85 + (1 - t) * 0.35);
        lf.castShadow = true;
        bg.add(lf);
      }
    });
    const tipLeaf = new THREE.Mesh(leafletGeo, leafMat);
    tipLeaf.position.set(b.len, -0.03, 0);
    tipLeaf.rotation.set(-Math.PI / 2, 0, 0);
    tipLeaf.castShadow = true;
    bg.add(tipLeaf);

    tagPart(bg, 'leaf');
    windMovement.add(bg);
    leafBranches.push({ group: bg, baseRot: bg.rotation.clone() });
  });

  // Bunga kuning kecil & gugusan buah tomat mengilap (hijau → merah)
  const flowerMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  const calyxMat = new THREE.MeshStandardMaterial({ color: 0x2d6a27, roughness: 0.7 });

  const tomatoSpots: [number, number, number][] = [
    [0.24, 0.86, 0.14],
    [-0.22, 1.05, 0.18],
    [0.14, 1.24, -0.22],
    [-0.18, 0.72, -0.18],
    [0.06, 1.48, 0.16],
  ];

  const blossoms: THREE.Group[] = [];
  const fruits: { group: THREE.Group; mat: THREE.MeshPhysicalMaterial; delay: number }[] = [];

  tomatoSpots.forEach(([x, y, z], idx) => {
    // Bunga kuning bintang 5 kelopak
    const fl = new THREE.Group();
    fl.position.set(x, y + 0.08, z);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 4), flowerMat);
      pet.position.set(Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045);
      pet.rotation.z = -Math.PI / 2;
      pet.rotation.y = -a;
      fl.add(pet);
    }
    tagPart(fl, 'flower');
    windMovement.add(fl);
    blossoms.push(fl);

    // Buah tomat bulat sedikit pepat dengan clearcoat mengilap
    const fg = new THREE.Group();
    fg.position.set(x, y, z);

    const fruitMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4d9a2a'),
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    });
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 16), fruitMat);
    berry.scale.set(1.06, 0.9, 1.06);
    berry.castShadow = true;
    berry.receiveShadow = true;
    fg.add(berry);

    // Kelopak hijau di atas buah tomat
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const sep = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 4), calyxMat);
      sep.position.set(Math.cos(a) * 0.04, 0.125, Math.sin(a) * 0.04);
      sep.rotation.z = -1.1;
      sep.rotation.y = -a;
      fg.add(sep);
    }

    tagPart(fg, 'flower');
    windMovement.add(fg);
    fruits.push({ group: fg, mat: fruitMat, delay: idx * 0.035 });
  });

  const baseWindRot = windMovement.rotation.clone();
  const windPhase = Math.random() * Math.PI * 2;
  const greenColor = new THREE.Color('#4d9a2a');
  const orangeColor = new THREE.Color('#ea580c');
  const redColor = new THREE.Color('#dc2626');
  const tomatoLeafTarget = new THREE.Color();
  let currentGrowth = 0.82;

  function setGrowth(growth: number) {
    currentGrowth = THREE.MathUtils.clamp(growth, 0, 1);
    const g = currentGrowth;

    roots.scale.setScalar(THREE.MathUtils.lerp(0.35, 1.0, smoothstep(0.0, 0.32, g)));

    const stemG = smoothstep(0.06, 0.56, g);
    stem.visible = g > 0.05;
    stem.scale.set(1, Math.max(0.01, stemG), 1);

    leafBranches.forEach((b, i) => {
      const start = 0.16 + i * 0.09;
      const lg = smoothstep(start, start + 0.32, g);
      b.group.visible = lg > 0.02;
      b.group.scale.setScalar(Math.max(0.01, lg));
      b.group.rotation.z = b.baseRot.z + (1 - lg) * 0.55;
    });

    const blossomG = smoothstep(0.55, 0.78, g);
    blossoms.forEach((fl) => {
      const fade = 1 - smoothstep(0.84, 0.98, g) * 0.65;
      fl.visible = blossomG > 0.02;
      fl.scale.setScalar(Math.max(0.01, blossomG * fade));
    });

    fruits.forEach(({ group: fg, mat, delay }) => {
      const fgSize = smoothstep(0.66 + delay, 0.94 + delay * 0.4, g);
      fg.visible = fgSize > 0.02;
      fg.scale.setScalar(Math.max(0.01, fgSize));

      // Perubahan warna tomat hijau → oranye → merah matang (sesuai Buku IPAS hlm. 82)
      const ripen = smoothstep(0.75 + delay, 0.98, g);
      if (ripen < 0.5) {
        mat.color.copy(greenColor).lerp(orangeColor, ripen * 2);
      } else {
        mat.color.copy(orangeColor).lerp(redColor, (ripen - 0.5) * 2);
      }
    });
  }

  setGrowth(currentGrowth);

  function update({
    deltaTime,
    elapsedTime,
    autoGrow,
    growthSpeed,
    stormWind,
    isNight,
    droughtAmount = 0,
  }: Parameters<PlantInstance['update']>[0]): number {
    if (autoGrow && currentGrowth < 1 && growthSpeed > 0) {
      setGrowth(currentGrowth + deltaTime * 0.075 * growthSpeed);
    }

    const windAmp = stormWind > 0.25 ? 0.065 * stormWind : 0.014;
    const windSpd = stormWind > 0.25 ? 2.3 : 0.9;
    const mask = Math.max(0.15, currentGrowth);

    windMovement.rotation.z = baseWindRot.z + Math.sin(elapsedTime * windSpd + windPhase) * windAmp * mask;
    windMovement.rotation.x =
      baseWindRot.x +
      Math.sin(elapsedTime * windSpd * 0.7 + windPhase) * windAmp * 0.45 * mask +
      droughtAmount * 0.08 * mask;

    tomatoLeafTarget.setHex(isNight ? 0x1e4d23 : droughtAmount > 0.5 ? 0x7a8032 : 0x2f8532);
    leafMat.color.lerp(tomatoLeafTarget, 0.08);
    return currentGrowth;
  }

  group.traverse((child) => {
    child.userData.plantSpecies = 'tomato';
  });

  return {
    group,
    species: 'tomato',
    anchors: {
      roots: [0.18, 0.09, 0.16],
      stem: [0.05, 0.72, 0.05],
      leaf: [-0.46, 0.94, 0.22],
      flower: [0.24, 1.06, 0.18],
    },
    setGrowth,
    update,
    getGrowth: () => currentGrowth,
  };
}

function createPapayaBarkTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#6c7a52';
  ctx.fillRect(0, 0, 128, 256);

  // Cincin ruas khas batang pohon pepaya
  for (let y = 12; y < 256; y += 20) {
    ctx.fillStyle = 'rgba(54, 62, 40, 0.45)';
    ctx.fillRect(0, y, 128, 4);
    ctx.fillStyle = 'rgba(136, 152, 102, 0.35)';
    ctx.fillRect(0, y + 4, 128, 3);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Tanaman Pepaya Prosedural (Bab 4 IPAS hlm. 83):
 * Biji hitam → Kecambah → Batang tinggi beruas → Mahkota daun lebar menjari → Bunga & Buah Pepaya (hijau → kuning-oranye).
 */
export function createPapayaPlant(
  position: THREE.Vector3,
  options: { scale?: number } = {},
): PlantInstance {
  const { scale = 1.38 } = options;
  const group = new THREE.Group();
  group.position.copy(position);
  group.position.y += 0.05;
  group.scale.setScalar(scale);

  const windMovement = new THREE.Group();
  group.add(windMovement);

  const roots = createRootsCluster(0x1f2937);
  windMovement.add(roots);

  // Batang pohon pepaya lurus agak meruncing beruas
  const barkTex = createPapayaBarkTexture();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: 0xffffff,
    roughness: 0.86,
  });
  const trunkGeo = new THREE.CylinderGeometry(0.085, 0.145, 1.65, 18, 8);
  trunkGeo.translate(0, 0.825, 0);
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tagPart(trunk, 'stem');
  windMovement.add(trunk);

  // Mahkota daun lebar menjari khas pepaya
  const crown = new THREE.Group();
  crown.position.set(0, 1.58, 0);
  windMovement.add(crown);

  const petioleMat = new THREE.MeshStandardMaterial({ color: 0x5c9c3d, roughness: 0.72 });
  const leafMat = new THREE.MeshPhysicalMaterial({
    color: 0x2d8636,
    roughness: 0.4,
    clearcoat: 0.32,
    side: THREE.DoubleSide,
  });

  // Geometri daun menjari 5 lobus
  const palmShape = new THREE.Shape();
  palmShape.moveTo(0, 0);
  const lobes = [-1.15, -0.58, 0, 0.58, 1.15];
  lobes.forEach((ang, idx) => {
    const r = idx === 2 ? 0.52 : idx === 1 || idx === 3 ? 0.44 : 0.32;
    const midA = ang - 0.18;
    const tipX = Math.cos(ang) * r;
    const tipY = Math.sin(ang) * r;
    palmShape.quadraticCurveTo(Math.cos(midA) * r * 0.55, Math.sin(midA) * r * 0.55, tipX, tipY);
    if (idx < lobes.length - 1) {
      const notchA = (ang + lobes[idx + 1]) * 0.5;
      palmShape.lineTo(Math.cos(notchA) * 0.16, Math.sin(notchA) * 0.16);
    }
  });
  palmShape.closePath();
  const palmGeo = new THREE.ShapeGeometry(palmShape, 8);

  const fronds: { group: THREE.Group; basePitch: number }[] = [];
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const yaw = (i / frondCount) * Math.PI * 2;
    const pitch = i % 2 === 0 ? 0.35 : 0.62;
    const fg = new THREE.Group();
    fg.rotation.set(0, yaw, pitch);

    const petCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.32, 0.16, 0),
      new THREE.Vector3(0.62, 0.08, 0),
    ]);
    const pet = new THREE.Mesh(new THREE.TubeGeometry(petCurve, 12, 0.018, 7, false), petioleMat);
    pet.castShadow = true;
    fg.add(pet);

    const blade = new THREE.Mesh(palmGeo, leafMat);
    blade.position.set(0.6, 0.08, 0);
    blade.rotation.set(-Math.PI / 2, 0, 0);
    blade.castShadow = true;
    fg.add(blade);

    tagPart(fg, 'leaf');
    crown.add(fg);
    fronds.push({ group: fg, basePitch: pitch });
  }

  // Buah pepaya lonjong (LatheGeometry) bergerombol di bawah mahkota daun
  const papayaProfile = [
    new THREE.Vector2(0.001, -0.22),
    new THREE.Vector2(0.085, -0.18),
    new THREE.Vector2(0.125, -0.05),
    new THREE.Vector2(0.105, 0.1),
    new THREE.Vector2(0.055, 0.19),
    new THREE.Vector2(0.015, 0.24),
  ];
  const papayaGeo = new THREE.LatheGeometry(papayaProfile, 20);
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });

  const fruits: { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; delay: number }[] = [];
  const blossoms: THREE.Mesh[] = [];

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const yOff = -0.16 - (i % 2) * 0.18;
    const r = 0.18;

    const bl = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.08, 5), blossomMat);
    bl.position.set(Math.cos(ang) * (r + 0.04), yOff + 0.14, Math.sin(ang) * (r + 0.04));
    bl.rotation.z = Math.PI * 0.35;
    bl.rotation.y = -ang;
    tagPart(bl, 'flower');
    crown.add(bl);
    blossoms.push(bl);

    const fMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3f8a34'),
      roughness: 0.24,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    });
    const fruit = new THREE.Mesh(papayaGeo, fMat);
    fruit.position.set(Math.cos(ang) * r, yOff, Math.sin(ang) * r);
    fruit.rotation.z = Math.cos(ang) * 0.22;
    fruit.rotation.x = -Math.sin(ang) * 0.22;
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    tagPart(fruit, 'flower');
    crown.add(fruit);
    fruits.push({ mesh: fruit, mat: fMat, delay: i * 0.03 });
  }

  const baseWindRot = windMovement.rotation.clone();
  const windPhase = Math.random() * Math.PI * 2;
  const unripe = new THREE.Color('#3f8a34');
  const ripening = new THREE.Color('#eab308');
  const ripeOrange = new THREE.Color('#f97316');
  const papayaLeafTarget = new THREE.Color();
  let currentGrowth = 0.84;

  function setGrowth(growth: number) {
    currentGrowth = THREE.MathUtils.clamp(growth, 0, 1);
    const g = currentGrowth;

    roots.scale.setScalar(THREE.MathUtils.lerp(0.35, 1.0, smoothstep(0.0, 0.3, g)));

    const trunkG = smoothstep(0.06, 0.62, g);
    trunk.visible = g > 0.05;
    trunk.scale.set(
      THREE.MathUtils.lerp(0.45, 1, trunkG),
      Math.max(0.01, trunkG),
      THREE.MathUtils.lerp(0.45, 1, trunkG),
    );
    crown.position.y = Math.max(0.12, trunkG * 1.58);

    fronds.forEach((f, idx) => {
      const lg = smoothstep(0.18 + idx * 0.04, 0.58 + idx * 0.04, g);
      f.group.visible = lg > 0.02;
      f.group.scale.setScalar(Math.max(0.01, lg));
      f.group.rotation.z = f.basePitch + (1 - lg) * 0.65;
    });

    const blG = smoothstep(0.55, 0.76, g);
    blossoms.forEach((b) => {
      b.visible = blG > 0.02;
      b.scale.setScalar(Math.max(0.01, blG));
    });

    fruits.forEach(({ mesh, mat, delay }) => {
      const fg = smoothstep(0.66 + delay, 0.95, g);
      mesh.visible = fg > 0.02;
      mesh.scale.setScalar(Math.max(0.01, fg));

      // Buah pepaya matang: hijau → kuning → oranye (Buku IPAS hlm. 83)
      const ripen = smoothstep(0.76 + delay, 0.99, g);
      if (ripen < 0.5) {
        mat.color.copy(unripe).lerp(ripening, ripen * 2);
      } else {
        mat.color.copy(ripening).lerp(ripeOrange, (ripen - 0.5) * 2);
      }
    });
  }

  setGrowth(currentGrowth);

  function update({
    deltaTime,
    elapsedTime,
    autoGrow,
    growthSpeed,
    stormWind,
    isNight,
    droughtAmount = 0,
  }: Parameters<PlantInstance['update']>[0]): number {
    if (autoGrow && currentGrowth < 1 && growthSpeed > 0) {
      setGrowth(currentGrowth + deltaTime * 0.075 * growthSpeed);
    }

    const windAmp = stormWind > 0.25 ? 0.06 * stormWind : 0.012;
    const windSpd = stormWind > 0.25 ? 2.2 : 0.8;
    const mask = Math.max(0.15, currentGrowth);

    windMovement.rotation.z = baseWindRot.z + Math.sin(elapsedTime * windSpd + windPhase) * windAmp * mask;
    windMovement.rotation.x =
      baseWindRot.x +
      Math.sin(elapsedTime * windSpd * 0.75 + windPhase) * windAmp * 0.4 * mask +
      droughtAmount * 0.07 * mask;

    const targetLeafHex = isNight ? 0x1a4a22 : droughtAmount > 0.5 ? 0x7b7f30 : 0x2d8636;
    papayaLeafTarget.setHex(targetLeafHex);
    leafMat.color.lerp(papayaLeafTarget, 0.08);
    return currentGrowth;
  }

  group.traverse((child) => {
    child.userData.plantSpecies = 'papaya';
  });

  return {
    group,
    species: 'papaya',
    anchors: {
      roots: [0.2, 0.09, 0.18],
      stem: [0.12, 0.85, 0.08],
      leaf: [-0.62, 1.62, 0.22],
      flower: [0.22, 1.38, 0.22],
    },
    setGrowth,
    update,
    getGrowth: () => currentGrowth,
  };
}
