# DiecastData Frontend


Frontend untuk sistem manajemen bisnis diecast/hotwheels. Vanilla HTML/CSS/JS dengan Neo-Brutalist design system — hitam, kuning, lime, border tebal, shadow keras.

---

## Tech Stack

- **Vanilla HTML/CSS/JS** — tanpa framework
- **Neo-Brutalist Design** — full brutal, bento grid, shadow keras
- **Fully Responsive** — fluid scaling dengan `clamp()` di semua ukuran layar
- **Live Server** — untuk development lokal

---

## Struktur File

```
diecast-frontend/
├── index.html              ← Landing page (public)
├── login.html              ← Login & Register
├── dashboard.html          ← Dashboard keuangan (OWNER)
├── barang.html             ← Manajemen barang (OWNER)
├── transaksi.html          ← Riwayat transaksi (OWNER)
├── booking.html            ← Manajemen booking (OWNER)
├── laporan.html            ← Laporan keuangan (OWNER)
├── katalog.html            ← Katalog barang (RESELLER)
├── booking-reseller.html   ← Booking saya (RESELLER)
├── css/
│   ├── main.css            ← Design system landing page (fully responsive)
│   ├── auth.css            ← Login & register page
│   └── app.css             ← Layout sidebar, cards, table, modal (fully responsive)
└── js/
    ├── main.js             ← Sidebar hamburger toggle, nav scroll
    ├── api.js              ← Auth guard, apiFetch helper, formatRupiah
    ├── auth.js             ← Login & register logic
    ├── dashboard.js        ← Dashboard keuangan (saldo, omset, ROI)
    ├── barang.js           ← CRUD barang + search + filter
    ├── transaksi.js        ← Riwayat + batal transaksi
    ├── booking.js          ← Manajemen booking (lunas, batal)
    ├── laporan.js          ← Laporan filter bulan/tahun
    ├── katalog.js          ← Katalog + jual + booking reseller
    └── booking-reseller.js ← Daftar booking reseller
```

---

## Cara Run (Development)

1. Install extension **Live Server** di VSCode
2. Klik kanan `index.html` → **Open with Live Server**
3. Buka `http://127.0.0.1:5500`

> ⚠️ Jangan buka via `file://` — localStorage tidak berfungsi tanpa HTTP server.

---

## Koneksi Backend

Base URL di `js/api.js`:

```js
const API_BASE = 'https://diecast-api.onrender.com';
```

Ganti ke `http://localhost:8080` untuk development lokal.

---

## Alur Autentikasi

1. Login di `login.html` → token + role disimpan ke `localStorage`
2. Setiap request pakai header `Authorization: Bearer {token}`
3. Role `OWNER` → redirect ke `dashboard.html`
4. Role `RESELLER` → redirect ke `katalog.html`
5. Token expired / tidak ada → redirect ke `login.html`
6. Logout → hapus localStorage → redirect ke `login.html`

---

## Halaman per Role

### OWNER
| Halaman | Deskripsi |
|---|---|
| `dashboard.html` | Saldo, omset, profit, ROI, transaksi terbaru, suntik modal, cairkan profit/komisi |
| `barang.html` | List, tambah/restock, edit, hapus, search, filter status parkir |
| `transaksi.html` | Riwayat transaksi + batalkan (reverse kas + kembalikan stok) |
| `booking.html` | List booking + proses lunas + batalkan, filter by status |
| `laporan.html` | Laporan keuangan filter bulan/tahun — omset, modal, komisi, profit bersih |

### RESELLER
| Halaman | Deskripsi |
|---|---|
| `katalog.html` | Katalog barang (tanpa harga modal) + jual + booking |
| `booking-reseller.html` | Daftar booking yang dibuat, filter by status |

---

## Design System

Neo-Brutalist dengan palette:
- **Background**: `#f5f0e8` (cream)
- **Black**: `#0a0a0a`
- **Yellow accent**: `#FFE500`
- **Lime accent**: `#BFFF00`
- **Border**: `3px solid #0a0a0a`
- **Shadow**: `5px 5px 0 #0a0a0a`
- **Font**: `Arial Black` untuk heading, `Arial` untuk body

### Responsiveness
Menggunakan `clamp()` untuk fluid scaling tanpa breakpoint kaku:
- Font: `clamp(min, preferred-vw, max)`
- Spacing: `clamp(min, vw, max)`
- Grid: `repeat(auto-fill, minmax(clamp(...), 1fr))`
- Breakpoints: tablet 900px, mobile 768px, small 480px, xsmall 360px

### Mobile
- Sidebar tersembunyi, toggle via hamburger button (☰) di header
- Bento grid → flat stack vertikal
- Tabel → card view dengan label per field
- Katalog → 2 kolom (1 kolom di 360px)

---

## Roadmap Frontend

- [x] Landing page (bento brutalist + dark/light)
- [x] Login & Register
- [x] Dashboard keuangan (OWNER)
- [x] Katalog barang (RESELLER)
- [x] Manajemen barang (OWNER)
- [x] Riwayat transaksi (OWNER)
- [x] Manajemen booking (OWNER)
- [x] Laporan keuangan (OWNER)
- [x] Booking reseller
- [x] Full responsive — semua ukuran layar
- [x] Mobile sidebar hamburger toggle
- [x] Mobile tabel card view
- [ ] Deploy ke GitHub Pages
