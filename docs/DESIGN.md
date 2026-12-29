# PANDUAN DESAIN VISUAL (DESIGN.md)

Dokumen ini menjadi arah desain visual utama untuk aplikasi web edukasi 3D **LIFEVERSE 3D**. Seluruh komponen antarmuka (Beranda 3D, Navigasi, Dunia Hewan, Dunia Tumbuhan, Drawer Materi, Pop-up Objek 3D, dan Panel Grafika) mengacu pada sistem desain **Crystal Clear Liquid Glass (Bright Botanical Glass)** di bawah ini.

---

## Arah Desain dan Karakter (Design Read)

- **Design Read**: Aplikasi web edukasi 3D interaktif untuk siswa SD/MI (Kelas 3 sampai 5) dengan bahasa visual **Crystal Clear Liquid Glass**, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.
- **Identitas Visual**: Terinspirasi dari *kaca kristal rumah kaca alam terbuka* — kaca bening transparan dengan alpha `0.18` (chrome mengambang) dan `0.30` (plate standar) hingga `0.76–0.84` (*localized stabilized frost* khusus area baca padat seperti drawer `Materi`, `Panel`, dan pop-up info objek 3D), dilengkapi *directional beveled specular rim* `1.5px` arah `135°` serta kilau cahaya diagonal agar kanvas 3D di belakang kaca selalu terasa hidup.
- **Tiga Dial Desain**:
  - **ENERGY 2 (Seimbang & Ramah)**: Cerah, modern, minimalis, dan ramah anak tanpa warna neon berlebihan.
  - **RHYTHM 2 (Terstruktur dengan Fokus 3D)**: Beranda memakai tata letak editorial minimalis di atas diorama terarium 3D hidup; Dunia Hewan dan Dunia Tumbuhan memakai *floating chrome* ringkas agar ruang pandang 3D tetap dominan.
  - **MOTION 2 (Fungsional & Halus)**: Transisi lembut pada hover tooltip, drop-up kaca, perubahan tone kaca siang ke malam, serta mematuhi `prefers-reduced-motion: reduce`.

---

## Prinsip Inti Material Glass

1. **Kanvas 3D Hidup sebagai Backdrop di Semua Halaman**:
   - Di Beranda, Dunia Hewan, maupun Dunia Tumbuhan, kanvas 3D WebGL persistent selalu menjadi latar belakang hidup di balik kaca (dengan gradien botani `--page-backdrop` sebagai fallback).
2. **Satu Arah Cahaya Terkunci (`135°`, Atas-Kiri)**:
   - Setiap permukaan `.glass-chrome` dan `.glass-plate` memiliki *beveled specular rim* `1.5px` melalui pseudo-elemen `::before` dan kilau diagonal halus lewat `::after`.
3. **Batas Dosis Glass (Maksimal 2–3 Permukaan Blur per Layar)**:
   - `backdrop-filter` hanya dipakai pada: (1) Navbar atas, (2) Dock kontrol bawah, dan (3) maksimal satu drawer samping aktif (`Materi` atau `Panel`) atau pop-up info aktif.
   - **Dilarang Glass di atas Glass**: Elemen anak (tombol ikon, chip, item drop-up) menggunakan isian warna solid atau `--chip-bg` lembut tanpa blur tambahan.
4. **Kaca Bening untuk Kontrol, Frost Terstabilisasi untuk Area Baca**:
   - Navbar dan dock bawah memakai `.glass-chrome` bening (`--glass-chrome-alpha: 0.18` siang / `0.26` malam).
   - Drawer `Materi`, `Panel`, dan `.object-popup-card` menaikkan `--glass-plate-alpha` secara lokal ke `0.76–0.84` agar kontras baca memenuhi WCAG AA (`>= 4.5:1`) meski melayang di atas bunga cerah atau rumput gelap.
5. **Adaptif Otomatis Siang dan Malam (`data-scene-tone`)**:
   - Default (`data-scene-tone="day"`): kaca putih kristal (`--glass-tint: 255 255 255`) dengan teks `#0b1324` / `#1e293b`.
   - Mode Malam atau Badai di Dunia Tumbuhan (`data-scene-tone="night"`): otomatis bertransisi ke kaca gelap elegan (`--glass-tint: 15 23 42`) dengan teks putih `#ffffff`.

---

## Palet Warna dan Kontras

| Peran Warna | Nama Token | Nilai Hex | Alasan Penggunaan |
| :--- | :--- | :--- | :--- |
| **Warna Inti 1 (Tumbuhan & Aksi Utama)** | `--color-primary` / `hover` | `#15803d` / `#166534` | Identitas Dunia Tumbuhan, tab aktif tumbuhan, dan stepper hijau |
| **Warna Inti 2 (Langit, Air & Interaksi)** | `--color-secondary` | `#0284c7` | Identitas cuaca, fokus keyboard, tombol panel/fokus aktif |
| **Warna Aksen Tunggal (Dunia Hewan & Sorotan)** | `--color-accent` | `#ea580c` | Identitas Dunia Hewan, CTA utama Beranda, dan titik info hewan |
| **Teks Utama & Sekunder (Siang)** | `--ink-primary` / `--ink-secondary` | `#0b1324` / `#1e293b` | Kontras tinggi di atas kaca putih bening |
| **Teks Utama & Sekunder (Malam)** | `--ink-primary` / `--ink-secondary` (night) | `#ffffff` / `rgba(241,245,249,0.88)` | Keterbacaan tajam pada mode Malam dan Badai |
| **Status Error / Aksi Hapus** | `--status-error` | `#dc2626` | Pesan error WebGL dan state hover tombol `Kosongkan Taman` |

---

## Token CSS Glass dan Solid Fallback

Implementasi aktual berada di `src/styles/global.css`: lapisan solid (`--glass-solid-chrome`, `--glass-solid-plate`) dideklarasikan lebih dahulu, kemudian efek kaca kristal (`backdrop-filter`, *beveled rim* `::before`, dan *gloss sheen* `::after`) diaktifkan melalui `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` dan otomatis kembali solid pada `@media (prefers-reduced-transparency: reduce)`.

---

## Tipografi dan Hierarki Teks

- **Font Utama**: `Plus Jakarta Sans` (fallback `Segoe UI`, `system-ui`, `sans-serif`).
- **Angka Parameter**: `font-variant-numeric: tabular-nums` pada nilai slider di `Panel` dan pop-over Matahari.
- **Skala Aktual**:
  - Judul Beranda (`.home-title`): `clamp(2.8rem, 6.2vw, 4.9rem)`, tebal `800`, `line-height: 0.96`.
  - Judul Drawer (`h2`): `1.05rem`, tebal `800`.
  - Kartu Pop-up Info 3D (`.object-popup-card`): lebar `268px`, judul `0.94rem` (`800`), sub-judul pill `0.73rem` (`border-radius: 9px`), isi `0.83rem` dengan `line-height: 1.58` dan pembatas tipis di atas paragraf.

---

## Aturan Bentuk dan Komponen Aktual

| Komponen | Kelas Permukaan | Border Radius | Aturan Desain Aktual |
| :--- | :--- | :--- | :--- |
| **Navbar Mengambang** | `.glass-chrome` | `999px` (desktop) / `20px` (mobile) | Logo **LIFEVERSE 3D**, 3 tab (`Beranda`, `Dunia Hewan`, `Dunia Tumbuhan`), tombol `Materi` (di 3D), ikon speaker SVG, dan ikon `≡` (`Panel`, hanya tampil di tampilan 3D) |
| **Beranda 3D Editorial** | `.home-stage` + `.portal-card.glass-chrome` | `22px` (kartu portal), `999px` (CTA) | Judul display + tagline 1 baris + CTA `Jelajahi Dunia Hewan` + 2 kartu portal kaca kristal di bawah layar; tanpa tombol Demo Grafika |
| **Dock Ikon Minimalis (Bawah)** | `.glass-chrome` (`max-width: 650px`) | `22px` | Baris atas berupa tombol ikon SVG melingkar (`40px`) dengan mini pop-up tooltip gelap (`data-tooltip`) saat hover/fokus + menu drop-up kaca ke atas; baris bawah berupa *Connected Interactive Lifecycle Stepper* |
| **Drawer `Materi` & `Panel`** | `.glass-plate` (`--glass-plate-alpha: 0.76–0.80`) | `24px` (desktop) / `22px` (mobile sheet) | Drawer kanan `340px` di desktop dan *bottom sheet* (`max-height: 58vh`) di mobile, saling menutup satu sama lain agar tidak bertumpuk |
| **Pop-up Klik Objek 3D** | `.object-popup-card.glass-plate` (`alpha: 0.80`) | `18px` | Lebar `268px` di desktop, posisi otomatis di-*clamp* via `calculateSafePopupPosition` agar tidak terpotong navbar/dock; menjadi `.popup-mobile-sheet` di layar mobile |
| **Titik Info 3D WebGL** | `<Billboard>` ring + core | Lingkaran | Ring halus berdiameter kecil (`0.048–0.05` unit dunia, putih berbingkai oranye/hijau) dengan area klik transparan sedikit lebih lebar (`0.11–0.12`) dan 0 beban DOM |
| **Kontrol Cepat Kamera** | `.quick-tool-btn.glass-chrome` | `999px` | Tombol `Reset Kamera` dan `Mode Fokus` (sembunyikan HUD) di kanan atas kanvas 3D |

---

## Tata Letak Responsif dan Aksesibilitas

1. **Desktop (`> 820px`)**: Kanvas 3D penuh `100vw × 100vh`, navbar melayang di atas tengah, dock ikon ringkas di bawah tengah, drawer di kanan `340px`.
2. **Mobile (`<= 820px`)**: Bebas horizontal overflow (`overflow-x: hidden`), tab navbar 3 kolom rapi, blur diringankan (`blur(10px)`), dan drawer/pop-up otomatis berubah menjadi *bottom sheet*.
3. **Aksesibilitas**: Kontras WCAG AA siang & malam, fokus keyboard (`2px solid var(--color-secondary)`), tombol `Escape` menutup drawer/drop-up, `prefers-reduced-motion`, dan `prefers-reduced-transparency`.
