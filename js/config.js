/* ============================================================
   NORDBANK — Configuration globale et utilitaires partagés
   Ce fichier doit être chargé en premier sur toutes les pages
   ============================================================ */

/* ── URL de base de l'API backend ── */
const CONFIG = {
  API_BASE:     'https://nordbank-backend.onrender.com/api/v1',
  STRIPE_PK:    'pk_live_VOTRE_CLE_PUBLIQUE_STRIPE',
  APP_NAME:     'NordBank',
  VERSION:      '1.0.0',
};

/* ── Gestion des tokens d'authentification ── */
const Auth = {
  /* Récupérer le token d'accès */
  getToken() {
    return localStorage.getItem('nb_access_token');
  },

  /* Récupérer le token de rafraîchissement */
  getRefreshToken() {
    return localStorage.getItem('nb_refresh_token');
  },

  /* Sauvegarder les tokens après connexion */
  setTokens(accessToken, refreshToken) {
    localStorage.setItem('nb_access_token', accessToken);
    if (refreshToken) localStorage.setItem('nb_refresh_token', refreshToken);
  },

  /* Supprimer les tokens (déconnexion) */
  clearTokens() {
    localStorage.removeItem('nb_access_token');
    localStorage.removeItem('nb_refresh_token');
    localStorage.removeItem('nb_user');
  },

  /* Vérifier si l'utilisateur est connecté */
  isLoggedIn() {
    return !!this.getToken();
  },

  /* Sauvegarder les infos utilisateur */
  setUser(user) {
    localStorage.setItem('nb_user', JSON.stringify(user));
  },

  /* Récupérer les infos utilisateur depuis le localStorage */
  getUser() {
    try {
      return JSON.parse(localStorage.getItem('nb_user'));
    } catch {
      return null;
    }
  },

  /* Déconnexion et redirection */
  logout() {
    this.clearTokens();
    window.location.href = '/login.html';
  },

  /* Rediriger si non connecté */
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  /* Rediriger si déjà connecté */
  requireGuest() {
    if (this.isLoggedIn()) {
      window.location.href = '/dashboard.html';
      return false;
    }
    return true;
  },
};

/* ── Requêtes HTTP vers l'API ── */
const Api = {
  /* Effectuer une requête GET authentifiée */
  async get(endpoint, options = {}) {
    return this._request('GET', endpoint, null, options);
  },

  /* Effectuer une requête POST authentifiée */
  async post(endpoint, body, options = {}) {
    return this._request('POST', endpoint, body, options);
  },

  /* Effectuer une requête PUT authentifiée */
  async put(endpoint, body, options = {}) {
    return this._request('PUT', endpoint, body, options);
  },

  /* Effectuer une requête PATCH authentifiée */
  async patch(endpoint, body, options = {}) {
    return this._request('PATCH', endpoint, body, options);
  },

  /* Effectuer une requête DELETE authentifiée */
  async delete(endpoint, options = {}) {
    return this._request('DELETE', endpoint, null, options);
  },

  /* Méthode interne : construction et envoi de la requête */
  async _request(method, endpoint, body, options = {}) {
    const url = `${CONFIG.API_BASE}${endpoint}`;
    const token = Auth.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    /* Ajouter le token d'autorisation si disponible */
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const fetchOptions = { method, headers };
    if (body) fetchOptions.body = JSON.stringify(body);

    try {
      const response = await fetch(url, fetchOptions);

      /* Gestion du token expiré (401) : tentative de rafraîchissement */
      if (response.status === 401 && !options._retry) {
        const refreshed = await this._refreshToken();
        if (refreshed) {
          return this._request(method, endpoint, body, { ...options, _retry: true });
        } else {
          Auth.logout();
          return null;
        }
      }

      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      console.error(`[API] Erreur réseau sur ${endpoint}:`, err);
      return { ok: false, status: 0, data: { message: 'Erreur réseau. Vérifiez votre connexion.' } };
    }
  },

  /* Rafraîchir le token d'accès via le refresh token */
  async _refreshToken() {
    const refreshToken = Auth.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${CONFIG.API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const data = await res.json();
      if (data.success && data.accessToken) {
        Auth.setTokens(data.accessToken, data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },
};

/* ── Système de notifications Toast ── */
const Toast = {
  /* Conteneur des toasts (créé à la demande) */
  _getContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  },

  /* Afficher un toast */
  show(title, message = '', type = 'success', duration = 4000) {
    const container = this._getContainer();

    const icons = {
      success: '✅',
      danger:  '❌',
      warning: '⚠️',
      info:    'ℹ️',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
      <div>
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-body">${message}</div>` : ''}
      </div>
    `;

    container.appendChild(toast);

    /* Suppression automatique après la durée définie */
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(title, msg = '') { this.show(title, msg, 'success'); },
  error(title, msg = '')   { this.show(title, msg, 'danger'); },
  warning(title, msg = '') { this.show(title, msg, 'warning'); },
  info(title, msg = '')    { this.show(title, msg, 'info'); },
};

/* ── Utilitaires de formatage ── */
const Format = {
  /* Formater un montant en euros allemand */
  currency(amount, currency = 'EUR') {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount ?? 0);
  },

  /* Formater une date en format allemand */
  date(dateStr) {
    if (!dateStr) return '—';
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    }).format(new Date(dateStr));
  },

  /* Formater une date avec heure */
  datetime(dateStr) {
    if (!dateStr) return '—';
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(dateStr));
  },

  /* Initiales d'un nom */
  initials(firstName = '', lastName = '') {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  },

  /* Tronquer une chaîne longue */
  truncate(str, max = 30) {
    if (!str) return '—';
    return str.length > max ? str.substring(0, max) + '…' : str;
  },

  /* IBAN formaté avec espaces */
  iban(iban = '') {
    return iban.replace(/(.{4})/g, '$1 ').trim();
  },
};

/* ── Utilitaires DOM ── */
const UI = {
  /* Afficher ou cacher une alerte */
  showAlert(elementId, message, type = 'danger') {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.className = `alert alert-${type} show`;
  },

  hideAlert(elementId) {
    const el = document.getElementById(elementId);
    if (el) el.classList.remove('show');
  },

  /* Mettre un bouton en état de chargement */
  setLoading(btn, loading, originalText = '') {
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.textContent;
      btn.innerHTML = '<span class="spinner spinner-sm"></span>';
    } else {
      btn.disabled = false;
      btn.textContent = originalText || btn.dataset.originalText || 'OK';
    }
  },

  /* Ouvrir une modal */
  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  },

  /* Fermer une modal */
  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('open');
  },

  /* Afficher un état vide dans un conteneur */
  emptyState(container, message = 'Keine Daten verfügbar', icon = '📭') {
    if (typeof container === 'string') container = document.getElementById(container);
    if (!container) return;
    container.innerHTML = `
      <div style="text-align:center; padding:40px; color:var(--text2);">
        <div style="font-size:2rem; margin-bottom:12px;">${icon}</div>
        <p style="font-size:0.875rem;">${message}</p>
      </div>
    `;
  },
};

/* ── Validation de formulaire ── */
const Validate = {
  email(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  password(pwd) {
    return pwd && pwd.length >= 8 &&
      /[A-Z]/.test(pwd) &&
      /[0-9]/.test(pwd);
  },

  /* Évaluer la force du mot de passe (0-3) */
  passwordStrength(pwd) {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8)  score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  },

  phone(phone) {
    return /^[\d\s\+\-\(\)]{8,20}$/.test(phone);
  },

  amount(amount) {
    return !isNaN(amount) && parseFloat(amount) > 0;
  },
};
