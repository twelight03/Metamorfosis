import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';
import { playSoftClick } from '../utils/audio';
import { ANIMALS_DATA, getAnimalById } from '../data/animalsData';
import {
  PLANT_SPECIES,
  PLANT_STAGES,
  TIME_OF_DAY_PRESETS,
  WEATHER_MODES,
  getPlantSpeciesById,
  getPlantStageFromGrowth,
  type TimeOfDay,
  type WeatherMode,
} from '../data/plantsData';

type OpenMenu = 'species' | 'weather' | 'sun' | null;

const FLOWER_COLORS: { label: string; hex: number; css: string }[] = [
  { label: 'Bunga Merah Muda', hex: 0xf472b6, css: '#f472b6' },
  { label: 'Bunga Jingga', hex: 0xf97316, css: '#f97316' },
  { label: 'Bunga Ungu', hex: 0xa855f7, css: '#a855f7' },
  { label: 'Bunga Kuning', hex: 0xfacc15, css: '#facc15' },
];

/* ---------- Set Ikon SVG Minimalis Konsisten (stroke 2px) ---------- */
function IconButterfly() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 12c-2-4-6-6-8-4s-1 6 2 8c-2 2-1 5 2 5 2 0 4-2 4-5" />
      <path d="M12 12c2-4 6-6 8-4s1 6-2 8c2 2 1 5-2 5-2 0-4-2-4-5" />
      <line x1="12" y1="7" x2="12" y2="19" />
      <path d="M10 5l2 2 2-2" />
    </svg>
  );
}

function IconPlant() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21V11" />
      <path d="M12 14c-4.5 0-7-2.8-7-7 4.2 0 7 2.5 7 7Z" />
      <path d="M12 11c0-4.2 2.8-7 7-7 0 4.2-2.5 7-7 7Z" />
    </svg>
  );
}

function IconWeather({ mode }: { mode: WeatherMode }) {
  if (mode === 'drought') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.5" />
        <line x1="12" y1="2" x2="12" y2="3.5" />
        <line x1="6.4" y1="4.4" x2="7.5" y2="5.5" />
        <line x1="17.6" y1="4.4" x2="16.5" y2="5.5" />
        <line x1="4.5" y1="8.5" x2="6" y2="8.5" />
        <line x1="18" y1="8.5" x2="19.5" y2="8.5" />
        <path d="M5 16c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0" />
        <path d="M6.5 20c1.4-1 2.7-1 4 0s2.6 1 4 0 2.6-1 4 0" />
      </svg>
    );
  }
  if (mode === 'storm') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 16.5A4.5 4.5 0 0 0 17.5 8h-1.3A6 6 0 1 0 5 14.5" />
        <polyline points="13 12 9 18 13 18 11 23" />
      </svg>
    );
  }
  if (mode === 'rain') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 15a4 4 0 0 0 0-8h-1.26A6 6 0 1 0 6 14" />
        <line x1="8" y1="18" x2="7" y2="21" />
        <line x1="12" y1="18" x2="11" y2="21" />
        <line x1="16" y1="18" x2="15" y2="21" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a5 5 0 0 1-.8-9.93A6 6 0 0 1 19.7 11a4 4 0 0 1-2.2 8Z" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4.5" />
      <line x1="12" y1="19.5" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="6.7" y2="6.7" />
      <line x1="17.3" y1="17.3" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="4.5" y2="12" />
      <line x1="19.5" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="19.07" x2="6.7" y2="17.3" />
      <line x1="17.3" y1="6.7" x2="19.07" y2="4.93" />
    </svg>
  );
}

function IconSeed() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3c-3.5 3.6-5.5 6.8-5.5 10a5.5 5.5 0 0 0 11 0c0-3.2-2-6.4-5.5-10Z" />
      <path d="M12 10v6" />
      <path d="M9.5 13.5 12 16l2.5-2.5" />
    </svg>
  );
}

function IconRandom() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="16 3 21 3 21 8" />
      <line x1="4" y1="20" x2="21" y2="3" />
      <polyline points="21 16 21 21 16 21" />
      <line x1="15" y1="15" x2="21" y2="21" />
      <line x1="4" y1="4" x2="9" y2="9" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function IconPlayPause({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <line x1="9" y1="5" x2="9" y2="19" />
        <line x1="15" y1="5" x2="15" y2="19" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="7 4 20 12 7 20 7 4" />
    </svg>
  );
}

function IconInfoPin() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <circle cx="12" cy="8.2" r="0.8" fill="currentColor" />
    </svg>
  );
}

function IconCompare() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="7" height="16" rx="2" />
      <rect x="14" y="4" width="7" height="16" rx="2" />
    </svg>
  );
}

function IconCycle() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 0 1-15.5 6.36" />
      <polyline points="3 16 5.5 18.36 8 16" />
      <path d="M3 12a9 9 0 0 1 15.5-6.36" />
      <polyline points="21 8 18.5 5.64 16 8" />
    </svg>
  );
}

function compassLabel(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  if (norm < 45 || norm >= 315) return 'Timur';
  if (norm < 135) return 'Selatan';
  if (norm < 225) return 'Barat';
  return 'Utara';
}

function stripNumberPrefix(label: string): string {
  return label.replace(/^\d+\.\s*/, '');
}

export function StageControls() {
  const {
    activeView,
    selectedAnimalId,
    setSelectedAnimalId,
    animalStageIndex,
    setAnimalStageIndex,
    animalCycleAutoPlay,
    setAnimalCycleAutoPlay,
    startAnimalCycle,
    compareMode,
    toggleCompareMode,
    timeOfDay,
    setTimeOfDay,
    selectedPlantSpecies,
    setSelectedPlantSpecies,
    plantGrowth,
    setPlantGrowth,
    plantFlowerColor,
    setPlantFlowerColor,
    weatherMode,
    setWeatherMode,
    seedPlantingMode,
    setSeedPlantingMode,
    triggerRandomSeed,
    gardenCleared,
    clearAllPlants,
    isPlaying,
    togglePlaying,
    showHotspots,
    toggleHotspots,
    isMuted,
  } = useAppStore();
  const { graphics, updateGraphics } = useGraphicsStore();

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpenMenu(null);
  }, [activeView]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  const toggleMenu = (menu: OpenMenu) => {
    playSoftClick(isMuted);
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const renderSunDropup = () => {
    const isNight = timeOfDay === 'night';
    const celestialName = isNight ? 'Bulan' : 'Matahari';
    const timePreset = TIME_OF_DAY_PRESETS[timeOfDay];

    return (
      <div className="dropup-anchor">
        <button
          type="button"
          className={`dock-icon-btn ${openMenu === 'sun' ? 'is-active is-sky is-menu-open' : isNight ? 'is-active is-sky' : ''}`}
          onClick={() => toggleMenu('sun')}
          aria-expanded={openMenu === 'sun'}
          aria-haspopup="dialog"
          aria-label={`Waktu & Posisi ${celestialName}`}
          data-tooltip={`Waktu: ${timePreset.label} (${celestialName})`}
        >
          {isNight ? <IconMoon /> : <IconSun />}
        </button>

        {openMenu === 'sun' && (
          <div
            className="dropup-menu sun-popover glass-plate"
            role="dialog"
            aria-label="Atur Waktu, Matahari, Bulan, dan Bayangan"
          >
            <div className="dropup-title">Waktu &amp; Posisi {celestialName}</div>
            <div className="sun-preset-row">
              {(Object.keys(TIME_OF_DAY_PRESETS) as TimeOfDay[]).map((key) => {
                const p = TIME_OF_DAY_PRESETS[key];
                const active = timeOfDay === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`dock-chip ${active ? 'is-active is-sky' : ''}`}
                    onClick={() => {
                      playSoftClick(isMuted);
                      setTimeOfDay(key);
                      updateGraphics({ lightAzimuth: p.azimuth, lightElevation: p.elevation });
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <label className="slider-field">
              <span className="slider-label">
                <span>
                  Arah {celestialName} ({compassLabel(graphics.lightAzimuth)})
                </span>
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
                <span>Tinggi {celestialName}</span>
                <span className="slider-value">{graphics.lightElevation}°</span>
              </span>
              <input
                type="range"
                min={15}
                max={85}
                step={1}
                value={graphics.lightElevation}
                onChange={(e) => updateGraphics({ lightElevation: Number(e.target.value) })}
              />
            </label>

            <label
              className="toggle-row"
              htmlFor="sun-ray-toggle"
              style={{ minHeight: 34, fontSize: '0.82rem' }}
            >
              <span>Tampilkan Garis Sinar</span>
              <input
                id="sun-ray-toggle"
                type="checkbox"
                checked={graphics.showLightGizmo}
                onChange={(e) => updateGraphics({ showLightGizmo: e.target.checked })}
              />
            </label>
          </div>
        )}
      </div>
    );
  };

  if (activeView === 'animal') {
    const animal = getAnimalById(selectedAnimalId);
    const compareStages = [
      { id: 'c1', label: '1. Telur' },
      { id: 'c2', label: '2. Larva / Nimfa' },
      { id: 'c3', label: '3. Pupa / Nimfa' },
      { id: 'c4', label: '4. Dewasa' },
    ];
    const activeStages = compareMode ? compareStages : animal.stages;
    const safeIdx = Math.min(animalStageIndex, activeStages.length - 1);
    const stepProgress =
      activeStages.length > 1 ? (safeIdx / (activeStages.length - 1)) * 100 : 100;

    return (
      <div
        ref={dockRef}
        className="stage-dock glass-chrome"
        role="toolbar"
        aria-label="Kontrol Dunia Hewan"
      >
        <div className="dock-icon-row">
          <div className="dock-icon-group">
            {/* Drop-up Pilih 10 Hewan */}
            <div className="dropup-anchor">
              <button
                type="button"
                className={`dock-icon-btn is-active is-animal ${openMenu === 'species' ? 'is-menu-open' : ''}`}
                onClick={() => toggleMenu('species')}
                aria-expanded={openMenu === 'species'}
                aria-haspopup="listbox"
                aria-label={`Pilih Hewan (${animal.name})`}
                data-tooltip={`Pilih Hewan: ${animal.name}`}
              >
                <IconButterfly />
              </button>

              {openMenu === 'species' && (
                <div
                  className="dropup-menu glass-plate"
                  role="listbox"
                  aria-label="Pilih hewan 3D"
                >
                  <div className="dropup-title">Pilih Hewan ({ANIMALS_DATA.length})</div>
                  <div className="dropup-list">
                    {ANIMALS_DATA.map((item) => {
                      const active = item.id === selectedAnimalId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`dropup-item ${active ? 'is-selected is-animal' : ''}`}
                          onClick={() => {
                            playSoftClick(isMuted);
                            setSelectedAnimalId(item.id);
                            setOpenMenu(null);
                          }}
                        >
                          <span className="dropup-item-name">{item.name}</span>
                          <span className="dropup-item-meta">
                            {item.metamorphosisType === 'Metamorfosis Sempurna'
                              ? 'Sempurna'
                              : 'Tidak Sempurna'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {renderSunDropup()}
          </div>

          <span className="dock-divider" aria-hidden="true" />

          <div className="dock-icon-group">
            <button
              type="button"
              className={`dock-icon-btn ${compareMode ? 'is-active is-sky' : ''}`}
              onClick={() => {
                playSoftClick(isMuted);
                toggleCompareMode();
              }}
              aria-pressed={compareMode}
              aria-label={compareMode ? 'Tutup Mode Bandingkan' : 'Bandingkan Sempurna vs Tidak Sempurna'}
              data-tooltip={compareMode ? 'Tutup Bandingkan' : 'Bandingkan Metamorfosis'}
            >
              <IconCompare />
            </button>

            <button
              type="button"
              className={`dock-icon-btn ${animalCycleAutoPlay ? 'is-active is-animal' : ''}`}
              onClick={() => {
                playSoftClick(isMuted);
                if (animalCycleAutoPlay) {
                  setAnimalCycleAutoPlay(false);
                } else {
                  startAnimalCycle();
                }
              }}
              aria-pressed={animalCycleAutoPlay}
              aria-label={animalCycleAutoPlay ? 'Hentikan Putar Siklus' : 'Putar Siklus Otomatis'}
              data-tooltip={animalCycleAutoPlay ? 'Hentikan Siklus' : 'Putar Siklus Otomatis'}
            >
              <IconCycle />
            </button>

            <button
              type="button"
              className="dock-icon-btn"
              onClick={() => {
                playSoftClick(isMuted);
                togglePlaying();
              }}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? 'Jeda Animasi' : 'Jalankan Animasi'}
              data-tooltip={isPlaying ? 'Jeda Gerak' : 'Putar Gerak'}
            >
              <IconPlayPause playing={isPlaying} />
            </button>

            <button
              type="button"
              className={`dock-icon-btn ${showHotspots ? 'is-active' : ''}`}
              onClick={() => {
                playSoftClick(isMuted);
                toggleHotspots();
              }}
              aria-pressed={showHotspots}
              aria-label={showHotspots ? 'Sembunyikan Titik Info' : 'Tampilkan Titik Info'}
              data-tooltip={showHotspots ? 'Titik Info: Aktif' : 'Titik Info: Sembunyi'}
            >
              <IconInfoPin />
            </button>
          </div>
        </div>

        {/* Connected Lifecycle Stepper Timeline */}
        <div
          className="lifecycle-stepper is-animal-theme"
          role="group"
          aria-label="Tahapan metamorfosis hewan"
        >
          <div className="stepper-track" aria-hidden="true">
            <div className="stepper-track-fill" style={{ width: `${stepProgress}%` }} />
          </div>
          <div className="stepper-nodes">
            {activeStages.map((st, idx) => {
              const isCurrent = idx === safeIdx;
              const isDone = idx < safeIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`stepper-node ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    playSoftClick(isMuted);
                    setAnimalCycleAutoPlay(false);
                    setAnimalStageIndex(idx);
                  }}
                >
                  <span className="stepper-dot" aria-hidden="true">
                    {isDone ? '✓' : idx + 1}
                  </span>
                  <span className="stepper-label">{stripNumberPrefix(st.label)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeView === 'plant') {
    const currentStage = getPlantStageFromGrowth(plantGrowth);
    const currentStageIdx = PLANT_STAGES.findIndex((s) => s.id === currentStage.id);
    const species = getPlantSpeciesById(selectedPlantSpecies);
    const weather = WEATHER_MODES[weatherMode];
    const progressPct = Math.max(0, Math.min(100, ((plantGrowth - 0.02) / 0.98) * 100));

    return (
      <div
        ref={dockRef}
        className="stage-dock glass-chrome"
        role="toolbar"
        aria-label="Kontrol Dunia Tumbuhan"
      >
        <div className="dock-icon-row">
          <div className="dock-icon-group">
            {/* Drop-up Pilih 3 Tumbuhan */}
            <div className="dropup-anchor">
              <button
                type="button"
                className={`dock-icon-btn is-active ${openMenu === 'species' ? 'is-menu-open' : ''}`}
                onClick={() => toggleMenu('species')}
                aria-expanded={openMenu === 'species'}
                aria-haspopup="listbox"
                aria-label={gardenCleared ? 'Pilih Tumbuhan Baru' : `Pilih Tumbuhan (${species.name})`}
                data-tooltip={gardenCleared ? 'Pilih Tumbuhan Baru' : `Tumbuhan: ${species.name}`}
              >
                <IconPlant />
              </button>

              {openMenu === 'species' && (
                <div
                  className="dropup-menu glass-plate"
                  role="listbox"
                  aria-label="Pilih jenis tumbuhan"
                >
                  <div className="dropup-title">Pilih Tumbuhan ({PLANT_SPECIES.length})</div>
                  <div className="dropup-list">
                    {PLANT_SPECIES.map((sp) => {
                      const active = !gardenCleared && sp.id === selectedPlantSpecies;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`dropup-item ${active ? 'is-selected' : ''}`}
                          onClick={() => {
                            playSoftClick(isMuted);
                            setSelectedPlantSpecies(sp.id);
                            setOpenMenu(null);
                          }}
                        >
                          <span className="dropup-item-name">{sp.name}</span>
                          <span className="dropup-item-meta">{sp.tagline}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Drop-up Cuaca */}
            <div className="dropup-anchor">
              <button
                type="button"
                className={`dock-icon-btn ${openMenu === 'weather' ? 'is-active is-sky is-menu-open' : ''}`}
                onClick={() => toggleMenu('weather')}
                aria-expanded={openMenu === 'weather'}
                aria-haspopup="listbox"
                aria-label={`Pilih Cuaca (${weather.label})`}
                data-tooltip={`Cuaca: ${weather.label}`}
              >
                <IconWeather mode={weatherMode} />
              </button>

              {openMenu === 'weather' && (
                <div
                  className="dropup-menu glass-plate"
                  role="listbox"
                  aria-label="Pilih mode cuaca"
                >
                  <div className="dropup-title">Mode Cuaca</div>
                  <div className="dropup-list">
                    {(Object.keys(WEATHER_MODES) as WeatherMode[]).map((modeKey) => {
                      const w = WEATHER_MODES[modeKey];
                      const active = w.id === weatherMode;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`dropup-item ${active ? 'is-selected is-sky' : ''}`}
                          onClick={() => {
                            playSoftClick(isMuted);
                            setWeatherMode(w.id);
                            setOpenMenu(null);
                          }}
                        >
                          <span className="dropup-item-name">{w.label}</span>
                          <span className="dropup-item-meta">Tumbuh {w.growthMultiplier}x</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {renderSunDropup()}
          </div>

          {selectedPlantSpecies === 'orchid' && (
            <>
              <span className="dock-divider" aria-hidden="true" />
              <div className="color-dot-group" role="group" aria-label="Pilih warna bunga">
                {FLOWER_COLORS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    className={`color-dot has-tooltip ${plantFlowerColor === c.hex ? 'is-active' : ''}`}
                    style={{ background: c.css }}
                    onClick={() => setPlantFlowerColor(c.hex)}
                    aria-label={c.label}
                    data-tooltip={c.label}
                  />
                ))}
              </div>
            </>
          )}

          <span className="dock-divider" aria-hidden="true" />

          <div className="dock-icon-group">
            <button
              type="button"
              className={`dock-icon-btn ${seedPlantingMode ? 'is-active is-animal' : ''}`}
              onClick={() => {
                playSoftClick(isMuted);
                setSeedPlantingMode(!seedPlantingMode);
              }}
              aria-pressed={seedPlantingMode}
              aria-label={seedPlantingMode ? 'Batal Tanam Biji' : 'Tanam Biji (Klik Tanah)'}
              data-tooltip={seedPlantingMode ? 'Batal Tanam Biji' : 'Tanam Biji'}
            >
              <IconSeed />
            </button>

            <button
              type="button"
              className="dock-icon-btn"
              onClick={() => {
                playSoftClick(isMuted);
                triggerRandomSeed();
              }}
              aria-label="Tanam Biji Acak"
              data-tooltip="Biji Acak"
            >
              <IconRandom />
            </button>

            <button
              type="button"
              className="dock-icon-btn is-danger-icon"
              onClick={() => {
                playSoftClick(isMuted);
                clearAllPlants();
              }}
              aria-label="Kosongkan Semua Tanaman"
              data-tooltip="Kosongkan Taman"
            >
              <IconTrash />
            </button>

            <button
              type="button"
              className="dock-icon-btn"
              onClick={() => {
                playSoftClick(isMuted);
                togglePlaying();
              }}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? 'Jeda Pertumbuhan' : 'Lanjutkan Pertumbuhan'}
              data-tooltip={isPlaying ? 'Jeda Tumbuh' : 'Mulai Tumbuh'}
            >
              <IconPlayPause playing={isPlaying} />
            </button>

            <button
              type="button"
              className={`dock-icon-btn ${showHotspots ? 'is-active' : ''}`}
              onClick={() => {
                playSoftClick(isMuted);
                toggleHotspots();
              }}
              aria-pressed={showHotspots}
              aria-label={showHotspots ? 'Sembunyikan Titik Info' : 'Tampilkan Titik Info'}
              data-tooltip={showHotspots ? 'Titik Info: Aktif' : 'Titik Info: Sembunyi'}
            >
              <IconInfoPin />
            </button>
          </div>
        </div>

        {/* Connected Plant Growth Stepper Timeline */}
        <div
          className="lifecycle-stepper is-plant-theme"
          role="group"
          aria-label="Tahapan pertumbuhan tumbuhan"
        >
          <div className="stepper-track" aria-hidden="true">
            <div className="stepper-track-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="stepper-nodes">
            {PLANT_STAGES.map((st, idx) => {
              const isCurrent = idx === currentStageIdx;
              const isDone = idx < currentStageIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`stepper-node ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    playSoftClick(isMuted);
                    setPlantGrowth(st.growthValue, true);
                  }}
                >
                  <span className="stepper-dot" aria-hidden="true">
                    {isDone ? '✓' : idx + 1}
                  </span>
                  <span className="stepper-label">{stripNumberPrefix(st.label)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
