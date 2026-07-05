const API_BASE = 'https://diecast-api.onrender.com';

// ── AUTH GUARD ────────────────────────────────────────
function requireAuth(allowedRole = null) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  if (!token) {
    window.location.href = 'login.html';
    return false;
  }
  if (allowedRole && role !== allowedRole) {
    window.location.href = role === 'OWNER' ? 'dashboard.html' : 'katalog.html';
    return false;
  }
  return true;
}

function getToken() { return localStorage.getItem('token'); }
function getRole() { return localStorage.getItem('role'); }
function getUsername() { return localStorage.getItem('username'); }

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('username');
  window.location.href = 'login.html';
}

// ── API HELPER ────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (res.status === 401) {
    logout();
    return null;
  }

  return res;
}

// ── FORMAT CURRENCY ───────────────────────────────────
function formatRupiah(num) {
  if (num == null) return 'Rp 0';
  return 'Rp ' + Number(num).toLocaleString('id-ID');
}

// ── FORMAT DATE ───────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}
