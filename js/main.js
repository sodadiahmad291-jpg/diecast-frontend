// ── NAV SCROLL (landing page) ─────────────────────────
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.style.boxShadow = window.scrollY > 10 ? '0 4px 0 #FFE500' : 'none';
  });
}

// ── SIDEBAR MOBILE TOGGLE ─────────────────────────────
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  // Buat overlay
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.id = 'sidebarOverlay';
  overlay.onclick = closeSidebar;
  document.body.appendChild(overlay);

  // Buat hamburger
  const hamburger = document.createElement('button');
  hamburger.className = 'hamburger';
  hamburger.id = 'hamburgerBtn';
  hamburger.innerHTML = '☰';
  hamburger.setAttribute('aria-label', 'Buka menu');
  hamburger.onclick = toggleSidebar;

  // Sisipkan ke header-actions
  const headerActions = document.querySelector('.header-actions');
  if (headerActions) {
    headerActions.insertBefore(hamburger, headerActions.firstChild);
  }

  // Tutup sidebar saat link diklik
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', closeSidebar);
  });
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (!sidebar) return;
  sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('show');
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (!sidebar) return;
  sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('show');
}

// ── PASTIIN DOM READY ─────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSidebar);
} else {
  initSidebar();
}
