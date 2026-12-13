
/* =========================================================
   8. PENGISIAN DATA FORMULIR
   REVISI: BAGIAN BAWAH TANDA TANGAN DIKOSONGKAN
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
  } else if (rec.MEMILIKI_KIP.toLowerCase() === 'tidak') {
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
  // BAGIAN BAWAH FORMULIR SENGAJA TIDAK DIISI
  //
  // Tidak mencetak:
  // - Tanggal pendaftaran
  // - Nama calon santri pada kolom tanda tangan
  // - Nama orang tua/wali pada kolom tanda tangan
  //
  // Area tanda tangan dibiarkan kosong untuk pengisian
  // dan tanda tangan secara manual.
  // =====================================================

  // PAS FOTO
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
