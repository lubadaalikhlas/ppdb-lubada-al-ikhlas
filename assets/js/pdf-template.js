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
// ... existing code ...
