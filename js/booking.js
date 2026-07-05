requireAuth('OWNER');

document.getElementById('userName').textContent = getUsername() || 'Owner';
document.getElementById('userAvatar').textContent = (getUsername() || 'O')[0].toUpperCase();

let currentPage = 0;
let totalPages = 0;
let selectedBookingId = null;
let activeFilter = '';

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// ── FILTER CHIP ───────────────────────────────────────
function filterStatus(status, btn) {
  activeFilter = status;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  loadBooking(0);
}

// ── LOAD BOOKING ──────────────────────────────────────
async function loadBooking(page = 0) {
  const tbody = document.getElementById('bodyBooking');
  tbody.innerHTML = '<tr><td colspan="7" class="table-empty">Memuat...</td></tr>';
  currentPage = page;

  try {
    const res = await apiFetch('/api/booking');
    if (!res || !res.ok) return;
    let items = await res.json();

    // Filter client-side by status
    if (activeFilter) items = items.filter(b => b.status === activeFilter);

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="table-empty">Tidak ada booking.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(b => `
      <tr>
        <td data-label="Pembooking"><strong>${b.namaPembooking || '-'}</strong></td>
        <td data-label="Barang">${b.namaBarang || '-'}</td>
        <td data-label="Jumlah">${b.jumlah}</td>
        <td data-label="Harga">${formatRupiah(b.hargaBooking)}</td>
        <td data-label="Batas">${formatDate(b.batasPembayaran)}</td>
        <td data-label="Status"><span class="badge ${badgeClass(b.status)}">${b.status}</span></td>
        <td data-label="Aksi">
          ${b.status === 'ACTIVE' ? `
            <button class="btn-table-action btn-table-success" onclick="openLunas(${b.id}, '${escHtml(b.namaPembooking)}', '${escHtml(b.namaBarang)}')">Lunas</button>
            <button class="btn-table-action btn-table-danger" onclick="openBatal(${b.id})">Batal</button>
          ` : '—'}
        </td>
      </tr>
    `).join('');

    const pag = document.getElementById('pagination');
    if (pag) pag.innerHTML = '';
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="7" class="table-empty">Gagal memuat data.</td></tr>';
  }
}

function badgeClass(status) {
  if (status === 'ACTIVE') return 'badge-active';
  if (status === 'COMPLETED') return 'badge-completed';
  return 'badge-cancelled';
}

function escHtml(str) { return String(str || '').replace(/'/g, "\\'"); }

// ── LUNAS ─────────────────────────────────────────────
function openLunas(id, nama, barang) {
  selectedBookingId = id;
  document.getElementById('lunasSub').textContent = `${nama} — ${barang}`;
  document.getElementById('inputHargaLaku').value = '';
  document.getElementById('lunasError').style.display = 'none';
  document.getElementById('modalLunas').style.display = 'flex';
}

async function handleLunas() {
  const hargaLaku = parseFloat(document.getElementById('inputHargaLaku').value);
  const errEl = document.getElementById('lunasError');
  errEl.style.display = 'none';

  if (!hargaLaku || hargaLaku < 1) {
    errEl.textContent = 'Harga laku tidak valid.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const res = await apiFetch(`/api/booking/lunas/${selectedBookingId}?hargaLaku=${hargaLaku}`, {
      method: 'POST'
    });
    if (!res || !res.ok) {
      const d = await res.json();
      errEl.textContent = d.message || 'Gagal proses pelunasan.';
      errEl.style.display = 'block';
      return;
    }
    closeModal('modalLunas');
    showToast('✅ Booking berhasil dilunasi!');
    loadBooking(0);
  } catch (e) {
    errEl.textContent = 'Gagal terhubung ke server.';
    errEl.style.display = 'block';
  }
}

// ── BATAL ─────────────────────────────────────────────
function openBatal(id) {
  document.getElementById('batalSub').textContent = `Booking #${id} akan dibatalkan dan stok dikembalikan.`;
  document.getElementById('btnBatalOk').onclick = () => handleBatal(id);
  document.getElementById('modalBatal').style.display = 'flex';
}

async function handleBatal(id) {
  closeModal('modalBatal');
  try {
    const res = await apiFetch(`/api/booking/batal/${id}`, { method: 'POST' });
    if (!res || !res.ok) { showToast('Gagal membatalkan booking.'); return; }
    showToast('✅ Booking dibatalkan!');
    loadBooking(0);
  } catch (e) {
    showToast('Gagal terhubung ke server.');
  }
}

document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.style.display = 'none'; });
});

loadBooking(0);
