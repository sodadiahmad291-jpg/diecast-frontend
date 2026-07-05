requireAuth('OWNER');

document.getElementById('userName').textContent = getUsername() || 'Owner';
document.getElementById('userAvatar').textContent = (getUsername() || 'O')[0].toUpperCase();

// Set default tahun ke tahun sekarang
const tahunSekarang = new Date().getFullYear();
document.getElementById('inputTahun').value = tahunSekarang;

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── LOAD LAPORAN ──────────────────────────────────────
async function loadLaporan() {
  const bulan = document.getElementById('inputBulan').value;
  const tahun = document.getElementById('inputTahun').value;

  let url = '/api/laporan/penjualan';
  if (bulan && tahun) url += `?bulan=${bulan}&tahun=${tahun}`;
  else if (bulan) url += `?bulan=${bulan}`;
  else if (tahun) url += `?tahun=${tahun}`;

  try {
    const res = await apiFetch(url);
    if (!res || !res.ok) { showToast('Gagal memuat laporan.'); return; }
    const data = await res.json();

    document.getElementById('hasilLaporan').style.display = 'block';
    document.getElementById('emptyLaporan').style.display = 'none';

    document.getElementById('labelPeriode').textContent = `Periode: ${data.periode}`;
    document.getElementById('laporanOmset').textContent = formatRupiah(data.totalOmset);
    document.getElementById('laporanModal').textContent = formatRupiah(data.totalModal);
    document.getElementById('laporanKomisi').textContent = formatRupiah(data.totalKomisi);
    document.getElementById('laporanBersih').textContent = formatRupiah(data.totalBersih);
  } catch (e) {
    showToast('Gagal terhubung ke server.');
  }
}

// ── RESET FILTER ──────────────────────────────────────
function resetFilter() {
  document.getElementById('inputBulan').value = '';
  document.getElementById('inputTahun').value = tahunSekarang;
  document.getElementById('hasilLaporan').style.display = 'none';
  document.getElementById('emptyLaporan').style.display = 'block';
}
