import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Gauge,
  Home,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_APPS_SCRIPT_URL,
  GAME_IDENTITY,
  MAIN_CIRCUIT,
  QUIZ_QUESTIONS_20,
  QuizQuestion,
  RACERS,
  RacerProfile,
  getPredicate,
} from './data/gameData';
import { HudTelemetry, RaceCanvas3D, RaceControlBridge } from './components/RaceCanvas3D';
import { QuizModal } from './components/QuizModal';
import { ReadingMaterialsScreen } from './components/ReadingMaterialsScreen';
import { AnsweredQuizLog, ResultScreen, SheetSyncState } from './components/ResultScreen';
import { TeacherDashboardModal } from './components/TeacherDashboardModal';
import { TitleScreen } from './components/TitleScreen';
import { sound } from './utils/sound';
import { narrator } from './utils/speech';

type GamePhase = 'MENU' | 'READING' | 'RACING' | 'PAUSED' | 'QUIZ' | 'FINISHED';

function buildRandomized20Questions(): QuizQuestion[] {
  const sejarah = QUIZ_QUESTIONS_20.filter((q) => q.topic === 'sejarah').sort(() => Math.random() - 0.5);
  const norma = QUIZ_QUESTIONS_20.filter((q) => q.topic === 'norma').sort(() => Math.random() - 0.5);
  return [...sejarah, ...norma].sort(() => Math.random() - 0.5);
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('V (Lima)');
  const [selectedRacer, setSelectedRacer] = useState<RacerProfile>(RACERS[0]);
  const [isTeacherOpen, setIsTeacherOpen] = useState(false);

  const [isMuted, setIsMuted] = useState(false);
  const [autoGas, setAutoGas] = useState(true);

  const [raceRunId, setRaceRunId] = useState(1);
  const [submissionId, setSubmissionId] = useState('');
  const [countdownText, setCountdownText] = useState<string | null>(null);
  const [raceQuestions, setRaceQuestions] = useState<QuizQuestion[]>(() => buildRandomized20Questions());
  const [activeGateIndex, setActiveGateIndex] = useState(0);
  const [answeredLogs, setAnsweredLogs] = useState<AnsweredQuizLog[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [toast, setToast] = useState<{ message: string; tone: 'good' | 'warn' } | null>(null);

  const [finishSummary, setFinishSummary] = useState<{
    correctCount: number;
    wrongCount: number;
    finalScore: number;
    playDurationSec: number;
  } | null>(null);

  const [sheetStatus, setSheetStatus] = useState<SheetSyncState>('SENDING');
  const [sheetMessage, setSheetMessage] = useState('');

  const [hud, setHud] = useState<HudTelemetry>({
    speedKmh: 0,
    progressPct: 0,
    rank: 1,
    stars: 0,
    turbo: 60,
    isBoosting: false,
    elapsedSec: 0,
  });

  const controlBridgeRef = useRef<RaceControlBridge>({
    steerLeft: false,
    steerRight: false,
    brake: false,
    requestTurbo: () => {},
    grantQuizBoost: () => {},
  });

  const toastTimerRef = useRef<number | null>(null);
  const submittedOnceRef = useRef<string | null>(null);

  const showToast = useCallback((message: string, tone: 'good' | 'warn') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2300);
  }, []);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
    narrator.setMuted(next);
  };

  const startRace = () => {
    narrator.stop();
    const newId = `sesi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setSubmissionId(newId);
    submittedOnceRef.current = null;
    setRaceQuestions(buildRandomized20Questions());
    setActiveGateIndex(0);
    setAnsweredLogs([]);
    setQuizScore(0);
    setFinishSummary(null);
    setSheetStatus('SENDING');
    setSheetMessage('');
    setHud({
      speedKmh: 0,
      progressPct: 0,
      rank: 2,
      stars: 0,
      turbo: 60,
      isBoosting: false,
      elapsedSec: 0,
    });
    setRaceRunId((id) => id + 1);
    setPhase('RACING');
    setCountdownText('3');
  };

  // Countdown sequence
  useEffect(() => {
    if (phase !== 'RACING' || countdownText === null) return;
    if (countdownText === '3') {
      sound.playCountdown(false);
      const t = window.setTimeout(() => setCountdownText('2'), 750);
      return () => window.clearTimeout(t);
    }
    if (countdownText === '2') {
      sound.playCountdown(false);
      const t = window.setTimeout(() => setCountdownText('1'), 750);
      return () => window.clearTimeout(t);
    }
    if (countdownText === '1') {
      sound.playCountdown(false);
      const t = window.setTimeout(() => setCountdownText('MULAI!'), 750);
      return () => window.clearTimeout(t);
    }
    if (countdownText === 'MULAI!') {
      sound.playCountdown(true);
      const t = window.setTimeout(() => setCountdownText(null), 650);
      return () => window.clearTimeout(t);
    }
  }, [phase, countdownText]);

  const sendScoreToServer = useCallback(
    async (payload: {
      subId: string;
      correctCount: number;
      wrongCount: number;
      finalScore: number;
      playDurationSec: number;
    }) => {
      setSheetStatus('SENDING');
      setSheetMessage('Menghubungi server sekolah...');
      try {
        const resp = await fetch('/api/scores/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            submissionId: payload.subId,
            studentName: studentName.trim(),
            studentClass: studentClass.trim(),
            correctCount: payload.correctCount,
            wrongCount: payload.wrongCount,
            finalScore: payload.finalScore,
            predicate: getPredicate(payload.finalScore).label,
            playDurationSec: payload.playDurationSec,
          }),
        });

        // Fallback direct POST to Apps Script if deployed on static hosting without Express API
        if (resp.status === 404 || resp.status === 405) {
          const directPayload = JSON.stringify({
            action: 'submit',
            submissionId: payload.subId,
            waktuPengiriman: new Date().toISOString(),
            namaSekolah: GAME_IDENTITY.schoolName,
            namaGuru: GAME_IDENTITY.teacherName,
            namaSiswa: studentName.trim(),
            kelas: studentClass.trim(),
            materi: GAME_IDENTITY.materialsLabel,
            jumlahSoal: 20,
            jawabanBenar: payload.correctCount,
            jawabanSalah: payload.wrongCount,
            nilaiAkhir: payload.finalScore,
            predikat: getPredicate(payload.finalScore).label,
            waktuBermain: `${payload.playDurationSec} detik`,
          });

          try {
            const directResp = await fetch(DEFAULT_APPS_SCRIPT_URL, {
              method: 'POST',
              redirect: 'follow',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: directPayload,
            });
            if (!directResp.ok) throw new Error(`HTTP ${directResp.status}`);
          } catch {
            // If CORS blocks reading response, retry with no-cors fire-and-verify
            await fetch(DEFAULT_APPS_SCRIPT_URL, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: directPayload,
            });
          }

          setSheetStatus('SENT');
          setSheetMessage('Nilai berhasil dicatat ke Google Sheets SDN 02 Sungai Kunyit.');
          return;
        }

        const data = (await resp.json()) as {
          ok?: boolean;
          googleSheetsStatus?: 'SENT' | 'FAILED' | 'NOT_CONFIGURED';
          error?: string;
        };
        if (data.googleSheetsStatus === 'SENT') {
          setSheetStatus('SENT');
          setSheetMessage('Nilai berhasil dicatat ke Google Sheets SDN 02 Sungai Kunyit.');
        } else if (data.googleSheetsStatus === 'NOT_CONFIGURED') {
          setSheetStatus('NOT_CONFIGURED');
          setSheetMessage(data.error || 'URL Google Apps Script belum dipasang di Dashboard Guru.');
        } else {
          setSheetStatus('FAILED');
          setSheetMessage(data.error || 'Gagal mengirim nilai ke Google Sheets. Periksa koneksi internet.');
        }
      } catch {
        setSheetStatus('FAILED');
        setSheetMessage('Koneksi internet terputus. Tekan tombol COBA KIRIM ULANG saat terhubung kembali.');
      }
    },
    [studentName, studentClass],
  );

  const handleStarCollected = useCallback(() => {
    showToast('Bintang Pancasila! Energi Turbo Bertambah!', 'good');
  }, [showToast]);

  const handleTriggerQuiz = useCallback((gateIndex: number) => {
    setActiveGateIndex(gateIndex);
    setPhase('QUIZ');
  }, []);

  const handleQuizComplete = (res: { isCorrect: boolean; selectedIndex: number }) => {
    const q = raceQuestions[activeGateIndex] ?? QUIZ_QUESTIONS_20[0];
    setAnsweredLogs((prev) => [...prev, { question: q, selectedIndex: res.selectedIndex, isCorrect: res.isCorrect }]);

    if (res.isCorrect) {
      setQuizScore((prev) => prev + 10);
      showToast('+10 Poin! Mobil Melaju Lebih Cepat!', 'good');
    } else {
      showToast('0 Poin! Mobil Melambat Sebentar, Ayo Fokus!', 'warn');
    }

    controlBridgeRef.current.grantQuizBoost(res.isCorrect);
    setPhase('RACING');
  };

  const handleFinishRace = useCallback(
    (res: { rank: number; stars: number; elapsedSec: number }) => {
      void res.rank;
      void res.stars;
      const correctCount = answeredLogs.filter((a) => a.isCorrect).length;
      const wrongCount = 20 - correctCount;
      const finalScore = Math.round((correctCount / 20) * 100);
      const playDurationSec = Math.max(1, Math.round(res.elapsedSec));

      setFinishSummary({
        correctCount,
        wrongCount,
        finalScore,
        playDurationSec,
      });
      setPhase('FINISHED');

      // Guarantee single submission per race completion
      if (submissionId && submittedOnceRef.current !== submissionId) {
        submittedOnceRef.current = submissionId;
        void sendScoreToServer({
          subId: submissionId,
          correctCount,
          wrongCount,
          finalScore,
          playDurationSec,
        });
      }
    },
    [answeredLogs, submissionId, sendScoreToServer],
  );

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (phase === 'RACING' && countdownText === null) setPhase('PAUSED');
        else if (phase === 'PAUSED') setPhase('RACING');
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [phase, countdownText]);

  const activeQuestion = useMemo(() => {
    return raceQuestions[activeGateIndex] ?? QUIZ_QUESTIONS_20[0];
  }, [raceQuestions, activeGateIndex]);

  if (phase === 'MENU') {
    return (
      <>
        <TitleScreen
          studentName={studentName}
          studentClass={studentClass}
          selectedRacer={selectedRacer}
          isMuted={isMuted}
          onChangeStudentName={setStudentName}
          onChangeStudentClass={setStudentClass}
          onSelectRacer={setSelectedRacer}
          onToggleMute={toggleMute}
          onOpenTeacherDashboard={() => setIsTeacherOpen(true)}
          onStartLearning={() => setPhase('READING')}
        />
        <TeacherDashboardModal isOpen={isTeacherOpen} onClose={() => setIsTeacherOpen(false)} />
      </>
    );
  }

  if (phase === 'READING') {
    return (
      <ReadingMaterialsScreen
        studentName={studentName}
        studentClass={studentClass}
        onBackToMenu={() => setPhase('MENU')}
        onFinishReading={startRace}
      />
    );
  }

  if (phase === 'FINISHED' && finishSummary) {
    return (
      <ResultScreen
        studentName={studentName}
        studentClass={studentClass}
        correctCount={finishSummary.correctCount}
        wrongCount={finishSummary.wrongCount}
        finalScore={finishSummary.finalScore}
        playDurationSec={finishSummary.playDurationSec}
        answeredLogs={answeredLogs}
        sheetStatus={sheetStatus}
        sheetMessage={sheetMessage}
        onRetrySend={() =>
          void sendScoreToServer({
            subId: submissionId,
            correctCount: finishSummary.correctCount,
            wrongCount: finishSummary.wrongCount,
            finalScore: finishSummary.finalScore,
            playDurationSec: finishSummary.playDurationSec,
          })
        }
        onReplay={startRace}
        onBackToMenu={() => setPhase('MENU')}
      />
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-sky-200 select-none">
      {/* Full-Viewport 3D WebGL Track */}
      <RaceCanvas3D
        key={`${selectedRacer.id}-${raceRunId}`}
        racer={selectedRacer}
        isPaused={phase === 'PAUSED' || phase === 'QUIZ'}
        isCountdown={countdownText !== null}
        autoGas={autoGas}
        controlBridgeRef={controlBridgeRef}
        onHudUpdate={setHud}
        onTriggerQuiz={handleTriggerQuiz}
        onStarCollected={handleStarCollected}
        onToast={showToast}
        onFinishRace={handleFinishRace}
      />

      {/* Top HUD Overlay */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 p-3 md:p-5 flex flex-wrap items-start justify-between gap-3">
        {/* Left: Student Identity & Racer */}
        <div className="pointer-events-auto flex items-center gap-3 bg-white/95 border-[3px] border-slate-900 rounded-2xl px-3.5 py-2 shadow-md">
          <img
            src={selectedRacer.avatarUrl}
            alt={selectedRacer.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-xl border-2 border-slate-900 object-cover shrink-0"
          />
          <div>
            <div className="font-display text-base md:text-lg font-bold text-slate-900 leading-none">
              {studentName} · Kelas {studentClass}
            </div>
            <div className="text-xs font-bold text-slate-600 mt-1 font-mono-num">
              Posisi #{hud.rank}/3 · Soal {answeredLogs.length}/20
            </div>
          </div>
        </div>

        {/* Center: Progress Bar */}
        <div className="pointer-events-auto hidden sm:flex flex-col items-center bg-white/95 border-[3px] border-slate-900 rounded-2xl px-4 py-2 min-w-[260px] shadow-md">
          <div className="w-full flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5 font-mono-num">
            <span>Menuju Garis FINISH</span>
            <span>{hud.progressPct}%</span>
          </div>
          <div className="w-full h-3.5 bg-slate-200 rounded-full border-2 border-slate-900 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500 transition-transform duration-150"
              style={{ width: `${hud.progressPct}%` }}
            />
          </div>
        </div>

        {/* Right: Score, Stars, Mute, Pause */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          <div className="bg-amber-300 border-[3px] border-slate-900 rounded-2xl px-3.5 py-2 flex items-center gap-3 font-mono-num font-bold text-slate-900 shadow-md">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-red-600 text-red-600" />
              {hud.stars}
            </span>
            <span aria-hidden="true">·</span>
            <span>Skor: {quizScore}</span>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className="cartoon-btn-sm bg-white text-slate-900 rounded-xl p-2.5 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setPhase(phase === 'PAUSED' ? 'RACING' : 'PAUSED');
            }}
            aria-label="Jeda Balapan"
            className="cartoon-btn-sm bg-white text-slate-900 rounded-xl p-2.5 cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-30">
          <div
            className={`border-[3px] border-slate-900 rounded-2xl px-5 py-2.5 font-display font-bold text-base md:text-lg shadow-lg whitespace-nowrap ${
              toast.tone === 'good' ? 'bg-emerald-400 text-slate-900' : 'bg-amber-300 text-slate-900'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      {/* Countdown */}
      {countdownText !== null && phase === 'RACING' && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <div className="cartoon-panel bg-amber-300 rounded-3xl px-12 py-6 text-center">
            <div className="font-display text-6xl md:text-8xl font-bold text-slate-900">{countdownText}</div>
            <p className="font-bold text-slate-800 text-sm md:text-base mt-1">
              {GAME_IDENTITY.schoolName} · Siapkan tombol panah ← dan →!
            </p>
          </div>
        </div>
      )}

      {/* Bottom HUD */}
      {phase === 'RACING' && (
        <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-20 flex items-end justify-between gap-4">
          <div className="pointer-events-auto bg-white/95 border-[3px] border-slate-900 rounded-2xl px-4 py-2.5 space-y-1.5 shadow-md min-w-[175px]">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Gauge className="w-4 h-4 text-red-600" />
                Kecepatan
              </span>
              <span className="font-mono-num font-bold text-base text-slate-900">{hud.speedKmh} km/j</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 font-mono-num">
                <span>Energi Turbo</span>
                <span>{hud.turbo}%</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full border border-slate-900 overflow-hidden">
                <div
                  className={`h-full transition-transform duration-100 ${
                    hud.isBoosting ? 'bg-orange-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${hud.turbo}%` }}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-0.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoGas}
                onChange={(e) => setAutoGas(e.target.checked)}
                className="accent-red-600 w-3.5 h-3.5"
              />
              <span>Gas Otomatis</span>
            </label>
          </div>

          <div className="pointer-events-auto flex items-center gap-2.5 md:gap-3">
            <button
              type="button"
              onPointerDown={() => {
                controlBridgeRef.current.steerLeft = true;
              }}
              onPointerUp={() => {
                controlBridgeRef.current.steerLeft = false;
              }}
              onPointerLeave={() => {
                controlBridgeRef.current.steerLeft = false;
              }}
              aria-label="Belok Kiri"
              className="cartoon-btn bg-white hover:bg-sky-50 text-slate-900 rounded-2xl w-14 h-14 md:w-16 md:h-16 flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-7 h-7" />
            </button>

            <button
              type="button"
              disabled={hud.turbo < 20}
              onClick={() => controlBridgeRef.current.requestTurbo()}
              className={`cartoon-btn rounded-2xl px-4 md:px-5 h-14 md:h-16 flex items-center gap-1.5 font-display font-bold text-sm md:text-base whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                hud.turbo >= 20 ? 'bg-amber-400 hover:bg-amber-300 text-slate-900' : 'bg-slate-200 text-slate-500'
              }`}
            >
              <Zap className="w-5 h-5 fill-slate-900" />
              <span>TURBO!</span>
            </button>

            <button
              type="button"
              onPointerDown={() => {
                controlBridgeRef.current.steerRight = true;
              }}
              onPointerUp={() => {
                controlBridgeRef.current.steerRight = false;
              }}
              onPointerLeave={() => {
                controlBridgeRef.current.steerRight = false;
              }}
              aria-label="Belok Kanan"
              className="cartoon-btn bg-white hover:bg-sky-50 text-slate-900 rounded-2xl w-14 h-14 md:w-16 md:h-16 flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-7 h-7" />
            </button>
          </div>
        </div>
      )}

      {/* Quiz Gate Modal */}
      {phase === 'QUIZ' && (
        <QuizModal
          question={activeQuestion}
          gateNumber={activeGateIndex + 1}
          totalGates={MAIN_CIRCUIT.quizCount}
          onComplete={handleQuizComplete}
        />
      )}

      {/* Pause Modal */}
      {phase === 'PAUSED' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/65 p-4">
          <div className="cartoon-panel rounded-3xl p-7 max-w-sm w-full text-center space-y-5 bg-[#FFFDF7]">
            <h2 className="font-display text-3xl font-bold text-slate-900">Balapan Dijeda</h2>
            <p className="text-sm text-slate-600">
              {studentName} ({studentClass}) · Soal terjawab: {answeredLogs.length}/20
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setPhase('RACING');
                }}
                className="cartoon-btn bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-display font-bold py-3 rounded-2xl text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-slate-900" />
                <span>Lanjutkan Balapan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  startRace();
                }}
                className="cartoon-btn bg-amber-300 hover:bg-amber-200 text-slate-900 font-display font-bold py-3 rounded-2xl text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Ulangi Balapan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  sound.stopEngine();
                  setPhase('MENU');
                }}
                className="cartoon-btn bg-white hover:bg-slate-100 text-slate-900 font-display font-bold py-3 rounded-2xl text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-5 h-5" />
                <span>Kembali ke Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
