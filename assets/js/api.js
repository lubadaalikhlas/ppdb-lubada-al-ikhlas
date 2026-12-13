/**
 * KONFIGURASI BACKEND GOOGLE APPS SCRIPT & LOGO RESMI PESANTREN
 */
const API_CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzNHHEL3asi_kLlJEwmtGz_N2yqDZatu2Z_K4E6IHkrStmpUzsLLwaXZzYEIfnq7TQw/exec',
  OFFICIAL_LOGO_URL: 'https://dayahpesantrenlubadaalikhlas.dayah.id/media/2025.12/logo_dayah_lubada_al_ikhlas1.png',
  LOCAL_LOGO_FALLBACK: '/assets/images/logo-dayah.png'
};

async function callBackendAPI(action, payload = {}) {
  if (API_CONFIG.SCRIPT_URL.includes('GANTI_DENGAN_ID')) {
    throw new Error('URL Google Apps Script belum dikonfigurasi pada file assets/js/api.js');
  }

  const token = sessionStorage.getItem('ppdb_admin_token') || '';
  const bodyData = JSON.stringify({
    action: action,
    token: token,
    ...payload
  });

  const response = await fetch(API_CONFIG.SCRIPT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },
    body: bodyData
  });

  if (!response.ok) {
    throw new Error('Gagal terhubung ke server (HTTP ' + response.status + ').');
  }

  const result = await response.json();
  if (result.code === 'UNAUTHORIZED') {
    sessionStorage.removeItem('ppdb_admin_token');
    sessionStorage.removeItem('ppdb_admin_user');
    if (window.location.pathname.includes('admin')) {
      window.location.reload();
    }
  }
  return result;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result.split(',')[1];
      resolve({
        base64: base64String,
        mimeType: file.type,
        fileName: file.name,
        dataUrl: reader.result
      });
    };
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}

function applyOfficialLogoToImages(logoUrl) {
  const finalUrl = logoUrl || API_CONFIG.OFFICIAL_LOGO_URL;
  document.querySelectorAll('.official-logo-img').forEach(img => {
    img.src = finalUrl;
    img.onerror = () => {
      img.src = API_CONFIG.LOCAL_LOGO_FALLBACK;
    };
  });
}