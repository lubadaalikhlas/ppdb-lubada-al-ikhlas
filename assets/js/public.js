document.addEventListener('DOMContentLoaded', () => {
  initPublicPage();
});

let selectedFotoBase64 = null;
let selectedDokumenBase64 = null;
let lastSubmittedRecord = null;

async function initPublicPage() {
  applyOfficialLogoToImages(API_CONFIG.OFFICIAL_LOGO_URL);
  setupNavigation();
  setupFormInteractions();
  setupStatusCheckInteractions();

  try {
    const res = await callBackendAPI('getPublicConfig');
    if (res.success && res.data) {
      const cfg = res.data;
      document.getElementById('headerYayasan').textContent = cfg.NAMA_YAYASAN;
      document.getElementById('headerDayah').textContent = cfg.NAMA_DAYAH;
      document.getElementById('headerWilayah').textContent = cfg.ALAMAT_LENGKAP;
      document.getElementById('headerKontak').textContent = `${cfg.JALAN_KODEPOS} | Email: ${cfg.EMAIL} | Website: ${cfg.WEBSITE}`;
      
      document.querySelectorAll('.cfg-tahun').forEach(el => el.textContent = cfg.TAHUN_PELAJARAN);
      document.getElementById('recYayasan').textContent = cfg.NAMA_YAYASAN;
      document.getElementById('recDayah').textContent = cfg.NAMA_DAYAH;
      document.getElementById('recWilayah').textContent = cfg.ALAMAT_LENGKAP;
      document.getElementById('recKontak').textContent = `${cfg.JALAN_KODEPOS} | Email: ${cfg.EMAIL}`;
      document.getElementById('recTahun').textContent = cfg.TAHUN_PELAJARAN;

      if (cfg.INFO_JADWAL) document.getElementById('infoJadwalText').textContent = cfg.INFO_JADWAL;
      if (cfg.INFO_SYARAT) document.getElementById('infoSyaratText').textContent = cfg.INFO_SYARAT;
      if (cfg.KONTAK_PANITIA) document.getElementById('infoKontakPanitia').textContent = cfg.KONTAK_PANITIA;

      if (cfg.LOGO_URL) {
        applyOfficialLogoToImages(cfg.LOGO_URL);
      }

      if (cfg.STATUS_PPDB === 'TUTUP') {
        showAlert('Mohon maaf, Pendaftaran Peserta Didik Baru (PPDB) saat ini sedang ditutup.', 'error');
        document.getElementById('btnSubmit').disabled = true;
      }
    }
  } catch (err) {
    console.warn('Menggunakan konfigurasi lokal:', err.message);
  }
}

function setupNavigation() {
  document.querySelectorAll('.pub-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetView = btn.getAttribute('data-view');
      switchPublicView(targetView);
    });
  });
}

function switchPublicView(viewId) {
  hideAlert();
  ['homeView', 'formView', 'statusView', 'infoView', 'receiptView'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const activeEl = document.getElementById(viewId);
  if (activeEl) activeEl.classList.remove('hidden');

  document.querySelectorAll('.pub-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === viewId);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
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
    previewBox.innerHTML = `<img src="${selectedFotoBase64.dataUrl}" alt="Pratinjau Pas Foto">`;
  });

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

  document.getElementById('ppdbForm').addEventListener('submit', handleFormSubmit);

  // Tombol Unduh Formulir PDF Asli yang Sudah Terisi
  document.getElementById('btnDownloadOfficialPdf').addEventListener('click', async () => {
    if (!lastSubmittedRecord) return;
    const btn = document.getElementById('btnDownloadOfficialPdf');
    btn.disabled = true;
    btn.textContent = 'Menyiapkan PDF Resmi...';
    try {
      const photoUrl = selectedFotoBase64 ? selectedFotoBase64.dataUrl : lastSubmittedRecord.URL_FOTO;
      const { blobUrl } = await generateOfficialFilledPDF(lastSubmittedRecord, photoUrl);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `Formulir_PPDB_${lastSubmittedRecord.NO_PENDAFTARAN}_${lastSubmittedRecord.NAMA_LENGKAP}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      showAlert('Gagal membuat PDF template asli: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Unduh Formulir PDF Asli (Terisi)';
    }
  });
}

async function handleFormSubmit(e) {
  e.preventDefault();
  hideAlert();

  const form = e.target;
  const jenisPendaftaran = form.querySelector('input[name="jenisPendaftaran"]:checked').value;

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

    if (response.success && response.record) {
      lastSubmittedRecord = response.record;
      renderReceipt(response.record);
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

function renderReceipt(rec) {
  switchPublicView('receiptView');

  document.getElementById('topNoDaftarBadge').textContent = rec.NO_PENDAFTARAN;
  document.getElementById('recNoDaftar').textContent = rec.NO_PENDAFTARAN;
  document.getElementById('recTanggal').textContent = rec.TANGGAL_DAFTAR;
  document.getElementById('recTglSign').textContent = String(rec.TANGGAL_DAFTAR).split(' ')[0];
  document.getElementById('recJenis').textContent = rec.JENIS_PENDAFTARAN;
  document.getElementById('recNama').textContent = rec.NAMA_LENGKAP;
  document.getElementById('recGender').textContent = rec.JENIS_KELAMIN;
  document.getElementById('recTtl').textContent = `${rec.TEMPAT_LAHIR}, ${rec.TANGGAL_LAHIR}`;
  document.getElementById('recNisn').textContent = rec.NISN || '-';
  document.getElementById('recAsal').textContent = rec.ASAL_SEKOLAH || '-';
  document.getElementById('recAyah').textContent = rec.NAMA_AYAH;
  document.getElementById('recHp').textContent = rec.HP_ORTU;

  const recPhotoBox = document.getElementById('recPhotoBox');
  if (selectedFotoBase64) {
    recPhotoBox.innerHTML = `<img src="${selectedFotoBase64.dataUrl}" alt="Pas Foto">`;
  } else if (rec.URL_FOTO) {
    recPhotoBox.innerHTML = `<img src="${rec.URL_FOTO}" alt="Pas Foto">`;
  }
}

// ============================================================================
// CEK STATUS PENDAFTARAN (NO. PENDAFTARAN ATAU NIK)
// ============================================================================

function setupStatusCheckInteractions() {
  const methodRadios = document.querySelectorAll('input[name="searchMethod"]');
  const cardNo = document.getElementById('methodCardNo');
  const cardNik = document.getElementById('methodCardNik');
  const label = document.getElementById('statusQueryLabel');
  const input = document.getElementById('statusQueryInput');

  methodRadios.forEach(r => {
    r.addEventListener('change', (e) => {
      input.value = '';
      document.getElementById('statusResultContainer').innerHTML = '';
      if (e.target.value === 'NIK') {
        cardNik.classList.add('active');
        cardNo.classList.remove('active');
        label.innerHTML = 'Masukkan NIK Calon Santri (16 Digit) <span class="required-star">*</span>';
        input.placeholder = 'Contoh: 1115012345670001';
      } else {
        cardNo.classList.add('active');
        cardNik.classList.remove('active');
        label.innerHTML = 'Masukkan Nomor Pendaftaran <span class="required-star">*</span>';
        input.placeholder = 'Contoh: PSB-2728-0001';
      }
    });
  });

  document.getElementById('checkStatusForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const method = document.querySelector('input[name="searchMethod"]:checked').value;
    const query = input.value.trim();
    const container = document.getElementById('statusResultContainer');
    const btn = document.getElementById('btnCheckStatus');

    if (!query) return;

    btn.disabled = true;
    btn.textContent = 'Mencari Data Pendaftaran...';
    container.innerHTML = '';

    try {
      const res = await callBackendAPI('checkStatusPublic', { method, query });
      if (res.success && res.result) {
        const d = res.result;
        const statusLabelMap = {
          MENUNGGU_VERIFIKASI: { text: 'Menunggu Verifikasi', cls: 'badge-wait' },
          PERLU_PERBAIKAN: { text: 'Perlu Perbaikan', cls: 'badge-fix' },
          TERVERIFIKASI: { text: 'Terverifikasi / Diterima', cls: 'badge-ok' },
          DITERIMA: { text: 'Diterima', cls: 'badge-ok' },
          DITOLAK: { text: 'Ditolak', cls: 'badge-fix' }
        };
        const st = statusLabelMap[d.status] || { text: d.status, cls: 'badge-wait' };

        container.innerHTML = `
          <div style="border: 2px solid var(--emerald-primary); border-radius: 8px; padding: 1.25rem; background: var(--ivory-bg);">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E5E7EB; padding-bottom:0.75rem; margin-bottom:0.75rem;">
              <strong style="color:var(--emerald-dark); font-size:1.05rem;">HASIL PENCARIAN STATUS</strong>
              <span class="badge ${st.cls}" style="font-size:0.85rem; padding:0.35rem 0.85rem;">${st.text}</span>
            </div>
            <table class="receipt-table">
              <tr><td>1. Nomor Pendaftaran</td><td><strong>${d.noPendaftaran}</strong></td></tr>
              <tr><td>2. Nama Calon Santri</td><td><strong>${d.namaLengkap}</strong></td></tr>
              <tr><td>3. Asal Sekolah</td><td>${d.asalSekolah}</td></tr>
              <tr><td>4. Tanggal Pendaftaran</td><td>${d.tanggalDaftar}</td></tr>
              <tr><td>5. Status Pendaftaran</td><td><span class="badge ${st.cls}">${st.text}</span></td></tr>
              <tr><td>6. Catatan Panitia</td><td>${d.catatan || 'Tidak ada catatan tambahan.'}</td></tr>
            </table>
          </div>
        `;
      } else {
        container.innerHTML = `
          <div class="alert alert-error" style="display:block;">
            ${res.message || 'Data pendaftaran tidak ditemukan. Silakan periksa kembali nomor pendaftaran atau NIK Anda.'}
          </div>
        `;
      }
    } catch (err) {
      container.innerHTML = `<div class="alert alert-error" style="display:block;">${err.message}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Cek Status';
    }
  });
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