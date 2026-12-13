
/**
 * ============================================================
 * PDF ENGINE - PPDB DAYAH PESANTREN LUBADA AL-IKHLAS
 * TAHUN PELAJARAN 2027/2028
 * ============================================================
 *
 * FUNGSI:
 * 1. Mengisi PDF template asli tanpa mengubah desain.
 * 2. Mengisi data calon santri, orang tua, dan wali.
 * 3. Membuat tanda centang vektor.
 * 4. Menempelkan pas foto 3x4 cm.
 * 5. Menyesuaikan ukuran teks secara otomatis.
 * 6. Menghasilkan PDF siap cetak dan unduh.
 *
 * LIBRARY:
 * pdf-lib
 *
 * GLOBAL:
 * window.generateOfficialFilledPDF()
 * ============================================================
 */


/* ============================================================
   1. KONFIGURASI TEMPLATE DAN KOORDINAT
   ============================================================ */

const PDF_TEMPLATE_CONFIG = {

  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',

  // Ukuran aktual PDF asli
  BASE_WIDTH: 609.84,
  BASE_HEIGHT: 935.28,

  // Aktifkan untuk menampilkan grid koordinat
  DEBUG_COORDS: false,

  // Koordinat berdasarkan PDF asli
  // x = jarak dari kiri
  // yFromTop = jarak dari atas

  COORDS: {

    // JENIS PENDAFTARAN
    checkSantriBaru: {
      x: 132,
      yFromTop: 154
    },

    checkPindahan: {
      x: 193,
      yFromTop: 154
    },

    noPendaftaran: {
      x: 372,
      yFromTop: 154,
      maxWidth: 90
    },


    // A. DATA CALON SANTRI / SISWA

    namaLengkap: {
      x: 156,
      yFromTop: 197,
      maxWidth: 224
    },

    checkLaki: {
      x: 156,
      yFromTop: 216
    },

    checkPerempuan: {
      x: 208,
      yFromTop: 216
    },

    ttl: {
      x: 156,
      yFromTop: 232,
      maxWidth: 224
    },

    nisn: {
      x: 156,
      yFromTop: 248,
      maxWidth: 224
    },

    nik: {
      x: 156,
      yFromTop: 264,
      maxWidth: 224
    },

    noKk: {
      x: 156,
      yFromTop: 280,
      maxWidth: 224
    },

    alamatLengkap: {
      x: 156,
      yFromTop: 296,
      maxWidth: 224
    },

    dusunDesa: {
      x: 156,
      yFromTop: 312,
      maxWidth: 224
    },

    kecamatanKab: {
      x: 156,
      yFromTop: 328,
      maxWidth: 224
    },

    anakKe: {
      x: 156,
      yFromTop: 344,
      maxWidth: 45
    },

    jumlahSaudara: {
      x: 240,
      yFromTop: 344,
      maxWidth: 55
    },

    checkKipYa: {
      x: 156,
      yFromTop: 364
    },

    checkKipTidak: {
      x: 193,
      yFromTop: 364
    },

    asalSekolah: {
      x: 156,
      yFromTop: 376,
      maxWidth: 224
    },

    tinggiBadan: {
      x: 180,
      yFromTop: 392,
      maxWidth: 55
    },

    beratBadan: {
      x: 260,
      yFromTop: 392,
      maxWidth: 55
    },


    // B. DATA ORANG TUA

    namaAyah: {
      x: 156,
      yFromTop: 432,
      maxWidth: 215
    },

    pekerjaanAyah: {
      x: 156,
      yFromTop: 448,
      maxWidth: 215
    },

    namaIbu: {
      x: 156,
      yFromTop: 464,
      maxWidth: 215
    },

    pekerjaanIbu: {
      x: 156,
      yFromTop: 480,
      maxWidth: 215
    },

    hpOrtu: {
      x: 156,
      yFromTop: 496,
      maxWidth: 215
    },


    // C. DATA WALI

    namaWali: {
      x: 156,
      yFromTop: 526,
      maxWidth: 215
    },

    pekerjaanWali: {
      x: 156,
      yFromTop: 542,
      maxWidth: 215
    },

    hpWali: {
      x: 156,
      yFromTop: 558,
      maxWidth: 215
    },


    // PAS FOTO 3 X 4 CM

    pasFotoBox: {
      x: 49.5,
      yFromTop: 609,
      width: 61.5,
      height: 80.5
    },


    // TANGGAL PENDAFTARAN

    tanggalTtd: {
      x: 385,
      yFromTop: 604,
      maxWidth: 75
    }

  }

};


/* ============================================================
   2. FUNGSI TANDA CENTANG VEKTOR
   ============================================================ */

function drawVectorCheckmark(
  page,
  x,
  yBottom,
  size = 10,
  color = PDFLib.rgb(0.02, 0.25, 0.15)
) {

  const s = size;

  page.drawLine({
    start: {
      x: x,
      y: yBottom + s * 0.45
    },

    end: {
      x: x + s * 0.35,
      y: yBottom + s * 0.1
    },

    thickness: 1.8,
    color
  });

  page.drawLine({
    start: {
      x: x + s * 0.35,
      y: yBottom + s * 0.1
    },

    end: {
      x: x + s * 0.95,
      y: yBottom + s * 0.85
    },

    thickness: 1.8,
    color
  });

}


/* ============================================================
   3. FORMAT TANGGAL
   ============================================================ */

function formatCleanDate(rawDate) {

  if (!rawDate) return '';

  const str = String(rawDate).trim();

  const isoMatch = str.match(
    /^(\d{4})-(\d{2})-(\d{2})/
  );

  if (isoMatch) {

    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;

  }

  return str.split('T')[0];

}


/* ============================================================
   4. GRID KALIBRASI KOORDINAT
   ============================================================ */

function drawCalibrationGrid(page, fontRegular) {

  const { width, height } = page.getSize();

  const gridColor = PDFLib.rgb(0.85, 0.15, 0.15);

  page.drawText(
    `Page Size: ${width.toFixed(1)} x ${height.toFixed(1)} pt`,
    {
      x: 18,
      y: height - 12,
      size: 7.5,
      font: fontRegular,
      color: gridColor
    }
  );


  // Garis vertikal setiap 50 pt

  for (let x = 50; x < width; x += 50) {

    page.drawLine({

      start: {
        x,
        y: 0
      },

      end: {
        x,
        y: height
      },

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


  // Garis horizontal setiap 25 pt

  for (let yTop = 50; yTop < height; yTop += 25) {

    const yBottom = height - yTop;

    page.drawLine({

      start: {
        x: 0,
        y: yBottom
      },

      end: {
        x: width,
        y: yBottom
      },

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


/* ============================================================
   5. PENYESUAIAN UKURAN TEKS
   ============================================================ */

function fitTextToMaxWidth(
  text,
  font,
  fontSize,
  maxWidth
) {

  if (
    !maxWidth ||
    font.widthOfTextAtSize(text, fontSize) <= maxWidth
  ) {

    return {
      text,
      size: fontSize
    };

  }


  // Perkecil font sampai batas minimum 7.2 pt

  let currentSize = fontSize;

  while (currentSize > 7.2) {

    currentSize = Number(
      (currentSize - 0.5).toFixed(1)
    );

    if (
      font.widthOfTextAtSize(text, currentSize) <= maxWidth
    ) {

      return {
        text,
        size: currentSize
      };

    }

  }


  // Potong teks dengan ellipsis jika masih terlalu panjang

  const ellipsis = '...';

  let trimmed = text;

  while (trimmed.length > 0) {

    const candidate = trimmed + ellipsis;

    if (
      font.widthOfTextAtSize(candidate, currentSize) <= maxWidth
    ) {

      return {
        text: candidate,
        size: currentSize
      };

    }

    trimmed = trimmed.slice(0, -1);

  }


  return {
    text: ellipsis,
    size: currentSize
  };

}


/* ============================================================
   6. NORMALISASI DATA PENDAFTAR
   ============================================================ */

function normalizeRecordData(recordData = {}) {

  const get = (upper, camel, fallback = '') => {

    const value = recordData[upper] !== undefined &&
      recordData[upper] !== null &&
      recordData[upper] !== ''
      ? recordData[upper]
      : recordData[camel];

    return value === undefined || value === null
      ? fallback
      : value;

  };


  return {

    NO_PENDAFTARAN: get(
      'NO_PENDAFTARAN',
      'noPendaftaran'
    ),

    TANGGAL_DAFTAR: get(
      'TANGGAL_DAFTAR',
      'tanggalDaftar'
    ),

    JENIS_PENDAFTARAN: String(
      get(
        'JENIS_PENDAFTARAN',
        'jenisPendaftaran',
        'SANTRI BARU'
      )
    ).trim().toUpperCase(),

    NAMA_LENGKAP: get(
      'NAMA_LENGKAP',
      'namaLengkap'
    ),

    JENIS_KELAMIN: String(
      get(
        'JENIS_KELAMIN',
        'jenisKelamin'
      )
    ).trim().toLowerCase(),

    TEMPAT_LAHIR: get(
      'TEMPAT_LAHIR',
      'tempatLahir'
    ),

    TANGGAL_LAHIR: get(
      'TANGGAL_LAHIR',
      'tanggalLahir'
    ),

    NISN: get('NISN', 'nisn'),

    NIK: get('NIK', 'nik'),

    NO_KK: get('NO_KK', 'noKk'),

    ALAMAT_LENGKAP: get(
      'ALAMAT_LENGKAP',
      'alamatLengkap'
    ),

    DUSUN_DESA: get(
      'DUSUN_DESA',
      'dusunDesa'
    ),

    KECAMATAN_KABUPATEN: get(
      'KECAMATAN_KABUPATEN',
      'kecamatanKabupaten'
    ),

    ANAK_KE: get(
      'ANAK_KE',
      'anakKe'
    ),

    JUMLAH_SAUDARA: get(
      'JUMLAH_SAUDARA',
      'jumlahSaudara'
    ),

    MEMILIKI_KIP: String(
      get(
        'MEMILIKI_KIP',
        'memilikiKip',
        'Tidak'
      )
    ).trim().toLowerCase(),

    ASAL_SEKOLAH: get(
      'ASAL_SEKOLAH',
      'asalSekolah'
    ),

    TINGGI_BADAN: get(
      'TINGGI_BADAN',
      'tinggiBadan'
    ),

    BERAT_BADAN: get(
      'BERAT_BADAN',
      'beratBadan'
    ),

    NAMA_AYAH: get(
      'NAMA_AYAH',
      'namaAyah'
    ),

    PEKERJAAN_AYAH: get(
      'PEKERJAAN_AYAH',
      'pekerjaanAyah'
    ),

    NAMA_IBU: get(
      'NAMA_IBU',
      'namaIbu'
    ),

    PEKERJAAN_IBU: get(
      'PEKERJAAN_IBU',
      'pekerjaanIbu'
    ),

    HP_ORTU: get(
      'HP_ORTU',
      'hpOrtu'
    ),

    NAMA_WALI: get(
      'NAMA_WALI',
      'namaWali'
    ),

    PEKERJAAN_WALI: get(
      'PEKERJAAN_WALI',
      'pekerjaanWali'
    ),

    HP_WALI: get(
      'HP_WALI',
      'hpWali'
    )

  };

}


/* ============================================================
   7. PENGAMBILAN BYTE GAMBAR
   ============================================================ */

async function fetchImageBytes(source) {

  if (!source) return null;


  // Gambar berbentuk Base64 Data URL

  if (String(source).startsWith('data:')) {

    const [meta, b64] = String(source).split(',');

    if (!b64) {
      throw new Error('Format Data URL foto tidak valid.');
    }

    const mimeMatch = meta.match(
      /data:(.*?);base64/
    );

    const mimeType = mimeMatch
      ? mimeMatch[1]
      : 'image/jpeg';

    const binary = atob(b64);

    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {

      bytes[i] = binary.charCodeAt(i);

    }

    return {
      bytes,
      mimeType
    };

  }


  // Gambar berbentuk URL

  const resp = await fetch(source);

  if (!resp.ok) {

    throw new Error(
      `Gagal mengambil foto. HTTP ${resp.status}`
    );

  }

  const buf = await resp.arrayBuffer();

  const mimeType =
    resp.headers.get('content-type') || 'image/jpeg';

  return {

    bytes: new Uint8Array(buf),
    mimeType

  };

}


/* ============================================================
   8. PENEMPATAN PAS FOTO PROPORSIONAL
   ============================================================ */

function drawProportionalPhoto(
  page,
  embeddedImage,
  box,
  pageHeight,
  scaleX,
  scaleY
) {

  const boxX = box.x * scaleX;

  const boxWidth = box.width * scaleX;

  const boxHeight = box.height * scaleY;

  const boxYTop = box.yFromTop * scaleY;

  const boxYBottom =
    pageHeight - boxYTop - boxHeight;


  const imgDims = embeddedImage.scale(1);

  const imgRatio =
    imgDims.width / imgDims.height;

  const boxRatio =
    boxWidth / boxHeight;


  let drawWidth;
  let drawHeight;


  // Aspect Fit: menjaga proporsi foto

  if (imgRatio > boxRatio) {

    drawWidth = boxWidth;

    drawHeight = boxWidth / imgRatio;

  } else {

    drawHeight = boxHeight;

    drawWidth = boxHeight * imgRatio;

  }


  const offsetX =
    boxX + (boxWidth - drawWidth) / 2;

  const offsetY =
    boxYBottom + (boxHeight - drawHeight) / 2;


  page.drawImage(embeddedImage, {

    x: offsetX,

    y: offsetY,

    width: drawWidth,

    height: drawHeight

  });

}


/* ============================================================
   9. FUNGSI PENGISIAN SELURUH DATA FORMULIR
   ============================================================ */

async function fillRecordOnPage(
  pdfDoc,
  page,
  recordData,
  photoUrlOrDataUrl,
  fontRegular,
  fontBold
) {

  const {
    width,
    height
  } = page.getSize();


  const scaleX =
    width / PDF_TEMPLATE_CONFIG.BASE_WIDTH;

  const scaleY =
    height / PDF_TEMPLATE_CONFIG.BASE_HEIGHT;

  const checkScale =
    Math.min(scaleX, scaleY);


  const C = PDF_TEMPLATE_CONFIG.COORDS;

  const rec = normalizeRecordData(recordData);


  const textColor = PDFLib.rgb(
    0.06,
    0.09,
    0.16
  );


  // Fungsi menggambar teks

  const drawText = (
    val,
    coord,
    size = 9.2,
    bold = false
  ) => {

    if (
      !coord ||
      val === undefined ||
      val === null ||
      String(val).trim() === ''
    ) {
      return;
    }


    const rawStr = String(val)
      .trim()
      .replace(/\s+/g, ' ');


    const usedFont = bold
      ? fontBold
      : fontRegular;


    const scaledBaseSize =
      size * checkScale;


    const maxW = coord.maxWidth
      ? coord.maxWidth * scaleX
      : undefined;


    const fitted = fitTextToMaxWidth(
      rawStr,
      usedFont,
      scaledBaseSize,
      maxW
    );


    const xPos =
      coord.x * scaleX;

    const yBottom =
      height - (coord.yFromTop * scaleY);


    page.drawText(fitted.text, {

      x: xPos,

      y: yBottom,

      size: fitted.size,

      font: usedFont,

      color: textColor

    });

  };


  // Fungsi menggambar tanda centang

  const drawCheck = (coord) => {

    if (!coord) return;

    const xPos =
      coord.x * scaleX;

    const yBottom =
      height - (coord.yFromTop * scaleY);


    drawVectorCheckmark(
      page,
      xPos,
      yBottom,
      10 * checkScale
    );

  };


  /* ----------------------------------------------------------
     JENIS PENDAFTARAN
     ---------------------------------------------------------- */

  if (
    rec.JENIS_PENDAFTARAN === 'PINDAHAN'
  ) {

    drawCheck(C.checkPindahan);

  } else {

    drawCheck(C.checkSantriBaru);

  }


  drawText(
    rec.NO_PENDAFTARAN,
    C.noPendaftaran,
    10.5,
    true
  );


  /* ----------------------------------------------------------
     A. DATA CALON SANTRI / SISWA
     ---------------------------------------------------------- */

  drawText(
    rec.NAMA_LENGKAP,
    C.namaLengkap,
    9.5,
    true
  );


  if (
    rec.JENIS_KELAMIN === 'perempuan'
  ) {

    drawCheck(C.checkPerempuan);

  } else if (
    rec.JENIS_KELAMIN === 'laki-laki' ||
    rec.JENIS_KELAMIN === 'laki laki' ||
    rec.JENIS_KELAMIN === 'laki'
  ) {

    drawCheck(C.checkLaki);

  }


  const cleanTglLahir =
    formatCleanDate(rec.TANGGAL_LAHIR);


  const ttlGabung = [
    rec.TEMPAT_LAHIR,
    cleanTglLahir
  ].filter(Boolean).join(', ');


  drawText(ttlGabung, C.ttl);

  drawText(rec.NISN, C.nisn);

  drawText(rec.NIK, C.nik);

  drawText(rec.NO_KK, C.noKk);

  drawText(
    rec.ALAMAT_LENGKAP,
    C.alamatLengkap,
    8.8
  );

  drawText(rec.DUSUN_DESA, C.dusunDesa);

  drawText(
    rec.KECAMATAN_KABUPATEN,
    C.kecamatanKab
  );

  drawText(rec.ANAK_KE, C.anakKe);

  drawText(
    rec.JUMLAH_SAUDARA,
    C.jumlahSaudara
  );


  // STATUS KIP

  if (rec.MEMILIKI_KIP === 'ya') {

    drawCheck(C.checkKipYa);

  } else {

    drawCheck(C.checkKipTidak);

  }


  drawText(
    rec.ASAL_SEKOLAH,
    C.asalSekolah
  );

  drawText(
    rec.TINGGI_BADAN,
    C.tinggiBadan
  );

  drawText(
    rec.BERAT_BADAN,
    C.beratBadan
  );


  /* ----------------------------------------------------------
     B. DATA ORANG TUA
     ---------------------------------------------------------- */

  drawText(rec.NAMA_AYAH, C.namaAyah);

  drawText(
    rec.PEKERJAAN_AYAH,
    C.pekerjaanAyah
  );

  drawText(rec.NAMA_IBU, C.namaIbu);

  drawText(
    rec.PEKERJAAN_IBU,
    C.pekerjaanIbu
  );

  drawText(rec.HP_ORTU, C.hpOrtu);


  /* ----------------------------------------------------------
     C. DATA WALI
     ---------------------------------------------------------- */

  drawText(rec.NAMA_WALI, C.namaWali);

  drawText(
    rec.PEKERJAAN_WALI,
    C.pekerjaanWali
  );

  drawText(rec.HP_WALI, C.hpWali);


  /* ----------------------------------------------------------
     TANGGAL PENDAFTARAN
     ---------------------------------------------------------- */

  const tglDaftarClean =
    formatCleanDate(rec.TANGGAL_DAFTAR);


  drawText(
    tglDaftarClean,
    C.tanggalTtd
  );


  /* ----------------------------------------------------------
     PAS FOTO 3 X 4 CM
     ---------------------------------------------------------- */

  if (
    photoUrlOrDataUrl &&
    C.pasFotoBox
  ) {

    try {

      const imgBytes =
        await fetchImageBytes(photoUrlOrDataUrl);


      if (imgBytes) {

        let embeddedImage;

        const mime = String(
          imgBytes.mimeType
        ).toLowerCase();


        if (mime.includes('png')) {

          embeddedImage = await pdfDoc.embedPng(
            imgBytes.bytes
          );

        } else if (
          mime.includes('jpeg') ||
          mime.includes('jpg')
        ) {

          embeddedImage = await pdfDoc.embedJpg(
            imgBytes.bytes
          );

        } else {

          throw new Error(
            `Format foto tidak didukung: ${mime}`
          );

        }


        drawProportionalPhoto(
          page,
          embeddedImage,
          C.pasFotoBox,
          height,
          scaleX,
          scaleY
        );

      }

    } catch (photoErr) {

      console.warn(
        'Pas foto gagal ditempelkan ke PDF:',
        photoErr.message
      );

    }

  }

}


/* ============================================================
   10. MEMUAT TEMPLATE PDF ASLI
   ============================================================ */

async function loadTemplatePdfBytes() {

  const candidatePaths = [

    '/assets/templates/formulir_asli.pdf',

    './assets/templates/formulir_asli.pdf',

    '/Formulir_PPDB_Lubada_Al-Ikhlas_2027-2028 (OKE).pdf.pdf'

  ];


  for (const path of candidatePaths) {

    try {

      const response = await fetch(path, {

        cache: 'no-store'

      });


      if (response.ok) {

        const bytes = await response.arrayBuffer();


        // Validasi header PDF

        if (
          bytes.byteLength >= 5 &&
          new TextDecoder().decode(
            bytes.slice(0, 5)
          ) === '%PDF-'
        ) {

          return bytes;

        }

      }

    } catch (error) {

      console.warn(
        'Gagal memuat template:',
        path,
        error
      );

    }

  }


  throw new Error(

    'File template PDF asli tidak dapat dimuat. ' +

    'Pastikan file tersedia di folder ' +

    '/assets/templates/formulir_asli.pdf.'

  );

}


/* ============================================================
   11. FUNGSI UTAMA GENERATE PDF
   ============================================================ */

async function generateOfficialFilledPDF(
  recordData = null,
  photoUrlOrDataUrl = null
) {

  // Pastikan PDFLib tersedia

  if (
    typeof PDFLib === 'undefined'
  ) {

    throw new Error(
      'Pustaka PDFLib belum dimuat. ' +
      'Periksa koneksi internet dan library.'
    );

  }


  // Ambil template PDF

  const existingPdfBytes =
    await loadTemplatePdfBytes();


  // Buka dokumen asli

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


  // Font standar

  const fontRegular = await pdfDoc.embedFont(
    PDFLib.StandardFonts.Helvetica
  );


  const fontBold = await pdfDoc.embedFont(
    PDFLib.StandardFonts.HelveticaBold
  );


  // Debug grid

  if (
    PDF_TEMPLATE_CONFIG.DEBUG_COORDS
  ) {

    drawCalibrationGrid(
      firstPage,
      fontRegular
    );

  }


  // Isi data apabila tersedia

  if (recordData) {

    await fillRecordOnPage(

      pdfDoc,

      firstPage,

      recordData,

      photoUrlOrDataUrl,

      fontRegular,

      fontBold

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

    blobUrl,

    pageSize

  };

}


/* ============================================================
   12. EKSPOR FUNGSI KE GLOBAL WINDOW
   ============================================================ */

window.generateOfficialFilledPDF =
  generateOfficialFilledPDF;


/* ============================================================
   SELESAI - PDF ENGINE PPDB LUBADA AL-IKHLAS 2027/2028
   ============================================================ */
