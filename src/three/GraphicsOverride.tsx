import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGraphicsStore } from '../state/graphicsStore';
import { computeSinglePointIllumination, type Vec3 } from '../utils/phongMath';

const UP_VEC = new THREE.Vector3(0, 1, 0);

function VectorArrow3D({
  dir,
  len,
  color,
  label,
}: {
  dir: Vec3;
  len: number;
  color: string;
  label: string;
}) {
  const { quat, shaftLen, midPos, tipPos, badgePos } = useMemo(() => {
    const d = new THREE.Vector3(dir.x, dir.y, dir.z).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(UP_VEC, d);
    const headLen = 0.22;
    const sLen = Math.max(0.2, len - headLen);
    return {
      quat: q,
      shaftLen: sLen,
      midPos: [d.x * (sLen / 2), d.y * (sLen / 2), d.z * (sLen / 2)] as [number, number, number],
      tipPos: [d.x * (sLen + headLen / 2), d.y * (sLen + headLen / 2), d.z * (sLen + headLen / 2)] as [
        number,
        number,
        number,
      ],
      badgePos: [d.x * (len + 0.18), d.y * (len + 0.18), d.z * (len + 0.18)] as [
        number,
        number,
        number,
      ],
    };
  }, [dir.x, dir.y, dir.z, len]);

  return (
    <group>
      <mesh position={midPos} quaternion={quat} userData={{ ignoreGraphicsOverride: true }}>
        <cylinderGeometry args={[0.024, 0.024, shaftLen, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={tipPos} quaternion={quat} userData={{ ignoreGraphicsOverride: true }}>
        <coneGeometry args={[0.072, 0.22, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Html position={badgePos} center zIndexRange={[25, 0]}>
        <span className="vec-badge" style={{ backgroundColor: color }}>
          {label}
        </span>
      </Html>
    </group>
  );
}

const originalMaterials = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
const originalSides = new WeakMap<THREE.Material, THREE.Side>();
const phongOverrides = new WeakMap<THREE.Mesh, THREE.MeshPhongMaterial>();

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Visualisasi 3D titik uji P(x,y,z) dinamis lengkap dengan panah vektor N, L, V, R berwarna */
function PhongPointVisualizer() {
  const { graphics } = useGraphicsStore();
  const mp = graphics.manualPoint;

  const calc = useMemo(
    () =>
      computeSinglePointIllumination({
        point: mp.point,
        normal: mp.normal,
        lightPos: mp.lightPos,
        viewPos: mp.viewPos,
        materialHex: mp.materialHex,
        ambientIntensity: graphics.ambientIntensity,
        diffuseIntensity: graphics.diffuseIntensity,
        specularIntensity: graphics.specularIntensity,
        shininess: graphics.shininess,
      }),
    [
      mp.point,
      mp.normal,
      mp.lightPos,
      mp.viewPos,
      mp.materialHex,
      graphics.ambientIntensity,
      graphics.diffuseIntensity,
      graphics.specularIntensity,
      graphics.shininess,
    ],
  );

  const vectors: {
    key: string;
    label: string;
    dir: Vec3;
    len: number;
    color: string;
  }[] = [
    { key: 'N', label: 'N', dir: calc.N, len: 1.25, color: '#16a34a' },
    { key: 'L', label: 'L', dir: calc.L, len: 1.5, color: '#eab308' },
    { key: 'V', label: 'V', dir: calc.V, len: 1.3, color: '#0284c7' },
    { key: 'R', label: 'R', dir: calc.R, len: 1.3, color: '#ea580c' },
  ];

  // Batasi posisi visual titik di area layar 3D agar tetap terlihat bila user memasukkan koordinat besar
  const px = THREE.MathUtils.clamp(mp.point.x, -3, 3);
  const py = THREE.MathUtils.clamp(mp.point.y, 0.15, 3.2);
  const pz = THREE.MathUtils.clamp(mp.point.z, -3, 3);

  return (
    <group position={[px, py, pz]}>
      {/* Titik permukaan uji P yang warnanya mengikuti hasil Blinn-Phong live */}
      <mesh userData={{ ignoreGraphicsOverride: true }}>
        <sphereGeometry args={[0.16, 24, 18]} />
        <meshBasicMaterial color={calc.hexBlinn} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{ ignoreGraphicsOverride: true }}>
        <ringGeometry args={[0.22, 0.27, 28]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {vectors.map((v) => (
        <VectorArrow3D
          key={v.key}
          dir={v.dir}
          len={v.len}
          color={v.color}
          label={v.label}
        />
      ))}
    </group>
  );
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
        const orig = originalMaterials.get(obj);
        const firstMat = Array.isArray(orig) ? orig[0] : orig;
        const naturalSide = firstMat ? (originalSides.get(firstMat) ?? THREE.FrontSide) : THREE.FrontSide;

        let phong = phongOverrides.get(obj);
        if (!phong) {
          const baseColor =
            firstMat && 'color' in firstMat && firstMat.color instanceof THREE.Color
              ? firstMat.color.clone()
              : new THREE.Color('#22c55e');

          phong = new THREE.MeshPhongMaterial({
            color: baseColor,
            specular: specColor.clone(),
            shininess: graphics.shininess,
            side: graphics.backFaceCullingEnabled ? naturalSide : THREE.DoubleSide,
          });
          phongOverrides.set(obj, phong);
        }

        phong.specular.copy(specColor);
        phong.shininess = graphics.shininess;
        phong.depthTest = graphics.depthTestEnabled;
        phong.side = graphics.backFaceCullingEnabled ? naturalSide : THREE.DoubleSide;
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
          {/* Mangkuk hijau terbuka menghadap langsung ke kamera agar efek Back-Face Culling terlihat instan */}
          <mesh position={[0, 1.05, 0.15]} rotation={[-Math.PI * 0.44, 0.22, 0]} renderOrder={3}>
            <sphereGeometry args={[0.52, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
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

      {/* Visualisasi 3D Titik Uji P=(0,1,0) + Vektor N, L, V, R */}
      {graphics.showPhongPointHelper && <PhongPointVisualizer />}
    </group>
  );
}
