// ── AUTH GUARD ────────────────────────────────────────
requireAuth('OWNER');

// ── INIT ──────────────────────────────────────────────
document.getElementById('userName').textContent = getUsername() || 'Owner';
document.getElementById('userAvatar').textContent = (getUsername() || 'O')[0].toUpperCase();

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
function showSuntikModal() {
  document.getElementById('inputSuntik').value = '';
  document.getElementById('inputKetSuntik').value = '';
  document.getElementById('suntikError').style.display = 'none';
  document.getElementById('modalSuntik').style.display = 'flex';
}

// ── LOAD DASHBOARD ────────────────────────────────────
async function loadDashboard() {
  try {
    const res = await apiFetch('/api/arus-kas/dashboard');
    if (!res || !res.ok) return;
    const data = await res.json();

    document.getElementById('danaModal').textContent = formatRupiah(data.danaBelanjaModal);
    document.getElementById('profitSaatIni').textContent = formatRupiah(data.profitSaatIni);
    document.getElementById('komisiSaatIni').textContent = formatRupiah(data.komisiSaatIni);
    document.getElementById('totalOmset').textContent = formatRupiah(data.totalOmset);
    document.getElementById('profitAllTime').textContent = formatRupiah(data.profitAllTime);
    document.getElementById('roiPersen').textContent = (data.roiPersen ?? 0).toFixed(2) + '%';
  } catch (e) {
    showToast('Gagal memuat dashboard.');
  }
}

// ── LOAD TRANSAKSI TERBARU ────────────────────────────
async function loadTransaksiTerbaru() {
  const tbody = document.getElementById('bodyTransaksi');
  try {
    const res = await apiFetch('/api/transaksi?page=0&size=5&sortBy=id');
    if (!res || !res.ok) return;
    const data = await res.json();
    const items = data.content || [];

    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="table-empty">Belum ada transaksi.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(t => `
      <tr>
        <td>${t.namaBarang || '-'}</td>
        <td>${t.jumlah}</td>
        <td>${formatRupiah(t.hargaJual)}</td>
        <td>${formatRupiah(t.komisiReseller)}</td>
        <td>${formatDate(t.tanggalJual)}</td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-empty">Gagal memuat data.</td></tr>';
  }
}

// ── SUNTIK MODAL ──────────────────────────────────────
async function handleSuntik() {
  const jumlah = parseFloat(document.getElementById('inputSuntik').value);
  const keterangan = document.getElementById('inputKetSuntik').value.trim() || 'Suntik modal';
  const errEl = document.getElementById('suntikError');
  errEl.style.display = 'none';

  if (!jumlah || jumlah <= 0) {
    errEl.textContent = 'Jumlah harus lebih dari 0.';
    errEl.style.display = 'block';
    return;
  }

  try {
    const res = await apiFetch('/api/arus-kas/suntik', {
      method: 'POST',
      body: JSON.stringify({ jumlah, keterangan })
    });
    if (!res || !res.ok) {
      errEl.textContent = 'Gagal suntik modal.';
      errEl.style.display = 'block';
      return;
    }
    closeModal('modalSuntik');
    showToast('✅ Modal berhasil disuntik!');
    loadDashboard();
  } catch (e) {
    errEl.textContent = 'Gagal terhubung ke server.';
    errEl.style.display = 'block';
  }
}

// ── RESET PROFIT / KOMISI ─────────────────────────────
function konfirmasiReset(tipe) {
  const isProfit = tipe === 'profit';
  document.getElementById('konfirmasiTitle').textContent = isProfit ? 'Cairkan Profit' : 'Cairkan Komisi';
  document.getElementById('konfirmasiSub').textContent = isProfit
    ? 'Semua profit owner akan direset ke 0. Yakin?'
    : 'Semua komisi reseller akan direset ke 0. Yakin?';

  const btn = document.getElementById('btnKonfirmasiOk');
  btn.onclick = () => handleReset(tipe);
  document.getElementById('modalKonfirmasi').style.display = 'flex';
}

async function handleReset(tipe) {
  closeModal('modalKonfirmasi');
  try {
    const res = await apiFetch(`/api/arus-kas/reset/${tipe}`, { method: 'POST' });
    if (!res || !res.ok) {
      showToast('Gagal reset. Cek saldo dulu.');
      return;
    }
    showToast(`✅ ${tipe === 'profit' ? 'Profit' : 'Komisi'} berhasil dicairkan!`);
    loadDashboard();
  } catch (e) {
    showToast('Gagal terhubung ke server.');
  }
}

// ── CLOSE MODAL ON OVERLAY CLICK ─────────────────────
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.style.display = 'none';
  });
});

// ── RUN ───────────────────────────────────────────────
loadDashboard();
loadTransaksiTerbaru();
