requireAuth('RESELLER');

document.getElementById('userName').textContent = getUsername() || 'Reseller';
document.getElementById('userAvatar').textContent = (getUsername() || 'R')[0].toUpperCase();

let activeFilter = '';

function filterStatus(status, btn) {
  activeFilter = status;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  loadBooking();
}

async function loadBooking() {
  const tbody = document.getElementById('bodyBooking');
  tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Memuat...</td></tr>';

  try {
    const res = await apiFetch('/api/booking');
    if (!res || !res.ok) return;
    let items = await res.json();

    if (activeFilter) items = items.filter(b => b.status === activeFilter);

    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Tidak ada booking.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(b => `
      <tr>
        <td><strong>${b.namaPembooking || '-'}</strong></td>
        <td>${b.namaBarang || '-'}</td>
        <td>${b.jumlah}</td>
        <td>${formatRupiah(b.hargaBooking)}</td>
        <td>${formatDate(b.batasPembayaran)}</td>
        <td><span class="badge ${badgeClass(b.status)}">${b.status}</span></td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="6" class="table-empty">Gagal memuat data.</td></tr>';
  }
}

function badgeClass(status) {
  if (status === 'ACTIVE') return 'badge-active';
  if (status === 'COMPLETED') return 'badge-completed';
  return 'badge-cancelled';
}

loadBooking();
