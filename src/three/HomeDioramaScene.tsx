import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { acquireAnimalStageModel } from './animals/registry';
import type { InsectModel } from './animals/builders/kit';
import { createProceduralGround } from './plants/createGround';
import { createAdaptedPlant, disposeObject3D } from './plants/createPlant';
import { createPapayaPlant, createTomatoPlant } from './plants/createCropPlants';
import { createGrass, animateGrass } from './plants/vendor/createGrass.js';
import { createAirParticles, animateAirParticles } from './plants/vendor/createAirParticles.js';

/**
 * Diorama 3D hidup khusus halaman Beranda:
 * Pulau taman botani + Anggrek mekar + Tomat + Pepaya + Kupu-kupu Monarch terbang melingkar
 * dengan kamera parallax halus mengikuti pointer.
 */
export function HomeDioramaScene({ isMobile }: { isMobile: boolean }) {
  const { camera, pointer } = useThree();
  const [butterfly, setButterfly] = useState<InsectModel | null>(null);
  const butterflyGroupRef = useRef<THREE.Group | null>(null);
  const islandSpinRef = useRef<THREE.Group | null>(null);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Muat Kupu-kupu Monarch dewasa dari cache LRU bersama
  useEffect(() => {
    let active = true;
    const lease = acquireAnimalStageModel('monarch-butterfly', 'adult');
    lease.promise
      .then((model) => {
        if (!active) return;
        model.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        setButterfly(model);
      })
      .catch(() => {});
    return () => {
      active = false;
      lease.release();
    };
  }, []);

  const diorama = useMemo(() => {
    const root = new THREE.Group();

    const ground = createProceduralGround(4.1);
    root.add(ground.group);

    const grass = createGrass({
      radius: 3.9,
      bladeCount: isMobile ? 1800 : 3400,
    });
    grass.raycast = () => {};
    root.add(grass);

    const orchid = createAdaptedPlant(new THREE.Vector3(0.1, 0, 0.1), {
      flowerColor: 0xf472b6,
      scale: 1.48,
    });
    orchid.setGrowth(1.0);
    root.add(orchid.group);

    const tomato = createTomatoPlant(new THREE.Vector3(-1.55, 0, -0.75), {
      scale: 1.02,
    });
    tomato.setGrowth(1.0);
    root.add(tomato.group);

    const papaya = createPapayaPlant(new THREE.Vector3(1.55, 0, -0.9), {
      scale: 0.96,
    });
    papaya.setGrowth(1.0);
    root.add(papaya.group);

    // Beberapa batu sungai halus di tepian pulau
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#7b8075', roughness: 0.85 });
    [
      [-2.15, 0.06, 1.15, 0.3],
      [2.05, 0.06, 1.05, 0.28],
      [-0.45, 0.04, 2.25, 0.22],
    ].forEach(([x, y, z, r]) => {
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), stoneMat);
      stone.scale.set(1.25, 0.55, 0.95);
      stone.position.set(x, y, z);
      stone.castShadow = true;
      stone.receiveShadow = true;
      root.add(stone);
    });

    const particles = createAirParticles({ count: isMobile ? 55 : 95 });
    particles.raycast = () => {};
    root.add(particles);

    return { root, ground, grass, orchid, tomato, papaya, particles };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      diorama.ground.dispose();
      disposeObject3D(diorama.root);
    };
  }, [diorama]);

  const butterflyScale = useMemo(() => {
    if (!butterfly) return 0.2;
    const box = new THREE.Box3().setFromObject(butterfly.group);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    return 1.35 / maxDim;
  }, [butterfly]);

  const targetCamPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Kamera hero sinematik dengan parallax halus mengikuti kursor (geser pulau sedikit ke kanan di desktop)
    const baseX = isMobile ? 0 : 1.05;
    const baseY = isMobile ? 2.55 : 2.35;
    const baseZ = isMobile ? 8.3 : 7.0;
    const parallaxX = reducedMotion || isMobile ? 0 : pointer.x * 0.55;
    const parallaxY = reducedMotion || isMobile ? 0 : pointer.y * 0.32;

    targetCamPos.set(baseX + parallaxX, baseY + parallaxY, baseZ);
    camera.position.lerp(targetCamPos, 1 - Math.exp(-3.2 * dt));
    camera.lookAt(isMobile ? 0 : -0.65, 0.85, 0);

    // Rotasi pulau sangat pelan & gerak angin organik
    if (islandSpinRef.current && !reducedMotion) {
      islandSpinRef.current.rotation.y = Math.sin(t * 0.16) * 0.22;
    }

    animateGrass(diorama.grass, t, null);
    animateAirParticles(diorama.particles, t, false);

    const plantParams = {
      deltaTime: dt,
      elapsedTime: t,
      autoGrow: false,
      growthSpeed: 0,
      cursorPosition: null,
      rainAmount: 0,
      stormWind: 0.1,
      isNight: false,
    };
    diorama.orchid.update(plantParams);
    diorama.tomato.update({ ...plantParams, elapsedTime: t + 1.1 });
    diorama.papaya.update({ ...plantParams, elapsedTime: t + 2.2 });

    // Kupu-kupu Monarch terbang melingkar lembut mengelilingi bunga anggrek
    if (butterflyGroupRef.current && butterfly) {
      const orbitA = t * 0.52;
      const rx = 1.65;
      const rz = 1.25;
      const bx = Math.cos(orbitA) * rx;
      const bz = Math.sin(orbitA) * rz;
      const by = 2.05 + Math.sin(t * 2.1) * 0.26;
      butterflyGroupRef.current.position.set(bx, by, bz);

      // Arahkan hidung kupu-kupu searah lintasan terbang
      const nextX = Math.cos(orbitA + 0.05) * rx;
      const nextZ = Math.sin(orbitA + 0.05) * rz;
      butterflyGroupRef.current.rotation.y = Math.atan2(-(nextZ - bz), nextX - bx);
      butterflyGroupRef.current.rotation.z = Math.sin(t * 2.1) * 0.12;

      const wings = butterfly.rig?.wings ?? [];
      if (!reducedMotion && wings.length > 0) {
        const flap = Math.sin(t * 5.8) * 0.42;
        wings.forEach((w) => {
          w.pivot.rotation.x = w.rest.x + w.side * flap;
        });
      }
    }
  });

  return (
    <group position={[isMobile ? 0 : 1.05, -0.35, 0]}>
      <group ref={islandSpinRef}>
        <primitive object={diorama.root} />
      </group>

      {butterfly && (
        <group ref={butterflyGroupRef} scale={butterflyScale}>
          <primitive object={butterfly.group} />
        </group>
      )}
    </group>
  );
}
