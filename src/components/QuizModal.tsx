import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, Volume2, VolumeX, XCircle, Zap } from 'lucide-react';
import { QuizQuestion } from '../data/gameData';
import { sound } from '../utils/sound';
import { narrator } from '../utils/speech';

interface QuizModalProps {
  question: QuizQuestion;
  gateNumber: number;
  totalGates: number;
  onComplete: (result: { isCorrect: boolean; selectedIndex: number }) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const QuizModal: React.FC<QuizModalProps> = ({
  question,
  gateNumber,
  totalGates,
  onComplete,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [readOptionsAlso, setReadOptionsAlso] = useState(true);

  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;

  useEffect(() => {
    return () => {
      narrator.stop();
    };
  }, []);

  const buildSpeechText = () => {
    const base = `Soal nomor ${gateNumber}. ${question.question}`;
    if (!readOptionsAlso) return base;
    const opts = question.options.map((opt, i) => `Pilihan ${OPTION_LABELS[i]}, ${opt}`).join('. ');
    return `${base}. ${opts}`;
  };

  const handleListen = () => {
    sound.playClick();
    narrator.setMuted(false);
    narrator.speak(buildSpeechText());
  };

  const handleRepeat = () => {
    sound.playClick();
    narrator.setMuted(false);
    narrator.speak(buildSpeechText());
  };

  const handleStopVoice = () => {
    sound.playClick();
    narrator.stop();
  };

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    narrator.stop();
    setSelectedIdx(idx);
    if (idx === question.correctIndex) {
      sound.playCorrectAnswer();
    } else {
      sound.playWrongAnswer();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isAnswered) {
        if (e.key === '1' || e.key.toLowerCase() === 'a') handleSelect(0);
        if (e.key === '2' || e.key.toLowerCase() === 'b') handleSelect(1);
        if (e.key === '3' || e.key.toLowerCase() === 'c') handleSelect(2);
        if (e.key === '4' || e.key.toLowerCase() === 'd') handleSelect(3);
      } else if ((e.key === 'Enter' || e.key === ' ') && selectedIdx !== null) {
        e.preventDefault();
        narrator.stop();
        sound.playClick();
        onComplete({ isCorrect, selectedIndex: selectedIdx });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/70 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-question-text"
    >
      <div className="cartoon-panel w-full max-w-2xl rounded-3xl overflow-hidden bg-[#FFFDF7] my-auto">
        {/* Header Bar */}
        <div className="bg-sky-500 px-5 py-3.5 border-b-[3px] border-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-white">
            <HelpCircle className="w-6 h-6 shrink-0" />
            <span className="font-display text-lg md:text-xl font-bold">
              Soal {gateNumber} dari {totalGates}
            </span>
          </div>
          <span className="text-xs md:text-sm font-bold text-sky-950 bg-amber-300 px-3 py-1 rounded-xl border-2 border-slate-900 whitespace-nowrap shrink-0">
            {question.topicLabel}
          </span>
        </div>

        {/* Speech Controls Bar */}
        <div className="px-5 py-2.5 bg-sky-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleListen}
              className="cartoon-btn-sm bg-sky-600 hover:bg-sky-500 text-white rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>DENGARKAN</span>
            </button>
            <button
              type="button"
              onClick={handleRepeat}
              className="cartoon-btn-sm bg-amber-300 hover:bg-amber-200 text-slate-900 rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ULANGI SUARA</span>
            </button>
            <button
              type="button"
              onClick={handleStopVoice}
              className="cartoon-btn-sm bg-white hover:bg-red-50 text-slate-900 rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5 text-red-600" />
              <span>MATIKAN SUARA</span>
            </button>
          </div>

          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={readOptionsAlso}
              onChange={(e) => setReadOptionsAlso(e.target.checked)}
              className="accent-sky-600 w-3.5 h-3.5"
            />
            <span>Bacakan pilihan A-D</span>
          </label>
        </div>

        {/* Body */}
        <div className="p-5 md:p-6 space-y-4">
          <h3 id="quiz-question-text" className="font-display text-lg md:text-2xl font-bold text-slate-900 leading-snug">
            {question.question}
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            {question.options.map((opt, idx) => {
              let btnStyle = 'bg-white hover:bg-amber-50 text-slate-900';
              if (isAnswered) {
                if (idx === question.correctIndex) {
                  btnStyle = 'bg-emerald-100 text-emerald-950 ring-2 ring-emerald-600';
                } else if (idx === selectedIdx) {
                  btnStyle = 'bg-red-100 text-red-950 ring-2 ring-red-500';
                } else {
                  btnStyle = 'bg-slate-100 text-slate-500 opacity-75';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`cartoon-btn-sm rounded-2xl px-4 py-3 text-left flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="w-8 h-8 rounded-xl bg-amber-300 border-2 border-slate-900 font-display font-bold text-slate-900 flex items-center justify-center shrink-0">
                    {OPTION_LABELS[idx]}
                  </span>
                  <span className="font-semibold text-sm md:text-base flex-1">{opt}</span>
                  {isAnswered && idx === question.correctIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isAnswered && idx === selectedIdx && idx !== question.correctIndex && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && selectedIdx !== null && (
            <div
              className={`rounded-2xl border-2 border-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isCorrect ? 'bg-emerald-50' : 'bg-amber-50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-display font-bold text-base text-slate-900">
                  {isCorrect ? (
                    <>
                      <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                      <span>Benar! +10 Poin · Mobil Melaju Lebih Cepat!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>Kurang Tepat · 0 Poin · Mobil Melambat</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{question.explanation}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  narrator.stop();
                  sound.playClick();
                  onComplete({ isCorrect, selectedIndex: selectedIdx });
                }}
                className="cartoon-btn bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold px-5 py-3 rounded-2xl text-base whitespace-nowrap shrink-0 cursor-pointer"
              >
                Lanjut Balapan!
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
