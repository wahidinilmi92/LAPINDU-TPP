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
  Download,
  Database,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const STORAGE_KEY = 'laporan_bulanan_pd_v2';
const CLOUD_DOC_ID = 'default_laporan_bulanan';

const INITIAL_IDENTITAS = {
  nama: '',
  jabatan: '',
  nomorId: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  bulan: '11',
  tahun: '2026',
  namaPengesah: '',
  daftarDesaText: '',
};

const INITIAL_DOKUMEN = {
  hasilKunjungan: '',
  tindakLanjut: '',
  rekomendasi: '',
};

const SAMPLE_NOV_2026 = {
  identitas: {
    nama: 'WAHIDIN ILMI, S.Pd',
    jabatan: 'Pendamping Desa / Koordinator Kecamatan',
    nomorId: '',
    kecamatan: 'WANARAYA',
    kabupaten: 'BARITO KUALA',
    provinsi: 'KALIMANTAN SELATAN',
    bulan: '11',
    tahun: '2026',
    namaPengesah: '',
    daftarDesaText:
      'Kolam Kanan, Babat Raya, Sidomulyo, Waringin Kencana, Dwipasari, Roham Raya, Tumih, Kolam Makmur, Simpang Jaya, Pinang Habang, Surya Kanta, Sumber Rahayu, Kolam Kiri',
  },
  activities: [
    {
      id: 'nov-1',
      tanggal: '2026-11-03',
      lokasi: 'Desa Dwipasari',
      uraian:
        'Koordinasi Pendampingan dan Kunjungan Lapangan bersama BPD serta Pemerintah Desa terkait kesepakatan Peraturan Desa tentang RPJM Desa dan pemantauan pembelajaran mandiri P3S.',
      output: 'Kesepakatan substansi Perdes RPJM Desa & progres P3S',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
    {
      id: 'nov-2',
      tanggal: '2026-11-04',
      lokasi: 'Desa Surya Kanta',
      uraian:
        'Peningkatan kapasitas Kader Pembangunan Manusia (KPM), pendampingan eHDW Learning dan LMS, serta fasilitasi evaluasi APBDes Perubahan dan SDGs Desa.',
      output: 'Kader KPM terlatih LMS/eHDW & draf perbaikan APBDes P',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
    {
      id: 'nov-3',
      tanggal: '2026-11-06',
      lokasi: 'Desa Sumber Rahayu',
      uraian:
        'Fasilitasi penyusunan Perubahan APBDes Tahun Anggaran 2026 serta monitoring pembelajaran mandiri oleh Tim Pelaksana P3S Desa.',
      output: 'Dokumen Perubahan APBDes terfasilitasi & laporan P3S',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
    {
      id: 'nov-4',
      tanggal: '2026-11-09',
      lokasi: 'Desa Tumih',
      uraian:
        'Fasilitasi dan monitoring progres pelatihan mandiri melalui LMS untuk P3S serta perbaikan hasil evaluasi APBDes Perubahan TA 2026.',
      output: 'Progres pelatihan LMS P3S & perbaikan evaluasi APBDes P',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
    {
      id: 'nov-5',
      tanggal: '2026-11-10',
      lokasi: 'Desa Kolam Kiri',
      uraian:
        'Koordinasi pendampingan perbaikan hasil evaluasi APBDes Perubahan TA 2026 (penyelarasan sumber dana) serta monitoring pelatihan mandiri eHDW Learning.',
      output: 'Penyelarasan sumber dana APBDes P & rekap peserta eHDW',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
    {
      id: 'nov-6',
      tanggal: '2026-11-11',
      lokasi: 'Desa Kolam Kanan',
      uraian:
        'Koordinasi pendampingan dan kunjungan lapangan perbaikan evaluasi APBDes Perubahan hasil kecamatan, persiapan posting Siskeudes, serta pengumpulan sertifikat eHDW.',
      output: 'Kesiapan posting Siskeudes & pengumpulan sertifikat pelatihan',
      jamKerja: 8,
      sumber: 'Contoh Nov 2026',
    },
  ],
  dokumen: {
    hasilKunjungan:
      'Pendampingan intensif telah diberikan dalam fasilitasi penyusunan dan perbaikan hasil evaluasi APBDes Perubahan Tahun Anggaran 2026 di beberapa desa, antara lain Surya Kanta, Sumber Rahayu, Tumih, Kolam Kiri, Kolam Kanan, Babat Raya, Roham Raya, Sidomulyo, Kolam Makmur, Simpang Jaya, dan Pinang Habang. Fasilitasi ini mencakup penyelarasan sumber dana, kelengkapan dokumen RKA, serta persiapan syarat untuk proses posting pada aplikasi Siskeudes.\n\nSelain itu, koordinasi lintas sektor dan pendampingan penguatan kapasitas kader desa, KPM, serta tim P3S telah dilakukan melalui pemanfaatan eHDW Learning dan LMS, sinkronisasi ketahanan pangan, pengembangan BUMDes, serta koordinasi pengurus Koperasi Desa Merah Putih (KDMP).',
    tindakLanjut:
      'Memastikan seluruh desa menuntaskan proses posting Anggaran Pendapatan dan Belanja Desa Perubahan (APBDes P) pada aplikasi Siskeudes sesuai jadwal yang telah ditetapkan.\nMelakukan pemantauan berkelanjutan terhadap progres dan implementasi pembelajaran mandiri eHDW Learning serta LMS oleh kader desa dan Tim Pelaksana P3S.\nMendorong percepatan penginputan data dan verifikasi kelengkapan Profil Desa oleh Pendamping Lokal Desa (PLD) dan pemerintah desa.\nMenganalisis hasil evaluasi APBDes P untuk merumuskan strategi pendampingan yang lebih efektif dalam perencanaan anggaran desa tahun berikutnya.',
    rekomendasi:
      'Pemerintah desa diharapkan lebih cermat dalam proses penyusunan dan perubahan APBDes, serta memperhatikan hasil evaluasi untuk perbaikan berkelanjutan dan akuntabilitas.\nMeningkatkan partisipasi aktif kader desa dan perangkat desa dalam pembelajaran mandiri melalui platform eHDW Learning dan LMS untuk peningkatan kapasitas sumber daya manusia desa.\nMemastikan kelengkapan dan akurasi data Profil Desa sebagai dasar perencanaan pembangunan yang tepat sasaran.',
  },
  rencanaKerja: [
    {
      id: 'plan-1',
      mingguKe: 'Minggu 1',
      lokasi: 'Desa Binaan Wanaraya',
      agenda: 'Finalisasi posting APBDes Perubahan di Siskeudes dan rekap sertifikat eHDW/LMS.',
      targetOutput: 'APBDes P terposting & rekap pelatihan lengkap',
    },
    {
      id: 'plan-2',
      mingguKe: 'Minggu 2',
      lokasi: 'Desa Binaan Wanaraya',
      agenda: 'Pendampingan penyusunan dokumen RPJM Desa / RKP Desa serta penguatan BUMDes dan KDMP.',
      targetOutput: 'Draf dokumen perencanaan & rencana usaha BUMDes/KDMP',
    },
  ],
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
  { id: 'generator-a4', label: 'Generator Laporan A4', icon: FileText },
  { id: 'input-data', label: 'Input Data', icon: SlidersHorizontal },
  { id: 'generate-pdf', label: '1. Generate dari PDF', icon: FileUp },
  { id: 'kunjungan', label: '2. Kunjungan Lapangan', icon: MapPin },
  { id: 'cover', label: '3. Cetak Cover', icon: FileText },
  { id: 'pengesahan', label: '4. Bukti Pengesahan', icon: FileCheck2 },
  { id: 'rencana', label: '5. Rencana Kerja', icon: CalendarRange },
  { id: 'lwk', label: '6. Lembar Waktu Kerja (LWK)', icon: Clock },
];

function normalizeDateToken(rawText, fallbackYear, fallbackMonth) {
  const slashMatch = rawText.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
  if (slashMatch) {
    const day = slashMatch[1].padStart(2, '0');
    const month = slashMatch[2].padStart(2, '0');
    const year = slashMatch[3].length === 2 ? `20${slashMatch[3]}` : slashMatch[3];
    return `${year}-${month}-${day}`;
  }
  const indoMatch = rawText.match(
    /\b(\d{1,2})\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+(\d{2,4})\b/i
  );
  if (indoMatch) {
    const day = indoMatch[1].padStart(2, '0');
    const month = MONTH_MAP[indoMatch[2].toLowerCase()] || fallbackMonth || '11';
    const year = indoMatch[3].length === 2 ? `20${indoMatch[3]}` : indoMatch[3];
    return `${year}-${month}-${day}`;
  }
  return '';
}

function extractDesaOrLokasi(text, daftarDesa = []) {
  for (const desa of daftarDesa) {
    const clean = desa.trim();
    if (clean && new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      return clean.toLowerCase().startsWith('desa ') ? clean : `Desa ${clean}`;
    }
  }
  const lokasiField = text.match(/Lokasi\s*:\s*([^,\n]+?)(?=\s+(?:Deskripsi|Jenis Kegiatan|No\.|Tanggal)\b|$)/i);
  if (lokasiField) {
    const parts = lokasiField[1].split('/').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  const match = text.match(/\b(?:Desa|Kelurahan|Kecamatan|Balai Desa|Kantor Desa)\s+[A-Z][a-zA-Z0-9\s-]{1,30}/);
  return match ? match[0].trim() : '';
}

function extractJamKerja(text) {
  const jamMatch = text.match(/\b(\d+(?:[.,]\d+)?)\s*(?:jam|jp|jpl)\b/i);
  if (jamMatch) {
    const val = parseFloat(jamMatch[1].replace(',', '.'));
    if (!Number.isNaN(val) && val > 0 && val <= 24) return val;
  }
  return 8;
}

function splitDrpTextIntoChunks(rawJoinedText) {
  const cleaned = rawJoinedText
    .replace(/\s+/g, ' ')
    .replace(/\b(?:Halaman|Page)\s+\d+(?:\s+dari\s+\d+)?\b/gi, ' ')
    .trim();

  // Pecah berdasarkan pola nomor urut diikuti tanggal (misal: "1 05/11/26" atau "2 03/11/26 08.00")
  const itemMatches = [
    ...cleaned.matchAll(
      /(?:^|\s)(\d{1,2})\s+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+(?:januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+\d{2,4})(?=\s|$)/gi
    ),
  ];

  if (itemMatches.length >= 2) {
    return itemMatches.map((m, idx) => {
      const start = m.index + (m[0].startsWith(' ') ? 1 : 0);
      const end = idx + 1 < itemMatches.length ? itemMatches[idx + 1].index : cleaned.length;
      return cleaned.slice(start, end).trim();
    });
  }

  // Fallback jika tidak berpola nomor + tanggal: pecah berdasarkan kemunculan tanggal
  const dateMatches = [
    ...cleaned.matchAll(
      /(\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{1,2}\s+(?:januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+\d{2,4}\b)/gi
    ),
  ];

  if (dateMatches.length >= 2) {
    return dateMatches.map((m, idx) => {
      const start = m.index;
      const end = idx + 1 < dateMatches.length ? dateMatches[idx + 1].index : cleaned.length;
      return cleaned.slice(start, end).trim();
    });
  }

  return cleaned ? [cleaned] : [];
}

async function parseDrpPdf(file, options = {}) {
  const { fallbackYear = '2026', fallbackMonth = '11', daftarDesa = [] } = options;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const allTextParts = [];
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
        items
          .sort((a, b) => a.x - b.x)
          .map((it) => it.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
      )
      .filter(Boolean);
    allTextParts.push(...sortedRows);
  }

  const joinedText = allTextParts.join(' ');
  const chunks = splitDrpTextIntoChunks(joinedText);

  const activities = chunks
    .map((chunk, idx) => {
      const detectedDate =
        normalizeDateToken(chunk, fallbackYear, fallbackMonth) ||
        `${fallbackYear}-${fallbackMonth}-01`;
      const lokasi = extractDesaOrLokasi(chunk, daftarDesa);
      const jamKerja = extractJamKerja(chunk);

      // Bersihkan prefix nomor & tanggal serta potong bagian ringkasan header di awal jika ada
      let uraian = chunk
        .replace(/^\d{1,2}\s+/, '')
        .replace(
          /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+(?:januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|agt|september|sep|sept|oktober|okt|november|nov|desember|des)\s+\d{2,4}/i,
          ''
        )
        .replace(/\b\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}\b/g, '')
        .replace(/\b\d+(?:[.,]\d+)?\s*Jam(?:,\s*\d+\s*Menit)?\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

      const isKunjungan = /\(?\s*Kunjungan Lapangan\s*\)?/i.test(chunk);

      return {
        id: `${Date.now()}-${idx}-${Math.random()}`,
        tanggal: detectedDate,
        lokasi: lokasi || '-',
        uraian: uraian || chunk,
        output: isKunjungan ? 'Kunjungan Lapangan terlaksana' : 'Aktivitas pendampingan tercatat',
        jamKerja,
        sumber: 'DRP PDF',
      };
    })
    .filter((item) => item.uraian.length >= 6);

  return {
    activities,
    rawText: joinedText,
  };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

export default function App() {
  const [activeTab, setActiveTab] = useState('generator-a4');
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

  const [dokumen, setDokumen] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return saved?.dokumen ? { ...INITIAL_DOKUMEN, ...saved.dokumen } : INITIAL_DOKUMEN;
    } catch {
      return INITIAL_DOKUMEN;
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
          if (data.identitas?._dokumen) {
            setDokumen({ ...INITIAL_DOKUMEN, ...data.identitas._dokumen });
          }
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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ identitas, activities, dokumen, rencanaKerja })
      );
    } catch {
      // Abaikan error kuota penyimpanan
    }

    if (!supabase) return;
    const timer = setTimeout(async () => {
      try {
        const { error } = await supabase.from('laporan_pendamping').upsert({
          id: CLOUD_DOC_ID,
          identitas: { ...identitas, _dokumen: dokumen },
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
  }, [identitas, activities, dokumen, rencanaKerja]);

  const periode = `${BULAN_LABEL[identitas.bulan] || ''} ${identitas.tahun || ''}`.trim();
  const totalJam = activities.reduce((sum, item) => sum + (Number(item.jamKerja) || 0), 0);

  const loadSampleNov2026 = () => {
    setIdentitas(SAMPLE_NOV_2026.identitas);
    setActivities(SAMPLE_NOV_2026.activities);
    setDokumen(SAMPLE_NOV_2026.dokumen);
    setRencanaKerja(SAMPLE_NOV_2026.rencanaKerja);
    setActiveTab('generator-a4');
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfError('');
    setPdfFileName(file.name);
    setPdfLoading(true);
    try {
      const daftarDesa = (identitas.daftarDesaText || '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean);
      const { activities: parsed, rawText } = await parseDrpPdf(file, {
        fallbackYear: identitas.tahun || '2026',
        fallbackMonth: identitas.bulan || '11',
        daftarDesa,
      });

      // Deteksi otomatis identitas dasar jika masih kosong
      const namaMatch = rawText.match(/Nama\s*:\s*([A-Z0-9.,\s]+?)(?=\s+(?:Provinsi|NIK|Kabupaten|Posisi|Kecamatan|Jabatan|Desa)\b)/i);
      const kecMatch = rawText.match(/Kecamatan\s*:\s*([A-Z\s-]+?)(?=\s+(?:Jabatan|Desa|Kabupaten|Provinsi)\b)/i);
      const kabMatch = rawText.match(/Kabupaten\/Kota\s*:\s*([A-Z\s-]+?)(?=\s+(?:Posisi|Kecamatan|Jabatan|Desa)\b)/i);
      const provMatch = rawText.match(/Provinsi\s*:\s*([A-Z\s-]+?)(?=\s+(?:NIK|Kabupaten|Kecamatan|Nama)\b)/i);

      setIdentitas((prev) => ({
        ...prev,
        nama: prev.nama || (namaMatch ? namaMatch[1].trim() : ''),
        kecamatan: prev.kecamatan || (kecMatch ? kecMatch[1].trim() : ''),
        kabupaten: prev.kabupaten || (kabMatch ? kabMatch[1].trim() : ''),
        provinsi: prev.provinsi || (provMatch ? provMatch[1].trim() : ''),
      }));

      if (parsed.length > 0 && !dokumen.hasilKunjungan.trim()) {
        const ringkasan = parsed
          .slice(0, 6)
          .map((it) => `Kegiatan tanggal ${it.tanggal} di ${it.lokasi}: ${it.uraian}.`)
          .join('\n\n');
        setDokumen((prev) => ({ ...prev, hasilKunjungan: ringkasan }));
      }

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
    setActiveTab('generator-a4');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newActivity.uraian.trim()) return;
    setActivities((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        tanggal: newActivity.tanggal || `${identitas.tahun || '2026'}-${identitas.bulan || '11'}-01`,
        lokasi: newActivity.lokasi.trim() || '-',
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
        lokasi: newPlan.lokasi.trim() || '-',
        agenda: newPlan.agenda.trim(),
        targetOutput: newPlan.targetOutput.trim() || 'Terlaksana',
      },
    ]);
    setNewPlan({ mingguKe: 'Minggu 1', lokasi: '', agenda: '', targetOutput: '' });
  };

  const handleDownloadWord = () => {
    const hasilParagraphs = (dokumen.hasilKunjungan || '')
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p style="margin:0 0 8pt 0;text-align:justify;">${escapeHtml(p)}</p>`)
      .join('');

    const tindakLanjutItems = (dokumen.tindakLanjut || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `<li style="margin-bottom:4pt;">${escapeHtml(l)}</li>`)
      .join('');

    const rekomendasiItems = (dokumen.rekomendasi || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `<li style="margin-bottom:4pt;">${escapeHtml(l)}</li>`)
      .join('');

    const rowsHtml = activities
      .map(
        (a, i) => `
        <tr>
          <td style="border:1px solid #1e293b;padding:5pt;text-align:center;">${i + 1}</td>
          <td style="border:1px solid #1e293b;padding:5pt;">${escapeHtml(a.tanggal)}</td>
          <td style="border:1px solid #1e293b;padding:5pt;">${escapeHtml(a.lokasi)}</td>
          <td style="border:1px solid #1e293b;padding:5pt;">${escapeHtml(a.uraian)}</td>
          <td style="border:1px solid #1e293b;padding:5pt;text-align:center;">${escapeHtml(a.jamKerja)} jam</td>
        </tr>`
      )
      .join('');

    const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>Laporan Kunjungan Lapangan TPP</title>
<style>
  body { font-family: "Times New Roman", Times, serif; font-size: 11pt; color: #0f172a; line-height: 1.45; }
  h1 { font-size: 14pt; text-align: center; margin: 0 0 4pt 0; text-transform: uppercase; }
  h2 { font-size: 11.5pt; margin: 12pt 0 6pt 0; border-bottom: 1px solid #94a3b8; padding-bottom: 2pt; }
  table { width: 100%; border-collapse: collapse; margin-top: 6pt; font-size: 10pt; }
  th { background: #e0f2fe; border: 1px solid #1e293b; padding: 5pt; }
</style>
</head>
<body>
  <h1>Laporan Kunjungan Lapangan Pendamping Desa (TPP)</h1>
  <p style="text-align:center;margin:0 0 12pt 0;">Periode: <strong>${escapeHtml(periode || '-')}</strong> • Kecamatan <strong>${escapeHtml(identitas.kecamatan || '-')}</strong>, Kab. <strong>${escapeHtml(identitas.kabupaten || '-')}</strong></p>
  <p><strong>Nama:</strong> ${escapeHtml(identitas.nama || '-')}  |  <strong>Jabatan:</strong> ${escapeHtml(identitas.jabatan || '-')}</p>

  <h2>A. Rekapitulasi Aktivitas & Kunjungan Lapangan</h2>
  <table>
    <thead>
      <tr>
        <th style="width:32pt;">No</th>
        <th style="width:70pt;">Tanggal</th>
        <th style="width:90pt;">Lokasi</th>
        <th>Uraian Kegiatan</th>
        <th style="width:52pt;">Durasi</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || '<tr><td colspan="5" style="border:1px solid #1e293b;padding:8pt;text-align:center;">Belum ada data kegiatan.</td></tr>'}
    </tbody>
  </table>

  <h2>B. Hasil Kunjungan Lapangan</h2>
  ${hasilParagraphs || '<p>-</p>'}

  <h2>C. Langkah Tindak Lanjut Penanganan Masalah</h2>
  ${tindakLanjutItems ? `<ul>${tindakLanjutItems}</ul>` : '<p>-</p>'}

  <h2>D. Rekomendasi</h2>
  ${rekomendasiItems ? `<ul>${rekomendasiItems}</ul>` : '<p>-</p>'}
</body>
</html>`;

    const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slugPeriode = (periode || 'Laporan').replace(/\s+/g, '_');
    link.href = url;
    link.download = `Laporan_Kunjungan_Lapangan_TPP_${slugPeriode}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetAll = () => {
    if (!window.confirm('Kosongkan semua identitas, kegiatan, dan rencana kerja?')) return;
    setIdentitas(INITIAL_IDENTITAS);
    setActivities([]);
    setDokumen(INITIAL_DOKUMEN);
    setRencanaKerja([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const hasilParagraphsList = (dokumen.hasilKunjungan || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tindakLanjutList = (dokumen.tindakLanjut || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rekomendasiList = (dokumen.rekomendasi || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-sky-50 text-slate-800">
      <header className="no-print bg-sky-500 text-white shadow-sm border-b border-sky-600">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-100 font-medium">
              Generator Laporan Kunjungan Lapangan & Administrasi TPP
            </p>
            <h1 className="text-lg sm:text-xl font-bold">
              Laporan Bulanan Otomatis Pendamping Desa
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadSampleNov2026}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-100 hover:bg-white text-sky-950 text-xs font-semibold px-3 py-1.5 shadow-sm transition"
            >
              <Database className="w-3.5 h-3.5 text-sky-600" /> Muat Contoh Data (Nov 2026)
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 border border-sky-400/50 text-white text-xs font-semibold px-3 py-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Word (.doc)
            </button>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                cloudStatus === 'online'
                  ? 'bg-emerald-500/25 text-white border border-emerald-200/40'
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
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-sky-900 shadow-sm'
                    : 'bg-sky-600/80 text-sky-50 hover:bg-sky-600'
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
        {activeTab === 'generator-a4' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="no-print lg:col-span-5 space-y-4">
              <div className="bg-white border border-sky-200 rounded-xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-sky-100 pb-2">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-sky-950">
                    A. Identitas & Sumber PDF DRP
                  </h2>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-medium px-3 py-1.5 cursor-pointer transition">
                    <FileUp className="w-3.5 h-3.5" /> Unggah PDF DRP
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {pdfLoading && (
                  <p className="text-xs text-sky-700 font-medium">Mengekstrak data PDF DRP...</p>
                )}
                {pdfError && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
                    {pdfError}
                  </p>
                )}
                {pdfPreview.length > 0 && (
                  <div className="flex items-center justify-between bg-sky-50 border border-sky-200 rounded-lg p-2.5 text-xs">
                    <span className="font-medium text-sky-900">
                      {pdfPreview.length} item terdeteksi dari {pdfFileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyPdfData('replace')}
                      className="rounded bg-sky-500 hover:bg-sky-600 text-white font-semibold px-2.5 py-1"
                    >
                      Terapkan ke Laporan
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Nama</label>
                    <input
                      type="text"
                      value={identitas.nama}
                      onChange={(e) => setIdentitas({ ...identitas, nama: e.target.value })}
                      placeholder="Nama Pendamping"
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Jabatan</label>
                    <input
                      type="text"
                      value={identitas.jabatan}
                      onChange={(e) => setIdentitas({ ...identitas, jabatan: e.target.value })}
                      placeholder="Pendamping Desa"
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Kecamatan</label>
                    <input
                      type="text"
                      value={identitas.kecamatan}
                      onChange={(e) => setIdentitas({ ...identitas, kecamatan: e.target.value })}
                      placeholder="Kecamatan"
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Kabupaten</label>
                    <input
                      type="text"
                      value={identitas.kabupaten}
                      onChange={(e) => setIdentitas({ ...identitas, kabupaten: e.target.value })}
                      placeholder="Kabupaten"
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Bulan</label>
                    <select
                      value={identitas.bulan}
                      onChange={(e) => setIdentitas({ ...identitas, bulan: e.target.value })}
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(BULAN_LABEL).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-sky-900 mb-1">Tahun</label>
                    <input
                      type="text"
                      value={identitas.tahun}
                      onChange={(e) => setIdentitas({ ...identitas, tahun: e.target.value })}
                      placeholder="2026"
                      className="w-full rounded-lg border border-sky-200 bg-sky-50/40 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-sky-200 rounded-xl p-4 shadow-sm space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wide text-sky-950">
                  B. Hasil Kunjungan Lapangan
                </label>
                <p className="text-[11px] text-slate-500">
                  Pisahkan setiap paragraf dengan baris kosong (Enter 2x):
                </p>
                <textarea
                  rows={5}
                  value={dokumen.hasilKunjungan}
                  onChange={(e) => setDokumen({ ...dokumen, hasilKunjungan: e.target.value })}
                  placeholder="Tuliskan ringkasan hasil kunjungan lapangan..."
                  className="w-full rounded-lg border border-sky-200 bg-sky-50/40 p-2.5 text-xs leading-relaxed focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="bg-white border border-sky-200 rounded-xl p-4 shadow-sm space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wide text-sky-950">
                  C. Langkah Tindak Lanjut Penanganan Masalah
                </label>
                <p className="text-[11px] text-slate-500">1 baris = 1 poin tindak lanjut:</p>
                <textarea
                  rows={4}
                  value={dokumen.tindakLanjut}
                  onChange={(e) => setDokumen({ ...dokumen, tindakLanjut: e.target.value })}
                  placeholder="Tuliskan poin tindak lanjut per baris..."
                  className="w-full rounded-lg border border-sky-200 bg-sky-50/40 p-2.5 text-xs leading-relaxed focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="bg-white border border-sky-200 rounded-xl p-4 shadow-sm space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wide text-sky-950">
                  D. Rekomendasi
                </label>
                <p className="text-[11px] text-slate-500">1 baris = 1 poin rekomendasi:</p>
                <textarea
                  rows={4}
                  value={dokumen.rekomendasi}
                  onChange={(e) => setDokumen({ ...dokumen, rekomendasi: e.target.value })}
                  placeholder="Tuliskan poin rekomendasi per baris..."
                  className="w-full rounded-lg border border-sky-200 bg-sky-50/40 p-2.5 text-xs leading-relaxed focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-sky-100/80 border border-sky-200 rounded-lg px-4 py-2.5 mb-3">
                <span className="text-xs font-bold uppercase tracking-wide text-sky-950">
                  Pratinjau Dokumen Standar A4
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadWord}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Simpan sebagai .doc
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-medium px-3 py-1.5 transition"
                  >
                    <Printer className="w-3.5 h-3.5" /> Cetak A4
                  </button>
                </div>
              </div>

              <div className="print-sheet bg-white border border-sky-200 rounded-xl p-7 sm:p-9 font-serif text-slate-900 shadow-sm space-y-5">
                <div className="text-center border-b-2 border-slate-800 pb-3">
                  <h2 className="text-base sm:text-lg font-bold uppercase">
                    Laporan Kunjungan Lapangan Pendamping Desa
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                    Periode: <strong>{periode || '....................'}</strong> • Kecamatan{' '}
                    <strong>{identitas.kecamatan || '....................'}</strong>, Kab.{' '}
                    <strong>{identitas.kabupaten || '....................'}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs bg-sky-50/60 border border-sky-100 rounded-lg p-3">
                  <div>
                    <strong>Nama:</strong> {identitas.nama || '................................'}
                  </div>
                  <div>
                    <strong>Jabatan:</strong> {identitas.jabatan || '................................'}
                  </div>
                  <div>
                    <strong>Jumlah Kegiatan:</strong> {activities.length} kegiatan
                  </div>
                  <div>
                    <strong>Total Jam Kerja:</strong> {totalJam} jam
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase border-b border-slate-300 pb-1 mb-2">
                    A. Rekapitulasi Aktivitas & Kunjungan Lapangan
                  </h3>
                  <table className="w-full border-collapse border border-slate-800 text-xs">
                    <thead>
                      <tr className="bg-sky-50">
                        <th className="border border-slate-800 p-1.5 w-9">No</th>
                        <th className="border border-slate-800 p-1.5 w-24">Tanggal</th>
                        <th className="border border-slate-800 p-1.5 w-32">Lokasi</th>
                        <th className="border border-slate-800 p-1.5">Uraian Kegiatan</th>
                        <th className="border border-slate-800 p-1.5 w-16 text-center">Jam</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="border border-slate-800 p-3 text-center text-slate-500">
                            Klik “Muat Contoh Data (Nov 2026)” atau unggah PDF DRP untuk mengisi tabel.
                          </td>
                        </tr>
                      ) : (
                        activities.map((act, idx) => (
                          <tr key={act.id}>
                            <td className="border border-slate-800 p-1.5 text-center">{idx + 1}</td>
                            <td className="border border-slate-800 p-1.5 whitespace-nowrap">{act.tanggal}</td>
                            <td className="border border-slate-800 p-1.5">{act.lokasi}</td>
                            <td className="border border-slate-800 p-1.5">{act.uraian}</td>
                            <td className="border border-slate-800 p-1.5 text-center">{act.jamKerja}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase border-b border-slate-300 pb-1 mb-2">
                    B. Hasil Kunjungan Lapangan
                  </h3>
                  {hasilParagraphsList.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Belum ada uraian hasil kunjungan lapangan.</p>
                  ) : (
                    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-justify">
                      {hasilParagraphsList.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase border-b border-slate-300 pb-1 mb-2">
                    C. Langkah Tindak Lanjut Penanganan Masalah
                  </h3>
                  {tindakLanjutList.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Belum ada langkah tindak lanjut.</p>
                  ) : (
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm leading-relaxed">
                      {tindakLanjutList.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase border-b border-slate-300 pb-1 mb-2">
                    D. Rekomendasi
                  </h3>
                  {rekomendasiList.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Belum ada rekomendasi.</p>
                  ) : (
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm leading-relaxed">
                      {rekomendasiList.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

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
                      <option key={val} value={val}>
                        {label}
                      </option>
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
              Unggah file PDF hasil unduhan <strong>Laporan Harian TPP dari DRP</strong> untuk mengekstrak tanggal, desa/lokasi, dan uraian kegiatan per item secara otomatis.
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
                <div>
                  <strong>Nama:</strong> {identitas.nama || '.................................'}
                </div>
                <div>
                  <strong>Kecamatan:</strong> {identitas.kecamatan || '.................................'}
                </div>
                <div>
                  <strong>Jabatan:</strong> {identitas.jabatan || '.................................'}
                </div>
                <div>
                  <strong>Kabupaten:</strong> {identitas.kabupaten || '.................................'}
                </div>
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
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">
                        Belum ada data kunjungan lapangan.
                      </td>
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
                <p className="text-sm font-bold tracking-wide uppercase text-sky-900">
                  Laporan Bulanan Pendamping Desa
                </p>
                <p className="text-xs uppercase mt-1">
                  Kecamatan {identitas.kecamatan || '...........................'} • Kabupaten{' '}
                  {identitas.kabupaten || '...........................'}
                </p>
              </div>
              <div className="my-8 space-y-3">
                <div className="inline-block bg-sky-100 text-sky-900 text-xs font-semibold px-4 py-1 rounded-full">
                  PERIODE LAPORAN: {periode ? periode.toUpperCase() : '....................'}
                </div>
                <h2 className="text-2xl font-bold uppercase leading-snug">
                  Rekapitulasi Kinerja, Kunjungan Lapangan, LWK & Rencana Kerja Bulanan
                </h2>
                <p className="text-sm text-slate-700">
                  Provinsi {identitas.provinsi || '...........................'}
                </p>
              </div>
              <div className="border-t border-sky-200 pt-6 text-sm space-y-1">
                <p className="text-xs uppercase text-slate-600">Disusun Oleh:</p>
                <p className="text-base font-bold underline">
                  {identitas.nama || '........................................'}
                </p>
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
                Menerangkan bahwa pelaksana tugas <strong>{identitas.nama || '...........................'}</strong> (
                {identitas.jabatan || '...........................'}) telah melaksanakan kunjungan lapangan sebanyak{' '}
                <strong>{activities.length}</strong> kegiatan pada periode{' '}
                <strong>{periode || '...........................'}</strong> di wilayah Kecamatan{' '}
                <strong>{identitas.kecamatan || '...........................'}</strong>.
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
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">
                        Belum ada data kunjungan untuk disahkan.
                      </td>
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
                  <p className="font-bold underline">
                    {identitas.namaPengesah || '........................................'}
                  </p>
                </div>
                <div>
                  <p>
                    {identitas.kecamatan || '.....................'}, {periode || '.....................'}
                  </p>
                  <p className="mb-16">Pelaksana,</p>
                  <p className="font-bold underline">
                    {identitas.nama || '........................................'}
                  </p>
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
                <p className="text-sm">
                  {identitas.nama || '...........................'} •{' '}
                  {identitas.kecamatan || '...........................'}
                </p>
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
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">
                        Belum ada rencana kerja. Tambahkan di tab Input Data.
                      </td>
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
                <div>
                  <strong>Nama Individu:</strong> {identitas.nama || '.................................'}
                </div>
                <div>
                  <strong>ID / NIP:</strong> {identitas.nomorId || '.................................'}
                </div>
                <div>
                  <strong>Jabatan:</strong> {identitas.jabatan || '.................................'}
                </div>
                <div>
                  <strong>Total Jam Kerja:</strong> {totalJam} Jam
                </div>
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
                      <td colSpan="5" className="border border-slate-800 p-4 text-center">
                        Belum ada catatan Lembar Waktu Kerja.
                      </td>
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
                    <td colSpan="4" className="border border-slate-800 p-2 text-right">
                      Total Jam Kerja Bulanan
                    </td>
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
