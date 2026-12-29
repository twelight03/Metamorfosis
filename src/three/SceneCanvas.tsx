import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';
import { playSoftClick } from '../utils/audio';
import { CameraRig } from './CameraRig';
import { GraphicsOverride } from './GraphicsOverride';
import { HomeDioramaScene } from './HomeDioramaScene';
import { AnimalWorldScene } from './animals/AnimalWorldScene';
import { PlantWorldScene } from './plants/PlantWorldScene';
import { bindWebGLContextLoss, isWebGL2Available } from './webgl';
import { SceneErrorBoundary, StatusOverlay } from '../components/StatusOverlay';
import { StageControls } from '../components/StageControls';

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 820 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 820);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isMobile;
}

/** Hitung warna langit alami (Golden Hour pagi/sore → Siang cerah → Hujan/Badai → Malam) */
function computeDynamicSkyColor(
  activeView: string,
  weatherMode: string,
  lightElevation: number,
): string {
  if (activeView === 'home') {
    return '#8fd3f4';
  }
  if (activeView === 'plant') {
    if (weatherMode === 'night') return '#081322';
    if (weatherMode === 'storm') return '#223042';
    if (weatherMode === 'rain') return '#6d94ad';
  }

  const t = THREE.MathUtils.clamp((lightElevation - 16) / 30, 0, 1);
  const goldenSky = new THREE.Color('#f6c391');
  const daySky = new THREE.Color(activeView === 'animal' ? '#b2e1f5' : '#74c3ec');
  return `#${goldenSky.lerp(daySky, t).getHexString()}`;
}

/** Awan 3D halus melayang pelan di kejauhan langit */
function SkyClouds({
  isNight,
  isStorm,
  isGolden,
}: {
  isNight: boolean;
  isStorm: boolean;
  isGolden: boolean;
}) {
  const cloudsRef = useRef<THREE.Group | null>(null);

  const cloudData = useMemo(
    () => [
      { pos: [-7.5, 5.4, -9.5] as [number, number, number], scale: 1.25, speed: 0.14 },
      { pos: [6.8, 6.1, -11.0] as [number, number, number], scale: 1.45, speed: 0.1 },
      { pos: [-1.5, 6.8, -13.0] as [number, number, number], scale: 1.6, speed: 0.08 },
      { pos: [10.5, 4.9, -7.2] as [number, number, number], scale: 1.05, speed: 0.12 },
      { pos: [-10.2, 4.7, -5.8] as [number, number, number], scale: 1.1, speed: 0.11 },
    ],
    [],
  );

  const cloudColor = isNight
    ? '#1e324a'
    : isStorm
      ? '#475569'
      : isGolden
        ? '#ffe2c2'
        : '#ffffff';

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!cloudsRef.current) return;
    cloudsRef.current.children.forEach((cloud, i) => {
      cloud.position.x += cloudData[i].speed * dt;
      if (cloud.position.x > 13.5) cloud.position.x = -13.5;
    });
  });

  return (
    <group ref={cloudsRef}>
      {cloudData.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.scale}>
          {[
            [0, 0, 0, 0.85],
            [-0.75, -0.1, 0.1, 0.62],
            [0.78, -0.08, -0.05, 0.68],
            [0.2, 0.34, 0.08, 0.58],
          ].map(([px, py, pz, r], j) => (
            <mesh
              key={j}
              position={[px, py, pz]}
              userData={{ ignoreGraphicsOverride: true }}
              raycast={() => {}}
            >
              <sphereGeometry args={[r, 14, 12]} />
              <meshBasicMaterial
                color={cloudColor}
                transparent
                opacity={isNight ? 0.32 : isStorm ? 0.58 : 0.72}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function SceneLights() {
  const { graphics } = useGraphicsStore();
  const { activeView, sceneTone, weatherMode } = useAppStore();

  const azimRad = (graphics.lightAzimuth * Math.PI) / 180;
  const elevRad = (graphics.lightElevation * Math.PI) / 180;
  const lightDist = 9.5;
  const lightX = Math.cos(elevRad) * Math.cos(azimRad) * lightDist;
  const lightY = Math.sin(elevRad) * lightDist;
  const lightZ = Math.cos(elevRad) * Math.sin(azimRad) * lightDist;

  const orbDist = 5.4;
  const orbX = Math.cos(elevRad) * Math.cos(azimRad) * orbDist;
  const orbY = Math.max(1.15, Math.sin(elevRad) * orbDist + 0.45);
  const orbZ = Math.cos(elevRad) * Math.sin(azimRad) * orbDist;

  const isNight = sceneTone === 'night';
  const isStorm = activeView === 'plant' && weatherMode === 'storm';
  const isLowSun = graphics.lightElevation <= 32;
  const sunColor = isNight ? '#a5c4ff' : isLowSun ? '#ffcb8c' : '#fff4d6';

  return (
    <>
      <ambientLight
        intensity={
          isNight
            ? graphics.ambientIntensity * 0.62
            : isStorm
              ? graphics.ambientIntensity * 0.78
              : graphics.ambientIntensity * 1.05
        }
        color={isNight ? '#8fb4ff' : isLowSun ? '#ffe4c4' : '#fff8ee'}
      />

      <directionalLight
        castShadow
        position={[lightX, lightY, lightZ]}
        intensity={
          isNight
            ? graphics.diffuseIntensity * 0.55
            : isStorm
              ? graphics.diffuseIntensity * 0.72
              : graphics.diffuseIntensity * 1.48
        }
        color={sunColor}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-camera-near={0.5}
        shadow-camera-far={26}
        shadow-bias={-0.0005}
      />

      <directionalLight
        position={[-lightX * 0.5, 3.6, -lightZ * 0.5]}
        intensity={isNight ? 0.35 : 0.46}
        color="#d6e6ff"
      />

      {/* Bola Matahari / Bulan 3D bercahaya yang mengikuti posisi slider */}
      <group position={[orbX, orbY, orbZ]}>
        <mesh userData={{ ignoreGraphicsOverride: true }} raycast={() => {}}>
          <sphereGeometry args={[0.26, 24, 18]} />
          <meshBasicMaterial color={isNight ? '#e0f2fe' : isLowSun ? '#fb923c' : '#fde047'} />
        </mesh>
        <mesh userData={{ ignoreGraphicsOverride: true }} raycast={() => {}}>
          <sphereGeometry args={[0.48, 20, 14]} />
          <meshBasicMaterial
            color={isNight ? '#93c5fd' : isLowSun ? '#fdba74' : '#fef08a'}
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>
      </group>

      {graphics.showLightGizmo && (
        <Line
          points={[
            [orbX, orbY, orbZ],
            [0, 0.9, 0],
          ]}
          color={isNight ? '#93c5fd' : '#f59e0b'}
          lineWidth={2}
          dashed
          dashScale={4}
          dashSize={0.45}
          gapSize={0.3}
        />
      )}

      {!graphics.phongModeEnabled && (
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.75}
            color="#fff4de"
            position={[0, 6, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 6, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.15}
            color="#d6e8ff"
            position={[-6, 3, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={5}
          />
          <Lightformer
            form="rect"
            intensity={1.25}
            color="#ffe5c4"
            position={[6, 2.5, -3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[6, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.45}
            color="#dcfce7"
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[10, 10, 1]}
          />
        </Environment>
      )}
    </>
  );
}

const popupProjVec = new THREE.Vector3();

/** Proyeksikan titik 3D ke layar & jaga agar kartu pop-up tidak pernah terpotong navbar / dock */
function calculateSafePopupPosition(
  el: THREE.Object3D,
  camera: THREE.Camera,
  size: { width: number; height: number },
): number[] {
  popupProjVec.setFromMatrixPosition(el.matrixWorld);
  popupProjVec.project(camera);
  const halfW = size.width / 2;
  const halfH = size.height / 2;
  const rawX = popupProjVec.x * halfW + halfW;
  const rawY = -(popupProjVec.y * halfH) + halfH;

  const minX = 158;
  const maxX = Math.max(minX, size.width - 158);
  const minY = 204;
  const maxY = Math.max(minY, size.height - 254);

  return [
    THREE.MathUtils.clamp(rawX, minX, maxX),
    THREE.MathUtils.clamp(rawY, minY, maxY),
  ];
}

function ActiveSceneContent({ isMobile }: { isMobile: boolean }) {
  const { activeView, weatherMode, sceneTone, selectedPopup, setSelectedPopup } = useAppStore();
  const { graphics } = useGraphicsStore();

  const bgColor = useMemo(
    () => computeDynamicSkyColor(activeView, weatherMode, graphics.lightElevation),
    [activeView, weatherMode, graphics.lightElevation],
  );

  const isNight = sceneTone === 'night';
  const isStorm = activeView === 'plant' && (weatherMode === 'storm' || weatherMode === 'rain');
  const isGolden = !isNight && !isStorm && graphics.lightElevation <= 32;

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 14, 34]} />

      <SkyClouds isNight={isNight} isStorm={isStorm} isGolden={isGolden} />
      {activeView !== 'home' && <CameraRig />}
      <SceneLights />

      {activeView === 'home' ? (
        <HomeDioramaScene isMobile={isMobile} />
      ) : (
        <GraphicsOverride>
          {activeView === 'animal' && <AnimalWorldScene />}
          {activeView === 'plant' && <PlantWorldScene isMobile={isMobile} />}
        </GraphicsOverride>
      )}

      {!isMobile && selectedPopup && selectedPopup.worldPos && (
        <Html
          position={selectedPopup.worldPos}
          center
          zIndexRange={[100, 0]}
          calculatePosition={calculateSafePopupPosition}
        >
          <div
            className={`object-popup-card glass-plate ${selectedPopup.tone === 'animal' ? 'is-animal-popup' : 'is-plant-popup'}`}
            role="dialog"
            aria-label={selectedPopup.title}
          >
            <div className="object-popup-head">
              <div className="object-popup-titles">
                {selectedPopup.eyebrow && (
                  <span className="object-popup-eyebrow">{selectedPopup.eyebrow}</span>
                )}
                <h3>{selectedPopup.title}</h3>
              </div>
              <button
                type="button"
                className="popup-close-btn"
                onClick={() => setSelectedPopup(null)}
                aria-label="Tutup informasi objek"
              >
                ×
              </button>
            </div>
            <div className="object-popup-sub">{selectedPopup.subtitle}</div>
            <p className="object-popup-body">{selectedPopup.description}</p>
            {selectedPopup.fact && (
              <div className="object-popup-fact">
                <strong>Fakta:</strong> {selectedPopup.fact}
              </div>
            )}
          </div>
        </Html>
      )}
    </>
  );
}

function ResetCamIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function FocusEyeIcon({ focused }: { focused: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {focused ? (
        <>
          <path d="M9 9H5V5" />
          <path d="M15 9h4V5" />
          <path d="M9 15H5v4" />
          <path d="M15 15h4v4" />
        </>
      ) : (
        <>
          <path d="M15 3h6v6" />
          <path d="M9 21H3v-6" />
          <path d="M21 3l-7 7" />
          <path d="M3 21l7-7" />
        </>
      )}
    </svg>
  );
}

export function SceneCanvas() {
  const {
    activeView,
    seedPlantingMode,
    gardenCleared,
    compareMode,
    selectedPopup,
    setSelectedPopup,
    triggerCameraReset,
    focusMode,
    toggleFocusMode,
    isMuted,
  } = useAppStore();
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const isMobile = useIsMobileViewport();

  const webglSupported = useMemo(() => isWebGL2Available(), []);
  const is3DView = activeView === 'animal' || activeView === 'plant';

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  if (!webglSupported) {
    if (!is3DView) return null;
    return (
      <StatusOverlay
        title="WebGL 2 Tidak Tersedia"
        message="Browser atau perangkat ini belum mengaktifkan akselerasi WebGL 2 yang dibutuhkan untuk menampilkan dunia 3D LIFEVERSE."
      />
    );
  }

  return (
    <SceneErrorBoundary>
      <div className="canvas-layer">
        <Canvas
          shadows
          frameloop="always"
          dpr={[1, isMobile ? 1.25 : 1.5]}
          camera={{ position: [1.05, 2.35, 7.0], fov: 40, near: 0.1, far: 150 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
          onPointerMissed={() => setSelectedPopup(null)}
          onCreated={({ gl }) => {
            cleanupRef.current?.();
            cleanupRef.current = bindWebGLContextLoss(gl.domElement, setContextLost);
          }}
        >
          <ActiveSceneContent isMobile={isMobile} />
        </Canvas>
      </div>

      {is3DView && contextLost && (
        <StatusOverlay
          title="Koneksi Grafis 3D Terputus"
          message="Konteks WebGL sempat terputus oleh sistem. Tunggu sebentar atau muat ulang halaman untuk melanjutkan."
          actionLabel="Muat Ulang Halaman"
          onAction={() => window.location.reload()}
        />
      )}

      {/* Tombol cepat Reset Kamera & Mode Fokus (sembunyikan HUD) */}
      {is3DView && (
        <div
          className={`scene-quick-tools ${focusMode ? 'is-focused' : ''}`}
          role="group"
          aria-label="Kontrol kamera dan layar"
        >
          <button
            type="button"
            className="quick-tool-btn glass-chrome"
            onClick={() => {
              playSoftClick(isMuted);
              triggerCameraReset();
            }}
            aria-label="Reset posisi kamera"
            title="Reset Kamera"
          >
            <ResetCamIcon />
          </button>
          <button
            type="button"
            className={`quick-tool-btn glass-chrome ${focusMode ? 'is-active-tool' : ''}`}
            onClick={() => {
              playSoftClick(isMuted);
              toggleFocusMode();
            }}
            aria-pressed={focusMode}
            aria-label={focusMode ? 'Tampilkan kontrol' : 'Mode Fokus (Sembunyikan HUD)'}
            title={focusMode ? 'Keluar Mode Fokus' : 'Mode Fokus'}
          >
            <FocusEyeIcon focused={focusMode} />
            {focusMode && <span className="quick-tool-text">Keluar Fokus</span>}
          </button>
        </div>
      )}

      {is3DView && !focusMode && (
        <>
          {!selectedPopup && (
            <div className="scene-hud-hint glass-chrome">
              {seedPlantingMode
                ? 'Mode Tanam Biji aktif: klik titik mana saja di pulau rumput untuk menjatuhkan biji baru!'
                : gardenCleared && activeView === 'plant'
                  ? 'Taman kosong! Klik "Pilih Baru", "Tanam Biji", atau "Biji Acak" untuk menanam tumbuhan baru.'
                  : compareMode && activeView === 'animal'
                    ? 'Mode Bandingkan: Kiri = Metamorfosis Sempurna (ada Pupa), Kanan = Tidak Sempurna (Nimfa, tanpa Pupa).'
                    : 'Geser untuk memutar, scroll untuk zoom, dan klik objek 3D atau titik info pada bagian tubuhnya.'}
            </div>
          )}
          <StageControls />
        </>
      )}

      {is3DView && isMobile && selectedPopup && (
        <div
          className={`popup-mobile-sheet glass-plate ${selectedPopup.tone === 'animal' ? 'is-animal-popup' : 'is-plant-popup'}`}
          role="dialog"
          aria-label={selectedPopup.title}
        >
          <div className="object-popup-head">
            <div className="object-popup-titles">
              {selectedPopup.eyebrow && (
                <span className="object-popup-eyebrow">{selectedPopup.eyebrow}</span>
              )}
              <h3>{selectedPopup.title}</h3>
            </div>
            <button
              type="button"
              className="icon-pill-btn"
              onClick={() => setSelectedPopup(null)}
              aria-label="Tutup informasi objek"
            >
              Tutup
            </button>
          </div>
          <div className="object-popup-sub">{selectedPopup.subtitle}</div>
          <p className="object-popup-body">{selectedPopup.description}</p>
          {selectedPopup.fact && (
            <div className="object-popup-fact">
              <strong>Fakta:</strong> {selectedPopup.fact}
            </div>
          )}
        </div>
      )}
    </SceneErrorBoundary>
  );
}
