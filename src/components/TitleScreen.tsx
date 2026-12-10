import React, { useState } from 'react';
import { BookOpen, Flag, Gauge, LayoutDashboard, UserCheck, Volume2, VolumeX, Zap } from 'lucide-react';
import { ASSETS, GAME_IDENTITY, RACERS, RacerProfile } from '../data/gameData';
import { sound } from '../utils/sound';
import { GarudaEmblem, MerahPutihFlag } from './GarudaEmblem';

interface TitleScreenProps {
  studentName: string;
  studentClass: string;
  selectedRacer: RacerProfile;
  isMuted: boolean;
  onChangeStudentName: (val: string) => void;
  onChangeStudentClass: (val: string) => void;
  onSelectRacer: (racer: RacerProfile) => void;
  onToggleMute: () => void;
  onOpenTeacherDashboard: () => void;
  onStartLearning: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  studentName,
  studentClass,
  selectedRacer,
  isMuted,
  onChangeStudentName,
  onChangeStudentClass,
  onSelectRacer,
  onToggleMute,
  onOpenTeacherDashboard,
  onStartLearning,
}) => {
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      setValidationError('Nama lengkap siswa dan kelas wajib diisi terlebih dahulu sebelum memulai!');
      sound.playWrongAnswer();
      return;
    }
    setValidationError('');
    sound.playClick();
    onStartLearning();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BAE6FD] via-[#FFFDF7] to-[#FEF9C3] flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="w-full max-w-[1200px] mx-auto px-5 py-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 min-w-0">
          <GarudaEmblem className="w-10 h-10 shrink-0" />
          <span className="font-display text-lg md:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {GAME_IDENTITY.title}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <a href="#identitas" className="hover:text-red-600 transition-colors whitespace-nowrap shrink-0">
            Identitas Siswa
          </a>
          <a href="#pembalap" className="hover:text-red-600 transition-colors whitespace-nowrap shrink-0">
            Pilih Mobil
          </a>
          <button
            type="button"
            onClick={onToggleMute}
            className="hover:text-red-600 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isMuted ? 'Suara Mati' : 'Suara Aktif'}</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenTeacherDashboard();
          }}
          className="cartoon-btn-sm bg-white hover:bg-amber-100 text-slate-900 font-display font-bold px-4 py-2 rounded-xl text-xs md:text-sm flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LayoutDashboard className="w-4 h-4 text-sky-700" />
          <span>DASHBOARD GURU</span>
        </button>
      </header>

      <main className="w-full max-w-[1200px] mx-auto px-5 pb-14 space-y-8 flex-1">
        {/* Hero Banner + Identity Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch pt-1">
          {/* Left: Title, School Identity & Student Form */}
          <form
            id="identitas"
            onSubmit={handleSubmit}
            className="lg:col-span-6 cartoon-panel rounded-3xl p-6 md:p-7 flex flex-col justify-between bg-[#FFFDF7] space-y-5"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <MerahPutihFlag className="w-10 h-7 shrink-0" />
                  <div className="text-xs md:text-sm font-bold text-red-700">
                    {GAME_IDENTITY.schoolName} · Kelas {GAME_IDENTITY.grade}
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-600">
                  Karya: {GAME_IDENTITY.teacherName}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 leading-[1.08] text-balance">
                {GAME_IDENTITY.title}
              </h1>

              <p className="text-sm md:text-base font-medium text-slate-700 leading-relaxed">
                {GAME_IDENTITY.subtitle}. Baca materi singkatnya terlebih dahulu, lalu melaju cepat menjawab 20 soal
                seru sampai garis FINISH!
              </p>

              <div className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>Mapel: {GAME_IDENTITY.subject}</span>
                <span aria-hidden="true">·</span>
                <span>20 Soal Kuis</span>
                <span aria-hidden="true">·</span>
                <span>Narasi Suara Indonesia</span>
              </div>
            </div>

            {/* Student Identity Form */}
            <div className="rounded-2xl bg-sky-50 border-2 border-slate-900 p-4 space-y-3.5">
              <div className="flex items-center gap-2 font-display font-bold text-slate-900 text-base">
                <UserCheck className="w-5 h-5 text-sky-700 shrink-0" />
                <span>Isi Identitas Sebelum Bermain</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label htmlFor="student-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      onChangeStudentName(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    placeholder="Contoh: Rizky Pratama"
                    maxLength={80}
                    className="w-full rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="student-class" className="block text-xs font-bold text-slate-700 mb-1">
                    Kelas *
                  </label>
                  <input
                    id="student-class"
                    type="text"
                    value={studentClass}
                    onChange={(e) => {
                      onChangeStudentClass(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    placeholder="Contoh: V (Lima)"
                    maxLength={30}
                    className="w-full rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              {validationError && (
                <p role="alert" className="text-xs font-bold text-red-700 bg-red-100 border border-red-400 rounded-xl px-3 py-2">
                  {validationError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <button
                type="submit"
                className="cartoon-btn bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold px-7 py-3.5 rounded-2xl text-lg flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-5 h-5" />
                <span>MULAI BELAJAR</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className="md:hidden cartoon-btn-sm bg-white text-slate-900 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isMuted ? 'Suara Mati' : 'Suara Aktif'}</span>
              </button>
            </div>
          </form>

          {/* Right: 3D Cartoon Racing Illustration + Garuda & Merah Putih */}
          <div className="lg:col-span-6 cartoon-panel rounded-3xl overflow-hidden bg-sky-200 flex flex-col justify-between relative min-h-[340px]">
            <img
              src={ASSETS.heroBanner}
              alt="Ilustrasi mobil balap kartun 3D di lintasan Balapan Juara Pancasila"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover flex-1"
            />
            <div className="bg-white/95 border-t-[3px] border-slate-900 px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <GarudaEmblem className="w-12 h-12 shrink-0" />
                <div>
                  <div className="font-display font-bold text-sm md:text-base text-slate-900">
                    {GAME_IDENTITY.schoolName}
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    Karya: {GAME_IDENTITY.teacherName}
                  </div>
                </div>
              </div>
              <MerahPutihFlag className="w-14 h-9 shrink-0" />
            </div>
          </div>
        </section>

        {/* Choose Racer Section */}
        <section id="pembalap" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
              Pilih Mobil Balap Karaktermu
            </h2>
            <span className="text-sm font-semibold text-slate-600">
              Terpilih: {selectedRacer.name} · Mobil {selectedRacer.kartName}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RACERS.map((r) => {
              const active = r.id === selectedRacer.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onSelectRacer(r);
                  }}
                  className={`cartoon-panel rounded-3xl p-5 text-left transition-transform cursor-pointer flex flex-col gap-4 ${
                    active ? 'bg-amber-100 -translate-y-1 ring-4 ring-amber-400' : 'bg-white hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl border-2 border-slate-900 overflow-hidden bg-sky-100 shrink-0">
                      <img
                        src={r.avatarUrl}
                        alt={`Pembalap ${r.name}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-600 font-mono-num">
                        Nomor #{r.number} · {r.kartName}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-slate-900">{r.name}</h3>
                      <p className="text-xs md:text-sm text-slate-700 mt-0.5">{r.tagline}</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200 text-xs font-bold text-slate-700">
                    <div className="flex items-center gap-2">
                      <Gauge className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="w-20">Kecepatan</span>
                      <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-900/20">
                        <div
                          className="h-full bg-red-500"
                          style={{ width: `${Math.round(((r.maxSpeed - 46) / 14) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Flag className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span className="w-20">Kendali</span>
                      <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-900/20">
                        <div
                          className="h-full bg-sky-500"
                          style={{ width: `${Math.round(((r.handling - 12) / 12) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="w-20">Turbo</span>
                      <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-900/20">
                        <div
                          className="h-full bg-amber-400"
                          style={{ width: `${Math.round(((r.turboPower - 1.25) / 0.3) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
