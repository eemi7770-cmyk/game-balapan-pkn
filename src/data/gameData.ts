export type TopicCategory = 'sejarah' | 'norma';

export interface QuizQuestion {
  id: string;
  topic: TopicCategory;
  topicLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface RacerProfile {
  id: 'bima' | 'sari' | 'arya';
  name: string;
  number: string;
  kartName: string;
  tagline: string;
  avatarUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentHex: number;
  trimHex: number;
  maxSpeed: number;
  handling: number;
  turboPower: number;
}

export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwyrIjH6V45XZWbTEpvqAnFpO-0jObNNxr9_NRGGu4JkLyErOsq9uxN8gMusaJvsR6VkQ/exec';

export const GAME_IDENTITY = {
  title: 'BALAPAN JUARA PANCASILA',
  subtitle: 'Petualangan Mengenal Sejarah Kelahiran Pancasila dan Norma dalam Kehidupanku',
  schoolName: 'SDN 02 Sungai Kunyit',
  teacherName: 'Emi Surahmi, S.Pd.SD',
  grade: 'V (Lima)',
  subject: 'Pendidikan Pancasila',
  materialsLabel: 'Sejarah Kelahiran Pancasila & Norma dalam Kehidupanku',
  targetAudience: 'Siswa Kelas 5 SD',
};

export const ASSETS = {
  heroBanner: '/src/assets/images/hero_pancasila_race_1796888086815.jpg',
  trophy: '/src/assets/images/trophy_juara_pancasila_1796888089212.jpg',
  materiSejarah: '/src/assets/images/materi_sejarah_pancasila_1796891173941.jpg',
  materiNorma: '/src/assets/images/materi_norma_kehidupan_1796891175108.jpg',
};

export const RACERS: RacerProfile[] = [
  {
    id: 'bima',
    name: 'Bima',
    number: '7',
    kartName: 'Garuda Merah',
    tagline: 'Cepat dan berani menyalip di tikungan!',
    avatarUrl: '/src/assets/images/racer_bima_1796888088345.jpg',
    primaryColor: '#DC2626',
    secondaryColor: '#F8FAFC',
    accentHex: 0xef4444,
    trimHex: 0xffffff,
    maxSpeed: 58,
    handling: 19,
    turboPower: 1.45,
  },
  {
    id: 'sari',
    name: 'Sari',
    number: '21',
    kartName: 'Melati Nusantara',
    tagline: 'Belok super mulus dan penuh semangat!',
    avatarUrl: '/src/assets/images/racer_sari_1796888087699.jpg',
    primaryColor: '#0D9488',
    secondaryColor: '#F59E0B',
    accentHex: 0x14b8a6,
    trimHex: 0xfbbf24,
    maxSpeed: 56,
    handling: 22,
    turboPower: 1.42,
  },
  {
    id: 'arya',
    name: 'Arya',
    number: '77',
    kartName: 'Khatulistiwa Emas',
    tagline: 'Jago kuis dengan dorongan turbo kilat!',
    avatarUrl: '/src/assets/images/racer_putra_1796888089649.jpg',
    primaryColor: '#16A34A',
    secondaryColor: '#FACC15',
    accentHex: 0x22c55e,
    trimHex: 0xfacc15,
    maxSpeed: 57,
    handling: 20,
    turboPower: 1.5,
  },
];

export const MAIN_CIRCUIT = {
  id: 'juara-pancasila',
  name: 'Sirkuit Juara Pancasila SDN 02 Sungai Kunyit',
  trackLength: 1900,
  quizCount: 20,
  skyColorHex: 0x67c8ff,
  fogColorHex: 0xbfeaff,
  grassColorHex: 0x52c44e,
  roadColorHex: 0x4b5563,
  kerbA: 0xef4444,
  kerbB: 0xffffff,
};

// 10 Soal Sejarah Kelahiran Pancasila + 10 Soal Norma dalam Kehidupanku = 20 Soal
export const QUIZ_QUESTIONS_20: QuizQuestion[] = [
  // --- 10 SOAL SEJARAH KELAHIRAN PANCASILA ---
  {
    id: 'sej-1',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Siapakah tokoh yang memperkenalkan istilah Pancasila pada tanggal 1 Juni 1945?',
    options: ['Mohammad Hatta', 'Ir. Soekarno', 'Soepomo', 'Mohammad Yamin'],
    correctIndex: 1,
    explanation:
      'Pada tanggal 1 Juni 1945 dalam sidang BPUPKI, Ir. Soekarno memperkenalkan istilah Pancasila sebagai dasar negara Indonesia.',
  },
  {
    id: 'sej-2',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Kapan Pancasila disahkan sebagai dasar negara Indonesia?',
    options: ['17 Agustus 1945', '1 Juni 1945', '18 Agustus 1945', '22 Juni 1945'],
    correctIndex: 2,
    explanation:
      'Pada tanggal 18 Agustus 1945, PPKI mengesahkan UUD 1945 dan Pancasila secara resmi sebagai dasar negara Indonesia.',
  },
  {
    id: 'sej-3',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Apa nama badan yang membahas persiapan kemerdekaan Indonesia dan merumuskan dasar negara?',
    options: ['BPUPKI', 'DPR', 'MPR', 'KNIP'],
    correctIndex: 0,
    explanation:
      'BPUPKI dibentuk pada masa penjajahan Jepang untuk membahas persiapan kemerdekaan Indonesia dan merumuskan dasar negara.',
  },
  {
    id: 'sej-4',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Pada tanggal berapakah Mohammad Yamin menyampaikan usulan dasar negara dalam sidang BPUPKI?',
    options: ['29 Mei 1945', '31 Mei 1945', '1 Juni 1945', '18 Agustus 1945'],
    correctIndex: 0,
    explanation:
      'Mohammad Yamin menyampaikan gagasan dasar negara pada hari pertama sidang BPUPKI, tanggal 29 Mei 1945.',
  },
  {
    id: 'sej-5',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Tokoh yang menyampaikan usulan dasar negara pada tanggal 31 Mei 1945 adalah...',
    options: ['Ir. Soekarno', 'Soepomo', 'Mohammad Yamin', 'Mohammad Hatta'],
    correctIndex: 1,
    explanation:
      'Soepomo menyampaikan pidato usulan dasar negara Indonesia pada tanggal 31 Mei 1945 di hadapan sidang BPUPKI.',
  },
  {
    id: 'sej-6',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Apa hasil penting dari kerja Panitia Sembilan pada tanggal 22 Juni 1945?',
    options: ['Teks Proklamasi', 'Piagam Jakarta', 'Sumpah Pemuda', 'Tata Tertib Sekolah'],
    correctIndex: 1,
    explanation:
      'Pada tanggal 22 Juni 1945, Panitia Sembilan berhasil merumuskan Piagam Jakarta (Jakarta Charter).',
  },
  {
    id: 'sej-7',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Lambang sila pertama Pancasila "Ketuhanan Yang Maha Esa" pada perisai Garuda Pancasila adalah...',
    options: ['Rantai Emas', 'Bintang Emas', 'Pohon Beringin', 'Padi dan Kapas'],
    correctIndex: 1,
    explanation:
      'Sila pertama Ketuhanan Yang Maha Esa dilambangkan dengan Bintang Emas di tengah perisai Garuda Pancasila.',
  },
  {
    id: 'sej-8',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Sila ketiga Pancasila "Persatuan Indonesia" dilambangkan dengan gambar...',
    options: ['Kepala Banteng', 'Pohon Beringin', 'Bintang Emas', 'Rantai Emas'],
    correctIndex: 1,
    explanation:
      'Pohon Beringin menjadi lambang sila ketiga karena akarnya kuat dan rindang menaungi persatuan seluruh rakyat Indonesia.',
  },
  {
    id: 'sej-9',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Bunyi sila kelima Pancasila yang dilambangkan dengan Padi dan Kapas adalah...',
    options: [
      'Kemanusiaan yang Adil dan Beradab',
      'Persatuan Indonesia',
      'Keadilan Sosial bagi Seluruh Rakyat Indonesia',
      'Ketuhanan Yang Maha Esa',
    ],
    correctIndex: 2,
    explanation:
      'Sila kelima berbunyi "Keadilan Sosial bagi Seluruh Rakyat Indonesia" dan dilambangkan dengan Padi dan Kapas.',
  },
  {
    id: 'sej-10',
    topic: 'sejarah',
    topicLabel: 'Sejarah Kelahiran Pancasila',
    question: 'Sikap teladan para tokoh perumus Pancasila yang patut kita tiru di kelas adalah...',
    options: [
      'Bermusyawarah dan saling menghargai pendapat teman',
      'Memaksakan pendapat pribadi kepada teman',
      'Tidak mau bekerja sama saat piket',
      'Memilih teman dari daerah yang sama saja',
    ],
    correctIndex: 0,
    explanation:
      'Para pendiri bangsa mengutamakan musyawarah, kebersamaan, dan saling menghargai demi persatuan Indonesia.',
  },

  // --- 10 SOAL NORMA DALAM KEHIDUPANKU ---
  {
    id: 'nor-1',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Rina selalu berdoa sebelum belajar. Perbuatan Rina mencerminkan norma apa?',
    options: ['Norma hukum', 'Norma agama', 'Norma kesopanan', 'Norma kesusilaan'],
    correctIndex: 1,
    explanation:
      'Beribadah dan berdoa bersumber dari ajaran Tuhan Yang Maha Esa sehingga termasuk Norma Agama.',
  },
  {
    id: 'nor-2',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Mengembalikan barang yang ditemukan kepada pemiliknya merupakan contoh norma apa?',
    options: ['Norma kesusilaan', 'Norma hukum', 'Norma agama', 'Norma adat'],
    correctIndex: 0,
    explanation:
      'Bersikap jujur dan mengembalikan barang milik orang lain bersumber dari hati nurani, yaitu Norma Kesusilaan.',
  },
  {
    id: 'nor-3',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Menaati rambu-rambu lalu lintas merupakan contoh penerapan norma apa?',
    options: ['Norma kesopanan', 'Norma kesusilaan', 'Norma hukum', 'Norma agama'],
    correctIndex: 2,
    explanation:
      'Aturan lalu lintas adalah peraturan resmi yang dibuat negara dan memiliki sanksi tegas, yaitu Norma Hukum.',
  },
  {
    id: 'nor-4',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Apa yang dimaksud dengan norma dalam kehidupan sehari-hari?',
    options: [
      'Hadiah bagi siswa yang rajin',
      'Aturan atau pedoman perilaku agar hidup menjadi tertib, aman, dan nyaman',
      'Daftar nama teman sekelas',
      'Jadwal liburan sekolah',
    ],
    correctIndex: 1,
    explanation:
      'Norma adalah aturan atau pedoman yang mengatur perilaku manusia supaya kehidupan menjadi tertib, aman, dan nyaman.',
  },
  {
    id: 'nor-5',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Budi mengucapkan salam dan menyapa ibu guru dengan ramah saat tiba di sekolah. Budi mematuhi...',
    options: ['Norma hukum', 'Norma kesopanan', 'Norma agama', 'Norma lalu lintas'],
    correctIndex: 1,
    explanation:
      'Menghormati guru dan mengucapkan salam adalah aturan perilaku sopan dalam pergaulan masyarakat (Norma Kesopanan).',
  },
  {
    id: 'nor-6',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Norma yang bersumber dari hati nurani manusia agar selalu berbuat jujur disebut...',
    options: ['Norma kesusilaan', 'Norma hukum', 'Norma kesopanan', 'Norma agama'],
    correctIndex: 0,
    explanation:
      'Norma kesusilaan berasal dari bisikan hati nurani manusia, seperti jujur, tidak mencuri, dan suka menolong.',
  },
  {
    id: 'nor-7',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Berikut ini yang merupakan manfaat menaati norma di masyarakat adalah...',
    options: [
      'Terjadi pertengkaran antarwarga',
      'Kehidupan menjadi tertib, rukun, dan menghindari pertengkaran',
      'Lingkungan menjadi berantakan',
      'Orang lain merasa terganggu',
    ],
    correctIndex: 1,
    explanation:
      'Manfaat norma antara lain membuat hidup tertib, menghindari pertengkaran, saling menghargai, dan lingkungan nyaman.',
  },
  {
    id: 'nor-8',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Manakah yang merupakan contoh penerapan norma di sekolah?',
    options: [
      'Datang tepat waktu dan melaksanakan piket kelas',
      'Mengejek teman yang salah menjawab',
      'Membuang bungkus jajan di kolong meja',
      'Datang terlambat setiap hari',
    ],
    correctIndex: 0,
    explanation:
      'Datang tepat waktu, menghormati guru, membuang sampah di tempatnya, dan piket kelas adalah wujud taat norma di sekolah.',
  },
  {
    id: 'nor-9',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Mengapa siswa kelas 5 tidak boleh mengejek teman saat berdiskusi atau bermain?',
    options: [
      'Karena bertentangan dengan norma kesopanan dan dapat menyakiti hati teman',
      'Supaya kelas menjadi sepi',
      'Agar tidak perlu mengerjakan tugas',
      'Karena dilarang berteman',
    ],
    correctIndex: 0,
    explanation:
      'Tidak mengejek teman membantu kita menghargai orang lain dan menjaga lingkungan sekolah tetap aman dan nyaman.',
  },
  {
    id: 'nor-10',
    topic: 'norma',
    topicLabel: 'Norma dalam Kehidupanku',
    question: 'Norma yang dibuat secara resmi oleh negara dan memiliki sanksi tegas berupa denda atau hukuman adalah...',
    options: ['Norma kesopanan', 'Norma kesusilaan', 'Norma hukum', 'Norma agama'],
    correctIndex: 2,
    explanation:
      'Norma hukum berasal dari pemerintah/negara, bersifat mengikat semua warga, dan memiliki sanksi tegas.',
  },
];

export function getPredicate(score: number): {
  label: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Bimbingan';
  toneClass: string;
} {
  if (score >= 90) return { label: 'Sangat Baik', toneClass: 'bg-emerald-100 text-emerald-900 border-emerald-500' };
  if (score >= 80) return { label: 'Baik', toneClass: 'bg-sky-100 text-sky-900 border-sky-500' };
  if (score >= 70) return { label: 'Cukup', toneClass: 'bg-amber-100 text-amber-900 border-amber-500' };
  return { label: 'Perlu Bimbingan', toneClass: 'bg-red-100 text-red-900 border-red-500' };
}

export const READING_MATERI_1_SPEECH =
  'Materi Satu: Sejarah Kelahiran Pancasila. ' +
  'A. Perumusan Pancasila. Pada masa penjajahan Jepang, bangsa Indonesia mulai mempersiapkan kemerdekaan. BPUPKI dibentuk untuk membahas persiapan kemerdekaan Indonesia. ' +
  'B. Tokoh Perumus Pancasila. Tiga tokoh yang menyampaikan gagasan dasar negara dalam sidang BPUPKI adalah: ' +
  'Pertama, Mohammad Yamin, menyampaikan usulan dasar negara pada 29 Mei 1945. ' +
  'Kedua, Soepomo, menyampaikan usulan dasar negara pada 31 Mei 1945. ' +
  'Ketiga, Insinyur Soekarno, menyampaikan pidato tentang dasar negara pada 1 Juni 1945. ' +
  'C. Lahirnya Pancasila. Pada tanggal 1 Juni 1945, Insinyur Soekarno memperkenalkan istilah Pancasila sebagai dasar negara Indonesia. ' +
  'Tanggal 22 Juni 1945, Panitia Sembilan menghasilkan Piagam Jakarta. ' +
  'Tanggal 18 Agustus 1945, PPKI mengesahkan Undang-Undang Dasar 1945 dan Pancasila sebagai dasar negara Indonesia. ' +
  'D. Lima Sila Pancasila. ' +
  'Satu, Ketuhanan Yang Maha Esa, dilambangkan Bintang. ' +
  'Dua, Kemanusiaan yang Adil dan Beradab, dilambangkan Rantai Emas. ' +
  'Tiga, Persatuan Indonesia, dilambangkan Pohon Beringin. ' +
  'Empat, Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan Perwakilan, dilambangkan Kepala Banteng. ' +
  'Lima, Keadilan Sosial bagi Seluruh Rakyat Indonesia, dilambangkan Padi dan Kapas.';

export const READING_MATERI_2_SPEECH =
  'Materi Dua: Norma dalam Kehidupanku. ' +
  'A. Pengertian Norma. Norma adalah aturan atau pedoman yang mengatur perilaku manusia agar kehidupan menjadi tertib, aman, dan nyaman. ' +
  'B. Macam-Macam Norma. ' +
  'Pertama, Norma Agama: aturan yang bersumber dari ajaran Tuhan. Contohnya beribadah dan berdoa. ' +
  'Kedua, Norma Kesusilaan: aturan yang bersumber dari hati nurani. Contohnya berkata jujur dan tidak mencuri. ' +
  'Ketiga, Norma Kesopanan: aturan tentang perilaku sopan dalam masyarakat. Contohnya menghormati guru dan mengucapkan salam. ' +
  'Keempat, Norma Hukum: aturan resmi yang dibuat oleh negara dan memiliki sanksi tegas. Contohnya menaati peraturan lalu lintas. ' +
  'C. Manfaat Norma. Kehidupan menjadi tertib, menghindari pertengkaran, menghargai orang lain, dan menciptakan lingkungan aman dan nyaman. ' +
  'D. Contoh Penerapan Norma di Sekolah. Datang tepat waktu, menghormati guru, tidak mengejek teman, membuang sampah pada tempatnya, melaksanakan piket kelas, dan mematuhi tata tertib sekolah.';

export const APPS_SCRIPT_CODE = `// ============================================================================
// GOOGLE APPS SCRIPT - BALAPAN JUARA PANCASILA (SDN 02 SUNGAI KUNYIT)
// Guru: Emi Surahmi, S.Pd.SD | Kelas V | Pendidikan Pancasila
// ============================================================================

const SHEET_NAME = 'Nilai_Siswa';
const HEADERS = [
  'Waktu Pengiriman',
  'Nama Sekolah',
  'Nama Guru',
  'Nama Siswa',
  'Kelas',
  'Materi',
  'Jumlah Soal',
  'Jawaban Benar',
  'Jawaban Salah',
  'Nilai Akhir',
  'Predikat',
  'Waktu Bermain',
  'ID Sesi'
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const sheet = getOrCreateSheet_();
    const submissionId = String(data.submissionId || '');

    // Cegah duplikasi pengiriman nilai dalam 1 sesi
    if (submissionId && sheet.getLastRow() > 1) {
      const idColValues = sheet.getRange(2, 13, sheet.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < idColValues.length; i++) {
        if (String(idColValues[i][0]) === submissionId) {
          return ContentService
            .createTextOutput(JSON.stringify({ ok: true, deduplicated: true }))
            .setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    sheet.appendRow([
      data.waktuPengiriman || new Date().toISOString(),
      data.namaSekolah || 'SDN 02 Sungai Kunyit',
      data.namaGuru || 'Emi Surahmi, S.Pd.SD',
      data.namaSiswa || '',
      data.kelas || '',
      data.materi || 'Sejarah Kelahiran Pancasila & Norma dalam Kehidupanku',
      Number(data.jumlahSoal || 20),
      Number(data.jawabanBenar || 0),
      Number(data.jawabanSalah || 0),
      Number(data.nilaiAkhir || 0),
      data.predikat || '',
      data.waktuBermain || '',
      submissionId
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  const rows = [];

  if (lastRow > 1) {
    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    for (let i = values.length - 1; i >= 0; i--) {
      const r = values[i];
      rows.push({
        waktuPengiriman: r[0],
        namaSekolah: r[1],
        namaGuru: r[2],
        namaSiswa: r[3],
        kelas: r[4],
        materi: r[5],
        jumlahSoal: r[6],
        jawabanBenar: r[7],
        jawabanSalah: r[8],
        nilaiAkhir: r[9],
        predikat: r[10],
        waktuBermain: r[11],
        submissionId: r[12]
      });
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, rows: rows }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
