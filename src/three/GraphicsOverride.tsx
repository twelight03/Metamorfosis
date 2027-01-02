import { useEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { useGraphicsStore } from '../state/graphicsStore';

const originalMaterials = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
const originalSides = new WeakMap<THREE.Material, THREE.Side>();
const phongOverrides = new WeakMap<THREE.Mesh, THREE.MeshPhongMaterial>();

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function GraphicsOverride({ children }: { children: ReactNode }) {
  const { graphics } = useGraphicsStore();
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const root = groupRef.current;
    if (!root) return;

    const specChannel = Math.round(graphics.specularIntensity * 255);
    const specColor = new THREE.Color(
      specChannel / 255,
      specChannel / 255,
      specChannel / 255,
    );

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.userData.ignoreGraphicsOverride) return;

      if (!originalMaterials.has(obj)) {
        originalMaterials.set(obj, obj.material);
        const origList = Array.isArray(obj.material) ? obj.material : [obj.material];
        origList.forEach((m) => {
          if (!originalSides.has(m)) originalSides.set(m, m.side);
        });
      }

      if (graphics.phongModeEnabled) {
        let phong = phongOverrides.get(obj);
        if (!phong) {
          const orig = originalMaterials.get(obj);
          const firstMat = Array.isArray(orig) ? orig[0] : orig;
          const baseColor =
            firstMat && 'color' in firstMat && firstMat.color instanceof THREE.Color
              ? firstMat.color.clone()
              : new THREE.Color('#22c55e');

          phong = new THREE.MeshPhongMaterial({
            color: baseColor,
            specular: specColor.clone(),
            shininess: graphics.shininess,
            side: graphics.backFaceCullingEnabled ? THREE.FrontSide : THREE.DoubleSide,
          });
          phongOverrides.set(obj, phong);
        }

        phong.specular.copy(specColor);
        phong.shininess = graphics.shininess;
        phong.depthTest = graphics.depthTestEnabled;
        phong.side = graphics.backFaceCullingEnabled ? THREE.FrontSide : THREE.DoubleSide;
        phong.needsUpdate = true;
        obj.material = phong;
      } else {
        const orig = originalMaterials.get(obj);
        if (orig) {
          obj.material = orig;
          const mats = Array.isArray(orig) ? orig : [orig];
          mats.forEach((m) => {
            m.depthTest = graphics.depthTestEnabled;
            m.side = graphics.backFaceCullingEnabled
              ? (originalSides.get(m) ?? THREE.FrontSide)
              : THREE.DoubleSide;
            m.needsUpdate = true;
          });
        }
      }
    });
  }, [
    graphics.phongModeEnabled,
    graphics.depthTestEnabled,
    graphics.backFaceCullingEnabled,
    graphics.specularIntensity,
    graphics.shininess,
  ]);

  return (
    <group
      ref={groupRef}
      position={[graphics.transform.posX, graphics.transform.posY, graphics.transform.posZ]}
      rotation={[
        toRad(graphics.transform.rotX),
        toRad(graphics.transform.rotY),
        toRad(graphics.transform.rotZ),
      ]}
      scale={graphics.transform.scale}
    >
      {children}

      {/* Objek Uji HSR (Z-Buffer & Back-Face Culling): 2 torus menyilang + cangkang terbuka */}
      {graphics.showZBufferHelper && (
        <group position={[0, 1.15, 0]}>
          <mesh position={[-0.35, 0, -0.35]} renderOrder={1}>
            <torusGeometry args={[0.72, 0.14, 18, 40]} />
            <meshPhongMaterial
              color="#ea580c"
              specular="#ffffff"
              shininess={48}
              depthTest={graphics.depthTestEnabled}
              depthWrite={graphics.depthTestEnabled}
              side={graphics.backFaceCullingEnabled ? THREE.FrontSide : THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.35, 0, 0.35]} rotation={[0, Math.PI / 2, 0]} renderOrder={2}>
            <torusGeometry args={[0.72, 0.14, 18, 40]} />
            <meshPhongMaterial
              color="#0284c7"
              specular="#ffffff"
              shininess={48}
              depthTest={graphics.depthTestEnabled}
              depthWrite={graphics.depthTestEnabled}
              side={graphics.backFaceCullingEnabled ? THREE.FrontSide : THREE.DoubleSide}
            />
          </mesh>
          {/* Setengah bola terbuka untuk mendemonstrasikan Back-Face Culling (FrontSide vs DoubleSide) */}
          <mesh position={[0, 0.95, 0]} rotation={[0.45, 0, 0]} renderOrder={3}>
            <sphereGeometry args={[0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshPhongMaterial
              color="#16a34a"
              specular="#ffffff"
              shininess={36}
              depthTest={graphics.depthTestEnabled}
              depthWrite={graphics.depthTestEnabled}
              side={graphics.backFaceCullingEnabled ? THREE.FrontSide : THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
