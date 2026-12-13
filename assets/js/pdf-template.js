/**
 * ENGINE PENGISIAN TEMPLATE PDF ASLI DAYAH PESANTREN LUBADA AL-IKHLAS
 * Mempertahankan 100% desain, ukuran halaman, kotak, garis, logo, dan tata letak PDF asli.
 * Menulis data calon santri & pas foto 3x4 cm tepat pada koordinat area isian.
 */

const PDF_TEMPLATE_CONFIG = {
  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',
  // Pemetaan koordinat (x, y dalam points dari kiri-bawah halaman A4/F4 template asli)
  // Nilai ini dikalibrasi otomatis terhadap tinggi halaman PDF asli saat dimuat
  COORDS: {
    checkSantriBaru: { x: 256, yFromTop: 183 },
    checkPindahan:   { x: 356, yFromTop: 183 },
    noPendaftaran:   { x: 472, yFromTop: 183 },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap:     { x: 235, yFromTop: 223 },
    checkLaki:       { x: 236, yFromTop: 243 },
    checkPerempuan:  { x: 325, yFromTop: 243 },
    ttl:             { x: 235, yFromTop: 263 },
    nisn:            { x: 235, yFromTop: 283 },
    nik:             { x: 235, yFromTop: 303 },
    noKk:            { x: 235, yFromTop: 323 },
    alamatLengkap:   { x: 235, yFromTop: 343 },
    dusunDesa:       { x: 235, yFromTop: 363 },
    kecamatanKab:    { x: 235, yFromTop: 383 },
    anakKe:          { x: 275, yFromTop: 403 },
    jumlahSaudara:   { x: 332, yFromTop: 403 },
    checkKipYa:      { x: 236, yFromTop: 423 },
    checkKipTidak:   { x: 298, yFromTop: 423 },
    asalSekolah:     { x: 235, yFromTop: 443 },
    tinggiBadan:     { x: 245, yFromTop: 463 },
    beratBadan:      { x: 315, yFromTop: 463 },

    // B. DATA ORANG TUA
    namaAyah:        { x: 235, yFromTop: 503 },
    pekerjaanAyah:   { x: 235, yFromTop: 523 },
    namaIbu:         { x: 235, yFromTop: 543 },
    pekerjaanIbu:    { x: 235, yFromTop: 563 },
    hpOrtu:          { x: 235, yFromTop: 583 },

    // C. DATA WALI
    namaWali:        { x: 235, yFromTop: 623 },
    pekerjaanWali:   { x: 235, yFromTop: 643 },
    hpWali:          { x: 235, yFromTop: 663 },

    // AREA PAS FOTO 3x4 CM & TANGGAL TANDA TANGAN
    pasFotoBox:      { x: 74, yFromTop: 722, width: 76, height: 102 },
    tanggalTtd:      { x: 445, yFromTop: 725 }
  }
};

/**
 * Menghasilkan Blob PDF dari template asli (kosong atau terisi data pendaftar)
 * @param {Object|null} recordData - Data pendaftar (null untuk mencetak formulir kosong)
 * @param {string|null} photoDataUrl - Data URL gambar foto (opsional)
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
  const { height } = firstPage.getSize();

  // Jika diminta formulir kosong, langsung kembalikan PDF asli tanpa perubahan apa pun
  if (!recordData) {
    const cleanBytes = await pdfDoc.save();
    const blob = new Blob([cleanBytes], { type: 'application/pdf' });
    return { blobUrl: URL.createObjectURL(blob), bytes: cleanBytes };
  }

  const fontRegular = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const textColor = PDFLib.rgb(0.05, 0.05, 0.05);
  const C = PDF_TEMPLATE_CONFIG.COORDS;

  const drawText = (text, coord, size = 9.5, isBold = false) => {
    if (!text) return;
    firstPage.drawText(String(text), {
      x: coord.x,
      y: height - coord.yFromTop,
      size: size,
      font: isBold ? fontBold : fontRegular,
      color: textColor
    });
  };

  // Tandai Kotak Pilihan dengan simbol V / X tebal yang terbaca jelas di semua font standar
  const drawCheck = (coord) => {
    firstPage.drawText('V', {
      x: coord.x,
      y: height - coord.yFromTop,
      size: 10,
      font: fontBold,
      color: textColor
    });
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

  // Tempelkan Pas Foto 3x4 cm jika tersedia
  const imgSource = photoDataUrl || recordData.URL_FOTO;
  if (imgSource) {
    try {
      const imgResp = await fetch(imgSource);
      const imgBytes = await imgResp.arrayBuffer();
      const contentType = imgResp.headers.get('content-type') || '';
      let embeddedImg;
      if (contentType.includes('png') || imgSource.startsWith('data:image/png')) {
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