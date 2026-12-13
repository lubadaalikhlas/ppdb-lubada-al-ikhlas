let currentUser = null;
let allPendaftarCache = [];

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginLogo').src = API_CONFIG.DEFAULT_LOGO;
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
  // Login Form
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

  // Navigasi Sidebar
  document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      const tab = item.getAttribute('data-tab');
      document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
      document.getElementById('tab-' + tab).classList.remove('hidden');

      if (tab === 'dashboard') loadDashboard();
      if (tab === 'pendaftar') loadPendaftar();
      if (tab === 'laporan') renderLaporanTable();
      if (tab === 'petugas') loadPetugasData();
      if (tab === 'pengaturan') loadAdminSettings();
    });
  });

  // Logout
  document.getElementById('btnLogout').addEventListener('click', () => {
    sessionStorage.removeItem('ppdb_admin_token');
    sessionStorage.removeItem('ppdb_admin_user');
    window.location.reload();
  });

  // Filter Pendaftar
  ['filterSearch', 'filterJenis', 'filterGender', 'filterStatus'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => renderPendaftarTable());
  });

  // Filter Laporan & Ekspor CSV
  document.getElementById('reportFilterType').addEventListener('change', () => renderLaporanTable());
  document.getElementById('btnExportCSV').addEventListener('click', exportLaporanToCSV);

  // Tambah Pendaftar Manual
  document.getElementById('btnOpenManualAdd').addEventListener('click', openManualAddModal);

  // Simpan Petugas
  document.getElementById('formPetugas').addEventListener('submit', handleSavePetugasForm);

  // Simpan Pengaturan
  document.getElementById('formSettings').addEventListener('submit', handleSaveSettingsForm);
}

function showAdminDashboard() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('adminAppView').classList.remove('hidden');
  document.getElementById('sidebarUserInfo').textContent = `${currentUser.namaLengkap} (${currentUser.role})`;

  // Sembunyikan menu khusus ADMIN jika role adalah PETUGAS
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
    { label: 'Terverifikasi', val: s.terverifikasi, color: '#059669' }
  ];

  const container = document.getElementById('simpleBarChart');
  container.innerHTML = bars.map(b => {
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
      renderLaporanTable();
    }
  } catch (err) {
    showAdminAlert(err.message, 'error');
  }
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

  tbody.innerHTML = filtered.map(r => {
    const badgeClass = r.STATUS_VERIFIKASI === 'TERVERIFIKASI' ? 'badge-ok' : (r.STATUS_VERIFIKASI === 'PERLU_PERBAIKAN' ? 'badge-fix' : 'badge-wait');
    return `
      <tr>
        <td><strong>${r.NO_PENDAFTARAN}</strong></td>
        <td>${r.NAMA_LENGKAP}</td>
        <td>${r.JENIS_PENDAFTARAN}</td>
        <td>${r.JENIS_KELAMIN === 'Laki-laki' ? 'L' : 'P'}</td>
        <td>${r.HP_ORTU}</td>
        <td><span class="badge ${badgeClass}">${r.STATUS_VERIFIKASI}</span></td>
        <td>
          <button class="btn btn-sm btn-primary" onclick="openDetailModal('${r.NO_PENDAFTARAN}')">Detail / Verifikasi</button>
        </td>
      </tr>
    `;
  }).join('');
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
        <p><strong>Status Saat Ini:</strong> ${r.STATUS_VERIFIKASI}</p>
        <p><strong>Verifikator Terakhir:</strong> ${r.PETUGAS_VERIFIKATOR || '-'} (${r.WAKTU_VERIFIKASI || '-'})</p>
        <p><strong>Catatan Verifikasi:</strong> ${r.CATATAN_VERIFIKASI || '-'}</p>
        ${r.URL_DOKUMEN ? `<p style="margin-top:0.5rem;"><a href="${r.URL_DOKUMEN}" target="_blank" class="btn btn-sm btn-gold">Lihat Dokumen Pindahan (Drive)</a></p>` : ''}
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
      <h4 style="margin-bottom:0.5rem;">Verifikasi Pendaftaran</h4>
      <div class="grid-2">
        <select id="verifStatusSelect">
          <option value="MENUNGGU_VERIFIKASI" ${r.STATUS_VERIFIKASI === 'MENUNGGU_VERIFIKASI' ? 'selected' : ''}>MENUNGGU_VERIFIKASI</option>
          <option value="TERVERIFIKASI" ${r.STATUS_VERIFIKASI === 'TERVERIFIKASI' ? 'selected' : ''}>TERVERIFIKASI</option>
          <option value="PERLU_PERBAIKAN" ${r.STATUS_VERIFIKASI === 'PERLU_PERBAIKAN' ? 'selected' : ''}>PERLU_PERBAIKAN</option>
        </select>
        <input type="text" id="verifCatatanInput" placeholder="Catatan perbaikan / keterangan..." value="${r.CATATAN_VERIFIKASI || ''}">
      </div>
      <button type="button" onclick="submitVerification('${r.NO_PENDAFTARAN}')" class="btn btn-primary" style="margin-top:0.75rem;">
        Simpan Status Verifikasi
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

function openManualAddModal() {
  document.getElementById('modalTitle').textContent = 'Tambah Pendaftar Secara Manual';
  const content = document.getElementById('modalDetailContent');
  content.innerHTML = `
    <form id="manualAddForm" class="grid-2">
      <div class="form-group">
        <label>Jenis Pendaftaran *</label>
        <select name="jenisPendaftaran" required>
          <option value="SANTRI BARU">SANTRI BARU</option>
          <option value="PINDAHAN">PINDAHAN</option>
        </select>
      </div>
      <div class="form-group">
        <label>Nama Lengkap *</label>
        <input type="text" name="namaLengkap" required>
      </div>
      <div class="form-group">
        <label>Jenis Kelamin *</label>
        <select name="jenisKelamin" required>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
      </div>
      <div class="form-group">
        <label>Tempat Lahir *</label>
        <input type="text" name="tempatLahir" required>
      </div>
      <div class="form-group">
        <label>Tanggal Lahir *</label>
        <input type="date" name="tanggalLahir" required>
      </div>
      <div class="form-group">
        <label>NIK *</label>
        <input type="text" name="nik" required>
      </div>
      <div class="form-group">
        <label>Nomor KK *</label>
        <input type="text" name="noKk" required>
      </div>
      <div class="form-group">
        <label>Asal Sekolah (jika pindahan)</label>
        <input type="text" name="asalSekolah">
      </div>
      <div class="form-group full-width">
        <label>Alamat Lengkap *</label>
        <input type="text" name="alamatLengkap" required>
      </div>
      <div class="form-group">
        <label>Dusun / Desa *</label>
        <input type="text" name="dusunDesa" required>
      </div>
      <div class="form-group">
        <label>Kecamatan / Kabupaten *</label>
        <input type="text" name="kecamatanKabupaten" required>
      </div>
      <div class="form-group">
        <label>Nama Ayah *</label>
        <input type="text" name="namaAyah" required>
      </div>
      <div class="form-group">
        <label>Nama Ibu *</label>
        <input type="text" name="namaIbu" required>
      </div>
      <div class="form-group">
        <label>No. HP / WA Orang Tua *</label>
        <input type="text" name="hpOrtu" required>
      </div>
      <div class="form-group full-width">
        <button type="submit" class="btn btn-primary">Simpan Pendaftar Baru</button>
      </div>
    </form>
  `;

  document.getElementById('manualAddForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dataObj = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await callBackendAPI('addManualPendaftar', { data: dataObj });
      if (res.success) {
        showAdminAlert(`Berhasil ditambahkan dengan Nomor: ${res.receipt.noPendaftaran}`, 'success');
        closeModal('detailModal');
        loadPendaftar();
        loadDashboard();
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('detailModal').classList.remove('hidden');
}

function renderLaporanTable() {
  const filter = document.getElementById('reportFilterType').value;
  let data = allPendaftarCache;

  if (filter === 'SANTRI BARU' || filter === 'PINDAHAN') {
    data = data.filter(r => r.JENIS_PENDAFTARAN === filter);
  } else if (filter === 'Laki-laki' || filter === 'Perempuan') {
    data = data.filter(r => r.JENIS_KELAMIN === filter);
  } else if (filter === 'TERVERIFIKASI') {
    data = data.filter(r => r.STATUS_VERIFIKASI === 'TERVERIFIKASI');
  }

  const tbody = document.getElementById('reportTableBody');
  tbody.innerHTML = data.map((r, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${r.NO_PENDAFTARAN}</td>
      <td>${r.NAMA_LENGKAP}</td>
      <td>${r.JENIS_PENDAFTARAN}</td>
      <td>${r.JENIS_KELAMIN}</td>
      <td>${r.ASAL_SEKOLAH || '-'}</td>
      <td>${r.NAMA_AYAH}</td>
      <td>${r.HP_ORTU}</td>
      <td>${r.STATUS_VERIFIKASI}</td>
    </tr>
  `).join('');
}

function exportLaporanToCSV() {
  const rows = [['No Pendaftaran', 'Tanggal Daftar', 'Jenis', 'Nama Lengkap', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'NISN', 'NIK', 'No KK', 'Alamat', 'Desa', 'Kecamatan/Kab', 'Asal Sekolah', 'Nama Ayah', 'Nama Ibu', 'HP Ortu', 'Status']];
  allPendaftarCache.forEach(r => {
    rows.push([
      r.NO_PENDAFTARAN, r.TANGGAL_DAFTAR, r.JENIS_PENDAFTARAN, r.NAMA_LENGKAP,
      r.JENIS_KELAMIN, r.TEMPAT_LAHIR, r.TANGGAL_LAHIR, r.NISN, r.NIK, r.NO_KK,
      r.ALAMAT_LENGKAP, r.DUSUN_DESA, r.KECAMATAN_KABUPATEN, r.ASAL_SEKOLAH,
      r.NAMA_AYAH, r.NAMA_IBU, r.HP_ORTU, r.STATUS_VERIFIKASI
    ].map(v => `"${String(v || '').replace(/"/g, '""')}"`));
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', 'Rekap_PPDB_Lubada_Al-Ikhlas_2027-2028.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ============================================================================
// MANAJEMEN PETUGAS & PENGATURAN (KHUSUS ADMIN)
// ============================================================================

async function loadPetugasData() {
  try {
    const [resUsers, resLogs] = await Promise.all([
      callBackendAPI('getPetugasList'),
      callBackendAPI('getLogs')
    ]);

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
      document.getElementById('cfgLogo').value = c.LOGO_URL || '';
      document.getElementById('cfgDriveId').value = c.DRIVE_FOLDER_ID || '';
      document.getElementById('cfgStatusPpdb').value = c.STATUS_PPDB || 'BUKA';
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
      STATUS_PPDB: document.getElementById('cfgStatusPpdb').value
    };
    const res = await callBackendAPI('saveAdminSettings', { settings });
    if (res.success) {
      showAdminAlert(res.message, 'success');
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
  setTimeout(() => { box.style.display = 'none'; }, 5000);
}