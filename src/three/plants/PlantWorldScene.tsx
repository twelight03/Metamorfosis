import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../state/appStore';
import {
  TIME_OF_DAY_PRESETS,
  WEATHER_MODES,
  getSpeciesPartPopup,
  type PlantSpeciesId,
} from '../../data/plantsData';
import { playSeedDrop, playSoftClick } from '../../utils/audio';
import { createProceduralGround } from './createGround';
import {
  createAdaptedPlant,
  disposeObject3D,
  type PlantInstance,
  type PlantPartId,
} from './createPlant';
import { createPapayaPlant, createTomatoPlant } from './createCropPlants';
import { createGrass, animateGrass } from './vendor/createGrass.js';
import { createAirParticles, animateAirParticles } from './vendor/createAirParticles.js';
import { createRain } from './vendor/createRain.js';
import { createWetGround } from './vendor/createWetGround.js';
import { createStormController } from './vendor/createStormController.js';

interface FallingSeed {
  mesh: THREE.Mesh;
  velocityY: number;
  bounced: boolean;
  targetPos: THREE.Vector3;
  species: PlantSpeciesId;
  color: number;
}

interface TrackedExtraPlant {
  id: string;
  species: PlantSpeciesId;
  position: [number, number, number];
  scale: number;
  instance: PlantInstance;
}

const MAX_EXTRA_PLANTS = 8;
const RANDOM_SPECIES_POOL: PlantSpeciesId[] = ['orchid', 'tomato', 'papaya'];
const RANDOM_FLOWER_COLORS = [0xf472b6, 0xf97316, 0xa855f7, 0xfacc15, 0x38bdf8, 0xfb7185];

function buildPlantBySpecies(
  species: PlantSpeciesId,
  pos: THREE.Vector3,
  flowerColor: number,
  scale: number,
): PlantInstance {
  if (species === 'tomato') return createTomatoPlant(pos, { scale });
  if (species === 'papaya') return createPapayaPlant(pos, { scale });
  return createAdaptedPlant(pos, { flowerColor, scale });
}

function createGardenProps(): THREE.Group {
  const props = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#888b82',
    roughness: 0.82,
    metalness: 0.04,
  });
  const mossStoneMat = new THREE.MeshStandardMaterial({
    color: '#5f7d4c',
    roughness: 0.88,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#6b4f35',
    roughness: 0.92,
  });

  const stones: [number, number, number, number, boolean][] = [
    [-2.75, 0.08, 1.4, 0.36, true],
    [-2.35, 0.05, 1.85, 0.22, false],
    [2.65, 0.08, 1.35, 0.32, true],
    [2.95, 0.05, 0.88, 0.2, false],
    [-1.4, 0.06, -2.85, 0.34, true],
    [1.85, 0.05, -2.55, 0.28, false],
    [0.45, 0.04, 2.95, 0.24, false],
  ];
  stones.forEach(([x, y, z, r, mossy]) => {
    const mesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      mossy ? mossStoneMat : stoneMat,
    );
    mesh.scale.set(1.25, 0.58, 0.95);
    mesh.position.set(x, y, z);
    mesh.rotation.set(0.1, x * 1.3, 0.05);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    props.add(mesh);
  });

  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.35, 12), woodMat);
  log.position.set(-2.55, 0.14, -1.65);
  log.rotation.set(0.08, 0.65, Math.PI / 2);
  log.castShadow = true;
  log.receiveShadow = true;
  props.add(log);

  const capMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.55 });
  const stalkMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.7 });
  [
    [-2.15, -1.35, 0.12],
    [-2.32, -1.22, 0.085],
  ].forEach(([mx, mz, mr]) => {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(mr * 0.26, mr * 0.34, mr * 1.4, 8),
      stalkMat,
    );
    stalk.position.set(mx, mr * 0.7, mz);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(mr, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      capMat,
    );
    cap.position.set(mx, mr * 1.32, mz);
    props.add(stalk, cap);
  });

  props.traverse((o) => {
    o.userData.ignoreGraphicsOverride = true;
    o.raycast = () => {};
  });

  return props;
}

/** Titik Info 3D WebGL murni (0 beban DOM 60fps!) menempel langsung di tiap tumbuhan */
function PlantAttachedDots({
  idPrefix,
  instance,
  basePosition,
  scale,
  parts,
}: {
  idPrefix: string;
  instance: PlantInstance;
  basePosition: [number, number, number];
  scale: number;
  parts: PlantPartId[];
}) {
  const { setSelectedPopup, isMuted } = useAppStore();

  return (
    <>
      {parts.map((partId) => {
        const anchor = instance.anchors[partId];
        const wx = basePosition[0] + anchor[0] * scale;
        const wy = basePosition[1] + 0.05 + anchor[1] * scale;
        const wz = basePosition[2] + anchor[2] * scale;
        const popup = getSpeciesPartPopup(instance.species, partId);

        return (
          <Billboard key={`${idPrefix}-${partId}`} position={[wx, wy, wz]}>
            <group
              onClick={(e) => {
                e.stopPropagation();
                playSoftClick(isMuted);
                setSelectedPopup({
                  id: `${idPrefix}-${partId}`,
                  eyebrow: popup.eyebrow,
                  title: popup.title,
                  subtitle: popup.subtitle,
                  description: popup.description,
                  tone: 'plant',
                  worldPos: [wx, Math.min(wy + 0.36, 2.7), wz],
                });
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh userData={{ ignoreGraphicsOverride: true }}>
                <circleGeometry args={[0.12, 16]} />
                <meshBasicMaterial transparent opacity={0} depthTest={false} />
              </mesh>
              <mesh renderOrder={20} userData={{ ignoreGraphicsOverride: true }}>
                <ringGeometry args={[0.028, 0.05, 20]} />
                <meshBasicMaterial color="#15803d" transparent opacity={0.9} depthTest={false} />
              </mesh>
              <mesh renderOrder={21} userData={{ ignoreGraphicsOverride: true }}>
                <circleGeometry args={[0.028, 16]} />
                <meshBasicMaterial color="#ffffff" depthTest={false} />
              </mesh>
            </group>
          </Billboard>
        );
      })}
    </>
  );
}

export function PlantWorldScene({ isMobile }: { isMobile: boolean }) {
  const {
    selectedPlantSpecies,
    plantGrowth,
    setPlantGrowth,
    plantGrowthVersion,
    plantFlowerColor,
    isPlaying,
    timeOfDay,
    weatherMode,
    seedPlantingMode,
    setSeedPlantingMode,
    randomSeedVersion,
    gardenCleared,
    plantedResetVersion,
    setSelectedPopup,
    showHotspots,
    focusMode,
    isMuted,
  } = useAppStore();

  const weather = WEATHER_MODES[weatherMode];
  const timePreset = TIME_OF_DAY_PRESETS[timeOfDay];
  const isNight = timeOfDay === 'night';
  const isDrought = weatherMode === 'drought';
  const isRaining = weatherMode === 'rain' || weatherMode === 'storm';
  const isStorm = weatherMode === 'storm';
  const effectiveGrowthRate = weather.growthMultiplier * timePreset.growthFactor;

  const cursorWorldRef = useRef<THREE.Vector3>(new THREE.Vector3(999, 999, 999));
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const lastReportedGrowthRef = useRef<number>(plantGrowth);
  const plantFlowerColorRef = useRef<number>(plantFlowerColor);
  plantFlowerColorRef.current = plantFlowerColor;

  const extraGroupRef = useRef<THREE.Group | null>(null);
  const extraPlantsRef = useRef<TrackedExtraPlant[]>([]);
  const [extraPlantsList, setExtraPlantsList] = useState<TrackedExtraPlant[]>([]);
  const fallingSeedsRef = useRef<FallingSeed[]>([]);
  const previewRingRef = useRef<THREE.Mesh | null>(null);
  const seedCounterRef = useRef<number>(0);

  // Lingkungan pulau (tanah, rumput, properti taman, hujan, partikel) hanya dibuat sekali
  const envBundle = useMemo(() => {
    const root = new THREE.Group();

    const ground = createProceduralGround(4.8);
    root.add(ground.group);

    const grass = createGrass({
      radius: 4.55,
      bladeCount: isMobile ? 2600 : 4800,
    });
    grass.userData.ignoreGraphicsOverride = true;
    grass.raycast = () => {};
    root.add(grass);

    const props = createGardenProps();
    root.add(props);

    const airParticles = createAirParticles({ count: isMobile ? 65 : 115 });
    airParticles.userData.ignoreGraphicsOverride = true;
    airParticles.raycast = () => {};
    root.add(airParticles);

    const rain = createRain({
      count: isMobile ? 280 : 520,
      radius: 4.6,
      height: 6.5,
      groundY: 0.04,
      splashCount: isMobile ? 24 : 42,
    });
    rain.group.userData.ignoreGraphicsOverride = true;
    rain.group.traverse((c) => {
      c.raycast = () => {};
    });
    root.add(rain.group);

    const wetGround = createWetGround({ radius: 4.75, y: 0.032 });
    wetGround.mesh.userData.ignoreGraphicsOverride = true;
    wetGround.mesh.raycast = () => {};
    root.add(wetGround.mesh);

    const stormController = createStormController();

    return {
      root,
      ground,
      grass,
      airParticles,
      rain,
      wetGround,
      stormController,
    };
  }, [isMobile]);

  // Tanaman bawaan hanya dibangun ulang jika spesiesnya berubah (BUKAN saat ganti warna bunga!)
  const plantsBundle = useMemo(() => {
    const group = new THREE.Group();
    const mainPos: [number, number, number] = [0, 0, 0];
    const leftPos: [number, number, number] = [-1.95, 0, -1.15];
    const rightPos: [number, number, number] = [1.85, 0, -1.05];

    const mainPlant = buildPlantBySpecies(
      selectedPlantSpecies,
      new THREE.Vector3(...mainPos),
      plantFlowerColorRef.current,
      1.48,
    );
    group.add(mainPlant.group);

    const leftSpecies: PlantSpeciesId =
      selectedPlantSpecies === 'orchid' ? 'tomato' : 'orchid';
    const rightSpecies: PlantSpeciesId =
      selectedPlantSpecies === 'papaya' ? 'tomato' : 'papaya';

    const sidePlantLeft = buildPlantBySpecies(
      leftSpecies,
      new THREE.Vector3(...leftPos),
      0xf59e0b,
      0.92,
    );
    const sidePlantRight = buildPlantBySpecies(
      rightSpecies,
      new THREE.Vector3(...rightPos),
      0x38bdf8,
      0.86,
    );
    group.add(sidePlantLeft.group, sidePlantRight.group);

    return {
      group,
      mainPlant,
      mainPos,
      sidePlantLeft,
      leftPos,
      sidePlantRight,
      rightPos,
    };
  }, [selectedPlantSpecies]);

  const dropSeedAt = (
    x: number,
    z: number,
    species: PlantSpeciesId,
    color: number,
  ) => {
    if (!extraGroupRef.current) return;
    const seedMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.65 }),
    );
    seedMesh.scale.set(1.25, 0.8, 0.9);
    seedMesh.position.set(x, 2.6, z);
    seedMesh.castShadow = true;
    extraGroupRef.current.add(seedMesh);

    fallingSeedsRef.current.push({
      mesh: seedMesh,
      velocityY: 0,
      bounced: false,
      targetPos: new THREE.Vector3(x, 0, z),
      species,
      color,
    });
    playSeedDrop(isMuted);
  };

  const clearExtraPlants = () => {
    if (extraGroupRef.current) {
      while (extraGroupRef.current.children.length > 0) {
        const child = extraGroupRef.current.children[0];
        extraGroupRef.current.remove(child);
        disposeObject3D(child);
      }
    }
    extraPlantsRef.current = [];
    fallingSeedsRef.current = [];
    setExtraPlantsList([]);
  };

  // Ganti warna bunga Anggrek secara instan di GPU uniform tanpa rebuild tanah/rumput/tanaman
  useEffect(() => {
    plantsBundle.mainPlant.setFlowerColor?.(plantFlowerColor);
  }, [plantsBundle, plantFlowerColor]);

  // Sinkronkan visibilitas 3 tanaman default saat tombol "Kosongkan" aktif/nonaktif
  useEffect(() => {
    plantsBundle.mainPlant.group.visible = !gardenCleared;
    plantsBundle.sidePlantLeft.group.visible = !gardenCleared;
    plantsBundle.sidePlantRight.group.visible = !gardenCleared;
  }, [plantsBundle, gardenCleared]);

  // Tombol "Kosongkan": bersihkan seluruh tanaman hasil tanam biji & sembunyikan tanaman bawaan
  useEffect(() => {
    clearExtraPlants();
  }, [plantedResetVersion]);

  // Tombol "Biji Acak": jatuhkan biji spesies & warna acak di titik acak aman di pulau tanah
  useEffect(() => {
    if (randomSeedVersion === 0) return;
    const existingPositions: [number, number][] = gardenCleared
      ? extraPlantsRef.current.map((p) => [p.position[0], p.position[2]] as [number, number])
      : [
          [0, 0],
          [-1.95, -1.15],
          [1.85, -1.05],
          ...extraPlantsRef.current.map((p) => [p.position[0], p.position[2]] as [number, number]),
        ];

    let rx = 0;
    let rz = gardenCleared ? 0 : 1.65;
    for (let attempt = 0; attempt < 24; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = gardenCleared && existingPositions.length === 0
        ? Math.random() * 0.8
        : 0.9 + Math.random() * 2.4;
      const cx = Math.cos(angle) * dist;
      const cz = Math.sin(angle) * dist;
      const farEnough = existingPositions.every(
        ([ex, ez]) => Math.hypot(cx - ex, cz - ez) > 0.95,
      );
      if (farEnough) {
        rx = cx;
        rz = cz;
        break;
      }
    }

    const randomSpecies =
      RANDOM_SPECIES_POOL[Math.floor(Math.random() * RANDOM_SPECIES_POOL.length)];
    const randomColor =
      RANDOM_FLOWER_COLORS[Math.floor(Math.random() * RANDOM_FLOWER_COLORS.length)];
    dropSeedAt(rx, rz, randomSpecies, randomColor);
  }, [randomSeedVersion]);

  useEffect(() => {
    if (!gardenCleared) {
      plantsBundle.mainPlant.setGrowth(plantGrowth);
      plantsBundle.sidePlantLeft.setGrowth(Math.min(1, plantGrowth * 0.92 + 0.06));
      plantsBundle.sidePlantRight.setGrowth(Math.min(1, plantGrowth * 0.84 + 0.08));
    } else {
      extraPlantsRef.current.forEach((ep) => ep.instance.setGrowth(plantGrowth));
    }
    lastReportedGrowthRef.current = plantGrowth;
  }, [plantsBundle, plantGrowthVersion, gardenCleared]);

  useEffect(() => {
    envBundle.rain.setActive(isRaining);
    envBundle.stormController.setEnabled(isStorm);
  }, [envBundle, isRaining, isStorm]);

  useEffect(() => {
    return () => {
      disposeObject3D(plantsBundle.group);
    };
  }, [plantsBundle]);

  useEffect(() => {
    return () => {
      clearExtraPlants();
      envBundle.ground.dispose();
      disposeObject3D(envBundle.root);
    };
  }, [envBundle]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    envBundle.stormController.update(dt, t);
    const effectiveRain = isRaining
      ? Math.max(isStorm ? envBundle.stormController.state.rainIntensity : 0.62, 0.35)
      : envBundle.stormController.state.rainIntensity;
    const effectiveWind = isStorm
      ? envBundle.stormController.state.windStrength
      : isRaining
        ? 0.28
        : 0.14;

    const droughtAmount = isDrought ? 1 : 0;
    const nightAmount = isNight ? 1 : 0;

    animateGrass(envBundle.grass, t, cursorWorldRef.current, droughtAmount, nightAmount);
    envBundle.ground.setSurfaceTone(droughtAmount, nightAmount);
    animateAirParticles(envBundle.airParticles, t, isNight || isStorm);
    envBundle.rain.update(
      dt,
      effectiveWind,
      envBundle.stormController.state.windDirection,
    );
    envBundle.wetGround.update(dt, effectiveRain);

    const commonParams = {
      deltaTime: dt,
      autoGrow: isPlaying,
      cursorPosition: cursorWorldRef.current,
      rainAmount: effectiveRain,
      stormWind: isStorm ? 1.0 : isRaining ? 0.35 : 0.0,
      isNight: isNight || isStorm,
      droughtAmount,
    };

    let reportedGrowth = lastReportedGrowthRef.current;

    if (!gardenCleared) {
      reportedGrowth = plantsBundle.mainPlant.update({
        ...commonParams,
        elapsedTime: t,
        growthSpeed: effectiveGrowthRate,
      });

      plantsBundle.sidePlantLeft.update({
        ...commonParams,
        elapsedTime: t + 1.1,
        growthSpeed: effectiveGrowthRate * 0.9,
      });

      plantsBundle.sidePlantRight.update({
        ...commonParams,
        elapsedTime: t + 2.3,
        growthSpeed: effectiveGrowthRate * 0.82,
      });
    }

    const seeds = fallingSeedsRef.current;
    let extraChanged = false;
    for (let i = seeds.length - 1; i >= 0; i--) {
      const seed = seeds[i];
      seed.velocityY -= 9.81 * dt;
      seed.mesh.position.y += seed.velocityY * dt;
      seed.mesh.rotation.x += dt * 4.5;

      if (seed.mesh.position.y <= 0.08) {
        if (!seed.bounced) {
          seed.mesh.position.y = 0.08;
          seed.velocityY = Math.abs(seed.velocityY) * 0.28;
          seed.bounced = true;
        } else {
          extraGroupRef.current?.remove(seed.mesh);
          disposeObject3D(seed.mesh);
          seeds.splice(i, 1);

          if (extraPlantsRef.current.length >= MAX_EXTRA_PLANTS) {
            const oldest = extraPlantsRef.current.shift();
            if (oldest && extraGroupRef.current) {
              extraGroupRef.current.remove(oldest.instance.group);
              disposeObject3D(oldest.instance.group);
            }
          }

          const plantScale = 0.98 + Math.random() * 0.2;
          const spawned = buildPlantBySpecies(
            seed.species,
            seed.targetPos,
            seed.color,
            plantScale,
          );
          spawned.setGrowth(0.06);
          extraGroupRef.current?.add(spawned.group);

          seedCounterRef.current += 1;
          extraPlantsRef.current.push({
            id: `extra-${seedCounterRef.current}`,
            species: seed.species,
            position: [seed.targetPos.x, 0, seed.targetPos.z],
            scale: plantScale,
            instance: spawned,
          });
          extraChanged = true;
        }
      }
    }

    if (extraChanged) {
      setExtraPlantsList([...extraPlantsRef.current]);
    }

    extraPlantsRef.current.forEach((item, idx) => {
      const eg = item.instance.update({
        ...commonParams,
        elapsedTime: t + idx * 0.7,
        autoGrow: isPlaying,
        growthSpeed: Math.max(0.55, effectiveGrowthRate * 1.25),
      });
      if (gardenCleared && idx === extraPlantsRef.current.length - 1) {
        reportedGrowth = eg;
      }
    });

    if (previewRingRef.current) {
      const dist = Math.hypot(cursorWorldRef.current.x, cursorWorldRef.current.z);
      const valid = seedPlantingMode && dist <= 4.1;
      previewRingRef.current.visible = valid;
      if (valid) {
        previewRingRef.current.position.set(
          cursorWorldRef.current.x,
          0.07,
          cursorWorldRef.current.z,
        );
        previewRingRef.current.rotation.z = t * 1.5;
      }
    }

    if (
      Math.abs(reportedGrowth - lastReportedGrowthRef.current) > 0.015 ||
      (reportedGrowth >= 1 && lastReportedGrowthRef.current < 1)
    ) {
      lastReportedGrowthRef.current = reportedGrowth;
      setPlantGrowth(reportedGrowth, false);
    }
  });

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    cursorWorldRef.current.copy(event.point);
  };

  const handlePointerOut = () => {
    cursorWorldRef.current.set(999, 999, 999);
  };

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: event.clientX, y: event.clientY };
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (pointerDownPos.current) {
      const dx = event.clientX - pointerDownPos.current.x;
      const dy = event.clientY - pointerDownPos.current.y;
      if (Math.hypot(dx, dy) > 5) return;
    }

    if (seedPlantingMode) {
      const dist = Math.hypot(event.point.x, event.point.z);
      if (dist <= 4.1) {
        dropSeedAt(event.point.x, event.point.z, selectedPlantSpecies, plantFlowerColor);
        setSeedPlantingMode(false);
      }
      return;
    }

    const part = (event.object.userData.plantPart as PlantPartId | undefined) ?? 'leaf';
    const species =
      (event.object.userData.plantSpecies as PlantSpeciesId | undefined) ?? selectedPlantSpecies;
    const popup = getSpeciesPartPopup(species, part);
    playSoftClick(isMuted);
    setSelectedPopup({
      id: `plant-${species}-${part}-${Math.round(event.point.x * 10)}`,
      eyebrow: popup.eyebrow,
      title: popup.title,
      subtitle: popup.subtitle,
      description: popup.description,
      tone: 'plant',
      worldPos: [event.point.x, Math.min(event.point.y + 0.4, 2.6), event.point.z],
    });
  };

  const mainVisibleParts: PlantPartId[] = ['roots', 'stem'];
  if (plantGrowth >= 0.25) mainVisibleParts.push('leaf');
  if (plantGrowth >= 0.72) mainVisibleParts.push('flower');

  const companionParts: PlantPartId[] = plantGrowth >= 0.7 ? ['leaf', 'flower'] : ['stem'];

  return (
    <group
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <primitive object={envBundle.root} />
      <primitive object={plantsBundle.group} />
      <group ref={extraGroupRef} />

      <mesh
        ref={previewRingRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        userData={{ ignoreGraphicsOverride: true }}
      >
        <ringGeometry args={[0.24, 0.34, 32]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {showHotspots && !seedPlantingMode && !focusMode && (
        <>
          {!gardenCleared && (
            <>
              <PlantAttachedDots
                idPrefix="main"
                instance={plantsBundle.mainPlant}
                basePosition={plantsBundle.mainPos}
                scale={1.48}
                parts={mainVisibleParts}
              />
              <PlantAttachedDots
                idPrefix="side-left"
                instance={plantsBundle.sidePlantLeft}
                basePosition={plantsBundle.leftPos}
                scale={0.92}
                parts={companionParts}
              />
              <PlantAttachedDots
                idPrefix="side-right"
                instance={plantsBundle.sidePlantRight}
                basePosition={plantsBundle.rightPos}
                scale={0.86}
                parts={companionParts}
              />
            </>
          )}
          {extraPlantsList.map((ep) => {
            const eg = ep.instance.getGrowth();
            const epParts: PlantPartId[] = ['roots'];
            if (eg >= 0.32) epParts.push('leaf');
            if (eg >= 0.72) epParts.push('flower');
            return (
              <PlantAttachedDots
                key={ep.id}
                idPrefix={ep.id}
                instance={ep.instance}
                basePosition={ep.position}
                scale={ep.scale}
                parts={epParts}
              />
            );
          })}
        </>
      )}
    </group>
  );
}
