import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  Table,
  X,
} from 'lucide-react';
import { APPS_SCRIPT_CODE, GAME_IDENTITY, getPredicate } from '../data/gameData';
import { sound } from '../utils/sound';

interface StudentScoreRow {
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
}

interface TeacherDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export const TeacherDashboardModal: React.FC<TeacherDashboardModalProps> = ({ isOpen, onClose }) => {
  // Session token kept strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'env' | 'claimed'>('loading');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<'report' | 'setup'>('report');
  const [records, setRecords] = useState<StudentScoreRow[]>([]);
  const [dataSource, setDataSource] = useState<'google_sheets' | 'not_configured' | 'local_fallback'>('not_configured');
  const [sheetsBanner, setSheetsBanner] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');

  const [appsScriptUrl, setAppsScriptUrl] = useState('');
  const [urlSavedMsg, setUrlSavedMsg] = useState('');
  const [urlErrorMsg, setUrlErrorMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const checkAuthStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/teacher/auth-status');
      const data = (await resp.json()) as { mode?: 'unclaimed' | 'env' | 'claimed' };
      setAuthMode(data.mode || 'claimed');
    } catch {
      setAuthMode('claimed');
    }
  }, []);

  const loadDashboardData = useCallback(async (activeToken: string) => {
    setLoadingData(true);
    try {
      const [dashResp, settingsResp] = await Promise.all([
        fetch('/api/teacher/dashboard', { headers: { Authorization: `Bearer ${activeToken}` } }),
        fetch('/api/teacher/settings', { headers: { Authorization: `Bearer ${activeToken}` } }),
      ]);

      if (dashResp.status === 401 || settingsResp.status === 401) {
        setToken(null);
        setAuthError('Sesi guru berakhir. Silakan masuk kembali.');
        return;
      }

      const dashJson = (await dashResp.json()) as {
        source: 'google_sheets' | 'not_configured' | 'local_fallback';
        records: StudentScoreRow[];
        sheetsError?: string;
      };
      const settingsJson = (await settingsResp.json()) as { appsScriptUrl?: string };

      setRecords(Array.isArray(dashJson.records) ? dashJson.records : []);
      setDataSource(dashJson.source);
      setSheetsBanner(dashJson.sheetsError || '');
      setAppsScriptUrl(settingsJson.appsScriptUrl || '');
    } catch {
      setSheetsBanner('Koneksi terputus saat mengambil data dari server.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void checkAuthStatus();
    if (token) {
      void loadDashboardData(token);
    }
  }, [isOpen, token, checkAuthStatus, loadDashboardData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/teacher/setup-code' : '/api/teacher/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const json = (await resp.json()) as { ok?: boolean; token?: string; error?: string };
      if (!resp.ok || !json.token) {
        setAuthError(json.error || 'Gagal masuk ke Dashboard Guru.');
        return;
      }
      setPasscodeInput('');
      setToken(json.token);
      setAuthMode('claimed');
      void loadDashboardData(json.token);
    } catch {
      setAuthError('Tidak dapat terhubung ke server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/teacher/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setRecords([]);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setUrlSavedMsg('');
    setUrlErrorMsg('');
    try {
      const resp = await fetch('/api/teacher/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appsScriptUrl }),
      });
      const json = (await resp.json()) as { ok?: boolean; appsScriptUrl?: string; error?: string };
      if (!resp.ok) {
        setUrlErrorMsg(json.error || 'Gagal menyimpan URL.');
        return;
      }
      setAppsScriptUrl(json.appsScriptUrl || '');
      setUrlSavedMsg('URL Google Apps Script berhasil disimpan! Memuat data terbaru...');
      void loadDashboardData(token);
    } catch {
      setUrlErrorMsg('Koneksi terputus saat menyimpan pengaturan.');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // ignore clipboard restriction
    }
  };

  const uniqueClasses = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.studentClass) set.add(r.studentClass);
    });
    return Array.from(set).sort();
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchesClass = classFilter === 'ALL' || r.studentClass === classFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || r.studentName.toLowerCase().includes(q) || r.studentClass.toLowerCase().includes(q);
      return matchesClass && matchesSearch;
    });
  }, [records, classFilter, searchQuery]);

  const stats = useMemo(() => {
    if (filteredRecords.length === 0) {
      return { count: 0, avg: 0, max: 0, min: 0, needGuidance: [] as StudentScoreRow[], dist: [0, 0, 0, 0] };
    }
    let sum = 0;
    let max = -Infinity;
    let min = Infinity;
    const dist = [0, 0, 0, 0]; // Sangat Baik, Baik, Cukup, Perlu Bimbingan
    const needGuidance: StudentScoreRow[] = [];

    for (const r of filteredRecords) {
      sum += r.finalScore;
      if (r.finalScore > max) max = r.finalScore;
      if (r.finalScore < min) min = r.finalScore;
      if (r.finalScore >= 90) dist[0]++;
      else if (r.finalScore >= 80) dist[1]++;
      else if (r.finalScore >= 70) dist[2]++;
      else {
        dist[3]++;
        needGuidance.push(r);
      }
    }

    return {
      count: filteredRecords.length,
      avg: Math.round((sum / filteredRecords.length) * 10) / 10,
      max,
      min,
      needGuidance,
      dist,
    };
  }, [filteredRecords]);

  const handleExportCsv = () => {
    const headers = [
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
      'Waktu Bermain (detik)',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredRecords.map((r) =>
        [
          r.submittedAt,
          r.schoolName,
          r.teacherName,
          r.studentName,
          r.studentClass,
          r.material,
          r.totalQuestions,
          r.correctCount,
          r.wrongCount,
          r.finalScore,
          r.predicate || getPredicate(r.finalScore).label,
          r.playDurationSec,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Nilai_Pancasila_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const maxDist = Math.max(1, ...stats.dist);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-dash-title"
    >
      <div className="cartoon-panel w-full max-w-5xl max-h-[92vh] rounded-3xl flex flex-col overflow-hidden bg-[#FFFDF7]">
        {/* Header */}
        <div className="px-6 py-4 bg-sky-600 text-white border-b-[3px] border-slate-900 flex items-center justify-between gap-4">
          <div>
            <h2 id="teacher-dash-title" className="font-display text-xl md:text-2xl font-bold">
              Dashboard Laporan Nilai Guru
            </h2>
            <p className="text-xs md:text-sm text-sky-100">
              {GAME_IDENTITY.schoolName} · Guru: {GAME_IDENTITY.teacherName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="cartoon-btn-sm bg-white text-slate-900 rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="cartoon-btn-sm bg-white text-slate-900 rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Tutup</span>
            </button>
          </div>
        </div>

        {/* Auth Gate if not signed in */}
        {!token ? (
          <div className="p-8 flex flex-col items-center justify-center flex-1 overflow-y-auto">
            <form
              onSubmit={handleAuthSubmit}
              className="cartoon-panel rounded-3xl p-6 md:p-8 max-w-md w-full bg-white space-y-5"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-300 border-2 border-slate-900 flex items-center justify-center shrink-0">
                  <Lock className="w-6 h-6 text-slate-900" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {authMode === 'unclaimed' ? 'Buat Kode Akses Guru' : 'Masuk Dashboard Guru'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {authMode === 'unclaimed'
                      ? 'Pengaturan awal: buat kode rahasia guru agar nilai siswa terlindungi.'
                      : 'Masukkan kode akses guru untuk melihat laporan nilai kelas.'}
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="teacher-passcode" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kode Akses Guru (minimal 4 karakter)
                </label>
                <input
                  id="teacher-passcode"
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Masukkan kode rahasia guru..."
                  required
                  minLength={4}
                  className="w-full rounded-xl border-2 border-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-xl px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting || authMode === 'loading'}
                className="cartoon-btn w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-display font-bold py-3 rounded-2xl text-base cursor-pointer disabled:opacity-60"
              >
                {authMode === 'unclaimed' ? 'Simpan Kode & Buka Dashboard' : 'Buka Dashboard Guru'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-6 pt-3 pb-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('report')}
                  className={`px-4 py-2 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 border-2 cursor-pointer ${
                    tab === 'report'
                      ? 'bg-sky-600 text-white border-slate-900'
                      : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                  }`}
                >
                  <Table className="w-4 h-4" />
                  <span>Laporan Nilai Kelas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('setup')}
                  className={`px-4 py-2 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 border-2 cursor-pointer ${
                    tab === 'setup'
                      ? 'bg-amber-400 text-slate-900 border-slate-900'
                      : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Google Sheets &amp; Apps Script</span>
                </button>
              </div>

              {tab === 'report' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadDashboardData(token)}
                    disabled={loadingData}
                    className="cartoon-btn-sm bg-white text-slate-900 rounded-xl px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                    <span>Muat Ulang</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredRecords.length === 0}
                    className="cartoon-btn-sm bg-emerald-400 hover:bg-emerald-300 text-slate-900 rounded-xl px-3.5 py-1.5 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ekspor CSV / Excel</span>
                  </button>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 md:p-6 overflow-y-auto space-y-5 flex-1">
              {tab === 'report' ? (
                <>
                  {/* Source Status Notice */}
                  <div
                    className={`rounded-2xl border-2 border-slate-900 px-4 py-3 text-xs md:text-sm flex items-center justify-between gap-3 ${
                      dataSource === 'google_sheets' ? 'bg-emerald-50 text-emerald-950' : 'bg-amber-50 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>
                        {dataSource === 'google_sheets'
                          ? 'Menampilkan data terbaru langsung dari Google Sheets.'
                          : sheetsBanner || 'Belum terhubung ke Google Sheets.'}
                      </span>
                    </div>
                    {dataSource !== 'google_sheets' && (
                      <button
                        type="button"
                        onClick={() => setTab('setup')}
                        className="font-bold underline shrink-0 cursor-pointer"
                      >
                        Hubungkan Google Sheets
                      </button>
                    )}
                  </div>

                  {/* KPI Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="rounded-2xl border-2 border-slate-900 bg-white p-4">
                      <div className="text-xs font-bold text-slate-500">Jumlah Siswa Bermain</div>
                      <div className="font-display text-3xl font-bold text-slate-900 font-mono-num mt-1">
                        {stats.count}
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-slate-900 bg-sky-50 p-4">
                      <div className="text-xs font-bold text-slate-600">Rata-Rata Nilai Kelas</div>
                      <div className="font-display text-3xl font-bold text-sky-900 font-mono-num mt-1">
                        {stats.avg}
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-slate-900 bg-emerald-50 p-4">
                      <div className="text-xs font-bold text-slate-600">Nilai Tertinggi</div>
                      <div className="font-display text-3xl font-bold text-emerald-800 font-mono-num mt-1">
                        {stats.max}
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-slate-900 bg-amber-50 p-4">
                      <div className="text-xs font-bold text-slate-600">Nilai Terendah</div>
                      <div className="font-display text-3xl font-bold text-amber-900 font-mono-num mt-1">
                        {stats.min}
                      </div>
                    </div>
                  </div>

                  {/* Chart + Need Guidance Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Grafik Hasil Belajar */}
                    <div className="lg:col-span-7 rounded-2xl border-2 border-slate-900 bg-white p-4 space-y-3">
                      <h3 className="font-display text-lg font-bold text-slate-900">Grafik Hasil Belajar Siswa</h3>
                      <div className="grid grid-cols-4 gap-3 items-end h-36 pt-4">
                        {[
                          { label: 'Sangat Baik', sub: '90-100', val: stats.dist[0], color: 'bg-emerald-500' },
                          { label: 'Baik', sub: '80-89', val: stats.dist[1], color: 'bg-sky-500' },
                          { label: 'Cukup', sub: '70-79', val: stats.dist[2], color: 'bg-amber-400' },
                          { label: 'Perlu Bimbingan', sub: '<70', val: stats.dist[3], color: 'bg-red-500' },
                        ].map((bar) => (
                          <div key={bar.label} className="flex flex-col items-center h-full justify-end gap-1">
                            <span className="text-xs font-bold font-mono-num text-slate-800">{bar.val}</span>
                            <div className="w-full max-w-[56px] bg-slate-100 rounded-t-xl border border-slate-300 h-20 flex items-end overflow-hidden">
                              <div
                                className={`w-full ${bar.color} transition-all duration-300`}
                                style={{ height: `${Math.round((bar.val / maxDist) * 100)}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-bold text-slate-800 text-center leading-tight">
                              {bar.label}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono-num">{bar.sub}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rekap Siswa Perlu Bimbingan */}
                    <div className="lg:col-span-5 rounded-2xl border-2 border-slate-900 bg-red-50 p-4 space-y-2.5">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        Siswa Perlu Bimbingan (&lt; 70)
                      </h3>
                      {stats.needGuidance.length === 0 ? (
                        <p className="text-sm text-slate-700">
                          Belum ada siswa dengan nilai di bawah 70 pada filter saat ini.
                        </p>
                      ) : (
                        <ul className="space-y-1.5 max-h-36 overflow-y-auto text-sm">
                          {stats.needGuidance.map((s) => (
                            <li
                              key={s.submissionId}
                              className="flex items-center justify-between bg-white border border-red-300 rounded-xl px-3 py-1.5"
                            >
                              <span className="font-semibold text-slate-900">
                                {s.studentName} ({s.studentClass})
                              </span>
                              <span className="font-mono-num font-bold text-red-700">{s.finalScore}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama siswa..."
                        className="w-full rounded-xl border-2 border-slate-900 bg-white pl-10 pr-4 py-2 text-sm font-medium text-slate-900"
                      />
                    </div>

                    <select
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                      aria-label="Filter Kelas"
                      className="rounded-xl border-2 border-slate-900 bg-white px-4 py-2 text-sm font-semibold text-slate-900"
                    >
                      <option value="ALL">Semua Kelas</option>
                      {uniqueClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          Kelas {cls}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Student Table */}
                  <div className="rounded-2xl border-2 border-slate-900 bg-white overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-900 text-xs font-bold text-slate-700">
                          <th className="py-3 px-4">Nama Siswa</th>
                          <th className="py-3 px-3">Kelas</th>
                          <th className="py-3 px-3 text-right">Nilai</th>
                          <th className="py-3 px-3 text-right">Benar</th>
                          <th className="py-3 px-3 text-right">Salah</th>
                          <th className="py-3 px-3">Predikat</th>
                          <th className="py-3 px-3 text-right">Waktu</th>
                          <th className="py-3 px-4">Tanggal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRecords.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-slate-500">
                              Belum ada data nilai siswa yang cocok.
                            </td>
                          </tr>
                        ) : (
                          filteredRecords.map((r) => (
                            <tr key={r.submissionId} className="border-b border-slate-200 hover:bg-sky-50/50">
                              <td className="py-2.5 px-4 font-semibold text-slate-900">{r.studentName}</td>
                              <td className="py-2.5 px-3 text-slate-700">{r.studentClass}</td>
                              <td className="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900">
                                {r.finalScore}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono-num text-emerald-700">
                                {r.correctCount}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono-num text-red-700">
                                {r.wrongCount}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-slate-800">{r.predicate}</td>
                              <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                                {r.playDurationSec} dtk
                              </td>
                              <td className="py-2.5 px-4 text-xs font-mono-num text-slate-600">
                                {new Date(r.submittedAt).toLocaleString('id-ID', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                /* Tab 2: Google Sheets & Apps Script Configuration */
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveSettings}
                    className="rounded-2xl border-2 border-slate-900 bg-white p-5 space-y-4"
                  >
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      1. URL Web App Google Apps Script (Sudah Terhubung Otomatis)
                    </h3>
                    <p className="text-sm text-slate-700">
                      URL Google Apps Script utama sudah tertanam permanen dan langsung aktif untuk seluruh siswa
                      maupun Dashboard Guru. Anda hanya perlu mengubahnya jika membuat deployment Web App baru.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="url"
                        value={appsScriptUrl}
                        onChange={(e) => setAppsScriptUrl(e.target.value)}
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className="flex-1 rounded-xl border-2 border-slate-900 px-4 py-2.5 text-sm font-mono text-slate-900"
                      />
                      <button
                        type="submit"
                        className="cartoon-btn-sm bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-display font-bold px-6 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-pointer"
                      >
                        Simpan URL
                      </button>
                    </div>
                    {urlSavedMsg && <p className="text-xs font-bold text-emerald-700">{urlSavedMsg}</p>}
                    {urlErrorMsg && <p className="text-xs font-bold text-red-700">{urlErrorMsg}</p>}
                  </form>

                  <div className="rounded-2xl border-2 border-slate-900 bg-amber-50 p-5 space-y-3">
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      2. Petunjuk Pemasangan Google Sheets
                    </h3>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800">
                      <li>Buat file Google Sheets baru di Google Drive Anda.</li>
                      <li>
                        Klik menu <strong>Ekstensi (Extensions) → Apps Script</strong>.
                      </li>
                      <li>Hapus kode bawaan, lalu salin dan tempel seluruh kode Apps Script di bawah ini.</li>
                      <li>
                        Klik <strong>Terapkan (Deploy) → Deployment baru (New deployment) → Jenis: Aplikasi Web</strong>.
                      </li>
                      <li>
                        Pada bagian <em>Yang memiliki akses (Who has access)</em> pilih{' '}
                        <strong>Siapa saja (Anyone)</strong>, lalu klik <strong>Terapkan</strong> dan izinkan akses.
                      </li>
                      <li>Salin URL Web App yang muncul dan tempelkan pada kolom nomor 1 di atas.</li>
                    </ol>
                  </div>

                  <div className="rounded-2xl border-2 border-slate-900 bg-slate-900 text-slate-100 overflow-hidden">
                    <div className="px-4 py-3 bg-slate-800 flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-bold text-amber-300">
                        Kode Google Apps Script (Code.gs)
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCode ? 'Tersalin!' : 'Salin Kode'}</span>
                      </button>
                    </div>
                    <pre className="p-4 text-xs font-mono overflow-x-auto max-h-72 leading-relaxed">
                      {APPS_SCRIPT_CODE}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
