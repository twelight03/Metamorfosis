# PERSYARATAN GRAFIKA KOMPUTER (GRAPHICS REQUIREMENTS)

Dokumen ini memetakan pemenuhan konsep inti **Grafika Komputer** pada proyek **LIFEVERSE 3D**, lengkap dengan dasar teori, lokasi implementasi aktual (kode referensi dan target aplikasi utama), perhitungan manual pencahayaan pada satu titik permukaan, skenario demonstrasi, serta indeks bukti verifikasi.

> **Prinsip Pembuktian**: Suatu konsep tidak pernah diklaim "terpenuhi" hanya karena objek terlihat menyala atau ter-render di layar. Setiap konsep wajib dibuktikan melalui konfigurasi kamera, matriks transformasi, flag depth buffer, atau material/shader aktual di dalam source code.

---

## Persyaratan Resmi Tugas

Empat konsep wajib Grafika Komputer yang harus diimplementasikan dan dapat didemonstrasikan secara interaktif di **LIFEVERSE 3D**:

1. **Proyeksi 3D** — Memetakan koordinat 3D ruang kamera ke bidang proyeksi 2D melalui matriks proyeksi (*Perspective* dan *Orthographic*).
2. **Transformasi 3D** — Memanipulasi posisi, orientasi, dan ukuran objek 3D menggunakan matriks transformasi homogen (**Translasi**, **Rotasi**, **Skala**).
3. **Z-Buffer dan Hidden Surface Removal (HSR)** — Menentukan visibilitas permukaan 3D yang saling menutupi melalui pengujian kedalaman (*depth test*) per piksel.
4. **Pencahayaan Blinn-Phong (dengan perbandingan Phong Klasik)** — Menghitung intensitas warna permukaan dari penjumlahan tiga komponen: **Ambient**, **Diffuse**, dan **Specular**.

**Konsep Pendukung (Nilai Tambah)**:
- **Shadow Mapping (`PCFSoftShadowMap`)** untuk proyeksi bayangan dinamis dari cahaya matahari.
- **Tekstur Prosedural (`CanvasTexture`)** untuk pola permukaan kitin serangga, mata majemuk, dan tanah tanpa gambar eksternal.

---

## Proyeksi 3D

### Teori dan Parameter
Proyeksi 3D mengubah koordinat ruang pandangan (*view space*) menjadi *Normalized Device Coordinates (NDC)* dalam rentang $[-1, 1]^3$:

- **Proyeksi Perspektif (`THREE.PerspectiveCamera`)**: Menggunakan frustum berbentuk piramida terpotong sehingga objek yang lebih jauh tampak lebih kecil (*foreshortening*). Parameter utama:
  - `fov` (Vertical Field of View): default `40°` (rentang demo interaktif `25°–75°`).
  - `aspect`: rasio lebar terhadap tinggi viewport (`width / height`).
  - `near`: bidang potong dekat (`0.1`).
  - `far`: bidang potong jauh (`150`).
- **Proyeksi Ortografik (`THREE.OrthographicCamera`)**: Menggunakan kotak pandangan (*view volume*) sejajar sehingga ukuran objek tidak berubah terhadap jarak kamera. Parameter: `left`, `right`, `top`, `bottom`, `near`, `far` yang dihitung otomatis dari bounding sphere objek dan `aspect`.

### Lokasi Implementasi
- **Kode Referensi (Terverifikasi)**:
  - `references/insect-world/src/three/InsectCanvas.tsx:1007` — `<Canvas camera={{ fov: 34, position: [2, 1, 3] }}>` (`PerspectiveCamera`).
  - `references/insect-world/src/three/framing.ts:38,163,193,215` — kalkulasi jarak framing berbasis `fov` dan rasio aspek + `camera.updateProjectionMatrix()`.
  - `references/plant-sim/src/main.js:294-315` — `new THREE.PerspectiveCamera(45, sizes.width / sizes.height, 0.1, 100)`.
- **Implementasi Aktual LIFEVERSE 3D**:
  - `src/three/CameraRig.tsx` — pergantian real-time `PerspectiveCamera` ↔ `OrthographicCamera` dan pembaruan `fov` + `updateProjectionMatrix()`.
  - `src/components/GraphicsDemoPanel.tsx` (judul drawer **`Panel`**, diakses via ikon `≡` di header tampilan 3D) — tombol pilih mode proyeksi dan slider FOV.

### Demonstrasi dan Bukti
- **Skenario Demo**: Buka Dunia Hewan atau Dunia Tumbuhan → klik ikon `≡` (**Panel**) di pojok kanan atas → ubah mode dari **Perspektif** ke **Ortografik** lalu geser slider **FOV**. Pada mode Perspektif, bagian objek yang lebih dekat tampak lebih besar dan sudut pandang melebar saat FOV dinaikkan; pada mode Ortografik, garis sejajar tetap sejajar tanpa efek mengecil karena jarak.

---

## Transformasi 3D

Seluruh transformasi 3D pada Three.js disusun menjadi matriks model $M = T \cdot R \cdot S$ (4×4 homogen) yang diterapkan pada `Object3D.matrixWorld` setiap frame.

### Translasi (Translation)
- **Konsep**: Menggeser posisi objek sepanjang sumbu $(t_x, t_y, t_z)$ melalui properti `object.position.set(x, y, z)`.
- **Bukti Referensi**: Pergerakan jatuh biji oleh gravitasi di `references/plant-sim/src/scene/createSeedPlacement.js:148-230` dan pergeseran posisi kelopak bunga (`lerp`) di `references/plant-sim/src/scene/createFlower.js:834-1014`.
- **Implementasi Aktual LIFEVERSE 3D**: Slider `Translasi X, Y`, `Rotasi X, Y`, `Skala Seragam` (`0.5x – 1.8x`), dan tombol **Reset Transformasi** pada `src/three/GraphicsOverride.tsx` & `src/components/GraphicsDemoPanel.tsx`.

### Rotasi (Rotation)
- **Konsep**: Memutar objek terhadap sumbu $(X, Y, Z)$ melalui sudut Euler `object.rotation.set(rx, ry, rz)` atau kuaternion `object.quaternion`.
- **Bukti Referensi**: Rotasi turntable (`g.rotation.y += dt * 0.14`) dan pivot antena di `references/insect-world/src/three/InsectCanvas.tsx:208-239`, rotasi kepakan sayap di `references/insect-world/src/three/motion/hover.ts:47-55`, dan rotasi mekar daun/kelopak di `references/plant-sim/src/scene/createPlant.js:199-226`.
- **Implementasi Aktual LIFEVERSE 3D**: Slider `Rotasi X, Y` (dalam derajat, dikonversi ke radian) pada `src/three/GraphicsOverride.tsx`.

### Skala (Scaling)
- **Konsep**: Memperbesar atau memperkecil dimensi objek terhadap sumbu $(s_x, s_y, s_z)$ melalui `object.scale.set(sx, sy, sz)`.
- **Bukti Referensi**: Pertumbuhan tinggi batang `stem.scale.y` (`0.01 → 1.0`) di `references/plant-sim/src/scene/createPlant.js:187-196` dan efek spring-in `g.scale.setScalar(...)` di `references/insect-world/src/three/InsectCanvas.tsx:208-224`.
- **Implementasi Aktual LIFEVERSE 3D**: Slider `Skala Seragam` (`0.5x – 1.8x`) + tombol **Reset Transformasi** pada `src/components/GraphicsDemoPanel.tsx`.

---

## Z-Buffer dan Hidden Surface Removal

### Konsep
WebGL menyimpan nilai kedalaman ($z \in [0, 1]$) tiap piksel pada *depth buffer* (Z-buffer). Ketika fragmen baru akan digambar, GPU membandingkan kedalaman fragmen baru terhadap nilai Z yang tersimpan (`gl.LEQUAL` secara default). Hanya fragmen yang lebih dekat ke kamera yang lolos dan menulis warna serta nilai Z baru, sehingga permukaan belakang otomatis tersembunyi (*Hidden Surface Removal*).

### Lokasi Implementasi
- **Kode Referensi (Terverifikasi)**:
  - `references/insect-world/src/three/builders/kit.ts:255` — pengaturan eksplisit `depthWrite: !transparent` (beserta dokumentasi di baris 259 tentang pencegahan artefak *see-through* pada segmen tubuh serangga).
  - `references/insect-world/src/three/InsectCanvas.tsx:658` — `depthWrite: false` pada `BlobShadow` transparan.
  - `references/plant-sim/src/scene/createWetGround.js:22` & `createRain.js:13,23` — `depthWrite: false` pada overlay/partikel transparan, sementara mesh solid mempertahankan `depthTest: true` dan `depthWrite: true`.
- **Implementasi Aktual LIFEVERSE 3D**:
  - `src/three/GraphicsOverride.tsx` — toggle langsung `material.depthTest` (`true` ↔ `false`) pada objek aktif + `Objek Uji Oklusi Z-Buffer` (dua torus oranye/biru saling menyilang).
- **Skenario Demo**: Klik ikon `≡` (**Panel**) → aktifkan **Objek Uji Oklusi Z-Buffer** lalu nonaktifkan toggle **Aktifkan Depth Test (Z-Buffer)** dan putar kamera 360°. Bagian belakang torus dan objek 3D akan tampak menembus permukaan depan sesuai urutan gambar (*draw order*), membuktikan peran Z-buffer dalam menyembunyikan permukaan terhalang.

---

## Pencahayaan Blinn-Phong (dan Perbandingan Phong Klasik)

Model **Blinn-Phong** dipilih sebagai model utama karena sesuai dengan implementasi standar `THREE.MeshPhongMaterial` di Three.js sekaligus selaras dengan perhitungan spekular half-vector pada shader daun dan kelopak di `references/plant-sim/src/scene/createLeaf.js:435-465` dan `createFlower.js:421-443`.

Persamaan total intensitas warna pada satu titik permukaan:

$$I = I_{\text{ambient}} + I_{\text{diffuse}} + I_{\text{specular}}$$

$$I = k_a I_a + k_d I_d \max(\mathbf{N} \cdot \mathbf{L},\, 0) + k_s I_s \left[\max(\mathbf{N} \cdot \mathbf{H},\, 0)\right]^n$$

dengan vektor setengah (*half-vector*):

$$\mathbf{H} = \frac{\mathbf{L} + \mathbf{V}}{\|\mathbf{L} + \mathbf{V}\|}$$

### Komponen Ambient
- **Rumus**: $I_{\text{ambient}} = k_a I_a$.
- **Peran**: Mensimulasikan cahaya pantulan tidak langsung dari lingkungan agar sisi objek yang membelakangi matahari tidak menjadi hitam pekat.
- **Implementasi Aktual LIFEVERSE 3D**: `THREE.AmbientLight` di `src/three/SceneCanvas.tsx` dengan slider intensitas di `src/components/GraphicsDemoPanel.tsx`.

### Komponen Diffuse
- **Rumus**: $I_{\text{diffuse}} = k_d I_d \max(\mathbf{N} \cdot \mathbf{L},\, 0)$ (hukum kosinus Lambert).
- **Peran**: Menghasilkan gradasi terang-gelap mengikuti sudut datang cahaya terhadap normal permukaan $\mathbf{N}$, tidak bergantung pada posisi kamera.
- **Implementasi Aktual LIFEVERSE 3D**: `THREE.DirectionalLight` berbayangan (sinkron dengan bola Matahari/Bulan 3D) + properti `color` ($k_d$) pada `THREE.MeshPhongMaterial` dengan slider intensitas cahaya, `Arah Matahari (Azimuth)`, dan `Tinggi Matahari (Elevasi)` (serta kontrol cepat Matahari di dock bawah).

### Komponen Specular
- **Rumus Blinn-Phong**: $I_{\text{specular}} = k_s I_s [\max(\mathbf{N} \cdot \mathbf{H},\, 0)]^n$.
- **Perbandingan dengan Phong Klasik**: Phong klasik menghitung vektor pantul $\mathbf{R} = 2(\mathbf{N} \cdot \mathbf{L})\mathbf{N} - \mathbf{L}$ lalu menggunakan $[\max(\mathbf{R} \cdot \mathbf{V},\, 0)]^n$. Blinn-Phong lebih efisien karena memakai $\mathbf{H}$ dan menghindari artefak terpotong saat sudut antara $\mathbf{R}$ dan $\mathbf{V}$ melebihi $90^\circ$; untuk pangkat $n$ yang sama, kilau Blinn-Phong sedikit lebih lebar dibanding Phong klasik.
- **Bukti Referensi Aktual**:
  - `references/plant-sim/src/scene/createLeaf.js:435-465` — `vec3 H = normalize(L + V); float spec = pow(max(dot(N, H), 0.0), 120.0) * wetMask;`.
  - `references/plant-sim/src/scene/createFlower.js:421-443` — `vec3 H = normalize(L + V); float facing = max(dot(N, L), 0.0); float petalSpec = pow(max(dot(N, H), 0.0), 48.0) * lightning;`.
- **Implementasi Aktual LIFEVERSE 3D**: Mode **Blinn-Phong** di `src/three/GraphicsOverride.tsx` menerapkan `THREE.MeshPhongMaterial` secara non-destruktif (via `WeakMap`) pada objek aktif dengan kontrol slider **Specular** ($k_s$) dan **Shininess** ($n \in [4, 128]$) serta **Gizmo Sumber Cahaya (`L`)** di `src/three/SceneCanvas.tsx`.

---

## Catatan Tambahan: Shadow Mapping dan Tekstur Prosedural

- **Shadow Mapping**: Menggunakan `renderer.shadowMap.enabled = true` dan `THREE.PCFSoftShadowMap` dari `DirectionalLight` (terverifikasi di `references/plant-sim/src/main.js:322-324` dan `references/insect-world/src/three/InsectCanvas.tsx:685-688`).
- **Tekstur Prosedural**: Menggunakan `THREE.CanvasTexture` yang digenerate di runtime (normal/roughness kitin di `references/insect-world/src/three/builders/surface.ts` dan tekstur tanah prosedural baru pada `src/three/plants/createGround.ts`).

---

## Perhitungan Manual Pencahayaan pada Satu Titik Permukaan

Contoh berikut menghitung warna akhir satu titik pada permukaan **daun hijau 3D** pada Dunia Tumbuhan menggunakan model **Blinn-Phong** (serta perbandingan dengan **Phong Klasik** pada titik yang sama). Parameter ini dapat dicocokkan langsung dengan slider pada Panel Demo Grafika.

### Asumsi dan Parameter Input

- **Titik permukaan daun**: $P = (0,\, 1,\, 0)$
- **Normal satuan permukaan**: $\mathbf{N} = (0,\, 1,\, 0)$ (sudah ternormalisasi, $\|\mathbf{N}\| = 1$)
- **Posisi sumber cahaya**: $L_{\text{pos}} = (3,\, 5,\, 0)$
- **Posisi kamera (pengamat)**: $V_{\text{pos}} = (0,\, 5,\, 3)$
- **Koefisien material daun hijau (RGB ternormalisasi $[0, 1]$)**:
  - Ambient $k_a = (0.20,\, 0.65,\, 0.25)$
  - Diffuse $k_d = (0.20,\, 0.65,\, 0.25)$
  - Specular $k_s = (0.80,\, 0.80,\, 0.80)$
  - Eksponen kilap (*shininess*) $n = 16$
- **Intensitas cahaya (RGB ternormalisasi $[0, 1]$)**:
  - Cahaya ambient $I_a = (0.30,\, 0.30,\, 0.30)$
  - Cahaya diffuse matahari hangat $I_d = (1.00,\, 0.95,\, 0.85)$
  - Cahaya specular putih $I_s = (1.00,\, 1.00,\, 1.00)$

### Rumus dan Langkah Perhitungan

#### Langkah 1: Hitung vektor satuan $\mathbf{L}$ dan $\mathbf{V}$

$$\mathbf{L}_{\text{raw}} = L_{\text{pos}} - P = (3 - 0,\, 5 - 1,\, 0 - 0) = (3,\, 4,\, 0), \quad \|\mathbf{L}_{\text{raw}}\| = \sqrt{3^2 + 4^2 + 0^2} = 5$$

$$\mathbf{L} = \frac{(3,\, 4,\, 0)}{5} = (0.60,\, 0.80,\, 0.00)$$

$$\mathbf{V}_{\text{raw}} = V_{\text{pos}} - P = (0 - 0,\, 5 - 1,\, 3 - 0) = (0,\, 4,\, 3), \quad \|\mathbf{V}_{\text{raw}}\| = \sqrt{0^2 + 4^2 + 3^2} = 5$$

$$\mathbf{V} = \frac{(0,\, 4,\, 3)}{5} = (0.00,\, 0.80,\, 0.60)$$

#### Langkah 2: Hitung Half-Vector $\mathbf{H}$ (Blinn-Phong)

$$\mathbf{L} + \mathbf{V} = (0.60 + 0.00,\, 0.80 + 0.80,\, 0.00 + 0.60) = (0.60,\, 1.60,\, 0.60)$$

$$\|\mathbf{L} + \mathbf{V}\| = \sqrt{0.60^2 + 1.60^2 + 0.60^2} = \sqrt{0.36 + 2.56 + 0.36} = \sqrt{3.28} \approx 1.8111$$

$$\mathbf{H} = \frac{(0.60,\, 1.60,\, 0.60)}{1.8111} \approx (0.3313,\, 0.8835,\, 0.3313)$$

#### Langkah 3: Hitung produk titik (*dot product*)

$$\mathbf{N} \cdot \mathbf{L} = (0)(0.60) + (1)(0.80) + (0)(0.00) = 0.8000$$

$$\mathbf{N} \cdot \mathbf{H} = (0)(0.3313) + (1)(0.8835) + (0)(0.3313) = 0.8835$$

$$(\mathbf{N} \cdot \mathbf{H})^{16} = (0.8835)^{16} \approx 0.1377$$

#### Langkah 4: Hitung komponen Ambient, Diffuse, dan Specular (Blinn-Phong)

- **Ambient**:
  $$I_{\text{ambient}} = (0.20 \times 0.30,\; 0.65 \times 0.30,\; 0.25 \times 0.30) = (0.0600,\; 0.1950,\; 0.0750)$$
- **Diffuse**:
  $$I_{\text{diffuse}} = (0.20 \times 1.00 \times 0.80,\; 0.65 \times 0.95 \times 0.80,\; 0.25 \times 0.85 \times 0.80) = (0.1600,\; 0.4940,\; 0.1700)$$
- **Specular (Blinn-Phong)**:
  $$I_{\text{specular, BP}} = (0.80 \times 1.00 \times 0.1377,\; 0.80 \times 1.00 \times 0.1377,\; 0.80 \times 1.00 \times 0.1377) = (0.1102,\; 0.1102,\; 0.1102)$$

#### Langkah 5: Jumlahkan seluruh komponen (Blinn-Phong)

$$I_{\text{total, BP}} = (0.0600 + 0.1600 + 0.1102,\; 0.1950 + 0.4940 + 0.1102,\; 0.0750 + 0.1700 + 0.1102)$$

$$I_{\text{total, BP}} = (0.3302,\; 0.7992,\; 0.3552) \approx \text{RGB}(84,\, 204,\, 91) \text{ atau } \texttt{\#54CC5B}$$

#### Perbandingan Singkat dengan Phong Klasik (pada titik & $n = 16$ yang sama)

$$\mathbf{R} = 2(\mathbf{N} \cdot \mathbf{L})\mathbf{N} - \mathbf{L} = 2(0.80)(0, 1, 0) - (0.60, 0.80, 0.00) = (-0.60,\; 0.80,\; 0.00)$$

$$\mathbf{R} \cdot \mathbf{V} = (-0.60)(0.00) + (0.80)(0.80) + (0.00)(0.60) = 0.6400, \quad (\mathbf{R} \cdot \mathbf{V})^{16} \approx 0.0008$$

$$I_{\text{specular, Phong}} = (0.0006,\; 0.0006,\; 0.0006), \quad I_{\text{total, Phong}} = (0.2206,\; 0.6896,\; 0.2456) \approx \text{RGB}(56,\, 176,\, 63)$$

### Hasil dan Interpretasi

1. **Dominasi warna daun**: Komponen **Diffuse** menyumbang porsi terbesar pada kanal hijau ($0.4940$) karena sudut datang cahaya cukup tegak ($\mathbf{N} \cdot \mathbf{L} = 0.80$).
2. **Peran Ambient**: Menjaga dasar warna hijau tetap terlihat ($0.1950$) bahkan bila sumber cahaya dimatikan.
3. **Efek Specular Blinn-Phong vs Phong**: Dengan pangkat $n = 16$ yang sama, Blinn-Phong menghasilkan kilau spekular yang jauh lebih terasa ($+0.1102$ pada R, G, B sehingga daun tampak berkilau cerah di `#54CC5B`), sedangkan Phong klasik menghasilkan kilau jauh lebih sempit (`#38B03F`). Hal ini membuktikan teori bahwa lobus spekular Blinn-Phong lebih lebar daripada Phong klasik untuk nilai $n$ yang identik.

---

## Checklist Verifikasi

| Konsep Grafika Komputer | Bukti di Referensi | Implementasi Aktual LIFEVERSE 3D | Status Verifikasi LIFEVERSE 3D |
| :--- | :--- | :--- | :--- |
| Proyeksi 3D (Perspektif & Ortografik) | Perspektif terverifikasi (`InsectCanvas.tsx:1007`, `plant-sim/src/main.js:294`) | `src/three/CameraRig.tsx` + `src/components/GraphicsDemoPanel.tsx` (toggle Perspektif ↔ Ortografik + slider FOV `25°–75°`) | Lulus *(terverifikasi langsung di browser)* |
| Transformasi 3D (Translasi, Rotasi, Skala) | Terverifikasi (`InsectCanvas.tsx:208-239`, `createPlant.js:187-226`) | `src/three/GraphicsOverride.tsx` + `src/components/GraphicsDemoPanel.tsx` (slider Translasi X/Y, Rotasi X/Y, Skala Seragam, & Reset) | Lulus *(terverifikasi langsung di browser)* |
| Z-Buffer & Back-Face Culling (HSR) | Terverifikasi (`kit.ts:255`, `createWetGround.js:22`) | `src/three/GraphicsOverride.tsx` (toggle `depthTest` ON/OFF, `Back-Face Culling` `FrontSide` vs `DoubleSide`, & objek uji torus menyilang + cangkang terbuka) | Lulus *(terverifikasi langsung di browser)* |
| Pencahayaan Blinn-Phong & Phong Klasik | Parsial di GLSL daun/kelopak (`createLeaf.js:435-465`, `createFlower.js:421-443`) | `src/three/GraphicsOverride.tsx` (`THREE.MeshPhongMaterial`), `src/three/SceneCanvas.tsx` (Gizmo `L`), & `src/utils/phongMath.ts` (Verifikator 1 titik `N, L, V, H, R` → RGB di `Panel`) | Lulus *(terverifikasi langsung di browser)* |
| Perhitungan Manual vs Hasil Program (1 Titik) | — | Bagian *Perhitungan Manual* di dokumen ini dicocokkan 1:1 dengan modul `src/utils/phongMath.ts` (`#54CC5B` / `#38B03F`) & tombol **Set Uji Manual** pada `Panel` | Lulus *(terverifikasi unit test & browser)* |

---

## Indeks Bukti (Potongan Kode dan Tangkapan Layar)

### Potongan Kode Referensi Terverifikasi
1. **Blinn-Phong Specular pada Shader Daun (`references/plant-sim/src/scene/createLeaf.js:435-465`)**:
   ```glsl
   vec3 H = normalize(L + V);
   float spec = pow(max(dot(N, H), 0.0), 120.0) * wetMask;
   ```
2. **Z-Buffer / Depth Write pada Material Serangga (`references/insect-world/src/three/builders/kit.ts:255`)**:
   ```ts
   depthWrite: !transparent,
   ```

### Bukti Implementasi Kode Aktual LIFEVERSE 3D
1. **Proyeksi Perspektif ↔ Ortografik (`src/three/CameraRig.tsx`)**: Mengganti kamera aktif dan memperbarui `fov` / `zoom` serta `updateProjectionMatrix()`.
2. **Transformasi 3D, Z-Buffer, & Blinn-Phong (`src/three/GraphicsOverride.tsx`)**: Menerapkan translasi/rotasi/skala pada root group, override non-destruktif `THREE.MeshPhongMaterial` via `WeakMap`, toggle `depthTest`, dan torus uji oklusi.
3. **Bola Matahari 3D, Bayangan Dinamis, & Gizmo Sinar `L` (`src/three/SceneCanvas.tsx`)**: Sinkronisasi posisi `DirectionalLight` (`shadow-mapSize` `1024×1024`) dengan `lightAzimuth` & `lightElevation`.
