let currentUser = null;
let allPendaftarCache = [];
let publicSettingsCache = {};
let admFotoBase64 = null;
let admDokumenBase64 = null;

document.addEventListener('DOMContentLoaded', () => {
  applyOfficialLogoToImages(API_CONFIG.OFFICIAL_LOGO_URL);
  checkExistingSession();
  setupAdminEvents();
});

function checkExistingSession() {
  const token = sessionStorage.getItem('ppdb_admin_token');
  const userStr = sessionStorage.getItem('ppdb_admin_user');
  if (token && userStr) {
    currentUser = JSON.parse(userStr);
    showAdminDashboard();
  }
}

function setupAdminEvents() {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnLogin');
    const alertBox = document.getElementById('loginAlert');
    alertBox.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'MEMERIKSA AKUN...';

    try {
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;
      const res = await callBackendAPI('login', { username, password });

      if (res.success) {
        sessionStorage.setItem('ppdb_admin_token', res.token);
        sessionStorage.setItem('ppdb_admin_user', JSON.stringify(res.user));
        currentUser = res.user;
        showAdminDashboard();
      } else {
        alertBox.textContent = res.message || 'Login gagal.';
        alertBox.style.display = 'block';
      }
    } catch (err) {
      alertBox.textContent = err.message;
      alertBox.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'MASUK KE PANEL ADMIN';
    }
  });

  // Navigasi 11 Menu Sidebar
  document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
    item.addEventListener('click', () => {
      switchAdminTab(item.getAttribute('data-tab'));
    });
  });

  // Menu 8: Ekspor Excel langsung
  document.getElementById('navExportExcel').addEventListener('click', () => {
    exportLaporanToCSV();
  });

  // Menu 11: Logout
  document.getElementById('btnLogout').addEventListener('click', () => {
    sessionStorage.removeItem('ppdb_admin_token');
    sessionStorage.removeItem('ppdb_admin_user');
    window.location.reload();
  });

  // Filter Data Pendaftar
  ['filterSearch', 'filterJenis', 'filterGender', 'filterStatus'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => renderPendaftarTable());
  });

  // Pendaftaran oleh Admin (Upload & Submit)
  document.getElementById('admInputFoto').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    admFotoBase64 = f ? await fileToBase64(f) : null;
  });
  document.getElementById('admInputDokumen').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    admDokumenBase64 = f ? await fileToBase64(f) : null;
  });
  document.getElementById('adminDirectForm').addEventListener('submit', handleAdminDirectRegistration);

  // Menu 5: Cetak Formulir PDF Asli
  document.getElementById('btnPreviewOfficialPdf').addEventListener('click', () => renderOfficialPdfInAdmin(false));
  document.getElementById('btnDownloadAdminPdf').addEventListener('click', () => renderOfficialPdfInAdmin(true));

  // Menu 6: Kartu Pendaftaran
  document.getElementById('selectPendaftarForCard').addEventListener('change', (e) => {
    renderAdminCardPreview(e.target.value);
  });

  // Menu 7: Filter Rekapitulasi
  document.getElementById('reportFilterType').addEventListener('change', () => renderLaporanTable());

  // Menu 9: Simpan Pengaturan & Petugas
  document.getElementById('formSettings').addEventListener('submit', handleSaveSettingsForm);
  document.getElementById('formPetugas').addEventListener('submit', handleSavePetugasForm);
}

function switchAdminTab(tab) {
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.getAttribute('data-tab') === tab);
  });

  document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
  const targetSec = document.getElementById('tab-' + tab);
  if (targetSec) targetSec.classList.remove('hidden');

  if (tab === 'dashboard') loadDashboard();
  if (tab === 'pendaftar') loadPendaftar();
  if (tab === 'verifikasi') renderVerifikasiTable();
  if (tab === 'cetakFormulir') populatePendaftarSelects();
  if (tab === 'kartuPendaftaran') {
    populatePendaftarSelects();
    const sel = document.getElementById('selectPendaftarForCard');
    if (sel.value) renderAdminCardPreview(sel.value);
  }
  if (tab === 'rekapitulasi') renderLaporanTable();
  if (tab === 'pengaturan') {
    loadAdminSettings();
    loadPetugasData();
  }
  if (tab === 'logAktivitas') loadLogsOnly();
}

function showAdminDashboard() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('adminAppView').classList.remove('hidden');
  document.getElementById('sidebarUserInfo').textContent = `${currentUser.namaLengkap} (${currentUser.role})`;

  if (currentUser.role !== 'ADMIN') {
    document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
  }

  loadDashboard();
  loadPendaftar();
}

async function loadDashboard() {
  try {
    const res = await callBackendAPI('getDashboardData');
    if (res.success) {
      const s = res.data;
      if (res.settings) {
        publicSettingsCache = res.settings;
        if (res.settings.LOGO_URL) applyOfficialLogoToImages(res.settings.LOGO_URL);
      }
      document.getElementById('statTotal').textContent = s.total;
      document.getElementById('statBaru').textContent = s.santriBaru;
      document.getElementById('statPindahan').textContent = s.pindahan;
      document.getElementById('statLaki').textContent = s.lakiLaki;
      document.getElementById('statPerempuan').textContent = s.perempuan;
      document.getElementById('statMenunggu').textContent = s.menunggu;
      document.getElementById('statTerverifikasi').textContent = s.terverifikasi;
      renderSimpleChart(s);
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
}

function renderSimpleChart(s) {
  const max = Math.max(s.total, 1);
  const bars = [
    { label: 'Santri Baru', val: s.santriBaru, color: '#065F46' },
    { label: 'Pindahan', val: s.pindahan, color: '#B48A3E' },
    { label: 'Laki-laki', val: s.lakiLaki, color: '#0284C7' },
    { label: 'Perempuan', val: s.perempuan, color: '#DB2777' },
    { label: 'Terverifikasi / Diterima', val: s.terverifikasi, color: '#059669' }
  ];

  document.getElementById('simpleBarChart').innerHTML = bars.map(b => {
    const pct = Math.round((b.val / max) * 100);
    return `
      <div>
        <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:0.2rem;">
          <span>${b.label}</span>
          <strong>${b.val} (${pct}%)</strong>
        </div>
        <div style="background:#E5E7EB; height:10px; border-radius:5px; overflow:hidden;">
          <div style="background:${b.color}; width:${pct}%; height:100%;"></div>
        </div>
      </div>
    `;
  }).join('');
}

async function loadPendaftar() {
  try {
    const res = await callBackendAPI('getPendaftarList');
    if (res.success) {
      allPendaftarCache = res.data;
      renderPendaftarTable();
      renderVerifikasiTable();
      renderLaporanTable();
      populatePendaftarSelects();
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
}

function getStatusBadgeClass(status) {
  if (status === 'TERVERIFIKASI' || status === 'DITERIMA') return 'badge-ok';
  if (status === 'PERLU_PERBAIKAN' || status === 'DITOLAK') return 'badge-fix';
  return 'badge-wait';
}

function renderPendaftarTable() {
  const q = document.getElementById('filterSearch').value.toLowerCase();
  const jenis = document.getElementById('filterJenis').value;
  const gender = document.getElementById('filterGender').value;
  const status = document.getElementById('filterStatus').value;

  const filtered = allPendaftarCache.filter(r => {
    const matchQ = !q || String(r.NAMA_LENGKAP).toLowerCase().includes(q) || String(r.NO_PENDAFTARAN).toLowerCase().includes(q);
    const matchJenis = !jenis || r.JENIS_PENDAFTARAN === jenis;
    const matchGender = !gender || r.JENIS_KELAMIN === gender;
    const matchStatus = !status || r.STATUS_VERIFIKASI === status;
    return matchQ && matchJenis && matchGender && matchStatus;
  });

  const tbody = document.getElementById('tablePendaftarBody');
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Tidak ada data pendaftar yang sesuai.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(r => `
    <tr>
      <td><strong>${r.NO_PENDAFTARAN}</strong></td>
      <td>${r.NAMA_LENGKAP}</td>
      <td>${r.JENIS_PENDAFTARAN}</td>
      <td>${r.JENIS_KELAMIN === 'Laki-laki' ? 'L' : 'P'}</td>
      <td>${r.sumber_pendaftaran || 'Publik'}</td>
      <td><span class="badge ${getStatusBadgeClass(r.STATUS_VERIFIKASI)}">${r.STATUS_VERIFIKASI}</span></td>
      <td>
        <button class="btn btn-sm btn-primary" onclick="openDetailModal('${r.NO_PENDAFTARAN}')">Detail / Edit</button>
      </td>
    </tr>
  `).join('');
}

function renderVerifikasiTable() {
  const tbody = document.getElementById('tableVerifikasiBody');
  if (!tbody) return;
  if (allPendaftarCache.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Belum ada data pendaftar.</td></tr>';
    return;
  }

  tbody.innerHTML = allPendaftarCache.map(r => `
    <tr>
      <td><strong>${r.NO_PENDAFTARAN}</strong></td>
      <td>${r.NAMA_LENGKAP}</td>
      <td>${r.JENIS_PENDAFTARAN}</td>
      <td>
        ${r.URL_FOTO ? `<a href="${r.URL_FOTO}" target="_blank">Foto</a>` : 'Tanpa Foto'} | 
        ${r.URL_DOKUMEN ? `<a href="${r.URL_DOKUMEN}" target="_blank">Dokumen</a>` : '-'}
      </td>
      <td><span class="badge ${getStatusBadgeClass(r.STATUS_VERIFIKASI)}">${r.STATUS_VERIFIKASI}</span></td>
      <td>
        <button class="btn btn-sm btn-gold" onclick="openDetailModal('${r.NO_PENDAFTARAN}')">Periksa & Verifikasi</button>
      </td>
    </tr>
  `).join('');
}

// MENU 3: PENDAFTARAN LANGSUNG OLEH ADMIN
async function handleAdminDirectRegistration(e) {
  e.preventDefault();
  const btn = document.getElementById('btnSubmitAdminReg');
  btn.disabled = true;
  btn.textContent = 'MENYIMPAN PENDAFTARAN...';

  try {
    const formData = new FormData(e.target);
    const dataObj = Object.fromEntries(formData.entries());
    dataObj.pasFoto = admFotoBase64;
    dataObj.dokumenPindahan = admDokumenBase64;

    const res = await callBackendAPI('adminSubmitPendaftaran', { data: dataObj });
    if (res.success && res.record) {
      showAdminAlert(`Pendaftaran oleh Admin berhasil! Nomor Pendaftaran: ${res.record.NO_PENDAFTARAN}`, 'success');
      e.target.reset();
      admFotoBase64 = null;
      admDokumenBase64 = null;
      await loadPendaftar();
      loadDashboard();
      // Langsung tawarkan cetak formulir atau kartu
      openDetailModal(res.record.NO_PENDAFTARAN);
    } else {
      showAdminAlert(res.message || 'Gagal menyimpan pendaftaran.', 'error');
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'SIMPAN PENDAFTARAN OLEH ADMIN';
  }
}

function openDetailModal(noPendaftaran) {
  const r = allPendaftarCache.find(item => item.NO_PENDAFTARAN === noPendaftaran);
  if (!r) return;

  document.getElementById('modalTitle').textContent = `Detail Pendaftar: ${r.NO_PENDAFTARAN}`;
  const content = document.getElementById('modalDetailContent');

  content.innerHTML = `
    <div style="display:flex; gap:1.25rem; margin-bottom:1rem; flex-wrap:wrap;">
      <div class="photo-preview-box" style="width:105px; height:140px;">
        ${r.URL_FOTO ? `<img src="${r.URL_FOTO}" alt="Pas Foto">` : '<span>Tanpa Foto</span>'}
      </div>
      <div style="flex:1;">
        <p><strong>Tanggal Daftar:</strong> ${r.TANGGAL_DAFTAR}</p>
        <p><strong>Sumber Pendaftaran:</strong> ${r.sumber_pendaftaran || 'Publik'} ${r.dibuat_oleh_admin ? `(${r.dibuat_oleh_admin})` : ''}</p>
        <p><strong>Status Saat Ini:</strong> <span class="badge ${getStatusBadgeClass(r.STATUS_VERIFIKASI)}">${r.STATUS_VERIFIKASI}</span></p>
        <p><strong>Verifikator Terakhir:</strong> ${r.PETUGAS_VERIFIKATOR || '-'} (${r.WAKTU_VERIFIKASI || '-'})</p>
        <p><strong>Catatan Panitia:</strong> ${r.CATATAN_VERIFIKASI || '-'}</p>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.75rem;">
          <button type="button" onclick="quickPrintPdf('${r.NO_PENDAFTARAN}')" class="btn btn-sm btn-gold">Cetak Formulir PDF Asli</button>
          <button type="button" onclick="quickPrintCard('${r.NO_PENDAFTARAN}')" class="btn btn-sm btn-outline">Cetak Kartu Pendaftaran</button>
          ${r.URL_DOKUMEN ? `<a href="${r.URL_DOKUMEN}" target="_blank" class="btn btn-sm btn-outline">Buka Dokumen Drive</a>` : ''}
        </div>
      </div>
    </div>

    <form id="editPendaftarForm" class="grid-2" style="border-top:1px solid #E5E7EB; padding-top:1rem;">
      <input type="hidden" name="NO_PENDAFTARAN" value="${r.NO_PENDAFTARAN}">
      <div class="form-group">
        <label>Jenis Pendaftaran</label>
        <select name="JENIS_PENDAFTARAN">
          <option value="SANTRI BARU" ${r.JENIS_PENDAFTARAN === 'SANTRI BARU' ? 'selected' : ''}>SANTRI BARU</option>
          <option value="PINDAHAN" ${r.JENIS_PENDAFTARAN === 'PINDAHAN' ? 'selected' : ''}>PINDAHAN</option>
        </select>
      </div>
      <div class="form-group">
        <label>Nama Lengkap</label>
        <input type="text" name="NAMA_LENGKAP" value="${r.NAMA_LENGKAP || ''}" required>
      </div>
      <div class="form-group">
        <label>Jenis Kelamin</label>
        <select name="JENIS_KELAMIN">
          <option value="Laki-laki" ${r.JENIS_KELAMIN === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
          <option value="Perempuan" ${r.JENIS_KELAMIN === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
        </select>
      </div>
      <div class="form-group">
        <label>Tempat Lahir</label>
        <input type="text" name="TEMPAT_LAHIR" value="${r.TEMPAT_LAHIR || ''}">
      </div>
      <div class="form-group">
        <label>Tanggal Lahir</label>
        <input type="text" name="TANGGAL_LAHIR" value="${r.TANGGAL_LAHIR || ''}">
      </div>
      <div class="form-group">
        <label>NISN</label>
        <input type="text" name="NISN" value="${r.NISN || ''}">
      </div>
      <div class="form-group">
        <label>NIK</label>
        <input type="text" name="NIK" value="${r.NIK || ''}">
      </div>
      <div class="form-group">
        <label>Nomor KK</label>
        <input type="text" name="NO_KK" value="${r.NO_KK || ''}">
      </div>
      <div class="form-group full-width">
        <label>Alamat Lengkap</label>
        <input type="text" name="ALAMAT_LENGKAP" value="${r.ALAMAT_LENGKAP || ''}">
      </div>
      <div class="form-group">
        <label>Dusun / Desa</label>
        <input type="text" name="DUSUN_DESA" value="${r.DUSUN_DESA || ''}">
      </div>
      <div class="form-group">
        <label>Kecamatan / Kabupaten</label>
        <input type="text" name="KECAMATAN_KABUPATEN" value="${r.KECAMATAN_KABUPATEN || ''}">
      </div>
      <div class="form-group">
        <label>Anak Ke</label>
        <input type="text" name="ANAK_KE" value="${r.ANAK_KE || ''}">
      </div>
      <div class="form-group">
        <label>Jumlah Bersaudara</label>
        <input type="text" name="JUMLAH_SAUDARA" value="${r.JUMLAH_SAUDARA || ''}">
      </div>
      <div class="form-group">
        <label>Memiliki KIP</label>
        <select name="MEMILIKI_KIP">
          <option value="Tidak" ${r.MEMILIKI_KIP === 'Tidak' ? 'selected' : ''}>Tidak</option>
          <option value="Ya" ${r.MEMILIKI_KIP === 'Ya' ? 'selected' : ''}>Ya</option>
        </select>
      </div>
      <div class="form-group">
        <label>Asal Sekolah</label>
        <input type="text" name="ASAL_SEKOLAH" value="${r.ASAL_SEKOLAH || ''}">
      </div>
      <div class="form-group">
        <label>Tinggi Badan (cm)</label>
        <input type="text" name="TINGGI_BADAN" value="${r.TINGGI_BADAN || ''}">
      </div>
      <div class="form-group">
        <label>Berat Badan (kg)</label>
        <input type="text" name="BERAT_BADAN" value="${r.BERAT_BADAN || ''}">
      </div>
      <div class="form-group">
        <label>Nama Ayah</label>
        <input type="text" name="NAMA_AYAH" value="${r.NAMA_AYAH || ''}">
      </div>
      <div class="form-group">
        <label>Pekerjaan Ayah</label>
        <input type="text" name="PEKERJAAN_AYAH" value="${r.PEKERJAAN_AYAH || ''}">
      </div>
      <div class="form-group">
        <label>Nama Ibu</label>
        <input type="text" name="NAMA_IBU" value="${r.NAMA_IBU || ''}">
      </div>
      <div class="form-group">
        <label>Pekerjaan Ibu</label>
        <input type="text" name="PEKERJAAN_IBU" value="${r.PEKERJAAN_IBU || ''}">
      </div>
      <div class="form-group">
        <label>No. HP / WA Orang Tua</label>
        <input type="text" name="HP_ORTU" value="${r.HP_ORTU || ''}">
      </div>
      <div class="form-group">
        <label>Nama Wali</label>
        <input type="text" name="NAMA_WALI" value="${r.NAMA_WALI || ''}">
      </div>
      <div class="form-group">
        <label>Pekerjaan Wali</label>
        <input type="text" name="PEKERJAAN_WALI" value="${r.PEKERJAAN_WALI || ''}">
      </div>
      <div class="form-group">
        <label>No. HP Wali</label>
        <input type="text" name="HP_WALI" value="${r.HP_WALI || ''}">
      </div>
      <div class="form-group full-width">
        <button type="submit" class="btn btn-outline btn-sm">Simpan Perubahan Data</button>
      </div>
    </form>

    <div style="border-top:2px solid #E5E7EB; margin-top:1rem; padding-top:1rem;">
      <h4 style="margin-bottom:0.5rem;">Ubah Status Pendaftaran & Beri Catatan</h4>
      <div class="grid-2">
        <select id="verifStatusSelect">
          <option value="MENUNGGU_VERIFIKASI" ${r.STATUS_VERIFIKASI === 'MENUNGGU_VERIFIKASI' ? 'selected' : ''}>Menunggu Verifikasi</option>
          <option value="PERLU_PERBAIKAN" ${r.STATUS_VERIFIKASI === 'PERLU_PERBAIKAN' ? 'selected' : ''}>Perlu Perbaikan</option>
          <option value="TERVERIFIKASI" ${r.STATUS_VERIFIKASI === 'TERVERIFIKASI' ? 'selected' : ''}>Terverifikasi</option>
          <option value="DITERIMA" ${r.STATUS_VERIFIKASI === 'DITERIMA' ? 'selected' : ''}>Diterima</option>
          <option value="DITOLAK" ${r.STATUS_VERIFIKASI === 'DITOLAK' ? 'selected' : ''}>Ditolak</option>
        </select>
        <input type="text" id="verifCatatanInput" placeholder="Catatan untuk orang tua/santri..." value="${r.CATATAN_VERIFIKASI || ''}">
      </div>
      <button type="button" onclick="submitVerification('${r.NO_PENDAFTARAN}')" class="btn btn-primary" style="margin-top:0.75rem;">
        Simpan Status Pendaftaran
      </button>
    </div>
  `;

  document.getElementById('editPendaftarForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const dataObj = Object.fromEntries(formData.entries());
    try {
      const res = await callBackendAPI('updatePendaftarData', { data: dataObj });
      if (res.success) {
        showAdminAlert(res.message, 'success');
        closeModal('detailModal');
        loadPendaftar();
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('detailModal').classList.remove('hidden');
}

async function submitVerification(noPendaftaran) {
  const status = document.getElementById('verifStatusSelect').value;
  const catatan = document.getElementById('verifCatatanInput').value;
  try {
    const res = await callBackendAPI('verifyPendaftar', { noPendaftaran, status, catatan });
    if (res.success) {
      showAdminAlert(res.message, 'success');
      closeModal('detailModal');
      loadPendaftar();
      loadDashboard();
    } else {
      alert(res.message);
    }
  } catch (err) {
    alert(err.message);
  }
}

// ============================================================================
// MENU 5 & 6: CETAK FORMULIR ASLI & KARTU PENDAFTARAN
// ============================================================================

function populatePendaftarSelects() {
  const selPdf = document.getElementById('selectPendaftarForPdf');
  const selCard = document.getElementById('selectPendaftarForCard');
  if (!selPdf || !selCard) return;

  const optionsHtml = allPendaftarCache.map(r =>
    `<option value="${r.NO_PENDAFTARAN}">${r.NO_PENDAFTARAN} — ${r.NAMA_LENGKAP}</option>`
  ).join('');

  selPdf.innerHTML = `<option value="">-- Formulir Kosong (Template Asli) --</option>` + optionsHtml;
  selCard.innerHTML = optionsHtml || '<option value="">Belum ada pendaftar</option>';
}

function quickPrintPdf(noPendaftaran) {
  closeModal('detailModal');
  switchAdminTab('cetakFormulir');
  document.getElementById('selectPendaftarForPdf').value = noPendaftaran;
  renderOfficialPdfInAdmin(false);
}

function quickPrintCard(noPendaftaran) {
  closeModal('detailModal');
  switchAdminTab('kartuPendaftaran');
  document.getElementById('selectPendaftarForCard').value = noPendaftaran;
  renderAdminCardPreview(noPendaftaran);
}

async function renderOfficialPdfInAdmin(autoDownload) {
  const noDaftar = document.getElementById('selectPendaftarForPdf').value;
  const record = noDaftar ? allPendaftarCache.find(r => r.NO_PENDAFTARAN === noDaftar) : null;

  try {
    const { blobUrl } = await generateOfficialFilledPDF(record, record ? record.URL_FOTO : null);
    document.getElementById('pdfPreviewIframe').src = blobUrl;

    if (autoDownload) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = record
        ? `Formulir_PPDB_${record.NO_PENDAFTARAN}_${record.NAMA_LENGKAP}.pdf`
        : 'Formulir_PPDB_Lubada_Al-Ikhlas_2027-2028_KOSONG.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  } catch (err) {
    showAdminAlert('Gagal memproses template PDF asli: ' + err.message, 'error');
  }
}

function renderAdminCardPreview(noPendaftaran) {
  const r = allPendaftarCache.find(item => item.NO_PENDAFTARAN === noPendaftaran);
  const container = document.getElementById('adminCardContainer');
  if (!r) {
    container.innerHTML = '<p style="text-align:center;">Pilih data pendaftar terlebih dahulu.</p>';
    return;
  }

  const logoSrc = publicSettingsCache.LOGO_URL || API_CONFIG.OFFICIAL_LOGO_URL;
  container.innerHTML = `
    <div class="receipt-kop">
      <img src="${logoSrc}" alt="Logo Resmi Dayah" style="width:75px; height:75px; object-fit:contain;">
      <div class="receipt-kop-info">
        <div style="font-size: 0.85rem; font-weight: 700;">${publicSettingsCache.NAMA_YAYASAN || 'YAYASAN PENDIDIKAN AGAMA'}</div>
        <div style="font-family: 'Merriweather', serif; font-size: 1.25rem; font-weight: 700;">${publicSettingsCache.NAMA_DAYAH || 'DAYAH PESANTREN LUBADA AL-IKHLAS'}</div>
        <div style="font-size: 0.8rem;">${publicSettingsCache.ALAMAT_LENGKAP || 'GAMPONG ARONGAN KECAMATAN KUALA PESISIR KABUPATEN NAGAN RAYA ACEH'}</div>
        <div style="font-size: 0.75rem;">${publicSettingsCache.JALAN_KODEPOS || 'Jln. Arongan-Lawa Batu Kode Pos 23661'}</div>
      </div>
    </div>
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <h2 style="font-size: 1.15rem; text-decoration: underline;">KARTU BUKTI PENDAFTARAN PESERTA DIDIK BARU</h2>
      <p style="font-size: 0.9rem;">Tahun Pelajaran ${publicSettingsCache.TAHUN_PELAJARAN || '2027/2028'}</p>
    </div>
    <div style="display: flex; gap: 1.5rem; align-items: flex-start;">
      <table class="receipt-table" style="flex: 1;">
        <tr><td>Nomor Pendaftaran</td><td><strong style="font-size:1.15rem;">${r.NO_PENDAFTARAN}</strong></td></tr>
        <tr><td>Tanggal Pendaftaran</td><td>${r.TANGGAL_DAFTAR}</td></tr>
        <tr><td>Jenis Pendaftaran</td><td>${r.JENIS_PENDAFTARAN}</td></tr>
        <tr><td>Nama Calon Santri</td><td><strong>${r.NAMA_LENGKAP}</strong></td></tr>
        <tr><td>Jenis Kelamin</td><td>${r.JENIS_KELAMIN}</td></tr>
        <tr><td>Tempat, Tanggal Lahir</td><td>${r.TEMPAT_LAHIR}, ${r.TANGGAL_LAHIR}</td></tr>
        <tr><td>Asal Sekolah</td><td>${r.ASAL_SEKOLAH || '-'}</td></tr>
        <tr><td>Nama Ayah Kandung</td><td>${r.NAMA_AYAH}</td></tr>
        <tr><td>No. HP / WhatsApp</td><td>${r.HP_ORTU}</td></tr>
        <tr><td>Status Verifikasi</td><td><strong>${r.STATUS_VERIFIKASI}</strong></td></tr>
      </table>
      <div class="photo-preview-box" style="width: 105px; height: 140px; border: 1px solid #000;">
        ${r.URL_FOTO ? `<img src="${r.URL_FOTO}" alt="Pas Foto">` : '<span>Pas Foto<br>3×4 cm</span>'}
      </div>
    </div>
    <div style="margin-top: 2.5rem; display: flex; justify-content: space-between; text-align: center; font-size: 0.88rem;">
      <div style="width: 200px;">
        <div>Orang Tua / Wali,</div>
        <div style="height: 65px;"></div>
        <div>(.......................................)</div>
      </div>
      <div style="width: 220px;">
        <div>Arongan, ${String(r.TANGGAL_DAFTAR).split(' ')[0]}</div>
        <div>Panitia PPDB,</div>
        <div style="height: 65px;"></div>
        <div>(${currentUser.namaLengkap})</div>
      </div>
    </div>
  `;
}

// ============================================================================
// MENU 7 & 8: REKAPITULASI & EKSPOR EXCEL
// ============================================================================

function renderLaporanTable() {
  const filter = document.getElementById('reportFilterType').value;
  let data = allPendaftarCache;

  if (filter === 'SANTRI BARU' || filter === 'PINDAHAN') {
    data = data.filter(r => r.JENIS_PENDAFTARAN === filter);
  } else if (filter === 'Laki-laki' || filter === 'Perempuan') {
    data = data.filter(r => r.JENIS_KELAMIN === filter);
  } else if (filter === 'TERVERIFIKASI' || filter === 'DITERIMA') {
    data = data.filter(r => r.STATUS_VERIFIKASI === filter);
  }

  document.getElementById('reportTableBody').innerHTML = data.map((r, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${r.NO_PENDAFTARAN}</td>
      <td>${r.NAMA_LENGKAP}</td>
      <td>${r.JENIS_PENDAFTARAN}</td>
      <td>${r.JENIS_KELAMIN}</td>
      <td>${r.ASAL_SEKOLAH || '-'}</td>
      <td>${r.NAMA_AYAH}</td>
      <td>${r.HP_ORTU}</td>
      <td>${r.sumber_pendaftaran || 'Publik'}</td>
      <td>${r.STATUS_VERIFIKASI}</td>
    </tr>
  `).join('');
}

function exportLaporanToCSV() {
  const rows = [[
    'No Pendaftaran', 'Tanggal Daftar', 'Sumber Pendaftaran', 'Dibuat Oleh Admin',
    'Jenis', 'Nama Lengkap', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir',
    'NISN', 'NIK', 'No KK', 'Alamat', 'Desa', 'Kecamatan/Kab',
    'Anak Ke', 'Jumlah Saudara', 'Memiliki KIP', 'Asal Sekolah', 'Tinggi (cm)', 'Berat (kg)',
    'Nama Ayah', 'Pekerjaan Ayah', 'Nama Ibu', 'Pekerjaan Ibu', 'HP Ortu',
    'Nama Wali', 'Pekerjaan Wali', 'HP Wali', 'Status', 'Catatan'
  ]];

  allPendaftarCache.forEach(r => {
    rows.push([
      r.NO_PENDAFTARAN, r.TANGGAL_DAFTAR, r.sumber_pendaftaran || 'Publik', r.dibuat_oleh_admin || '',
      r.JENIS_PENDAFTARAN, r.NAMA_LENGKAP, r.JENIS_KELAMIN, r.TEMPAT_LAHIR, r.TANGGAL_LAHIR,
      r.NISN, r.NIK, r.NO_KK, r.ALAMAT_LENGKAP, r.DUSUN_DESA, r.KECAMATAN_KABUPATEN,
      r.ANAK_KE, r.JUMLAH_SAUDARA, r.MEMILIKI_KIP, r.ASAL_SEKOLAH, r.TINGGI_BADAN, r.BERAT_BADAN,
      r.NAMA_AYAH, r.PEKERJAAN_AYAH, r.NAMA_IBU, r.PEKERJAAN_IBU, r.HP_ORTU,
      r.NAMA_WALI, r.PEKERJAAN_WALI, r.HP_WALI, r.STATUS_VERIFIKASI, r.CATATAN_VERIFIKASI
    ].map(v => `"${String(v || '').replace(/"/g, '""')}"`));
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', 'Data_Lengkap_PPDB_Lubada_Al-Ikhlas_2027-2028.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ============================================================================
// MENU 9 & 10: PENGATURAN PPDB, PETUGAS & LOG AKTIVITAS
// ============================================================================

async function loadPetugasData() {
  try {
    const resUsers = await callBackendAPI('getPetugasList');
    if (resUsers.success) {
      document.getElementById('tablePetugasBody').innerHTML = resUsers.data.map(u => `
        <tr>
          <td>${u.username}</td>
          <td>${u.namaLengkap}</td>
          <td>${u.role}</td>
          <td>${u.tugasKhusus}</td>
          <td><span class="badge ${u.status === 'AKTIF' ? 'badge-ok' : 'badge-fix'}">${u.status}</span></td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="togglePetugasStatus('${u.idUser}', '${u.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'}')">
              ${u.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          </td>
        </tr>
      `).join('');
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
}

async function loadLogsOnly() {
  try {
    const resLogs = await callBackendAPI('getLogs');
    if (resLogs.success) {
      document.getElementById('tableLogsBody').innerHTML = resLogs.data.map(l => `
        <tr>
          <td>${new Date(l.waktu).toLocaleString('id-ID')}</td>
          <td>${l.user} (${l.role})</td>
          <td>${l.aksi}</td>
          <td>${l.target}</td>
          <td>${l.detail}</td>
        </tr>
      `).join('');
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
}

async function handleSavePetugasForm(e) {
  e.preventDefault();
  try {
    const data = {
      idUser: document.getElementById('ptgIdUser').value,
      namaLengkap: document.getElementById('ptgNama').value.trim(),
      username: document.getElementById('ptgUsername').value.trim(),
      password: document.getElementById('ptgPassword').value,
      role: document.getElementById('ptgRole').value,
      tugasKhusus: document.getElementById('ptgTugas').value
    };
    const res = await callBackendAPI('savePetugas', { data });
    if (res.success) {
      showAdminAlert(res.message, 'success');
      e.target.reset();
      loadPetugasData();
    } else {
      alert(res.message);
    }
  } catch (err) {
    alert(err.message);
  }
}

async function togglePetugasStatus(idUser, status) {
  try {
    const res = await callBackendAPI('togglePetugasStatus', { idUser, status });
    if (res.success) {
      showAdminAlert(res.message, 'success');
      loadPetugasData();
    } else {
      alert(res.message);
    }
  } catch (err) {
    alert(err.message);
  }
}

async function loadAdminSettings() {
  try {
    const res = await callBackendAPI('getAdminSettings');
    if (res.success) {
      const c = res.data;
      document.getElementById('cfgYayasan').value = c.NAMA_YAYASAN || '';
      document.getElementById('cfgDayah').value = c.NAMA_DAYAH || '';
      document.getElementById('cfgWilayah').value = c.ALAMAT_LENGKAP || '';
      document.getElementById('cfgJalan').value = c.JALAN_KODEPOS || '';
      document.getElementById('cfgEmail').value = c.EMAIL || '';
      document.getElementById('cfgWebsite').value = c.WEBSITE || '';
      document.getElementById('cfgTahun').value = c.TAHUN_PELAJARAN || '';
      document.getElementById('cfgLogo').value = c.LOGO_URL || API_CONFIG.OFFICIAL_LOGO_URL;
      document.getElementById('cfgDriveId').value = c.DRIVE_FOLDER_ID || '';
      document.getElementById('cfgStatusPpdb').value = c.STATUS_PPDB || 'BUKA';
      document.getElementById('cfgKontakPanitia').value = c.KONTAK_PANITIA || '';
      document.getElementById('cfgInfoJadwal').value = c.INFO_JADWAL || '';
      document.getElementById('cfgInfoSyarat').value = c.INFO_SYARAT || '';
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
}

async function handleSaveSettingsForm(e) {
  e.preventDefault();
  try {
    const settings = {
      NAMA_YAYASAN: document.getElementById('cfgYayasan').value.trim(),
      NAMA_DAYAH: document.getElementById('cfgDayah').value.trim(),
      ALAMAT_LENGKAP: document.getElementById('cfgWilayah').value.trim(),
      JALAN_KODEPOS: document.getElementById('cfgJalan').value.trim(),
      EMAIL: document.getElementById('cfgEmail').value.trim(),
      WEBSITE: document.getElementById('cfgWebsite').value.trim(),
      TAHUN_PELAJARAN: document.getElementById('cfgTahun').value.trim(),
      LOGO_URL: document.getElementById('cfgLogo').value.trim(),
      DRIVE_FOLDER_ID: document.getElementById('cfgDriveId').value.trim(),
      STATUS_PPDB: document.getElementById('cfgStatusPpdb').value,
      KONTAK_PANITIA: document.getElementById('cfgKontakPanitia').value.trim(),
      INFO_JADWAL: document.getElementById('cfgInfoJadwal').value.trim(),
      INFO_SYARAT: document.getElementById('cfgInfoSyarat').value.trim()
    };
    const res = await callBackendAPI('saveAdminSettings', { settings });
    if (res.success) {
      showAdminAlert(res.message, 'success');
      if (settings.LOGO_URL) applyOfficialLogoToImages(settings.LOGO_URL);
    } else {
      alert(res.message);
    }
  } catch (err) {
    alert(err.message);
  }
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function showAdminAlert(msg, type) {
  const box = document.getElementById('adminAlert');
  box.textContent = msg;
  box.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
  box.style.display = 'block';
  setTimeout(() => { box.style.display = 'none'; }, 5500);
}