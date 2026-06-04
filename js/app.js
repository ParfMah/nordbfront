/* ============================================================
   NORDBANK — Composants partagés du Dashboard
   Ce fichier génère la sidebar et la topbar sur chaque page.
   Il doit être chargé après config.js.
   ============================================================ */

/* ── Vérification d'authentification (toujours en premier) ── */
Auth.requireAuth();

/* ── Données de l'utilisateur connecté ── */
let currentUser    = null;
let currentAccount = null;

/* ============================================================
   RENDU DE LA STRUCTURE APP (Sidebar + Topbar)
   ============================================================ */
function renderAppShell(pageId = '', pageTitle = 'Dashboard') {
  /* Injecter le wrapper si absent */
  if (!document.querySelector('.app-layout')) {
    const mainContent = document.querySelector('.page-content-wrap');
    if (mainContent) {
      document.body.innerHTML = `
        <div class="app-layout">
          <aside class="sidebar" id="sidebar"></aside>
          <div class="sidebar-overlay" id="sidebarOverlay" onclick="toggleSidebar()"></div>
          <div class="main-content">
            <header class="topbar">
              <div style="display:flex;align-items:center;gap:14px;">
                <button class="mobile-menu-btn" onclick="toggleSidebar()">☰</button>
                <span class="topbar-title" id="topbarTitle">${pageTitle}</span>
              </div>
              <div class="topbar-right">
                <div id="topbarBalance" style="display:flex;align-items:center;gap:8px;font-size:0.84rem;color:var(--text2);">
                  <span style="font-size:0.75rem;">Guthaben:</span>
                  <span id="topbarBalanceVal" style="font-family:'Sora',sans-serif;font-weight:700;color:var(--mint);">…</span>
                </div>
                <div class="user-avatar" id="topbarAvatar" style="cursor:pointer;" onclick="window.location.href='profile.html'">?</div>
              </div>
            </header>
            <div style="padding:28px 32px; max-width:1200px;" id="pageContentInner">
              ${mainContent.innerHTML}
            </div>
          </div>
        </div>
      `;
    }
  }

  /* Rendre la sidebar */
  renderSidebar(pageId);
  /* Charger les infos utilisateur */
  loadUserData();
}

/* ── Navigation items ── */
const NAV_ITEMS = [
  { id: 'dashboard',     href: 'dashboard.html',    icon: '🏠', label: 'Dashboard' },
  { id: 'transactions',  href: 'transactions.html',  icon: '📋', label: 'Transaktionen' },
  { id: 'transfer',      href: 'transfer.html',      icon: '💸', label: 'Überweisung' },
  { id: 'loans',         href: 'loans.html',         icon: '🏦', label: 'Kredite' },
  { id: 'deposit',       href: 'deposit.html',       icon: '💳', label: 'Einzahlung' },
  { id: 'scheduled',     href: 'scheduled.html',     icon: '🔄', label: 'Daueraufträge' },
  { id: 'profile',       href: 'profile.html',       icon: '👤', label: 'Profil & Sicherheit' },
];

/* ── Lien Admin (affiché uniquement pour les administrateurs) ── */
const ADMIN_NAV = { id: 'admin', href: 'admin.html', icon: '⭐', label: 'Admin-Panel' };

/* ── Rendu de la sidebar ── */
function renderSidebar(activeId) {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  const navHtml = NAV_ITEMS.map(item => `
    <a href="${item.href}" class="nav-item ${item.id === activeId ? 'active' : ''}">
      <span class="nav-icon">${item.icon}</span>
      ${item.label}
    </a>
  `).join('');

  /* Lien admin injecté dynamiquement après vérification du rôle */
  const isAdmin = Auth.getUser()?.role === 'admin';
  const adminHtml = isAdmin ? `
    <div class="nav-section-title" style="margin-top:4px;">Administration</div>
    <a href="${ADMIN_NAV.href}" class="nav-item ${ADMIN_NAV.id === activeId ? 'active' : ''}"
       style="color:var(--gold);">
      <span class="nav-icon">${ADMIN_NAV.icon}</span>
      ${ADMIN_NAV.label}
    </a>
  ` : '';

  sidebar.innerHTML = `
    <!-- Logo -->
    <a href="dashboard.html" class="sidebar-logo">
      <div class="sidebar-logo-icon">N</div>
      <span class="sidebar-logo-name">NordBank</span>
    </a>

    <!-- Solde affiché dans la sidebar -->
    <div class="sidebar-balance">
      <div class="sidebar-balance-label">Verfügbares Guthaben</div>
      <div class="sidebar-balance-amount" id="sidebarBalance">…</div>
    </div>

    <!-- Navigation principale -->
    <nav class="sidebar-nav">
      <div class="nav-section-title">Konto</div>
      ${navHtml}
      ${adminHtml}
    </nav>

    <!-- Pied de sidebar -->
    <div class="sidebar-footer">
      <a href="profile.html" class="sidebar-user">
        <div class="user-avatar" id="sidebarAvatar">?</div>
        <div class="user-info">
          <div class="user-name" id="sidebarUserName">Laden…</div>
          <div class="user-role" id="sidebarUserRole">Konto</div>
        </div>
      </a>
      <button class="btn-logout" onclick="handleLogout()">
        <span>🚪</span> Abmelden
      </button>
    </div>
  `;
}

/* ── Chargement des données utilisateur ── */
async function loadUserData() {
  try {
    const res = await Api.get('/auth/me');
    if (!res?.ok) { Auth.logout(); return; }
    /* Vérifier le statut KYC — rediriger si non approuvé */
    if (res.data.user?.role !== 'admin') {
      const kycStatus = res.data.user?.kycStatus || 'not_started';
      const currentPage = window.location.pathname.split('/').pop();
      const kycPages = ['kyc-status.html','register.html','login.html','index.html','forgot-password.html','reset-password.html','verify-email.html'];
      if (!kycPages.includes(currentPage) && kycStatus !== 'approved') {
        window.location.href = 'kyc-status.html';
        return;
      }
    }

    currentUser    = res.data.user;
    currentAccount = res.data.account;

    /* Mettre à jour le localStorage */
    Auth.setUser(currentUser);

    /* Mettre à jour les éléments de l'interface */
    updateUserUI();
  } catch (err) {
    console.error('[loadUserData]', err);
  }
}

/* ── Mise à jour de l'interface avec les données utilisateur ── */
function updateUserUI() {
  if (!currentUser) return;

  const initials = Format.initials(currentUser.firstName, currentUser.lastName);
  const fullName = `${currentUser.firstName} ${currentUser.lastName}`;
  const balance  = currentAccount ? Format.currency(currentAccount.balance) : '—';
  const role     = currentUser.role === 'admin' ? '⭐ Administrator' : 'Privatkunde';

  /* Sidebar */
  const sidebarAvatar   = document.getElementById('sidebarAvatar');
  const sidebarName     = document.getElementById('sidebarUserName');
  const sidebarRole     = document.getElementById('sidebarUserRole');
  const sidebarBalance  = document.getElementById('sidebarBalance');

  if (sidebarAvatar)  sidebarAvatar.textContent  = initials;
  if (sidebarName)    sidebarName.textContent     = fullName;
  if (sidebarRole)    sidebarRole.textContent     = role;
  if (sidebarBalance) sidebarBalance.textContent  = balance;

  /* Topbar */
  const topbarAvatar  = document.getElementById('topbarAvatar');
  const topbarBalVal  = document.getElementById('topbarBalanceVal');
  if (topbarAvatar) topbarAvatar.textContent  = initials;
  if (topbarBalVal) topbarBalVal.textContent  = balance;

  /* Page spécifique (si l'élément existe) */
  const balanceAmountEl = document.getElementById('balanceAmount');
  if (balanceAmountEl && currentAccount) {
    balanceAmountEl.textContent = Format.currency(currentAccount.balance);
  }

  const userFullNameEl = document.getElementById('userFullName');
  if (userFullNameEl) userFullNameEl.textContent = fullName;

  const userIBANEl = document.getElementById('userIBAN');
  if (userIBANEl && currentAccount) {
    userIBANEl.textContent = Format.iban(currentAccount.iban);
  }

  /* Afficher le lien admin si rôle admin */
  if (currentUser.role === 'admin') {
    const adminLinks = document.querySelectorAll('.admin-only');
    adminLinks.forEach(el => el.style.display = 'flex');
  }
}

/* ── Toggle sidebar mobile (hamburger → croix rouge) ── */
function toggleSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  const btn      = document.querySelector('.mobile-menu-btn');
  if (!sidebar) return;

  const isOpen = sidebar.classList.contains('open');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');

  /* Changer le symbole et la couleur du bouton hamburger */
  if (btn) {
    if (!isOpen) {
      btn.textContent = '✕';
      btn.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      btn.textContent = '☰';
      btn.classList.remove('open');
      document.body.style.overflow = '';
    }
  }
}

/* ── Déconnexion ── */
async function handleLogout() {
  const refreshToken = Auth.getRefreshToken();
  await Api.post('/auth/logout', { refreshToken });
  Auth.clearTokens();
  window.location.href = 'login.html';
}

/* ── Utilitaire : rendu d'une ligne de transaction ── */
function renderTransactionRow(tx, currentAccountId) {
  const isIncoming = tx.toAccount?._id === currentAccountId || tx.toAccount === currentAccountId;
  const isDeposit  = tx.type === 'deposit';
  const isLoan     = tx.type === 'loan_disbursement';
  const isCredit   = tx.type === 'admin_credit';

  const incoming = isIncoming || isDeposit || isLoan || isCredit;

  const icon = isDeposit ? '💳' : isLoan ? '🏦' : isCredit ? '✨' : incoming ? '↙' : '↗';
  const iconClass = isDeposit ? 'tx-icon-dep' : isLoan ? 'tx-icon-loan' : incoming ? 'tx-icon-in' : 'tx-icon-out';
  const amountClass = incoming ? 'tx-amount-in' : 'tx-amount-out';
  const amountPrefix = incoming ? '+' : '−';

  const typeLabels = {
    transfer:         incoming ? 'Eingehende Überweisung' : 'Ausgehende Überweisung',
    deposit:          'Einzahlung via Stripe',
    loan_disbursement:'Kreditauszahlung',
    loan_repayment:   'Kreditrückzahlung',
    admin_credit:     'Gutschrift (Admin)',
    admin_debit:      'Belastung (Admin)',
    withdrawal:       'Auszahlung',
  };
  const typeLbl = typeLabels[tx.type] || tx.type;

  const counterparty = incoming
    ? (tx.fromUser ? `${tx.fromUser.firstName || ''} ${tx.fromUser.lastName || ''}`.trim() : 'Extern')
    : (tx.toUser  ? `${tx.toUser.firstName  || ''} ${tx.toUser.lastName  || ''}`.trim() : tx.description || 'Extern');

  return `
    <div class="tx-item">
      <div class="tx-icon-wrap ${iconClass}">${icon}</div>
      <div class="tx-info">
        <div class="tx-desc">${typeLbl}</div>
        <div class="tx-meta">${counterparty ? `${counterparty} · ` : ''}${Format.datetime(tx.createdAt)}</div>
        ${tx.description ? `<div class="tx-meta" style="color:var(--text3)">${Format.truncate(tx.description, 50)}</div>` : ''}
      </div>
      <div class="tx-amount ${amountClass}">${amountPrefix}${Format.currency(tx.amount)}</div>
    </div>
  `;
}
