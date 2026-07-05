requireAuth('OWNER');

document.getElementById('userName').textContent = getUsername() || 'Owner';
document.getElementById('userAvatar').textContent = (getUsername() || 'O')[0].toUpperCase();

let currentPage = 0;
let totalPages = 0;
let editMode = false;
let editId = null;
let searchTimeout = null;
let filterParkir = '';

// ── TOAST ─────────────────────────────────────────────
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// ── LOAD BARANG ───────────────────────────────────────
async function loadBarang(page = 0) {
  const tbody = document.getElementById('bodyBarang');
  tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Memuat...</td></tr>';
  currentPage = page;

  let url = `/api/diecast?page=${page}&size=10&sortBy=id`;
  if (filterParkir !== '') url = `/api/diecast/filter?statusParkir=${filterParkir}`;

  try {
    const res = await apiFetch(url);
    if (!res || !res.ok) return;
    const data = await res.json();
    const items = data.content || data;
    totalPages = data.totalPages || 1;

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Tidak ada barang.</td></tr>';
      renderPagination();
      return;
    }

    tbody.innerHTML = items.map(b => `
      <tr>
        <td><strong>${b.namaBarang}</strong></td>
        <td>${formatRupiah(b.hargaModalAvg)}</td>
        <td>${formatRupiah(b.hargaJualPerkiraan)}</td>
        <td>${b.stok}</td>
        <td><span class="badge ${b.statusParkir ? 'badge-cancelled' : 'badge-active'}">${b.statusParkir ? 'Parkir' : 'Aktif'}</span></td>
        <td>
          <button class="btn-table-action" onclick="openEdit(${b.id}, '${escHtml(b.namaBarang)}', ${b.hargaModalAvg}, ${b.hargaJualPerkiraan}, ${b.stok}, ${b.statusParkir})">Edit</button>
          <button class="btn-table-action btn-table-danger" onclick="openHapus(${b.id}, '${escHtml(b.namaBarang)}')">Hapus</button>
        </td>
      </tr>
    `).join('');

    renderPagination();
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Gagal memuat data.</td></tr>';
  }
}

// ── SEARCH ────────────────────────────────────────────
function handleSearch() {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(async () => {
    const q = document.getElementById('searchInput').value.trim();
    if (!q) { loadBarang(0); return; }

    const tbody = document.getElementById('bodyBarang');
    try {
      const res = await apiFetch(`/api/diecast/search?nama=${encodeURIComponent(q)}`);
      if (!res || !res.ok) return;
      const items = await res.json();
      totalPages = 1;

      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Tidak ditemukan.</td></tr>';
        document.getElementById('pagination').innerHTML = '';
        return;
      }

      tbody.innerHTML = items.map(b => `
        <tr>
          <td><strong>${b.namaBarang}</strong></td>
          <td>${formatRupiah(b.hargaModalAvg)}</td>
          <td>${formatRupiah(b.hargaJualPerkiraan)}</td>
          <td>${b.stok}</td>
          <td><span class="badge ${b.statusParkir ? 'badge-cancelled' : 'badge-active'}">${b.statusParkir ? 'Parkir' : 'Aktif'}</span></td>
          <td>
            <button class="btn-table-action" onclick="openEdit(${b.id}, '${escHtml(b.namaBarang)}', ${b.hargaModalAvg}, ${b.hargaJualPerkiraan}, ${b.stok}, ${b.statusParkir})">Edit</button>
            <button class="btn-table-action btn-table-danger" onclick="openHapus(${b.id}, '${escHtml(b.namaBarang)}')">Hapus</button>
          </td>
        </tr>
      `).join('');
      document.getElementById('pagination').innerHTML = '';
    } catch (e) {}
  }, 400);
}

function handleFilterParkir(val) {
  filterParkir = val;
  document.getElementById('searchInput').value = '';
  loadBarang(0);
}

// ── PAGINATION ────────────────────────────────────────
function renderPagination() {
  const el = document.getElementById('pagination');
  if (totalPages <= 1) { el.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="loadBarang(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''}>‹</button>`;
  for (let i = 0; i < totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="loadBarang(${i})">${i + 1}</button>`;
  }
  html += `<button class="page-btn" onclick="loadBarang(${currentPage + 1})" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>›</button>`;
  el.innerHTML = html;
}

// ── TAMBAH ────────────────────────────────────────────
function openTambah() {
  editMode = false; editId = null;
  document.getElementById('modalBarangTitle').textContent = 'Tambah / Restock Barang';
  document.getElementById('modalBarangSub').textContent = 'Nama sama = otomatis restock + update weighted average modal.';
  document.getElementById('inputNama').value = '';
  document.getElementById('inputModal').value = '';
  document.getElementById('inputHargaJual').value = '';
  document.getElementById('inputStok').value = '';
  document.getElementById('groupParkir').style.display = 'none';
  document.getElementById('barangError').style.display = 'none';
  document.getElementById('modalBarang').style.display = 'flex';
}

// ── EDIT ──────────────────────────────────────────────
function openEdit(id, nama, modal, hargaJual, stok, parkir) {
  editMode = true; editId = id;
  document.getElementById('modalBarangTitle').textContent = 'Edit Barang';
  document.getElementById('modalBarangSub').textContent = nama;
  document.getElementById('inputNama').value = nama;
  document.getElementById('inputModal').value = modal;
  document.getElementById('inputHargaJual').value = hargaJual;
  document.getElementById('inputStok').value = stok;
  document.getElementById('inputParkir').value = String(parkir);
  document.getElementById('groupParkir').style.display = 'block';
  document.getElementById('barangError').style.display = 'none';
  document.getElementById('modalBarang').style.display = 'flex';
}

// ── SUBMIT ────────────────────────────────────────────
async function handleSubmitBarang() {
  const nama = document.getElementById('inputNama').value.trim();
  const modal = parseFloat(document.getElementById('inputModal').value);
  const hargaJual = parseFloat(document.getElementById('inputHargaJual').value);
  const stok = parseInt(document.getElementById('inputStok').value);
  const parkir = document.getElementById('inputParkir').value === 'true';
  const errEl = document.getElementById('barangError');
  errEl.style.display = 'none';

  if (!nama) { errEl.textContent = 'Nama barang wajib diisi.'; errEl.style.display = 'block'; return; }
  if (isNaN(modal) || modal < 0) { errEl.textContent = 'Harga modal tidak valid.'; errEl.style.display = 'block'; return; }
  if (isNaN(stok) || stok < 1) { errEl.textContent = 'Stok minimal 1.'; errEl.style.display = 'block'; return; }

  const body = { namaBarang: nama, hargaModalAvg: modal, hargaJualPerkiraan: hargaJual, stok, statusParkir: parkir };

  try {
    const res = editMode
      ? await apiFetch(`/api/diecast/${editId}`, { method: 'PUT', body: JSON.stringify(body) })
      : await apiFetch('/api/diecast', { method: 'POST', body: JSON.stringify(body) });

    if (!res || !res.ok) {
      const d = await res.json();
      errEl.textContent = d.message || 'Gagal menyimpan.';
      errEl.style.display = 'block';
      return;
    }
    closeModal('modalBarang');
    showToast(editMode ? '✅ Barang diperbarui!' : '✅ Barang ditambahkan!');
    loadBarang(currentPage);
  } catch (e) {
    errEl.textContent = 'Gagal terhubung ke server.';
    errEl.style.display = 'block';
  }
}

// ── HAPUS ─────────────────────────────────────────────
function openHapus(id, nama) {
  document.getElementById('hapusNama').textContent = `Yakin ingin menghapus "${nama}"?`;
  document.getElementById('btnHapusOk').onclick = () => handleHapus(id);
  document.getElementById('modalHapus').style.display = 'flex';
}

async function handleHapus(id) {
  closeModal('modalHapus');
  try {
    const res = await apiFetch(`/api/diecast/${id}`, { method: 'DELETE' });
    if (!res || !res.ok) { showToast('Gagal menghapus.'); return; }
    showToast('✅ Barang dihapus!');
    loadBarang(currentPage);
  } catch (e) {
    showToast('Gagal terhubung ke server.');
  }
}

function escHtml(str) { return String(str).replace(/'/g, "\\'"); }

document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) o.style.display = 'none'; });
});

loadBarang(0);
