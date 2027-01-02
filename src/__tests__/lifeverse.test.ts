import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ANIMALS_DATA } from '../data/animalsData';
import {
  PLANT_SPECIES,
  PLANT_STAGES,
  TIME_OF_DAY_PRESETS,
  WEATHER_MODES,
  getPlantStageFromGrowth,
} from '../data/plantsData';
import { acquireAnimalStageModel } from '../three/animals/registry';
import { createPapayaPlant, createTomatoPlant } from '../three/plants/createCropPlants';
import { MANUAL_TEST_PRESET, computeSinglePointIllumination } from '../utils/phongMath';

describe('Validasi Aset 3D & Materi LIFEVERSE 3D', () => {
  it('memetakan 3 jenis tumbuhan, 5 tahap pertumbuhan, 4 mode cuaca, & 4 waktu cahaya secara akurat', () => {
    expect(PLANT_SPECIES).toHaveLength(3);
    expect(PLANT_STAGES).toHaveLength(5);
    expect(Object.keys(WEATHER_MODES)).toEqual(['sunny', 'rain', 'drought', 'storm']);
    expect(Object.keys(TIME_OF_DAY_PRESETS)).toEqual(['morning', 'day', 'evening', 'night']);
    expect(getPlantStageFromGrowth(0.05).id).toBe('seed');
    expect(getPlantStageFromGrowth(0.25).id).toBe('sprout');
    expect(getPlantStageFromGrowth(0.55).id).toBe('young');
    expect(getPlantStageFromGrowth(0.8).id).toBe('adult');
    expect(getPlantStageFromGrowth(1.0).id).toBe('bloom');

    expect(WEATHER_MODES.rain.growthMultiplier).toBeGreaterThan(
      WEATHER_MODES.drought.growthMultiplier,
    );
    expect(WEATHER_MODES.storm.tone).toBe('night');
    expect(WEATHER_MODES.drought.tone).toBe('day');
    expect(TIME_OF_DAY_PRESETS.night.tone).toBe('night');
    expect(TIME_OF_DAY_PRESETS.day.growthFactor).toBeGreaterThan(
      TIME_OF_DAY_PRESETS.night.growthFactor,
    );
  });

  it('mencocokkan hasil perhitungan program 1 titik daun P=(0,1,0) dengan perhitungan manual Phong & Blinn-Phong', () => {
    const res = computeSinglePointIllumination({
      ambientIntensity: MANUAL_TEST_PRESET.ambientIntensity,
      diffuseIntensity: MANUAL_TEST_PRESET.diffuseIntensity,
      specularIntensity: MANUAL_TEST_PRESET.specularIntensity,
      shininess: MANUAL_TEST_PRESET.shininess,
      lightAzimuthDeg: MANUAL_TEST_PRESET.lightAzimuth,
      lightElevationDeg: MANUAL_TEST_PRESET.lightElevation,
    });
    expect(res.L.x).toBeCloseTo(0.6, 2);
    expect(res.L.y).toBeCloseTo(0.8, 2);
    expect(res.nDotL).toBeCloseTo(0.8, 2);
    expect(res.R.x).toBeCloseTo(-0.6, 2);
    expect(res.R.y).toBeCloseTo(0.8, 2);
    expect(res.hexBlinn).toBe('#54CC5B');
    expect(res.rgb255Blinn).toEqual([84, 204, 91]);
    expect(res.hexPhong).toBe('#38B03F');
    expect(res.rgb255Phong).toEqual([56, 176, 63]);
  });

  it('membangun model 3D Tanaman Tomat dan Pepaya dengan transisi tahap pertumbuhan mulus', () => {
    const tomato = createTomatoPlant(new THREE.Vector3(0, 0, 0));
    tomato.setGrowth(0.1);
    tomato.setGrowth(1.0);
    expect(tomato.group.children.length).toBeGreaterThan(0);

    const papaya = createPapayaPlant(new THREE.Vector3(0, 0, 0));
    papaya.setGrowth(0.1);
    papaya.setGrowth(1.0);
    expect(papaya.group.children.length).toBeGreaterThan(0);
  });

  it('membangun seluruh 37 model 3D tahapan dari 10 hewan Dunia Hewan tanpa error', async () => {
    expect(ANIMALS_DATA).toHaveLength(10);
    let totalStages = 0;
    for (const animal of ANIMALS_DATA) {
      for (const stage of animal.stages) {
        totalStages += 1;
        const lease = acquireAnimalStageModel(animal.id, stage.id);
        const model = await lease.promise;
        expect(model.group.children.length).toBeGreaterThan(0);
        lease.release();
      }
    }
    expect(totalStages).toBe(37);
  }, 20000);
});
