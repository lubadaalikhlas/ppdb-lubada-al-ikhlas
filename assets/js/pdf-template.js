
const PDF_TEMPLATE_CONFIG = {
  TEMPLATE_PATH: '/assets/templates/formulir_asli.pdf',

  BASE_WIDTH: 609.84,
  BASE_HEIGHT: 935.28,

  DEBUG_COORDS: false,

  COORDS: {

    // JENIS PENDAFTARAN
    checkSantriBaru: { x: 162, yFromTop: 190 },
    checkPindahan:   { x: 237, yFromTop: 190 },
    noPendaftaran:   { x: 457, yFromTop: 191, maxWidth: 100 },

    // A. DATA CALON SANTRI / SISWA

    namaLengkap:     { x: 193, yFromTop: 244, maxWidth: 385 },

    checkLaki:       { x: 193, yFromTop: 260 },
    checkPerempuan:  { x: 257, yFromTop: 260 },

    ttl:             { x: 193, yFromTop: 284, maxWidth: 385 },
    nisn:            { x: 193, yFromTop: 304, maxWidth: 385 },
    nik:             { x: 193, yFromTop: 324, maxWidth: 385 },
    noKk:            { x: 193, yFromTop: 344, maxWidth: 385 },
    alamatLengkap:   { x: 193, yFromTop: 364, maxWidth: 385 },
    dusunDesa:       { x: 193, yFromTop: 384, maxWidth: 385 },
    kecamatanKab:    { x: 193, yFromTop: 404, maxWidth: 385 },

    anakKe:          { x: 193, yFromTop: 424, maxWidth: 65 },
    jumlahSaudara:   { x: 280, yFromTop: 424, maxWidth: 75 },

    checkKipYa:      { x: 193, yFromTop: 444 },
    checkKipTidak:   { x: 237, yFromTop: 444 },

    asalSekolah:     { x: 193, yFromTop: 464, maxWidth: 385 },

    tinggiBadan:     { x: 193, yFromTop: 484, maxWidth: 75 },
    beratBadan:      { x: 282, yFromTop: 484, maxWidth: 75 },

    // B. DATA ORANG TUA

    namaAyah:        { x: 193, yFromTop: 530, maxWidth: 385 },
    pekerjaanAyah:   { x: 193, yFromTop: 549, maxWidth: 385 },
    namaIbu:         { x: 193, yFromTop: 568, maxWidth: 385 },
    pekerjaanIbu:    { x: 193, yFromTop: 586, maxWidth: 385 },
    hpOrtu:          { x: 193, yFromTop: 603, maxWidth: 385 },

    // C. DATA WALI

    namaWali:        { x: 193, yFromTop: 645, maxWidth: 385 },
    pekerjaanWali:   { x: 193, yFromTop: 663, maxWidth: 385 },
    hpWali:          { x: 193, yFromTop: 681, maxWidth: 385 },

    // PAS FOTO 3 X 4 CM

    pasFotoBox: {
      x: 60,
      yFromTop: 749,
      width: 76,
      height: 101
    },

    // TANGGAL PENDAFTARAN

    tanggalTtd: {
      x: 434,
      yFromTop: 743,
      maxWidth: 145
    }

  }
};
