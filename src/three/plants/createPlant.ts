import * as THREE from 'three';
import { createLeaf, updateLeaf } from './vendor/createLeaf.js';
import {
  createFlower,
  setFlowerColor as applyFlowerColor,
  updateFlower,
  updateFlowerGrowth,
} from './vendor/createFlower.js';
import { smoothstep } from './utils/smoothStep.js';

export type PlantPartId = 'roots' | 'stem' | 'leaf' | 'flower';

function tagPlantPart(obj: THREE.Object3D, part: PlantPartId) {
  obj.traverse((child) => {
    child.userData.plantPart = part;
  });
}

function createStem(height = 1.55): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.04, height * 0.28, 0.02),
    new THREE.Vector3(-0.035, height * 0.62, -0.015),
    new THREE.Vector3(0.02, height, 0),
  ]);

  const geometry = new THREE.TubeGeometry(curve, 32, 0.038, 12, false);
  const material = new THREE.MeshStandardMaterial({
    color: 0x3b8a34,
    roughness: 0.78,
    metalness: 0.0,
  });

  const stem = new THREE.Mesh(geometry, material);
  stem.castShadow = true;
  stem.receiveShadow = true;
  tagPlantPart(stem, 'stem');
  return stem;
}

/** Akar permukaan dan benih organik yang tumbuh lebih dahulu (sesuai Bab 4 IPAS) */
function createSeedAndRoots(): THREE.Group {
  const rootGroup = new THREE.Group();

  const seedMat = new THREE.MeshStandardMaterial({
    color: 0x6b4423,
    roughness: 0.72,
    metalness: 0.04,
  });
  const seedMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), seedMat);
  seedMesh.scale.set(1.25, 0.78, 0.9);
  seedMesh.position.set(0, 0.03, 0);
  seedMesh.castShadow = true;
  rootGroup.add(seedMesh);

  const rootMat = new THREE.MeshStandardMaterial({
    color: 0xb6956c,
    roughness: 0.88,
    metalness: 0.0,
  });

  const angles = [0.2, 1.45, 2.7, 3.9, 5.1];
  angles.forEach((ang, idx) => {
    const len = 0.32 + (idx % 3) * 0.09;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(Math.cos(ang) * len * 0.5, 0.04, Math.sin(ang) * len * 0.5),
      new THREE.Vector3(Math.cos(ang + 0.18) * len, -0.02, Math.sin(ang + 0.18) * len),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.019, 8, false), rootMat);
    mesh.castShadow = true;
    rootGroup.add(mesh);
  });

  tagPlantPart(rootGroup, 'roots');
  return rootGroup;
}

export interface PlantInstance {
  group: THREE.Group;
  species: 'orchid' | 'tomato' | 'papaya';
  anchors: Record<PlantPartId, [number, number, number]>;
  setGrowth: (growth: number) => void;
  setFlowerColor?: (color: number) => void;
  update: (params: {
    deltaTime: number;
    elapsedTime: number;
    autoGrow: boolean;
    growthSpeed: number;
    cursorPosition: THREE.Vector3 | null;
    rainAmount: number;
    stormWind: number;
    isNight: boolean;
    droughtAmount?: number;
  }) => number;
  getGrowth: () => number;
}

export function createAdaptedPlant(
  position: THREE.Vector3,
  options: { flowerColor?: number; scale?: number } = {},
): PlantInstance {
  const { flowerColor = 0xf472b6, scale = 1.45 } = options;

  const group = new THREE.Group();
  group.position.copy(position);
  group.position.y += 0.06;
  group.scale.setScalar(scale);

  const windMovement = new THREE.Group();
  group.add(windMovement);

  const roots = createSeedAndRoots();
  windMovement.add(roots);

  const stem = createStem(1.52);
  stem.scale.set(1, 0.01, 1);
  windMovement.add(stem);

  const leafConfigs = [
    {
      color: 0x3b8c3b,
      length: 1.25,
      maxWidth: 0.34,
      pos: [0, 0.06, 0] as [number, number, number],
      rot: [1.6, -1, 1.2] as [number, number, number],
      baseScale: new THREE.Vector3(1.2, 1.2, 1.2),
    },
    {
      color: 0x489a44,
      length: 1.18,
      maxWidth: 0.32,
      pos: [0.07, 0.11, 0.01] as [number, number, number],
      rot: [1.5, 0.8, -1.2] as [number, number, number],
      baseScale: new THREE.Vector3(1.12, 1.12, 1.12),
    },
    {
      color: 0x4fa34a,
      length: 1.05,
      maxWidth: 0.29,
      pos: [0, 0.4, 0] as [number, number, number],
      rot: [0.7, -0.2, 0.5] as [number, number, number],
      baseScale: new THREE.Vector3(0.95, 0.95, 0.95),
    },
    {
      color: 0x5ea952,
      length: 0.95,
      maxWidth: 0.26,
      pos: [0, 0.25, 0] as [number, number, number],
      rot: [-0.5, -3, 3] as [number, number, number],
      baseScale: new THREE.Vector3(0.85, 0.85, 0.85),
    },
  ];

  const leaves = leafConfigs.map((cfg) => {
    const leaf = createLeaf({
      color: cfg.color,
      length: cfg.length,
      maxWidth: cfg.maxWidth,
      windStrength: 0.07,
      windSpeed: 0.9,
      interactionRadius: 0.45,
      interactionStrength: 0.32,
    });
    leaf.position.set(...cfg.pos);
    leaf.rotation.set(...cfg.rot);
    tagPlantPart(leaf, 'leaf');
    windMovement.add(leaf);
    return leaf;
  });

  const flower = createFlower({
    petalColor: flowerColor,
    sepalColor: flowerColor,
    throatColor: 0xffd35a,
  });
  flower.position.set(0.03, 1.52, 0.02);
  flower.rotation.set(-0.18, 0.15, 0.05);
  tagPlantPart(flower, 'flower');
  windMovement.add(flower);

  const baseWindRotation = windMovement.rotation.clone();
  const baseStemRotation = stem.rotation.clone();
  const baseLeafRotations = leaves.map((l) => l.rotation.clone());
  const windPhase = Math.random() * Math.PI * 2;
  let currentGrowth = 0.72;

  function setGrowth(growth: number) {
    currentGrowth = THREE.MathUtils.clamp(growth, 0, 1);
    const g = currentGrowth;

    // Akar berkembang sejak awal benih (0.0 .. 0.35)
    const rootGrow = THREE.MathUtils.lerp(0.35, 1.0, smoothstep(0.0, 0.35, g));
    roots.scale.setScalar(rootGrow);

    // Batang tumbuh dari g = 0.08 sampai 0.58
    const stemGrowth = smoothstep(0.06, 0.56, g);
    stem.visible = g > 0.05;
    stem.scale.y = Math.max(0.01, stemGrowth);
    stem.rotation.z = baseStemRotation.z + Math.sin(g * Math.PI) * 0.025;
    stem.rotation.x = baseStemRotation.x;

    // 4 Daun tumbuh bertahap
    const leafGrowths = [
      smoothstep(0.2, 0.5, g),
      smoothstep(0.32, 0.65, g),
      smoothstep(0.48, 0.8, g),
      smoothstep(0.62, 0.9, g),
    ];

    leaves.forEach((leaf, idx) => {
      const lg = leafGrowths[idx];
      leaf.visible = lg > 0.02;
      const bs = leafConfigs[idx].baseScale;
      leaf.scale.set(
        bs.x * Math.max(0.01, lg),
        bs.y * Math.max(0.01, lg),
        bs.z * Math.max(0.01, lg),
      );
      const fr = baseLeafRotations[idx];
      leaf.rotation.x = fr.x + (1.0 - lg) * 0.45;
      leaf.rotation.y = fr.y;
      leaf.rotation.z = fr.z * lg;
    });

    // Bunga mekar pada tahap akhir (0.68 .. 1.0)
    const flowerGrowth = smoothstep(0.68, 1.0, g);
    flower.visible = flowerGrowth > 0.01;
    if (flowerGrowth > 0.01) {
      flower.scale.setScalar(THREE.MathUtils.lerp(0.4, 1.0, flowerGrowth));
      updateFlowerGrowth(flower, flowerGrowth);
    } else {
      flower.scale.setScalar(0.01);
      updateFlowerGrowth(flower, 0);
    }
  }

  setGrowth(currentGrowth);

  function update({
    deltaTime,
    elapsedTime,
    autoGrow,
    growthSpeed,
    cursorPosition,
    rainAmount,
    stormWind,
    isNight,
    droughtAmount = 0,
  }: {
    deltaTime: number;
    elapsedTime: number;
    autoGrow: boolean;
    growthSpeed: number;
    cursorPosition: THREE.Vector3 | null;
    rainAmount: number;
    stormWind: number;
    isNight: boolean;
    droughtAmount?: number;
  }): number {
    if (autoGrow && currentGrowth < 1 && growthSpeed > 0) {
      setGrowth(currentGrowth + deltaTime * 0.075 * growthSpeed);
    }

    const windAmount = stormWind > 0.25 ? 0.068 * stormWind : 0.012;
    const windSpeed = stormWind > 0.25 ? 2.4 : 0.85;
    const growthMask = Math.max(0.15, currentGrowth);

    const swayZ = Math.sin(elapsedTime * windSpeed + windPhase) * windAmount * growthMask;
    const swayX =
      Math.sin(elapsedTime * windSpeed * 0.72 + windPhase * 1.4) *
      windAmount *
      0.45 *
      growthMask;

    windMovement.rotation.z = baseWindRotation.z + swayZ;
    windMovement.rotation.x = baseWindRotation.x + swayX + droughtAmount * 0.09 * growthMask;

    // Bug PlantSim asli diperbaiki: sertakan argumen stormWind, isNight, & droughtAmount
    for (const leaf of leaves) {
      updateLeaf(
        leaf,
        elapsedTime,
        cursorPosition,
        [],
        rainAmount,
        0,
        stormWind,
        isNight,
        droughtAmount,
      );
    }

    updateFlower(flower, elapsedTime, cursorPosition, [], 0, isNight);
    return currentGrowth;
  }

  group.traverse((child) => {
    child.userData.plantSpecies = 'orchid';
  });

  return {
    group,
    species: 'orchid',
    anchors: {
      roots: [0.18, 0.09, 0.18],
      stem: [0.05, 0.72, 0.05],
      leaf: [-0.55, 0.56, 0.24],
      flower: [0.04, 1.56, 0.12],
    },
    setGrowth,
    setFlowerColor: (nextColor: number) => applyFlowerColor(flower, nextColor),
    update,
    getGrowth: () => currentGrowth,
  };
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}
