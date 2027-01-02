# LIFEVERSE 3D

Aplikasi web edukasi interaktif berbasis 3D untuk membantu siswa SD/MI memahami **Bab 4 IPAS (Siklus Hidup yang Menakjubkan)** mengenai siklus hidup hewan dan pertumbuhan tumbuhan, sekaligus mendemonstrasikan konsep inti **Grafika Komputer** (Proyeksi 3D, Transformasi 3D, Z-Buffer / Hidden Surface Removal, dan Pencahayaan Blinn-Phong).

## Fitur Utama

- **Beranda 3D Sinematik & Navigasi Crystal Clear Liquid Glass**: Latar diorama terarium 3D hidup (anggrek, tomat, pepaya, dan kupu-kupu Monarch mengorbit dengan paralaks halus), antarmuka kaca kristal adaptif siang/malam dengan *solid fallback*, 3 tab navigasi (`Beranda`, `Dunia Hewan`, `Dunia Tumbuhan`), tombol `Materi`, ikon speaker SVG, ikon `≡` (`Panel`) khusus pada tampilan 3D, serta responsif untuk desktop maupun mobile.
- **Dunia Hewan 3D**: Eksplorasi **10 hewan** dengan **37 model 3D tahapan metamorfosis** (Kupu-kupu Monarch, Kupu-kupu Ekor Walet, Katak 5 tahap, Lebah Madu, Kepik/Ladybird, Kumbang Badak, Capung, Belalang Sembah, Belalang, Kecoak), diorama batu berlumut & kolam berkilau, **Putar Siklus** otomatis, **Mode Bandingkan** (Metamorfosis Sempurna vs Tidak Sempurna berdampingan), *stepper* tahap interaktif, titik info 3D WebGL minimalis yang menempel pada bagian tubuh hewan, dan drawer **Materi**.
- **Dunia Tumbuhan 3D**: Simulasi pertumbuhan **3 jenis tanaman** (**Anggrek** dengan ganti warna bunga real-time tanpa reload scene, **Tanaman Tomat** berbuah merah mengilap, dan **Tanaman Pepaya** berdaun menjari & buah oranye matang), properti taman alami, fitur **Tanam Biji** bergravitasi, **Biji Acak**, **Kosongkan** taman, 4 mode cuaca (*Cerah*, *Hujan Cukup*, *Kemarau* dengan tanah/rumput/daun mengering, dan *Badai*), **Kontrol Waktu & Posisi Cahaya** (*Pagi*, *Siang*, *Sore*, *Malam* dengan Bulan, bintang, & bayangan real-time di Hewan maupun Tumbuhan), serta titik info 3D yang menempel di setiap tumbuhan.
- **Panel Grafika Komputer (`≡`)**: Kontrol langsung Proyeksi Perspektif ↔ Ortografik + FOV, Transformasi 3D (Translasi, Rotasi, Skala), toggle Z-Buffer (`depthTest`) + Objek Uji Oklusi torus saling menyilang, serta Mode Blinn-Phong (`THREE.MeshPhongMaterial`) + slider Ambient/Diffuse/Specular/Shininess + Gizmo Sumber Cahaya (`L`).

## Cara Menjalankan

```bash
npm install
npm run dev
```

Perintah validasi dan build produksi (konfigurasi `base: "./"` siap untuk **Vercel** maupun **GitHub Pages**):

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

## Dokumentasi Proyek

- `AGENTS.md` — Pedoman kerja dan standar pengembangan.
- `docs/PROJECT_BRIEF.md` — Ruang lingkup produk dan materi Bab 4 IPAS.
- `docs/DESIGN.md` — Sistem desain visual *Crystal Clear Liquid Glass*.
- `docs/REPOSITORY_ANALYSIS.md` — Inspeksi faktual repository referensi.
- `docs/ARCHITECTURE.md` — Rancangan arsitektur teknis aktual.
- `docs/INTEGRATION_PLAN.md` — Rencana integrasi dan status penyelesaian fase.
- `docs/GRAPHICS_REQUIREMENTS.md` — Pembuktian konsep Grafika Komputer dan perhitungan manual Blinn-Phong.
- `docs/TESTING_CHECKLIST.md` — Daftar periksa dan hasil uji aktual.

## Atribusi Referensi

- **Insect World** (`https://github.com/xr843/insect-world`, **MIT License**): Adaptasi toolkit pemodelan serangga prosedural (`kit.ts`, `surface.ts`, `eyes.ts`, `venation.ts`), 9 spesies serangga terpilih beserta tahapannya, sistem animasi, `modelCache.ts`, dan `webgl.ts`.
- **PlantSim** (`https://github.com/SapienzaInteractiveGraphicsCourse/final-project-PlantSim`, Giulia Alemanno — Sapienza Interactive Graphics Course): Adaptasi konsep dan modul prosedural daun, bunga, rumput instanced, partikel udara, hujan, badai, dan tanah basah (seluruh tekstur eksternal tak terverifikasi diganti dengan tekstur prosedural Canvas 2D).
- **Materi Pembelajaran**: *Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas III (Edisi Revisi, 2025)*, Kementerian Pendidikan Dasar dan Menengah Republik Indonesia, Bab 4 hlm. 67–90.
