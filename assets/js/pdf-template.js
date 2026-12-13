/**
 * ENGINE PENGISIAN TEMPLATE PDF ASLI DAYAH PESANTREN LUBADA AL-IKHLAS
 * Mempertahankan 100% desain, ukuran halaman, kotak, garis, logo, dan tata letak PDF asli.
 * Menulis data calon santri & pas foto 3x4 cm tepat pada koordinat area isian.
 */

const PDF_TEMPLATE_CONFIG = {
  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',
  // Aktifkan DEBUG_COORDS = true hanya saat ingin melihat titik koordinat & grid di atas PDF asli
  DEBUG_COORDS: false,
  // Koordinat (x, yFromTop dalam satuan points dari tepi kiri & atas halaman PDF asli)
  // Sesuaikan angka-angka ini jika posisi teks/centang/foto perlu digeser mengikuti tata letak PDF asli
  COORDS: {
    checkSantriBaru: { x: 256, yFromTop: 184 },
    checkPindahan:   { x: 356, yFromTop: 184 },
    noPendaftaran:   { x: 472, yFromTop: 184 },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap:     { x: 235, yFromTop: 224 },
    checkLaki:       { x: 236, yFromTop: 244 },
    checkPerempuan:  { x: 325, yFromTop: 244 },
    ttl:             { x: 235, yFromTop: 264 },
    nisn:            { x: 235, yFromTop: 284 },
    nik:             { x: 235, yFromTop: 304 },
    noKk:            { x: 235, yFromTop: 324 },
    alamatLengkap:   { x: 235, yFromTop: 344 },
    dusunDesa:       { x: 235, yFromTop: 364 },
    kecamatanKab:    { x: 235, yFromTop: 384 },
    anakKe:          { x: 275, yFromTop: 404 },
    jumlahSaudara:   { x: 332, yFromTop: 404 },
    checkKipYa:      { x: 236, yFromTop: 424 },
    checkKipTidak:   { x: 298, yFromTop: 424 },
    asalSekolah:     { x: 235, yFromTop: 444 },
    tinggiBadan:     { x: 245, yFromTop: 464 },
    beratBadan:      { x: 315, yFromTop: 464 },

    // B. DATA ORANG TUA
    namaAyah:        { x: 235, yFromTop: 504 },
    pekerjaanAyah:   { x: 235, yFromTop: 524 },
    namaIbu:         { x: 235, yFromTop: 544 },
    pekerjaanIbu:    { x: 235, yFromTop: 564 },
    hpOrtu:          { x: 235, yFromTop: 584 },

    // C. DATA WALI
    namaWali:        { x: 235, yFromTop: 624 },
    pekerjaanWali:   { x: 235, yFromTop: 644 },
    hpWali:          { x: 235, yFromTop: 664 },

    // AREA PAS FOTO 3x4 CM (sekitar 85 x 113 pt) & TANGGAL TANDA TANGAN
    pasFotoBox:      { x: 74, yFromTop: 722, width: 85, height: 113 },
    tanggalTtd:      { x: 445, yFromTop: 725 }
  }
};

/**
 * Menggambar tanda centang vektor (✓) tajam menggunakan garis/SVG path agar tidak bergantung glyph font
 */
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
 * Menggambar grid koordinat bantu (DEBUG_COORDS = true) untuk menyelaraskan posisi dengan PDF asli
 */
function drawCalibrationGrid(page, width, height, font) {
  const gridColor = PDFLib.rgb(0.85, 0.15, 0.15);
  for (let yTop = 50; yTop < height; yTop += 25) {
    const yPdf = height - yTop;
    page.drawLine({
      start: { x: 0, y: yPdf },
      end: { x: width, y: yPdf },
      thickness: yTop % 100 === 0 ? 0.7 : 0.25,
      color: gridColor,
      opacity: yTop % 100 === 0 ? 0.45 : 0.18
    });
    if (yTop % 50 === 0) {
      page.drawText(`Y:${yTop}`, {
        x: 4,
        y: yPdf + 2,
        size: 6.5,
        font,
        color: gridColor
      });
    }
  }

  for (let x = 50; x < width; x += 50) {
    page.drawLine({
      start: { x: x, y: 0 },
      end: { x: x, y: height },
      thickness: 0.35,
      color: gridColor,
      opacity: 0.22
    });
    page.drawText(`X:${x}`, {
      x: x + 2,
      y: height - 10,
      size: 6.5,
      font,
      color: gridColor
    });
  }
}

/**
 * Menghasilkan Blob PDF dari template asli (kosong atau terisi data pendaftar)
 * @param {Object|null} recordData - Data pendaftar (null untuk mencetak formulir kosong)
 * @param {string|null} photoDataUrl - Data URL gambar foto atau URL foto (opsional)
 * @returns {Promise<{blobUrl: string, bytes: Uint8Array}>}
 */
async function generateOfficialFilledPDF(recordData = null, photoDataUrl = null) {
  if (typeof PDFLib === 'undefined') {
    throw new Error('Pustaka pdf-lib belum dimuat.');
  }

  const response = await fetch(PDF_TEMPLATE_CONFIG.TEMPLATE_PATH);
  if (!response.ok) {
    throw new Error('File template PDF asli (/assets/templates/formulir_asli.pdf) tidak ditemukan.');
  }

  const existingPdfBytes = await response.arrayBuffer();
  const pdfDoc = await PDFLib.PDFDocument.load(existingPdfBytes);
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const { width, height } = firstPage.getSize();

  const fontRegular = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

  if (PDF_TEMPLATE_CONFIG.DEBUG_COORDS) {
    drawCalibrationGrid(firstPage, width, height, fontRegular);
  }

  // Jika diminta formulir kosong, langsung kembalikan PDF asli tanpa perubahan apa pun
  if (!recordData) {
    const cleanBytes = await pdfDoc.save();
    const blob = new Blob([cleanBytes], { type: 'application/pdf' });
    return { blobUrl: URL.createObjectURL(blob), bytes: cleanBytes };
  }

  const textColor = PDFLib.rgb(0.05, 0.05, 0.05);
  const C = PDF_TEMPLATE_CONFIG.COORDS;

  const drawText = (text, coord, size = 9.5, isBold = false) => {
    if (text === null || text === undefined || String(text).trim() === '') return;
    const cleanStr = String(text).replace(/[\r\n]+/g, ' ');
    firstPage.drawText(cleanStr, {
      x: coord.x,
      y: height - coord.yFromTop,
      size: size,
      font: isBold ? fontBold : fontRegular,
      color: textColor
    });
  };

  const drawCheck = (coord) => {
    drawVectorCheckmark(firstPage, coord.x, height - coord.yFromTop, 10, textColor);
  };

  // Jenis Pendaftaran & Nomor Pendaftaran
  if (recordData.JENIS_PENDAFTARAN === 'PINDAHAN') {
    drawCheck(C.checkPindahan);
  } else {
    drawCheck(C.checkSantriBaru);
  }
  drawText(recordData.NO_PENDAFTARAN, C.noPendaftaran, 10, true);

  // Bagian A: Data Calon Santri
  drawText(recordData.NAMA_LENGKAP, C.namaLengkap, 9.5, true);
  if (recordData.JENIS_KELAMIN === 'Perempuan') {
    drawCheck(C.checkPerempuan);
  } else if (recordData.JENIS_KELAMIN === 'Laki-laki') {
    drawCheck(C.checkLaki);
  }

  const ttlGabung = [recordData.TEMPAT_LAHIR, recordData.TANGGAL_LAHIR].filter(Boolean).join(', ');
  drawText(ttlGabung, C.ttl);
  drawText(recordData.NISN, C.nisn);
  drawText(recordData.NIK, C.nik);
  drawText(recordData.NO_KK, C.noKk);
  drawText(recordData.ALAMAT_LENGKAP, C.alamatLengkap, 8.5);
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

  // Tanggal Tanda Tangan
  const tglOnly = recordData.TANGGAL_DAFTAR ? String(recordData.TANGGAL_DAFTAR).split(' ')[0] : '';
  drawText(tglOnly, C.tanggalTtd, 9);

  // Tempelkan Pas Foto 3x4 cm jika tersedia (mendukung data URL maupun URL gambar)
  const imgSource = photoDataUrl || recordData.URL_FOTO;
  if (imgSource) {
    try {
      const imgResp = await fetch(imgSource, { mode: 'cors' });
      const imgBytes = await imgResp.arrayBuffer();
      const contentType = imgResp.headers.get('content-type') || '';
      let embeddedImg;
      if (contentType.includes('png') || String(imgSource).startsWith('data:image/png')) {
        embeddedImg = await pdfDoc.embedPng(imgBytes);
      } else {
        embeddedImg = await pdfDoc.embedJpg(imgBytes);
      }
      firstPage.drawImage(embeddedImg, {
        x: C.pasFotoBox.x,
        y: height - (C.pasFotoBox.yFromTop + C.pasFotoBox.height),
        width: C.pasFotoBox.width,
        height: C.pasFotoBox.height
      });
    } catch (e) {
      console.warn('Pas foto tidak dapat disematkan ke PDF (CORS/format):', e);
    }
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  return {
    blobUrl: URL.createObjectURL(blob),
    bytes: pdfBytes
  };
}
