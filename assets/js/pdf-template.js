
/**
 * ============================================================================
 * PDF ENGINE PPDB 2027/2028
 * DAYAH PESANTREN LUBADA AL-IKHLAS
 * ============================================================================
 *
 * Fungsi:
 * 1. Menggunakan PDF formulir asli sebagai template.
 * 2. Mengisi data santri dan orang tua.
 * 3. Menggambar tanda centang.
 * 4. Menempelkan pas foto 3x4 cm.
 * 5. Mengisi tanggal dan nama pada kolom tanda tangan.
 * 6. Mempertahankan desain asli PDF.
 *
 * File: assets/js/pdf-engine.js
 * Library: pdf-lib
 */

'use strict';

// ============================================================================
// 1. KONFIGURASI TEMPLATE DAN KOORDINAT
// ============================================================================

const PDF_TEMPLATE_CONFIG = {

  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',

  // Ukuran acuan halaman A4 dalam satuan PDF Points
  BASE_WIDTH: 595.28,
  BASE_HEIGHT: 841.89,

  // Aktifkan untuk melihat grid kalibrasi
  DEBUG_COORDS: false,

  // Koordinat dihitung dari kiri dan atas halaman PDF
  COORDS: {

    // JENIS PENDAFTARAN
    checkSantriBaru: { x: 256, yFromTop: 183 },
    checkPindahan:   { x: 356, yFromTop: 183 },
    noPendaftaran:  { x: 472, yFromTop: 183, maxWidth: 112 },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap:    { x: 235, yFromTop: 223, maxWidth: 335 },

    checkLaki:      { x: 236, yFromTop: 243 },
    checkPerempuan: { x: 325, yFromTop: 243 },

    ttl:            { x: 235, yFromTop: 263, maxWidth: 335 },
    nisn:           { x: 235, yFromTop: 283, maxWidth: 335 },
    nik:            { x: 235, yFromTop: 303, maxWidth: 335 },
    noKk:           { x: 235, yFromTop: 323, maxWidth: 335 },
    alamatLengkap:  { x: 235, yFromTop: 343, maxWidth: 335 },
    dusunDesa:      { x: 235, yFromTop: 363, maxWidth: 335 },
    kecamatanKab:   { x: 235, yFromTop: 383, maxWidth: 335 },

    anakKe:         { x: 275, yFromTop: 403, maxWidth: 55 },
    jumlahSaudara:  { x: 332, yFromTop: 403, maxWidth: 65 },

    checkKipYa:     { x: 236, yFromTop: 423 },
    checkKipTidak:  { x: 298, yFromTop: 423 },

    asalSekolah:    { x: 235, yFromTop: 443, maxWidth: 335 },
    tinggiBadan:    { x: 245, yFromTop: 463, maxWidth: 65 },
    beratBadan:     { x: 315, yFromTop: 463, maxWidth: 75 },

    // B. DATA ORANG TUA
    namaAyah:       { x: 235, yFromTop: 503, maxWidth: 335 },
    pekerjaanAyah:  { x: 235, yFromTop: 523, maxWidth: 335 },
    namaIbu:        { x: 235, yFromTop: 543, maxWidth: 335 },
    pekerjaanIbu:   { x: 235, yFromTop: 563, maxWidth: 335 },
    hpOrtu:         { x: 235, yFromTop: 583, maxWidth: 335 },

    // C. DATA WALI
    namaWali:       { x: 235, yFromTop: 623, maxWidth: 335 },
    pekerjaanWali:  { x: 235, yFromTop: 643, maxWidth: 335 },
    hpWali:         { x: 235, yFromTop: 663, maxWidth: 335 },

    // AREA PAS FOTO
    pasFotoBox: {
      x: 74,
      yFromTop: 722,
      width: 76,
      height: 102
    },

    // TANGGAL DAN TEMPAT TANDA TANGAN
    tanggalTtd: {
      x: 420,
      yFromTop: 652,
      maxWidth: 160
    },

    // NAMA ORANG TUA / WALI
    namaOrangTuaTtd: {
      x: 335,
      yFromTop: 737,
      maxWidth: 115
    },

    // NAMA CALON SANTRI
    namaSantriTtd: {
      x: 450,
      yFromTop: 737,
      maxWidth: 125
    }
  }
};


// ============================================================================
// 2. NORMALISASI DATA
// ============================================================================

function getPDFValue(record, ...keys) {

  for (const key of keys) {

    const value = record[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ''
    ) {
      return value;
    }
  }

  return '';
}


function normalizePDFRecord(data) {

  const r = data || {};

  return {

    NO_PENDAFTARAN: getPDFValue(
      r, 'NO_PENDAFTARAN', 'noPendaftaran'
    ),

    TANGGAL_DAFTAR: getPDFValue(
      r, 'TANGGAL_DAFTAR', 'tanggalDaftar'
    ),

    JENIS_PENDAFTARAN: String(
      getPDFValue(r, 'JENIS_PENDAFTARAN', 'jenisPendaftaran')
      || 'SANTRI BARU'
    ).trim().toUpperCase(),

    NAMA_LENGKAP: getPDFValue(
      r, 'NAMA_LENGKAP', 'namaLengkap'
    ),

    JENIS_KELAMIN: getPDFValue(
      r, 'JENIS_KELAMIN', 'jenisKelamin'
    ),

    TEMPAT_LAHIR: getPDFValue(
      r, 'TEMPAT_LAHIR', 'tempatLahir'
    ),

    TANGGAL_LAHIR: getPDFValue(
      r, 'TANGGAL_LAHIR', 'tanggalLahir'
    ),

    NISN: getPDFValue(r, 'NISN', 'nisn'),
    NIK: getPDFValue(r, 'NIK', 'nik'),

    NO_KK: getPDFValue(
      r, 'NO_KK', 'noKk'
    ),

    ALAMAT_LENGKAP: getPDFValue(
      r, 'ALAMAT_LENGKAP', 'alamatLengkap'
    ),

    DUSUN_DESA: getPDFValue(
      r, 'DUSUN_DESA', 'dusunDesa'
    ),

    KECAMATAN_KABUPATEN: getPDFValue(
      r,
      'KECAMATAN_KABUPATEN',
      'kecamatanKabupaten'
    ),

    ANAK_KE: getPDFValue(r, 'ANAK_KE', 'anakKe'),

    JUMLAH_SAUDARA: getPDFValue(
      r, 'JUMLAH_SAUDARA', 'jumlahSaudara'
    ),

    MEMILIKI_KIP: getPDFValue(
      r, 'MEMILIKI_KIP', 'memilikiKip'
    ) || 'Tidak',

    ASAL_SEKOLAH: getPDFValue(
      r, 'ASAL_SEKOLAH', 'asalSekolah'
    ),

    TINGGI_BADAN: getPDFValue(
      r, 'TINGGI_BADAN', 'tinggiBadan'
    ),

    BERAT_BADAN: getPDFValue(
      r, 'BERAT_BADAN', 'beratBadan'
    ),

    NAMA_AYAH: getPDFValue(
      r, 'NAMA_AYAH', 'namaAyah'
    ),

    PEKERJAAN_AYAH: getPDFValue(
      r, 'PEKERJAAN_AYAH', 'pekerjaanAyah'
    ),

    NAMA_IBU: getPDFValue(
      r, 'NAMA_IBU', 'namaIbu'
    ),

    PEKERJAAN_IBU: getPDFValue(
      r, 'PEKERJAAN_IBU', 'pekerjaanIbu'
    ),

    HP_ORTU: getPDFValue(
      r, 'HP_ORTU', 'hpOrtu'
    ),

    NAMA_WALI: getPDFValue(
      r, 'NAMA_WALI', 'namaWali'
    ),

    PEKERJAAN_WALI: getPDFValue(
      r, 'PEKERJAAN_WALI', 'pekerjaanWali'
    ),

    HP_WALI: getPDFValue(
      r, 'HP_WALI', 'hpWali'
    ),

    URL_FOTO: getPDFValue(
      r, 'URL_FOTO', 'urlFoto'
    )
  };
}


// ============================================================================
// 3. FORMAT TANGGAL INDONESIA
// ============================================================================

function formatTanggalIndonesia(rawDate) {

  if (!rawDate) return '';

  const str = String(rawDate).trim();

  const match = str.match(
    /^(\d{4})-(\d{2})-(\d{2})/
  );

  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];

  if (match) {

    const tahun = match[1];
    const bulanIndex = Number(match[2]) - 1;
    const tanggal = Number(match[3]);

    if (bulanIndex < 0 || bulanIndex > 11) {
      return str.split('T')[0];
    }

    return `${tanggal} ${bulan[bulanIndex]} ${tahun}`;
  }

  return str.split('T')[0];
}


// ============================================================================
// 4. MENGATUR UKURAN TEKS
// ============================================================================

function fitPDFText(text, font, fontSize, maxWidth) {

  let result = String(text);

  if (
    !maxWidth ||
    font.widthOfTextAtSize(result, fontSize) <= maxWidth
  ) {
    return {
      text: result,
      size: fontSize
    };
  }

  let currentSize = fontSize;

  while (currentSize > 7) {

    currentSize = Math.max(
      7,
      Number((currentSize - 0.5).toFixed(1))
    );

    if (
      font.widthOfTextAtSize(result, currentSize) <= maxWidth
    ) {
      return {
        text: result,
        size: currentSize
      };
    }
  }

  const ellipsis = '...';

  while (result.length > 0) {

    const candidate = result + ellipsis;

    if (
      font.widthOfTextAtSize(candidate, currentSize) <= maxWidth
    ) {
      return {
        text: candidate,
        size: currentSize
      };
    }

    result = result.slice(0, -1);
  }

  return {
    text: ellipsis,
    size: currentSize
  };
}


// ============================================================================
// 5. TANDA CENTANG VEKTOR
// ============================================================================

function drawPDFCheck(page, x, y, size = 10) {

  const color = PDFLib.rgb(0.02, 0.25, 0.15);

  page.drawLine({

    start: {
      x: x,
      y: y + size * 0.40
    },

    end: {
      x: x + size * 0.35,
      y: y + size * 0.05
    },

    thickness: 1.8,
    color
  });

  page.drawLine({

    start: {
      x: x + size * 0.35,
      y: y + size * 0.05
    },

    end: {
      x: x + size,
      y: y + size * 0.90
    },

    thickness: 1.8,
    color
  });
}


// ============================================================================
// 6. FORMAT DAN GAMBAR TEKS PDF
// ============================================================================

function createPDFDrawer(page, fonts, scaleX, scaleY) {

  const { height } = page.getSize();

  const textColor = PDFLib.rgb(
    0.06, 0.09, 0.16
  );

  const checkScale = Math.min(scaleX, scaleY);

  function drawText(
    value,
    coord,
    size = 9.2,
    bold = false
  ) {

    if (
      !coord ||
      value === undefined ||
      value === null ||
      String(value).trim() === ''
    ) {
      return;
    }

    const raw = String(value)
      .trim()
      .replace(/\s+/g, ' ');

    const font = bold
      ? fonts.bold
      : fonts.regular;

    const baseSize = size * checkScale;

    const maxWidth = coord.maxWidth
      ? coord.maxWidth * scaleX
      : undefined;

    const fitted = fitPDFText(
      raw,
      font,
      baseSize,
      maxWidth
    );

    const x = coord.x * scaleX;

    const y = height - (
      coord.yFromTop * scaleY
    );

    page.drawText(fitted.text, {

      x,
      y,

      size: fitted.size,

      font,

      color: textColor
    });
  }

  function drawCheck(coord) {

    if (!coord) return;

    const x = coord.x * scaleX;

    const y = height - (
      coord.yFromTop * scaleY
    );

    drawPDFCheck(
      page,
      x,
      y,
      10 * checkScale
    );
  }

  return {
    drawText,
    drawCheck
  };
}


// ============================================================================
// 7. PAS FOTO PROPORSIONAL
// ============================================================================

async function getPDFImageBytes(source) {

  if (!source) return null;

  // Mendukung objek hasil fileToBase64()
  if (typeof source === 'object') {

    if (source.dataUrl) {
      source = source.dataUrl;
    } else if (source.base64) {

      source =
        `data:${source.mimeType || 'image/jpeg'};base64,` +
        source.base64;

    } else {
      return null;
    }
  }

  source = String(source);

  // Data URL BASE64
  if (source.startsWith('data:')) {

    const parts = source.split(',');

    if (parts.length < 2) {
      throw new Error('Data foto tidak valid.');
    }

    const mimeMatch = parts[0].match(
      /data:(.*?);base64/
    );

    const mimeType = mimeMatch
      ? mimeMatch[1]
      : 'image/jpeg';

    const binary = atob(parts[1]);

    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return {
      bytes,
      mimeType
    };
  }

  // URL FOTO
  const response = await fetch(source);

  if (!response.ok) {
    throw new Error('Gagal mengambil file foto.');
  }

  const buffer = await response.arrayBuffer();

  return {
    bytes: new Uint8Array(buffer),
    mimeType:
      response.headers.get('content-type') || 'image/jpeg'
  };
}


async function embedPDFPhoto(pdfDoc, source) {

  const result = await getPDFImageBytes(source);

  if (!result) return null;

  const mime = result.mimeType.toLowerCase();

  if (mime.includes('png')) {
    return await pdfDoc.embedPng(result.bytes);
  }

  if (
    mime.includes('jpeg') ||
    mime.includes('jpg')
  ) {
    return await pdfDoc.embedJpg(result.bytes);
  }

  throw new Error(
    'Format foto tidak didukung. Gunakan JPG atau PNG.'
  );
}


function drawProportionalPDFPhoto(
  page,
  image,
  box,
  pageHeight,
  scaleX,
  scaleY
) {

  const x = box.x * scaleX;

  const width = box.width * scaleX;
  const height = box.height * scaleY;

  const yTop = box.yFromTop * scaleY;

  const yBottom = pageHeight - yTop - height;

  const imageDims = image.scale(1);

  const imageRatio =
    imageDims.width / imageDims.height;

  const boxRatio = width / height;

  let drawWidth = width;
  let drawHeight = height;

  if (imageRatio > boxRatio) {

    drawHeight = width / imageRatio;

  } else {

    drawWidth = height * imageRatio;
  }

  const offsetX =
    x + (width - drawWidth) / 2;

  const offsetY =
    yBottom + (height - drawHeight) / 2;

  page.drawImage(image, {

    x: offsetX,
    y: offsetY,

    width: drawWidth,
    height: drawHeight
  });
}


// ============================================================================
// 8. MENGGAMBAR GRID KALIBRASI
// ============================================================================

function drawPDFCalibrationGrid(page, font) {

  const { width, height } = page.getSize();

  const color = PDFLib.rgb(
    0.85, 0.15, 0.15
  );

  page.drawText(
    `PDF: ${width.toFixed(1)} x ${height.toFixed(1)} pt`,
    {
      x: 15,
      y: height - 15,
      size: 8,
      font,
      color
    }
  );

  for (let x = 50; x < width; x += 50) {

    page.drawLine({

      start: { x, y: 0 },
      end: { x, y: height },

      thickness: 0.35,
      color,
      opacity: 0.4
    });

    page.drawText(String(x), {

      x: x + 2,
      y: height - 25,

      size: 7,
      font,
      color
    });
  }

  for (let yTop = 50; yTop < height; yTop += 25) {

    const y = height - yTop;

    page.drawLine({

      start: { x: 0, y },
      end: { x: width, y },

      thickness: 0.35,
      color,
      opacity: 0.4
    });

    page.drawText(String(yTop), {

      x: 3,
      y: y + 2,

      size: 7,
      font,
      color
    });
  }
}


// ============================================================================
// 9. MEMUAT TEMPLATE PDF ASLI
// ============================================================================

async function loadOfficialPDFTemplate() {

  const paths = [

    PDF_TEMPLATE_CONFIG.TEMPLATE_PATH,

    '/assets/templates/formulir_asli.pdf',

    '/Formulir_PPDB_Lubada_Al-Ikhlas_2027-2028 (OKE).pdf'
  ];

  for (const path of paths) {

    try {

      const response = await fetch(path, {
        cache: 'no-store'
      });

      if (response.ok) {

        const contentType =
          response.headers.get('content-type') || '';

        if (
          contentType.includes('text/html')
        ) {
          continue;
        }

        return await response.arrayBuffer();
      }

    } catch (error) {

      console.warn(
        'Template tidak ditemukan:',
        path
      );
    }
  }

  throw new Error(
    'Template PDF asli tidak ditemukan. ' +
    'Pastikan file formulir_asli.pdf berada di ' +
    'assets/templates/formulir_asli.pdf.'
  );
}


// ============================================================================
// 10. MESIN PENGISIAN FORMULIR
// ============================================================================

async function fillOfficialPDF(
  pdfDoc,
  page,
  recordData,
  photoSource,
  fonts
) {

  const record = normalizePDFRecord(recordData);

  const { width, height } = page.getSize();

  const scaleX =
    width / PDF_TEMPLATE_CONFIG.BASE_WIDTH;

  const scaleY =
    height / PDF_TEMPLATE_CONFIG.BASE_HEIGHT;

  const C = PDF_TEMPLATE_CONFIG.COORDS;

  const drawer = createPDFDrawer(
    page,
    fonts,
    scaleX,
    scaleY
  );

  const drawText = drawer.drawText;
  const drawCheck = drawer.drawCheck;


  // --------------------------------------------------------------------------
  // JENIS PENDAFTARAN
  // --------------------------------------------------------------------------

  if (record.JENIS_PENDAFTARAN === 'PINDAHAN') {

    drawCheck(C.checkPindahan);

  } else {

    drawCheck(C.checkSantriBaru);
  }

  drawText(
    record.NO_PENDAFTARAN,
    C.noPendaftaran,
    9.5,
    true
  );


  // --------------------------------------------------------------------------
  // A. DATA CALON SANTRI
  // --------------------------------------------------------------------------

  drawText(
    record.NAMA_LENGKAP,
    C.namaLengkap,
    9.5,
    true
  );

  const gender = String(
    record.JENIS_KELAMIN
  ).trim().toLowerCase();

  if (gender === 'perempuan') {

    drawCheck(C.checkPerempuan);

  } else if (
    gender === 'laki-laki' ||
    gender === 'laki laki'
  ) {

    drawCheck(C.checkLaki);
  }

  const tanggalLahir = formatTanggalIndonesia(
    record.TANGGAL_LAHIR
  );

  const ttl = [
    record.TEMPAT_LAHIR,
    tanggalLahir
  ].filter(Boolean).join(', ');

  drawText(ttl, C.ttl);

  drawText(record.NISN, C.nisn);
  drawText(record.NIK, C.nik);
  drawText(record.NO_KK, C.noKk);

  drawText(
    record.ALAMAT_LENGKAP,
    C.alamatLengkap,
    8.5
  );

  drawText(record.DUSUN_DESA, C.dusunDesa);

  drawText(
    record.KECAMATAN_KABUPATEN,
    C.kecamatanKab
  );

  drawText(record.ANAK_KE, C.anakKe);

  drawText(
    record.JUMLAH_SAUDARA,
    C.jumlahSaudara
  );

  if (
    String(record.MEMILIKI_KIP).trim().toLowerCase()
    === 'ya'
  ) {

    drawCheck(C.checkKipYa);

  } else {

    drawCheck(C.checkKipTidak);
  }

  drawText(record.ASAL_SEKOLAH, C.asalSekolah);

  drawText(
    record.TINGGI_BADAN,
    C.tinggiBadan
  );

  drawText(
    record.BERAT_BADAN,
    C.beratBadan
  );


  // --------------------------------------------------------------------------
  // B. DATA ORANG TUA
  // --------------------------------------------------------------------------

  drawText(record.NAMA_AYAH, C.namaAyah);

  drawText(
    record.PEKERJAAN_AYAH,
    C.pekerjaanAyah
  );

  drawText(record.NAMA_IBU, C.namaIbu);

  drawText(
    record.PEKERJAAN_IBU,
    C.pekerjaanIbu
  );

  drawText(record.HP_ORTU, C.hpOrtu);


  // --------------------------------------------------------------------------
  // C. DATA WALI
  // --------------------------------------------------------------------------

  drawText(record.NAMA_WALI, C.namaWali);

  drawText(
    record.PEKERJAAN_WALI,
    C.pekerjaanWali
  );

  drawText(record.HP_WALI, C.hpWali);


  // --------------------------------------------------------------------------
  // D. TANGGAL DAN TEMPAT TANDA TANGAN
  // --------------------------------------------------------------------------

  const tanggalDaftar = formatTanggalIndonesia(
    record.TANGGAL_DAFTAR
  );

  const lokasiTanggal = tanggalDaftar
    ? `Arongan, ${tanggalDaftar}`
    : '';

  drawText(
    lokasiTanggal,
    C.tanggalTtd,
    9,
    false
  );


  // --------------------------------------------------------------------------
  // E. NAMA ORANG TUA / WALI DI BAWAH TANDA TANGAN
  // --------------------------------------------------------------------------

  // Jika nama wali kosong, gunakan nama ayah.
  // Jika nama ayah juga kosong, gunakan nama ibu.

  const namaPenanggungJawab =
    record.NAMA_WALI ||
    record.NAMA_AYAH ||
    record.NAMA_IBU ||
    '';

  drawText(
    namaPenanggungJawab,
    C.namaOrangTuaTtd,
    8.5,
    true
  );


  // --------------------------------------------------------------------------
  // F. NAMA CALON SANTRI DI BAWAH TANDA TANGAN
  // --------------------------------------------------------------------------

  drawText(
    record.NAMA_LENGKAP,
    C.namaSantriTtd,
    8.5,
    true
  );


  // --------------------------------------------------------------------------
  // G. PAS FOTO 3 X 4 CM
  // --------------------------------------------------------------------------

  const finalPhoto =
    photoSource ||
    record.URL_FOTO ||
    null;

  if (finalPhoto) {

    try {

      const embeddedImage = await embedPDFPhoto(
        pdfDoc,
        finalPhoto
      );

      if (embeddedImage) {

        drawProportionalPDFPhoto(

          page,

          embeddedImage,

          C.pasFotoBox,

          height,

          scaleX,

          scaleY
        );
      }

    } catch (error) {

      console.warn(
        'Gagal menempelkan pas foto:',
        error
      );
    }
  }
}


// ============================================================================
// 11. FUNGSI UTAMA GENERATE PDF
// ============================================================================

async function generateOfficialFilledPDF(
  recordData = null,
  photoSource = null
) {

  if (typeof PDFLib === 'undefined') {

    throw new Error(
      'PDFLib belum dimuat. Pastikan pustaka pdf-lib tersedia.'
    );
  }

  // Muat PDF asli
  const existingPdfBytes =
    await loadOfficialPDFTemplate();

  // Buka dokumen
  const pdfDoc = await PDFLib.PDFDocument.load(
    existingPdfBytes
  );

  const pages = pdfDoc.getPages();

  if (!pages.length) {

    throw new Error(
      'Template PDF tidak memiliki halaman.'
    );
  }

  const firstPage = pages[0];

  const pageSize = firstPage.getSize();

  // Embed font
  const fontRegular = await pdfDoc.embedFont(
    PDFLib.StandardFonts.Helvetica
  );

  const fontBold = await pdfDoc.embedFont(
    PDFLib.StandardFonts.HelveticaBold
  );

  const fonts = {
    regular: fontRegular,
    bold: fontBold
  };

  // Mode DEBUG
  if (PDF_TEMPLATE_CONFIG.DEBUG_COORDS) {

    drawPDFCalibrationGrid(
      firstPage,
      fontRegular
    );
  }

  // Jika ada data pendaftar, isi PDF
  if (recordData) {

    await fillOfficialPDF(

      pdfDoc,

      firstPage,

      recordData,

      photoSource,

      fonts
    );
  }

  // Simpan PDF
  const pdfBytes = await pdfDoc.save();

  const blob = new Blob(
    [pdfBytes],
    {
      type: 'application/pdf'
    }
  );

  const blobUrl = URL.createObjectURL(blob);

  return {

    pdfBytes,

    bytes: pdfBytes,

    blobUrl,

    pageSize
  };
}


// ============================================================================
// 12. EKSPOR FUNGSI KE GLOBAL WINDOW
// ============================================================================

window.generateOfficialFilledPDF =
  generateOfficialFilledPDF;

window.PDF_TEMPLATE_CONFIG =
  PDF_TEMPLATE_CONFIG;

window.formatTanggalIndonesia =
  formatTanggalIndonesia;

