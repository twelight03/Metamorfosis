import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../state/appStore';
import { getAnimalById, type AnimalData, type AnimalStageData } from '../../data/animalsData';
import { playSoftClick } from '../../utils/audio';
import type { InsectModel } from './builders/kit';
import { acquireAnimalStageModel, type AnimalId } from './registry';
import { makeEmerge, motionFor, resetEmerge } from './motion';

const EMERGE_DURATION_SEC = 2.8;
const STAGE_AUTO_DURATION_SEC = 4.2;

function cleanStageLabel(label: string): string {
  return label.replace(/^\d+\.\s*/, '').trim();
}

interface ResolvedAnchor {
  key: string;
  localPos: THREE.Vector3;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  fact?: string;
}

const ANCHOR_DICTIONARY: {
  pattern: RegExp;
  title: string;
  subtitle: string;
  desc: string;
}[] = [
  {
    pattern: /proboscis|mouth|mandible|beak|jaw/i,
    title: 'Bagian Mulut / Belalai',
    subtitle: 'Alat Makan Khusus',
    desc: 'Bagian mulut menyesuaikan jenis makanannya, misalnya belalai tergulung untuk mengisap nektar atau rahang untuk mengunyah daun.',
  },
  {
    pattern: /antenna|antennae/i,
    title: 'Antena',
    subtitle: 'Indra Peraba & Penciuman',
    desc: 'Antena peka mendeteksi aroma bunga, getaran udara, serta membantu mengenali lingkungan sekitar.',
  },
  {
    pattern: /eye|mata|ocelli/i,
    title: 'Mata',
    subtitle: 'Indra Penglihatan Luas',
    desc: 'Membantu melihat gerakan di berbagai arah untuk mencari makan dan menghindari pemangsa.',
  },
  {
    pattern: /forewing|hindwing|wing|sayap/i,
    title: 'Sayap',
    subtitle: 'Alat Terbang & Penyerbukan',
    desc: 'Sayap membantu berpindah dari satu bunga ke bunga lain sambil menyebarkan serbuk sari tumbuhan.',
  },
  {
    pattern: /elytra|shell|carapace/i,
    title: 'Elitra (Pelindung Sayap)',
    subtitle: 'Cangkang Pelindung',
    desc: 'Sayap depan keras yang melindungi tubuh serta sayap terbang tipis di bawahnya dari benturan.',
  },
  {
    pattern: /horn|tanduk/i,
    title: 'Tanduk Kokoh',
    subtitle: 'Ciri Khas Kumbang',
    desc: 'Tanduk melengkung keras yang membantu memanjat kulit pohon dan mempertahankan wilayah makan.',
  },
  {
    pattern: /hindleg|foreleg|leg|tarsus|kaki/i,
    title: 'Kaki Beruas',
    subtitle: 'Alat Gerak & Lompat',
    desc: 'Kaki menopang tubuh, mencengkeram daun/ranting, dan pada beberapa hewan memberi dorongan kuat untuk melompat atau menangkap mangsa.',
  },
  {
    pattern: /abdomen|tail|ekor|cerci|stinger/i,
    title: 'Perut / Ekor',
    subtitle: 'Bagian Tubuh Belakang',
    desc: 'Menyimpan organ penting pencernaan & pernapasan, atau membantu berenang lincah pada tahap berudu.',
  },
  {
    pattern: /thorax|pronotum|punggung|head|kepala/i,
    title: 'Kepala & Toraks',
    subtitle: 'Pusat Otot Gerak',
    desc: 'Menjadi pusat kendali indra serta tempat melekatnya otot kaki dan sayap yang kuat.',
  },
  {
    pattern: /egg|telur|pupa|chrysalis|cocoon|ootheca/i,
    title: 'Struktur Pelindung Tahap Awal',
    subtitle: 'Tahap Perkembangan',
    desc: 'Melindungi calon individu baru selama proses pertumbuhan menuju tahap siklus hidup berikutnya.',
  },
];

function extractAttachedAnchors(
  model: InsectModel,
  animal: AnimalData,
  stage: AnimalStageData,
  maxCount = 3,
): ResolvedAnchor[] {
  const entries = Object.entries(model.anchors ?? {});
  const results: ResolvedAnchor[] = [];
  const usedTitles = new Set<string>();

  const stageClean = cleanStageLabel(stage.label);

  for (const [rawKey, vec] of entries) {
    if (!vec || !Number.isFinite(vec.x) || !Number.isFinite(vec.y) || !Number.isFinite(vec.z)) {
      continue;
    }
    const dict = ANCHOR_DICTIONARY.find((d) => d.pattern.test(rawKey));
    const title = dict ? dict.title : animal.name;
    if (usedTitles.has(title)) continue;

    // Pastikan jarak antar titik di ruang model cukup lega supaya tidak menumpuk
    const tooClose = results.some((r) => r.localPos.distanceTo(vec) < 0.35);
    if (tooClose) continue;

    usedTitles.add(title);
    results.push({
      key: rawKey,
      localPos: vec.clone(),
      eyebrow: dict ? animal.name : `Tahap ${stageClean}`,
      title,
      subtitle: dict ? dict.subtitle : animal.metamorphosisType,
      description: dict ? dict.desc : stage.summary,
      fact: dict ? undefined : stage.funFact,
    });
    if (results.length >= maxCount) break;
  }

  // Fallback jika suatu model tahap belum mendeklarasikan anchor khusus: tempel tepat di atas bounding box model
  if (results.length === 0) {
    const box = new THREE.Box3().setFromObject(model.group);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const spot = stage.hotspots[0];
    results.push({
      key: 'center-fallback',
      localPos: new THREE.Vector3(center.x, box.max.y * 0.85, center.z),
      eyebrow: `${animal.name} · ${stageClean}`,
      title: spot ? spot.label : animal.name,
      subtitle: animal.metamorphosisType,
      description: spot ? spot.description : stage.summary,
      fact: spot ? undefined : stage.funFact,
    });
  }

  return results;
}

function normalizeModelTransform(
  model: InsectModel,
  targetSize = 3.05,
): {
  scale: number;
  offset: [number, number, number];
} {
  const box = new THREE.Box3().setFromObject(model.group);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.01);
  const scale = targetSize / maxDim;

  return {
    scale,
    offset: [-center.x * scale, -box.min.y * scale + 0.08, -center.z * scale],
  };
}

function createMossyDioramaTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d')!;

  ctx.fillStyle = '#5c7a47';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  let seed = 9173;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 190; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 22;
    const roll = rand();
    ctx.fillStyle =
      roll < 0.4
        ? 'rgba(72, 108, 52, 0.42)'
        : roll < 0.72
          ? 'rgba(104, 134, 70, 0.36)'
          : 'rgba(92, 74, 54, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.75, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = roll > 0.5 ? 'rgba(210,210,210,0.45)' : 'rgba(55,55,55,0.45)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 2.5);

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2.5);

  return { map, bumpMap };
}

function AnimalHabitatDiorama({
  habitat,
  wide,
}: {
  habitat: 'garden' | 'pond';
  wide: boolean;
}) {
  const diorama = useMemo(() => {
    const group = new THREE.Group();
    const { map, bumpMap } = createMossyDioramaTextures();
    const radius = wide ? 3.85 : 2.65;

    const baseGeo = new THREE.CylinderGeometry(radius, radius - 0.3, 0.38, 64);
    const baseMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.025,
      color: habitat === 'pond' ? '#b8d8c4' : '#ffffff',
      roughness: 0.9,
      metalness: 0.02,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.2;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    group.add(baseMesh);

    if (habitat === 'pond') {
      const waterGeo = new THREE.CircleGeometry(radius - 0.1, 48);
      // Tanpa transmission agar GPU tidak melakukan full-scene extra render pass setiap frame
      const waterMat = new THREE.MeshPhysicalMaterial({
        color: '#29b6f6',
        roughness: 0.09,
        metalness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.72,
      });
      const waterMesh = new THREE.Mesh(waterGeo, waterMat);
      waterMesh.rotation.x = -Math.PI / 2;
      waterMesh.position.y = 0.006;
      waterMesh.receiveShadow = true;
      group.add(waterMesh);
    }

    const pebbleMat = new THREE.MeshStandardMaterial({
      color: '#8b8e84',
      roughness: 0.78,
      metalness: 0.04,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: '#4d913a',
      roughness: 0.7,
      side: THREE.DoubleSide,
    });

    const scaleR = radius / 2.65;
    const pebbleCoords: [number, number, number, number][] = [
      [-1.95 * scaleR, 0.03, 0.85 * scaleR, 0.26],
      [-1.68 * scaleR, 0.02, 1.15 * scaleR, 0.16],
      [1.85 * scaleR, 0.03, -0.95 * scaleR, 0.24],
      [2.05 * scaleR, 0.02, -0.68 * scaleR, 0.15],
      [0.95 * scaleR, 0.02, 1.98 * scaleR, 0.2],
      [-1.15 * scaleR, 0.02, -1.85 * scaleR, 0.22],
    ];
    pebbleCoords.forEach(([x, y, z, r]) => {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), pebbleMat);
      p.scale.set(1.25, 0.55, 0.95);
      p.position.set(x, y, z);
      p.rotation.y = x * 2.1;
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    });

    const tuftAngles = [0.4, 1.1, 2.05, 2.8, 3.65, 4.5, 5.4, 6.0];
    tuftAngles.forEach((ang) => {
      const r = (2.15 + (ang % 0.28)) * scaleR;
      const bx = Math.cos(ang) * r;
      const bz = Math.sin(ang) * r;
      for (let b = 0; b < 5; b++) {
        const h = 0.28 + (b % 3) * 0.12;
        const geo = new THREE.ConeGeometry(0.032, h, 4);
        const blade = new THREE.Mesh(geo, bladeMat);
        blade.position.set(
          bx + (b - 2) * 0.055,
          h * 0.45,
          bz + ((b % 2) - 0.5) * 0.06,
        );
        blade.rotation.z = (b - 2) * 0.14;
        blade.rotation.x = ((b % 3) - 1) * 0.12;
        blade.castShadow = true;
        group.add(blade);
      }
    });

    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 * 3.7;
      const rad = (0.6 + ((i * 19) % 24) * 0.11) * scaleR;
      positions[i * 3] = Math.cos(a) * rad;
      positions[i * 3 + 1] = 0.35 + ((i * 13) % 22) * 0.12;
      positions[i * 3 + 2] = Math.sin(a) * rad;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: habitat === 'pond' ? '#bae6fd' : '#fef08a',
      size: 0.045,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    group.add(particles);

    group.traverse((o) => {
      o.userData.ignoreGraphicsOverride = true;
      o.raycast = () => {};
    });

    const dispose = () => {
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material) {
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => mat.dispose());
        }
      });
      map.dispose();
      bumpMap.dispose();
    };

    return { group, particles, dispose };
  }, [habitat, wide]);

  useEffect(() => {
    return () => diorama.dispose();
  }, [diorama]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    diorama.particles.rotation.y = t * 0.08;
    diorama.particles.position.y = Math.sin(t * 0.9) * 0.06;
  });

  return <primitive object={diorama.group} />;
}

/** Komponen 1 spesimen hewan 3D dengan titik info menempel tepat di model.anchors */
function AnimalSpecimen({
  animalId,
  stageIndex,
  position = [0, 0, 0],
  targetSize = 3.05,
  badgeText,
  maxAnchors = 3,
}: {
  animalId: AnimalId;
  stageIndex: number;
  position?: [number, number, number];
  targetSize?: number;
  badgeText?: string;
  maxAnchors?: number;
}) {
  const { isPlaying, setSelectedPopup, showHotspots, isMuted, focusMode } = useAppStore();

  const animal = getAnimalById(animalId);
  const safeIdx = Math.min(stageIndex, animal.stages.length - 1);
  const stage = animal.stages[safeIdx];

  const [loadedModel, setLoadedModel] = useState<InsectModel | null>(null);
  const prevStageRef = useRef<string>('');
  const emergeClockRef = useRef<number | null>(null);
  const transitionSpringRef = useRef<number>(0);

  const morphGroupRef = useRef<THREE.Group | null>(null);
  const turnGroupRef = useRef<THREE.Group | null>(null);
  const assetSpaceRef = useRef<THREE.Group | null>(null);
  const pulseRingRef = useRef<THREE.Mesh | null>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const emergeMotion = useMemo(() => makeEmerge(), []);

  useEffect(() => {
    let active = true;
    const lease = acquireAnimalStageModel(animal.id, stage.id);

    lease.promise
      .then((model) => {
        if (!active) return;
        model.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        const prev = prevStageRef.current;
        if (stage.id === 'adult' && (prev === 'pupa' || prev === 'nymph')) {
          emergeClockRef.current = 0;
        } else {
          emergeClockRef.current = null;
          if (model.rig) resetEmerge(model.rig);
        }
        prevStageRef.current = stage.id;
        transitionSpringRef.current = 0.001;
        setLoadedModel(model);
      })
      .catch(() => {
        if (active) setLoadedModel(null);
      });

    return () => {
      active = false;
      lease.release();
    };
  }, [animal.id, stage.id]);

  const layout = useMemo(() => {
    if (!loadedModel) return { scale: 1, offset: [0, 0, 0] as [number, number, number] };
    return normalizeModelTransform(loadedModel, targetSize);
  }, [loadedModel, targetSize]);

  const attachedAnchors = useMemo(() => {
    if (!loadedModel) return [];
    return extractAttachedAnchors(loadedModel, animal, stage, maxAnchors);
  }, [loadedModel, animal, stage, maxAnchors]);

  const activeMotion = useMemo(() => motionFor(animal.id), [animal.id]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (morphGroupRef.current) {
      if (transitionSpringRef.current > 0 && transitionSpringRef.current < 1) {
        transitionSpringRef.current = Math.min(1, transitionSpringRef.current + dt * 2.2);
        const p = transitionSpringRef.current;
        const s =
          p < 0.72
            ? THREE.MathUtils.lerp(0.45, 1.05, p / 0.72)
            : THREE.MathUtils.lerp(1.05, 1.0, (p - 0.72) / 0.28);
        morphGroupRef.current.scale.setScalar(s);
      } else {
        morphGroupRef.current.scale.setScalar(1);
      }
    }

    if (pulseRingRef.current) {
      const p = transitionSpringRef.current;
      const activePulse = p > 0 && p < 1;
      pulseRingRef.current.visible = activePulse;
      if (activePulse) {
        pulseRingRef.current.scale.setScalar(0.5 + p * 2.2);
        const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.55;
      }
    }

    if (turnGroupRef.current && isPlaying) {
      const tg = turnGroupRef.current;

      if (stage.id === 'egg') {
        const pulse = 1 + Math.sin(t * 2.6) * 0.025;
        tg.scale.set(pulse, 1 + Math.cos(t * 2.6) * 0.02, pulse);
        tg.rotation.y += dt * 0.14;
        tg.position.set(0, Math.sin(t * 1.8) * 0.015, 0);
      } else if (stage.id === 'larva') {
        const crawl = Math.sin(t * 3.4);
        tg.scale.set(1 + crawl * 0.045, 1 - crawl * 0.03, 1);
        tg.rotation.z = Math.sin(t * 3.4) * 0.04;
        tg.rotation.y += dt * 0.16;
        tg.position.set(0, Math.max(0, Math.sin(t * 3.4)) * 0.02, 0);
      } else if (stage.id === 'pupa') {
        tg.scale.setScalar(1 + Math.sin(t * 2.2) * 0.018);
        tg.rotation.z = Math.sin(t * 1.6) * 0.065;
        tg.rotation.x = Math.cos(t * 1.2) * 0.03;
        tg.rotation.y += dt * 0.14;
        tg.position.set(0, 0, 0);
      } else if (animal.id === 'frog' && (stage.id === 'tadpole' || stage.id === 'tadpole-legs')) {
        const swimAngle = t * 0.75;
        tg.scale.set(1, 1, 1);
        tg.position.set(
          Math.cos(swimAngle) * 0.22,
          0.16 + Math.sin(t * 3.2) * 0.05,
          Math.sin(swimAngle) * 0.22,
        );
        tg.rotation.y = -swimAngle - Math.PI / 2 + Math.sin(t * 7.5) * 0.14;
        tg.rotation.z = Math.sin(t * 3.2) * 0.05;
      } else if (animal.id === 'frog' && (stage.id === 'adult' || stage.id === 'froglet')) {
        const hopCycle = (t * 0.45) % 1;
        const hopHeight = hopCycle < 0.22 ? Math.sin((hopCycle / 0.22) * Math.PI) * 0.22 : 0;
        const breath = 1 + Math.sin(t * 3.6) * 0.022;
        tg.scale.set(1, breath, 1 + Math.sin(t * 3.6) * 0.015);
        tg.position.set(0, hopHeight, 0);
        tg.rotation.x = hopHeight > 0.01 ? -0.09 : 0;
        tg.rotation.z = 0;
        tg.rotation.y += dt * 0.15;
      } else if (stage.id === 'nymph') {
        tg.scale.set(1, 1 + Math.sin(t * 3.0) * 0.015, 1);
        tg.rotation.z = Math.sin(t * 2.1) * 0.025;
        tg.rotation.y += dt * 0.17;
        tg.position.set(0, 0, 0);
      } else {
        const isFlier =
          animal.id === 'monarch-butterfly' ||
          animal.id === 'swallowtail' ||
          animal.id === 'dragonfly' ||
          animal.id === 'honeybee';

        tg.scale.set(1, 1, 1);
        tg.rotation.y += dt * 0.18;
        tg.rotation.z = isFlier ? Math.sin(t * 2.2) * 0.045 : 0;
        tg.rotation.x = isFlier ? Math.cos(t * 1.9) * 0.035 : 0;
        tg.position.set(
          0,
          isFlier ? 0.16 + Math.sin(t * 2.8) * 0.09 : Math.sin(t * 2.4) * 0.012,
          0,
        );
      }
    }

    if (loadedModel?.rig && isPlaying) {
      if (emergeClockRef.current !== null) {
        emergeClockRef.current += dt;
        const progress = emergeClockRef.current / EMERGE_DURATION_SEC;
        emergeMotion(loadedModel.rig, progress);
        if (progress >= 1) emergeClockRef.current = null;
      } else if (stage.id === 'adult') {
        activeMotion(loadedModel.rig, t);
        const wings = loadedModel.rig.wings ?? [];
        if (
          (animal.id === 'monarch-butterfly' || animal.id === 'swallowtail') &&
          wings.length > 0
        ) {
          const flap = Math.sin(t * 3.4) * 0.28;
          wings.forEach((w) => {
            w.pivot.rotation.x = w.rest.x + w.side * flap;
          });
        }
      }
    }
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: event.clientX, y: event.clientY };
  };

  const handleModelClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (pointerDownPos.current) {
      const dx = event.clientX - pointerDownPos.current.x;
      const dy = event.clientY - pointerDownPos.current.y;
      if (Math.hypot(dx, dy) > 5) return;
    }

    playSoftClick(isMuted);
    setSelectedPopup({
      id: `${animal.id}-${stage.id}`,
      eyebrow: `Tahap ${cleanStageLabel(stage.label)}`,
      title: animal.name,
      subtitle: animal.metamorphosisType,
      description: stage.summary,
      fact: stage.funFact,
      tone: 'animal',
      worldPos: [event.point.x, Math.min(event.point.y + 0.42, 2.2), event.point.z],
    });
  };

  return (
    <group position={position}>
      <mesh
        ref={pulseRingRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
        userData={{ ignoreGraphicsOverride: true }}
      >
        <ringGeometry args={[0.45, 0.58, 36]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {badgeText && !focusMode && (
        <Html position={[0, 2.25, 0]} center zIndexRange={[15, 0]}>
          <div className="compare-pill glass-plate">{badgeText}</div>
        </Html>
      )}

      {loadedModel && (
        <group ref={morphGroupRef}>
          <group ref={turnGroupRef} onPointerDown={handlePointerDown} onClick={handleModelClick}>
            <group ref={assetSpaceRef} scale={layout.scale} position={layout.offset}>
              <primitive object={loadedModel.group} />

              {/* Titik Info 3D WebGL murni (0 beban DOM 60fps!) menempel langsung di model.anchors */}
              {showHotspots &&
                !focusMode &&
                attachedAnchors.map((anchor) => {
                  const invScale = 1 / Math.max(layout.scale, 0.05);
                  return (
                    <Billboard
                      key={`${animal.id}-${stage.id}-${anchor.key}`}
                      position={[anchor.localPos.x, anchor.localPos.y, anchor.localPos.z]}
                      scale={invScale}
                    >
                      <group
                        onClick={(e) => {
                          e.stopPropagation();
                          playSoftClick(isMuted);
                          const world = anchor.localPos.clone();
                          if (assetSpaceRef.current) {
                            assetSpaceRef.current.updateWorldMatrix(true, false);
                            world.applyMatrix4(assetSpaceRef.current.matrixWorld);
                          }
                          setSelectedPopup({
                            id: `${animal.id}-${stage.id}-${anchor.key}`,
                            eyebrow: anchor.eyebrow,
                            title: anchor.title,
                            subtitle: anchor.subtitle,
                            description: anchor.description,
                            fact: anchor.fact,
                            tone: 'animal',
                            worldPos: [world.x, Math.min(world.y + 0.35, 2.3), world.z],
                          });
                        }}
                        onPointerOver={() => {
                          document.body.style.cursor = 'pointer';
                        }}
                        onPointerOut={() => {
                          document.body.style.cursor = 'auto';
                        }}
                      >
                        {/* Area klik transparan sedikit lebih besar agar tetap nyaman diklik */}
                        <mesh userData={{ ignoreGraphicsOverride: true }}>
                          <circleGeometry args={[0.11, 16]} />
                          <meshBasicMaterial transparent opacity={0} depthTest={false} />
                        </mesh>
                        {/* Halo luar halus minimalis */}
                        <mesh renderOrder={20} userData={{ ignoreGraphicsOverride: true }}>
                          <ringGeometry args={[0.028, 0.048, 20]} />
                          <meshBasicMaterial
                            color="#ea580c"
                            transparent
                            opacity={0.9}
                            depthTest={false}
                          />
                        </mesh>
                        {/* Inti titik putih kristal */}
                        <mesh renderOrder={21} userData={{ ignoreGraphicsOverride: true }}>
                          <circleGeometry args={[0.028, 16]} />
                          <meshBasicMaterial color="#ffffff" depthTest={false} />
                        </mesh>
                      </group>
                    </Billboard>
                  );
                })}
            </group>
          </group>
        </group>
      )}
    </group>
  );
}

export function AnimalWorldScene() {
  const {
    selectedAnimalId,
    animalStageIndex,
    setAnimalStageIndex,
    animalCycleAutoPlay,
    setAnimalCycleAutoPlay,
    compareMode,
    isPlaying,
  } = useAppStore();

  const animal = getAnimalById(selectedAnimalId);
  const stageCount = compareMode ? 4 : animal.stages.length;
  const safeStageIdx = Math.min(animalStageIndex, stageCount - 1);
  const cycleTimerRef = useRef<number>(0);

  useEffect(() => {
    cycleTimerRef.current = 0;
  }, [selectedAnimalId, animalStageIndex, compareMode]);

  useFrame((_, delta) => {
    if (!animalCycleAutoPlay || !isPlaying) return;
    cycleTimerRef.current += Math.min(delta, 0.05);
    if (cycleTimerRef.current >= STAGE_AUTO_DURATION_SEC) {
      cycleTimerRef.current = 0;
      if (safeStageIdx + 1 < stageCount) {
        setAnimalStageIndex(safeStageIdx + 1);
      } else {
        setAnimalCycleAutoPlay(false);
      }
    }
  });

  // Pemetaan tahap Belalang (3 tahap) saat berdampingan dengan Kupu-kupu (4 tahap) di Mode Bandingkan
  const rightCompareStage = safeStageIdx === 0 ? 0 : safeStageIdx <= 2 ? 1 : 2;

  return (
    <group position={[0, -0.05, 0]}>
      <AnimalHabitatDiorama
        habitat={compareMode ? 'garden' : animal.habitat}
        wide={compareMode}
      />

      {compareMode ? (
        <>
          <AnimalSpecimen
            animalId="monarch-butterfly"
            stageIndex={safeStageIdx}
            position={[-1.95, 0, 0]}
            targetSize={2.45}
            badgeText="Sempurna: Kupu-kupu (Ada Pupa)"
            maxAnchors={2}
          />
          <AnimalSpecimen
            animalId="locust"
            stageIndex={rightCompareStage}
            position={[1.95, 0, 0]}
            targetSize={2.45}
            badgeText={
              safeStageIdx === 2
                ? 'Tidak Sempurna: Belalang (Masih Nimfa, Tanpa Pupa)'
                : 'Tidak Sempurna: Belalang (Tanpa Pupa)'
            }
            maxAnchors={2}
          />
        </>
      ) : (
        <AnimalSpecimen
          animalId={animal.id}
          stageIndex={safeStageIdx}
          position={[0, 0, 0]}
          targetSize={3.05}
          maxAnchors={3}
        />
      )}
    </group>
  );
}
