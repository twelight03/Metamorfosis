import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  DEFAULT_MANUAL_POINT,
  lightPosToSpherical,
  type ManualPointConfig,
} from '../utils/phongMath';

export type ProjectionMode = 'perspective' | 'orthographic';

export interface TransformState {
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

export interface GraphicsState {
  panelOpen: boolean;
  projectionMode: ProjectionMode;
  fov: number;
  transform: TransformState;
  depthTestEnabled: boolean;
  backFaceCullingEnabled: boolean;
  showZBufferHelper: boolean;
  phongModeEnabled: boolean;
  showLightGizmo: boolean;
  showPhongPointHelper: boolean;
  ambientIntensity: number;
  diffuseIntensity: number;
  specularIntensity: number;
  shininess: number;
  lightAzimuth: number;
  lightElevation: number;
  manualPoint: ManualPointConfig;
}

const DEFAULT_TRANSFORM: TransformState = {
  posX: 0,
  posY: 0,
  posZ: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  scale: 1,
};

const DEFAULT_GRAPHICS: GraphicsState = {
  panelOpen: false,
  projectionMode: 'perspective',
  fov: 40,
  transform: { ...DEFAULT_TRANSFORM },
  depthTestEnabled: true,
  backFaceCullingEnabled: true,
  showZBufferHelper: false,
  phongModeEnabled: false,
  showLightGizmo: false,
  showPhongPointHelper: false,
  ambientIntensity: 0.45,
  diffuseIntensity: 1.25,
  specularIntensity: 0.8,
  shininess: 32,
  lightAzimuth: 45,
  lightElevation: 48,
  manualPoint: {
    point: { ...DEFAULT_MANUAL_POINT.point },
    normal: { ...DEFAULT_MANUAL_POINT.normal },
    lightPos: { ...DEFAULT_MANUAL_POINT.lightPos },
    viewPos: { ...DEFAULT_MANUAL_POINT.viewPos },
    materialHex: DEFAULT_MANUAL_POINT.materialHex,
  },
};

interface GraphicsContextValue {
  graphics: GraphicsState;
  setPanelOpen: (open: boolean) => void;
  togglePanel: () => void;
  updateGraphics: (patch: Partial<GraphicsState>) => void;
  updateTransform: (patch: Partial<TransformState>) => void;
  updateManualPoint: (patch: Partial<ManualPointConfig>, syncLight?: boolean) => void;
  resetTransform: () => void;
  resetAll: () => void;
}

const GraphicsContext = createContext<GraphicsContextValue | null>(null);

export function GraphicsProvider({ children }: { children: ReactNode }) {
  const [graphics, setGraphics] = useState<GraphicsState>(DEFAULT_GRAPHICS);

  const setPanelOpen = (open: boolean) =>
    setGraphics((prev) => ({ ...prev, panelOpen: open }));

  const togglePanel = () =>
    setGraphics((prev) => ({ ...prev, panelOpen: !prev.panelOpen }));

  const updateGraphics = (patch: Partial<GraphicsState>) =>
    setGraphics((prev) => ({ ...prev, ...patch }));

  const updateTransform = (patch: Partial<TransformState>) =>
    setGraphics((prev) => ({
      ...prev,
      transform: { ...prev.transform, ...patch },
    }));

  const updateManualPoint = (patch: Partial<ManualPointConfig>, syncLight = false) =>
    setGraphics((prev) => {
      const nextMp: ManualPointConfig = {
        ...prev.manualPoint,
        ...patch,
      };
      if (syncLight) {
        const sph = lightPosToSpherical(nextMp.point, nextMp.lightPos);
        return {
          ...prev,
          manualPoint: nextMp,
          lightAzimuth: sph.azimuth,
          lightElevation: sph.elevation,
        };
      }
      return { ...prev, manualPoint: nextMp };
    });

  const resetTransform = () =>
    setGraphics((prev) => ({ ...prev, transform: { ...DEFAULT_TRANSFORM } }));

  const resetAll = () =>
    setGraphics((prev) => ({
      ...DEFAULT_GRAPHICS,
      manualPoint: {
        point: { ...DEFAULT_MANUAL_POINT.point },
        normal: { ...DEFAULT_MANUAL_POINT.normal },
        lightPos: { ...DEFAULT_MANUAL_POINT.lightPos },
        viewPos: { ...DEFAULT_MANUAL_POINT.viewPos },
        materialHex: DEFAULT_MANUAL_POINT.materialHex,
      },
      panelOpen: prev.panelOpen,
    }));

  return (
    <GraphicsContext.Provider
      value={{
        graphics,
        setPanelOpen,
        togglePanel,
        updateGraphics,
        updateTransform,
        updateManualPoint,
        resetTransform,
        resetAll,
      }}
    >
      {children}
    </GraphicsContext.Provider>
  );
}

export function useGraphicsStore() {
  const ctx = useContext(GraphicsContext);
  if (!ctx) throw new Error('useGraphicsStore harus dipakai di dalam GraphicsProvider');
  return ctx;
}
