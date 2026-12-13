// ... existing code ...
const PDF_TEMPLATE_CONFIG = {
  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',
  // Aktifkan DEBUG_COORDS = true hanya saat ingin melihat titik koordinat & grid di atas PDF asli
  DEBUG_COORDS: false,
  // Koordinat (x, yFromTop dalam satuan points dari tepi kiri & atas halaman PDF asli A4 ~595x842)
  // Dikalibrasi berdasarkan hasil pratinjau formulir PDF asli Dayah Pesantren Lubada Al-Ikhlas
  COORDS: {
    checkSantriBaru: { x: 256, yFromTop: 196 },
    checkPindahan:   { x: 382, yFromTop: 196 },
    noPendaftaran:   { x: 476, yFromTop: 204 },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap:     { x: 235, yFromTop: 266 },
    checkLaki:       { x: 294, yFromTop: 288 },
    checkPerempuan:  { x: 384, yFromTop: 288 },
    ttl:             { x: 235, yFromTop: 318 },
    nisn:            { x: 235, yFromTop: 342 },
    nik:             { x: 235, yFromTop: 366 },
    noKk:            { x: 235, yFromTop: 390 },
    alamatLengkap:   { x: 235, yFromTop: 414 },
    dusunDesa:       { x: 235, yFromTop: 438 },
    kecamatanKab:    { x: 235, yFromTop: 462 },
    anakKe:          { x: 268, yFromTop: 486 },
    jumlahSaudara:   { x: 365, yFromTop: 486 },
    checkKipYa:      { x: 294, yFromTop: 508 },
    checkKipTidak:   { x: 374, yFromTop: 508 },
    asalSekolah:     { x: 235, yFromTop: 534 },
    tinggiBadan:     { x: 285, yFromTop: 558 },
    beratBadan:      { x: 415, yFromTop: 558 },

    // B. DATA ORANG TUA
    namaAyah:        { x: 235, yFromTop: 604 },
    pekerjaanAyah:   { x: 235, yFromTop: 628 },
    namaIbu:         { x: 235, yFromTop: 652 },
    pekerjaanIbu:    { x: 235, yFromTop: 676 },
    hpOrtu:          { x: 235, yFromTop: 700 },

    // C. DATA WALI
    namaWali:        { x: 235, yFromTop: 746 },
    pekerjaanWali:   { x: 235, yFromTop: 770 },
    hpWali:          { x: 235, yFromTop: 794 },

    // AREA PAS FOTO 3x4 CM (sekitar 85 x 113 pt) & TANGGAL TANDA TANGAN
    pasFotoBox:      { x: 68, yFromTop: 645, width: 85, height: 113 },
    tanggalTtd:      { x: 445, yFromTop: 655 }
  }
};
// ... existing code ...
```
```javascript:Perbaikan Format Tanggal Lahir pada Engine PDF (pdf-template.js):assets/js/pdf-template.js
// ... existing code ...
function drawVectorCheckmark(page, x, yBottom, size = 10, color = PDFLib.rgb(0.02, 0.25, 0.15)) {
  const s = size;
  // Titik kiri turun ke bawah tengah, lalu naik ke kanan atas
  page.drawLine({
    start: { x: x, y: yBottom + s * 0.45 },
    end: { x: x + s * 0.35, y: yBottom + s * 0.1 },
    thickness: 1.8,
    color
  });
  page.drawLine({
    start: { x: x + s * 0.35, y: yBottom + s * 0.1 },
    end: { x: x + s * 0.95, y: yBottom + s * 0.85 },
    thickness: 1.8,
    color
  });
}

/**
 * Merapikan format tanggal (menghindari string ISO dengan T...Z) menjadi DD-MM-YYYY
 */
function formatCleanDate(rawDate) {
  if (!rawDate) return '';
  const str = String(rawDate).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return str.split('T')[0];
}
// ... existing code ...
```
```javascript:Penerapan Format Tanggal & Koordinat Terkalibrasi (pdf-template.js):assets/js/pdf-template.js
// ... existing code ...
  // Bagian A: Data Calon Santri
  drawText(recordData.NAMA_LENGKAP, C.namaLengkap, 9.5, true);
  if (recordData.JENIS_KELAMIN === 'Perempuan') {
    drawCheck(C.checkPerempuan);
  } else if (recordData.JENIS_KELAMIN === 'Laki-laki') {
    drawCheck(C.checkLaki);
  }

  const cleanTglLahir = formatCleanDate(recordData.TANGGAL_LAHIR);
  const ttlGabung = [recordData.TEMPAT_LAHIR, cleanTglLahir].filter(Boolean).join(', ');
  drawText(ttlGabung, C.ttl);
  drawText(recordData.NISN, C.nisn);
  drawText(recordData.NIK, C.nik);
  drawText(recordData.NO_KK, C.noKk);
  drawText(recordData.ALAMAT_LENGKAP, C.alamatLengkap, 8.8);
  drawText(recordData.DUSUN_DESA, C.dusunDesa);
  drawText(recordData.KECAMATAN_KABUPATEN, C.kecamatanKab);
  drawText(recordData.ANAK_KE, C.anakKe);
  drawText(recordData.JUMLAH_SAUDARA, C.jumlahSaudara);

  if (recordData.MEMILIKI_KIP === 'Ya') {
    drawCheck(C.checkKipYa);
  } else {
    drawCheck(C.checkKipTidak);
  }

  drawText(recordData.ASAL_SEKOLAH, C.asalSekolah);
  drawText(recordData.TINGGI_BADAN, C.tinggiBadan);
  drawText(recordData.BERAT_BADAN, C.beratBadan);

  // Bagian B: Data Orang Tua
  drawText(recordData.NAMA_AYAH, C.namaAyah);
  drawText(recordData.PEKERJAAN_AYAH, C.pekerjaanAyah);
  drawText(recordData.NAMA_IBU, C.namaIbu);
  drawText(recordData.PEKERJAAN_IBU, C.pekerjaanIbu);
  drawText(recordData.HP_ORTU, C.hpOrtu);

  // Bagian C: Data Wali
  drawText(recordData.NAMA_WALI, C.namaWali);
  drawText(recordData.PEKERJAAN_WALI, C.pekerjaanWali);
  drawText(recordData.HP_WALI, C.hpWali);

  // Tanggal pada bagian tanda tangan
  const tglDaftarClean = formatCleanDate(recordData.TANGGAL_DAFTAR);
  drawText(tglDaftarClean, C.tanggalTtd);

  // Tempelkan Pas Foto 3x4 cm jika tersedia
  if (photoUrlOrDataUrl && C.pasFotoBox) {
    try {
      const imgBytes = await fetchImageBytes(photoUrlOrDataUrl);
      if (imgBytes) {
        let embeddedImage;
        if (imgBytes.mimeType && imgBytes.mimeType.includes('png')) {
          embeddedImage = await pdfDoc.embedPng(imgBytes.bytes);
        } else {
          embeddedImage = await pdfDoc.embedJpg(imgBytes.bytes);
        }

        const box = C.pasFotoBox;
        const yBottomPhoto = height - box.yFromTop - box.height;
        page.drawImage(embeddedImage, {
          x: box.x,
          y: yBottomPhoto,
          width: box.width,
          height: box.height
        });
      }
    } catch (photoErr) {
      console.warn('Pas foto gagal ditempelkan ke PDF:', photoErr.message);
    }
  }
}

/**
 * Mengambil byte gambar dari data URL (base64) atau URL eksternal
 */
async function fetchImageBytes(source) {
  if (!source) return null;
  if (String(source).startsWith('data:')) {
    const [meta, b64] = String(source).split(',');
    const mimeMatch = meta.match(/data:(.*?);base64/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, mimeType };
  }

  const resp = await fetch(source);
  if (!resp.ok) return null;
  const buf = await resp.arrayBuffer();
  const mimeType = resp.headers.get('content-type') || 'image/jpeg';
  return { bytes: new Uint8Array(buf), mimeType };
}

/**
 * Mengambil arrayBuffer file PDF template asli dengan fallback path
 */
async function loadTemplatePdfBytes() {
  const candidatePaths = [
    PDF_TEMPLATE_CONFIG.TEMPLATE_PATH,
    'assets/templates/formulir_asli.pdf',
    '/Formulir_PPDB_Lubada_Al-Ikhlas_2027-2028 (OKE).pdf'
  ];

  for (const path of candidatePaths) {
    try {
      const response = await fetch(path, { cache: 'no-store' });
      if (response.ok) {
        return await response.arrayBuffer();
      }
    } catch (_) {
      // Lanjut ke kandidat path berikutnya
    }
  }

  throw new Error(
    `File template asli (${PDF_TEMPLATE_CONFIG.TEMPLATE_PATH}) tidak dapat dimuat. Pastikan file PDF asli berada di folder /assets/templates/formulir_asli.pdf.`
  );
}

/**
 * Fungsi utama pengisian template PDF asli Dayah Pesantren Lubada Al-Ikhlas.
 * Mengembalikan { pdfBytes, blobUrl } untuk pratinjau iframe maupun unduhan file PDF.
 */
async function generateOfficialFilledPDF(recordData = null, photoUrlOrDataUrl = null) {
  if (typeof PDFLib === 'undefined') {
    throw new Error('Pustaka PDFLib belum dimuat. Periksa koneksi internet Anda.');
  }

  const existingPdfBytes = await loadTemplatePdfBytes();
  const pdfDoc = await PDFLib.PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];

  const fontRegular = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

  if (PDF_TEMPLATE_CONFIG.DEBUG_COORDS && typeof drawCalibrationGrid === 'function') {
    drawCalibrationGrid(firstPage, fontRegular);
  }

  if (recordData && typeof fillRecordOnPage === 'function') {
    await fillRecordOnPage(pdfDoc, firstPage, recordData, photoUrlOrDataUrl, fontRegular, fontBold);
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  return { pdfBytes, blobUrl };
}

// Ekspos fungsi ke scope global agar dapat diakses oleh public.js dan admin.js
window.generateOfficialFilledPDF = generateOfficialFilledPDF;
