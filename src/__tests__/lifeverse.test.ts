import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ANIMALS_DATA } from '../data/animalsData';
import {
  PLANT_SPECIES,
  PLANT_STAGES,
  WEATHER_MODES,
  getPlantStageFromGrowth,
} from '../data/plantsData';
import { acquireAnimalStageModel } from '../three/animals/registry';
import { createPapayaPlant, createTomatoPlant } from '../three/plants/createCropPlants';

describe('Validasi Aset 3D & Materi LIFEVERSE 3D', () => {
  it('memetakan 3 jenis tumbuhan, 5 tahap pertumbuhan, & 4 mode cuaca secara akurat', () => {
    expect(PLANT_SPECIES).toHaveLength(3);
    expect(PLANT_STAGES).toHaveLength(5);
    expect(getPlantStageFromGrowth(0.05).id).toBe('seed');
    expect(getPlantStageFromGrowth(0.25).id).toBe('sprout');
    expect(getPlantStageFromGrowth(0.55).id).toBe('young');
    expect(getPlantStageFromGrowth(0.8).id).toBe('adult');
    expect(getPlantStageFromGrowth(1.0).id).toBe('bloom');

    expect(WEATHER_MODES.rain.growthMultiplier).toBeGreaterThan(WEATHER_MODES.night.growthMultiplier);
    expect(WEATHER_MODES.storm.tone).toBe('night');
    expect(WEATHER_MODES.sunny.tone).toBe('day');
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
