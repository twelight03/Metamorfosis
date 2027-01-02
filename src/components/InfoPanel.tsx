import { useEffect } from 'react';
import { useAppStore } from '../state/appStore';
import { getAnimalById } from '../data/animalsData';
import {
  TIME_OF_DAY_PRESETS,
  WEATHER_MODES,
  getPlantSpeciesById,
  getPlantStageFromGrowth,
} from '../data/plantsData';

export function InfoPanel() {
  const {
    activeView,
    infoPanelOpen,
    setInfoPanelOpen,
    selectedAnimalId,
    animalStageIndex,
    timeOfDay,
    selectedPlantSpecies,
    plantGrowth,
    weatherMode,
  } = useAppStore();

  useEffect(() => {
    if (!infoPanelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInfoPanelOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoPanelOpen, setInfoPanelOpen]);

  if (!infoPanelOpen || (activeView !== 'animal' && activeView !== 'plant')) {
    return null;
  }

  if (activeView === 'animal') {
    const animal = getAnimalById(selectedAnimalId);
    const stage = animal.stages[Math.min(animalStageIndex, animal.stages.length - 1)];

    return (
      <aside
        id="info-materi-drawer"
        className="side-drawer glass-plate"
        aria-label="Panel Materi Siklus Hidup Hewan"
      >
        <div className="drawer-header">
          <h2>Materi</h2>
          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => setInfoPanelOpen(false)}
            aria-label="Tutup Panel Materi"
          >
            Tutup
          </button>
        </div>

        <span className="world-card-tag is-animal">{animal.metamorphosisType}</span>

        <div className="info-block">
          <h3>
            {animal.name} ({stage.label})
          </h3>
          <p>{stage.summary}</p>
        </div>

        <div className="info-block">
          <h4>Fakta Menarik</h4>
          <p>{stage.funFact}</p>
        </div>

        <div className="info-block">
          <h4>Peran di Alam</h4>
          <p>{animal.ecologicalRole}</p>
        </div>

        <div className="info-block">
          <h4>Upaya Pelestarian</h4>
          <p>{animal.conservationTip}</p>
        </div>
      </aside>
    );
  }

  const stage = getPlantStageFromGrowth(plantGrowth);
  const weather = WEATHER_MODES[weatherMode];
  const timeInfo = TIME_OF_DAY_PRESETS[timeOfDay];
  const species = getPlantSpeciesById(selectedPlantSpecies);

  return (
    <aside
      id="info-materi-drawer"
      className="side-drawer glass-plate"
      aria-label="Panel Materi Pertumbuhan Tumbuhan"
    >
      <div className="drawer-header">
        <h2>Materi</h2>
        <button
          type="button"
          className="icon-pill-btn"
          onClick={() => setInfoPanelOpen(false)}
          aria-label="Tutup Panel Materi"
        >
          Tutup
        </button>
      </div>

      <span className="world-card-tag is-plant">
        {species.name} • {stage.label}
      </span>

      <div className="info-block">
        <h3>{species.tagline}</h3>
        <p>{species.description}</p>
      </div>

      <div className="info-block">
        <h4>Tahap Saat Ini</h4>
        <p>{stage.summary}</p>
      </div>

      <div className="info-block">
        <h4>Pengaruh Cuaca ({weather.label})</h4>
        <p>{weather.effectSummary}</p>
      </div>

      <div className="info-block">
        <h4>Waktu &amp; Cahaya ({timeInfo.label})</h4>
        <p>{timeInfo.summary}</p>
      </div>

      <div className="info-block">
        <h4>Upaya Merawat &amp; Melestarikan</h4>
        <p>
          Menyiram tanaman secara rutin saat kemarau, menanam kembali pohon, serta melindungi
          tanaman dari penebangan liar dan hama.
        </p>
      </div>
    </aside>
  );
}
