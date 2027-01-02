import { useEffect, useMemo } from 'react';
import { useAppStore } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';
import {
  DEFAULT_MANUAL_POINT,
  MANUAL_TEST_PRESET,
  computeSinglePointIllumination,
  formatVec3,
  sphericalToLightPos,
  type Vec3,
} from '../utils/phongMath';

function Vec3EditorRow({
  label,
  dotColor,
  value,
  onChange,
}: {
  label: string;
  dotColor?: string;
  value: Vec3;
  onChange: (next: Vec3) => void;
}) {
  const handleAxis = (axis: 'x' | 'y' | 'z', raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onChange({ ...value, [axis]: parsed });
  };

  return (
    <div className="vec-input-row">
      <span className="vec-input-label">
        {dotColor && <i className="vec-dot" style={{ background: dotColor }} />}
        {label}
      </span>
      <div className="vec-input-triple">
        {(['x', 'y', 'z'] as const).map((axis) => (
          <label key={axis} className="vec-axis-box">
            <span>{axis.toUpperCase()}</span>
            <input
              type="number"
              step="0.5"
              value={value[axis]}
              aria-label={`${label} ${axis.toUpperCase()}`}
              onChange={(e) => handleAxis(axis, e.target.value)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export function GraphicsDemoPanel() {
  const { timeOfDay, setTimeOfDay } = useAppStore();
  const {
    graphics,
    setPanelOpen,
    updateGraphics,
    updateTransform,
    updateManualPoint,
    resetTransform,
    resetAll,
  } = useGraphicsStore();
  const lightLabel = timeOfDay === 'night' ? 'Bulan' : 'Matahari';
  const mp = graphics.manualPoint ?? DEFAULT_MANUAL_POINT;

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

  const applyManualVerificationPreset = () => {
    setTimeOfDay('day');
    updateGraphics({
      phongModeEnabled: true,
      showLightGizmo: true,
      showPhongPointHelper: true,
      ambientIntensity: MANUAL_TEST_PRESET.ambientIntensity,
      diffuseIntensity: MANUAL_TEST_PRESET.diffuseIntensity,
      specularIntensity: MANUAL_TEST_PRESET.specularIntensity,
      shininess: MANUAL_TEST_PRESET.shininess,
      lightAzimuth: MANUAL_TEST_PRESET.lightAzimuth,
      lightElevation: MANUAL_TEST_PRESET.lightElevation,
      manualPoint: {
        point: { ...DEFAULT_MANUAL_POINT.point },
        normal: { ...DEFAULT_MANUAL_POINT.normal },
        lightPos: { ...DEFAULT_MANUAL_POINT.lightPos },
        viewPos: { ...DEFAULT_MANUAL_POINT.viewPos },
        materialHex: DEFAULT_MANUAL_POINT.materialHex,
      },
    });
  };

  const isManualMatched =
    calc.hexBlinn === '#54CC5B' && calc.hexPhong === '#38B03F';

  const hsrHintText = !graphics.showZBufferHelper
    ? 'Centang "Objek Uji" di atas agar cincin & mangkuk uji muncul di layar 3D.'
    : !graphics.depthTestEnabled
      ? 'Depth Test MATI: cincin belakang kini menembus cincin depan.'
      : graphics.backFaceCullingEnabled
        ? 'Back-Face Culling AKTIF: sisi dalam mangkuk hijau disembunyikan GPU agar hemat render.'
        : 'Back-Face Culling MATI: sisi dalam mangkuk hijau kini ikut tergambar (2 sisi).';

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
        <p className="panel-hint-box">{hsrHintText}</p>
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
            onChange={(e) => {
              const az = Number(e.target.value);
              updateGraphics({
                lightAzimuth: az,
                manualPoint: {
                  ...mp,
                  lightPos: sphericalToLightPos(mp.point, az, graphics.lightElevation),
                },
              });
            }}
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
            onChange={(e) => {
              const el = Number(e.target.value);
              updateGraphics({
                lightElevation: el,
                manualPoint: {
                  ...mp,
                  lightPos: sphericalToLightPos(mp.point, graphics.lightAzimuth, el),
                },
              });
            }}
          />
        </label>

        {/* 5. Verifikasi Live Perhitungan 1 Titik Permukaan (Bebas Diubah + Preset Laporan) */}
        <div className="phong-calc-card" aria-label="Verifikasi perhitungan pencahayaan 1 titik">
          <div className="phong-calc-head">
            <span>Uji Manual 1 Titik (Bebas Ubah)</span>
            <button
              type="button"
              className="phong-preset-btn"
              onClick={applyManualVerificationPreset}
            >
              Preset Laporan
            </button>
          </div>

          <label
            className="toggle-row"
            htmlFor="toggle-phong-vectors"
            style={{ minHeight: 30, fontSize: '0.78rem' }}
          >
            <span>Tampilkan Panah Vektor 3D</span>
            <input
              id="toggle-phong-vectors"
              type="checkbox"
              checked={Boolean(graphics.showPhongPointHelper ?? false)}
              onChange={(e) => updateGraphics({ showPhongPointHelper: e.target.checked })}
            />
          </label>

          {/* Input Koordinat & Warna Material Bebas Diubah */}
          <div className="vec-editor-group">
            <Vec3EditorRow
              label="Titik P"
              value={mp.point}
              onChange={(next) => updateManualPoint({ point: next })}
            />
            <Vec3EditorRow
              label="Normal N"
              dotColor="#16a34a"
              value={mp.normal}
              onChange={(next) => updateManualPoint({ normal: next })}
            />
            <Vec3EditorRow
              label="Cahaya L"
              dotColor="#eab308"
              value={mp.lightPos}
              onChange={(next) => updateManualPoint({ lightPos: next }, true)}
            />
            <Vec3EditorRow
              label="Kamera V"
              dotColor="#0284c7"
              value={mp.viewPos}
              onChange={(next) => updateManualPoint({ viewPos: next })}
            />
            <label className="vec-color-row" htmlFor="manual-material-color">
              <span>Warna Material (ka/kd)</span>
              <span className="vec-color-picker-wrap">
                <input
                  id="manual-material-color"
                  type="color"
                  value={mp.materialHex}
                  onChange={(e) => updateManualPoint({ materialHex: e.target.value })}
                />
                <code>{mp.materialHex.toUpperCase()}</code>
              </span>
            </label>
          </div>

          {isManualMatched ? (
            <div className="phong-match-pill">✓ Cocok 100% dengan hitungan manual laporan</div>
          ) : (
            <p className="phong-micro-tip">
              Mode bebas aktif: ubah angka P, N, L, V, atau warna di atas, lalu klik{' '}
              <strong>Preset Laporan</strong> untuk kembali ke soal laporan.
            </p>
          )}

          <div className="phong-vec-grid">
            <span className="phong-vec-row">
              <i className="vec-dot" style={{ background: '#16a34a' }} />
              <strong>N</strong> <small>Normal</small>
              <em>{formatVec3(calc.N)}</em>
            </span>
            <span className="phong-vec-row">
              <i className="vec-dot" style={{ background: '#eab308' }} />
              <strong>L</strong> <small>Cahaya</small>
              <em>{formatVec3(calc.L)}</em>
            </span>
            <span className="phong-vec-row">
              <i className="vec-dot" style={{ background: '#0284c7' }} />
              <strong>V</strong> <small>Kamera</small>
              <em>{formatVec3(calc.V)}</em>
            </span>
            <span className="phong-vec-row">
              <i className="vec-dot" style={{ background: '#8b5cf6' }} />
              <strong>H</strong> <small>Half-Vec</small>
              <em>{formatVec3(calc.H)}</em>
            </span>
            <span className="phong-vec-row">
              <i className="vec-dot" style={{ background: '#ea580c' }} />
              <strong>R</strong> <small>Pantulan</small>
              <em>{formatVec3(calc.R)}</em>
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
