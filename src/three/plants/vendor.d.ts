import * as THREE from 'three';

declare module './vendor/createLeaf.js' {
  export function createLeaf(options?: Record<string, unknown>): THREE.Group;
  export function updateLeaf(
    leaf: THREE.Group,
    elapsedTime: number,
    cursorPosition: THREE.Vector3 | null,
    fireflyPositions?: THREE.Vector3[],
    rainAmount?: number,
    lightningIntensity?: number,
    stormWind?: number,
    isNight?: boolean,
    droughtAmount?: number,
  ): void;
}

declare module './vendor/createFlower.js' {
  export function createFlower(options?: Record<string, unknown>): THREE.Group;
  export function updateFlowerGrowth(flower: THREE.Group, growth: number): void;
  export function setFlowerColor(flower: THREE.Group, color: number): void;
  export function updateFlower(
    flower: THREE.Group,
    elapsedTime: number,
    cursorPosition: THREE.Vector3 | null,
    fireflyPositions?: THREE.Vector3[],
    lightningIntensity?: number,
    isNight?: boolean,
  ): void;
}

declare module './vendor/createGrass.js' {
  export function createGrass(options?: { radius?: number; bladeCount?: number }): THREE.Mesh;
  export function animateGrass(
    grass: THREE.Mesh,
    elapsedTime: number,
    cursorPosition?: THREE.Vector3 | null,
    droughtAmount?: number,
    nightAmount?: number,
  ): void;
}

declare module './vendor/createRain.js' {
  export interface RainBundle {
    group: THREE.Group;
    setActive: (value: boolean) => void;
    update: (deltaTime: number, windStrength: number, windDirection: THREE.Vector2) => void;
  }
  export function createRain(options?: {
    count?: number;
    radius?: number;
    height?: number;
    groundY?: number;
    splashCount?: number;
  }): RainBundle;
}

declare module './vendor/createWetGround.js' {
  export interface WetGroundBundle {
    mesh: THREE.Mesh;
    update: (deltaTime: number, rainIntensity: number) => void;
  }
  export function createWetGround(options?: { radius?: number; y?: number }): WetGroundBundle;
}

declare module './vendor/createStormController.js' {
  export interface StormController {
    state: {
      enabled: boolean;
      rainIntensity: number;
      windStrength: number;
      targetWindStrength: number;
      windDirection: THREE.Vector2;
      lightningFlash: number;
      skyDarkness: number;
    };
    setEnabled: (value: boolean) => void;
    toggle: () => void;
    update: (deltaTime: number, elapsedTime: number) => void;
  }
  export function createStormController(): StormController;
}

declare module './vendor/createAirParticles.js' {
  export function createAirParticles(options?: { count?: number }): THREE.Points;
  export function animateAirParticles(
    particles: THREE.Points,
    elapsedTime: number,
    isNight: boolean,
  ): void;
}

declare module './utils/smoothStep.js' {
  export function smoothstep(edge0: number, edge1: number, x: number): number;
}
