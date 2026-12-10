import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ASSETS,
  GAME_IDENTITY,
  READING_MATERI_1_SPEECH,
  READING_MATERI_2_SPEECH,
} from '../data/gameData';
import { sound } from '../utils/sound';
import { narrator } from '../utils/speech';
import { GarudaEmblem, SilaIcon } from './GarudaEmblem';

interface ReadingMaterialsScreenProps {
  studentName: string;
  studentClass: string;
  onBackToMenu: () => void;
  onFinishReading: () => void;
}

const SILA_LIST: Array<{ num: 1 | 2 | 3 | 4 | 5; symbol: string; text: string }> = [
  { num: 1, symbol: 'Bintang Emas', text: 'Ketuhanan Yang Maha Esa.' },
  { num: 2, symbol: 'Rantai Emas', text: 'Kemanusiaan yang Adil dan Beradab.' },
  { num: 3, symbol: 'Pohon Beringin', text: 'Persatuan Indonesia.' },
  {
    num: 4,
    symbol: 'Kepala Banteng',
    text: 'Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan.',
  },
  { num: 5, symbol: 'Padi dan Kapas', text: 'Keadilan Sosial bagi Seluruh Rakyat Indonesia.' },
];

export const ReadingMaterialsScreen: React.FC<ReadingMaterialsScreenProps> = ({
  studentName,
  studentClass,
  onBackToMenu,
  onFinishReading,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const unsub = narrator.subscribe(setIsSpeaking);
    return () => {
      unsub();
      narrator.stop();
    };
  }, []);

  const currentSpeechText = step === 1 ? READING_MATERI_1_SPEECH : READING_MATERI_2_SPEECH;

  const handleListen = () => {
    sound.playClick();
    narrator.setMuted(false);
    narrator.speak(currentSpeechText);
  };

  const handleRepeat = () => {
    sound.playClick();
    narrator.setMuted(false);
    narrator.speak(currentSpeechText);
  };

  const handleStopVoice = () => {
    sound.playClick();
    narrator.stop();
  };

  const switchStep = (next: 1 | 2) => {
    narrator.stop();
    sound.playClick();
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E0F2FE] via-[#FFFDF7] to-[#FEF9C3] pb-14">
      {/* Top Bar */}
      <header className="w-full max-w-[1160px] mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              narrator.stop();
              sound.playClick();
              onBackToMenu();
            }}
            className="cartoon-btn-sm bg-white text-slate-900 rounded-xl px-3.5 py-2 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Menu Awal</span>
          </button>
          <div>
            <div className="font-display font-bold text-base md:text-lg text-slate-900">
              Bahan Bacaan Wajib Sebelum Balapan
            </div>
            <div className="text-xs font-semibold text-slate-600">
              Siswa: {studentName} · Kelas {studentClass} · {GAME_IDENTITY.schoolName}
            </div>
          </div>
        </div>

        {/* Voice Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleListen}
            className={`cartoon-btn-sm rounded-xl px-4 py-2 font-bold text-xs md:text-sm flex items-center gap-1.5 cursor-pointer ${
              isSpeaking ? 'bg-emerald-400 text-slate-900' : 'bg-sky-500 text-white hover:bg-sky-400'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>DENGARKAN</span>
          </button>

          <button
            type="button"
            onClick={handleRepeat}
            className="cartoon-btn-sm bg-amber-300 hover:bg-amber-200 text-slate-900 rounded-xl px-3.5 py-2 font-bold text-xs md:text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>ULANGI SUARA</span>
          </button>

          <button
            type="button"
            onClick={handleStopVoice}
            className="cartoon-btn-sm bg-white hover:bg-red-50 text-slate-900 rounded-xl px-3.5 py-2 font-bold text-xs md:text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <VolumeX className="w-4 h-4 text-red-600" />
            <span>MATIKAN SUARA</span>
          </button>
        </div>
      </header>

      {/* Progress Step Tabs */}
      <div className="w-full max-w-[1160px] mx-auto px-5 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => switchStep(1)}
            className={`rounded-2xl border-[3px] border-slate-900 px-4 py-3 text-left font-display font-bold text-sm md:text-base cursor-pointer transition-colors ${
              step === 1 ? 'bg-red-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Materi 1 · Sejarah Kelahiran Pancasila
          </button>
          <button
            type="button"
            onClick={() => switchStep(2)}
            className={`rounded-2xl border-[3px] border-slate-900 px-4 py-3 text-left font-display font-bold text-sm md:text-base cursor-pointer transition-colors ${
              step === 2 ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Materi 2 · Norma dalam Kehidupanku
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full max-w-[1160px] mx-auto px-5 space-y-6">
        {step === 1 ? (
          <div className="cartoon-panel rounded-3xl p-6 md:p-8 bg-[#FFFDF7] space-y-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-bold text-red-700">MATERI 1 · PENDIDIKAN PANCASILA KELAS V</div>
                <h1 className="font-display text-2xl md:text-4xl font-bold text-slate-900">
                  Sejarah Kelahiran Pancasila
                </h1>

                <div className="rounded-2xl bg-red-50 border-2 border-slate-900 p-4 space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-slate-900">A. Perumusan Pancasila</h2>
                  <p className="text-sm md:text-base text-slate-800 leading-relaxed">
                    Pada masa penjajahan Jepang, bangsa Indonesia mulai mempersiapkan kemerdekaan.{' '}
                    <strong>BPUPKI</strong> dibentuk untuk membahas persiapan kemerdekaan Indonesia.
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50 border-2 border-slate-900 p-4 space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">B. Tokoh Perumus Pancasila</h2>
                  <p className="text-sm text-slate-700">
                    Tiga tokoh yang menyampaikan gagasan dasar negara dalam sidang BPUPKI adalah:
                  </p>
                  <ul className="space-y-1.5 text-sm md:text-base text-slate-800 list-disc pl-5">
                    <li>
                      <strong>Mohammad Yamin</strong>, menyampaikan usulan dasar negara pada{' '}
                      <strong>29 Mei 1945</strong>.
                    </li>
                    <li>
                      <strong>Soepomo</strong>, menyampaikan usulan dasar negara pada <strong>31 Mei 1945</strong>.
                    </li>
                    <li>
                      <strong>Ir. Soekarno</strong>, menyampaikan pidato tentang dasar negara pada{' '}
                      <strong>1 Juni 1945</strong>.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-amber-100">
                  <img
                    src={ASSETS.materiSejarah}
                    alt="Ilustrasi kartun 3D tokoh perumus Pancasila bersama siswa SD"
                    referrerPolicy="no-referrer"
                    className="w-full h-64 md:h-72 object-cover"
                  />
                </div>

                <div className="rounded-2xl bg-sky-50 border-2 border-slate-900 p-4 space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">C. Lahirnya Pancasila</h2>
                  <ul className="space-y-1.5 text-sm md:text-base text-slate-800 list-disc pl-5">
                    <li>
                      Pada tanggal <strong>1 Juni 1945</strong>, Ir. Soekarno memperkenalkan istilah{' '}
                      <strong>Pancasila</strong> sebagai dasar negara Indonesia.
                    </li>
                    <li>
                      Tanggal <strong>22 Juni 1945</strong>, Panitia Sembilan menghasilkan{' '}
                      <strong>Piagam Jakarta</strong>.
                    </li>
                    <li>
                      Tanggal <strong>18 Agustus 1945</strong>, PPKI mengesahkan <strong>UUD 1945</strong> dan{' '}
                      <strong>Pancasila</strong> sebagai dasar negara Indonesia.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Section D: Garuda Pancasila & 5 Sila */}
            <div className="rounded-3xl bg-yellow-50 border-[3px] border-slate-900 p-5 md:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <GarudaEmblem className="w-20 h-20 shrink-0" />
                <div>
                  <h2 className="font-display text-xl md:text-2xl font-bold text-slate-900">
                    D. Lima Sila Pancasila dan Lambangnya
                  </h2>
                  <p className="text-sm text-slate-700">
                    Perhatikan lambang burung Garuda Pancasila dan kelima lambang sila pada perisainya:
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {SILA_LIST.map((item) => (
                  <div
                    key={item.num}
                    className="rounded-2xl bg-white border-2 border-slate-900 p-4 flex flex-col items-center text-center gap-2.5"
                  >
                    <SilaIcon sila={item.num} className="w-14 h-14" />
                    <div className="text-xs font-bold text-red-700">
                      Sila {item.num} · {item.symbol}
                    </div>
                    <p className="text-xs md:text-sm font-semibold text-slate-900 leading-snug">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => switchStep(2)}
                className="cartoon-btn bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold px-7 py-3.5 rounded-2xl text-lg flex items-center gap-2.5 cursor-pointer"
              >
                <span>Lanjut ke Materi 2</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="cartoon-panel rounded-3xl p-6 md:p-8 bg-[#FFFDF7] space-y-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-bold text-sky-700">MATERI 2 · PENDIDIKAN PANCASILA KELAS V</div>
                <h1 className="font-display text-2xl md:text-4xl font-bold text-slate-900">
                  Norma dalam Kehidupanku
                </h1>

                <div className="rounded-2xl bg-sky-50 border-2 border-slate-900 p-4 space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-slate-900">A. Pengertian Norma</h2>
                  <p className="text-sm md:text-base text-slate-800 leading-relaxed">
                    <strong>Norma</strong> adalah aturan atau pedoman yang mengatur perilaku manusia agar kehidupan
                    menjadi <strong>tertib, aman, dan nyaman</strong>.
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50 border-2 border-slate-900 p-4 space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">C. Manfaat Norma</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm md:text-base text-slate-800">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Kehidupan menjadi tertib</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Menghindari pertengkaran</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Menghargai orang lain</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Lingkungan aman &amp; nyaman</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-sky-100">
                  <img
                    src={ASSETS.materiNorma}
                    alt="Ilustrasi kartun 3D siswa SD menaati norma di lingkungan sekolah"
                    referrerPolicy="no-referrer"
                    className="w-full h-64 md:h-80 object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Section B: Macam-macam Norma */}
            <div className="space-y-3">
              <h2 className="font-display text-xl md:text-2xl font-bold text-slate-900">B. Macam-Macam Norma</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border-2 border-slate-900 bg-sky-50 p-4 space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">1. Norma Agama</h3>
                  <p className="text-sm text-slate-800">
                    Aturan yang bersumber dari ajaran Tuhan.
                    <br />
                    <strong>Contoh:</strong> beribadah dan berdoa.
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-slate-900 bg-emerald-50 p-4 space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">2. Norma Kesusilaan</h3>
                  <p className="text-sm text-slate-800">
                    Aturan yang bersumber dari hati nurani.
                    <br />
                    <strong>Contoh:</strong> berkata jujur dan tidak mencuri.
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-slate-900 bg-amber-50 p-4 space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">3. Norma Kesopanan</h3>
                  <p className="text-sm text-slate-800">
                    Aturan tentang perilaku sopan dalam masyarakat.
                    <br />
                    <strong>Contoh:</strong> menghormati guru dan mengucapkan salam.
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-slate-900 bg-red-50 p-4 space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">4. Norma Hukum</h3>
                  <p className="text-sm text-slate-800">
                    Aturan resmi yang dibuat negara dan memiliki sanksi tegas.
                    <br />
                    <strong>Contoh:</strong> menaati peraturan lalu lintas.
                  </p>
                </div>
              </div>
            </div>

            {/* Section D: Contoh di Sekolah */}
            <div className="rounded-2xl border-2 border-slate-900 bg-amber-50 p-5 space-y-3">
              <h2 className="font-display text-xl font-bold text-slate-900">
                D. Contoh Penerapan Norma di Sekolah
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm md:text-base font-semibold text-slate-800">
                {[
                  'Datang tepat waktu',
                  'Menghormati guru',
                  'Tidak mengejek teman',
                  'Membuang sampah pada tempatnya',
                  'Melaksanakan piket kelas',
                  'Mematuhi tata tertib sekolah',
                ].map((rule) => (
                  <div key={rule} className="flex items-center gap-2 bg-white border border-slate-900/20 rounded-xl px-3.5 py-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => switchStep(1)}
                className="cartoon-btn bg-white hover:bg-slate-100 text-slate-900 font-display font-bold px-5 py-3.5 rounded-2xl text-base flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Kembali ke Materi 1</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  narrator.stop();
                  sound.playClick();
                  onFinishReading();
                }}
                className="cartoon-btn bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-display font-bold px-8 py-4 rounded-2xl text-lg flex items-center gap-2.5 cursor-pointer"
              >
                <Flag className="w-5 h-5" />
                <span>SAYA SUDAH MEMBACA — MULAI BALAPAN!</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
