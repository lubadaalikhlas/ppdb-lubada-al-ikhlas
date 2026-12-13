document.addEventListener('DOMContentLoaded', () => {
  initPublicPage();
});

let selectedFotoBase64 = null;
let selectedDokumenBase64 = null;

async function initPublicPage() {
  // Set logo default terlebih dahulu
  document.getElementById('headerLogo').src = API_CONFIG.DEFAULT_LOGO;
  document.getElementById('receiptLogo').src = API_CONFIG.DEFAULT_LOGO;

  // Ambil konfigurasi identitas Dayah dari backend
  try {
    const res = await callBackendAPI('getPublicConfig');
    if (res.success && res.data) {
      const cfg = res.data;
      document.getElementById('headerYayasan').textContent = cfg.NAMA_YAYASAN;
      document.getElementById('headerDayah').textContent = cfg.NAMA_DAYAH;
      document.getElementById('headerWilayah').textContent = cfg.ALAMAT_LENGKAP;
      document.getElementById('headerKontak').textContent = `Alamat: ${cfg.JALAN_KODEPOS} | Email: ${cfg.EMAIL} | Website: ${cfg.WEBSITE}`;
      document.getElementById('bannerTahun').textContent = cfg.TAHUN_PELAJARAN;

      // Sync juga ke kop bukti pendaftaran
      document.getElementById('recYayasan').textContent = cfg.NAMA_YAYASAN;
      document.getElementById('recDayah').textContent = cfg.NAMA_DAYAH;
      document.getElementById('recWilayah').textContent = cfg.ALAMAT_LENGKAP;
      document.getElementById('recKontak').textContent = `${cfg.JALAN_KODEPOS} | Email: ${cfg.EMAIL}`;
      document.getElementById('recTahun').textContent = cfg.TAHUN_PELAJARAN;

      if (cfg.LOGO_URL) {
        document.getElementById('headerLogo').src = cfg.LOGO_URL;
        document.getElementById('receiptLogo').src = cfg.LOGO_URL;
      }

      if (cfg.STATUS_PPDB === 'TUTUP') {
        showAlert('Mohon maaf, Pendaftaran Peserta Didik Baru (PPDB) saat ini sedang ditutup.', 'error');
        document.getElementById('btnSubmit').disabled = true;
      }
    }
  } catch (err) {
    console.warn('Menggunakan identitas default lokal:', err.message);
  }

  setupFormInteractions();
}

function setupFormInteractions() {
  const radios = document.querySelectorAll('input[name="jenisPendaftaran"]');
  const cardBaru = document.getElementById('cardSantriBaru');
  const cardPindah = document.getElementById('cardPindahan');
  const starAsal = document.getElementById('starAsalSekolah');
  const inputAsal = document.getElementById('asalSekolah');
  const pindahanDocWrapper = document.getElementById('pindahanDocWrapper');

  radios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'PINDAHAN') {
        cardPindah.classList.add('active');
        cardBaru.classList.remove('active');
        starAsal.classList.remove('hidden');
        inputAsal.required = true;
        pindahanDocWrapper.classList.remove('hidden');
      } else {
        cardBaru.classList.add('active');
        cardPindah.classList.remove('active');
        starAsal.classList.add('hidden');
        inputAsal.required = false;
        pindahanDocWrapper.classList.add('hidden');
        selectedDokumenBase64 = null;
        document.getElementById('inputDokumenPindahan').value = '';
      }
    });
  });

  // Validasi & Pratinjau Pas Foto (Max 2MB, JPG/JPEG/PNG)
  document.getElementById('inputPasFoto').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    const previewBox = document.getElementById('photoPreviewBox');
    selectedFotoBase64 = null;

    if (!file) {
      previewBox.innerHTML = '<span>Pratinjau<br>3×4 cm</span>';
      return;
    }

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      showAlert('Format pas foto harus JPG, JPEG, atau PNG.', 'error');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showAlert('Ukuran pas foto maksimal 2 MB.', 'error');
      e.target.value = '';
      return;
    }

    selectedFotoBase64 = await fileToBase64(file);
    previewBox.innerHTML = `<img src="data:${file.type};base64,${selectedFotoBase64.base64}" alt="Pratinjau Pas Foto">`;
  });

  // Validasi Dokumen Pindahan (Max 5MB, PDF/JPG/PNG)
  document.getElementById('inputDokumenPindahan').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    selectedDokumenBase64 = null;
    if (!file) return;

    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      showAlert('Format dokumen harus PDF, JPG, atau PNG.', 'error');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showAlert('Ukuran dokumen maksimal 5 MB.', 'error');
      e.target.value = '';
      return;
    }

    selectedDokumenBase64 = await fileToBase64(file);
  });

  // Pengiriman Formulir
  document.getElementById('ppdbForm').addEventListener('submit', handleFormSubmit);
}

async function handleFormSubmit(e) {
  e.preventDefault();
  hideAlert();

  const form = e.target;
  const jenisPendaftaran = form.querySelector('input[name="jenisPendaftaran"]:checked').value;

  // Validasi input wajib di sisi klien sebelum kirim
  const requiredFields = [
    { id: 'namaLengkap', label: 'Nama Lengkap' },
    { id: 'jenisKelamin', label: 'Jenis Kelamin' },
    { id: 'tempatLahir', label: 'Tempat Lahir' },
    { id: 'tanggalLahir', label: 'Tanggal Lahir' },
    { id: 'nik', label: 'NIK' },
    { id: 'noKk', label: 'Nomor Kartu Keluarga' },
    { id: 'alamatLengkap', label: 'Alamat Lengkap' },
    { id: 'dusunDesa', label: 'Dusun / Desa' },
    { id: 'kecamatanKabupaten', label: 'Kecamatan / Kabupaten' },
    { id: 'namaAyah', label: 'Nama Ayah Kandung' },
    { id: 'namaIbu', label: 'Nama Ibu Kandung' },
    { id: 'hpOrtu', label: 'Nomor HP / WhatsApp Orang Tua' }
  ];

  if (jenisPendaftaran === 'PINDAHAN') {
    requiredFields.push({ id: 'asalSekolah', label: 'Asal Sekolah (khusus pindahan)' });
  }

  for (const field of requiredFields) {
    const el = document.getElementById(field.id);
    if (!el.value || !el.value.trim()) {
      showAlert(`Kolom "${field.label}" wajib diisi.`, 'error');
      el.focus();
      return;
    }
  }

  if (!document.getElementById('checkPernyataan').checked) {
    showAlert('Anda wajib menyetujui pernyataan kebenaran data sebelum mengirim formulir.', 'error');
    return;
  }

  const btnSubmit = document.getElementById('btnSubmit');
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'SEDANG MENYIMPAN PENDAFTARAN...';

  try {
    const payloadData = {
      jenisPendaftaran: jenisPendaftaran,
      namaLengkap: document.getElementById('namaLengkap').value.trim(),
      jenisKelamin: document.getElementById('jenisKelamin').value,
      tempatLahir: document.getElementById('tempatLahir').value.trim(),
      tanggalLahir: document.getElementById('tanggalLahir').value,
      nisn: document.getElementById('nisn').value.trim(),
      nik: document.getElementById('nik').value.trim(),
      noKk: document.getElementById('noKk').value.trim(),
      alamatLengkap: document.getElementById('alamatLengkap').value.trim(),
      dusunDesa: document.getElementById('dusunDesa').value.trim(),
      kecamatanKabupaten: document.getElementById('kecamatanKabupaten').value.trim(),
      anakKe: document.getElementById('anakKe').value,
      jumlahSaudara: document.getElementById('jumlahSaudara').value,
      memilikiKip: document.getElementById('memilikiKip').value,
      asalSekolah: document.getElementById('asalSekolah').value.trim(),
      tinggiBadan: document.getElementById('tinggiBadan').value,
      beratBadan: document.getElementById('beratBadan').value,
      namaAyah: document.getElementById('namaAyah').value.trim(),
      pekerjaanAyah: document.getElementById('pekerjaanAyah').value.trim(),
      namaIbu: document.getElementById('namaIbu').value.trim(),
      pekerjaanIbu: document.getElementById('pekerjaanIbu').value.trim(),
      hpOrtu: document.getElementById('hpOrtu').value.trim(),
      namaWali: document.getElementById('namaWali').value.trim(),
      pekerjaanWali: document.getElementById('pekerjaanWali').value.trim(),
      hpWali: document.getElementById('hpWali').value.trim(),
      pasFoto: selectedFotoBase64,
      dokumenPindahan: selectedDokumenBase64
    };

    const response = await callBackendAPI('submitPendaftaran', { data: payloadData });

    if (response.success) {
      renderReceipt(response.receipt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showAlert(response.message || 'Gagal menyimpan pendaftaran.', 'error');
    }
  } catch (err) {
    showAlert('Terjadi kesalahan: ' + err.message, 'error');
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'KIRIM PENDAFTARAN';
  }
}

function renderReceipt(receipt) {
  document.getElementById('formSection').classList.add('hidden');
  document.getElementById('receiptSection').classList.remove('hidden');

  document.getElementById('recNoDaftar').textContent = receipt.noPendaftaran;
  document.getElementById('recTanggal').textContent = receipt.tanggalDaftar;
  document.getElementById('recTglSign').textContent = receipt.tanggalDaftar.split(' ')[0];
  document.getElementById('recJenis').textContent = receipt.jenisPendaftaran;
  document.getElementById('recNama').textContent = receipt.namaLengkap;
  document.getElementById('recGender').textContent = receipt.jenisKelamin;
  document.getElementById('recTtl').textContent = receipt.tempatTanggalLahir;
  document.getElementById('recNisn').textContent = receipt.nisn;
  document.getElementById('recAsal').textContent = receipt.asalSekolah;
  document.getElementById('recAyah').textContent = receipt.namaAyah;
  document.getElementById('recHp').textContent = receipt.hpOrtu;

  const recPhotoBox = document.getElementById('recPhotoBox');
  if (selectedFotoBase64) {
    recPhotoBox.innerHTML = `<img src="data:${selectedFotoBase64.mimeType};base64,${selectedFotoBase64.base64}" alt="Pas Foto">`;
  } else if (receipt.urlFoto) {
    recPhotoBox.innerHTML = `<img src="${receipt.urlFoto}" alt="Pas Foto">`;
  }
}

function showAlert(msg, type) {
  const box = document.getElementById('alertBox');
  box.textContent = msg;
  box.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
  box.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function hideAlert() {
  document.getElementById('alertBox').style.display = 'none';
}