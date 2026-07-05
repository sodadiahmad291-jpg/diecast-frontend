const API_BASE = 'https://diecast-api.onrender.com';

// ── UTILS ─────────────────────────────────────────────
function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = 'block';
}
function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}
function showSuccess(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = 'block';
}
function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  btn.disabled = loading;
  btn.textContent = loading ? 'Memproses...' : btn.dataset.label;
}

// ── TAB SWITCH ────────────────────────────────────────
function switchTab(tab) {
  document.getElementById('formLogin').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('formRegister').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
  hideError('loginError');
  hideError('registerError');
  hideError('registerSuccess');
}

// ── LOGIN ─────────────────────────────────────────────
async function handleLogin() {
  hideError('loginError');
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!username || !password) {
    showError('loginError', 'Username dan password wajib diisi.');
    return;
  }

  const btn = document.getElementById('btnLogin');
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showError('loginError', data.message || 'Username atau password salah.');
      return;
    }

    // Simpan token dan role
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('username', username);

    // Redirect berdasarkan role
    if (data.role === 'OWNER') {
      window.location.href = 'dashboard.html';
    } else {
      window.location.href = 'katalog.html';
    }

  } catch (err) {
    showError('loginError', 'Gagal terhubung ke server. Coba lagi.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk';
  }
}

// ── REGISTER ──────────────────────────────────────────
async function handleRegister() {
  hideError('registerError');
  hideError('registerSuccess');
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;

  if (!username || !password) {
    showError('registerError', 'Username dan password wajib diisi.');
    return;
  }
  if (password.length < 6) {
    showError('registerError', 'Password minimal 6 karakter.');
    return;
  }

  const btn = document.getElementById('btnRegister');
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  try {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!res.ok) {
      const data = await res.json();
      showError('registerError', data.message || 'Gagal mendaftar.');
      return;
    }

    showSuccess('registerSuccess', `Akun "${username}" berhasil dibuat! Silakan masuk.`);
    document.getElementById('regUsername').value = '';
    document.getElementById('regPassword').value = '';
    setTimeout(() => switchTab('login'), 2000);

  } catch (err) {
    showError('registerError', 'Gagal terhubung ke server. Coba lagi.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Daftar';
  }
}

// ── ENTER KEY ─────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const loginVisible = document.getElementById('formLogin').style.display !== 'none';
    if (loginVisible) handleLogin();
    else handleRegister();
  }
});

// ── REDIRECT IF ALREADY LOGGED IN ─────────────────────
if (localStorage.getItem('token')) {
  const role = localStorage.getItem('role');
  window.location.href = role === 'OWNER' ? 'dashboard.html' : 'katalog.html';
}
