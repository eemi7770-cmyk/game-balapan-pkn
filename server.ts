import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'teacher-config.json');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxHTcDKy82Si8iEjs9OxdN8wtVRFrukP3xHsPn7Na_fd2JZDVGG_njfEMxwNdbyp5ySZA/exec';

interface TeacherConfig {
  passcodeHash: string | null;
  passcodeSalt: string | null;
  appsScriptUrl: string;
}

export interface ScoreSubmissionRecord {
  submissionId: string;
  submittedAt: string;
  schoolName: string;
  teacherName: string;
  studentName: string;
  studentClass: string;
  material: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  finalScore: number;
  predicate: string;
  playDurationSec: number;
  sheetsSynced: boolean;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readConfig(): TeacherConfig {
  ensureDataDir();
  if (!fs.existsSync(CONFIG_FILE)) {
    return { passcodeHash: null, passcodeSalt: null, appsScriptUrl: DEFAULT_APPS_SCRIPT_URL };
  }
  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<TeacherConfig>;
    const savedUrl = typeof parsed.appsScriptUrl === 'string' ? parsed.appsScriptUrl.trim() : '';
    return {
      passcodeHash: typeof parsed.passcodeHash === 'string' ? parsed.passcodeHash : null,
      passcodeSalt: typeof parsed.passcodeSalt === 'string' ? parsed.passcodeSalt : null,
      appsScriptUrl: savedUrl || DEFAULT_APPS_SCRIPT_URL,
    };
  } catch {
    return { passcodeHash: null, passcodeSalt: null, appsScriptUrl: DEFAULT_APPS_SCRIPT_URL };
  }
}

function writeConfig(cfg: TeacherConfig): void {
  ensureDataDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

function readSubmissions(): ScoreSubmissionRecord[] {
  ensureDataDir();
  if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
  try {
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScoreSubmissionRecord[]) : [];
  } catch {
    return [];
  }
}

function writeSubmissions(list: ScoreSubmissionRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function hashPasscode(code: string, salt: string): string {
  return crypto.scryptSync(code, salt, 64).toString('hex');
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isValidAppsScriptUrl(rawUrl: string): boolean {
  if (!rawUrl.trim()) return true; // allow clearing URL
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'script.google.com' || host === 'script.googleusercontent.com';
  } catch {
    return false;
  }
}

// Ephemeral in-memory teacher sessions (token -> expiry timestamp)
const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function requireTeacherAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Akses guru memerlukan autentikasi.' });
    return;
  }
  const token = auth.slice(7).trim();
  const expiresAt = activeSessions.get(token);
  if (!expiresAt || expiresAt < Date.now()) {
    activeSessions.delete(token);
    res.status(401).json({ error: 'Sesi guru telah berakhir. Silakan masuk kembali.' });
    return;
  }
  next();
}

function getEnvPasscode(): string {
  return (process.env.TEACHER_ACCESS_CODE || '').trim();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Check teacher auth configuration status (never leaks secret values)
  app.get('/api/teacher/auth-status', (_req: Request, res: Response) => {
    const envCode = getEnvPasscode();
    const cfg = readConfig();
    const mode = envCode ? 'env' : cfg.passcodeHash ? 'claimed' : 'unclaimed';
    res.json({
      configured: mode !== 'unclaimed',
      mode,
      hasSheetUrl: Boolean(cfg.appsScriptUrl),
    });
  });

  // First-run teacher passcode claim (only when env var & claimed hash are both unset)
  app.post('/api/teacher/setup-code', (req: Request, res: Response) => {
    const envCode = getEnvPasscode();
    const cfg = readConfig();
    if (envCode || cfg.passcodeHash) {
      res.status(403).json({ error: 'Kode akses guru sudah terdaftar.' });
      return;
    }
    const rawCode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (rawCode.length < 4 || rawCode.length > 64) {
      res.status(400).json({ error: 'Kode akses minimal 4 karakter.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(rawCode, salt);
    writeConfig({ ...cfg, passcodeHash: hash, passcodeSalt: salt });
    const token = issueSessionToken();
    res.json({ ok: true, token });
  });

  // Teacher login
  app.post('/api/teacher/login', (req: Request, res: Response) => {
    const rawCode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!rawCode) {
      res.status(400).json({ error: 'Masukkan kode akses guru.' });
      return;
    }
    const envCode = getEnvPasscode();
    const cfg = readConfig();

    let valid = false;
    if (envCode) {
      valid = timingSafeMatch(rawCode, envCode);
    } else if (cfg.passcodeHash && cfg.passcodeSalt) {
      const candidateHash = hashPasscode(rawCode, cfg.passcodeSalt);
      valid = timingSafeMatch(candidateHash, cfg.passcodeHash);
    } else {
      res.status(400).json({ error: 'Kode akses guru belum diatur.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Kode akses guru tidak sesuai.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ ok: true, token });
  });

  app.post('/api/teacher/logout', (req: Request, res: Response) => {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      activeSessions.delete(auth.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // Teacher settings (Apps Script URL)
  app.get('/api/teacher/settings', requireTeacherAuth, (_req: Request, res: Response) => {
    const cfg = readConfig();
    res.json({ appsScriptUrl: cfg.appsScriptUrl });
  });

  app.post('/api/teacher/settings', requireTeacherAuth, (req: Request, res: Response) => {
    const rawUrl = typeof req.body?.appsScriptUrl === 'string' ? req.body.appsScriptUrl.trim() : '';
    if (!isValidAppsScriptUrl(rawUrl)) {
      res.status(400).json({
        error: 'URL harus diawali https://script.google.com/ atau https://script.googleusercontent.com/',
      });
      return;
    }
    const finalUrl = rawUrl || DEFAULT_APPS_SCRIPT_URL;
    const cfg = readConfig();
    writeConfig({ ...cfg, appsScriptUrl: finalUrl });
    res.json({ ok: true, appsScriptUrl: finalUrl });
  });

  // Submit student score (deduplicated + forwarded to Google Sheets Apps Script if configured)
  app.post('/api/scores/submit', async (req: Request, res: Response) => {
    const body = req.body as Partial<ScoreSubmissionRecord>;
    const submissionId = typeof body.submissionId === 'string' ? body.submissionId.trim() : '';
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 80) : '';
    const studentClass = typeof body.studentClass === 'string' ? body.studentClass.trim().slice(0, 30) : '';

    if (!submissionId || !studentName || !studentClass) {
      res.status(400).json({ error: 'Identitas siswa dan ID pengiriman wajib lengkap.' });
      return;
    }

    const totalQuestions = 20;
    const correctCount = Math.max(0, Math.min(totalQuestions, Math.round(Number(body.correctCount) || 0)));
    const wrongCount = totalQuestions - correctCount;
    const finalScore = Math.round((correctCount / totalQuestions) * 100);
    const predicate =
      finalScore >= 90
        ? 'Sangat Baik'
        : finalScore >= 80
          ? 'Baik'
          : finalScore >= 70
            ? 'Cukup'
            : 'Perlu Bimbingan';
    const playDurationSec = Math.max(1, Math.round(Number(body.playDurationSec) || 1));

    const existingList = readSubmissions();
    let record = existingList.find((r) => r.submissionId === submissionId);

    if (!record) {
      record = {
        submissionId,
        submittedAt: new Date().toISOString(),
        schoolName: 'SDN 02 Sungai Kunyit',
        teacherName: 'Emi Surahmi, S.Pd.SD',
        studentName,
        studentClass,
        material: 'Sejarah Kelahiran Pancasila & Norma dalam Kehidupanku',
        totalQuestions,
        correctCount,
        wrongCount,
        finalScore,
        predicate,
        playDurationSec,
        sheetsSynced: false,
      };
      existingList.unshift(record);
      writeSubmissions(existingList);
    }

    if (record.sheetsSynced) {
      res.json({ ok: true, googleSheetsStatus: 'SENT', deduplicated: true });
      return;
    }

    const cfg = readConfig();
    if (!cfg.appsScriptUrl) {
      res.json({
        ok: true,
        googleSheetsStatus: 'NOT_CONFIGURED',
        error: 'URL Google Apps Script belum diatur oleh guru di Dashboard Guru.',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const gsResp = await fetch(cfg.appsScriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        signal: controller.signal,
        body: JSON.stringify({
          action: 'submit',
          submissionId: record.submissionId,
          waktuPengiriman: record.submittedAt,
          namaSekolah: record.schoolName,
          namaGuru: record.teacherName,
          namaSiswa: record.studentName,
          kelas: record.studentClass,
          materi: record.material,
          jumlahSoal: record.totalQuestions,
          jawabanBenar: record.correctCount,
          jawabanSalah: record.wrongCount,
          nilaiAkhir: record.finalScore,
          predikat: record.predicate,
          waktuBermain: `${record.playDurationSec} detik`,
        }),
      });
      clearTimeout(timeout);

      if (!gsResp.ok) {
        res.status(502).json({
          ok: false,
          googleSheetsStatus: 'FAILED',
          error: `Google Sheets merespons status ${gsResp.status}.`,
        });
        return;
      }

      record.sheetsSynced = true;
      writeSubmissions(existingList);
      res.json({ ok: true, googleSheetsStatus: 'SENT' });
    } catch (err) {
      res.status(502).json({
        ok: false,
        googleSheetsStatus: 'FAILED',
        error: err instanceof Error ? err.message : 'Gagal menghubungi Google Apps Script.',
      });
    }
  });

  // Teacher dashboard fetch (always prefers live Google Sheets data when configured)
  app.get('/api/teacher/dashboard', requireTeacherAuth, async (_req: Request, res: Response) => {
    const cfg = readConfig();
    const localRecords = readSubmissions();

    if (!cfg.appsScriptUrl) {
      res.json({
        source: 'not_configured',
        records: localRecords,
        sheetsError: 'URL Google Apps Script belum diatur. Menampilkan catatan lokal sementara.',
      });
      return;
    }

    try {
      const urlObj = new URL(cfg.appsScriptUrl);
      urlObj.searchParams.set('action', 'list');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const gsResp = await fetch(urlObj.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!gsResp.ok) {
        throw new Error(`Status ${gsResp.status}`);
      }

      const data = (await gsResp.json()) as { ok?: boolean; rows?: Array<Record<string, unknown>> };
      const rows = Array.isArray(data?.rows) ? data.rows : [];
      const normalized: ScoreSubmissionRecord[] = rows.map((row, idx) => {
        const correct = Number(row.jawabanBenar ?? row['Jawaban Benar'] ?? 0);
        const total = Number(row.jumlahSoal ?? row['Jumlah Soal'] ?? 20) || 20;
        const wrong = Number(row.jawabanSalah ?? row['Jawaban Salah'] ?? total - correct);
        const finalScore = Number(row.nilaiAkhir ?? row['Nilai Akhir'] ?? Math.round((correct / total) * 100));
        const durationText = String(row.waktuBermain ?? row['Waktu Bermain'] ?? '0');
        const durationNum = parseInt(durationText.replace(/[^\d]/g, ''), 10) || 0;

        return {
          submissionId: String(row.submissionId ?? `gs-${idx}`),
          submittedAt: String(row.waktuPengiriman ?? row['Waktu Pengiriman'] ?? new Date().toISOString()),
          schoolName: String(row.namaSekolah ?? row['Nama Sekolah'] ?? 'SDN 02 Sungai Kunyit'),
          teacherName: String(row.namaGuru ?? row['Nama Guru'] ?? 'Emi Surahmi, S.Pd.SD'),
          studentName: String(row.namaSiswa ?? row['Nama Siswa'] ?? 'Siswa'),
          studentClass: String(row.kelas ?? row['Kelas'] ?? 'V'),
          material: String(row.materi ?? row['Materi'] ?? 'Pendidikan Pancasila'),
          totalQuestions: total,
          correctCount: correct,
          wrongCount: wrong,
          finalScore,
          predicate: String(
            row.predikat ??
              row['Predikat'] ??
              (finalScore >= 90
                ? 'Sangat Baik'
                : finalScore >= 80
                  ? 'Baik'
                  : finalScore >= 70
                    ? 'Cukup'
                    : 'Perlu Bimbingan'),
          ),
          playDurationSec: durationNum,
          sheetsSynced: true,
        };
      });

      res.json({
        source: 'google_sheets',
        records: normalized,
      });
    } catch (err) {
      res.json({
        source: 'local_fallback',
        records: localRecords,
        sheetsError:
          err instanceof Error
            ? `Gagal memuat Google Sheets (${err.message}). Menampilkan data cadangan lokal.`
            : 'Gagal memuat Google Sheets.',
      });
    }
  });

  // Mount Vite middleware in dev or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Balapan Juara Pancasila running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
