/**
 * KONFIGURASI BACKEND GOOGLE APPS SCRIPT
 * Ganti URL di bawah ini dengan URL Web App Deployment Google Apps Script Anda.
 */
const API_CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzNHHEL3asi_kLlJEwmtGz_N2yqDZatu2Z_K4E6IHkrStmpUzsLLwaXZzYEIfnq7TQw/exec',
  DEFAULT_LOGO: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="%23043927" stroke="%23D4AF37" stroke-width="4"/><text x="50" y="56" font-size="24" font-family="serif" font-weight="bold" fill="%23FDE68A" text-anchor="middle">LAI</text></svg>'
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

  // Menggunakan text/plain agar menghindari CORS preflight OPTIONS pada Google Apps Script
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

// Helper konversi file ke Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result.split(',')[1];
      resolve({
        base64: base64String,
        mimeType: file.type,
        fileName: file.name
      });
    };
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}