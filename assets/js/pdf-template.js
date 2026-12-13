/**
 * ENGINE PENGISIAN TEMPLATE PDF ASLI DAYAH PESANTREN LUBADA AL-IKHLAS 2027/2028
 * Menggunakan pustaka PDFLib (pdf-lib) untuk menulis data isian, tanda centang vektor,
 * dan pas foto 3x4 cm tepat di atas file PDF template asli tanpa mengubah tata letak asli.
 */

const PDF_TEMPLATE_CONFIG = {
  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',
  // Ukuran referensi acuan koordinat (diperbarui otomatis saat menganalisis ukuran halaman PDF asli)
  BASE_WIDTH: 595.28,
  BASE_HEIGHT: 841.89,
  // Aktifkan DEBUG_COORDS = true hanya saat ingin melihat titik koordinat & grid di atas PDF asli
  DEBUG_COORDS: false,
  // Koordinat (x, yFromTop dalam satuan points dari tepi kiri & atas halaman PDF asli) + batas lebar teks (maxWidth)
  COORDS: {
    checkSantriBaru: { x: 256, yFromTop: 193 },
    checkPindahan:   { x: 382, yFromTop: 193 },
    noPendaftaran:   { x: 472, yFromTop: 192, maxWidth: 112 },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap:     { x: 242, yFromTop: 238, maxWidth: 335 },
    checkLaki:       { x: 294, yFromTop: 270 },
    checkPerempuan:  { x: 384, yFromTop: 270 },
    ttl:             { x: 242, yFromTop: 296, maxWidth: 335 },
    nisn:            { x: 242, yFromTop: 321, maxWidth: 335 },
    nik:             { x: 242, yFromTop: 346, maxWidth: 335 },
    noKk:            { x: 242, yFromTop: 371, maxWidth: 335 },
    alamatLengkap:   { x: 242, yFromTop: 396, maxWidth: 335 },
    dusunDesa:       { x: 242, yFromTop: 421, maxWidth: 335 },
    kecamatanKab:    { x: 242, yFromTop: 446, maxWidth: 335 },
    anakKe:          { x: 275, yFromTop: 471, maxWidth: 65 },
    jumlahSaudara:   { x: 372, yFromTop: 471, maxWidth: 65 },
    checkKipYa:      { x: 294, yFromTop: 496 },
    checkKipTidak:   { x: 374, yFromTop: 496 },
    asalSekolah:     { x: 242, yFromTop: 521, maxWidth: 335 },
    tinggiBadan:     { x: 285, yFromTop: 546, maxWidth: 75 },
    beratBadan:      { x: 415, yFromTop: 546, maxWidth: 75 },

    // B. DATA ORANG TUA
    namaAyah:        { x: 242, yFromTop: 598, maxWidth: 335 },
    pekerjaanAyah:   { x: 242, yFromTop: 623, maxWidth: 335 },
    namaIbu:         { x: 242, yFromTop: 648, maxWidth: 335 },
    pekerjaanIbu:    { x: 242, yFromTop: 673, maxWidth: 335 },
    hpOrtu:          { x: 242, yFromTop: 698, maxWidth: 335 },

    // C. DATA WALI
    namaWali:        { x: 242, yFromTop: 746, maxWidth: 335 },
    pekerjaanWali:   { x: 242, yFromTop: 771, maxWidth: 335 },
    hpWali:          { x: 242, yFromTop: 796, maxWidth: 335 },

    // AREA PAS FOTO 3x4 CM (sekitar 85 x 113 pt) & TANGGAL TANDA TANGAN
    pasFotoBox:      { x: 68, yFromTop: 655, width: 85, height: 113 },
    tanggalTtd:      { x: 445, yFromTop: 665, maxWidth: 130 }
  }
};

/**
 * Menggambar tanda centang vektor menggunakan garis agar aman di semua font standar PDF
 */
function drawVectorCheckmark(page, x, yBottom, size = 10, color = PDFLib.rgb(0.02, 0.25, 0.15)) {
  const s = size;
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

/**
 * Menggambar grid koordinat bantu apabila DEBUG_COORDS diaktifkan
 */
function drawCalibrationGrid(page, fontRegular) {
  const { width, height } = page.getSize();
  const gridColor = PDFLib.rgb(0.85, 0.15, 0.15);

  // Tampilkan informasi ukuran asli halaman PDF pada sudut kiri atas
  page.drawText(`Page Size: ${width.toFixed(1)} x ${height.toFixed(1)} pt`, {
    x: 18,
    y: height - 12,
    size: 7.5,
    font: fontRegular,
    color: gridColor
  });

  for (let x = 50; x < width; x += 50) {
    page.drawLine({
      start: { x, y: 0 },
      end: { x, y: height },
      thickness: 0.4,
      color: gridColor,
      opacity: 0.35
    });
    page.drawText(String(x), {
      x: x + 2,
      y: height - 14,
      size: 7,
      font: fontRegular,
      color: gridColor
    });
  }

  for (let yTop = 50; yTop < height; yTop += 25) {
    const yBottom = height - yTop;
    page.drawLine({
      start: { x: 0, y: yBottom },
      end: { x: width, y: yBottom },
      thickness: 0.4,
      color: gridColor,
      opacity: 0.35
    });
    page.drawText(String(yTop), {
      x: 4,
      y: yBottom + 2,
      size: 7,
      font: fontRegular,
      color: gridColor
    });
  }
}

/**
 * Menyesuaikan teks panjang agar tidak keluar dari kotak/garis isian (auto-shrink lalu potong aman dengan '...')
 */
function fitTextToMaxWidth(text, font, fontSize, maxWidth) {
  if (!maxWidth || font.widthOfTextAtSize(text, fontSize) <= maxWidth) {
    return { text, size: fontSize };
  }

  // Coba perkecil ukuran font bertahap hingga batas minimum 7.2 pt
  let currentSize = fontSize;
  while (currentSize > 7.2) {
    currentSize = Number((currentSize - 0.5).toFixed(1));
    if (font.widthOfTextAtSize(text, currentSize) <= maxWidth) {
      return { text, size: currentSize };
    }
  }

  // Jika masih melebihi lebar kotak, potong dengan ellipsis '...'
  const ellipsis = '...';
  let trimmed = text;
  while (trimmed.length > 0) {
    const candidate = trimmed + ellipsis;
    if (font.widthOfTextAtSize(candidate, currentSize) <= maxWidth) {
      return { text: candidate, size: currentSize };
    }
    trimmed = trimmed.slice(0, -1);
  }

  return { text: ellipsis, size: currentSize };
}

/**
 * Menggambar pas foto secara proporsional (fit di dalam kotak tanpa distorsi rasio aspek)
 */
function drawProportionalPhoto(page, embeddedImage, box, pageHeight, scaleX, scaleY) {
  const boxX = box.x * scaleX;
  const boxWidth = box.width * scaleX;
  const boxHeight = box.height * scaleY;
  const boxYTop = box.yFromTop * scaleY;
  const boxYBottom = pageHeight - boxYTop - boxHeight;

  const imgDims = embeddedImage.scale(1);
  const imgRatio = imgDims.width / imgDims.height;
  const boxRatio = boxWidth / boxHeight;

  let drawWidth = boxWidth;
  let drawHeight = boxHeight;

  // Pertahankan rasio aspek asli (aspect-fit di dalam kotak Pas Foto 3x4)
  if (imgRatio > boxRatio) {
    drawHeight = boxWidth / imgRatio;
  } else {
    drawWidth = boxHeight * imgRatio;
  }

  const offsetX = boxX + (boxWidth - drawWidth) / 2;
  const offsetY = boxYBottom + (boxHeight - drawHeight) / 2;

  page.drawImage(embeddedImage, {
    x: offsetX,
    y: offsetY,
    width: drawWidth,
    height: drawHeight
  });
}

/**
 * Mengisi data pendaftar, tanda centang, dan pas foto ke halaman template PDF
 * dengan penyesuaian otomatis terhadap ukuran aktual halaman PDF asli.
 */
async function fillRecordOnPage(pdfDoc, page, recordData, photoUrlOrDataUrl, fontRegular, fontBold) {
  const { width, height } = page.getSize();
  const scaleX = width / PDF_TEMPLATE_CONFIG.BASE_WIDTH;
  const scaleY = height / PDF_TEMPLATE_CONFIG.BASE_HEIGHT;
  const checkScale = Math.min(scaleX, scaleY);

  const C = PDF_TEMPLATE_CONFIG.COORDS;
  const textColor = PDFLib.rgb(0.06, 0.09, 0.16);

  // Normalisasi nama kolom agar mendukung format huruf besar (Spreadsheet) maupun camelCase
  const rec = {
    NO_PENDAFTARAN: recordData.NO_PENDAFTARAN || recordData.noPendaftaran || '',
    TANGGAL_DAFTAR: recordData.TANGGAL_DAFTAR || recordData.tanggalDaftar || '',
    JENIS_PENDAFTARAN: String(recordData.JENIS_PENDAFTARAN || recordData.jenisPendaftaran || 'SANTRI BARU').toUpperCase(),
    NAMA_LENGKAP: recordData.NAMA_LENGKAP || recordData.namaLengkap || '',
    JENIS_KELAMIN: recordData.JENIS_KELAMIN || recordData.jenisKelamin || '',
    TEMPAT_LAHIR: recordData.TEMPAT_LAHIR || recordData.tempatLahir || '',
    TANGGAL_LAHIR: recordData.TANGGAL_LAHIR || recordData.tanggalLahir || '',
    NISN: recordData.NISN || recordData.nisn || '',
    NIK: recordData.NIK || recordData.nik || '',
    NO_KK: recordData.NO_KK || recordData.noKk || '',
    ALAMAT_LENGKAP: recordData.ALAMAT_LENGKAP || recordData.alamatLengkap || '',
    DUSUN_DESA: recordData.DUSUN_DESA || recordData.dusunDesa || '',
    KECAMATAN_KABUPATEN: recordData.KECAMATAN_KABUPATEN || recordData.kecamatanKabupaten || '',
    ANAK_KE: recordData.ANAK_KE || recordData.anakKe || '',
    JUMLAH_SAUDARA: recordData.JUMLAH_SAUDARA || recordData.jumlahSaudara || '',
    MEMILIKI_KIP: recordData.MEMILIKI_KIP || recordData.memilikiKip || 'Tidak',
    ASAL_SEKOLAH: recordData.ASAL_SEKOLAH || recordData.asalSekolah || '',
    TINGGI_BADAN: recordData.TINGGI_BADAN || recordData.tinggiBadan || '',
    BERAT_BADAN: recordData.BERAT_BADAN || recordData.beratBadan || '',
    NAMA_AYAH: recordData.NAMA_AYAH || recordData.namaAyah || '',
    PEKERJAAN_AYAH: recordData.PEKERJAAN_AYAH || recordData.pekerjaanAyah || '',
    NAMA_IBU: recordData.NAMA_IBU || recordData.namaIbu || '',
    PEKERJAAN_IBU: recordData.PEKERJAAN_IBU || recordData.pekerjaanIbu || '',
    HP_ORTU: recordData.HP_ORTU || recordData.hpOrtu || '',
    NAMA_WALI: recordData.NAMA_WALI || recordData.namaWali || '',
    PEKERJAAN_WALI: recordData.PEKERJAAN_WALI || recordData.pekerjaanWali || '',
    HP_WALI: recordData.HP_WALI || recordData.hpWali || ''
  };

  const drawText = (val, coord, size = 9.2, bold = false) => {
    if (!coord || val === undefined || val === null || String(val).trim() === '') return;
    const rawStr = String(val).trim().replace(/\s+/g, ' ');
    const usedFont = bold ? fontBold : fontRegular;
    const scaledBaseSize = size * checkScale;
    const maxW = coord.maxWidth ? coord.maxWidth * scaleX : undefined;
    const fitted = fitTextToMaxWidth(rawStr, usedFont, scaledBaseSize, maxW);

    const xPos = coord.x * scaleX;
    const yBottom = height - (coord.yFromTop * scaleY);

    page.drawText(fitted.text, {
      x: xPos,
      y: yBottom,
      size: fitted.size,
      font: usedFont,
      color: textColor
    });
  };

  const drawCheck = (coord) => {
    if (!coord) return;
    const xPos = coord.x * scaleX;
    const yBottom = height - (coord.yFromTop * scaleY);
    drawVectorCheckmark(page, xPos, yBottom, 10 * checkScale);
  };

  // Jenis Pendaftaran & Nomor Pendaftaran
  if (rec.JENIS_PENDAFTARAN === 'PINDAHAN') {
    drawCheck(C.checkPindahan);
  } else {
    drawCheck(C.checkSantriBaru);
  }
  drawText(rec.NO_PENDAFTARAN, C.noPendaftaran, 10.5, true);

  // Bagian A: Data Calon Santri
  drawText(rec.NAMA_LENGKAP, C.namaLengkap, 9.5, true);
  if (rec.JENIS_KELAMIN === 'Perempuan') {
    drawCheck(C.checkPerempuan);
  } else if (rec.JENIS_KELAMIN === 'Laki-laki') {
    drawCheck(C.checkLaki);
  }

  const cleanTglLahir = formatCleanDate(rec.TANGGAL_LAHIR);
  const ttlGabung = [rec.TEMPAT_LAHIR, cleanTglLahir].filter(Boolean).join(', ');
  drawText(ttlGabung, C.ttl);
  drawText(rec.NISN, C.nisn);
  drawText(rec.NIK, C.nik);
  drawText(rec.NO_KK, C.noKk);
  drawText(rec.ALAMAT_LENGKAP, C.alamatLengkap, 8.8);
  drawText(rec.DUSUN_DESA, C.dusunDesa);
  drawText(rec.KECAMATAN_KABUPATEN, C.kecamatanKab);
  drawText(rec.ANAK_KE, C.anakKe);
  drawText(rec.JUMLAH_SAUDARA, C.jumlahSaudara);

  if (rec.MEMILIKI_KIP === 'Ya') {
    drawCheck(C.checkKipYa);
  } else {
    drawCheck(C.checkKipTidak);
  }

  drawText(rec.ASAL_SEKOLAH, C.asalSekolah);
  drawText(rec.TINGGI_BADAN, C.tinggiBadan);
  drawText(rec.BERAT_BADAN, C.beratBadan);

  // Bagian B: Data Orang Tua
  drawText(rec.NAMA_AYAH, C.namaAyah);
  drawText(rec.PEKERJAAN_AYAH, C.pekerjaanAyah);
  drawText(rec.NAMA_IBU, C.namaIbu);
  drawText(rec.PEKERJAAN_IBU, C.pekerjaanIbu);
  drawText(rec.HP_ORTU, C.hpOrtu);

  // Bagian C: Data Wali
  drawText(rec.NAMA_WALI, C.namaWali);
  drawText(rec.PEKERJAAN_WALI, C.pekerjaanWali);
  drawText(rec.HP_WALI, C.hpWali);

  // Tanggal pada bagian tanda tangan
  const tglDaftarClean = formatCleanDate(rec.TANGGAL_DAFTAR);
  drawText(tglDaftarClean, C.tanggalTtd);

  // Tempelkan Pas Foto 3x4 cm secara proporsional jika tersedia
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

        drawProportionalPhoto(page, embeddedImage, C.pasFotoBox, height, scaleX, scaleY);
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
 * Menganalisis dimensi halaman asli secara otomatis dan mengembalikan { pdfBytes, blobUrl, pageSize }.
 */
async function generateOfficialFilledPDF(recordData = null, photoUrlOrDataUrl = null) {
  if (typeof PDFLib === 'undefined') {
    throw new Error('Pustaka PDFLib belum dimuat. Periksa koneksi internet Anda.');
  }

  const existingPdfBytes = await loadTemplatePdfBytes();
  const pdfDoc = await PDFLib.PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const pageSize = firstPage.getSize();

  const fontRegular = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

  if (PDF_TEMPLATE_CONFIG.DEBUG_COORDS) {
    drawCalibrationGrid(firstPage, fontRegular);
  }

  if (recordData) {
    await fillRecordOnPage(pdfDoc, firstPage, recordData, photoUrlOrDataUrl, fontRegular, fontBold);
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  return { pdfBytes, blobUrl, pageSize };
}

// Ekspos fungsi ke scope global agar dapat diakses oleh public.js dan admin.js
window.generateOfficialFilledPDF = generateOfficialFilledPDF;
