import { useEffect, useMemo } from 'react';
import { useAppStore } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';
import {
  MANUAL_TEST_PRESET,
  computeSinglePointIllumination,
  formatVec3,
} from '../utils/phongMath';

export function GraphicsDemoPanel() {
  const { timeOfDay, setTimeOfDay } = useAppStore();
  const {
    graphics,
    setPanelOpen,
    updateGraphics,
    updateTransform,
    resetTransform,
    resetAll,
  } = useGraphicsStore();
  const lightLabel = timeOfDay === 'night' ? 'Bulan' : 'Matahari';

  const calc = useMemo(
    () =>
      computeSinglePointIllumination({
        ambientIntensity: graphics.ambientIntensity,
        diffuseIntensity: graphics.diffuseIntensity,
        specularIntensity: graphics.specularIntensity,
        shininess: graphics.shininess,
        lightAzimuthDeg: graphics.lightAzimuth,
        lightElevationDeg: graphics.lightElevation,
      }),
    [
      graphics.ambientIntensity,
      graphics.diffuseIntensity,
      graphics.specularIntensity,
      graphics.shininess,
      graphics.lightAzimuth,
      graphics.lightElevation,
    ],
  );

  const applyManualVerificationPreset = () => {
    setTimeOfDay('day');
    updateGraphics({
      phongModeEnabled: true,
      showLightGizmo: true,
      ...MANUAL_TEST_PRESET,
    });
  };

  useEffect(() => {
    if (!graphics.panelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [graphics.panelOpen, setPanelOpen]);

  if (!graphics.panelOpen) return null;

  return (
    <aside
      id="graphics-demo-drawer"
      className="side-drawer glass-plate"
      aria-label="Panel Kontrol Grafika"
    >
      <div className="drawer-header">
        <h2>Panel</h2>
        <button
          type="button"
          className="icon-pill-btn"
          onClick={() => setPanelOpen(false)}
          aria-label="Tutup Panel"
        >
          Tutup
        </button>
      </div>

      {/* 1. Proyeksi 3D */}
      <section className="drawer-section">
        <h3>1. Proyeksi 3D</h3>
        <div className="segmented-row" role="group" aria-label="Pilih mode proyeksi kamera">
          <button
            type="button"
            className={`seg-btn ${graphics.projectionMode === 'perspective' ? 'is-active' : ''}`}
            onClick={() => updateGraphics({ projectionMode: 'perspective' })}
          >
            Perspektif
          </button>
          <button
            type="button"
            className={`seg-btn ${graphics.projectionMode === 'orthographic' ? 'is-active' : ''}`}
            onClick={() => updateGraphics({ projectionMode: 'orthographic' })}
          >
            Ortografik
          </button>
        </div>

        {graphics.projectionMode === 'perspective' && (
          <label className="slider-field">
            <span className="slider-label">
              <span>Field of View (FOV)</span>
              <span className="slider-value">{graphics.fov}°</span>
            </span>
            <input
              type="range"
              min={25}
              max={75}
              step={1}
              value={graphics.fov}
              onChange={(e) => updateGraphics({ fov: Number(e.target.value) })}
            />
          </label>
        )}
      </section>

      {/* 2. Transformasi 3D */}
      <section className="drawer-section">
        <h3>2. Transformasi 3D</h3>
        <label className="slider-field">
          <span className="slider-label">
            <span>Translasi X</span>
            <span className="slider-value">{graphics.transform.posX.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={graphics.transform.posX}
            onChange={(e) => updateTransform({ posX: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Translasi Y</span>
            <span className="slider-value">{graphics.transform.posY.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-1.5}
            max={2.0}
            step={0.1}
            value={graphics.transform.posY}
            onChange={(e) => updateTransform({ posY: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Rotasi Y</span>
            <span className="slider-value">{graphics.transform.rotY}°</span>
          </span>
          <input
            type="range"
            min={-180}
            max={180}
            step={5}
            value={graphics.transform.rotY}
            onChange={(e) => updateTransform({ rotY: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Rotasi X</span>
            <span className="slider-value">{graphics.transform.rotX}°</span>
          </span>
          <input
            type="range"
            min={-90}
            max={90}
            step={5}
            value={graphics.transform.rotX}
            onChange={(e) => updateTransform({ rotX: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Skala Seragam</span>
            <span className="slider-value">{graphics.transform.scale.toFixed(2)}x</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={1.8}
            step={0.05}
            value={graphics.transform.scale}
            onChange={(e) => updateTransform({ scale: Number(e.target.value) })}
          />
        </label>

        <button type="button" className="btn-secondary" onClick={resetTransform}>
          Reset Transformasi
        </button>
      </section>

      {/* 3. Z-Buffer & Back-Face Culling (HSR) */}
      <section className="drawer-section">
        <h3>3. Z-Buffer &amp; Back-Face Culling</h3>
        <label className="toggle-row" htmlFor="toggle-depth-test">
          <span>Aktifkan Depth Test (Z-Buffer)</span>
          <input
            id="toggle-depth-test"
            type="checkbox"
            checked={graphics.depthTestEnabled}
            onChange={(e) => updateGraphics({ depthTestEnabled: e.target.checked })}
          />
        </label>
        <label className="toggle-row" htmlFor="toggle-backface-culling">
          <span>Back-Face Culling (FrontSide)</span>
          <input
            id="toggle-backface-culling"
            type="checkbox"
            checked={Boolean(graphics.backFaceCullingEnabled ?? true)}
            onChange={(e) => updateGraphics({ backFaceCullingEnabled: e.target.checked })}
          />
        </label>
        <label className="toggle-row" htmlFor="toggle-zbuffer-helper">
          <span>Objek Uji Oklusi &amp; Culling</span>
          <input
            id="toggle-zbuffer-helper"
            type="checkbox"
            checked={graphics.showZBufferHelper}
            onChange={(e) => updateGraphics({ showZBufferHelper: e.target.checked })}
          />
        </label>
      </section>

      {/* 4. Pencahayaan Blinn-Phong */}
      <section className="drawer-section">
        <h3>4. Pencahayaan Blinn-Phong</h3>
        <label className="toggle-row" htmlFor="toggle-phong-mode">
          <span>Mode Material Blinn-Phong</span>
          <input
            id="toggle-phong-mode"
            type="checkbox"
            checked={graphics.phongModeEnabled}
            onChange={(e) =>
              updateGraphics({
                phongModeEnabled: e.target.checked,
                showLightGizmo: e.target.checked ? true : graphics.showLightGizmo,
              })
            }
          />
        </label>
        <label className="toggle-row" htmlFor="toggle-light-gizmo">
          <span>Tampilkan Sumber Cahaya (L)</span>
          <input
            id="toggle-light-gizmo"
            type="checkbox"
            checked={graphics.showLightGizmo}
            onChange={(e) => updateGraphics({ showLightGizmo: e.target.checked })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Ambient</span>
            <span className="slider-value">{graphics.ambientIntensity.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={graphics.ambientIntensity}
            onChange={(e) => updateGraphics({ ambientIntensity: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Diffuse (Matahari)</span>
            <span className="slider-value">{graphics.diffuseIntensity.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={2.5}
            step={0.05}
            value={graphics.diffuseIntensity}
            onChange={(e) => updateGraphics({ diffuseIntensity: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Specular (Kilap)</span>
            <span className="slider-value">{graphics.specularIntensity.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={graphics.specularIntensity}
            disabled={!graphics.phongModeEnabled}
            onChange={(e) => updateGraphics({ specularIntensity: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Shininess (n)</span>
            <span className="slider-value">{graphics.shininess}</span>
          </span>
          <input
            type="range"
            min={4}
            max={128}
            step={4}
            value={graphics.shininess}
            disabled={!graphics.phongModeEnabled}
            onChange={(e) => updateGraphics({ shininess: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Arah {lightLabel} (Azimuth)</span>
            <span className="slider-value">{graphics.lightAzimuth}°</span>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={graphics.lightAzimuth}
            onChange={(e) => updateGraphics({ lightAzimuth: Number(e.target.value) })}
          />
        </label>

        <label className="slider-field">
          <span className="slider-label">
            <span>Tinggi {lightLabel} (Elevasi)</span>
            <span className="slider-value">{graphics.lightElevation.toFixed(1)}°</span>
          </span>
          <input
            type="range"
            min={15}
            max={85}
            step={1}
            value={Math.round(graphics.lightElevation)}
            onChange={(e) => updateGraphics({ lightElevation: Number(e.target.value) })}
          />
        </label>

        {/* 5. Verifikasi Live Perhitungan 1 Titik Permukaan (Cocok dengan Perhitungan Manual) */}
        <div className="phong-calc-card" aria-label="Verifikasi perhitungan pencahayaan 1 titik">
          <div className="phong-calc-head">
            <span>Uji 1 Titik Daun P=(0,1,0)</span>
            <button
              type="button"
              className="phong-preset-btn"
              onClick={applyManualVerificationPreset}
            >
              Set Uji Manual
            </button>
          </div>

          <div className="phong-vec-grid">
            <span>
              <strong>N</strong> {formatVec3(calc.N)}
            </span>
            <span>
              <strong>L</strong> {formatVec3(calc.L)}
            </span>
            <span>
              <strong>V</strong> {formatVec3(calc.V)}
            </span>
            <span>
              <strong>H</strong> {formatVec3(calc.H)}
            </span>
            <span>
              <strong>R</strong> {formatVec3(calc.R)}
            </span>
            <span>
              <strong>N·L</strong> {calc.nDotL.toFixed(2)} · <strong>N·H</strong>{' '}
              {calc.nDotH.toFixed(2)}
            </span>
          </div>

          <div className="phong-result-list">
            <div className="phong-result-row">
              <span
                className="phong-swatch"
                style={{ backgroundColor: calc.hexBlinn }}
                aria-hidden="true"
              />
              <span className="phong-result-label">Blinn-Phong</span>
              <span className="phong-result-val">
                RGB({calc.rgb255Blinn.join(', ')}) {calc.hexBlinn}
              </span>
            </div>
            <div className="phong-result-row">
              <span
                className="phong-swatch"
                style={{ backgroundColor: calc.hexPhong }}
                aria-hidden="true"
              />
              <span className="phong-result-label">Phong Klasik</span>
              <span className="phong-result-val">
                RGB({calc.rgb255Phong.join(', ')}) {calc.hexPhong}
              </span>
            </div>
          </div>
        </div>

        <button type="button" className="btn-secondary" onClick={resetAll}>
          Reset Semua Parameter
        </button>
      </section>
    </aside>
  );
}
