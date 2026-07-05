// ── AUTH GUARD ────────────────────────────────────────
requireAuth('RESELLER');

// ── INIT ──────────────────────────────────────────────
document.getElementById('userName').textContent = getUsername() || 'Reseller';
document.getElementById('userAvatar').textContent = (getUsername() || 'R')[0].toUpperCase();

let currentPage = 0;
let totalPages = 0;
let selectedBarangId = null;
let searchTimeout = null;

// ── TOAST ─────────────────────────────────────────────
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── MODAL ─────────────────────────────────────────────
function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ── SEARCH ────────────────────────────────────────────
function handleSearch() {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage = 0;
    const q = document.getElementById('searchInput').value.trim();
    if (q) loadSearch(q);
    else loadKatalog(0);
  }, 400);
}

// ── LOAD KATALOG ──────────────────────────────────────
async function loadKatalog(page = 0) {
  const grid = document.getElementById('katalogGrid');
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-muted)">Memuat...</div>';

  try {
    const res = await apiFetch(`/api/diecast/reseller`);
    if (!res || !res.ok) return;
    const items = await res.json();

    renderKatalog(items);
    document.getElementById('pagination').innerHTML = '';
  } catch (e) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-muted)">Gagal memuat katalog.</div>';
  }
}

async function loadSearch(q) {
  const grid = document.getElementById('katalogGrid');
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-muted)">Mencari...</div>';

  try {
    const res = await apiFetch(`/api/diecast/search?nama=${encodeURIComponent(q)}`);
    if (!res || !res.ok) return;
    const items = await res.json();
    // Filter hanya yang stok > 0
    renderKatalog(items.filter(i => i.stok > 0));
    document.getElementById('pagination').innerHTML = '';
  } catch (e) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-muted)">Gagal mencari.</div>';
  }
}

function renderKatalog(items) {
  const grid = document.getElementById('katalogGrid');
  if (!items || items.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-muted)">Tidak ada barang tersedia.</div>';
    return;
  }

  grid.innerHTML = items.map(b => `
    <div class="katalog-card">
      <div class="katalog-card-name">${b.namaBarang}</div>
      <div class="katalog-card-price">${formatRupiah(b.hargaJualPerkiraan)}</div>
      <div class="katalog-card-stok ${b.stok <= 2 ? 'low' : ''}">
        Stok: ${b.stok} ${b.stok <= 2 ? '⚠️' : ''}
      </div>
      <div class="katalog-card-actions">
        <button class="btn-card" onclick="openJual(${b.id}, '${escHtml(b.namaBarang)}', ${b.stok})">Jual</button>
        <button class="btn-card-outline" onclick="openBooking(${b.id}, '${escHtml(b.namaBarang)}')">Booking</button>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// ── JUAL ──────────────────────────────────────────────
function openJual(barangId, nama, stok) {
  selectedBarangId = barangId;
  document.getElementById('jualBarangNama').textContent = nama;
  document.getElementById('jualJumlah').max = stok;
  document.getElementById('jualJumlah').value = 1;
  document.getElementById('jualHarga').value = '';
  document.getElementById('jualError').style.display = 'none';
  document.getElementById('modalJual').style.display = 'flex';
}

async function handleJual() {
  const jumlah = parseInt(document.getElementById('jualJumlah').value);
  const hargaJual = parseFloat(document.getElementById('jualHarga').value);
  const errEl = document.getElementById('jualError');
  errEl.style.display = 'none';

  if (!jumlah || jumlah < 1) { errEl.textContent = 'Jumlah tidak valid.'; errEl.style.display = 'block'; return; }
  if (!hargaJual || hargaJual < 1) { errEl.textContent = 'Harga jual tidak valid.'; errEl.style.display = 'block'; return; }

  try {
    const res = await apiFetch('/api/transaksi/jual', {
      method: 'POST',
      body: JSON.stringify({ barangId: selectedBarangId, jumlah, hargaJual })
    });
    if (!res || !res.ok) {
      const d = await res.json();
      errEl.textContent = d.message || 'Gagal menjual.';
      errEl.style.display = 'block';
      return;
    }
    closeModal('modalJual');
    showToast('✅ Penjualan berhasil!');
    loadKatalog(0);
  } catch (e) {
    errEl.textContent = 'Gagal terhubung ke server.';
    errEl.style.display = 'block';
  }
}

// ── BOOKING ───────────────────────────────────────────
function openBooking(barangId, nama) {
  selectedBarangId = barangId;
  document.getElementById('bookingBarangNama').textContent = nama;
  document.getElementById('bookingNama').value = '';
  document.getElementById('bookingJumlah').value = 1;
  document.getElementById('bookingHarga').value = '';
  document.getElementById('bookingBatas').value = '';
  document.getElementById('bookingError').style.display = 'none';
  document.getElementById('modalBooking').style.display = 'flex';
}

async function handleBooking() {
  const namaPembooking = document.getElementById('bookingNama').value.trim();
  const jumlah = parseInt(document.getElementById('bookingJumlah').value);
  const hargaBooking = parseFloat(document.getElementById('bookingHarga').value);
  const batasPembayaran = document.getElementById('bookingBatas').value;
  const errEl = document.getElementById('bookingError');
  errEl.style.display = 'none';

  if (!namaPembooking) { errEl.textContent = 'Nama pembooking wajib diisi.'; errEl.style.display = 'block'; return; }
  if (!jumlah || jumlah < 1) { errEl.textContent = 'Jumlah tidak valid.'; errEl.style.display = 'block'; return; }
  if (!hargaBooking || hargaBooking < 1) { errEl.textContent = 'Harga booking tidak valid.'; errEl.style.display = 'block'; return; }
  if (!batasPembayaran) { errEl.textContent = 'Batas pembayaran wajib diisi.'; errEl.style.display = 'block'; return; }

  try {
    const res = await apiFetch('/api/booking', {
      method: 'POST',
      body: JSON.stringify({ barangId: selectedBarangId, namaPembooking, jumlah, hargaBooking, batasPembayaran })
    });
    if (!res || !res.ok) {
      const d = await res.json();
      errEl.textContent = d.message || 'Gagal booking.';
      errEl.style.display = 'block';
      return;
    }
    closeModal('modalBooking');
    showToast('✅ Booking berhasil!');
    loadKatalog(0);
  } catch (e) {
    errEl.textContent = 'Gagal terhubung ke server.';
    errEl.style.display = 'block';
  }
}

// ── CLOSE ON OVERLAY ──────────────────────────────────
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.style.display = 'none';
  });
});

// ── RUN ───────────────────────────────────────────────
loadKatalog(0);
