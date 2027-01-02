# DAFTAR PERIKSA PENGUJIAN (TESTING CHECKLIST)

Dokumen ini mencatat seluruh skenario pengujian, lingkungan uji, hasil observasi aktual, status fitur, log bug, serta ringkasan pengujian proyek **LIFEVERSE 3D**.

> **Aturan Pengisian Status**: Gunakan hanya empat status resmi secara konsisten: **`Belum diuji`**, **`Lulus`**, **`Gagal`**, atau **`Terblokir`**. Status `Lulus` hanya diberikan pada skenario yang sudah dijalankan dan diverifikasi secara langsung.

---

## Lingkungan Pengujian (Test Environment)

| Parameter | Nilai / Target |
| :--- | :--- |
| **Nama Aplikasi** | LIFEVERSE 3D |
| **Versi Aplikasi** | `0.1.0` |
| **Perangkat Utama 1 (Web Laptop)** | Windows Desktop — Chromium / Vite dev server (`1280×800`, WebGL 2 aktif) |
| **Perangkat Utama 2 (Web HP)** | Viewport responsif mobile `390×844` (pengujian langsung di HP fisik dapat dilakukan setelah deploy online) |
| **Runtime Lokal** | Node.js `v26.3.0`, npm `11.16.0`, Vite `6.4.6`, Vitest `3.2.7` |
| **URL Pengujian** | Lokal (`http://localhost:5173`) — Deployment Online (`Vercel` / `GitHub Pages`) menyusul |
| **Tanggal Pengujian Terakhir** | 30 Desember 2026 |

---

## Cara Menjalankan Pengujian

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

---

## Pengujian Startup dan Navigasi Aplikasi

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **ST-01** | Membuka **Beranda 3D** di browser desktop | Diorama terarium 3D hidup (anggrek, tomat, pepaya, kupu-kupu mengorbit), judul `LIFEVERSE 3D`, CTA tunggal `Jelajahi Dunia Hewan`, 2 kartu portal kaca, tanpa tombol Demo Grafika & tanpa ikon `≡`, 0 error | Terverifikasi langsung di `http://localhost:5173` dengan 0 console error | Lulus |
| **ST-02** | Navigasi antar 3 tab utama (`Beranda`, `Dunia Hewan`, `Dunia Tumbuhan`) | Perpindahan mulus tanpa reload penuh pada 1 `<Canvas>` persistent, tombol `Materi` & ikon `≡` (`Panel`) hanya tampil di halaman 3D | Seluruh 3 tab & kartu portal berpindah mulus tanpa error | Lulus |
| **ST-03** | Indikator transisi & pemuatan scene 3D | Scene 3D tampil rapi tanpa layar putih | Model prosedural dimuat cepat & stabil di persistent canvas | Lulus |
| **ST-04** | Simulasi paksa WebGL context lost | Pesan error ramah anak berbahasa Indonesia tampil bersama tombol muat ulang | Handler `bindWebGLContextLoss` & `SceneErrorBoundary` terpasang di `src/three/webgl.ts` & `StatusOverlay.tsx`; simulasi paksa driver WebGL belum dijalankan | Belum diuji |
| **ST-05** | Akses URL deployment online (`Vercel` / `GitHub Pages`) | URL live memuat seluruh aset dengan benar (`base: "./"`) | Build produksi lokal lolos (`tsc --noEmit`, `vitest run` 3/3, `vite build` 690 modul); akses URL live menunggu proses deploy pengguna | Belum diuji |

---

## Pengujian Dunia Hewan (Animal World)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **AW-01** | Memuat 10 hewan & 37 model tahapan 3D (termasuk **Katak** 5 tahap) | Seluruh 10 hewan (Monarch, Ekor Walet, Katak, Lebah Madu, Kepik, Kumbang Badak, Capung, Belalang Sembah, Belalang, Kecoak) tampil utuh di diorama lumut/kolam | Seluruh 37 model tahapan lolos unit test Vitest (`lifeverse.test.ts`) & visual diorama lumut/kolam terverifikasi di browser | Lulus |
| **AW-02** | **Mode Bandingkan** (Sempurna vs Tidak Sempurna) | Kupu-kupu Monarch (kiri) & Belalang (kanan) tampil berdampingan dengan label kaca yang sinkron tiap tahap | Terverifikasi di browser: perbandingan 4 tahap vs 3 tahap tampil rapi | Lulus |
| **AW-03** | Kontrol dock ikon minimalis, tooltip hover, drop-up 10 hewan, **Putar Siklus**, & *stepper* tahap | Ikon memunculkan tooltip sebelum diklik, drop-up ke atas tidak bentrok tooltip, Putar Siklus bertransisi otomatis | Terverifikasi langsung di browser tanpa tumpang tindih | Lulus |
| **AW-04** | Klik objek 3D atau titik info WebGL kecil pada bagian tubuh hewan | Titik info kecil (`0.048` unit) menempel di `model.anchors`; klik membuka `.object-popup-card` (`268px`) yang rapi, tajam, & tidak terpotong navbar | Terverifikasi pada Kupu-kupu Monarch (`Sayap` & tahap Dewasa): `268px`, kontras tinggi, bebas clipping | Lulus |

---

## Pengujian Dunia Tumbuhan (Plant World)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **PW-01** | Memuat diorama tanah prosedural, rumput, properti taman, & 3 jenis tanaman (**Anggrek**, **Tomat**, **Pepaya**) | Pulau tanah prosedural, batu/kayu/jamur, rumput instanced (`4.800` desktop / `2.600` mobile), & 3 tumbuhan tampil tanpa tekstur tak berlisensi | Ketiga spesies lolos unit test & verifikasi visual browser | Lulus |
| **PW-02** | Ganti warna bunga Anggrek secara instan tanpa reload scene | Mengklik warna bunga hanya memperbarui uniform warna kelopak & kuncup tanpa membangun ulang tanah/rumput/tanaman maupun mereset pertumbuhan | Terverifikasi di browser (Ungu → Kuning → Jingga): kelopak berubah instan tanpa flicker/reload, tahap tumbuh tidak reset, & tanaman `Biji Acak` tetap utuh (0 error) | Lulus |
| **PW-03** | Fitur **Tanam Biji**, **Biji Acak**, & **Kosongkan Taman** | Klik tanah menjatuhkan biji bergravitasi; Biji Acak menambah tumbuhan spesies/warna acak; Kosongkan membersihkan seluruh tanaman di pulau | Ketiganya terverifikasi langsung di browser; titik info muncul bertahap saat kecambah tumbuh | Lulus |
| **PW-04** | 4 mode cuaca (*Cerah*, *Hujan Cukup*, *Kemarau*, *Badai*) & **Waktu / Cahaya** (*Pagi*, *Siang*, *Sore*, *Malam*) | Cuaca mengubah visual (tanah/rumput/daun kering saat Kemarau, hujan/badai) & laju tumbuh; preset Pagi/Siang/Sore/Malam menggerakkan Matahari atau Bulan 3D + bintang + bayangan real-time di Hewan & Tumbuhan | Terverifikasi langsung di browser (0 error): `Malam` menampilkan bintang, Bulan 3D di kanan-atas, kaca gelap, & bayangan bergerak mengikuti `Arah Bulan`; `Kemarau` mengubah langit terik, rumput keemasan kering, tanah pucat, & daun layu | Lulus |
| **PW-05** | Klik objek 3D atau titik info WebGL kecil pada bagian tumbuhan (termasuk bunga paling atas) | Titik info kecil (`0.05` unit) menempel di semua tumbuhan; pop-up `Bunga & Buah` (`268px`) ter-clamp aman di bawah navbar (bebas clipping) | Terverifikasi pada bunga atas Anggrek: `y = 100.1px` (~24.5px di bawah navbar) tanpa clipping | Lulus |
| **PW-06** | Perbaikan bug warisan PlantSim (`updateLeaf` argumen `stormWind` & `isNight`) | Daun merespons mode malam/badai dengan benar tanpa error | Diperbaiki di `src/three/plants/createPlant.ts` dan lolos `tsc --noEmit` + uji cuaca malam | Lulus |

---

## Pengujian Interaksi 3D dan Kamera

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **IN-01** | Orbit/zoom kamera & filter anti salah klik saat drag | Kamera berputar halus (`damping 0.06`, `maxPolarAngle`), drag > 5px tidak membuka pop-up | Terverifikasi di Dunia Hewan & Dunia Tumbuhan | Lulus |
| **IN-02** | Tombol cepat **Reset Kamera** & **Mode Fokus** | Reset mengembalikan sudut kamera awal; Mode Fokus menyembunyikan seluruh HUD dan bisa keluar kembali | Terverifikasi langsung di browser | Lulus |
| **IN-03** | Perpindahan bolak-balik Beranda ↔ Dunia Hewan ↔ Dunia Tumbuhan | Hanya 1 `<Canvas>` WebGL aktif, resource ter-`dispose`, 0 context lost | Terverifikasi mulus dengan 0 WebGL warning/error | Lulus |

---

## Pengujian Materi Pembelajaran dan Audio

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **LC-01** | Akurasi & keterbacaan drawer **Materi** | Tombol & judul drawer tampil `Materi` dengan kaca frost tegas (`alpha 0.76–0.80`) dan sinkron dengan objek/tahap aktif | Terverifikasi di Dunia Hewan & Dunia Tumbuhan (siang & malam) | Lulus |
| **LC-02** | Penghapusan modul Kuis sesuai keputusan ruang lingkup | Tidak ada tab Kuis atau tautan mati di seluruh antarmuka | Terverifikasi: navbar hanya menampilkan 3 tab aktif | Lulus |
| **LC-03** | Efek suara Web Audio API & tombol ikon speaker SVG | Ikon speaker berubah antara aktif & mute saat diklik | Toggle ikon SVG terverifikasi di browser; uji dengar speaker fisik pada perangkat pengguna | Belum diuji |

---

## Pengujian Persyaratan Grafika Komputer (`Panel`)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **CG-01** | Akses drawer **Panel** via ikon `≡` di header tampilan 3D | Drawer terbuka dengan judul header `Panel` (tanpa tombol Demo Grafika di Beranda) dan tertutup via `Tutup` / `Esc` | Terverifikasi langsung di browser (`aria-label="Buka Panel"`, judul `Panel`) | Lulus |
| **CG-02** | **Proyeksi 3D**: Toggle Perspektif ↔ Ortografik + slider FOV | Proyeksi berubah jelas antara Perspektif dan Ortografik; slider FOV otomatis sembunyi saat Ortografik | Terverifikasi di `src/three/CameraRig.tsx` & browser | Lulus |
| **CG-03** | **Transformasi 3D**: Slider Translasi, Rotasi, Skala, & Reset | Objek bergerak, berputar, dan berubah ukuran real-time lalu kembali saat Reset | Terverifikasi di `src/three/GraphicsOverride.tsx` & browser | Lulus |
| **CG-04** | **Z-Buffer & Back-Face Culling (HSR)**: `Objek Uji Oklusi & Culling` + toggle `Depth Test` & `Back-Face Culling` | Saat Depth Test OFF permukaan belakang menembus depan; toggle Back-Face Culling (`FrontSide` vs `DoubleSide`) menyembunyikan/menampilkan sisi dalam cangkang uji | Terverifikasi visual langsung di browser (torus menyilang + cangkang hijau terbuka) | Lulus |
| **CG-05** | **Pencahayaan Blinn-Phong & Verifikator 1 Titik (`Set Uji Manual`)**: Mode Blinn-Phong + Gizmo `L` + Verifikator `N, L, V, H, R` → RGB | Klik `Set Uji Manual` menghasilkan angka program `RGB(84, 204, 91) #54CC5B` (Blinn-Phong) & `RGB(56, 176, 63) #38B03F` (Phong Klasik), cocok 100% dengan hitungan manual | Terverifikasi unit test (`4/4`) & langsung di browser pada drawer `Panel` | Lulus |

---

## Pengujian Responsivitas dan Performa

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| **RP-01** | Tampilan Desktop (`1280×800`) | Kanvas 3D fokus utama, dock ikon `650px`, drawer & pop-up rapi tanpa clipping | Terverifikasi di Beranda, Dunia Hewan, & Dunia Tumbuhan | Lulus |
| **RP-02** | Tampilan Mobile (`390×844`) | Bebas horizontal overflow, tab 3 kolom rapi, kartu portal & bottom sheet nyaman disentuh | Terverifikasi di Beranda 3D & Dunia Tumbuhan mobile tanpa overflow | Lulus |
| **RP-03** | Optimasi performa WebGL (0 DOM dots, tanpa ContactShadows/transmission) | Animasi ringan & lancar di desktop maupun mobile | Terverifikasi lancar tanpa freeze setelah optimasi `<Billboard>` & `dpr` cap | Lulus |

---

## Log Bug dan Masalah (Bug and Issue Log)

| ID Bug | Deskripsi Masalah | Prioritas | Status | Catatan Perbaikan |
| :--- | :--- | :---: | :---: | :--- |
| **BUG-01** | Klik tanah di Dunia Tumbuhan saat mode `Tanam Biji` tidak menjatuhkan biji | Tinggi | Selesai | Raycast dinonaktifkan (`raycast = () => {}`) pada rumput, hujan, & partikel; `lightBeam` dihilangkan. Lolos uji ulang. |
| **BUG-02** | Pop-up info 3D membesar berlebihan saat kamera dekat | Sedang | Selesai | `distanceFactor` dihapus dari `<Html>`; ukuran terkunci rapi `268px`. Lolos uji ulang. |
| **BUG-03** | Titik info bernomor mengganggu visual & tumpang tindih dengan pop-up; beban DOM saat banyak tumbuhan | Sedang | Selesai | Diganti `<Billboard>` WebGL murni berukuran kecil (`0.048–0.05`) dengan area klik transparan nyaman. Lolos uji ulang. |
| **BUG-04** | Pop-up info di titik tinggi (bunga anggrek atas) terpotong bagian atasnya oleh floating navbar | Sedang | Selesai | Ditambahkan `calculateSafePopupPosition` pada `<Html>` di `SceneCanvas.tsx` untuk clamp area aman layar. Lolos uji ulang (`24.5px` di bawah navbar). |
| **BUG-05** | Mengganti warna bunga Anggrek memicu reload seluruh pulau tanah, rumput, dan tanaman | Sedang | Selesai | `envBundle` dipisah dari `plantsBundle`, dan warna bunga kini di-update instan lewat `setFlowerColor()` pada uniform shader GLSL & kuncup. |

---

## Ringkasan Pengujian Akhir (Final Test Summary)

| Kategori Pengujian | Total Skenario | Lulus | Gagal | Terblokir | Belum Diuji |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Startup & Navigasi (`ST`) | 5 | 3 | 0 | 0 | 2 |
| Dunia Hewan (`AW`) | 4 | 4 | 0 | 0 | 0 |
| Dunia Tumbuhan (`PW`) | 6 | 6 | 0 | 0 | 0 |
| Interaksi 3D & Kamera (`IN`) | 3 | 3 | 0 | 0 | 0 |
| Materi & Audio (`LC`) | 3 | 2 | 0 | 0 | 1 |
| Grafika Komputer (`CG`) | 5 | 5 | 0 | 0 | 0 |
| Responsivitas & Performa (`RP`) | 3 | 3 | 0 | 0 | 0 |
| **Total Keseluruhan** | **29** | **26** | **0** | **0** | **3** |

- **Kesimpulan**: **26 dari 29 skenario uji utama berstatus `Lulus`** tanpa bug tersisa dan tanpa error console. Tiga skenario tersisa (`ST-04` simulasi paksa driver WebGL context-lost, `ST-05` akses URL deployment online setelah push ke Vercel/GitHub Pages, dan `LC-03` uji dengar speaker fisik) siap diverifikasi pengguna saat deploy.
