# RENCANA INTEGRASI (INTEGRATION PLAN)

Dokumen ini mencatat strategi integrasi selektif komponen dari **Insect World** (`references/insect-world/`) dan **PlantSim** (`references/plant-sim/`) menjadi aplikasi terpadu **LIFEVERSE 3D**, sekaligus menyinkronkan status realisasi aktual dari setiap fase.

---

## Tujuan dan Prinsip Integrasi

1. **Selektif, bukan penggabungan mentah**: Hanya modul relevan yang diadaptasi; seluruh file non-esensial dan aset tak berlisensi dieliminasi.
2. **Preserve reference source**: Folder `references/insect-world/` dan `references/plant-sim/` tetap **read-only** dan tidak pernah diubah.
3. **Pertahankan fitur yang bekerja + perbaiki bug sumber**: Builder prosedural serangga, sistem LRU cache, pertumbuhan tanaman, daun/bunga prosedural, rumput instanced, dan cuaca dipertahankan sambil memperbaiki bug sumber (`updateLeaf`, raycast, warna bunga).
4. **Satu pipeline 3D terpadu**: Beranda 3D, Dunia Hewan, dan Dunia Tumbuhan berjalan di satu `<Canvas>` WebGL 2 persistent dengan `Panel` Grafika Komputer yang konsisten.

---

## Repository Dasar Terpilih

- **Basis Stack**: **Insect World** (**React `18.3` + TypeScript `5.7` + Vite `6.4` + Three.js `0.171` + `@react-three/fiber` `8.17` + `@react-three/drei` `9.117`**) karena berlisensi **MIT**, modular, memiliki manajemen VRAM (`modelCache.ts`), dan kompatibel membungkus factory Three.js murni dari **PlantSim**.

---

## Matriks Asal Komponen (Realisasi Aktual)

| Komponen LIFEVERSE 3D | Sumber & Path Referensi | Tindakan Aktual | Catatan Implementasi |
| :--- | :--- | :--- | :--- |
| Toolkit pemodelan 3D & tekstur prosedural serangga | `references/insect-world/src/three/builders/{kit,surface,eyes,venation}.ts` | **Reuse (Selesai)** | 100% prosedural berlisensi MIT di `src/three/animals/builders/` |
| 9 spesies serangga Bab 4 IPAS & tahapannya | `monarch-butterfly`, `swallowtail`, `honeybee`, `ladybird`, `rhinoceros-beetle`, `dragonfly`, `mantis`, `locust`, `cockroach` (+ `stages/*`) | **Reuse & Adapt (Selesai)** | Total 32 model tahap serangga + animasi per tahap |
| Model 3D **Katak** (5 tahap) | *(Baru — gaya prosedural `kit.ts`)* | **New (Selesai)** | `src/three/animals/builders/frog.ts` (Telur, Berudu, Berudu Berkaki, Katak Muda, Katak Dewasa) → total **10 hewan / 37 tahap** |
| Animasi serangga, LRU cache, & WebGL2 guard | `motion/{idle,hover,emerge,types}.ts`, `modelCache.ts`, `webgl.ts` | **Adapt (Selesai)** | Disambungkan ke Putar Siklus, Mode Bandingkan, & Error Boundary |
| Pertumbuhan Anggrek, daun, bunga, rumput, hujan, tanah basah, badai, partikel | `references/plant-sim/src/scene/{createPlant,createLeaf,createFlower,createGrass,createRain,createWetGround,createStormController,createAirParticles}.js` | **Adapt (Selesai)** | Bug `updateLeaf` diperbaiki, tambah `setFlowerColor()` instan tanpa reload, `disposeObject3D()`, & pemisahan `envBundle`/`plantsBundle` |
| Model 3D **Tanaman Tomat** & **Tanaman Pepaya** + properti taman | *(Baru — prosedural Three.js)* | **New (Selesai)** | `src/three/plants/createCropPlants.ts` + batu/kayu/jamur di `PlantWorldScene.tsx` |
| Tekstur tanah prosedural Canvas 2D | *(Pengganti `GroundDirtWeedsPatchy004_COL_2K.jpg`)* | **Rewrite (Selesai)** | `src/three/plants/createGround.ts` — 100% bebas masalah lisensi |
| Diorama Beranda 3D + UI Crystal Clear Liquid Glass + Panel Grafika + Audio | *(Baru — React + CSS + Web Audio API)* | **New (Selesai)** | `HomeDioramaScene.tsx`, `HomeView.tsx`, `Navbar.tsx`, `StageControls.tsx`, `InfoPanel.tsx`, `GraphicsDemoPanel.tsx`, `audio.ts` |
| `createLightBeam`, `createButterfly`, `createPlantDroplets`, `createFireflies`, tekstur JPEG PlantSim, foto iNaturalist, backend Cloudflare, & modul Kuis | `references/plant-sim/*` & `references/insect-world/*` | **Exclude (Dihilangkan)** | `createLightBeam` dihapus agar selaras dengan bola Matahari 3D yang bisa digeser; aset berat/tak berlisensi & modul Kuis dihilangkan sesuai kesepakatan produk |

---

## Status Tahapan Implementasi

| Fase | Fokus Pekerjaan | Status Aktual |
| :--- | :--- | :--- |
| **Fase 1: Fondasi & Shell Aplikasi** | Setup Vite (`base: "./"`), React + TS, Crystal Clear Liquid Glass, persistent `<Canvas>`, `CameraRig.tsx`, `webgl.ts`, & Beranda 3D hidup | **Selesai & Diuji** |
| **Fase 2: Integrasi Dunia Hewan** | 10 hewan (37 model tahap termasuk Katak 5 tahap), diorama lumut & kolam, Putar Siklus, Mode Bandingkan, & titik info WebGL minimalis | **Selesai & Diuji** |
| **Fase 3: Integrasi Dunia Tumbuhan** | Anggrek (warna bunga real-time tanpa reload), Tomat, Pepaya, tekstur tanah prosedural, Tanam Biji, Biji Acak, Kosongkan, 4 cuaca, & kontrol Matahari/Bayangan | **Selesai & Diuji** |
| **Fase 4: Panel Grafika Komputer (`≡`)** | `GraphicsDemoPanel.tsx` (`Panel`) & `GraphicsOverride.tsx` untuk Proyeksi, Transformasi, Z-Buffer (+ torus oklusi), dan Blinn-Phong (+ Gizmo `L`) | **Selesai & Diuji** |
| **Fase 5: Materi Bab 4 IPAS & Audio** | Drawer `Materi` sinkron 10 hewan / 3 tumbuhan, pop-up objek 3D anti-terpotong, serta efek suara Web Audio API dengan ikon speaker SVG | **Selesai & Diuji** |
| **Fase 6: Pengujian, Sinkronisasi Docs, & Siap Deploy** | Verifikasi `tsc`, `vitest`, `vite build`, uji browser desktop/mobile, & sinkronisasi seluruh `docs/*.md` | **Selesai (Menunggu Deploy Online oleh Pengguna)** |

---

## Kriteria Penerimaan (Acceptance Criteria)

1. `npm run typecheck`, `npm test`, dan `npm run build` selesai tanpa error. *(Terpenuhi)*
2. Seluruh modul 3D berjalan di satu `<Canvas>` persistent tanpa kebocoran memori maupun error console. *(Terpenuhi)*
3. Tidak ada aset pihak ketiga tak berlisensi atau script pengunduh jaringan yang masuk ke proyek utama. *(Terpenuhi)*
4. Antarmuka, drawer `Materi`, pop-up info objek 3D, dan audio berjalan ramah anak dalam Bahasa Indonesia. *(Terpenuhi)*
5. `Panel` Grafika membuktikan Proyeksi 3D, Transformasi 3D, Z-Buffer, dan Pencahayaan Blinn-Phong secara real-time. *(Terpenuhi)*
6. Konfigurasi build `base: "./"` siap di-deploy ke **Vercel** atau **GitHub Pages**. *(Terpenuhi)*
