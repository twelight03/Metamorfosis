# RINGKASAN PROYEK (PROJECT BRIEF)

Dokumen ini mendefinisikan gambaran produk, latar belakang, tujuan, target pengguna, ruang lingkup materi pembelajaran, kebutuhan fungsional maupun non-fungsional, batasan, serta kriteria keberhasilan proyek **LIFEVERSE 3D**.

---

## Gambaran Umum Proyek

- **Nama Proyek**: LIFEVERSE 3D
- **Deskripsi Singkat**: **LIFEVERSE 3D** adalah aplikasi web edukasi interaktif berbasis 3D yang memvisualisasikan materi **Bab 4 IPAS** tentang siklus hidup hewan dan pertumbuhan tumbuhan. Aplikasi ini memungkinkan siswa SD/MI mengeksplorasi objek 3D secara langsung, mengamati perubahan tahapan hidup melalui animasi, membandingkan metamorfosis, menanam biji & mengatur cuaca/matahari, membaca penjelasan singkat lewat panel **Materi** dan pop-up bagian objek 3D, serta menyediakan **Panel** demonstrasi konsep inti Grafika Komputer.
- **Pendekatan Pengembangan**: Adaptasi dan integrasi selektif dari dua repository referensi (**Insect World** dan **PlantSim**) menjadi satu aplikasi web terpadu yang ramah anak dan berbahasa Indonesia.
- **Platform dan Bahasa**: Aplikasi web berbasis browser (desktop-first dengan tampilan responsif mobile/tablet) menggunakan **Bahasa Indonesia** sepenuhnya.
- **Catatan Evolusi Ruang Lingkup**: Modul Kuis dihapus atas keputusan penyederhanaan produk agar antarmuka lebih bersih, fokus penuh pada eksplorasi visual 3D interaktif, bacaan materi kontekstual, dan pembuktian Grafika Komputer.

---

## Latar Belakang dan Permasalahan

### Latar Belakang
Pembelajaran Ilmu Pengetahuan Alam dan Sosial (IPAS) pada jenjang SD/MI — khususnya materi **Bab 4 IPAS** mengenai siklus hidup hewan dan pertumbuhan tumbuhan — menuntut siswa memahami proses biologis yang berubah dari waktu ke waktu serta struktur fisik makhluk hidup secara utuh.

### Masalah yang Ingin Dibantu
1. **Keterbatasan visualisasi 2D statis**: Buku teks dan gambar datar sering kali membuat siswa kesulitan membayangkan perubahan bentuk 3D pada setiap tahap metamorfosis maupun struktur bagian tumbuhan dari berbagai sudut.
2. **Kurangnya interaktivitas saat belajar mandiri**: Siswa membutuhkan media yang memungkinkan mereka memutar objek, memperbesar detail, mengatur tahapan pertumbuhan, membandingkan jenis metamorfosis, dan melihat dampak faktor cuaca/cahaya matahari secara langsung.
3. **Kesenjangan antara visual 3D dan penjelasan materi**: Media 3D perlu langsung terhubung dengan ringkasan materi berbahasa sederhana serta pop-up penjelasan di setiap bagian tubuh hewan maupun bagian tumbuhan yang diklik.
4. **Kebutuhan pembuktian teknis Grafika Komputer**: Selain sebagai media edukasi, proyek ini harus membuktikan implementasi nyata konsep Grafika Komputer (proyeksi 3D, transformasi 3D, Z-buffer, dan pencahayaan Blinn-Phong) secara transparan dan dapat didemonstrasikan.

---

## Tujuan Proyek

### Tujuan Umum
Menghadirkan aplikasi web edukasi 3D **LIFEVERSE 3D** yang interaktif, ringan, mudah digunakan, dan siap di-deploy secara online untuk membantu siswa SD/MI memahami siklus hidup hewan dan pertumbuhan tumbuhan, sekaligus memenuhi standar teknis pengembangan Grafika Komputer.

### Tujuan Khusus
1. Menyediakan dunia eksplorasi 3D interaktif untuk **Siklus Hidup Hewan (Dunia Hewan)** dan **Pertumbuhan Tumbuhan (Dunia Tumbuhan)** lengkap dengan **Beranda 3D** sinematik.
2. Menyajikan penjelasan materi Bab 4 IPAS dalam Bahasa Indonesia yang ringkas, jelas, dan ramah anak melalui drawer **Materi** serta titik info & pop-up interaktif yang menempel langsung pada objek 3D.
3. Mengintegrasikan komponen terpilih dari repository **Insect World** dan **PlantSim** secara bersih tanpa melanggar lisensi kode maupun aset.
4. Menyediakan **Panel** Grafika Komputer (ikon `≡` pada tampilan 3D) untuk membuktikan penerapan proyeksi 3D, transformasi (translasi, rotasi, skala), depth testing (Z-buffer), serta pencahayaan Blinn-Phong secara langsung di aplikasi.

---

## Target Pengguna

1. **Pengguna Utama**: **Siswa SD/MI umum (Kelas 3–5)** yang sedang mempelajari materi siklus hidup hewan dan pertumbuhan tumbuhan (Bab 4 IPAS).
2. **Pengguna Pendukung**: Guru SD/MI dan orang tua yang memanfaatkan aplikasi sebagai alat peraga visual di kelas maupun pendamping belajar di rumah.
3. **Penilai Teknis**: Penguji/penilai proyek Grafika Komputer yang memeriksa kelengkapan konsep 3D, kualitas interaksi, dan dokumentasi teknis.

---

## Ruang Lingkup Materi Pembelajaran

Konteks materi mengacu langsung pada buku teks resmi **Ilmu Pengetahuan Alam dan Sosial (IPAS) untuk SD/MI Kelas III (Edisi Revisi, Kemendikdasmen 2025) — Bab 4: Siklus Hidup yang Menakjubkan (hlm. 67–90)**, dengan kata kunci utama: *daur hidup hewan*, *daur hidup tumbuhan*, *metamorfosis*, dan *kelestarian alam*.

### Siklus Hidup Hewan (Subbab A: Rahasia Kehidupan Hewan)
- **Konsep Inti**: Pengertian siklus hidup hewan dan perbedaan antara **Metamorfosis Sempurna** (melalui tahap pupa/perubahan bentuk drastis) dengan **Metamorfosis Tidak Sempurna** (tanpa tahap pupa, melalui tahap nimfa), dilengkapi **Mode Bandingkan** berdampingan.
- **Cakupan 10 Hewan (37 Tahapan 3D)**:
  - **Metamorfosis Sempurna (6 hewan)**: Kupu-kupu Monarch (4 tahap), Kupu-kupu Ekor Walet (4 tahap), Katak (5 tahap: Telur → Berudu → Berudu Berkaki → Katak Muda → Katak Dewasa), Lebah Madu (4 tahap), Kepik / Ladybird (4 tahap), Kumbang Badak (4 tahap).
  - **Metamorfosis Tidak Sempurna (4 hewan)**: Capung (3 tahap), Belalang Sembah (3 tahap), Belalang (3 tahap), Kecoak (3 tahap).
- **Peran Ekologis & Pelestarian Hewan**: Penjelasan peran setiap hewan dalam ekosistem (misalnya penyerbukan bunga dan pengendalian serangga) serta upaya menjaga kelestariannya.

### Pertumbuhan Tumbuhan (Subbab B: Rahasia Tumbuhan Tumbuh)
- **Cakupan 3 Jenis Tumbuhan (5 Tahapan Tumbuh)**:
  1. **Anggrek**: Biji → Kecambah → Tunas Muda → Dewasa & Berbunga → Berbunga Mekar (dilengkapi pilihan warna kelopak real-time).
  2. **Tanaman Tomat**: Biji → Kecambah → Tunas Muda → Dewasa & Berbunga → Berbuah Merah (buah hijau matang menjadi merah cerah).
  3. **Tanaman Pepaya**: Biji → Kecambah → Tunas Muda → Dewasa & Berbunga → Berbuah Matang (batang beruas, daun menjari, buah oranye).
- **Bagian-Bagian Tumbuhan dan Fungsinya**: Pengenalan visual **Akar**, **Batang**, **Daun**, serta **Bunga & Buah** melalui titik info 3D dan pop-up ringkas pada setiap tumbuhan (baik tanaman utama, pendamping, maupun hasil tanam biji).
- **Faktor Lingkungan, Cuaca, Matahari, dan Pelestarian Tumbuhan**:
  - 4 mode cuaca (*Cerah*, *Hujan Cukup*, *Kemarau*, *Badai*) yang memengaruhi visual (tanah kering & daun menguning saat kemarau, hujan/badai) sekaligus laju pertumbuhan tanaman secara nyata.
  - Kontrol **Waktu & Posisi Cahaya** (preset *Pagi*, *Siang*, *Sore*, *Malam* + slider Arah/Tinggi) yang menggerakkan **Matahari** atau **Bulan** 3D beserta arah bayangannya secara real-time di Dunia Hewan maupun Dunia Tumbuhan.
  - Upaya manusia merawat dan melestarikan tumbuhan pada drawer **Materi**.

---

## Fitur Fungsional

### Fitur Inti
1. **Beranda 3D & Navigasi Utama (Home)**: Halaman awal sinematik minimalis dengan diorama terarium 3D hidup dan 2 kartu portal menuju Dunia Hewan dan Dunia Tumbuhan.
2. **Dunia Hewan (Animal World)**: Scene 3D 10 hewan / 37 tahap metamorfosis, diorama lumut & kolam, animasi tiap tahap, **Putar Siklus** otomatis, serta **Mode Bandingkan**.
3. **Dunia Tumbuhan (Plant World)**: Simulasi 3D 3 jenis tumbuhan, **Tanam Biji** bergravitasi, **Biji Acak**, **Kosongkan** taman, 4 mode cuaca, ganti warna bunga real-time, serta pengatur posisi matahari & bayangan.
4. **Drawer Materi**: Penjelasan materi Bab 4 IPAS berbahasa Indonesia yang otomatis menyesuaikan hewan/tahap atau tumbuhan/cuaca yang sedang dilihat.
5. **Panel Grafika Komputer (`≡`)**: Drawer khusus pada tampilan 3D untuk mendemonstrasikan proyeksi 3D, transformasi (translasi, rotasi, skala), Z-buffer/depth testing + objek uji oklusi, serta pencahayaan Blinn-Phong.

### Fitur Pendukung
1. **Dock Ikon Minimalis + Tooltip & Stepper Tahap**: Tombol ikon melingkar dengan mini pop-up keterangan sebelum diklik, menu drop-up kaca, dan *stepper* tahapan terhubung.
2. **Titik Info 3D & Pop-up Rapi**: Titik info WebGL halus menempel langsung di bagian tubuh hewan & tumbuhan; klik memunculkan kartu info kaca yang otomatis tidak terpotong navbar/dock.
3. **Kontrol Kamera & Mode Fokus**: Orbit/zoom halus, tombol cepat **Reset Kamera**, dan **Mode Fokus** untuk menyembunyikan HUD saat mengamati objek 3D penuh.
4. **Audio Ringan (Web Audio API)**: Efek suara lembut non-intrusif dengan tombol mute/unmute berikon speaker SVG.

---

## Kebutuhan Non-Fungsional

1. **Kegunaan (Usability)**: Antarmuka cerah, ramah siswa SD/MI, ikon jelas dengan tooltip, kontras WCAG AA, dan teks ringkas berbahasa Indonesia.
2. **Responsivitas**: Dirancang **desktop-first** (Chrome/Edge terbaru) namun tetap responsif di layar tablet maupun ponsel (bebas horizontal overflow, bottom sheet pop-up untuk mobile).
3. **Performa**: Berjalan ringan dan stabil (optimasi WebGL murni untuk titik info, pembatasan `dpr`, shadow map efisien, serta `dispose()` bersih saat berpindah scene).
4. **Keandalan (Reliability)**: Tersedia deteksi WebGL 2, penanganan `webglcontextlost`, dan React Error Boundary berbahasa Indonesia.
5. **Kepatuhan Lisensi**: 100% geometri, tekstur, dan audio prosedural — bebas aset pihak ketiga tak berlisensi.
6. **Keterpeliharaan (Maintainability)**: Kode modular TypeScript, terdokumentasi sinkron dengan kondisi aktual.

---

## Ruang Lingkup dan Batasan Proyek

### Yang Termasuk dalam Ruang Lingkup
- Aplikasi web 3D interaktif sisi klien (client-side) tanpa backend/database.
- Adaptasi selektif komponen dari **Insect World** dan **PlantSim** ditambah builder prosedural baru (Katak, Tomat, Pepaya, tekstur tanah Canvas 2D, diorama Beranda 3D).
- Seluruh konten antarmuka dan pembelajaran Bab 4 IPAS berbahasa Indonesia.
- Dokumentasi lengkap di folder `docs/` dan konfigurasi siap deploy (`base: "./"` untuk Vercel / GitHub Pages).

### Batasan (Di Luar Ruang Lingkup)
- Tidak menyertakan modul kuis/evaluasi tersimpan, sistem autentikasi akun, maupun backend/LMS.
- Tidak mencakup materi IPAS di luar Bab 4.
- Tidak mendukung browser/perangkat lama tanpa WebGL 2.

---

## Hasil Akhir yang Diharapkan

1. **Aplikasi Web LIFEVERSE 3D Siap Deploy**: Dapat dijalankan lokal maupun di-deploy ke **Vercel** / **GitHub Pages** di desktop dan mobile.
2. **Source Code Terstruktur**: Bersih, modular, lulus `tsc --noEmit`, `vitest run`, dan `vite build`.
3. **Dokumentasi Lengkap & Sinkron**: `AGENTS.md`, `README.md`, `docs/PROJECT_BRIEF.md`, `docs/DESIGN.md`, `docs/REPOSITORY_ANALYSIS.md`, `docs/ARCHITECTURE.md`, `docs/INTEGRATION_PLAN.md`, `docs/GRAPHICS_REQUIREMENTS.md`, dan `docs/TESTING_CHECKLIST.md`.
4. **Bukti Implementasi & Demo Grafika Komputer**: Pembuktian kode, perhitungan manual Blinn-Phong, dan verifikasi interaktif pada `Panel`.

---

## Kriteria Keberhasilan

1. Aplikasi berjalan stabil tanpa error fatal di console pada desktop maupun tampilan responsif mobile.
2. Seluruh fitur inti (Beranda 3D, Dunia Hewan, Dunia Tumbuhan, Drawer Materi, dan Panel Grafika) berfungsi sesuai spesifikasi dan lulus pengujian pada `docs/TESTING_CHECKLIST.md`.
3. Siswa dapat memutar/zoom objek 3D, menjalankan siklus hidup hewan & pertumbuhan tumbuhan, membandingkan metamorfosis, mengatur cuaca & matahari, serta mengklik bagian objek untuk membaca pop-up info Bahasa Indonesia.
4. Keempat konsep Grafika Komputer (proyeksi 3D, transformasi 3D, Z-buffer, dan pencahayaan Blinn-Phong) terbukti pada source code aktual dan terdokumentasi di `docs/GRAPHICS_REQUIREMENTS.md`.
5. Seluruh lisensi kode dan aset terverifikasi aman.
