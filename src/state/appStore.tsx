import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AnimalId } from '../three/animals/registry';
import { getAnimalById } from '../data/animalsData';
import {
  WEATHER_MODES,
  type PlantSpeciesId,
  type TimeOfDay,
  type WeatherMode,
} from '../data/plantsData';

export type AppView = 'home' | 'animal' | 'plant';
export type SceneTone = 'day' | 'night';

export interface ObjectPopupInfo {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  description: string;
  fact?: string;
  tone?: 'animal' | 'plant';
  worldPos?: [number, number, number];
}

interface AppContextValue {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  sceneTone: SceneTone;
  isMuted: boolean;
  toggleMuted: () => void;
  selectedPopup: ObjectPopupInfo | null;
  setSelectedPopup: (popup: ObjectPopupInfo | null) => void;

  // Dunia Hewan
  selectedAnimalId: AnimalId;
  setSelectedAnimalId: (id: AnimalId) => void;
  animalStageIndex: number;
  setAnimalStageIndex: (idx: number) => void;
  animalCycleAutoPlay: boolean;
  setAnimalCycleAutoPlay: (active: boolean) => void;
  startAnimalCycle: () => void;
  compareMode: boolean;
  toggleCompareMode: () => void;
  setCompareMode: (active: boolean) => void;

  // Waktu & Cahaya (Matahari / Bulan) untuk Hewan & Tumbuhan
  timeOfDay: TimeOfDay;
  setTimeOfDay: (time: TimeOfDay) => void;

  // Dunia Tumbuhan
  selectedPlantSpecies: PlantSpeciesId;
  setSelectedPlantSpecies: (species: PlantSpeciesId) => void;
  plantGrowth: number;
  plantGrowthVersion: number;
  setPlantGrowth: (value: number, fromUser?: boolean) => void;
  plantFlowerColor: number;
  setPlantFlowerColor: (hex: number) => void;
  weatherMode: WeatherMode;
  setWeatherMode: (mode: WeatherMode) => void;
  seedPlantingMode: boolean;
  setSeedPlantingMode: (active: boolean) => void;
  randomSeedVersion: number;
  triggerRandomSeed: () => void;
  gardenCleared: boolean;
  setGardenCleared: (cleared: boolean) => void;
  plantedResetVersion: number;
  clearAllPlants: () => void;

  // Kontrol 3D Umum
  isPlaying: boolean;
  togglePlaying: () => void;
  showHotspots: boolean;
  toggleHotspots: () => void;
  infoPanelOpen: boolean;
  setInfoPanelOpen: (open: boolean) => void;
  toggleInfoPanel: () => void;
  cameraResetVersion: number;
  triggerCameraReset: () => void;
  focusMode: boolean;
  toggleFocusMode: () => void;
  setFocusMode: (active: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeView, setActiveViewState] = useState<AppView>('home');
  const [isMuted, setIsMuted] = useState(false);
  const [selectedPopup, setSelectedPopup] = useState<ObjectPopupInfo | null>(null);

  const [selectedAnimalId, setSelectedAnimalIdState] = useState<AnimalId>('monarch-butterfly');
  const [animalStageIndex, setAnimalStageIndexState] = useState<number>(3);
  const [animalCycleAutoPlay, setAnimalCycleAutoPlay] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<boolean>(false);

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [selectedPlantSpecies, setSelectedPlantSpeciesState] = useState<PlantSpeciesId>('orchid');
  const [plantGrowth, setPlantGrowthState] = useState<number>(0.82);
  const [plantGrowthVersion, setPlantGrowthVersion] = useState<number>(0);
  const [plantFlowerColor, setPlantFlowerColor] = useState<number>(0xf472b6);
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('sunny');
  const [seedPlantingMode, setSeedPlantingMode] = useState<boolean>(false);
  const [randomSeedVersion, setRandomSeedVersion] = useState<number>(0);
  const [gardenCleared, setGardenCleared] = useState<boolean>(false);
  const [plantedResetVersion, setPlantedResetVersion] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [infoPanelOpen, setInfoPanelOpen] = useState(false);
  const [cameraResetVersion, setCameraResetVersion] = useState<number>(0);
  const [focusMode, setFocusMode] = useState<boolean>(false);

  const sceneTone: SceneTone =
    activeView !== 'home' &&
    (timeOfDay === 'night' || (activeView === 'plant' && WEATHER_MODES[weatherMode].tone === 'night'))
      ? 'night'
      : 'day';

  useEffect(() => {
    document.documentElement.dataset.sceneTone = sceneTone;
  }, [sceneTone]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedPopup(null);
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setActiveView = (view: AppView) => {
    setSelectedPopup(null);
    setSeedPlantingMode(false);
    setAnimalCycleAutoPlay(false);
    setFocusMode(false);
    if (view !== 'animal') setCompareMode(false);
    setActiveViewState(view);
  };

  const setSelectedAnimalId = (id: AnimalId) => {
    setSelectedPopup(null);
    setAnimalCycleAutoPlay(false);
    setCompareMode(false);
    setSelectedAnimalIdState(id);
    const animal = getAnimalById(id);
    setAnimalStageIndexState(animal.stages.length - 1);
  };

  const setAnimalStageIndex = (idx: number) => {
    setSelectedPopup(null);
    setAnimalStageIndexState(idx);
  };

  const startAnimalCycle = () => {
    setSelectedPopup(null);
    setIsPlaying(true);
    setAnimalStageIndexState(0);
    setAnimalCycleAutoPlay(true);
  };

  const setSelectedPlantSpecies = (species: PlantSpeciesId) => {
    setSelectedPopup(null);
    setSelectedPlantSpeciesState(species);
    if (gardenCleared) {
      setGardenCleared(false);
      setPlantGrowth(0.08, true);
    } else {
      setPlantGrowthVersion((v) => v + 1);
    }
  };

  const setPlantGrowth = (value: number, fromUser = true) => {
    const clamped = Math.max(0, Math.min(1, value));
    setPlantGrowthState(clamped);
    if (fromUser) {
      setPlantGrowthVersion((v) => v + 1);
    }
  };

  const triggerRandomSeed = () => {
    setSeedPlantingMode(false);
    setRandomSeedVersion((v) => v + 1);
  };

  const clearAllPlants = () => {
    setSelectedPopup(null);
    setSeedPlantingMode(false);
    setGardenCleared(true);
    setPlantGrowth(0.02, true);
    setPlantedResetVersion((v) => v + 1);
  };

  return (
    <AppContext.Provider
      value={{
        activeView,
        setActiveView,
        sceneTone,
        isMuted,
        toggleMuted: () => setIsMuted((p) => !p),
        selectedPopup,
        setSelectedPopup,
        selectedAnimalId,
        setSelectedAnimalId,
        animalStageIndex,
        setAnimalStageIndex,
        animalCycleAutoPlay,
        setAnimalCycleAutoPlay,
        startAnimalCycle,
        compareMode,
        toggleCompareMode: () => {
          setSelectedPopup(null);
          setCompareMode((p) => !p);
        },
        setCompareMode,
        timeOfDay,
        setTimeOfDay,
        selectedPlantSpecies,
        setSelectedPlantSpecies,
        plantGrowth,
        plantGrowthVersion,
        setPlantGrowth,
        plantFlowerColor,
        setPlantFlowerColor,
        weatherMode,
        setWeatherMode,
        seedPlantingMode,
        setSeedPlantingMode,
        randomSeedVersion,
        triggerRandomSeed,
        gardenCleared,
        setGardenCleared,
        plantedResetVersion,
        clearAllPlants,
        isPlaying,
        togglePlaying: () => setIsPlaying((p) => !p),
        showHotspots,
        toggleHotspots: () => setShowHotspots((p) => !p),
        infoPanelOpen,
        setInfoPanelOpen,
        toggleInfoPanel: () => setInfoPanelOpen((p) => !p),
        cameraResetVersion,
        triggerCameraReset: () => setCameraResetVersion((v) => v + 1),
        focusMode,
        toggleFocusMode: () => setFocusMode((p) => !p),
        setFocusMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore harus dipakai di dalam AppProvider');
  return ctx;
}
