# NordBank — Frontend

> Application bancaire numérique pour le marché allemand.  
> Design : Bleu nuit + Vert menthe (#00D68F) + Or ambré (#FFB800)  
> Stack : HTML5 · CSS3 · JavaScript Vanilla (aucun framework)

---

## 📁 Structure des fichiers

```
frontend/
├── index.html            ← Landing page publique
├── login.html            ← Connexion (+ 2FA)
├── register.html         ← Inscription
├── forgot-password.html  ← Mot de passe oublié
├── reset-password.html   ← Réinitialisation
├── verify-email.html     ← Confirmation d'email
├── dashboard.html        ← Tableau de bord principal
├── transactions.html     ← Historique des transactions
├── transfer.html         ← Virements + Daueraufträge
├── loans.html            ← Demandes de crédit
├── deposit.html          ← Rechargement Stripe
├── scheduled.html        ← Gestion des Daueraufträge
├── profile.html          ← Profil + Sécurité + 2FA
├── admin.html            ← Panel administrateur
├── css/
│   ├── main.css          ← Design system global
│   ├── auth.css          ← Styles pages d'authentification
│   └── dashboard.css     ← Layout espace connecté
└── js/
    ├── config.js         ← CONFIG, Auth, Api, Toast, Format, UI, Validate
    └── app.js            ← Shell (sidebar, topbar, composants partagés)
```

---

## ⚙️ Configuration

### 1. URL de l'API Backend

Ouvrez `js/config.js` et modifiez :

```javascript
const CONFIG = {
  API_BASE:  'https://VOTRE-BACKEND.onrender.com/api/v1',
  STRIPE_PK: 'pk_live_VOTRE_CLE_PUBLIQUE_STRIPE',
  APP_NAME:  'NordBank',
};
```

### 2. Clé publique Stripe

Remplacez `pk_live_VOTRE_CLE_PUBLIQUE_STRIPE` par votre vraie clé publique Stripe (ou `pk_test_...` en test).

---

## 🚀 Déploiement sur Render (Static Site)

### Étape 1 — Préparer le dépôt
```bash
git init
git add .
git commit -m "NordBank Frontend"
git remote add origin https://github.com/votre-repo/nordbank-frontend.git
git push -u origin main
```

### Étape 2 — Créer un Static Site sur Render
1. Connectez-vous sur [render.com](https://render.com)
2. **New** → **Static Site**
3. Connectez votre dépôt GitHub
4. Paramètres :
   - **Name** : `nordbank-frontend`
   - **Branch** : `main`
   - **Build Command** : *(laisser vide)*
   - **Publish Directory** : `.` *(ou le dossier contenant index.html)*
5. Cliquez **Create Static Site**

### Étape 3 — Redirection SPA (optionnel)
Créez un fichier `_redirects` à la racine :
```
/*  /index.html  200
```

### URL finale
```
https://nordbank-frontend.onrender.com
```

---

## 🔐 Sécurité

- Tous les appels API utilisent JWT Bearer Token
- Refresh token automatique (rotation)
- Aucune donnée sensible stockée (seulement tokens dans localStorage)
- Protection CSRF via headers personnalisés

---

## 📱 Compatibilité

| Navigateur | Support |
|------------|---------|
| Chrome 90+ | ✅ |
| Firefox 88+ | ✅ |
| Safari 14+ | ✅ |
| Edge 90+ | ✅ |
| Mobile (iOS/Android) | ✅ |

---

## 🛠️ Développement local

```bash
# Serveur statique simple avec Python
python3 -m http.server 3000

# Ou avec Node.js
npx serve . -p 3000
```

Puis ouvrir : `http://localhost:3000`

---

© 2024 NordBank GmbH — Tous droits réservés
