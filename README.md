# SmartShop - Application de Gestion Commerciale

Application web React pour la gestion de produits, clients, commandes et paiements.

## 🚀 Fonctionnalités

- **Gestion des produits** : CRUD complet avec support du soft delete
- **Gestion des clients** : Système de fidélité avec badges (BRONZE, SILVER, GOLD, PLATINUM)
- **Gestion des commandes** : Commandes multi-produits avec remises automatiques
- **Gestion des paiements** : Paiements multiples (Espèces, Carte, Chèque, Virement)
- **Système de promotions** : Codes promo avec validation PROMO-XXXX
- **Calculs automatiques** : TVA 20%, remises fidélité, totaux TTC

## 📋 Prérequis

- Node.js (v14 ou supérieur)
- npm ou yarn
- API Backend Paylo/SmartShop fonctionnant sur `http://localhost:8080`

## 🔧 Installation

```bash
# Cloner le projet
git clone <repository-url>
cd smartshop

# Installer les dépendances
npm install

# Configurer l'environnement
# Vérifier le fichier .env pour l'URL de l'API
REACT_APP_API_BASE_URL=http://localhost:8080
```

## 🏃 Démarrage

```bash
# Mode développement
npm start
# Ouvre http://localhost:3000

# Build production
npm run build

# Tests (à venir)
npm test
```

## 📁 Structure du projet

```
src/
├── components/        # Composants réutilisables
│   ├── Table.js      # Table de données
│   ├── Pagination.js # Navigation entre pages
│   ├── SearchBar.js  # Barre de recherche
│   ├── Loading.js    # Spinner de chargement
│   ├── Notification.js # Notifications toast
│   └── Layout.js     # Layout principal avec navigation
├── pages/            # Pages de l'application
│   ├── Dashboard.js  # Tableau de bord
│   ├── Login.js / Register.js  # Authentification
│   ├── ProductsPage.js / ProductNew.js / ProductEdit.js
│   ├── ClientsPage.js / ClientNew.js / ClientDetail.js / ClientEdit.js
│   └── OrdersPage.js / OrderNew.js / OrderDetail.js
├── services/         # Appels API
│   ├── api.js        # Configuration Axios
│   ├── authService.js
│   ├── productService.js
│   ├── clientService.js
│   ├── orderService.js
│   └── paymentService.js
├── state/            # Gestion d'état (Context API)
│   ├── AuthContext.js  # Authentification
│   └── AppContext.js   # Notifications, Cart
├── utils/            # Fonctions utilitaires
│   ├── calculations.js  # Calculs financiers
│   ├── validations.js   # Validations métier
│   └── errorHandler.js  # Gestion erreurs
└── App.js            # Configuration routing
```

## 🔐 Authentification

L'application utilise JWT stocké dans localStorage. Après connexion :
- Le token est automatiquement ajouté aux requêtes API
- Redirection automatique vers `/login` si token invalide/expiré

## 💼 Règles métier

- **TVA** : 20% sur tous les produits
- **Paiement espèces** : Limite de 20 000 DH
- **Codes promo** : Format obligatoire `PROMO-XXXX` (4 caractères alphanumériques)
- **Remises fidélité** :
  - BRONZE : 0%
  - SILVER : 5%
  - GOLD : 10%
  - PLATINUM : 15%
- **Confirmation commande** : Uniquement si `remainingAmount = 0`
- **Annulation commande** : Uniquement si statut `PENDING`
- **Soft delete** : Les produits liés à des commandes ne sont pas supprimés physiquement

## 🎨 Technologies utilisées

- **React 19.2.4** : Framework UI
- **React Router DOM** : Navigation
- **Axios** : Client HTTP
- **Context API** : Gestion d'état
- **CSS3** : Styling (pas de framework CSS)

## 📝 Prochaines étapes

- [ ] Tests unitaires avec Jasmine
- [ ] Tests E2E
- [ ] Internationalisation (i18n)
- [ ] Optimisation performance
- [ ] Mode sombre
- [ ] Export PDF/Excel des données

## 👥 Auteurs

Développé selon le cahier des charges Paylo/SmartShop.

## 📄 Licence

Propriétaire - Tous droits réservés

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
