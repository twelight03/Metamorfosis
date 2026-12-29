# AGENTS.md

Dokumen ini merupakan aturan utama dan pedoman kerja Antigravity dalam mengembangkan proyek **LIFEVERSE 3D**. Seluruh keputusan teknis, inspeksi kode, integrasi, pengujian, dan pembaruan dokumentasi wajib mengikuti aturan di file ini.

---

## Identitas Proyek

- **Nama Proyek**: LIFEVERSE 3D
- **Jenis Proyek**: Aplikasi web edukasi interaktif 3D berbasis browser
- **Lokasi Dokumentasi**:
  - Aturan kerja agen: `AGENTS.md` (root proyek)
  - Dokumentasi pendukung: folder `docs/` (`PROJECT_BRIEF.md`, `DESIGN.md`, `REPOSITORY_ANALYSIS.md`, `ARCHITECTURE.md`, `INTEGRATION_PLAN.md`, `GRAPHICS_REQUIREMENTS.md`, `TESTING_CHECKLIST.md`)
- **Lokasi Referensi**: folder `references/` (`insect-world/` dan `plant-sim/`)

---

## Tujuan Pengembangan

1. Mengembangkan aplikasi web 3D interaktif **LIFEVERSE 3D** untuk membantu pemahaman materi **Bab 4 IPAS** mengenai siklus hidup hewan dan pertumbuhan tumbuhan secara visual dan menarik bagi siswa SD/MI.
2. Mengadaptasi dan mengintegrasikan komponen relevan dari dua repository referensi (**Insect World** dan **PlantSim**) secara selektif, bersih, dan terstruktur menjadi satu aplikasi terpadu.
3. Memenuhi dan membuktikan penerapan konsep inti **Grafika Komputer** (proyeksi 3D, transformasi 3D, Z-buffer/hidden surface removal, serta pencahayaan Phong/Blinn-Phong) secara faktual di dalam source code dan demonstrasi aplikasi.

---

## Daftar Repository Referensi

| Kode | Nama Repository | URL | Lokasi Clone Lokal |
| :--- | :--- | :--- | :--- |
| Repository A | Insect World | https://github.com/xr843/insect-world | `references/insect-world/` |
| Repository B | PlantSim | https://github.com/SapienzaInteractiveGraphicsCourse/final-project-PlantSim | `references/plant-sim/` |

---

## Aturan Inspeksi Repository

1. **Analisis sebelum mengubah**: Periksa source code aktual kedua repository referensi secara menyeluruh sebelum mengambil keputusan arsitektur, stack teknologi, atau rencana integrasi.
2. **Dilarang menduga-duga**: Jangan mengisi hasil analisis berdasarkan asumsi atau nama file semata. Setiap temuan wajib didasarkan pada pemeriksaan isi file aktual.
3. **Sertakan bukti path file**: Setiap komponen, dependensi, entry point, pipeline rendering, maupun temuan risiko wajib menyertakan path file sumber yang diperiksa.
4. **Tandai bagian yang belum terverifikasi**: Jika suatu informasi (misalnya lisensi aset, versi library, atau cara build) tidak ditemukan di repository, tulis secara eksplisit sebagai *belum ditemukan / perlu verifikasi*.
5. **Jangan memaksakan teknologi**: Penentuan framework, bundler, bahasa, atau library akhir harus mengikuti hasil pemeriksaan aktual kedua repository dan disepakati terlebih dahulu di `docs/INTEGRATION_PLAN.md`.

---

## Aturan Lisensi Kode dan Aset

1. Periksa file lisensi (`LICENSE`, `README`, header file, atau metadata proyek) pada kedua repository referensi sebelum menggunakan atau mengadaptasi kodenya.
2. Periksa lisensi seluruh aset pihak ketiga yang digunakan, termasuk model 3D, tekstur, audio, ikon, gambar, dan font.
3. Catat asal-usul dan atribusi (provenance) setiap aset di `docs/REPOSITORY_ANALYSIS.md`.
4. Jangan menggunakan aset pihak ketiga yang lisensinya tidak jelas, melarang modifikasi/distribusi, atau tidak memiliki atribusi yang sesuai. Jika ditemukan aset bermasalah, laporkan dan siapkan alternatif yang aman secara lisensi.

---

## Aturan Pengembangan dan Modifikasi Source

1. **Jangan membangun ulang dari nol**: Dilarang menulis ulang seluruh aplikasi dari awal tanpa alasan teknis yang kuat dan persetujuan eksplisit dari pengguna.
2. **Pertahankan fitur yang berjalan**: Saat melakukan adaptasi atau integrasi, pastikan fitur inti yang sudah bekerja dengan baik tetap berfungsi dan tidak rusak (tidak terjadi regresi).
3. **Integrasi selektif, bukan penggabungan mentah**: Dilarang menggabungkan dua repository secara membabi buta. Pilih, adaptasi, dan rapikan hanya komponen yang benar-benar dibutuhkan.
4. **Jaga source asli tetap utuh**: Folder `references/insect-world/` dan `references/plant-sim/` bersifat **hanya baca (read-only)** dan tidak boleh dimodifikasi langsung. Semua pengembangan dilakukan di folder aplikasi utama proyek.
5. **Tunggu persetujuan rencana**: Implementasi integrasi baru boleh dimulai setelah `docs/REPOSITORY_ANALYSIS.md` selesai diisi dan `docs/INTEGRATION_PLAN.md` disetujui.

---

## Modul Utama Aplikasi

Aplikasi **LIFEVERSE 3D** terdiri dari modul utama berikut:

1. **Beranda & Navigasi Utama (Home)** — Tampilan awal ramah anak untuk memilih dunia eksplorasi, akses cepat ke materi, kuis, dan mode demo grafika.
2. **Dunia Hewan (Animal World)** — Eksplorasi 3D interaktif siklus hidup hewan (seperti metamorfosis serangga/kupu-kupu dan katak) lengkap dengan kontrol tahapan dan animasi.
3. **Dunia Tumbuhan (Plant World)** — Simulasi 3D interaktif pertumbuhan tumbuhan (bagian tumbuhan, tahapan tumbuh, serta pengaruh faktor lingkungan).
4. **Panel Informasi Pembelajaran (Info Panel)** — Ringkasan materi Bab 4 IPAS berbahasa Indonesia yang sederhana, terhubung langsung dengan objek atau tahapan 3D yang sedang dilihat.
5. **Kuis Interaktif (Quiz)** — Evaluasi singkat berbasis materi siklus hidup hewan dan pertumbuhan tumbuhan dengan umpan balik langsung bagi siswa.
6. **Panel Demo Grafika Komputer** — Panel kontrol/inspeksi khusus untuk mendemonstrasikan dan memverifikasi konsep proyeksi 3D, transformasi (translasi, rotasi, skala), depth testing (Z-buffer), serta komponen pencahayaan (ambient, diffuse, specular).

---

## Pedoman UI/UX

1. **Bahasa Antarmuka**: Seluruh teks UI, label tombol, penjelasan materi, dan soal kuis menggunakan **Bahasa Indonesia** yang jelas, santai, dan mudah dipahami siswa SD/MI.
2. **Gaya Visual**: Mengacu pada `docs/DESIGN.md` (**Bright Botanical Glass** — cerah, ramah anak, kaca adaptif siang/malam dengan *stabilized frost* untuk area baca dan solid fallback, kontras WCAG AA, tidak penuh sesak, serta menonjolkan kanvas 3D sebagai fokus utama).
3. **Navigasi Sederhana**: Perpindahan antar modul (Home, Dunia Hewan, Dunia Tumbuhan, Kuis, Demo Grafika) harus intuitif dengan ikon dan label yang jelas.
4. **Target Perangkat**: **Desktop-first** (optimal di Chrome/Edge desktop) namun tetap **responsif di perangkat mobile dan tablet** (tata letak rapi, tidak tumpang tindih, kontrol sentuh nyaman).
5. **Status Sistem yang Jelas**: Sediakan indikator loading saat model/tekstur 3D dimuat, instruksi kontrol kamera singkat, dan pesan error yang ramah jika terjadi kegagalan pemuatan aset.

---

## Standar Kualitas Kode

1. Ikuti konvensi bahasa, struktur modul, dan konfigurasi build aktual dari repository dasar yang dipilih.
2. Pisahkan tanggung jawab kode secara jelas antara pipeline rendering 3D, logika simulasi/animasi, manajemen state, antarmuka pengguna (UI), dan data materi/kuis.
3. Terapkan manajemen resource 3D yang baik: bersihkan (`dispose`) geometry, material, texture, animation frame, dan event listener saat berpindah scene/modul agar tidak terjadi kebocoran memori.
4. Hindari duplikasi kode yang tidak perlu, variabel global yang berantakan, dan dead code dari repository referensi yang tidak terpakai.
5. Gunakan penamaan file, fungsi, dan variabel yang deskriptif serta konsisten.

---

## Aturan Pengujian

1. **Jangan mengklaim selesai sebelum diuji**: Setiap fitur hanya boleh ditandai selesai setelah dijalankan dan diverifikasi secara langsung.
2. **Status konsisten**: Gunakan hanya empat status pengujian di `docs/TESTING_CHECKLIST.md`: `Belum diuji`, `Lulus`, `Gagal`, atau `Terblokir`.
3. **Catat hasil aktual**: Selalu tulis hasil observasi nyata (termasuk console error, masalah tampilan, atau performa), bukan sekadar mencentang berdasarkan perkiraan.
4. **Cakupan wajib**: Uji startup aplikasi, navigasi antar modul, pemuatan model/tekstur, animasi & interaksi 3D, tahapan hewan & tumbuhan, panel informasi & kuis, kontrol kamera, responsivitas desktop/mobile, serta keempat konsep Grafika Komputer.

---

## Aturan Dokumentasi

1. Seluruh dokumen pada folder `docs/` harus selalu sinkron dengan kondisi aktual kode dan status pengembangan.
2. Bedakan secara tegas antara fitur yang **direncanakan**, **sedang dikerjakan**, **selesai**, dan **sudah diuji**.
3. Setiap pembaruan arsitektur dicatat di `docs/ARCHITECTURE.md`, perubahan rencana integrasi di `docs/INTEGRATION_PLAN.md`, bukti konsep grafika di `docs/GRAPHICS_REQUIREMENTS.md`, dan hasil pengujian di `docs/TESTING_CHECKLIST.md`.
4. Gunakan **Bahasa Indonesia** secara konsisten untuk seluruh isi dan heading dokumentasi.

---

## Alur Kerja Pengembangan

1. Baca `AGENTS.md` dan `docs/PROJECT_BRIEF.md` untuk memahami aturan dan ruang lingkup proyek.
2. Clone kedua repository referensi ke `references/insect-world/` dan `references/plant-sim/` tanpa memodifikasi isinya.
3. Lakukan inspeksi faktual kedua repository dan lengkapi `docs/REPOSITORY_ANALYSIS.md` beserta bukti path file.
4. Susun dan finalisasi `docs/ARCHITECTURE.md` berdasarkan temuan aktual kode.
5. Susun `docs/INTEGRATION_PLAN.md` dan tunggu persetujuan pengguna sebelum mulai menyalin atau mengubah kode.
6. Implementasikan integrasi secara bertahap sesuai fase yang disetujui, menjaga fitur eksisting tetap berjalan.
7. Petakan dan verifikasi bukti konsep Grafika Komputer di `docs/GRAPHICS_REQUIREMENTS.md`.
8. Jalankan pengujian menyeluruh dan perbarui `docs/TESTING_CHECKLIST.md` setiap kali ada fitur diuji atau bug diperbaiki.

---

## Batasan dan Larangan

- Dilarang mengubah, menghapus, atau menimpa file di dalam folder `references/`.
- Dilarang mengarang versi library, struktur folder, hasil analisis, atau hasil pengujian yang belum diperiksa langsung.
- Dilarang menggabungkan seluruh file dari dua repository referensi secara mentah.
- Dilarang membangun ulang proyek dari nol tanpa persetujuan pengguna.
- Dilarang menggunakan aset berlisensi bermasalah atau tanpa kejelasan sumber.
- Dilarang menyatakan konsep Grafika Komputer (seperti Phong/Blinn-Phong atau Z-buffer) telah diterapkan hanya karena objek terlihat terang atau ter-render; harus dibuktikan lewat material/shader/konfigurasi aktual.

---

## Definisi Selesai (Definition of Done)

Sebuah fitur atau rilis **LIFEVERSE 3D** dianggap selesai apabila seluruh kriteria berikut terpenuhi:

1. Aplikasi berjalan stabil tanpa error fatal di console browser pada perangkat desktop maupun tampilan responsif mobile.
2. Seluruh modul utama (Beranda, Dunia Hewan, Dunia Tumbuhan, Panel Informasi, Kuis, dan Panel Demo Grafika) berfungsi sesuai ruang lingkup di `docs/PROJECT_BRIEF.md`.
3. Seluruh materi dan antarmuka tampil dalam Bahasa Indonesia yang jelas dan ramah siswa SD/MI.
4. Keempat konsep Grafika Komputer (proyeksi 3D, transformasi 3D, Z-buffer, dan pencahayaan Phong/Blinn-Phong) terverifikasi di kode aktual, dapat didemonstrasikan di aplikasi, dan terdokumentasi di `docs/GRAPHICS_REQUIREMENTS.md`.
5. Lisensi kode dan seluruh aset pihak ketiga telah diperiksa dan dinyatakan aman.
6. Seluruh skenario uji utama berstatus `Lulus` dengan bukti aktual di `docs/TESTING_CHECKLIST.md` dan tidak ada bug kritikal yang tersisa.
