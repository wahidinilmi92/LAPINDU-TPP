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
                    className="w-full rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-sky-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-sky-100">
                <Calendar className="w-5 h-5 text-sky-600" />
                <h2 className="text-lg font-semibold text-sky-950">Input Kegiatan / Kunjungan Lapangan</h2>
              </div>

              <form onSubmit={handleAddActivity} className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
                <input
                  type="date"
                  value={newActivity.tanggal}
                  onChange={(e) => setNewActivity({ ...newActivity, tanggal: e.target.value })}
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newActivity.lokasi}
                  onChange={(e) => setNewActivity({ ...newActivity, lokasi: e.target.value })}
                  placeholder="Lokasi / Desa"
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newActivity.uraian}
                  onChange={(e) => setNewActivity({ ...newActivity, uraian: e.target.value })}
                  placeholder="Uraian kegiatan..."
                  className="md:col-span-2 rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  max="24"
                  step="0.5"
                  value={newActivity.jamKerja}
                  onChange={(e) => setNewActivity({ ...newActivity, jamKerja: e.target.value })}
                  placeholder="Jam"
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-medium px-4 py-2 text-sm transition"
                >
                  <Plus className="w-4 h-4" /> Tambah
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-sky-100/80 text-sky-950 border-b border-sky-200">
                      <th className="py-2 px-3">Tanggal</th>
                      <th className="py-2 px-3">Lokasi / Desa</th>
                      <th className="py-2 px-3">Uraian Kegiatan</th>
                      <th className="py-2 px-3">Jam</th>
                      <th className="py-2 px-3">Sumber</th>
                      <th className="py-2 px-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activities.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-6 text-center text-slate-500">
                          Belum ada data kegiatan. Unggah PDF DRP di tab 1 atau tambah manual di atas.
                        </td>
                      </tr>
                    ) : (
                      activities.map((item) => (
                        <tr key={item.id} className="border-b border-sky-100 hover:bg-sky-50/60">
                          <td className="py-2 px-3 whitespace-nowrap">{item.tanggal}</td>
                          <td className="py-2 px-3">{item.lokasi || '-'}</td>
                          <td className="py-2 px-3">{item.uraian}</td>
                          <td className="py-2 px-3">{item.jamKerja} jam</td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded-full text-xs bg-sky-100 text-sky-800">
                              {item.sumber}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => setActivities((prev) => prev.filter((a) => a.id !== item.id))}
                              className="text-rose-600 hover:text-rose-800 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-sky-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-sky-100">
                <ClipboardList className="w-5 h-5 text-sky-600" />
                <h2 className="text-lg font-semibold text-sky-950">Input Rencana Kerja Bulan Selanjutnya</h2>
              </div>

              <form onSubmit={handleAddPlan} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
                <select
                  value={newPlan.mingguKe}
                  onChange={(e) => setNewPlan({ ...newPlan, mingguKe: e.target.value })}
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                >
                  <option value="Minggu 1">Minggu 1</option>
                  <option value="Minggu 2">Minggu 2</option>
                  <option value="Minggu 3">Minggu 3</option>
                  <option value="Minggu 4">Minggu 4</option>
                </select>
                <input
                  type="text"
                  value={newPlan.lokasi}
                  onChange={(e) => setNewPlan({ ...newPlan, lokasi: e.target.value })}
                  placeholder="Desa / Sasaran"
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newPlan.agenda}
                  onChange={(e) => setNewPlan({ ...newPlan, agenda: e.target.value })}
                  placeholder="Agenda rencana kerja..."
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newPlan.targetOutput}
                  onChange={(e) => setNewPlan({ ...newPlan, targetOutput: e.target.value })}
                  placeholder="Target output"
                  className="rounded-lg border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-medium px-4 py-2 text-sm transition"
                >
                  <Plus className="w-4 h-4" /> Tambah Rencana
                </button>
              </form>

              <ul className="divide-y divide-sky-100 text-sm">
                {rencanaKerja.map((plan) => (
                  <li key={plan.id} className="py-2 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-sky-900">{plan.mingguKe}</span> •{' '}
                      <span className="text-sky-700">{plan.lokasi || '-'}</span>: {plan.agenda}{' '}
                      <span className="text-slate-500">({plan.targetOutput})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRencanaKerja((prev) => prev.filter((p) => p.id !== plan.id))}
                      className="text-rose-600 hover:text-rose-800 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'generate-pdf' && (
          <div className="bg-white border border-sky-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-sky-600" />
              <h2 className="text-lg font-semibold text-sky-950">
                Generate Laporan dari PDF (Daily Report / DRP TPP)
              </h2>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Unggah file PDF hasil unduhan <strong>Laporan Harian TPP dari DRP</strong> untuk mengekstrak tanggal, desa/lokasi, dan uraian kegiatan secara otomatis.
            </p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-sky-300 bg-sky-50/70 hover:bg-sky-100/60 rounded-xl p-8 cursor-pointer transition">
              <FileUp className="w-10 h-10 text-sky-500 mb-2" />
              <span className="text-sm font-medium text-sky-900">
                {pdfFileName ? `File terpilih: ${pdfFileName}` : 'Klik untuk memilih file PDF Laporan Harian DRP'}
              </span>
              <span className="text-xs text-sky-700 mt-1">Format: .pdf (berbasis teks dari DRP)</span>
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
            </label>

            {pdfLoading && <p className="mt-4 text-sm text-sky-700 font-medium">Memproses file PDF DRP...</p>}

            {pdfError && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pdfError}</span>
              </div>
            )}

            {pdfPreview.length > 0 && (
              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Ditemukan {pdfPreview.length} baris kegiatan</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => applyPdfData('append')}
                      className="rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
                    >
                      Gabungkan ke Laporan ({activities.length} data saat ini)
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPdfData('replace')}
                      className="rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-sm font-medium px-4 py-2 transition"
                    >
                      Ganti Semua Data
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto border border-sky-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-sky-100 text-sky-950 border-b border-sky-200">
                        <th className="py-2 px-3">Tanggal</th>
                        <th className="py-2 px-3">Lokasi</th>
                        <th className="py-2 px-3">Uraian Kegiatan</th>
                        <th className="py-2 px-3">Jam</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pdfPreview.map((row) => (
                        <tr key={row.id} className="border-b border-sky-100">
                          <td className="py-2 px-3 whitespace-nowrap">{row.tanggal}</td>
                          <td className="py-2 px-3">{row.lokasi || '-'}</td>
                          <td className="py-2 px-3">{row.uraian}</td>
                          <td className="py-2 px-3">{row.jamKerja} jam</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'kunjungan' && (
          <div>
            <div className="no-print flex items-center justify-between bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-semibold text-sky-950">Laporan Kunjungan Lapangan</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
              >
                <Printer className="w-4 h-4" /> Cetak Dokumen
              </button>
            </div>
            <div className="print-sheet bg-white border border-sky-200 rounded-xl p-8 font-serif text-slate-900 shadow-sm">
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-5">
                <h2 className="text-lg font-bold uppercase">Laporan Kunjungan Lapangan Pendamping Desa</h2>
                <p className="text-sm">Periode: {periode || '.............................'}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-5">
                <div><strong>Nama:</strong> {identitas.nama || '.................................'}</div>
                <div><strong>Kecamatan:</strong> {identitas.kecamatan || '.................................'}</div>
                <div><strong>Jabatan:</strong> {identitas.jabatan || '.................................'}</div>
                <div><strong>Kabupaten:</strong> {identitas.kabupaten || '.................................'}</div>
              </div>
              <table className="w-full border-collapse border border-slate-800 text-xs">
                <thead>
                  <tr className="bg-sky-50">
                    <th className="border border-slate-800 p-2 w-10">No</th>
                    <th className="border border-slate-800 p-2 w-28">Tanggal</th>
                    <th className="border border-slate-800 p-2 w-36">Lokasi / Desa</th>
                    <th className="border border-slate-800 p-2">Uraian Kegiatan Kunjungan Lapangan</th>
                    <th className="border border-slate-800 p-2 w-40">Output / Hasil</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">Belum ada data kunjungan lapangan.</td>
                    </tr>
                  ) : (
                    activities.map((act, idx) => (
                      <tr key={act.id}>
                        <td className="border border-slate-800 p-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-800 p-2">{act.tanggal}</td>
                        <td className="border border-slate-800 p-2">{act.lokasi || '-'}</td>
                        <td className="border border-slate-800 p-2">{act.uraian}</td>
                        <td className="border border-slate-800 p-2">{act.output || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'cover' && (
          <div>
            <div className="no-print flex items-center justify-between bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-semibold text-sky-950">Cetak Cover Laporan Bulanan</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
              >
                <Printer className="w-4 h-4" /> Cetak Cover
              </button>
            </div>
            <div className="print-sheet bg-white border-2 border-sky-300 rounded-xl p-10 font-serif text-slate-900 shadow-sm min-h-[520px] flex flex-col justify-between text-center">
              <div className="border-b border-sky-200 pb-4">
                <p className="text-sm font-bold tracking-wide uppercase text-sky-900">Laporan Bulanan Pendamping Desa</p>
                <p className="text-xs uppercase mt-1">
                  Kecamatan {identitas.kecamatan || '...........................'} • Kabupaten {identitas.kabupaten || '...........................'}
                </p>
              </div>
              <div className="my-8 space-y-3">
                <div className="inline-block bg-sky-100 text-sky-900 text-xs font-semibold px-4 py-1 rounded-full">
                  PERIODE LAPORAN: {periode ? periode.toUpperCase() : '....................'}
                </div>
                <h2 className="text-2xl font-bold uppercase leading-snug">
                  Rekapitulasi Kinerja, Kunjungan Lapangan, LWK & Rencana Kerja Bulanan
                </h2>
                <p className="text-sm text-slate-700">Provinsi {identitas.provinsi || '...........................'}</p>
              </div>
              <div className="border-t border-sky-200 pt-6 text-sm space-y-1">
                <p className="text-xs uppercase text-slate-600">Disusun Oleh:</p>
                <p className="text-base font-bold underline">{identitas.nama || '........................................'}</p>
                <p>{identitas.jabatan || '........................................'}</p>
                {identitas.nomorId && <p className="text-xs">ID / NIP: {identitas.nomorId}</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pengesahan' && (
          <div>
            <div className="no-print flex items-center justify-between bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-semibold text-sky-950">Bukti Pengesahan Kunjungan Lapangan</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
              >
                <Printer className="w-4 h-4" /> Cetak Dokumen
              </button>
            </div>
            <div className="print-sheet bg-white border border-sky-200 rounded-xl p-8 font-serif text-slate-900 shadow-sm">
              <h2 className="text-lg font-bold text-center uppercase underline mb-4">
                Bukti Pengesahan Kunjungan Lapangan
              </h2>
              <p className="text-sm mb-4 leading-relaxed">
                Menerangkan bahwa pelaksana tugas <strong>{identitas.nama || '...........................'}</strong> ({identitas.jabatan || '...........................'}) telah melaksanakan kunjungan lapangan sebanyak <strong>{activities.length}</strong> kegiatan pada periode <strong>{periode || '...........................'}</strong> di wilayah Kecamatan <strong>{identitas.kecamatan || '...........................'}</strong>.
              </p>
              <table className="w-full border-collapse border border-slate-800 text-xs mb-8">
                <thead>
                  <tr className="bg-sky-50">
                    <th className="border border-slate-800 p-2 w-10">No</th>
                    <th className="border border-slate-800 p-2 w-28">Tanggal</th>
                    <th className="border border-slate-800 p-2">Lokasi / Desa</th>
                    <th className="border border-slate-800 p-2">Kegiatan</th>
                    <th className="border border-slate-800 p-2 w-32">Paraf / Pengesahan</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">Belum ada data kunjungan untuk disahkan.</td>
                    </tr>
                  ) : (
                    activities.map((act, idx) => (
                      <tr key={act.id}>
                        <td className="border border-slate-800 p-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-800 p-2">{act.tanggal}</td>
                        <td className="border border-slate-800 p-2">{act.lokasi || '-'}</td>
                        <td className="border border-slate-800 p-2">{act.uraian}</td>
                        <td className="border border-slate-800 p-2 text-center text-slate-400">...............</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div className="grid grid-cols-2 gap-8 text-sm text-center mt-6">
                <div>
                  <p>Mengetahui / Mengesahkan,</p>
                  <p className="mb-16">{identitas.namaPengesah || 'Pejabat / Pihak Pengesah'}</p>
                  <p className="font-bold underline">{identitas.namaPengesah || '........................................'}</p>
                </div>
                <div>
                  <p>{identitas.kecamatan || '.....................'}, {periode || '.....................'}</p>
                  <p className="mb-16">Pelaksana,</p>
                  <p className="font-bold underline">{identitas.nama || '........................................'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rencana' && (
          <div>
            <div className="no-print flex items-center justify-between bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-semibold text-sky-950">Rencana Kerja Bulan Selanjutnya</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
              >
                <Printer className="w-4 h-4" /> Cetak Dokumen
              </button>
            </div>
            <div className="print-sheet bg-white border border-sky-200 rounded-xl p-8 font-serif text-slate-900 shadow-sm">
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-5">
                <h2 className="text-lg font-bold uppercase">Rencana Kerja Bulan Selanjutnya</h2>
                <p className="text-sm">{identitas.nama || '...........................'} • {identitas.kecamatan || '...........................'}</p>
              </div>
              <table className="w-full border-collapse border border-slate-800 text-xs">
                <thead>
                  <tr className="bg-sky-50">
                    <th className="border border-slate-800 p-2 w-10">No</th>
                    <th className="border border-slate-800 p-2 w-28">Waktu / Minggu</th>
                    <th className="border border-slate-800 p-2 w-36">Lokasi / Desa</th>
                    <th className="border border-slate-800 p-2">Agenda Rencana Kerja</th>
                    <th className="border border-slate-800 p-2 w-40">Target Output</th>
                  </tr>
                </thead>
                <tbody>
                  {rencanaKerja.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">Belum ada rencana kerja. Tambahkan di tab Input Data.</td>
                    </tr>
                  ) : (
                    rencanaKerja.map((plan, idx) => (
                      <tr key={plan.id}>
                        <td className="border border-slate-800 p-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-800 p-2">{plan.mingguKe}</td>
                        <td className="border border-slate-800 p-2">{plan.lokasi || '-'}</td>
                        <td className="border border-slate-800 p-2">{plan.agenda}</td>
                        <td className="border border-slate-800 p-2">{plan.targetOutput}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'lwk' && (
          <div>
            <div className="no-print flex items-center justify-between bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-3 mb-4">
              <span className="text-sm font-semibold text-sky-950">Lembar Waktu Kerja Individu / LWK</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium px-4 py-2 transition"
              >
                <Printer className="w-4 h-4" /> Cetak LWK
              </button>
            </div>
            <div className="print-sheet bg-white border border-sky-200 rounded-xl p-8 font-serif text-slate-900 shadow-sm">
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
                <h2 className="text-lg font-bold uppercase">Lembar Waktu Kerja Individu (LWK)</h2>
                <p className="text-sm">Periode: {periode || '.............................'}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div><strong>Nama Individu:</strong> {identitas.nama || '.................................'}</div>
                <div><strong>ID / NIP:</strong> {identitas.nomorId || '.................................'}</div>
                <div><strong>Jabatan:</strong> {identitas.jabatan || '.................................'}</div>
                <div><strong>Total Jam Kerja:</strong> {totalJam} Jam</div>
              </div>
              <table className="w-full border-collapse border border-slate-800 text-xs">
                <thead>
                  <tr className="bg-sky-50">
                    <th className="border border-slate-800 p-2 w-10">No</th>
                    <th className="border border-slate-800 p-2 w-28">Tanggal</th>
                    <th className="border border-slate-800 p-2 w-36">Lokasi</th>
                    <th className="border border-slate-800 p-2">Aktivitas Kerja</th>
                    <th className="border border-slate-800 p-2 w-20 text-center">Jam</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">Belum ada catatan Lembar Waktu Kerja.</td>
                    </tr>
                  ) : (
                    activities.map((act, idx) => (
                      <tr key={act.id}>
                        <td className="border border-slate-800 p-2 text-center">{idx + 1}</td>
                        <td className="border border-slate-800 p-2">{act.tanggal}</td>
                        <td className="border border-slate-800 p-2">{act.lokasi || '-'}</td>
                        <td className="border border-slate-800 p-2">{act.uraian}</td>
                        <td className="border border-slate-800 p-2 text-center">{act.jamKerja}</td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-sky-50 font-bold">
                    <td colSpan="4" className="border border-slate-800 p-2 text-right">Total Jam Kerja Bulanan</td>
                    <td className="border border-slate-800 p-2 text-center">{totalJam} Jam</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
