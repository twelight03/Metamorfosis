import type { PlantPartId } from '../three/plants/createPlant';

export type WeatherMode = 'sunny' | 'rain' | 'drought' | 'storm';
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';
export type PlantSpeciesId = 'orchid' | 'tomato' | 'papaya';

export interface TimeOfDayPreset {
  id: TimeOfDay;
  label: string;
  azimuth: number;
  elevation: number;
  tone: 'day' | 'night';
  growthFactor: number;
  summary: string;
}

export const TIME_OF_DAY_PRESETS: Record<TimeOfDay, TimeOfDayPreset> = {
  morning: {
    id: 'morning',
    label: 'Pagi',
    azimuth: 15,
    elevation: 24,
    tone: 'day',
    growthFactor: 0.95,
    summary: 'Cahaya matahari pagi hangat dari timur membantu tumbuhan memulai fotosintesis.',
  },
  day: {
    id: 'day',
    label: 'Siang',
    azimuth: 70,
    elevation: 72,
    tone: 'day',
    growthFactor: 1.0,
    summary: 'Matahari berada tinggi di langit sehingga fotosintesis berlangsung paling optimal.',
  },
  evening: {
    id: 'evening',
    label: 'Sore',
    azimuth: 195,
    elevation: 22,
    tone: 'day',
    growthFactor: 0.85,
    summary: 'Matahari condong ke barat menciptakan cahaya keemasan dan bayangan yang memanjang.',
  },
  night: {
    id: 'night',
    label: 'Malam',
    azimuth: 310,
    elevation: 30,
    tone: 'night',
    growthFactor: 0.3,
    summary: 'Tanpa sinar matahari, fotosintesis berhenti sementara dan permukaan diterangi cahaya bulan beserta bayangannya.',
  },
};

export interface PlantSpeciesMeta {
  id: PlantSpeciesId;
  name: string;
  tagline: string;
  description: string;
  bloomLabel: string;
}

export const PLANT_SPECIES: PlantSpeciesMeta[] = [
  {
    id: 'orchid',
    name: 'Anggrek',
    tagline: 'Tanaman Hias Berbunga',
    description:
      'Menampilkan pertumbuhan batang melengkung, daun berurat, kuncup, dan bunga anggrek 6 kelopak yang mekar bertahap.',
    bloomLabel: '5. Berbunga Mekar',
  },
  {
    id: 'tomato',
    name: 'Tanaman Tomat',
    tagline: 'Siklus Tumbuhan Berbuah',
    description:
      'Sesuai materi siklus tomat: dari biji, akar tumbuh dulu, daun majemuk berkembang, berbunga kuning, lalu berbuah hijau hingga matang merah.',
    bloomLabel: '5. Berbuah Merah',
  },
  {
    id: 'papaya',
    name: 'Tanaman Pepaya',
    tagline: 'Pohon Berdaun Menjari',
    description:
      'Dimulai dari biji hitam kecil, berkecambah, tumbuh batang beruas dan daun lebar menjari, berbunga, lalu menghasilkan buah pepaya matang oranye.',
    bloomLabel: '5. Berbuah Matang',
  },
];

export function getPlantSpeciesById(id: PlantSpeciesId): PlantSpeciesMeta {
  return PLANT_SPECIES.find((p) => p.id === id) ?? PLANT_SPECIES[0];
}

export interface PlantStageInfo {
  id: string;
  label: string;
  growthValue: number;
  summary: string;
}

export interface PlantPartInfo {
  id: PlantPartId;
  title: string;
  subtitle: string;
  description: string;
  position: [number, number, number];
}

export interface WeatherInfo {
  id: WeatherMode;
  label: string;
  growthMultiplier: number;
  tone: 'day' | 'night';
  effectSummary: string;
}

export const PLANT_STAGES: PlantStageInfo[] = [
  {
    id: 'seed',
    label: '1. Biji',
    growthValue: 0.04,
    summary:
      'Siklus hidup tumbuhan dimulai dari biji yang ditanam di tanah subur. Saat disiram teratur, biji bersiap berkecambah.',
  },
  {
    id: 'sprout',
    label: '2. Kecambah',
    growthValue: 0.25,
    summary:
      'Akar tumbuh lebih dahulu menembus tanah untuk menyerap air dan mineral, disusul batang kecil yang muncul ke atas.',
  },
  {
    id: 'young',
    label: '3. Tunas Muda',
    growthValue: 0.54,
    summary:
      'Daun-daun hijau mulai berkembang sehingga tumbuhan muda dapat membuat makanannya sendiri melalui fotosintesis.',
  },
  {
    id: 'adult',
    label: '4. Dewasa & Berbunga',
    growthValue: 0.78,
    summary:
      'Batang makin kokoh, daun melebar menangkap cahaya matahari, dan bunga mulai muncul sebagai persiapan menghasilkan buah.',
  },
  {
    id: 'bloom',
    label: '5. Mekar / Berbuah',
    growthValue: 1.0,
    summary:
      'Bunga mekar sempurna atau berkembang menjadi buah matang yang menyimpan biji baru untuk memulai siklus hidup kembali.',
  },
];

export const PLANT_PARTS: Record<PlantPartId, PlantPartInfo> = {
  roots: {
    id: 'roots',
    title: 'Akar dan Tanah Subur',
    subtitle: 'Penyerap Air & Mineral',
    description:
      'Akar tumbuh lebih dahulu saat biji berkecambah. Akar menopang tanaman di tanah serta menyerap air dan garam mineral.',
    position: [0.35, 0.25, 0.35],
  },
  stem: {
    id: 'stem',
    title: 'Batang Tumbuhan',
    subtitle: 'Penopang & Saluran Air',
    description:
      'Batang menegakkan tubuh tumbuhan agar daun mendapat cahaya matahari, sekaligus mengangkut air dari akar ke daun, bunga, dan buah.',
    position: [0.18, 1.15, 0.12],
  },
  leaf: {
    id: 'leaf',
    title: 'Daun Hijau',
    subtitle: 'Dapur Fotosintesis',
    description:
      'Saat cuaca cerah dan hangat, daun memanfaatkan sinar matahari, air, dan udara untuk membuat makanan bagi seluruh tumbuhan.',
    position: [-0.85, 1.05, 0.35],
  },
  flower: {
    id: 'flower',
    title: 'Bunga & Buah',
    subtitle: 'Alat Perkembangbiakan',
    description:
      'Bunga menarik serangga penyerbuk seperti kupu-kupu dan lebah, lalu berkembang menjadi buah yang berisi biji untuk tanaman baru.',
    position: [0.1, 2.25, 0.18],
  },
};

export const WEATHER_MODES: Record<WeatherMode, WeatherInfo> = {
  sunny: {
    id: 'sunny',
    label: 'Cerah',
    growthMultiplier: 1.25,
    tone: 'day',
    effectSummary:
      'Cuaca cerah dan hangat memberi banyak sinar matahari untuk fotosintesis sehingga tanaman tumbuh cepat.',
  },
  rain: {
    id: 'rain',
    label: 'Hujan Cukup',
    growthMultiplier: 1.5,
    tone: 'day',
    effectSummary:
      'Hujan yang cukup membuat tanah lembap sehingga akar mudah menyerap air dan pertumbuhan tanaman sangat subur.',
  },
  drought: {
    id: 'drought',
    label: 'Kemarau',
    growthMultiplier: 0.35,
    tone: 'day',
    effectSummary:
      'Musim kemarau yang panas dan kering membuat tanah kekurangan air sehingga rumput mengering, daun tampak layu, dan pertumbuhan tanaman melambat.',
  },
  storm: {
    id: 'storm',
    label: 'Badai',
    growthMultiplier: 0.45,
    tone: 'night',
    effectSummary:
      'Angin kencang dan hujan deras dapat mengguncang batang, merusak daun/bunga, dan menghambat pertumbuhan tanaman.',
  },
};

export function getPlantStageFromGrowth(g: number): PlantStageInfo {
  if (g < 0.15) return PLANT_STAGES[0];
  if (g < 0.4) return PLANT_STAGES[1];
  if (g < 0.68) return PLANT_STAGES[2];
  if (g < 0.92) return PLANT_STAGES[3];
  return PLANT_STAGES[4];
}

/** Menghasilkan informasi pop-up terstruktur sesuai jenis tumbuhan & bagian yang diklik */
export function getSpeciesPartPopup(
  species: PlantSpeciesId,
  part: PlantPartId,
): { eyebrow: string; title: string; subtitle: string; description: string } {
  const sp = getPlantSpeciesById(species);
  const base = PLANT_PARTS[part];

  if (species === 'tomato') {
    if (part === 'flower') {
      return {
        eyebrow: sp.name,
        title: 'Buah & Bunga Tomat',
        subtitle: 'Alat Perkembangbiakan',
        description:
          'Bunga kuning tomat berkembang menjadi buah kecil berwarna hijau lalu matang menjadi merah cerah yang menyimpan banyak biji baru.',
      };
    }
    if (part === 'leaf') {
      return {
        eyebrow: sp.name,
        title: 'Daun Majemuk Tomat',
        subtitle: 'Dapur Fotosintesis',
        description:
          'Daun hijau majemuk membuat makanan sendiri dengan bantuan cahaya matahari sehingga tanaman tomat bisa cepat berbunga dan berbuah.',
      };
    }
  }

  if (species === 'papaya') {
    if (part === 'flower') {
      return {
        eyebrow: sp.name,
        title: 'Buah Pepaya Matang',
        subtitle: 'Menyimpan Biji Hitam',
        description:
          'Buah pepaya membesar lalu matang berwarna kuning-oranye. Di dalamnya terdapat banyak biji hitam yang bisa ditanam kembali.',
      };
    }
    if (part === 'leaf') {
      return {
        eyebrow: sp.name,
        title: 'Daun Lebar Menjari',
        subtitle: 'Ciri Khas Pepaya',
        description:
          'Pohon pepaya memiliki daun lebar menjari bertangkai panjang yang efektif menangkap cahaya matahari untuk fotosintesis.',
      };
    }
    if (part === 'stem') {
      return {
        eyebrow: sp.name,
        title: 'Batang Beruas Pepaya',
        subtitle: 'Penopang Mahkota',
        description:
          'Batang pepaya tumbuh tinggi tegak dengan pola ruas bekas tangkai daun untuk menopang mahkota daun dan buah pepaya.',
      };
    }
  }

  return {
    eyebrow: sp.name,
    title: base.title,
    subtitle: base.subtitle,
    description: base.description,
  };
}
