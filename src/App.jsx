import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  FileUp,
  MapPin,
  FileText,
  FileCheck2,
  CalendarRange,
  Clock,
  SlidersHorizontal,
  Printer,
  Plus,
  Trash2,
  Cloud,
  CloudOff,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Calendar,
  ClipboardList,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const STORAGE_KEY = 'laporan_bulanan_pd_v1';
const CLOUD_DOC_ID = 'default_laporan_bulanan';

const INITIAL_IDENTITAS = {
  nama: '',
  jabatan: '',
  nomorId: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  bulan: '12',
  tahun: '2026',
  namaPengesah: '',
  daftarDesaText: '',
};

const BULAN_LABEL = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember',
};

const MONTH_MAP = {
  januari: '01', jan: '01', februari: '02', feb: '02', maret: '03', mar: '03',
  april: '04', apr: '04', mei: '05', juni: '06', jun: '06', juli: '07', jul: '07',
  agustus: '08', agu: '08', agt: '08', september: '09', sep: '09', sept: '09',
  oktober: '10', okt: '10', november: '11', nov: '11', desember: '12', des: '12',
};

const TABS = [
  { id: 'input-data', label: 'Input Data', icon: SlidersHorizontal },
  { id: 'generate-pdf', label: '1. Generate dari PDF', icon: FileUp },
  { id: 'kunjungan', label: '2. Kunjungan Lapangan', icon: MapPin },
  { id: 'cover', label: '3. Cetak Cover', icon: FileText },
  { id: 'pengesahan', label: '4. Bukti Pengesahan', icon: FileCheck2 },
  { id: 'rencana', label: '5. Rencana Kerja', icon: CalendarRange },
  { id: 'lwk', label: '6. Lembar Waktu Kerja (LWK)', icon: Clock },
];

function normalizeDateToken(rawText, fallbackYear, fallbackMonth) {
  const slashMatch = rawText.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (slashMatch) {
    return `${slashMatch[3]}-${slashMatch[2].padStart(2, '0')}-${slashMatch[1].padStart(2, '0')}`;
  }
  const indoMatch = rawText.match(
    /\b(\d{1,2})\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+(\d{4})\b/i
  );
  if (indoMatch) {
    const m = MONTH_MAP[indoMatch[2].toLowerCase()] || fallbackMonth || '01';
    return `${indoMatch[3]}-${m}-${indoMatch[1].padStart(2, '0')}`;
  }
  return '';
}

function extractDesaOrLokasi(line, daftarDesa = []) {
  for (const desa of daftarDesa) {
    const clean = desa.trim();
    if (clean && new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(line)) {
      return clean;
    }
  }
  const match = line.match(/\b(?:Desa|Kelurahan|Kecamatan|Balai Desa|Kantor Desa)\s+[A-Z][a-zA-Z0-9\s-]{1,30}/);
  return match ? match[0].trim() : '';
}

function extractJamKerja(line) {
  const jamMatch = line.match(/\b(\d+(?:[.,]\d+)?)\s*(?:jam|jp|jpl)\b/i);
  if (jamMatch) {
    const val = parseFloat(jamMatch[1].replace(',', '.'));
    if (!Number.isNaN(val) && val > 0 && val <= 24) return val;
  }
  return 8;
}

async function parseDrpPdf(file, options = {}) {
  const { fallbackYear = '2026', fallbackMonth = '12', daftarDesa = [] } = options;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const lines = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const rowMap = new Map();
    for (const item of textContent.items) {
      if (!item.str || !item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 4) * 4;
      const x = item.transform[4];
      if (!rowMap.has(y)) rowMap.set(y, []);
      rowMap.get(y).push({ x, str: item.str.trim() });
    }
    const sortedRows = Array.from(rowMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items.sort((a, b) => a.x - b.x).map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim()
      )
      .filter(Boolean);
    lines.push(...sortedRows);
  }

  const activities = [];
  let current = null;
  const datePattern =
    /(\b\d{1,2}[/-]\d{1,2}[/-]\d{4}\b|\b\d{1,2}\s+(?:januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+\d{4}\b)/i;

  for (const line of lines) {
    if (/^(halaman|page)\s+\d+/i.test(line)) continue;
    const detectedDate = normalizeDateToken(line, fallbackYear, fallbackMonth);
    const hasDateMarker = datePattern.test(line);

    if (detectedDate && (hasDateMarker || !current)) {
      if (current) activities.push(current);
      const cleanedUraian = line.replace(datePattern, '').replace(/^[\s\-–—:|/]+/, '').trim();
      current = {
        id: `${Date.now()}-${Math.random()}`,
        tanggal: detectedDate,
        lokasi: extractDesaOrLokasi(line, daftarDesa),
        uraian: cleanedUraian || line,
        output: 'Dokumen / Catatan kegiatan DRP',
        jamKerja: extractJamKerja(line),
        sumber: 'DRP PDF',
      };
    } else if (current) {
      if (!current.lokasi) {
        const loc = extractDesaOrLokasi(line, daftarDesa);
        if (loc) current.lokasi = loc;
      }
      const parsedJam = extractJamKerja(line);
      if (parsedJam !== 8) current.jamKerja = parsedJam;
      if (line.length > 2 && !/^(no\.?|tanggal|uraian|lokasi|keterangan|status)$/i.test(line)) {
        current.uraian = `${current.uraian} ${line}`.trim();
      }
    }
  }
  if (current) activities.push(current);

  if (activities.length === 0 && lines.length > 0) {
    lines.slice(0, 30).forEach((line, idx) => {
      if (line.length >= 8) {
        activities.push({
          id: `${Date.now()}-${idx}`,
          tanggal: `${fallbackYear}-${fallbackMonth}-01`,
          lokasi: extractDesaOrLokasi(line, daftarDesa),
          uraian: line,
          output: 'Terekstrak dari DRP PDF',
          jamKerja: extractJamKerja(line),
          sumber: 'DRP PDF',
        });
      }
    });
  }

  return activities;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('input-data');
  const [cloudStatus, setCloudStatus] = useState(supabase ? 'syncing' : 'offline');

  const [identitas, setIdentitas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return saved?.identitas ? { ...INITIAL_IDENTITAS, ...saved.identitas } : INITIAL_IDENTITAS;
    } catch {
      return INITIAL_IDENTITAS;
    }
  });

  const [activities, setActivities] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved?.activities) ? saved.activities : [];
    } catch {
      return [];
    }
  });

  const [rencanaKerja, setRencanaKerja] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved?.rencanaKerja) ? saved.rencanaKerja : [];
    } catch {
      return [];
    }
  });

  const [newActivity, setNewActivity] = useState({
    tanggal: '',
    lokasi: '',
    uraian: '',
    output: '',
    jamKerja: 8,
  });
  const [newPlan, setNewPlan] = useState({
    mingguKe: 'Minggu 1',
    lokasi: '',
    agenda: '',
    targetOutput: '',
  });

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [pdfPreview, setPdfPreview] = useState([]);
  const [pdfFileName, setPdfFileName] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let isMounted = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('laporan_pendamping')
          .select('*')
          .eq('id', CLOUD_DOC_ID)
          .maybeSingle();

        if (!isMounted) return;
        if (error) {
          setCloudStatus('offline');
          return;
        }
        if (data) {
          if (data.identitas) setIdentitas({ ...INITIAL_IDENTITAS, ...data.identitas });
          if (Array.isArray(data.activities)) setActivities(data.activities);
          if (Array.isArray(data.rencana_kerja)) setRencanaKerja(data.rencana_kerja);
        }
        setCloudStatus('online');
      } catch {
        if (isMounted) setCloudStatus('offline');
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ identitas, activities, rencanaKerja }));
    } catch {
      // Abaikan
    }

    if (!supabase) return;
    const timer = setTimeout(async () => {
      try {
        const { error } = await supabase.from('laporan_pendamping').upsert({
          id: CLOUD_DOC_ID,
          identitas,
          activities,
          rencana_kerja: rencanaKerja,
          updated_at: new Date().toISOString(),
        });
        setCloudStatus(error ? 'offline' : 'online');
      } catch {
        setCloudStatus('offline');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [identitas, activities, rencanaKerja]);

  const periode = `${BULAN_LABEL[identitas.bulan] || ''} ${identitas.tahun || ''}`.trim();
  const totalJam = activities.reduce((sum, item) => sum + (Number(item.jamKerja) || 0), 0);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfError('');
    setPdfFileName(file.name);
    setPdfLoading(true);
    try {
      const daftarDesa = (identitas.daftarDesaText || '').split(',').map((d) => d.trim()).filter(Boolean);
      const parsed = await parseDrpPdf(file, {
        fallbackYear: identitas.tahun || '2026',
        fallbackMonth: identitas.bulan || '12',
        daftarDesa,
      });
      setPdfPreview(parsed);
      if (parsed.length === 0) {
        setPdfError('Teks kegiatan tidak terdeteksi otomatis. Pastikan PDF DRP bukan hasil scan gambar.');
      }
    } catch (err) {
      setPdfError(`Gagal membaca PDF: ${err.message || 'Kesalahan tidak diketahui'}`);
    } finally {
      setPdfLoading(false);
    }
  };

  const applyPdfData = (mode) => {
    if (pdfPreview.length === 0) return;
    if (mode === 'replace') {
      setActivities(pdfPreview);
    } else {
      setActivities((prev) => [...prev, ...pdfPreview]);
    }
    setActiveTab('kunjungan');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newActivity.uraian.trim()) return;
    setActivities((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        tanggal: newActivity.tanggal || `${identitas.tahun || '2026'}-${identitas.bulan || '12'}-01`,
        lokasi: newActivity.lokasi.trim(),
        uraian: newActivity.uraian.trim(),
        output: newActivity.output.trim() || 'Terlaksana sesuai rencana',
        jamKerja: Number(newActivity.jamKerja) || 8,
        sumber: 'Input Manual',
      },
    ]);
    setNewActivity({ tanggal: '', lokasi: '', uraian: '', output: '', jamKerja: 8 });
  };

  const handleAddPlan = (e) => {
    e.preventDefault();
    if (!newPlan.agenda.trim()) return;
    setRencanaKerja((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        mingguKe: newPlan.mingguKe,
        lokasi: newPlan.lokasi.trim(),
        agenda: newPlan.agenda.trim(),
        targetOutput: newPlan.targetOutput.trim() || 'Terlaksana',
      },
    ]);
    setNewPlan({ mingguKe: 'Minggu 1', lokasi: '', agenda: '', targetOutput: '' });
  };

  const handleResetAll = () => {
    if (!window.confirm('Kosongkan semua identitas, kegiatan, dan rencana kerja?')) return;
    setIdentitas(INITIAL_IDENTITAS);
    setActivities([]);
    setRencanaKerja([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen bg-sky-50 text-slate-800">
      <header className="no-print bg-sky-500 text-white shadow-sm border-b border-sky-600">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-100 font-medium">
              Sistem Administrasi Pendamping Desa
            </p>
            <h1 className="text-xl font-bold">Laporan Bulanan Otomatis Pendamping Desa</h1>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                cloudStatus === 'online'
                  ? 'bg-emerald-500/20 text-white border border-emerald-200/40'
                  : 'bg-sky-600 text-sky-100 border border-sky-400/40'
              }`}
            >
              {cloudStatus === 'online' ? (
                <>
                  <Cloud className="w-3.5 h-3.5" /> Cloud Aktif
                </>
              ) : (
                <>
                  <CloudOff className="w-3.5 h-3.5" /> Lokal (Offline)
                </>
              )}
            </span>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 border border-sky-400/50 text-xs font-medium px-3 py-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Data
            </button>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto px-4 flex gap-1.5 overflow-x-auto pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'bg-sky-600/75 text-sky-50 hover:bg-sky-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'input-data' && (
          <div className="space-y-6">
            <div className="bg-white border border-sky-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-sky-100">
                <UserPlus className="w-5 h-5 text-sky-600" />
                <h2 className="text-lg font-semibold text-sky-950">Input Identitas & Periode Laporan</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { key: 'nama', label: 'Nama Pendamping Desa', placeholder: 'Isi nama lengkap' },
                  { key: 'jabatan', label: 'Jabatan / Posisi TPP', placeholder: 'Contoh: Pendamping Desa / Korcam' },
                  { key: 'nomorId', label: 'ID / NIP / Nomor Registrasi', placeholder: 'Kosongkan jika belum ada' },
                  { key: 'kecamatan', label: 'Kecamatan', placeholder: 'Isi kecamatan tugas' },
                  { key: 'kabupaten', label: 'Kabupaten / Kota', placeholder: 'Isi kabupaten/kota' },
                  { key: 'provinsi', label: 'Provinsi', placeholder: 'Isi provinsi' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-sky-900 mb-1">{field.label}</label>
                    <input
                      type="text"
                      value={identitas[field.key]}
                      onChange={(e) => setIdentitas((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-xs font-medium text-sky-900 mb-1">Bulan Laporan</label>
                  <select
                    value={identitas.bulan}
                    onChange={(e) => setIdentitas((prev) => ({ ...prev, bulan: e.target.value }))}
                    className="w-full rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    {Object.entries(BULAN_LABEL).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-sky-900 mb-1">Tahun Laporan</label>
                  <input
                    type="text"
                    value={identitas.tahun}
                    onChange={(e) => setIdentitas((prev) => ({ ...prev, tahun: e.target.value }))}
                    placeholder="2026"
                    className="w-full rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-sky-900 mb-1">Nama / Instansi Pengesah</label>
                  <input
                    type="text"
                    value={identitas.namaPengesah}
                    onChange={(e) => setIdentitas((prev) => ({ ...prev, namaPengesah: e.target.value }))}
                    placeholder="Isi pejabat / pihak pengesah"
                    className="w-full rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-sky-900 mb-1">
                    Daftar Desa Binaan (pisahkan dengan koma untuk bantu deteksi otomatis saat baca PDF DRP)
                  </label>
                  <input
                    type="text"
                    value={identitas.daftarDesaText}
                    onChange={(e) => setIdentitas((prev) => ({ ...prev, daftarDesaText: e.target.value }))}
                    placeholder="Contoh: Desa A, Desa B, Desa C"
                    className="w-full rounded-lg border border-sky-
