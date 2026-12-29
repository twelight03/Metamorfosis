# ANALISIS REPOSITORY (REPOSITORY ANALYSIS)

Dokumen ini berisi hasil inspeksi faktual terhadap dua repository referensi (**Insect World** dan **PlantSim**) sebelum penyusunan arsitektur dan rencana integrasi **LIFEVERSE 3D**. Seluruh temuan didasarkan pada pemeriksaan langsung terhadap isi file aktual di folder `references/`.

---

## Metode dan Tanggal Pemeriksaan

- **Tanggal Pemeriksaan**: 30 Desember 2026
- **Metode**: Clone dangkal (`git clone --depth 1`) ke folder read-only `references/insect-world/` dan `references/plant-sim/`, dilanjutkan pembacaan langsung file konfigurasi (`package.json`, `package-lock.json`, `vite.config.*`, `tsconfig.json`), dokumentasi (`README*`, `LICENSE`, `NOTICE*`, laporan PDF), entry point HTML/JS/TS, modul rendering/shader/animasi 3D, serta audit daftar aset dan lisensi.
- **Prinsip**: Tidak ada file di dalam `references/` yang diubah; setiap informasi yang tidak ditemukan di repository ditandai secara eksplisit sebagai *belum ditemukan / perlu verifikasi*.

---

## Repository A: Insect World

- **URL Repository**: https://github.com/xr843/insect-world
- **Lokasi Clone Lokal**: `references/insect-world/`

### Gambaran Umum dan Cara Menjalankan

**Insect World** (`0.1.0`, penulis `xr843`) adalah panduan lapangan serangga 3D interaktif berbasis browser yang memuat **63 spesies serangga dewasa** lintas 14 ordo, serta **74 file model tahap siklus hidup** untuk **28 spesies** (metamorfosis sempurna dan tidak sempurna). Seluruh model 3D dan tekstur permukaannya dibuat **100% secara prosedural** di TypeScript/Canvas 2D tanpa file model eksternal (`.glb`/`.gltf`/`.obj`) maupun gambar tekstur lokal (`references/insect-world/README.en.md:11-44`, `references/insect-world/src/three/builders/surface.ts:9-12`).

- **Kebutuhan Runtime**: Node.js `>=22.13.0` (`references/insect-world/package.json:66-68`).
- **Perintah Menjalankan dan Build** (`references/insect-world/package.json:19-37`, `references/insect-world/vite.config.ts:7`):
  - `npm run dev` — menjalankan Vite dev server pada port `5178` (`http://localhost:5178` untuk aplikasi utama, `http://localhost:5178/preview.html` untuk model debug bench).
  - `npm run prebuild` — menjalankan `node scripts/download-photos.mjs` (mengunduh foto iNaturalist ke `public/photos/`).
  - `npm run build` — menjalankan `tsc --noEmit && vite build` (multi-entry: `index.html`, `en/index.html`, `preview.html`).
  - `npm run postbuild` — menjalankan `node scripts/make-species-pages.mjs` (halaman SEO statis).
  - `npm run preview` — menjalankan `vite preview`.
  - `npm run typecheck` — menjalankan `tsc --noEmit`.
  - `npm test` — menjalankan `vitest run`.
  - `npm run test:browser` — menjalankan `node scripts/audit-smoke.mjs` (Playwright).

### Struktur Proyek

Total file di luar `.git`: **533 file (~13,62 MB)**.

- **Root (`references/insect-world/`)** — 12 file: `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `wrangler.toml`, `index.html`, `preview.html`, `LICENSE`, `NOTICE-photos.md`, `README.md`, `README.en.md`, `.gitignore`.
- **`src/`** — 382 file:
  - Entry & utilitas inti: `src/App.tsx`, `src/main.tsx`, `src/main.en.tsx`, `src/preview.tsx`, `src/analytics.ts`, `src/perf.ts`, `src/theme.ts`.
  - **`src/three/`** (229 file): `InsectCanvas.tsx`, `PostFX.tsx`, `registry.ts`, `stages.ts`, `modelCache.ts`, `framing.ts`, `webgl.ts`, `motion/` (`idle.ts`, `hover.ts`, `emerge.ts`, `types.ts`, `index.ts`), `builders/` (63 builder spesies + `kit.ts`, `surface.ts`, `eyes.ts`, `venation.ts`), `builders/stages/` (74 file tahap siklus hidup), dan `__tests__/`.
  - **`src/components/`** (63 file): `TopBar`, `LibraryPanel`, `Stage`, `DetailPanel`, `BottomCards`, `Discovery`, `CompareBar`, `Gallery`, `NotesPanel`, `FeedbackDialog`, `SpeciesPhoto`, `InsectGlyph`, beserta CSS Modules dan unit test.
  - **`src/data/`** (29 file): `types.ts`, `insects.zh.ts`, `insects.en.ts`, `guides.zh.ts`, `guides.en.ts`, `parts.ts`, `photos.json`, `photoPolicy.ts`.
  - **`src/i18n/`** (28 file): `LocaleProvider.tsx`, `zh.ts`, `en.ts`, `orders.ts`, `useT.ts`, `_parts/`.
  - **`src/hooks/`** (6 file): `useModelLease.ts`, `useFieldNotes.ts`, `useFeedbackSubmit.ts`.
  - **`src/feedback/`** (6 file) & **`src/styles/`** (3 file).
- **`public/`** (75 file, ~6,62 MB): `og/` (63 gambar OpenGraph PNG ~6,41 MB), `favicon.*`, `theme-boot.js`, `font-boot.js`, `_headers`, `robots.txt`.
- **`en/`** (`en/index.html`), **`functions/`** (Cloudflare Pages Functions), **`db/`** (Cloudflare D1 SQLite), **`scripts/`** (18 script Node), **`docs/`** (39 file), **`.github/workflows/ci.yml`**.

### Teknologi dan Dependensi

Berdasarkan `references/insect-world/package.json` dan `references/insect-world/tsconfig.json`:

- **Bahasa**: TypeScript `^5.7.2` (strict mode, `target: ES2022`, `jsx: react-jsx`), CSS Modules + CSS global.
- **Framework UI**: `react` `^18.3.1`, `react-dom` `^18.3.1`.
- **Engine 3D & Post-Processing**:
  - `three` `^0.171.0` (`@types/three` `^0.171.0`), khusus WebGL 2 (`src/three/webgl.ts:12-13`).
  - `@react-three/fiber` `^8.17.10`
  - `@react-three/drei` `^9.117.3`
  - `@react-three/postprocessing` `^2.19.1`, `postprocessing` `^6.39.4`, `n8ao` `^1.10.3`.
- **Bundler & Pengujian**: `vite` `^6.0.7`, `@vitejs/plugin-react` `^4.3.4`, `vitest` `4.1.11`, `jsdom` `^25.0.1`, `@testing-library/react` `^16.3.2`, `@testing-library/user-event` `^14.6.3`, `playwright` `^1.56.1`.
- **Sumber Eksternal di HTML** (`index.html`, `en/index.html`): Google Fonts (`Playfair Display`, `Noto Serif SC`) dan script analitik Umami (`https://analytics.fojin.app/script.js`).

### Rendering, Model, Animasi, dan Interaksi

- **Entry Point** (`references/insect-world/vite.config.ts:10`):
  - `index.html` → `src/main.tsx` → `src/App.tsx` (Bahasa Mandarin).
  - `en/index.html` → `src/main.en.tsx` → `src/App.tsx` (Bahasa Inggris).
  - `preview.html` → `src/preview.tsx` (model bench wireframe/axes).
- **Pipeline Rendering & Proyeksi** (`references/insect-world/src/three/InsectCanvas.tsx`):
  - `<Canvas>` R3F dengan `shadows`, `dpr={[1, COARSE ? 1.5 : 2]}`, `frameloop={active ? 'demand' : 'never'}`, `ACESFilmicToneMapping` (`exposure: 1.02`, baris 1019–1020), dan `localClippingEnabled = true` (baris 809) untuk mode irisan (*section*).
  - **Proyeksi 3D**: `THREE.PerspectiveCamera` dengan `fov: 34`, posisi awal `[2, 1, 3]` (`InsectCanvas.tsx:1007`), penyesuaian `near`/`far` dinamis berbasis bounding sphere di `src/three/framing.ts:38,163,193,215` dan `InsectCanvas.tsx:482-488`. Belum ada toggle Proyeksi Perspektif vs Ortografik untuk pengguna.
  - **Kontrol Kamera**: `<OrbitControls>` (`InsectCanvas.tsx:904-917`) dengan damping `0.06`, pan dinonaktifkan, batas jarak & sudut polar dinamis.
  - **Z-Buffer / Depth Testing**: Menggunakan default WebGL `depthTest: true`, `depthWrite: !transparent` eksplisit di `src/three/builders/kit.ts:255`, dan `depthWrite: false` pada `BlobShadow` (`InsectCanvas.tsx:658`).
  - **Pencahayaan & Material**: `StudioLights` (`InsectCanvas.tsx:671-714`) terdiri dari `ambientLight` (`0.72`), key/fill/rim `directionalLight`, dan `<Environment>` 5 `<Lightformer>`. **Seluruh 16 definisi material serangga menggunakan `THREE.MeshPhysicalMaterial` (PBR)** (`src/three/builders/kit.ts:244-367`, `src/three/builders/eyes.ts:183-214`). **Tidak ada `MeshPhongMaterial`, `MeshLambertMaterial`, maupun custom GLSL `ShaderMaterial` sama sekali.**
  - **Post-Processing Desktop** (`src/three/PostFX.tsx:22-37`): `EffectComposer` (N8AO + Bloom + ACES Filmic), lazy-loaded khusus perangkat non-touch.
- **Model & Tahapan Siklus Hidup**:
  - 63 builder dewasa (`src/three/builders/*.ts`), 74 builder tahapan (`src/three/builders/stages/*.ts`) untuk 28 spesies:
    - **Metamorfosis sempurna** (`egg`, `larva`, `pupa`, `adult`): 18 spesies, termasuk `monarch-butterfly`, `swallowtail`, `honeybee`, `ladybird`, `ant`, `silk-moth`.
    - **Metamorfosis tidak sempurna** (`egg`, `nymph`, `adult`): 10 spesies, termasuk `dragonfly`, `cockroach`, `locust`, `mantis`, `cicada`.
  - **Catatan penting**: **Tidak ada model katak (amfibi)** atau hewan non-serangga di repository ini.
- **Animasi** (`src/three/motion/`): idle sway (`idle.ts`), goyangan antena (`InsectCanvas.tsx:157-178,233-239`), kepakan sayap (`hover.ts` untuk 8 spesies), dan animasi mekarnya sayap saat keluar dari pupa/nimfa (`emerge.ts`, durasi 3,2 detik).
- **Interaksi**: Orbit/zoom, klik hotspot 3D `<Html>` (`InsectCanvas.tsx:307-446`), mode tampilan (`normal`, `isolate`, `section`, `layers`), panel Guided Discovery (`src/components/Discovery.tsx`) berisi panduan anatomi, stepper siklus hidup, dan kuis pilihan ganda.

### Komponen yang Dapat Digunakan Kembali (Reusable)

| Path File | Fungsi & Potensi Penggunaan Ulang |
| :--- | :--- |
| `references/insect-world/src/three/builders/kit.ts` | Toolkit pemodelan 3D prosedural (lofting, kaki, sayap, rig, material). Sangat berguna untuk Dunia Hewan. |
| `references/insect-world/src/three/builders/surface.ts`, `eyes.ts`, `venation.ts` | Generator tekstur Canvas 2D prosedural (normal/roughness/mata majemuk/urat sayap) tanpa aset eksternal. |
| `references/insect-world/src/three/builders/monarch-butterfly.ts`, `swallowtail.ts`, `dragonfly.ts`, `cockroach.ts`, `locust.ts`, `honeybee.ts` (+ `builders/stages/*`) | Model 3D dewasa dan tahapan metamorfosis sempurna & tidak sempurna yang sesuai materi Bab 4 IPAS. |
| `references/insect-world/src/three/modelCache.ts` & `src/hooks/useModelLease.ts` | Cache LRU VRAM berbasis reference-counting dengan `dispose()` otomatis (mencegah kebocoran memori). |
| `references/insect-world/src/three/registry.ts` & `src/three/stages.ts` | Lazy-loader dinamis (`import.meta.glob`) untuk spesies dan tahapan siklus hidup. |
| `references/insect-world/src/three/framing.ts` | Perhitungan jarak kamera berbasis bounding sphere & rasio aspek (desktop & mobile). |
| `references/insect-world/src/three/motion/*` | Sistem animasi idle, kepakan sayap, dan transisi keluar dari pupa (`emerge.ts`). |
| `references/insect-world/src/three/webgl.ts` | Deteksi WebGL 2 dan penanganan `webglcontextlost`/`webglcontextrestored`. |

### Komponen yang Perlu Diadaptasi atau Dihilangkan

- **Perlu Diadaptasi**:
  - `src/three/InsectCanvas.tsx` — perlu tambahan hook/kontrol untuk Panel Demo Grafika (toggle Proyeksi Perspektif/Ortografik, transformasi 3D, Z-buffer `depthTest`, serta override material Phong/Blinn-Phong dengan kontrol ambient/diffuse/specular).
  - `src/components/Discovery.tsx`, `Stage.tsx`, `DetailPanel.tsx` — desain ulang menjadi UI cerah, ramah anak SD/MI, berbahasa Indonesia.
  - `src/data/types.ts` — struktur data dipertahankan/disederhanakan, tetapi seluruh teks materi dan soal kuis ditulis ulang berdasarkan buku teks resmi IPAS Kelas III Bab 4.
- **Perlu Dihilangkan**:
  - `functions/`, `db/`, `wrangler.toml`, `src/feedback/`, `src/components/FeedbackDialog.*` — backend Cloudflare D1 feedback wall.
  - `src/analytics.ts` & script Umami di `index.html`.
  - `scripts/download-photos.mjs`, `fetch-photos.mjs`, `src/data/photos.json`, `src/components/SpeciesPhoto.*` — pengunduh foto iNaturalist (mengandung 26 foto CC-BY-NC).
  - `public/og/*` (63 PNG ~6,4 MB), `scripts/make-species-pages.mjs`, `scripts/indexnow-submit.mjs` — SEO/OG khusus situs asli.
  - `src/i18n/*`, `en/index.html`, `src/main.en.tsx`, `src/data/insects.*.ts`, `src/data/guides.*.ts` — konten ZH/EN buatan AI yang tidak terverifikasi.
  - ~50+ builder spesies serangga yang tidak relevan dengan materi Bab 4 IPAS.

### Lisensi dan Provenance Aset

- **Lisensi Kode**: **MIT License** (`references/insect-world/LICENSE`, Copyright © 2026 xr843; juga tercatat di `package.json:7`). Aman untuk diadaptasi dan didistribusikan ulang dengan menyertakan atribusi lisensi MIT.
- **Model 3D & Tekstur Prosedural**: 100% kode TypeScript orisinal di bawah lisensi MIT (`README.en.md:221-225`).
- **Foto Eksternal (tidak ada di git, diunduh saat `prebuild`)**: Tercatat di `references/insect-world/NOTICE-photos.md` — 60 foto iNaturalist dengan lisensi campuran (`CC0`, `CC-BY`, `CC-BY-SA`, dan **26 foto `CC-BY-NC`**). **Keputusan**: Dihapus/tidak digunakan agar bebas risiko lisensi non-komersial.
- **Teks Materi Asli**: `README.en.md:29-32,227` secara eksplisit menyatakan konten edukasi/fakta di repository dihasilkan AI dan **belum diverifikasi ilmiah**. **Keputusan**: Tidak digunakan; materi LIFEVERSE 3D bersumber dari Buku Siswa IPAS Kelas III Edisi Revisi 2025 (Kemendikdasmen).
- **Status Belum Terverifikasi**: Provenance `public/favicon.*` dan `public/og/*.png` tidak dirinci terpisah (diasumsikan aset turunan proyek berlisensi MIT; tidak digunakan di LIFEVERSE 3D).

### Risiko dan Pertanyaan Terbuka

1. **Belum ada material Phong/Blinn-Phong**: Seluruh model memakai `MeshPhysicalMaterial`; perlu implementasi/toggle `MeshPhongMaterial` atau shader Blinn-Phong untuk persyaratan Grafika Komputer.
2. **Tidak ada model Katak**: Jika siklus hidup katak ditampilkan di Dunia Hewan, model tahap katak (telur → berudu → berudu berkaki → katak muda → katak dewasa) harus dibuat secara prosedural atau dari aset berlisensi CC0/MIT yang terverifikasi.
3. **Dependensi jaringan pada `prebuild`**: Script `download-photos.mjs` berjalan otomatis pada `npm run build` di repo asli; wajib dihapus.
4. **Cache tekstur global lintas WebGL context**: `surface.ts:21-28`, `eyes.ts`, dan `_blobCache` di `InsectCanvas.tsx` menyimpan `CanvasTexture` secara global. Jika aplikasi memakai lebih dari satu `<Canvas>`, tekstur harus dibuat per-context atau berbagi satu `<Canvas>` tunggal.
5. **Overhead Post-Processing (`PostFX.tsx`)**: Menambah ukuran bundle (~103 KB gzip) dan dapat memengaruhi hasil visual pencahayaan mentah saat demo Phong/Blinn-Phong.

---

## Repository B: PlantSim

- **URL Repository**: https://github.com/SapienzaInteractiveGraphicsCourse/final-project-PlantSim
- **Lokasi Clone Lokal**: `references/plant-sim/`

### Gambaran Umum dan Cara Menjalankan

**PlantSim** adalah simulasi pertumbuhan tanaman 3D interaktif berbasis Three.js, WebGL, GLSL, dan Vite (proyek kuliah *Interactive Graphics* Universitas La Sapienza, penulis Giulia Alemanno sesuai `references/plant-sim/Alemanno_IG_Report.pdf` hlm. 1). Pengguna dapat memilih warna bunga, menjatuhkan biji ke pulau rumput melayang, mengamati pertumbuhan tanaman anggrek prosedural (batang → 4 daun → kuncup → bunga mekar 6 bagian), mengatur kecepatan tumbuh, beralih mode Siang/Malam (dengan kunang-kunang), mengaktifkan mode Badai (hujan, angin kencang, tanah basah/genangan, tetes air di daun, petir), menyentuh rumput/daun dengan kursor, serta berpindah ke kamera POV kupu-kupu (tombol `S`).

- **Perintah Menjalankan dan Build** (`references/plant-sim/package.json:5-10`):
  - `npm run dev` — menjalankan `vite`.
  - `npm run build` — menjalankan `vite build`.
  - `npm run preview` — menjalankan `vite preview`.
  - `npm run deploy` — menjalankan `npm run build && gh-pages -d dist`.
- **Catatan Konfigurasi**: `references/plant-sim/vite.config.js` menuliskan `base: "/Project_IG-Plants/"` secara hardcode, dan folder `node_modules/` serta `dist/` ikut ter-commit di repository.

### Struktur Proyek

Total file di luar `.git`: **1.756 file** (1.721 file di `node_modules/`, 25 file di `src/`, 5 file di `dist/`, 5 file di root + 1 file PDF laporan).

- **Root (`references/plant-sim/`)**: `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `README.md`, `Alemanno_IG_Report.pdf` (~21,2 MB).
- **`src/`** (25 file):
  - `src/main.js` (736 baris) — inisialisasi scene, kamera, renderer, kontrol, UI, dan loop animasi utama.
  - `src/style.css` (492 baris) — gaya UI dan kanvas.
  - **`src/assets/textures/`** (2 file gambar, tanpa model 3D/audio): `GroundDirtWeedsPatchy004_COL_2K.jpg` (~6,17 MB) dan `wings-monarch.jpg` (~213 KB).
  - **`src/scene/`** (16 modul JS): `createScene.js`, `createGround.js`, `createGrass.js`, `createLightBeam.js`, `createAirParticles.js`, `createFireflies.js`, `createSeedPlacement.js`, `createPlant.js`, `createLeaf.js`, `createFlower.js`, `createButterfly.js`, `createStormController.js`, `createRain.js`, `createWetGround.js`, `createLightning.js`, `createPlantDroplets.js`.
  - **`src/utils/`** (3 utilitas): `darkenColor.js`, `randomPointInCircle.js`, `smoothStep.js`.
- **`dist/`** (5 file hasil build) & **`node_modules/`** (1.721 file).

### Teknologi dan Dependensi

Berdasarkan `references/plant-sim/package.json` dan `references/plant-sim/package-lock.json`:

- **Bahasa**: Vanilla JavaScript ES Modules (tanpa TypeScript, tanpa React/Vue), HTML5, CSS3, dan GLSL inline pada `THREE.ShaderMaterial`.
- **Dependensi & Versi Aktual**:
  - `three`: `^0.164.1` (terkunci: `0.164.1`) — termasuk `OrbitControls` dari `three/examples/jsm/controls/OrbitControls.js`.
  - `vite`: `^5.2.0` (terkunci: `5.4.21`).
  - `gh-pages` (devDependency): `^6.3.0` (terkunci: `6.3.0`).

### Rendering, Pertumbuhan Tanaman, Lingkungan, dan Interaksi

- **Entry Point**: `references/plant-sim/index.html` (`<canvas id="webgl">` baris 74) → `references/plant-sim/src/main.js` (memulai `animate()` via `requestAnimationFrame` di baris 736).
- **Pipeline Rendering, Proyeksi, dan Kontrol** (`references/plant-sim/src/main.js`):
  - `WebGLRenderer({ canvas, antialias: true })`, `PCFSoftShadowMap`, `SRGBColorSpace`, `ACESFilmicToneMapping` (`exposure: 1.05`, baris 318–332).
  - **Proyeksi 3D**: `PerspectiveCamera(45, width/height, 0.1, 100)` di `(0, 5.5, 8)` (baris 294–315), plus mode kamera POV kupu-kupu (tombol `S`, baris 437–481).
  - **Kontrol Kamera**: `OrbitControls` dengan damping `0.06`, target `(0, 0.3, 0)`, jarak `2.2..14`, `maxPolarAngle = Math.PI * 0.48` (baris 335–347).
  - **Z-Buffer / Depth Testing**: Default `depthTest: true` pada mesh solid; eksplisit `depthTest: true, depthWrite: false` pada tetes air (`createPlantDroplets.js:55-56`), serta `depthWrite: false` pada partikel/overlay transparan (`createAirParticles.js:27`, `createFireflies.js:64,89`, `createLightBeam.js:61`, `createRain.js:13,23`, `createWetGround.js:22`).
- **Pencahayaan, Material, dan Shader**:
  - Sumber cahaya: `AmbientLight` (`createScene.js:10`, dimodulasi `0.45..1.0` di `main.js:527-533`), `DirectionalLight` matahari dengan shadow map 2048×2048 (`createLightBeam.js:39-50`), fill/reflection lights (`main.js:75-90`), `createLightning.js:57-67`, dan 25 `PointLight` kunang-kunang (`createFireflies.js:72`).
  - Material standar: `MeshStandardMaterial` (batang, biji, kuncup, tanah, kupu-kupu) dan `MeshPhysicalMaterial` (tetes air). **Tidak menggunakan `MeshPhongMaterial`.**
  - **Custom GLSL `ShaderMaterial`** (4 shader):
    1. **Daun** (`src/scene/createLeaf.js:137-509`): deformasi angin & kursor, urat daun, dan **komponen spekular Blinn-Phong eksplisit** menggunakan half-vector `vec3 H = normalize(L + V); float spec = pow(max(dot(N, H), 0.0), 120.0) * wetMask;` (baris 435–465) serta spekular petir (baris 477–492).
    2. **Kelopak Bunga** (`src/scene/createFlower.js:162-466`): deformasi angin & kursor, pola kelopak, dan **komponen difus + spekular Blinn-Phong eksplisit** saat petir (baris 421–443).
    3. **Rumput Instanced** (`src/scene/createGrass.js:147-266`): 16.000 bilah rumput (`InstancedBufferGeometry`), unlit gradient tanpa kalkulasi cahaya/bayangan.
    4. **Tanah Basah & Genangan** (`src/scene/createWetGround.js:20-100`): overlay transparan dengan riak sinus.
- **Simulasi Pertumbuhan Tanaman** (`createPlant.js`, `createLeaf.js`, `createFlower.js`):
  - 100% geometri prosedural dengan parameter pertumbuhan `g ∈ [0, 1]` (`createPlant.js:264`):
    - **Batang** (`CatmullRomCurve3` + `TubeGeometry`): tumbuh pada `g = 0.0..0.55`.
    - **4 Daun**: muncul bertahap pada `g = 0.20..0.90` dengan skala dan rotasi keluar.
    - **Bunga (kuncup + 3 sepal + 2 petal + 1 labellum)**: tumbuh dan mekar pada `g = 0.68..1.0` (`createFlower.js:834-1014`).
- **Faktor Lingkungan & Interaksi**:
  - Mode Siang/Malam (`#nightToggle`) dan Badai/Hujan (`#stormButton`) bersifat **visual/atmosferik saja** — belum memengaruhi laju pertumbuhan biologis tanaman secara langsung.
  - Interaksi: pilih warna bunga → jatuhkan biji dengan gravitasi `-9.81 m/s²` & pantulan (`createSeedPlacement.js:148-230`) → hover kursor untuk menggerakkan rumput/daun/kelopak → slider kecepatan tumbuh (`1x..2.5x`).

### Komponen yang Dapat Digunakan Kembali (Reusable)

| Path File | Fungsi & Potensi Penggunaan Ulang |
| :--- | :--- |
| `references/plant-sim/src/scene/createPlant.js` | Pengendali pertumbuhan tanaman hierarkis (`g ∈ [0, 1]`), mudah dihubungkan ke slider tahapan & faktor air/cahaya. |
| `references/plant-sim/src/scene/createLeaf.js` | Geometri daun prosedural + shader GLSL dengan deformasi angin/kursor dan spekular Blinn-Phong. |
| `references/plant-sim/src/scene/createFlower.js` | Geometri & animasi mekar bunga prosedural (kuncup → mekar) + shader GLSL. |
| `references/plant-sim/src/scene/createSeedPlacement.js` | Penargetan posisi tanam via raycaster + fisika jatuhnya biji ke tanah. |
| `references/plant-sim/src/scene/createGround.js` & `createGrass.js` | Diorama tanah melingkar + rumput instanced interaktif (jumlah bilah dapat disesuaikan). |
| `references/plant-sim/src/scene/createLightBeam.js`, `createStormController.js`, `createRain.js`, `createWetGround.js` | Sistem cahaya matahari (siang/malam) dan hujan/cuaca untuk simulasi faktor lingkungan Bab 4 IPAS. |
| `references/plant-sim/src/utils/smoothStep.js`, `randomPointInCircle.js`, `darkenColor.js` | Utilitas matematika & warna ringan. |

### Komponen yang Perlu Diadaptasi atau Dihilangkan

- **Perlu Diadaptasi**:
  - `src/main.js` — monolitik tanpa teardown/cleanup; harus dipecah menjadi modul scene yang bisa di-mount/unmount dengan `dispose()` lengkap.
  - `src/scene/createPlant.js` & `createLeaf.js` — perbaiki bug argumen `updateLeaf` (baris 305), tambahkan kontrol tahapan diskret (Biji → Kecambah/Batang → Daun → Kuncup → Mekar), tambahkan visual akar (opsional) serta hubungkan faktor cuaca/air/cahaya ke laju pertumbuhan biologis.
  - `src/scene/createGrass.js` — kurangi jumlah bilah pada perangkat mobile dan tambahkan respons pencahayaan/mode malam.
  - `src/scene/createGround.js` — ganti tekstur `GroundDirtWeedsPatchy004_COL_2K.jpg` dengan tekstur prosedural Canvas 2D atau aset CC0 terverifikasi.
- **Perlu Dihilangkan**:
  - `src/scene/createButterfly.js` & `src/assets/textures/wings-monarch.jpg` — duplikat dengan Dunia Hewan dan tekstur tanpa lisensi.
  - `src/scene/createPlantDroplets.js` — sangat berat (360 instance `MeshPhysicalMaterial` dengan `transmission: 0.75` + hingga 200 raycast per frame).
  - `src/scene/createFireflies.js` — membuat 25 `PointLight` aktif bersamaan (berat untuk GPU dan tidak inti untuk materi IPAS).
  - `Alemanno_IG_Report.pdf` (21,2 MB), `dist/`, `node_modules/`, `.DS_Store`.

### Lisensi dan Provenance Aset

- **Lisensi Kode Repository**: **BELUM DITEMUKAN / PERLU VERIFIKASI**. Tidak ditemukan file `LICENSE`, tidak ada field `license` di `package.json`, dan tidak ada pernyataan lisensi di `README.md` maupun `Alemanno_IG_Report.pdf`. (Catatan: penggunaan untuk proyek akademik/kuliah perlu menyertakan atribusi penuh ke penulis asli Giulia Alemanno / Sapienza Interactive Graphics Course, serta menulis ulang/mengadaptasi modul secara bersih).
- **Library Pihak Ketiga**: `three@0.164.1` (MIT) dan `vite@5.4.21` (MIT).
- **Aset Tekstur (`src/assets/textures/`)**:
  - `GroundDirtWeedsPatchy004_COL_2K.jpg` (~6,17 MB): **Asal & lisensi BELUM DITEMUKAN / BERISIKO TINGGI** (pola nama menyerupai aset komersial Poliigon). **Wajib diganti** dengan tekstur prosedural atau aset CC0.
  - `wings-monarch.jpg` (~213 KB): **Asal & lisensi BELUM DITEMUKAN**. **Tidak digunakan.**
- **Model 3D & Audio**: Tidak ada file eksternal (seluruh geometri prosedural).

### Risiko dan Pertanyaan Terbuka

1. **Lisensi Kode & Tekstur Tidak Jelas (Risiko Tinggi)**: Tidak ada file `LICENSE` di repository dan kedua tekstur JPEG tidak memiliki atribusi; kedua tekstur wajib diganti/dihilangkan.
2. **Bug Aktual pada Kode Referensi**:
   - `references/plant-sim/src/main.js:255`: `DEFAULT_FLOWER_COLOR` tidak terdefinisi (`ReferenceError`; yang ada `DEFAULT_FLOWER_COLOR_HEX` di baris 206).
   - `references/plant-sim/src/scene/createPlant.js:305` vs `createLeaf.js:529`: pemanggilan `updateLeaf` melewatkan parameter `stormWind` sehingga `isNight` selalu bernilai `false`.
   - `references/plant-sim/src/scene/createButterfly.js:26`: literal warna 8-digit hex `0xcc9b5298` pada `THREE.Color`.
   - `references/plant-sim/src/scene/createButterfly.js:409`: `return target` terlalu dini di dalam loop pengecekan jarak tanaman.
3. **Tidak Ada Pembersihan Resource (`dispose`)**: Hanya `bolt.geometry.dispose()` (`createLightning.js:101`) yang ada; berisiko memory leak bila diintegrasikan tanpa teardown.
4. **Beban Performa**: `createPlantDroplets.js` (360 `MeshPhysicalMaterial` + 200 raycast/frame), `createFireflies.js` (25 `PointLight`), dan tekstur tanah 6,17 MB.
5. **Faktor Lingkungan Belum Memengaruhi Pertumbuhan**: Siang/malam dan hujan masih murni visual; perlu dihubungkan ke logika pertumbuhan tanaman agar selaras dengan materi Bab 4 IPAS.

---

## Perbandingan Lintas Repository (Cross-Repository Comparison)

| Aspek | Repository A: Insect World | Repository B: PlantSim |
| :--- | :--- | :--- |
| **Bahasa** | TypeScript `^5.7.2` (strict) | Vanilla JavaScript (ES Modules) |
| **Framework UI** | React `^18.3.1` + `@react-three/fiber` `^8.17.10` + `@react-three/drei` `^9.117.3` | Tidak ada (HTML + CSS + DOM manual) |
| **Engine 3D** | Three.js `^0.171.0` | Three.js `0.164.1` |
| **Bundler** | Vite `^6.0.7` | Vite `5.4.21` |
| **Pendekatan Aset 3D** | 100% prosedural (TS + Canvas 2D), 0 file model eksternal | 100% prosedural (JS + GLSL), 2 tekstur JPEG eksternal |
| **Material & Shading** | `MeshPhysicalMaterial` (PBR), 0 custom GLSL, 0 `MeshPhongMaterial` | `MeshStandardMaterial` + `MeshPhysicalMaterial` + 4 custom GLSL (ada Blinn-Phong parsial di daun/kelopak) |
| **Manajemen Memori** | Sangat baik (`modelCache.ts` LRU + `dispose()` + `webgl.ts`) | Hampir tidak ada (`dispose` hanya pada petir) |
| **Pengujian Otomatis** | Ada (Vitest + Testing Library + Playwright) | Tidak ada |
| **Lisensi Kode** | **MIT License** (jelas & aman) | **Belum ditemukan / perlu verifikasi** |
| **Lisensi Aset** | Aman jika `download-photos.mjs` dihapus | 2 tekstur JPEG tidak terverifikasi (wajib diganti) |

---

## Temuan Kompatibilitas

1. **Kesamaan Inti yang Menguntungkan**: Kedua repository sama-sama berbasis **Three.js + Vite** dan sama-sama menghasilkan geometri 3D secara prosedural.
2. **Perbedaan Versi Three.js (`0.171.0` vs `0.164.1`)**: Sangat dekat dan kompatibel secara API untuk `BufferGeometry`, `CatmullRomCurve3`, `TubeGeometry`, `ShaderMaterial`, `InstancedBufferGeometry`, dan `OrbitControls`.
3. **Kesesuaian Arsitektur Integrasi**:
   - Modul scene PlantSim (`createPlant`, `createLeaf`, `createFlower`, `createGround`, `createGrass`, `createSeedPlacement`, `createRain`, `createWetGround`) berupa fungsi factory Three.js murni yang mengembalikan objek `THREE.Group`/`THREE.Mesh` + fungsi `update(dt, ...)`.
   - Oleh karena itu, modul PlantSim **mudah dibungkus (wrapped)** sebagai komponen React Three Fiber di dalam proyek berbasis **React + TypeScript + Vite + Three.js (`0.171.0`)** dengan mengadopsi pola manajemen memori, arsitektur komponen, dan build modern dari **Insect World**.
4. **Kesenjangan Terhadap Persyaratan Grafika Komputer**:
   - Baik Insect World maupun PlantSim **belum memiliki** toggle Proyeksi Perspektif/Ortografik, kontrol interaktif Transformasi 3D, toggle Z-Buffer (`depthTest`), maupun mode material **Phong/Blinn-Phong** penuh dengan kontrol terpisah untuk komponen **Ambient, Diffuse, dan Specular**. Fitur-fitur ini perlu dibangun secara terpadu pada **Panel Demo Grafika Komputer** LIFEVERSE 3D.

---

## Bukti dan Referensi File

- **Insect World**:
  - Konfigurasi & lisensi: `references/insect-world/package.json`, `references/insect-world/vite.config.ts`, `references/insect-world/tsconfig.json`, `references/insect-world/LICENSE`, `references/insect-world/NOTICE-photos.md`, `references/insect-world/README.en.md`.
  - Pipeline 3D & memori: `references/insect-world/src/three/InsectCanvas.tsx`, `references/insect-world/src/three/PostFX.tsx`, `references/insect-world/src/three/framing.ts`, `references/insect-world/src/three/modelCache.ts`, `references/insect-world/src/three/webgl.ts`.
  - Model & animasi: `references/insect-world/src/three/builders/kit.ts`, `references/insect-world/src/three/builders/surface.ts`, `references/insect-world/src/three/builders/eyes.ts`, `references/insect-world/src/three/registry.ts`, `references/insect-world/src/three/stages.ts`, `references/insect-world/src/three/motion/hover.ts`, `references/insect-world/src/three/motion/emerge.ts`.
- **PlantSim**:
  - Konfigurasi & laporan: `references/plant-sim/package.json`, `references/plant-sim/package-lock.json`, `references/plant-sim/vite.config.js`, `references/plant-sim/README.md`, `references/plant-sim/Alemanno_IG_Report.pdf`.
  - Entry & loop utama: `references/plant-sim/index.html`, `references/plant-sim/src/main.js`, `references/plant-sim/src/style.css`.
  - Modul simulasi & shader: `references/plant-sim/src/scene/createPlant.js`, `references/plant-sim/src/scene/createLeaf.js`, `references/plant-sim/src/scene/createFlower.js`, `references/plant-sim/src/scene/createGround.js`, `references/plant-sim/src/scene/createGrass.js`, `references/plant-sim/src/scene/createSeedPlacement.js`, `references/plant-sim/src/scene/createStormController.js`, `references/plant-sim/src/scene/createRain.js`, `references/plant-sim/src/scene/createWetGround.js`, `references/plant-sim/src/scene/createPlantDroplets.js`, `references/plant-sim/src/scene/createButterfly.js`.
