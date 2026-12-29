import type { AnimalId } from '../three/animals/registry';

export interface AnimalHotspot {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  position: [number, number, number];
}

export interface AnimalStageData {
  id: string;
  label: string;
  summary: string;
  funFact: string;
  hotspots: AnimalHotspot[];
}

export interface AnimalData {
  id: AnimalId;
  name: string;
  scientificName: string;
  habitat: 'garden' | 'pond';
  metamorphosisType: 'Metamorfosis Sempurna' | 'Metamorfosis Tidak Sempurna';
  conservationTip: string;
  ecologicalRole: string;
  stages: AnimalStageData[];
}

export const ANIMALS_DATA: AnimalData[] = [
  {
    id: 'monarch-butterfly',
    name: 'Kupu-kupu Monarch',
    scientificName: 'Danaus plexippus',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Membantu penyerbukan bunga agar tanaman dapat menghasilkan buah, sedangkan ulat menjadi sumber makanan burung.',
    conservationTip:
      'Menanam bunga di halaman atau kebun dan menjaga lingkungan tetap bersih dari pestisida berlebihan.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary:
          'Siklus hidup kupu-kupu dimulai dari telur kecil yang diletakkan induknya di bawah permukaan daun agar aman.',
        funFact: 'Telur kupu-kupu biasanya menetas dalam beberapa hari menjadi larva kecil.',
        hotspots: [
          {
            id: 'butterfly-egg',
            label: 'Cangkang Telur',
            subtitle: 'Tahap 1: Telur Kupu-kupu',
            description:
              'Telur memiliki kulit pelindung bertekstur untuk melindungi embrio sampai siap menetas menjadi ulat.',
            position: [0, 0.55, 0],
          },
        ],
      },
      {
        id: 'larva',
        label: '2. Larva (Ulat)',
        summary:
          'Setelah menetas, telur berubah menjadi ulat (larva) yang aktif makan daun untuk mengumpulkan energi tumbuh.',
        funFact: 'Meski sering memakan daun, ulat sangat penting bagi burung pemakan serangga.',
        hotspots: [
          {
            id: 'butterfly-larva-head',
            label: 'Tubuh & Mulut Ulat',
            subtitle: 'Tahap 2: Larva',
            description:
              'Ulat memiliki rahang pengunyah yang kuat untuk memakan daun sehingga tubuhnya cepat membesar.',
            position: [0.55, 0.35, 0],
          },
        ],
      },
      {
        id: 'pupa',
        label: '3. Pupa (Kepompong)',
        summary:
          'Pupa adalah masa diam sebelum berubah menjadi dewasa. Di dalam kepompong, bentuk tubuh berubah total menjadi kupu-kupu.',
        funFact: 'Tahap pupa adalah ciri khas utama dari metamorfosis sempurna.',
        hotspots: [
          {
            id: 'butterfly-pupa',
            label: 'Kepompong (Krisalis)',
            subtitle: 'Tahap 3: Pupa',
            description:
              'Selama masa pupa, ulat tidak makan dan tubuhnya membentuk sayap, antena, serta kaki kupu-kupu.',
            position: [0, 0.45, 0.2],
          },
        ],
      },
      {
        id: 'adult',
        label: '4. Dewasa',
        summary:
          'Kupu-kupu keluar dari pupa, mengembangkan sayap warna-warninya, lalu terbang mengisap nektar dan membantu penyerbukan bunga.',
        funFact: 'Kupu-kupu dewasa memiliki belalai tergulung (probosis) untuk mengisap nektar.',
        hotspots: [
          {
            id: 'butterfly-wing',
            label: 'Sayap Bermotif',
            subtitle: 'Penyerbukan Bunga',
            description:
              'Sayap lebar berwarna jingga dan hitam membantu kupu-kupu terbang antar bunga sambil menyebarkan serbuk sari.',
            position: [-0.25, 0.65, 0.75],
          },
          {
            id: 'butterfly-antenna',
            label: 'Antena & Belalai',
            subtitle: 'Indra Penciuman',
            description:
              'Antena mendeteksi aroma bunga, sementara belalai tergulung digunakan untuk mengisap nektar manis.',
            position: [0.75, 0.35, 0.15],
          },
        ],
      },
    ],
  },
  {
    id: 'swallowtail',
    name: 'Kupu-kupu Ekor Walet',
    scientificName: 'Papilio machaon',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Penyerbuk utama bunga taman dan hutan yang membantu tumbuhan berkembang biak.',
    conservationTip:
      'Menanam tanaman inang berbunga dan tidak merusak kebun alami di sekitar sekolah atau rumah.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary: 'Induk kupu-kupu ekor walet meletakkan telur bulat kecil di pucuk daun muda.',
        funFact: 'Warna telur perlahan menggelap sesaat sebelum ulat siap menetas.',
        hotspots: [
          {
            id: 'swallowtail-egg',
            label: 'Telur Bulat',
            subtitle: 'Tahap 1: Telur',
            description: 'Telur menempel erat pada daun inang agar langsung tersedia makanan saat menetas.',
            position: [0, 0.5, 0],
          },
        ],
      },
      {
        id: 'larva',
        label: '2. Larva (Ulat)',
        summary: 'Ulat berwarna hijau belang ini pandai berkamuflase di antara daun sambil terus makan dan tumbuh.',
        funFact: 'Ulat ekor walet memiliki organ pertahanan berwarna oranye di dekat kepalanya.',
        hotspots: [
          {
            id: 'swallowtail-larva',
            label: 'Pola Kamuflase Ulat',
            subtitle: 'Tahap 2: Larva',
            description: 'Garis hijau dan bintik cerah membantu ulat bersembunyi dari pemangsa.',
            position: [0.45, 0.35, 0],
          },
        ],
      },
      {
        id: 'pupa',
        label: '3. Pupa (Kepompong)',
        summary: 'Ulat mengikatkan dirinya pada ranting dengan benang sutra tipis lalu berubah menjadi pupa.',
        funFact: 'Warna kepompong sering menyesuaikan warna ranting atau daun di dekatnya.',
        hotspots: [
          {
            id: 'swallowtail-pupa',
            label: 'Pupa Berikat Sutra',
            subtitle: 'Tahap 3: Pupa',
            description: 'Di dalam pupa terjadi perubahan total dari tubuh ulat menjadi kupu-kupu bersayap.',
            position: [0, 0.48, 0.15],
          },
        ],
      },
      {
        id: 'adult',
        label: '4. Dewasa',
        summary: 'Kupu-kupu dewasa tampil mencolok dengan sayap kuning bergaris hitam dan ekor khas di sayap belakang.',
        funFact: 'Tonjolan ekor pada sayap belakang berfungsi mengecoh burung pemangsa agar tidak menyerang kepalanya.',
        hotspots: [
          {
            id: 'swallowtail-tail',
            label: 'Ekor Sayap Belakang',
            subtitle: 'Ciri Khas Ekor Walet',
            description: 'Bentuk ekor panjang dan bintik mata di sayap belakang melindungi tubuh utama dari pemangsa.',
            position: [-0.6, 0.55, 0.65],
          },
        ],
      },
    ],
  },
  {
    id: 'frog',
    name: 'Katak',
    scientificName: 'Anura',
    habitat: 'pond',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Katak membantu mengendalikan jumlah serangga seperti nyamuk di lingkungan sekitar sawah dan kolam.',
    conservationTip:
      'Menjaga kebersihan sungai, kolam, dan sawah dari sampah serta limbah kimia agar telur dan berudu tetap hidup.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary:
          'Katak bertelur di air dalam bentuk gugusan telur berlendir bening yang melindungi calon embrio katak.',
        funFact: 'Lapisan jeli bening menjaga telur tetap lembap dan sulit dimakan pemangsa kecil.',
        hotspots: [
          {
            id: 'frog-egg-jelly',
            label: 'Lapisan Jeli & Embrio',
            subtitle: 'Tahap 1: Telur Katak',
            description:
              'Setiap titik hitam di dalam jeli bening adalah calon embrio yang akan menetas menjadi berudu.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'tadpole',
        label: '2. Berudu',
        summary:
          'Saat baru menetas, bentuk berudu sangat berbeda dari katak dewasa. Berudu hidup di air, bernapas dengan insang, dan berenang memakai ekor.',
        funFact: 'Berudu belum memiliki kaki dan lebih mirip ikan kecil saat awal kehidupannya.',
        hotspots: [
          {
            id: 'frog-tadpole-tail',
            label: 'Ekor Sirip Berudu',
            subtitle: 'Tahap 2: Berudu',
            description:
              'Ekor pipih membantu berudu berenang lincah di dalam air untuk mencari makanan tumbuhan air.',
            position: [-0.85, 0.32, 0],
          },
        ],
      },
      {
        id: 'tadpole-legs',
        label: '3. Berudu Berkaki',
        summary:
          'Seiring pertumbuhan, sepasang kaki belakang mulai tumbuh pada berudu sementara ia masih berenang di air.',
        funFact: 'Kaki belakang tumbuh lebih dahulu sebelum kaki depan muncul.',
        hotspots: [
          {
            id: 'frog-hind-bud',
            label: 'Kaki Belakang Mulai Tumbuh',
            subtitle: 'Tahap 3: Berudu Berkaki',
            description:
              'Kaki belakang yang mulai terbentuk menjadi persiapan agar katak nanti dapat melompat di darat.',
            position: [-0.45, 0.15, 0.35],
          },
        ],
      },
      {
        id: 'froglet',
        label: '4. Katak Muda',
        summary:
          'Keempat kaki sudah tumbuh lengkap dan paru-paru mulai berfungsi, tetapi ekor pendek masih tersisa dan perlahan menyusut.',
        funFact: 'Katak muda mulai belajar naik ke permukaan daun dan daratan lembap.',
        hotspots: [
          {
            id: 'frog-short-tail',
            label: 'Ekor Menyusut',
            subtitle: 'Tahap 4: Katak Muda',
            description:
              'Ekor pendek akan terserap tubuh secara alami hingga hilang sama sekali saat menjadi katak dewasa.',
            position: [-0.95, 0.28, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '5. Dewasa',
        summary:
          'Katak dewasa tidak lagi memiliki ekor, bernapas dengan paru-paru dan kulit lembap, serta dapat hidup di darat maupun air.',
        funFact: 'Kaki belakang katak dewasa yang panjang dan berotot membuatnya mampu melompat jauh.',
        hotspots: [
          {
            id: 'frog-eye',
            label: 'Mata Menonjol',
            subtitle: 'Penglihatan Luas',
            description:
              'Mata katak yang menonjol di atas kepala memudahkannya melihat ke berbagai arah saat mengapung di air.',
            position: [0.55, 0.78, 0.22],
          },
          {
            id: 'frog-leg',
            label: 'Kaki Belakang Kuat',
            subtitle: 'Alat Lompat & Renang',
            description:
              'Kaki belakang berlipat memberi dorongan kuat saat melompat di darat dan berenang di kolam.',
            position: [-0.2, 0.3, 0.75],
          },
        ],
      },
    ],
  },
  {
    id: 'honeybee',
    name: 'Lebah Madu',
    scientificName: 'Apis mellifera',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Penyerbuk paling rajin di alam yang membantu ribuan jenis buah, sayur, dan bunga berkembang biak.',
    conservationTip:
      'Menanam beragam bunga berbiji dan menghindari penyemprotan racun serangga saat bunga mekar.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary: 'Ratu lebah meletakkan satu telur putih kecil di dasar setiap sel sarang berbentuk segi enam.',
        funFact: 'Telur lebah berukuran seperti sebutir nasi sangat mungil dan menetas dalam 3 hari.',
        hotspots: [
          {
            id: 'bee-egg',
            label: 'Telur di Sel Sarang',
            subtitle: 'Tahap 1: Telur Lebah',
            description: 'Sel sarang lilin menjaga suhu telur tetap hangat sampai menetas menjadi larva.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'larva',
        label: '2. Larva',
        summary: 'Larva lebah berwarna putih melingkar di dalam sel dan diberi makan nektar serta serbuk sari oleh lebah pekerja.',
        funFact: 'Larva lebah tumbuh sangat cepat hingga beratnya meningkat ratusan kali lipat.',
        hotspots: [
          {
            id: 'bee-larva',
            label: 'Larva Putih',
            subtitle: 'Tahap 2: Larva Lebah',
            description: 'Lebah pekerja rutin memberi makanan bergizi pada larva sebelum selnya ditutup lilin.',
            position: [0, 0.38, 0.15],
          },
        ],
      },
      {
        id: 'pupa',
        label: '3. Pupa',
        summary: 'Di dalam sel yang tertutup lilin, larva berubah menjadi pupa dan mulai membentuk mata, kaki, dan sayap.',
        funFact: 'Tubuh pupa awalnya pucat lalu perlahan memunculkan garis kuning-hitam khas lebah.',
        hotspots: [
          {
            id: 'bee-pupa',
            label: 'Pupa Lebah',
            subtitle: 'Tahap 3: Pupa',
            description: 'Tahap pembentukan sayap dan kaki secara sempurna sebelum keluar dari sel sarang.',
            position: [0.2, 0.42, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '4. Dewasa',
        summary: 'Lebah dewasa mengepakkan sayapnya dengan cepat, mengumpulkan nektar dan serbuk sari dari bunga.',
        funFact: 'Sayap lebah mengepak sangat cepat sehingga menghasilkan bunyi dengungan khas.',
        hotspots: [
          {
            id: 'bee-wings',
            label: 'Sayap & Tubuh Berbulu',
            subtitle: 'Pembawa Serbuk Sari',
            description: 'Rambut halus di tubuh lebah membuat serbuk sari mudah menempel dan berpindah antar bunga.',
            position: [0, 0.55, 0.55],
          },
        ],
      },
    ],
  },
  {
    id: 'ladybird',
    name: 'Kepik (Ladybird)',
    scientificName: 'Coccinella septempunctata',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Sahabat petani yang memangsa kutu daun perusak tanaman sehingga kebun tetap sehat secara alami.',
    conservationTip:
      'Membiarkan kepik hidup bebas di kebun sayur dan bunga tanpa menyemprotkan pestisida kimia.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary: 'Kepik betina meletakkan kelompok telur kuning lonjong di dekat koloni kutu daun.',
        funFact: 'Warna kuning cerah memperingatkan pemangsa bahwa telur ini tidak enak dimakan.',
        hotspots: [
          {
            id: 'ladybird-egg',
            label: 'Kelompok Telur Kuning',
            subtitle: 'Tahap 1: Telur Kepik',
            description: 'Telur tersusun rapat di bawah daun agar terlindung dari hujan dan sinar terik.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'larva',
        label: '2. Larva',
        summary: 'Bentuk larva kepik sangat berbeda dari induknya: bertubuh memanjang gelap berbintik oranye dan sangat rakus memakan kutu daun.',
        funFact: 'Satu ekor larva kepik dapat memakan ratusan kutu daun sebelum menjadi pupa.',
        hotspots: [
          {
            id: 'ladybird-larva',
            label: 'Larva Pemangsa Hama',
            subtitle: 'Tahap 2: Larva Kepik',
            description: 'Meskipun belum punya cangkang merah, larva kepik sangat berguna menjaga tanaman.',
            position: [0.35, 0.32, 0],
          },
        ],
      },
      {
        id: 'pupa',
        label: '3. Pupa',
        summary: 'Larva menempel kuat pada permukaan daun lalu berubah menjadi pupa berbentuk bulat membungkuk.',
        funFact: 'Tahap pupa berlangsung sekitar satu minggu sebelum cangkang merah terbentuk.',
        hotspots: [
          {
            id: 'ladybird-pupa',
            label: 'Pupa Menempel Daun',
            subtitle: 'Tahap 3: Pupa Kepik',
            description: 'Selama fase diam ini, sayap dan elitra merah berbintik hitam terbentuk di dalam pupa.',
            position: [0, 0.42, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '4. Dewasa',
        summary: 'Kepik dewasa memiliki sayap pelindung (elitra) merah mengilap berbintik tujuh yang melindungi sayap terbang tipis di bawahnya.',
        funFact: 'Warna merah mencolok adalah sinyal alami agar burung tidak memangsanya.',
        hotspots: [
          {
            id: 'ladybird-elytra',
            label: 'Elitra Merah Berbintik',
            subtitle: 'Pelindung Sayap',
            description: 'Cangkang merah keras terbuka saat kepik ingin mengepakkan sayap terbangnya.',
            position: [0, 0.55, 0.25],
          },
        ],
      },
    ],
  },
  {
    id: 'rhinoceros-beetle',
    name: 'Kumbang Badak',
    scientificName: 'Trypoxylus dichotomus',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Sempurna',
    ecologicalRole:
      'Larvanya membantu menguraikan kayu lapuk dan humus menjadi tanah subur bagi tumbuhan hutan.',
    conservationTip:
      'Menjaga pepohonan tua dan lantai hutan tetap alami tanpa penebangan liar.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary: 'Telur putih bulat disimpan jauh di dalam tanah humus atau kayu lapuk yang lembap.',
        funFact: 'Telur kumbang menyerap sedikit kelembapan dari tanah sehingga ukurannya sedikit membesar sebelum menetas.',
        hotspots: [
          {
            id: 'rhino-egg',
            label: 'Telur di Tanah Humus',
            subtitle: 'Tahap 1: Telur Kumbang',
            description: 'Tanah humus yang gembur melindungi telur dari panas matahari.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'larva',
        label: '2. Larva (Uret)',
        summary: 'Larva berbentuk huruf C hidup di dalam tanah dan memakan sisa kayu lapuk serta daun membusuk.',
        funFact: 'Fase larva kumbang badak jauh lebih lama dibanding masa hidup dewasanya.',
        hotspots: [
          {
            id: 'rhino-larva',
            label: 'Larva Pengurai Humus',
            subtitle: 'Tahap 2: Larva',
            description: 'Tubuh lunak beruas membantu larva menggali tanah subur dan menguraikan kayu lapuk.',
            position: [0.3, 0.4, 0],
          },
        ],
      },
      {
        id: 'pupa',
        label: '3. Pupa',
        summary: 'Larva membentuk bilik tanah lalu berubah menjadi pupa yang sudah memperlihatkan calon tanduknya.',
        funFact: 'Bentuk tanduk khas kumbang badak jantan sudah mulai terlihat sejak tahap pupa.',
        hotspots: [
          {
            id: 'rhino-pupa',
            label: 'Calon Tanduk Pupa',
            subtitle: 'Tahap 3: Pupa',
            description: 'Di fase diam ini, lapisan cangkang kitin keras dan tanduk sedang disempurnakan.',
            position: [0.4, 0.48, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '4. Dewasa',
        summary: 'Kumbang badak dewasa memiliki baju zirah kitin mengilap dan tanduk melengkung yang sangat kuat.',
        funFact: 'Kumbang badak termasuk hewan terkuat di dunia jika dibandingkan dengan berat tubuhnya.',
        hotspots: [
          {
            id: 'rhino-horn',
            label: 'Tanduk Melengkung',
            subtitle: 'Ciri Khas Kumbang Badak',
            description: 'Tanduk kokoh digunakan untuk memanjat kulit pohon dan mempertahankan wilayah makan getah pohon.',
            position: [0.85, 0.48, 0],
          },
        ],
      },
    ],
  },
  {
    id: 'dragonfly',
    name: 'Capung',
    scientificName: 'Anisoptera',
    habitat: 'pond',
    metamorphosisType: 'Metamorfosis Tidak Sempurna',
    ecologicalRole:
      'Capung adalah pemangsa alami nyamuk sehingga membantu mengurangi penyebaran penyakit.',
    conservationTip:
      'Menjaga kebersihan perairan tawar seperti kolam dan sungai karena nimfa capung hidup di air.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary:
          'Capung betina meletakkan telurnya di permukaan air atau menempel pada batang tumbuhan air.',
        funFact: 'Telur capung menetas menjadi nimfa yang hidup di dalam air.',
        hotspots: [
          {
            id: 'dragonfly-egg',
            label: 'Telur di Batang Air',
            subtitle: 'Tahap 1: Telur Capung',
            description:
              'Telur menempel di tumbuhan air yang lembap sampai siap menetas menjadi nimfa.',
            position: [0, 0.4, 0],
          },
        ],
      },
      {
        id: 'nymph',
        label: '2. Nimfa',
        summary:
          'Nimfa capung hidup di air dan belum bersayap. Karena tidak ada tahap pupa, capung termasuk metamorfosis tidak sempurna.',
        funFact: 'Nimfa capung sudah memiliki mata majemuk besar untuk melihat ke hampir segala arah.',
        hotspots: [
          {
            id: 'dragonfly-nymph',
            label: 'Tubuh Nimfa Air',
            subtitle: 'Tahap 2: Nimfa (Tanpa Pupa)',
            description:
              'Nimfa berganti kulit beberapa kali di dalam air sebelum naik ke batang tumbuhan untuk menjadi capung dewasa.',
            position: [0.35, 0.42, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '3. Dewasa',
        summary:
          'Capung dewasa memiliki dua pasang sayap berurat transparan yang bisa mengepak bergantian sehingga sangat lincah di udara.',
        funFact: 'Capung mampu terbang melayang diam di udara bahkan mundur sejenak.',
        hotspots: [
          {
            id: 'dragonfly-wings',
            label: 'Sayap Berurat Transparan',
            subtitle: 'Penerbang Lincah',
            description:
              'Empat sayap dengan jaringan urat halus membuat capung dapat bermanuver cepat saat berburu nyamuk.',
            position: [0.1, 0.45, 0.85],
          },
        ],
      },
    ],
  },
  {
    id: 'mantis',
    name: 'Belalang Sembah',
    scientificName: 'Tenodera sinensis',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Tidak Sempurna',
    ecologicalRole:
      'Pemangsa alami serangga hama di kebun yang membantu menjaga daun tanaman tetap sehat.',
    conservationTip:
      'Tidak merusak kantong telur (ooteka) yang menempel pada ranting semak di taman.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur (Ooteka)',
        summary: 'Induk belalang sembah menyimpan ratusan telur di dalam kantong busa yang mengeras di ranting.',
        funFact: 'Kantong busa melindungi telur dari hujan, angin, dan perubahan suhu.',
        hotspots: [
          {
            id: 'mantis-egg',
            label: 'Kantong Telur Ooteka',
            subtitle: 'Tahap 1: Telur',
            description: 'Struktur berongga ini menjaga telur tetap aman di ranting hingga menetas.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'nymph',
        label: '2. Nimfa',
        summary: 'Nimfa yang baru menetas sudah memiliki bentuk tubuh dan kaki depan melipat persis seperti induknya, hanya lebih kecil dan belum bersayap.',
        funFact: 'Belalang sembah tidak melewati tahap pupa, melainkan berganti kulit beberapa kali.',
        hotspots: [
          {
            id: 'mantis-nymph',
            label: 'Nimfa Tanpa Sayap',
            subtitle: 'Tahap 2: Nimfa',
            description: 'Bentuk nimfa sudah sangat mirip belalang sembah dewasa, ciri khas metamorfosis tidak sempurna.',
            position: [0.4, 0.45, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '3. Dewasa',
        summary: 'Belalang sembah dewasa memiliki kepala segitiga yang bisa menoleh luas dan sepasang kaki depan berduri untuk menangkap mangsa.',
        funFact: 'Belalang sembah adalah salah satu serangga yang mampu memutar kepalanya hampir 180 derajat.',
        hotspots: [
          {
            id: 'mantis-forelegs',
            label: 'Kaki Depan Penangkap',
            subtitle: 'Posisi Siaga',
            description: 'Kaki depan yang terlipat seperti sedang berdoa dapat menyambar serangga hama dengan sangat cepat.',
            position: [0.75, 0.55, 0.15],
          },
        ],
      },
    ],
  },
  {
    id: 'locust',
    name: 'Belalang',
    scientificName: 'Locusta migratoria',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Tidak Sempurna',
    ecologicalRole:
      'Belalang menjadi bagian penting rantai makanan di padang rumput sebagai mangsa burung dan katak.',
    conservationTip:
      'Menjaga keseimbangan predator alami seperti burung dan katak di kebun serta sawah.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur',
        summary:
          'Belalang betina menyimpan kelompok telurnya di dalam tanah lembap agar terlindung dari panas.',
        funFact: 'Telur belalang berbentuk lonjong kecil yang tersusun dalam kantong busa di tanah.',
        hotspots: [
          {
            id: 'locust-egg',
            label: 'Kantong Telur',
            subtitle: 'Tahap 1: Telur Belalang',
            description:
              'Telur tersusun rapi di dalam selubung pelindung hingga menetas menjadi nimfa kecil.',
            position: [0, 0.5, 0],
          },
        ],
      },
      {
        id: 'nymph',
        label: '2. Nimfa',
        summary:
          'Nimfa belalang langsung mirip dengan induknya namun berukuran kecil dan belum bersayap penuh.',
        funFact: 'Nimfa belalang sudah pandai melompat dan langsung makan dedaunan muda.',
        hotspots: [
          {
            id: 'locust-nymph',
            label: 'Kaki Lompat Nimfa',
            subtitle: 'Tahap 2: Nimfa',
            description:
              'Tanpa melewati tahap pupa, nimfa terus tumbuh dan berganti kulit sampai sayapnya lengkap.',
            position: [-0.2, 0.35, 0.28],
          },
        ],
      },
      {
        id: 'adult',
        label: '3. Dewasa',
        summary:
          'Belalang dewasa memiliki kaki belakang besar untuk melompat jauh serta sepasang sayap untuk terbang berpindah tempat.',
        funFact: 'Otot paha belakang belalang bekerja seperti pegas kuat saat melompat.',
        hotspots: [
          {
            id: 'locust-leg',
            label: 'Kaki Belakang Pegas',
            subtitle: 'Alat Lompat Kuat',
            description:
              'Kaki belakang yang panjang dan berotot memungkinkan belalang melompat berkali-kali panjang tubuhnya.',
            position: [-0.25, 0.45, 0.35],
          },
        ],
      },
    ],
  },
  {
    id: 'cockroach',
    name: 'Kecoak',
    scientificName: 'Periplaneta americana',
    habitat: 'garden',
    metamorphosisType: 'Metamorfosis Tidak Sempurna',
    ecologicalRole:
      'Di alam liar, kecoak membantu menguraikan sisa bahan organik di lantai hutan.',
    conservationTip:
      'Menjaga kebersihan rumah agar populasi kecoak di pemukiman terkendali sambil tetap menjaga keseimbangan alam.',
    stages: [
      {
        id: 'egg',
        label: '1. Telur (Ooteka)',
        summary:
          'Telur kecoak terbungkus dalam kapsul keras bernama ooteka yang melindungi belasan calon nimfa di dalamnya.',
        funFact: 'Satu kapsul ooteka dapat menyimpan banyak telur kecoak sekaligus.',
        hotspots: [
          {
            id: 'cockroach-egg',
            label: 'Kapsul Telur (Ooteka)',
            subtitle: 'Tahap 1: Telur Kecoak',
            description:
              'Kapsul pelindung berwarna cokelat tua ini menjaga telur dari kekeringan sampai menetas.',
            position: [0, 0.45, 0],
          },
        ],
      },
      {
        id: 'nymph',
        label: '2. Nimfa',
        summary:
          'Nimfa kecoak memiliki bentuk tubuh yang hampir mirip induknya, hanya berukuran lebih kecil dan belum memiliki sayap penuh.',
        funFact: 'Kecoak tidak mengalami tahap pupa, melainkan berganti kulit beberapa kali dari nimfa menuju dewasa.',
        hotspots: [
          {
            id: 'cockroach-nymph',
            label: 'Nimfa Tanpa Sayap',
            subtitle: 'Tahap 2: Nimfa',
            description:
              'Bentuk tubuh nimfa sudah menyerupai kecoak dewasa, ciri khas metamorfosis tidak sempurna.',
            position: [0.2, 0.35, 0],
          },
        ],
      },
      {
        id: 'adult',
        label: '3. Dewasa',
        summary:
          'Kecoak dewasa memiliki sayap pelindung, antena panjang yang sangat peka, dan kaki berduri untuk berlari cepat.',
        funFact: 'Antena panjang membantu kecoak merasakan getaran udara dan bau di tempat gelap.',
        hotspots: [
          {
            id: 'cockroach-antenna',
            label: 'Antena Panjang',
            subtitle: 'Sensor Lingkungan',
            description:
              'Antena panjang dan lentur digunakan kecoak untuk meraba jalan dan mendeteksi bahaya di kegelapan.',
            position: [0.75, 0.3, 0.2],
          },
        ],
      },
    ],
  },
];

export function getAnimalById(id: AnimalId): AnimalData {
  return ANIMALS_DATA.find((a) => a.id === id) ?? ANIMALS_DATA[0];
}
