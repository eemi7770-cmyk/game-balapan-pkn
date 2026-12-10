import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Home,
  RefreshCw,
  RotateCcw,
  Send,
  X,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { ASSETS, GAME_IDENTITY, QuizQuestion, getPredicate } from '../data/gameData';
import { sound } from '../utils/sound';

export interface AnsweredQuizLog {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export type SheetSyncState = 'SENDING' | 'SENT' | 'FAILED' | 'NOT_CONFIGURED';

interface ResultScreenProps {
  studentName: string;
  studentClass: string;
  correctCount: number;
  wrongCount: number;
  finalScore: number;
  playDurationSec: number;
  answeredLogs: AnsweredQuizLog[];
  sheetStatus: SheetSyncState;
  sheetMessage: string;
  onRetrySend: () => void;
  onReplay: () => void;
  onBackToMenu: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const ResultScreen: React.FC<ResultScreenProps> = ({
  studentName,
  studentClass,
  correctCount,
  wrongCount,
  finalScore,
  playDurationSec,
  answeredLogs,
  sheetStatus,
  sheetMessage,
  onRetrySend,
  onReplay,
  onBackToMenu,
}) => {
  const [showReview, setShowReview] = useState(false);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const predicate = getPredicate(finalScore);
  const successPct = Math.round((correctCount / 20) * 100);

  // Lightweight celebratory confetti animation respecting prefers-reduced-motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#EF4444', '#FACC15', '#22C55E', '#0EA5E9', '#FFFFFF'];
    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vy: 1.8 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 1.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let rafId = 0;
    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (frame < 420) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    rafId = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BAE6FD] via-[#FFFDF7] to-[#FEF9C3] flex items-center justify-center p-4 md:p-6 relative overflow-y-auto">
      <canvas
        ref={confettiCanvasRef}
        className="pointer-events-none fixed inset-0 z-10"
        aria-hidden="true"
      />

      <div className="cartoon-panel rounded-3xl p-6 md:p-8 max-w-2xl w-full bg-[#FFFDF7] space-y-6 relative z-20 my-auto">
        {/* Trophy & Congratulations */}
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="w-32 h-32 rounded-2xl border-[3px] border-slate-900 overflow-hidden bg-amber-50 shrink-0">
            <img
              src={ASSETS.trophy}
              alt="Piala Kemenangan Juara Pancasila"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="text-center sm:text-left space-y-1.5">
            <div className="text-xs md:text-sm font-bold text-red-700">
              {GAME_IDENTITY.schoolName} · Garis Finish Tercapai!
            </div>
            <h1 className="font-display text-2xl md:text-4xl font-bold text-slate-900">
              Selamat, {studentName}!
            </h1>
            <p className="text-sm text-slate-700">
              Kamu telah menyelesaikan petualangan 20 soal {GAME_IDENTITY.title}.
            </p>
            <div className="text-xs font-bold text-slate-600 pt-0.5">
              Nama Siswa: {studentName} · Kelas: {studentClass} · Sekolah: {GAME_IDENTITY.schoolName}
            </div>
          </div>
        </div>

        {/* Score Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border-2 border-slate-900 bg-amber-100 p-3.5">
            <div className="text-xs font-bold text-slate-700">Nilai Akhir</div>
            <div className="font-display text-3xl font-bold text-slate-900 font-mono-num">{finalScore}</div>
            <div className="text-[11px] font-semibold text-slate-600">Skor Maksimal 100</div>
          </div>

          <div className={`rounded-2xl border-2 p-3.5 ${predicate.toneClass}`}>
            <div className="text-xs font-bold">Predikat Nilai</div>
            <div className="font-display text-xl md:text-2xl font-bold mt-1">{predicate.label}</div>
            <div className="text-[11px] font-semibold mt-0.5">Keberhasilan: {successPct}%</div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 bg-sky-50 p-3.5 col-span-2 sm:col-span-1">
            <div className="text-xs font-bold text-slate-700">Waktu Bermain</div>
            <div className="font-display text-2xl md:text-3xl font-bold text-slate-900 font-mono-num">
              {playDurationSec} dtk
            </div>
            <div className="text-[11px] font-semibold text-slate-600">20 Soal Selesai</div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 bg-emerald-50 p-3">
            <div className="text-xs font-bold text-slate-700">Jawaban Benar</div>
            <div className="font-display text-2xl font-bold text-emerald-700 font-mono-num">
              {correctCount}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 bg-red-50 p-3">
            <div className="text-xs font-bold text-slate-700">Jawaban Salah</div>
            <div className="font-display text-2xl font-bold text-red-700 font-mono-num">
              {wrongCount}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 bg-yellow-50 p-3 col-span-2 sm:col-span-1">
            <div className="text-xs font-bold text-slate-700">Persentase</div>
            <div className="font-display text-2xl font-bold text-slate-900 font-mono-num">
              {successPct}%
            </div>
          </div>
        </div>

        {/* Google Sheets Sync Status */}
        <div
          className={`rounded-2xl border-2 border-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            sheetStatus === 'SENT'
              ? 'bg-emerald-50'
              : sheetStatus === 'FAILED'
                ? 'bg-red-50'
                : 'bg-sky-50'
          }`}
        >
          <div className="flex items-start gap-3">
            {sheetStatus === 'SENT' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
            {sheetStatus === 'FAILED' && <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
            {(sheetStatus === 'SENDING' || sheetStatus === 'NOT_CONFIGURED') && (
              <Send className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                {sheetStatus === 'SENDING' && 'Mengirim Nilai Otomatis ke Google Sheets...'}
                {sheetStatus === 'SENT' && 'BERHASIL DIKIRIM ke Google Sheets'}
                {sheetStatus === 'FAILED' && 'GAGAL MENGIRIM ke Google Sheets'}
                {sheetStatus === 'NOT_CONFIGURED' && 'Nilai Tersimpan Lokal (Google Sheets Belum Terhubung)'}
              </div>
              <p className="text-xs text-slate-700 mt-0.5">{sheetMessage}</p>
            </div>
          </div>

          {(sheetStatus === 'FAILED' || sheetStatus === 'NOT_CONFIGURED') && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onRetrySend();
              }}
              className="cartoon-btn-sm bg-amber-300 hover:bg-amber-200 text-slate-900 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>COBA KIRIM ULANG</span>
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowReview(true);
            }}
            className="cartoon-btn bg-sky-100 hover:bg-sky-200 text-slate-900 font-display font-bold px-5 py-3 rounded-2xl text-sm md:text-base flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-sky-700" />
            <span>LIHAT PEMBAHASAN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onReplay();
            }}
            className="cartoon-btn bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold px-5 py-3 rounded-2xl text-sm md:text-base flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>ULANGI PERMAINAN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBackToMenu();
            }}
            className="cartoon-btn bg-white hover:bg-slate-100 text-slate-900 font-display font-bold px-5 py-3 rounded-2xl text-sm md:text-base flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>KEMBALI KE MENU</span>
          </button>
        </div>
      </div>

      {/* Review Explanations Modal */}
      {showReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="cartoon-panel w-full max-w-3xl max-h-[88vh] rounded-3xl flex flex-col overflow-hidden bg-[#FFFDF7]">
            <div className="px-6 py-4 bg-amber-300 border-b-[3px] border-slate-900 flex items-center justify-between gap-4">
              <h2 id="review-modal-title" className="font-display text-xl font-bold text-slate-900">
                Pembahasan 20 Soal Balapan ({correctCount} Benar · {wrongCount} Salah)
              </h2>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowReview(false);
                }}
                className="cartoon-btn-sm bg-white text-slate-900 rounded-xl px-3 py-1.5 font-bold text-sm flex items-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {answeredLogs.map((item, idx) => (
                <div
                  key={item.question.id}
                  className={`rounded-2xl border-2 border-slate-900 p-4 space-y-2 ${
                    item.isCorrect ? 'bg-emerald-50' : 'bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display font-bold text-slate-900 text-sm md:text-base">
                      {idx + 1}. {item.question.question}
                    </div>
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs md:text-sm space-y-0.5 text-slate-800">
                    <p>
                      <strong>Jawabanmu:</strong> {OPTION_LABELS[item.selectedIndex]}.{' '}
                      {item.question.options[item.selectedIndex]}
                    </p>
                    {!item.isCorrect && (
                      <p className="text-emerald-800">
                        <strong>Kunci Jawaban:</strong> {OPTION_LABELS[item.question.correctIndex]}.{' '}
                        {item.question.options[item.question.correctIndex]}
                      </p>
                    )}
                    <p className="text-slate-700 pt-1">
                      <strong>Pembahasan:</strong> {item.question.explanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
