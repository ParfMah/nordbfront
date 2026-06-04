/* ============================================================
   NORDBANK — Navbar publique partagée
   nav.js — hamburger, drawer, scroll, page active
   ============================================================ */

(function () {
  'use strict';

  /* ── Détecter la page active pour surligner le bon lien ── */
  const PAGE = window.location.pathname.split('/').pop() || 'index.html';

  /* ── Structure des liens de navigation publique ── */
  const NAV_LINKS = [
    { href: 'index.html',    icon: '🏠', label: 'Startseite'   },
    { href: 'features.html', icon: '⚡', label: 'Funktionen'   },
    { href: 'pricing.html',  icon: '💼', label: 'Konten'        },
    { href: 'about.html',    icon: '🏦', label: 'Über uns'      },
    { href: 'faq.html',      icon: '❓', label: 'FAQ'           },
    { href: 'contact.html',  icon: '✉️', label: 'Kontakt'       },
  ];

  /* ── Injecter la navbar dans le DOM ── */
  function injectNavbar(solid = false) {
    const isLoggedIn = typeof Auth !== 'undefined' && Auth.isLoggedIn();

    /* Liens desktop */
    const desktopLinks = NAV_LINKS.map(l => `
      <li><a href="${l.href}" class="${PAGE === l.href ? 'active' : ''}">${l.label}</a></li>
    `).join('');

    /* Liens drawer mobile */
    const drawerLinks = NAV_LINKS.map(l => `
      <a href="${l.href}" class="drawer-link ${PAGE === l.href ? 'active' : ''}" onclick="closeDrawer()">
        <span class="d-icon">${l.icon}</span>${l.label}
      </a>
    `).join('');

    /* HTML navbar */
    const navHtml = `
      <!-- Overlay -->
      <div class="nav-overlay" id="navOverlay" onclick="closeDrawer()"></div>

      <!-- Drawer mobile -->
      <nav class="nav-drawer" id="navDrawer">
        <div class="drawer-header">
          <a href="index.html" class="nav-logo">
            <div class="nav-logo-icon">N</div>
            <span class="nav-logo-name">NordBank</span>
          </a>
        </div>
        <div class="drawer-body">
          <div class="drawer-section-title">Navigation</div>
          ${drawerLinks}
          <div class="drawer-divider"></div>
          <div class="drawer-section-title">Konto</div>
          ${isLoggedIn ? `
            <a href="dashboard.html" class="drawer-link" onclick="closeDrawer()">
              <span class="d-icon">📊</span>Zum Dashboard
            </a>
          ` : `
            <a href="login.html" class="drawer-link" onclick="closeDrawer()">
              <span class="d-icon">🔑</span>Anmelden
            </a>
            <a href="register.html" class="drawer-link" onclick="closeDrawer()">
              <span class="d-icon">✨</span>Konto eröffnen
            </a>
          `}
        </div>
        <div class="drawer-ctas">
          ${isLoggedIn ? `
            <a href="dashboard.html" class="btn btn-primary btn-full">Dashboard →</a>
          ` : `
            <a href="login.html"    class="btn btn-outline btn-full">Anmelden</a>
            <a href="register.html" class="btn btn-primary btn-full">Konto eröffnen →</a>
          `}
        </div>
      </nav>

      <!-- Navbar -->
      <header class="navbar ${solid ? 'solid' : ''}" id="mainNavbar">
        <a href="index.html" class="nav-logo">
          <div class="nav-logo-icon">N</div>
          <span class="nav-logo-name">NordBank</span>
        </a>

        <ul class="nav-links">${desktopLinks}</ul>

        <div class="nav-actions">
          ${isLoggedIn ? `
            <a href="dashboard.html" class="btn btn-primary btn-sm">Dashboard →</a>
          ` : `
            <a href="login.html"    class="btn btn-outline btn-sm">Anmelden</a>
            <a href="register.html" class="btn btn-primary btn-sm">Konto eröffnen</a>
          `}
        </div>

        <!-- Bouton hamburger -->
        <button class="hamburger" id="hamburgerBtn" onclick="toggleDrawer()" aria-label="Menü öffnen">
          <span class="bar"></span>
          <span class="bar"></span>
          <span class="bar"></span>
        </button>
      </header>
    `;

    /* Insérer en haut du body */
    const container = document.createElement('div');
    container.innerHTML = navHtml;
    document.body.insertBefore(container, document.body.firstChild);
  }

  /* ── Ouvrir/fermer le drawer ── */
  window.toggleDrawer = function () {
    const drawer  = document.getElementById('navDrawer');
    const overlay = document.getElementById('navOverlay');
    const btn     = document.getElementById('hamburgerBtn');
    const isOpen  = drawer.classList.contains('open');

    if (isOpen) {
      closeDrawer();
    } else {
      drawer.classList.add('open');
      overlay.classList.add('open');
      btn.classList.add('open');
      btn.setAttribute('aria-label', 'Menü schließen');
      document.body.style.overflow = 'hidden'; /* Bloquer le scroll page */
    }
  };

  window.closeDrawer = function () {
    const drawer  = document.getElementById('navDrawer');
    const overlay = document.getElementById('navOverlay');
    const btn     = document.getElementById('hamburgerBtn');
    if (!drawer) return;
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    btn.classList.remove('open');
    btn.setAttribute('aria-label', 'Menü öffnen');
    document.body.style.overflow = '';
  };

  /* ── Fermer le drawer avec la touche Échap ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') window.closeDrawer();
  });

  /* ── Effet scroll : navbar devient opaque ── */
  function handleScroll() {
    const nav = document.getElementById('mainNavbar');
    if (!nav || nav.classList.contains('solid')) return;
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ── Initialiser dès que le DOM est prêt ── */
  function init() {
    /* Déterminer si la page a un héros (fond transparent) ou un fond plein */
    const solid = document.body.dataset.navSolid === 'true';
    injectNavbar(solid);
    handleScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
