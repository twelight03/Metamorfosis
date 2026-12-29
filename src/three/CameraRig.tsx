import { useEffect, useRef } from 'react';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useAppStore } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';

export function CameraRig() {
  const { graphics } = useGraphicsStore();
  const { cameraResetVersion, compareMode, activeView } = useAppStore();
  const { size, camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const isOrtho = graphics.projectionMode === 'orthographic';
  const aspect = size.width / Math.max(size.height, 1);
  const frustumHalf = compareMode ? 4.1 : 3.2;

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = graphics.fov;
      camera.updateProjectionMatrix();
    } else if (camera instanceof THREE.OrthographicCamera) {
      camera.left = -frustumHalf * aspect;
      camera.right = frustumHalf * aspect;
      camera.top = frustumHalf;
      camera.bottom = -frustumHalf;
      camera.updateProjectionMatrix();
    }
  }, [camera, graphics.fov, isOrtho, aspect, frustumHalf]);

  // Reset posisi kamera saat tombol Reset Kamera ditekan atau saat pindah Mode Bandingkan
  useEffect(() => {
    const targetZ = compareMode && activeView === 'animal' ? 9.2 : 7.6;
    const targetY = compareMode && activeView === 'animal' ? 3.2 : 3.1;
    camera.position.set(0, targetY, targetZ);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.85, 0);
      controlsRef.current.update();
    }
  }, [camera, cameraResetVersion, compareMode, activeView]);

  return (
    <>
      {isOrtho ? (
        <OrthographicCamera
          makeDefault
          position={[0, 3.1, 7.6]}
          zoom={1}
          left={-frustumHalf * aspect}
          right={frustumHalf * aspect}
          top={frustumHalf}
          bottom={-frustumHalf}
          near={0.1}
          far={150}
        />
      ) : (
        <PerspectiveCamera
          makeDefault
          position={[0, 3.1, 7.6]}
          fov={graphics.fov}
          near={0.1}
          far={150}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={2.2}
        maxDistance={16}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI * 0.48}
        target={[0, 0.85, 0]}
      />
    </>
  );
}
