# ARSITEKTUR APLIKASI (ARCHITECTURE)

Dokumen ini mendokumentasikan arsitektur teknis aktual aplikasi **LIFEVERSE 3D** hasil integrasi selektif **Insect World** dan **PlantSim** di atas stack React Three Fiber + TypeScript + Vite.

---

## Stack Teknologi dan Versi Aktual

Berdasarkan `package.json` proyek utama **LIFEVERSE 3D**:

| Lapisan | Teknologi | Versi Aktual | Peran dalam LIFEVERSE 3D |
| :--- | :--- | :--- | :--- |
| Bahasa | TypeScript (`strict: true`, `allowJs: true`) | `^5.7.2` | Aplikasi React, store state, data Bab 4 IPAS, builder 3D, dan wrapper modul PlantSim |
| Framework UI | React & React DOM | `^18.3.1` | Beranda 3D editorial, Navbar, Dock Ikon + Stepper, Drawer Materi, dan Panel Grafika |
| Engine 3D | Three.js (`three`, `@types/three`) | `^0.171.0` | Rendering WebGL 2, geometri prosedural, material, kamera, bayangan, & shader |
| Integrasi React–3D | `@react-three/fiber` & `@react-three/drei` | `^8.17.10` / `^9.117.3` | `<Canvas>` persistent, `OrbitControls`, `<Environment>`, `<Billboard>`, `<Html>`, `<Line>` |
| Bundler & Dev Server | Vite & `@vitejs/plugin-react` | `^6.0.7` (terpasang `6.4.6`) / `^4.3.4` | Dev server cepat & build produksi (`base: "./"`) untuk Vercel/GitHub Pages |
| Pengujian | Vitest & jsdom | `^3.2.4` (terpasang `3.2.7`) / `^25.0.1` | Pengujian unit 3 jenis tumbuhan, 4 cuaca, dan seluruh 37 model tahapan 10 hewan |

> **Catatan**: Post-processing berat (`@react-three/postprocessing`, `n8ao`), `<ContactShadows>` per-frame, `transmission` multipass, `createLightBeam`, `createPlantDroplets`, `createFireflies`, backend Cloudflare, dan `download-photos.mjs` **tidak disertakan** agar performa ringan, bebas risiko lisensi, dan hasil pencahayaan Blinn-Phong tetap akurat.

---

## Arsitektur Tingkat Tinggi

LIFEVERSE 3D menggunakan arsitektur **Single-Canvas Persistent Shell**: satu `<Canvas>` WebGL 2 aktif di seluruh halaman (`Beranda`, `Dunia Hewan`, `Dunia Tumbuhan`), sementara lapisan UI React dirender sebagai overlay kaca kristal responsif.

```mermaid
flowchart TD
    UI["Lapisan UI React (Navbar, HomeView, StageControls, InfoPanel, GraphicsDemoPanel)"]
    STATE["State Context (appStore.tsx & graphicsStore.tsx)"]
    CANVAS["Persistent WebGL2 Canvas (SceneCanvas.tsx)"]
    HOME["Diorama Beranda 3D (HomeDioramaScene.tsx)"]
    CAM["Rig Kamera & Proyeksi (CameraRig.tsx)"]
    GFX["Graphics Override (GraphicsOverride.tsx: Transform, Z-Buffer, Blinn-Phong)"]
    ANIMAL["Modul Dunia Hewan (AnimalWorldScene.tsx — 10 Hewan / 37 Tahap)"]
    PLANT["Modul Dunia Tumbuhan (PlantWorldScene.tsx — 3 Tumbuhan & Cuaca)"]
    DATA["Data Materi Bab 4 IPAS (src/data/animalsData.ts & plantsData.ts)"]

    UI <--> STATE
    DATA --> UI
    STATE --> CANVAS
    CANVAS --> HOME
    CANVAS --> CAM
    CANVAS --> GFX
    GFX --> ANIMAL
    GFX --> PLANT
```

---

## Struktur Folder Proyek Aktual

```text
Project Kelompok Grafika Komputer/
├── AGENTS.md
├── README.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── docs/
│   ├── PROJECT_BRIEF.md
│   ├── DESIGN.md
│   ├── REPOSITORY_ANALYSIS.md
│   ├── ARCHITECTURE.md
│   ├── INTEGRATION_PLAN.md
│   ├── GRAPHICS_REQUIREMENTS.md
│   └── TESTING_CHECKLIST.md
├── references/                      # Read-only (tidak pernah diubah)
│   ├── insect-world/
│   └── plant-sim/
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx                     # Entry point React DOM
    ├── App.tsx                      # Shell navigasi, persistent Canvas, Home, Materi, & Panel
    ├── __tests__/
    │   └── lifeverse.test.ts        # Unit test 3 tumbuhan & 37 model tahapan 10 hewan
    ├── state/
    │   ├── appStore.tsx             # State view, hewan/tumbuhan, cuaca, taman, popup, fokus, audio
    │   └── graphicsStore.tsx        # State Panel Grafika (proyeksi, transform, Z-buffer, Blinn-Phong, matahari)
    ├── three/
    │   ├── SceneCanvas.tsx          # Persistent WebGL2 Canvas, langit dinamis, awan, matahari 3D, pop-up aman
    │   ├── CameraRig.tsx            # Perspective/Orthographic switcher, OrbitControls, reset & compare framing
    │   ├── GraphicsOverride.tsx     # Override non-destruktif MeshPhongMaterial, depthTest, & torus uji oklusi
    │   ├── HomeDioramaScene.tsx     # Diorama terarium 3D hidup untuk Beranda + paralaks mouse
    │   ├── webgl.ts                 # Deteksi WebGL 2 & handler context-lost/restored
    │   ├── animals/
    │   │   ├── AnimalWorldScene.tsx # Scene 3D 10 hewan, diorama lumut/kolam, Mode Bandingkan, titik info WebGL
    │   │   ├── registry.ts          # Registry 10 hewan & 37 tahapan (termasuk Katak 5 tahap)
    │   │   ├── modelCache.ts        # Adaptasi LRU VRAM cache + dispose
    │   │   ├── builders/            # kit.ts, surface.ts, eyes.ts, venation.ts, 9 serangga + stages + frog.ts
    │   │   └── motion/              # idle.ts, hover.ts, emerge.ts, types.ts
    │   └── plants/
    │       ├── PlantWorldScene.tsx  # Wrapper R3F terpisah (envBundle vs plantsBundle), tanam biji, titik info WebGL
    │       ├── createPlant.ts       # Anggrek prosedural + perbaikan argumen updateLeaf + setFlowerColor instan
    │       ├── createCropPlants.ts  # Builder prosedural Tanaman Tomat & Tanaman Pepaya
    │       ├── createGround.ts      # Tekstur tanah/lumut prosedural Canvas 2D (pengganti JPEG tak berlisensi)
    │       ├── utils/               # smoothStep.js, randomPointInCircle.js, darkenColor.js
    │       └── vendor/              # createLeaf.js, createFlower.js (+setFlowerColor), createGrass.js, createRain.js, createWetGround.js, createStormController.js, createAirParticles.js
    ├── components/
    │   ├── Navbar.tsx               # 3 tab navigasi, Materi, ikon speaker SVG, & ikon ≡ (Panel) di 3D
    │   ├── HomeView.tsx             # Overlay editorial Beranda 3D minimalis & 2 kartu portal
    │   ├── StageControls.tsx        # Dock ikon SVG + tooltip, drop-up kaca, kontrol matahari, & stepper tahap
    │   ├── InfoPanel.tsx            # Drawer Materi Bab 4 IPAS sinkron dengan objek/tahap aktif
    │   ├── GraphicsDemoPanel.tsx    # Drawer Panel (Proyeksi, Transformasi, Z-Buffer, Blinn-Phong)
    │   └── StatusOverlay.tsx        # SceneErrorBoundary & tampilan error WebGL ramah anak
    ├── data/
    │   ├── animalsData.ts           # Materi 10 hewan (37 tahap) Bab 4 IPAS Subbab A
    │   └── plantsData.ts            # Materi 3 tumbuhan, 5 tahap, 4 cuaca, & pop-up bagian tumbuhan Subbab B
    ├── utils/
    │   └── audio.ts                 # Efek suara prosedural Web Audio API (tanpa file MP3 eksternal)
    └── styles/
        └── global.css               # Sistem desain Crystal Clear Liquid Glass siang/malam & responsif
```

---

## Pipeline Rendering 3D Inti

- **Renderer**: `<Canvas>` React Three Fiber (`src/three/SceneCanvas.tsx`) dengan WebGL 2, `antialias: true`, `dpr={[1, isMobile ? 1.25 : 1.5]}`, `shadows` (`shadow-mapSize` `1024×1024`), `ACESFilmicToneMapping` (`exposure: 1.04`), serta `<Environment resolution={128} frames={1}>` statis sekali bake untuk refleksi alami tanpa beban render per frame.
- **Atmosfer & Cahaya Dinamis**: Warna langit & fog berubah halus mengikuti mode cuaca dan elevasi matahari (`Golden Hour` saat elevasi rendah → siang cerah → hujan/badai → malam), dilengkapi awan 3D melayang (`SkyClouds`) dan bola Matahari/Bulan 3D bercahaya yang posisinya sinkron dengan `DirectionalLight` berbayangan.
- **Z-Buffer (Hidden Surface Removal)**: Aktif secara default (`depthTest: true`, `depthWrite: true`); `GraphicsOverride.tsx` memungkinkan toggle real-time `depthTest` ON/OFF serta menampilkan `Objek Uji Oklusi Z-Buffer` (dua torus oranye/biru saling menyilang).
- **Mode Blinn-Phong (`GraphicsOverride.tsx`)**: Mengganti material objek aktif secara non-destruktif menggunakan `WeakMap` ke `THREE.MeshPhongMaterial` dengan kontrol langsung atas `ambientIntensity`, `diffuseIntensity`, `specularIntensity`, `shininess`, `lightAzimuth`, `lightElevation`, dan `showLightGizmo` (garis sinar `L`).

---

## Performa dan Manajemen Resource

1. **Single Persistent WebGL Context**: Satu `<Canvas>` dipakai di seluruh halaman tanpa recreate context saat berpindah Beranda ↔ Dunia Hewan ↔ Dunia Tumbuhan.
2. **Pemisahan `envBundle` vs `plantsBundle` & Update Warna Instan**:
   - Pada `PlantWorldScene.tsx`, pulau tanah, `4.800` bilah rumput (`2.600` di mobile), batu/jamur, hujan, dan partikel udara dipisah dalam `envBundle` (`[isMobile]`) sehingga tidak dibangun ulang saat mengganti jenis tanaman maupun warna bunga.
   - Mengubah warna bunga Anggrek memanggil `setFlowerColor()` langsung ke uniform shader GLSL & material kuncup secara instan (0ms, tanpa rebuild scene dan tanpa menghapus biji yang sudah ditanam).
3. **Titik Info 3D WebGL Murni**: Seluruh titik info pada hewan (`AnimalWorldScene.tsx`) dan tumbuhan (`PlantWorldScene.tsx`) dirender memakai `<Billboard>` WebGL (0 elemen DOM `<Html>` untuk titik), sehingga tetap mulus 60fps meski ada banyak tanaman di pulau.
4. **Pembersihan Resource (`dispose`)**: LRU cache `modelCache.ts` di Dunia Hewan dan `disposeObject3D()` pada cleanup `useEffect` di Dunia Tumbuhan dan Beranda mencegah kebocoran VRAM.
5. **Safe Viewport Clamping untuk Pop-up 3D**: `calculateSafePopupPosition` pada `<Html>` di `SceneCanvas.tsx` menjaga kartu `.object-popup-card` (`268px`) tetap di area aman agar tidak pernah terpotong navbar atas maupun dock bawah.
