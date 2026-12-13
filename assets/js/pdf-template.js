
/**
 * ENGINE PDF RESMI PPDB
 * DAYAH PESANTREN LUBADA AL-IKHLAS
 * TAHUN PELAJARAN 2027/2028
 *
 * LUBADA-PDF-FIX-03
 *
 * Versi dasar: LUBADA-PDF-FIX-02
 * Bagian atas dan tengah: koordinat tetap.
 * Revisi: tanggal, nama orang tua/wali, nama calon santri.
 *
 * Template: formulir_asli.pdf
 * Database: Google Apps Script + Google Spreadsheet
 * Hosting: Cloudflare
 */

const PDF_TEMPLATE_CONFIG = {

  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',

  BASE_WIDTH: 609.84,
  BASE_HEIGHT: 935.28,

  DEBUG_COORDS: false,

  FONT_SIZE: 9,
  MIN_FONT_SIZE: 7.2,

  COLOR: {
    text: { r: 0.06, g: 0.09, b: 0.08 },
    check: { r: 0.02, g: 0.30, b: 0.17 },
    debug: { r: 0.85, g: 0.15, b: 0.15 }
  },

  COORDS: {

    // JENIS PENDAFTARAN
    checkSantriBaru: {
      x: 162,
      yFromTop: 184
    },

    checkPindahan: {
      x: 237,
      yFromTop: 184
    },

    noPendaftaran: {
      x: 457,
      yFromTop: 191,
      maxWidth: 90
    },

    // A. DATA CALON SANTRI / SISWA
    namaLengkap: {
      x: 193,
      yFromTop: 241,
      maxWidth: 350
    },

    checkLaki: {
      x: 192,
      yFromTop: 255,
      size: 8
    },

    checkPerempuan: {
      x: 256,
      yFromTop: 255,
      size: 8
    },

    ttl: {
      x: 193,
      yFromTop: 286,
      maxWidth: 350
    },

    nisn: {
      x: 193,
      yFromTop: 305,
      maxWidth: 350
    },

    nik: {
      x: 193,
      yFromTop: 325,
      maxWidth: 350
    },

    noKk: {
      x: 193,
      yFromTop: 344,
      maxWidth: 350
    },

    alamatLengkap: {
      x: 193,
      yFromTop: 364,
      maxWidth: 350
    },

    dusunDesa: {
      x: 193,
      yFromTop: 383,
      maxWidth: 350
    },

    kecamatanKab: {
      x: 193,
      yFromTop: 403,
      maxWidth: 350
    },

    anakKe: {
      x: 193,
      yFromTop: 421,
      maxWidth: 55
    },

    jumlahSaudara: {
      x: 258,
      yFromTop: 421,
      maxWidth: 65
    },

    checkKipYa: {
      x: 192,
      yFromTop: 435,
      size: 8
    },

    checkKipTidak: {
      x: 238,
      yFromTop: 435,
      size: 8
    },

    asalSekolah: {
      x: 193,
      yFromTop: 463,
      maxWidth: 350
    },

    tinggiBadan: {
      x: 193,
      yFromTop: 482,
      maxWidth: 65
    },

    beratBadan: {
      x: 275,
      yFromTop: 482,
      maxWidth: 65
    },

    // B. DATA ORANG TUA
    namaAyah: {
      x: 193,
      yFromTop: 531,
      maxWidth: 350
    },

    pekerjaanAyah: {
      x: 193,
      yFromTop: 550,
      maxWidth: 350
    },

    namaIbu: {
      x: 193,
      yFromTop: 567,
      maxWidth: 350
    },

    pekerjaanIbu: {
      x: 193,
      yFromTop: 585,
      maxWidth: 350
    },

    hpOrtu: {
      x: 193,
      yFromTop: 599,
      maxWidth: 350
    },

    // C. DATA WALI
    namaWali: {
      x: 193,
      yFromTop: 639,
      maxWidth: 350
    },

    pekerjaanWali: {
      x: 193,
      yFromTop: 658,
      maxWidth: 350
    },

    hpWali: {
      x: 193,
      yFromTop: 677,
      maxWidth: 350
    },

    // PAS FOTO 3 X 4 CM
    pasFotoBox: {
      x: 61,
      yFromTop: 749,
      width: 76,
      height: 100
    },

    // =====================================================
    // D. BAGIAN BAWAH FORMULIR - REVISI FIX-03
    // =====================================================

    // Tanggal setelah tulisan "Arongan,"
    tanggalTtd: {
      x: 433,
      yFromTop: 770,
      maxWidth: 110
    },

    // Nama Orang Tua / Wali
    // Dicetak rata tengah di bawah kolom tanda tangan.
    namaOrtuTtd: {
      x: 318,
      yFromTop: 830,
      maxWidth: 140,
      center: true
    },

    // Nama Calon Santri
    // Dicetak rata tengah di bawah kolom tanda tangan.
    namaSantriTtd: {
      x: 480,
      yFromTop: 830,
      maxWidth: 140,
      center: true
    }

  }

};


/* =========================================================
   1. NORMALISASI DATA
========================================================= */

function getPDFValue(record, upper, camel) {

  if (!record) return '';

  const value =
    record[upper] !== undefined && record[upper] !== null
      ? record[upper]
      : record[camel];

  if (value === undefined || value === null) return '';

  return String(value).trim();

}


function normalizePDFRecord(record) {

  return {

    NO_PENDAFTARAN:
      getPDFValue(record, 'NO_PENDAFTARAN', 'noPendaftaran'),

    TANGGAL_DAFTAR:
      getPDFValue(record, 'TANGGAL_DAFTAR', 'tanggalDaftar'),

    JENIS_PENDAFTARAN:
      getPDFValue(record, 'JENIS_PENDAFTARAN', 'jenisPendaftaran'),

    NAMA_LENGKAP:
      getPDFValue(record, 'NAMA_LENGKAP', 'namaLengkap'),

    JENIS_KELAMIN:
      getPDFValue(record, 'JENIS_KELAMIN', 'jenisKelamin'),

    TEMPAT_LAHIR:
      getPDFValue(record, 'TEMPAT_LAHIR', 'tempatLahir'),

    TANGGAL_LAHIR:
      getPDFValue(record, 'TANGGAL_LAHIR', 'tanggalLahir'),

    NISN:
      getPDFValue(record, 'NISN', 'nisn'),

    NIK:
      getPDFValue(record, 'NIK', 'nik'),

    NO_KK:
      getPDFValue(record, 'NO_KK', 'noKk'),

    ALAMAT_LENGKAP:
      getPDFValue(record, 'ALAMAT_LENGKAP', 'alamatLengkap'),

    DUSUN_DESA:
      getPDFValue(record, 'DUSUN_DESA', 'dusunDesa'),

    KECAMATAN_KABUPATEN:
      getPDFValue(record, 'KECAMATAN_KABUPATEN', 'kecamatanKabupaten'),

    ANAK_KE:
      getPDFValue(record, 'ANAK_KE', 'anakKe'),

    JUMLAH_SAUDARA:
      getPDFValue(record, 'JUMLAH_SAUDARA', 'jumlahSaudara'),

    MEMILIKI_KIP:
      getPDFValue(record, 'MEMILIKI_KIP', 'memilikiKip'),

    ASAL_SEKOLAH:
      getPDFValue(record, 'ASAL_SEKOLAH', 'asalSekolah'),

    TINGGI_BADAN:
      getPDFValue(record, 'TINGGI_BADAN', 'tinggiBadan'),

    BERAT_BADAN:
      getPDFValue(record, 'BERAT_BADAN', 'beratBadan'),

    NAMA_AYAH:
      getPDFValue(record, 'NAMA_AYAH', 'namaAyah'),

    PEKERJAAN_AYAH:
      getPDFValue(record, 'PEKERJAAN_AYAH', 'pekerjaanAyah'),

    NAMA_IBU:
      getPDFValue(record, 'NAMA_IBU', 'namaIbu'),

    PEKERJAAN_IBU:
      getPDFValue(record, 'PEKERJAAN_IBU', 'pekerjaanIbu'),

    HP_ORTU:
      getPDFValue(record, 'HP_ORTU', 'hpOrtu'),

    NAMA_WALI:
      getPDFValue(record, 'NAMA_WALI', 'namaWali'),

    PEKERJAAN_WALI:
      getPDFValue(record, 'PEKERJAAN_WALI', 'pekerjaanWali'),

    HP_WALI:
      getPDFValue(record, 'HP_WALI', 'hpWali'),

    URL_FOTO:
      getPDFValue(record, 'URL_FOTO', 'urlFoto')

  };

}


/* =========================================================
   2. FORMAT TANGGAL
========================================================= */

function formatPDFDate(value) {

  if (!value) return '';

  const str = String(value).trim();

  if (!str) return '';

  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }

  const slash = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);

  if (slash) {
    return [
      slash[1].padStart(2, '0'),
      slash[2].padStart(2, '0'),
      slash[3]
    ].join('-');
  }

  return str.split('T')[0].split(' ')[0];

}


/* =========================================================
   3. FIT TEXT
========================================================= */

function fitPDFText(text, font, fontSize, maxWidth) {

  let output = String(text);

  if (!maxWidth) {
    return {
      text: output,
      size: fontSize
    };
  }

  if (font.widthOfTextAtSize(output, fontSize) <= maxWidth) {
    return {
      text: output,
      size: fontSize
    };
  }

  let size = fontSize;

  while (size > PDF_TEMPLATE_CONFIG.MIN_FONT_SIZE) {

    size = Math.max(
      PDF_TEMPLATE_CONFIG.MIN_FONT_SIZE,
      Number((size - 0.4).toFixed(1))
    );

    if (font.widthOfTextAtSize(output, size) <= maxWidth) {
      return {
        text: output,
        size
      };
    }

  }

  const suffix = '...';

  let shortened = output;

  while (shortened.length > 0) {

    const candidate = shortened.trimEnd() + suffix;

    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      return {
        text: candidate,
        size
      };
    }

    shortened = shortened.slice(0, -1);

  }

  return {
    text: suffix,
    size
  };

}


/* =========================================================
   4. MENGGAMBAR TEKS
========================================================= */

function drawPDFText(
  page,
  value,
  coord,
  fontRegular,
  fontBold,
  scaleX,
  scaleY,
  pageHeight,
  options = {}
) {

  if (!coord || value === undefined || value === null) return;

  const text = String(value).trim();

  if (!text) return;

  const font = options.bold ? fontBold : fontRegular;

  const scale = Math.min(scaleX, scaleY);

  const fontSize =
    (options.size || PDF_TEMPLATE_CONFIG.FONT_SIZE) * scale;

  const maxWidth = coord.maxWidth
    ? coord.maxWidth * scaleX
    : undefined;

  const fitted = fitPDFText(
    text.replace(/\s+/g, ' '),
    font,
    fontSize,
    maxWidth
  );

  // KOORDINAT HORIZONTAL
  let x = coord.x * scaleX;

  // Khusus nama tanda tangan: rata tengah
  if (coord.center) {

    const textWidth = font.widthOfTextAtSize(
      fitted.text,
      fitted.size
    );

    x -= textWidth / 2;

  }

  // KOORDINAT VERTIKAL
  const y = pageHeight - (coord.yFromTop * scaleY);

  page.drawText(fitted.text, {

    x,
    y,

    size: fitted.size,

    font,

    color: PDFLib.rgb(
      PDF_TEMPLATE_CONFIG.COLOR.text.r,
      PDF_TEMPLATE_CONFIG.COLOR.text.g,
      PDF_TEMPLATE_CONFIG.COLOR.text.b
    )

  });

}


/* =========================================================
   5. TANDA CENTANG VEKTOR
========================================================= */

function drawPDFCheck(
  page,
  coord,
  scaleX,
  scaleY,
  pageHeight
) {

  if (!coord) return;

  const scale = Math.min(scaleX, scaleY);

  const size = (coord.size || 8) * scale;

  const x = coord.x * scaleX;

  const yTop = coord.yFromTop * scaleY;

  const yBottom = pageHeight - yTop - size;

  const color = PDFLib.rgb(
    PDF_TEMPLATE_CONFIG.COLOR.check.r,
    PDF_TEMPLATE_CONFIG.COLOR.check.g,
    PDF_TEMPLATE_CONFIG.COLOR.check.b
  );

  page.drawLine({

    start: {
      x: x + size * 0.08,
      y: yBottom + size * 0.43
    },

    end: {
      x: x + size * 0.38,
      y: yBottom + size * 0.12
    },

    thickness: 1.35 * scale,

    color

  });

  page.drawLine({

    start: {
      x: x + size * 0.38,
      y: yBottom + size * 0.12
    },

    end: {
      x: x + size * 0.95,
      y: yBottom + size * 0.91
    },

    thickness: 1.35 * scale,

    color

  });

}


/* =========================================================
   6. PAS FOTO
========================================================= */

async function getPDFImageBytes(source) {

  if (!source) return null;

  const value = String(source);

  // DATA URL BASE64
  if (value.startsWith('data:')) {

    const parts = value.split(',');

    if (parts.length < 2) {
      throw new Error('Format Data URL foto tidak valid.');
    }

    const mimeMatch = parts[0].match(/data:([^;]+)/);

    const mimeType = mimeMatch
      ? mimeMatch[1].toLowerCase()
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
  const response = await fetch(value);

  if (!response.ok) {
    throw new Error('Foto tidak dapat diunduh.');
  }

  const buffer = await response.arrayBuffer();

  return {
    bytes: new Uint8Array(buffer),
    mimeType: (
      response.headers.get('content-type') || 'image/jpeg'
    ).toLowerCase()
  };

}


async function embedPDFPhoto(pdfDoc, source) {

  const imageData = await getPDFImageBytes(source);

  if (!imageData) return null;

  if (imageData.mimeType.includes('png')) {
    return await pdfDoc.embedPng(imageData.bytes);
  }

  if (
    imageData.mimeType.includes('jpeg') ||
    imageData.mimeType.includes('jpg')
  ) {
    return await pdfDoc.embedJpg(imageData.bytes);
  }

  throw new Error(
    'Format foto tidak didukung. Gunakan JPG atau PNG.'
  );

}


function drawPDFPhoto(
  page,
  image,
  box,
  scaleX,
  scaleY,
  pageHeight
) {

  if (!image || !box) return;

  const x = box.x * scaleX;

  const width = box.width * scaleX;

  const height = box.height * scaleY;

  const yTop = box.yFromTop * scaleY;

  const yBottom = pageHeight - yTop - height;

  const imageDims = image.scale(1);

  const imageRatio = imageDims.width / imageDims.height;

  const boxRatio = width / height;

  let drawWidth;
  let drawHeight;

  if (imageRatio > boxRatio) {

    drawWidth = width;

    drawHeight = width / imageRatio;

  } else {

    drawHeight = height;

    drawWidth = height * imageRatio;

  }

  const offsetX = (width - drawWidth) / 2;

  const offsetY = (height - drawHeight) / 2;

  page.drawImage(image, {

    x: x + offsetX,

    y: yBottom + offsetY,

    width: drawWidth,

    height: drawHeight

  });

}


/* =========================================================
   7. DEBUG GRID
========================================================= */

function drawPDFDebugGrid(page, fontRegular) {

  const { width, height } = page.getSize();

  const color = PDFLib.rgb(0.85, 0.15, 0.15);

  for (let x = 0; x <= width; x += 25) {

    page.drawLine({

      start: { x, y: 0 },

      end: { x, y: height },

      thickness: 0.35,

      color,

      opacity: 0.35

    });

    page.drawText(String(x), {

      x: x + 2,

      y: height - 10,

      size: 6,

      font: fontRegular,

      color

    });

  }

  for (let y = 0; y <= height; y += 25) {

    page.drawLine({

      start: { x: 0, y },

      end: { x: width, y },

      thickness: 0.35,

      color,

      opacity: 0.35

    });

  }

}


/* =========================================================
   8. PENGISIAN DATA FORMULIR
========================================================= */

async function fillRecordOnPage(
  pdfDoc,
  page,
  recordData,
  photoSource,
  fontRegular,
  fontBold
) {

  const { width, height } = page.getSize();

  const scaleX = width / PDF_TEMPLATE_CONFIG.BASE_WIDTH;

  const scaleY = height / PDF_TEMPLATE_CONFIG.BASE_HEIGHT;

  const C = PDF_TEMPLATE_CONFIG.COORDS;

  const rec = normalizePDFRecord(recordData);

  const text = (value, coord, options = {}) => {

    drawPDFText(
      page,
      value,
      coord,
      fontRegular,
      fontBold,
      scaleX,
      scaleY,
      height,
      options
    );

  };

  const check = (coord) => {

    drawPDFCheck(
      page,
      coord,
      scaleX,
      scaleY,
      height
    );

  };


  // JENIS PENDAFTARAN

  if (rec.JENIS_PENDAFTARAN.toUpperCase() === 'PINDAHAN') {

    check(C.checkPindahan);

  } else {

    check(C.checkSantriBaru);

  }

  text(rec.NO_PENDAFTARAN, C.noPendaftaran, {
    bold: true,
    size: 9
  });


  // A. DATA CALON SANTRI

  text(rec.NAMA_LENGKAP, C.namaLengkap, {
    bold: true
  });

  const gender = rec.JENIS_KELAMIN.toLowerCase();

  if (gender.includes('perempuan')) {

    check(C.checkPerempuan);

  } else if (gender.includes('laki')) {

    check(C.checkLaki);

  }

  const tanggalLahir = formatPDFDate(rec.TANGGAL_LAHIR);

  const ttl = [
    rec.TEMPAT_LAHIR,
    tanggalLahir
  ].filter(Boolean).join(', ');

  text(ttl, C.ttl);

  text(rec.NISN, C.nisn);

  text(rec.NIK, C.nik);

  text(rec.NO_KK, C.noKk);

  text(rec.ALAMAT_LENGKAP, C.alamatLengkap, {
    size: 8.5
  });

  text(rec.DUSUN_DESA, C.dusunDesa);

  text(rec.KECAMATAN_KABUPATEN, C.kecamatanKab);

  text(rec.ANAK_KE, C.anakKe);

  text(rec.JUMLAH_SAUDARA, C.jumlahSaudara);


  // KIP

  if (rec.MEMILIKI_KIP.toLowerCase() === 'ya') {

    check(C.checkKipYa);

  } else {

    check(C.checkKipTidak);

  }


  text(rec.ASAL_SEKOLAH, C.asalSekolah);

  text(rec.TINGGI_BADAN, C.tinggiBadan);

  text(rec.BERAT_BADAN, C.beratBadan);


  // B. DATA ORANG TUA

  text(rec.NAMA_AYAH, C.namaAyah);

  text(rec.PEKERJAAN_AYAH, C.pekerjaanAyah);

  text(rec.NAMA_IBU, C.namaIbu);

  text(rec.PEKERJAAN_IBU, C.pekerjaanIbu);

  text(rec.HP_ORTU, C.hpOrtu);


  // C. DATA WALI

  text(rec.NAMA_WALI, C.namaWali);

  text(rec.PEKERJAAN_WALI, C.pekerjaanWali);

  text(rec.HP_WALI, C.hpWali);


  // =====================================================
  // D. BAGIAN BAWAH FORMULIR - REVISI FIX-03
  // =====================================================

  // 1. TANGGAL PENDAFTARAN
  // Ditulis setelah tulisan "Arongan,"
  text(
    formatPDFDate(rec.TANGGAL_DAFTAR),
    C.tanggalTtd,
    {
      size: 8.5
    }
  );


  // 2. NAMA ORANG TUA / WALI
  // Prioritas: Nama Wali, kemudian Ayah, kemudian Ibu.
  const namaOrangTua =
    rec.NAMA_WALI ||
    rec.NAMA_AYAH ||
    rec.NAMA_IBU ||
    '';

  text(
    namaOrangTua,
    C.namaOrtuTtd,
    {
      size: 8.5
    }
  );


  // 3. NAMA CALON SANTRI
  text(
    rec.NAMA_LENGKAP,
    C.namaSantriTtd,
    {
      size: 8.5
    }
  );


  // =====================================================
  // E. PAS FOTO
  // =====================================================

  const imageSource = photoSource || rec.URL_FOTO;

  if (imageSource) {

    try {

      const embeddedImage = await embedPDFPhoto(
        pdfDoc,
        imageSource
      );

      if (embeddedImage) {

        drawPDFPhoto(
          page,
          embeddedImage,
          C.pasFotoBox,
          scaleX,
          scaleY,
          height
        );

      }

    } catch (error) {

      console.warn(
        'Pas foto tidak dapat ditempelkan:',
        error.message
      );

    }

  }

}


/* =========================================================
   9. MEMUAT TEMPLATE PDF ASLI
========================================================= */

async function loadOfficialPDFTemplate() {

  const paths = [

    PDF_TEMPLATE_CONFIG.TEMPLATE_PATH,

    '/assets/templates/formulir_asli.pdf',

    'assets/templates/formulir_asli.pdf'

  ];

  for (const path of [...new Set(paths)]) {

    try {

      const response = await fetch(path, {
        cache: 'no-store'
      });

      if (response.ok) {

        return await response.arrayBuffer();

      }

    } catch (error) {

      console.warn('Template gagal dimuat:', path);

    }

  }

  throw new Error(
    'Template PDF asli tidak ditemukan. Periksa file assets/templates/formulir_asli.pdf pada hosting Cloudflare.'
  );

}


/* =========================================================
   10. FUNGSI UTAMA PDF
========================================================= */

async function generateOfficialFilledPDF(
  recordData = null,
  photoDataUrl = null
) {

  if (typeof PDFLib === 'undefined') {

    throw new Error(
      'PDFLib belum dimuat. Periksa pustaka pdf-lib pada halaman website.'
    );

  }

  const existingPdfBytes = await loadOfficialPDFTemplate();

  const pdfDoc = await PDFLib.PDFDocument.load(
    existingPdfBytes
  );

  const pages = pdfDoc.getPages();

  if (!pages.length) {

    throw new Error('Template PDF tidak memiliki halaman.');

  }

  const firstPage = pages[0];

  const { width, height } = firstPage.getSize();

  if (PDF_TEMPLATE_CONFIG.DEBUG_COORDS) {

    const debugFont = await pdfDoc.embedFont(
      PDFLib.StandardFonts.Helvetica
    );

    drawPDFDebugGrid(firstPage, debugFont);

  }

  // Jika tidak ada data, kembalikan PDF asli tanpa perubahan.
  if (recordData) {

    const fontRegular = await pdfDoc.embedFont(
      PDFLib.StandardFonts.Helvetica
    );

    const fontBold = await pdfDoc.embedFont(
      PDFLib.StandardFonts.HelveticaBold
    );

    await fillRecordOnPage(
      pdfDoc,
      firstPage,
      recordData,
      photoDataUrl,
      fontRegular,
      fontBold
    );

  }

  const pdfBytes = await pdfDoc.save();

  const blob = new Blob(
    [pdfBytes],
    { type: 'application/pdf' }
  );

  const blobUrl = URL.createObjectURL(blob);

  return {

    blobUrl,

    bytes: pdfBytes,

    pageSize: {
      width,
      height
    }

  };

}


/* =========================================================
   11. EKSPOR FUNGSI KE PUBLIC.JS DAN ADMIN.JS
========================================================= */

window.generateOfficialFilledPDF =
  generateOfficialFilledPDF;

window.PDF_TEMPLATE_CONFIG =
  PDF_TEMPLATE_CONFIG;

window.PDF_TEMPLATE_VERSION =
  'LUBADA-PDF-FIX-03';
