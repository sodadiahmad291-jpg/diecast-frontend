requireAuth('OWNER');

document.getElementById('userName').textContent = getUsername() || 'Owner';
document.getElementById('userAvatar').textContent = (getUsername() || 'O')[0].toUpperCase();

let currentPage = 0;
let totalPages = 0;

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// ── LOAD TRANSAKSI ────────────────────────────────────
async function loadTransaksi(page = 0) {
  const tbody = document.getElementById('bodyTransaksi');
  tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Memuat...</td></tr>';
  currentPage = page;

  try {
    const res = await apiFetch(`/api/transaksi?page=${page}&size=10&sortBy=id`);
    if (!res || !res.ok) return;
    const data = await res.json();
    const items = data.content || [];
    totalPages = data.totalPages || 1;

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Belum ada transaksi.</td></tr>';
      renderPagination();
      return;
    }

    tbody.innerHTML = items.map(t => `
      <tr>
        <td><strong>${t.namaBarang || '-'}</strong></td>
        <td>${t.jumlah}</td>
        <td>${formatRupiah(t.hargaJual)}</td>
        <td>${formatRupiah(t.komisiReseller)}</td>
        <td>${formatDate(t.tanggalJual)}</td>
        <td>
          <button class="btn-table-action btn-table-danger" onclick="openBatal(${t.id})">Batal</button>
        </td>
      </tr>
    `).join('');

    renderPagination();
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Gagal memuat data.</td></tr>';
  }
}

// ── PAGINATION ────────────────────────────────────────
function renderPagination() {
  const el = document.getElementById('pagination');
  if (totalPages <= 1) { el.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="loadTransaksi(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''}>‹</button>`;
  for (let i = 0; i < totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="loadTransaksi(${i})">${i + 1}</button>`;
  }
  html += `<button class="page-btn" onclick="loadTransaksi(${currentPage + 1})" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>›</button>`;
  el.innerHTML = html;
}

// ── BATAL TRANSAKSI ───────────────────────────────────
function openBatal(id) {
  document.getElementById('batalSub').textContent = `Transaksi #${id} akan dibatalkan. Stok dikembalikan dan kas di-reverse.`;
  document.getElementById('btnBatalOk').onclick = () => handleBatal(id);
  document.getElementById('modalBatal').style.display = 'flex';
}

async function handleBatal(id) {
  closeModal('modalBatal');
  try {
    const res = await apiFetch(`/api/transaksi/batal/${id}`, { method: 'POST' });
    if (!res || !res.ok) {
      showToast('Gagal membatalkan transaksi.');
      return;
    }
    showToast('✅ Transaksi berhasil dibatalkan!');
    loadTransaksi(currentPage);
  } catch (e) {
    showToast('Gagal terhubung ke server.');
  }
}

document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.style.display = 'none'; });
});

loadTransaksi(0);
