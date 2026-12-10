pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const BULAN_INDO = {
  "01": "Januari", "1": "Januari",
  "02": "Februari", "2": "Februari",
  "03": "Maret", "3": "Maret",
  "04": "April", "4": "April",
  "05": "Mei", "5": "Mei",
  "06": "Juni", "6": "Juni",
  "07": "Juli", "7": "Juli",
  "08": "Agustus", "8": "Agustus",
  "09": "September", "9": "September",
  "10": "Oktober",
  "11": "November",
  "12": "Desember"
};

let kunjunganData = [];

const DEFAULT_NARRATIVE = {
  tujuanPengantar:
    "Kunjungan lapangan bulan November 2026 bertujuan untuk memberikan pendampingan teknis dan fasilitasi kepada pemerintah desa dalam pengelolaan administrasi, perencanaan, kelembagaan ekonomi desa, serta pembangunan desa.",
  tujuanFokus: [
    "Fasilitasi dan pendampingan penyusunan serta perbaikan Anggaran Pendapatan dan Belanja Desa Perubahan (APBDes P) Tahun Anggaran 2026.",
    "Peningkatan kapasitas sumber daya manusia desa melalui fasilitasi dan pemantauan pembelajaran mandiri eHDW Learning dan LMS untuk Kader Pembangunan Manusia (KPM) serta Tim Pelaksana P3S.",
    "Koordinasi dan fasilitasi penyusunan dokumen perencanaan desa, meliputi Rencana Pembangunan Jangka Menengah Desa (RPJM Desa), Daftar Usulan Rencana Kerja Pemerintah Desa (DU RKP Desa), dan Rencana Kerja Pemerintah Desa (RKP Desa).",
    "Pemutakhiran dan penginputan data Profil Desa serta supervisi terhadap Pendamping Lokal Desa (PLD) terkait pendataan tersebut."
  ].join("\n"),
  hasilKunjungan: [
    "Di Desa Dwipasari, telah difasilitasi rapat Badan Permusyawaratan Desa (BPD) dan Pemerintah Desa untuk kesepakatan Peraturan Desa tentang RPJM Desa. Selanjutnya, di Desa Sumber Rahayu, dilakukan fasilitasi penyusunan Perubahan APBDes Tahun Anggaran 2026.",
    "Pendampingan intensif telah diberikan untuk perbaikan hasil evaluasi APBDes Perubahan di beberapa desa, antara lain Tumih, Kolam Kiri, Kolam Kanan, Babat Raya, Roham Raya, Sidomulyo, Kolam Makmur, Simpang Jaya, dan Pinang Habang. Fasilitasi ini mencakup penyelesaian dokumen serta persiapan untuk proses posting pada aplikasi Siskeudes.",
    "Peningkatan kapasitas sumber daya manusia desa dilakukan di Desa Surya Kanta melalui pendampingan penggunaan aplikasi eHDW Learning dan fasilitasi pelatihan mandiri via LMS. Pemantauan dan fasilitasi pelatihan mandiri juga dilaksanakan di Desa Sumber Rahayu, Tumih, dan Kolam Kiri, serta penyelesaian pelatihan eHDW dan pengumpulan sertifikat pelatihan di Desa Kolam Kanan.",
    "Fasilitasi penyusunan dokumen DU RKP Desa telah dilaksanakan di Desa Roham Raya, diikuti dengan koordinasi penyusunan RKP Desa dan DU RKP Desa di Desa Sidomulyo serta kelengkapan checklist RKP Desa di Desa Kolam Makmur. Selain itu, pendampingan pengumpulan data dan supervisi penginputan Profil Desa telah dilakukan di Roham Raya, Sidomulyo, Tumih, Kolam Makmur, dan Simpang Jaya, serta koordinasi dan monitoring Koperasi Desa Merah Putih (KDMP) bersama Dinas Koperasi di Desa Pinang Habang."
  ].join("\n"),
  tindakLanjut: [
    "Memastikan seluruh desa menuntaskan proses posting Anggaran Pendapatan dan Belanja Desa Perubahan (APBDes P) pada aplikasi Siskeudes sesuai jadwal yang telah ditetapkan.",
    "Melakukan pemantauan berkelanjutan terhadap progres dan implementasi pembelajaran mandiri eHDW Learning serta LMS oleh kader desa dan Tim Pelaksana P3S.",
    "Mendorong percepatan penginputan data dan verifikasi kelengkapan Profil Desa oleh Pendamping Lokal Desa (PLD) dan pemerintah desa.",
    "Menganalisis hasil evaluasi APBDes P untuk merumuskan strategi pendampingan yang lebih efektif dalam perencanaan anggaran desa tahun berikutnya."
  ].join("\n"),
  rekomendasi: [
    "Pemerintah desa diharapkan lebih cermat dalam proses penyusunan dan perubahan APBDes, serta memperhatikan hasil evaluasi untuk perbaikan berkelanjutan dan akuntabilitas.",
    "Meningkatkan partisipasi aktif kader desa dan perangkat desa dalam pembelajaran mandiri melalui platform eHDW Learning dan LMS untuk peningkatan kapasitas sumber daya manusia desa.",
    "Memastikan kelengkapan dan akurasi data Profil Desa serta dokumen perencanaan desa lainnya sebagai dasar pengambilan kebijakan yang tepat dan terarah.",
    "Mengoptimalkan koordinasi internal pemerintah desa dan Badan Permusyawaratan Desa (BPD) dalam setiap tahapan perencanaan, pelaksanaan, dan pertanggungjawaban kegiatan desa, termasuk dalam pengembangan BUMDes."
  ].join("\n")
};

function setDefaultNarrative() {
  const fields = {
    tujuanPengantar: DEFAULT_NARRATIVE.tujuanPengantar,
    tujuanFokus: DEFAULT_NARRATIVE.tujuanFokus,
    hasilKunjungan: DEFAULT_NARRATIVE.hasilKunjungan,
    tindakLanjut: DEFAULT_NARRATIVE.tindakLanjut,
    rekomendasi: DEFAULT_NARRATIVE.rekomendasi
  };

  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
}

function setStatus(text, type = "info") {
  const el = document.getElementById("statusMsg");
  if (!el) return;
  el.textContent = text;
  el.style.background = type === "error" ? "#fef2f2" : "#eff6ff";
  el.style.color = type === "error" ? "#b91c1c" : "#1d4ed8";
}

function saveIdentity() {
  const payload = {
    nik: document.getElementById("nik")?.value.trim() || "",
    nama: document.getElementById("nama")?.value.trim() || "",
    kecamatan: document.getElementById("kecamatan")?.value.trim() || "",
    kabupaten: document.getElementById("kabupaten")?.value.trim() || "",
    provinsi: document.getElementById("provinsi")?.value.trim() || "",
    posisi: document.getElementById("posisi")?.value.trim() || "",
    jabatan: document.getElementById("jabatan")?.value.trim() || "",
    namaTtd: document.getElementById("namaTtd")?.value.trim() || ""
  };
  localStorage.setItem("lapindu_identitas_v1", JSON.stringify(payload));
  setStatus("Identitas pendamping berhasil disimpan di browser ini.", "info");
}

function loadSavedIdentity() {
  const raw = localStorage.getItem("lapindu_identitas_v1");
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    const mapIds = ["nik", "nama", "kecamatan", "kabupaten", "provinsi", "posisi", "jabatan", "namaTtd"];
    mapIds.forEach((key) => {
      const el = document.getElementById(key);
      if (el && data[key]) el.value = data[key];
    });
  } catch (e) {
    console.warn("Gagal memuat identitas tersimpan:", e);
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&")
    .replace(/"/g, """)
    .replace(/</g, "<")
    .replace(/>/g, ">");
}

function renderTable() {
  const tbody = document.getElementById("kunlapBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  kunjunganData.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="text" value="Hari ke ${index + 1}" readonly /></td>
      <td><input type="text" class="inp-tgl" data-idx="${index}" value="${escapeHtml(item.tanggal)}" /></td>
      <td><input type="text" class="inp-kec" data-idx="${index}" value="${escapeHtml(item.kecamatan)}" /></td>
      <td><input type="text" class="inp-desa" data-idx="${index}" value="${escapeHtml(item.desa)}" /></td>
      <td><button type="button" class="btn btn-danger" data-del="${index}">Hapus</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".inp-tgl").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.idx);
      if (kunjunganData[idx]) kunjunganData[idx].tanggal = e.target.value;
    });
  });

  tbody.querySelectorAll(".inp-kec").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.idx);
      if (kunjunganData[idx]) kunjunganData[idx].kecamatan = e.target.value;
    });
  });

  tbody.querySelectorAll(".inp-desa").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.idx);
      if (kunjunganData[idx]) kunjunganData[idx].desa = e.target.value;
    });
  });

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = Number(e.target.dataset.del);
      kunjunganData.splice(idx, 1);
      renderTable();
    });
  });

  const totalEl = document.getElementById("totalHariDisplay");
  if (totalEl) totalEl.textContent = `${kunjunganData.length} Hari`;
}

function addEmptyRow() {
  const kecDefault = (document.getElementById("kecamatan")?.value.trim() || "WANARAYA").toUpperCase();
  kunjunganData.push({
    tanggal: "",
    kecamatan: kecDefault,
    desa: "",
    deskripsi: ""
  });
  renderTable();
}

function formatTanggalIndo(ddmmyy) {
  const parts = ddmmyy.split("/");
  if (parts.length !== 3) return ddmmyy;
  const day = parts[0].padStart(2, "0");
  const monthName = BULAN_INDO[parts[1]] || parts[1];
  const yearFull = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
  return `${day} ${monthName} ${yearFull}`;
}

async function handleParsePdf() {
  const fileInput = document.getElementById("pdfInput");
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) {
    setStatus("Silakan pilih file PDF DRP terlebih dahulu.", "error");
    return;
  }

  setStatus("Membaca dan mengekstrak teks PDF DRP...", "info");

  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const textContent = await page.getTextContent();
      const pageLines = [];
      let currentY = null;
      let buffer = [];

      const sorted = [...textContent.items].sort((a, b) => {
        const yDiff = Math.abs(b.transform[5] - a.transform[5]);
        if (yDiff > 4) return b.transform[5] - a.transform[5];
        return a.transform[4] - b.transform[4];
      });

      for (const item of sorted) {
        const y = Math.round(item.transform[5] / 4) * 4;
        if (currentY !== null && Math.abs(y - currentY) > 4) {
          pageLines.push(buffer.join(" ").replace(/\s+/g, " ").trim());
          buffer = [];
        }
        currentY = y;
        if (item.str && item.str.trim()) buffer.push(item.str.trim());
      }
      if (buffer.length) pageLines.push(buffer.join(" ").replace(/\s+/g, " ").trim());
      fullText += pageLines.join("\n") + "\n";
    }

    parseDrpText(fullText);
  } catch (err) {
    console.error(err);
    setStatus("Gagal membaca file PDF. Pastikan PDF DRP tidak terenkripsi/rusak.", "error");
  }
}

function parseDrpText(rawText) {
  const normalized = rawText.replace(/\u00A0/g, " ");

  const periodeMatch = normalized.match(/Periode:\s*([A-Za-z]+\s+\d{4})/i);
  let monthTitle = "November";
  let yearStr = "2026";
  if (periodeMatch) {
    const parts = periodeMatch[1].trim().split(/\s+/);
    monthTitle = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
    yearStr = parts[1] || "2026";

    const periodeEl = document.getElementById("periodeLabel");
    if (periodeEl) periodeEl.value = `${monthTitle.toUpperCase()} TAHUN ${yearStr}`;

    const kec = document.getElementById("kecamatan")?.value.trim() || "Wanaraya";
    const monthNum = Object.keys(BULAN_INDO).find(
      (k) => BULAN_INDO[k].toLowerCase() === monthTitle.toLowerCase()
    ) || "11";
    const lastDay = new Date(Number(yearStr), Number(monthNum), 0).getDate();
    const ttdEl = document.getElementById("tanggalTtd");
    if (ttdEl) ttdEl.value = `${kec}, ${lastDay} ${monthTitle} ${yearStr}`;
  }

  const namaMatch = normalized.match(/Nama:\s*([^\n]+)/i);
  if (namaMatch) {
    const cleanName = namaMatch[1].replace(/,\s*S\.?Pd\.?/i, "").trim();
    if (cleanName) {
      const namaEl = document.getElementById("nama");
      const namaTtdEl = document.getElementById("namaTtd");
      if (namaEl) namaEl.value = cleanName;
      if (namaTtdEl) namaTtdEl.value = cleanName;
    }
  }

  const nikMatch = normalized.match(/N[IΙ]K:\s*(\d{10,20})/i);
  if (nikMatch && document.getElementById("nik")) {
    document.getElementById("nik").value = nikMatch[1];
  }

  const kunlapSectionMatch = normalized.match(
    /DAFTAR LAPORAN KUNJUNGAN LAPANGAN([\s\S]*?)(?:Total Laporan Kunjungan Lapangan|DATA CUTI\/IZIN|$)/i
  );

  const extracted = [];
  if (kunlapSectionMatch) {
    const block = kunlapSectionMatch[1];
    const entryRegex =
      /(?:^|\n)(\d{1,2})\s+(\d{2}\/\d{2}\/\d{2,4})\s+([\s\S]*?)(?=(?:\n\d{1,2}\s+\d{2}\/\d{2}\/\d{2,4}\s+)|$)/g;

    let m;
    while ((m = entryRegex.exec(block)) !== null) {
      const tglFormatted = formatTanggalIndo(m[2].trim());
      const body = m[3].replace(/\s+/g, " ").trim();

      const locMatch = body.match(
        /Lokasi:\s*([^/]+)\/([^/]+)\/([^/\s]+)\s*\/\s*([A-Z0-9\s]+?)(?=\s+[A-Z][a-z]+|\s+Kunjungan)/i
      );
      const kecFallback = (document.getElementById("kecamatan")?.value.trim() || "WANARAYA").toUpperCase();
      const kecVal = locMatch ? locMatch[3].trim().toUpperCase() : kecFallback;
      const desaVal = locMatch ? locMatch[4].replace(/\s+/g, " ").trim().toUpperCase() : "";

      const descMatch = body.match(/Deskripsi kegiatan:\s*\(Kunjungan Lapangan\)\s*(.+)$/i);
      const descVal = descMatch ? descMatch[1].trim() : body;

      extracted.push({
        tanggal: tglFormatted,
        kecamatan: kecVal,
        desa: desaVal,
        deskripsi: descVal
      });
    }
  }

  kunjunganData = extracted;
  renderTable();

  const tujuanEl = document.getElementById("tujuanPengantar");
  if (tujuanEl) {
    tujuanEl.value = `Kunjungan lapangan bulan ${monthTitle} ${yearStr} bertujuan untuk memberikan pendampingan teknis dan fasilitasi kepada pemerintah desa dalam pengelolaan administrasi, perencanaan, kelembagaan ekonomi desa, serta pembangunan desa.`;
  }

  if (extracted.length > 0) {
    setStatus(
      `Berhasil mengekstrak ${extracted.length} hari kunjungan lapangan untuk periode ${monthTitle} ${yearStr}. Silakan periksa tabel & narasi sebelum mengunduh Word.`,
      "info"
    );
  } else {
    setStatus(
      "PDF terbaca, namun daftar kunjungan lapangan tidak terdeteksi otomatis. Anda dapat menambah baris kunjungan secara manual.",
      "error"
    );
  }
}

function getLines(textareaId) {
  const el = document.getElementById(textareaId);
  if (!el) return [];
  return el.value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

async function generateDocx() {
  if (!window.docx || !window.saveAs) {
    setStatus("Pustaka Word belum termuat. Periksa koneksi internet lalu tekan Ctrl + F5.", "error");
    return;
  }

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    AlignmentType,
    BorderStyle,
    convertMillimetersToTwip
  } = window.docx;

  const nik = document.getElementById("nik")?.value.trim() || "";
  const nama = document.getElementById("nama")?.value.trim() || "";
  const kecamatan = document.getElementById("kecamatan")?.value.trim() || "";
  const kabupaten = document.getElementById("kabupaten")?.value.trim() || "";
  const provinsi = document.getElementById("provinsi")?.value.trim() || "";
  const posisi = document.getElementById("posisi")?.value.trim() || "";
  const jabatan = document.getElementById("jabatan")?.value.trim() || "";
  const periodeLabel = (document.getElementById("periodeLabel")?.value.trim() || "NOVEMBER TAHUN 2026").toUpperCase();
  const tanggalTtd = document.getElementById("tanggalTtd")?.value.trim() || "";
  const namaTtd = document.getElementById("namaTtd")?.value.trim() || nama;

  const tujuanPengantar = document.getElementById("tujuanPengantar")?.value.trim() || "";
  const tujuanFokusLines = getLines("tujuanFokus");
  const hasilLines = getLines("hasilKunjungan");
  const tindakLanjutLines = getLines("tindakLanjut");
  const rekomendasiLines = getLines("rekomendasi");

  const rowsDom = document.querySelectorAll("#kunlapBody tr");
  const finalKunlap = Array.from(rowsDom).map((tr, idx) => ({
    hariKe: `Hari ke ${idx + 1}`,
    tanggal: tr.querySelector(".inp-tgl")?.value.trim() || "",
    kecamatan: tr.querySelector(".inp-kec")?.value.trim() || "",
    desa: tr.querySelector(".inp-desa")?.value.trim() || ""
  }));

  const fontName = "Bookman Old Style";
  const bodySize = 22;
  const titleSize = 24;

  const makeRun = (text, opts = {}) =>
    new TextRun({
      text,
      font: fontName,
      size: opts.size || bodySize,
      bold: Boolean(opts.bold),
      italics: Boolean(opts.italic)
    });

  const makePara = (children, opts = {}) =>
    new Paragraph({
      children: Array.isArray(children) ? children : [makeRun(children, opts)],
      alignment: opts.alignment || AlignmentType.JUSTIFIED,
      indent: opts.indentLeft ? { left: opts.indentLeft } : undefined,
      spacing: { after: opts.after !== undefined ? opts.after : 100 }
    });

  const makeNumberedItems = (lines, startNum = 1) =>
    lines.map((line, i) =>
      makePara([makeRun(`${startNum + i}.\t${line}`)], {
        indentLeft: 720,
        after: 80
      })
    );

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
    left: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
    right: { style: BorderStyle.SINGLE, size: 6, color: "000000" }
  };

  const colWidths = [1600, 2600, 2400, 3100];

  const headerRow1 = new TableRow({
    children: [
      new TableCell({
        width: { size: colWidths[0], type: WidthType.DXA },
        rowSpan: 2,
        borders: cellBorder,
        children: [makePara([makeRun("Hari Ke", { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      }),
      new TableCell({
        width: { size: colWidths[1], type: WidthType.DXA },
        rowSpan: 2,
        borders: cellBorder,
        children: [makePara([makeRun("Waktu (Tgl/Bln/Thn)", { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      }),
      new TableCell({
        width: { size: colWidths[2] + colWidths[3], type: WidthType.DXA },
        columnSpan: 2,
        borders: cellBorder,
        children: [makePara([makeRun("Lokasi Kunjungan", { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      })
    ]
  });

  const headerRow2 = new TableRow({
    children: [
      new TableCell({
        width: { size: colWidths[2], type: WidthType.DXA },
        borders: cellBorder,
        children: [makePara([makeRun("Kecamatan", { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      }),
      new TableCell({
        width: { size: colWidths[3], type: WidthType.DXA },
        borders: cellBorder,
        children: [makePara([makeRun("Desa", { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      })
    ]
  });

  const colNumRow = new TableRow({
    children: ["1", "2", "3", "4"].map((num, idx) =>
      new TableCell({
        width: { size: colWidths[idx], type: WidthType.DXA },
        borders: cellBorder,
        children: [makePara([makeRun(num, { bold: true })], { alignment: AlignmentType.CENTER, after: 40 })]
      })
    )
  });

  const dataRows = finalKunlap.map((item) =>
    new TableRow({
      children: [
        new TableCell({
          width: { size: colWidths[0], type: WidthType.DXA },
          borders: cellBorder,
          children: [makePara(item.hariKe, { alignment: AlignmentType.LEFT, after: 40 })]
        }),
        new TableCell({
          width: { size: colWidths[1], type: WidthType.DXA },
          borders: cellBorder,
          children: [makePara(item.tanggal, { alignment: AlignmentType.LEFT, after: 40 })]
        }),
        new TableCell({
          width: { size: colWidths[2], type: WidthType.DXA },
          borders: cellBorder,
          children: [makePara(item.kecamatan, { alignment: AlignmentType.LEFT, after: 40 })]
        }),
        new TableCell({
          width: { size: colWidths[3], type: WidthType.DXA },
          borders: cellBorder,
          children: [makePara(item.desa, { alignment: AlignmentType.LEFT, after: 40 })]
        })
      ]
    })
  );

  const monthClean = periodeLabel
    .replace(/TAHUN.*$/i, "")
    .trim()
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
  const yearClean = periodeLabel.match(/\d{4}/)?.[0] || "2026";
  const totalText = `Total Hari Kunjungan Lapangan Bulan ${monthClean} Tahun ${yearClean}  : ${finalKunlap.length} Hari`;

  const totalRow = new TableRow({
    children: [
      new TableCell({
        width: { size: colWidths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
        columnSpan: 4,
        borders: cellBorder,
        children: [makePara([makeRun(totalText, { bold: true })], { alignment: AlignmentType.LEFT, after: 40 })]
      })
    ]
  });

  const kunlapTable = new Table({
    width: { size: colWidths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    rows: [headerRow1, headerRow2, colNumRow, ...dataRows, totalRow]
  });

  const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: "auto" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
    right: { style: BorderStyle.NONE, size: 0, color: "auto" }
  };

  const ttdTable = new Table({
    width: { size: 9700, type: WidthType.DXA },
    rows: [
      new TableRow({
        children: [
          new TableCell({ width: { size: 4850, type: WidthType.DXA }, borders: noBorder, children: [makePara("")] }),
          new TableCell({
            width: { size: 4850, type: WidthType.DXA },
            borders: noBorder,
            children: [makePara(tanggalTtd, { alignment: AlignmentType.LEFT, after: 60 })]
          })
        ]
      }),
      new TableRow({
        children: [
          new TableCell({ width: { size: 4850, type: WidthType.DXA }, borders: noBorder, children: [makePara("")] }),
          new TableCell({
            width: { size: 4850, type: WidthType.DXA },
            borders: noBorder,
            children: [
              makePara("Penyusun Laporan,", { alignment: AlignmentType.LEFT, after: 720 }),
              makePara(`(${namaTtd})`, { alignment: AlignmentType.LEFT, after: 0 })
            ]
          })
        ]
      })
    ]
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: convertMillimetersToTwip(210), height: convertMillimetersToTwip(297) },
            margin: {
              top: convertMillimetersToTwip(12.7),
              bottom: convertMillimetersToTwip(12.7),
              left: convertMillimetersToTwip(12.7),
              right: convertMillimetersToTwip(12.7)
            }
          }
        },
        children: [
          makePara([makeRun("LAPORAN KUNJUNGAN LAPANGAN BULANAN", { bold: true, size: titleSize })], {
            alignment: AlignmentType.CENTER,
            after: 40
          }),
          makePara([makeRun("PENDAMPING DESA", { bold: true, size: titleSize })], {
            alignment: AlignmentType.CENTER,
            after: 40
          }),
          makePara([makeRun(`BULAN ${periodeLabel}`, { bold: true, size: titleSize })], {
            alignment: AlignmentType.CENTER,
            after: 180
          }),

          makePara([makeRun("1.\tIdentitas", { bold: true })], { indentLeft: 360, after: 60 }),
          makePara([makeRun(`NIK\t\t\t: ${nik}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Nama Lengkap\t: ${nama}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Kecamatan\t\t: ${kecamatan}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Kabupaten/Kota\t: ${kabupaten}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Provinsi\t\t: ${provinsi}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Posisi\t\t\t: ${posisi}`)], { indentLeft: 720, after: 40 }),
          makePara([makeRun(`Jabatan\t\t: ${jabatan}`)], { indentLeft: 720, after: 140 }),

          makePara([makeRun("2.\tWaktu Pelaksanaan Kunjungan Lapangan", { bold: true })], { indentLeft: 360, after: 100 }),
          kunlapTable,
          makePara("", { after: 120 }),

          makePara([makeRun("3.\tTujuan Kunjungan Lapangan", { bold: true })], { indentLeft: 360, after: 60 }),
          makePara(tujuanPengantar, { indentLeft: 720, after: 60 }),
          makePara("Kegiatan difokuskan pada:", { indentLeft: 720, after: 60 }),
          ...makeNumberedItems(tujuanFokusLines, 1),
          makePara("", { after: 80 }),

          makePara([makeRun("4.\tHasil Kunjungan Lapangan", { bold: true })], { indentLeft: 360, after: 60 }),
          ...makeNumberedItems(hasilLines, 1),
          makePara("", { after: 80 }),

          makePara([makeRun("5.\tLangkah Tindak Lanjut Penanganan Masalah", { bold: true })], { indentLeft: 360, after: 60 }),
          ...makeNumberedItems(tindakLanjutLines, 1),
          makePara("", { after: 80 }),

          makePara([makeRun("6.\tRekomendasi", { bold: true })], { indentLeft: 360, after: 60 }),
          ...makeNumberedItems(rekomendasiLines, 1),
          makePara("", { after: 140 }),

          ttdTable
        ]
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const safePeriod = periodeLabel.replace(/[^A-Za-z0-9_-]+/g, "_");
  saveAs(blob, `LAPORAN_KUNJUNGAN_LAPANGAN_BULANAN_${safePeriod}.docx`);
  setStatus("File Word (.docx) berhasil dibuat dan diunduh!", "info");
}

function initApp() {
  loadSavedIdentity();
  setDefaultNarrative();
  renderTable();

  document.getElementById("btnSaveIdentity")?.addEventListener("click", saveIdentity);
  document.getElementById("btnAddRow")?.addEventListener("click", addEmptyRow);
  document.getElementById("btnParsePdf")?.addEventListener("click", handleParsePdf);
  document.getElementById("btnDownloadDocx")?.addEventListener("click", generateDocx);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
