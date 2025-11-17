# ✅ Checklist de Tests - Système CongoHotel

## 🎯 Guide d'utilisation
Cochez chaque élément après l'avoir testé. Notez les problèmes rencontrés.

---

## 1. 🔐 Authentification

### Tests de connexion
- [ ] Connexion avec identifiants valides
- [ ] Connexion avec identifiants invalides
- [ ] Message d'erreur si champs vides
- [ ] Redirection vers dashboard après connexion réussie
- [ ] Session stockée dans sessionStorage

**URL de test :** `index.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 2. 📊 Dashboard

### Tests d'affichage
- [ ] KPIs affichés (Clients, Réservations, Revenus)
- [ ] Graphiques s'affichent correctement
- [ ] Liste des clients récents visible
- [ ] Informations utilisateur dans l'en-tête
- [ ] Nom du site affiché dans le sidebar

**URL de test :** `pages/dashboard.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 3. 👤 Gestion des Clients

### Tests CRUD
- [ ] Liste des clients s'affiche
- [ ] Ajout d'un nouveau client
- [ ] Modification d'un client existant
- [ ] Suppression d'un client
- [ ] Upload de pièce d'identité
- [ ] Recherche par nom/prénom
- [ ] Filtre par type client (VIP, ORDINAIRE)
- [ ] Filtre par genre
- [ ] Pagination fonctionne (si > 15 clients)

**URL de test :** `pages/clients.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 4. 🏨 Gestion des Catalogues (Chambres)

### Tests CRUD
- [ ] Liste des catalogues s'affiche
- [ ] Ajout d'un nouveau catalogue avec photo
- [ ] Modification d'un catalogue
- [ ] Suppression d'un catalogue
- [ ] Changement de disponibilité (DISPONIBLE/RESERVE/OCCUPE)
- [ ] Upload de photo
- [ ] Affichage de la photo
- [ ] Filtre par type de catalogue
- [ ] Filtre par disponibilité
- [ ] Recherche par libellé

**URL de test :** `pages/chambre.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 5. 📅 Gestion des Réservations

### Tests CRUD
- [ ] Liste des réservations s'affiche
- [ ] Création d'une nouvelle réservation
- [ ] Sélection client depuis la liste
- [ ] Sélection catalogue depuis la liste
- [ ] Modification d'une réservation
- [ ] Annulation d'une réservation
- [ ] Suppression d'une réservation
- [ ] Filtres par statut
- [ ] Filtres par mode de paiement
- [ ] Filtres par dates (début/fin)
- [ ] Badges colorés par statut

**URL de test :** `pages/reservation.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 6. 📝 Gestion des Commandes

### Tests CRUD
- [ ] Liste des commandes s'affiche
- [ ] Création d'une nouvelle commande
- [ ] Sélection catalogue
- [ ] Sélection article
- [ ] Calcul automatique du montant
- [ ] Modification d'une commande
- [ ] Suppression d'une commande
- [ ] Recherche fonctionne
- [ ] Pagination fonctionne

**URL de test :** `pages/commande-chambre.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 7. 💰 Gestion des Paiements

### Tests CRUD
- [ ] Liste des paiements s'affiche
- [ ] Enregistrement d'un nouveau paiement
- [ ] Sélection de la réservation
- [ ] Sélection du mode de paiement
- [ ] Sélection de la devise (USD, CDF, EUR)
- [ ] Modification d'un paiement
- [ ] Suppression d'un paiement
- [ ] Filtres fonctionnent
- [ ] Calcul des totaux correct

**URL de test :** `pages/paiement.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 8. 🍽️ Gestion du Stock/Restauration

### Tests CRUD
- [ ] Liste des stocks s'affiche
- [ ] Ajout d'un nouvel article en stock
- [ ] Modification d'un stock
- [ ] Suppression d'un stock
- [ ] Sélection du site
- [ ] Sélection de l'article
- [ ] Gestion des quantités
- [ ] Filtres par site
- [ ] Filtres par article

**URL de test :** `pages/restauration.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 9. 🏷️ Gestion des Articles/Tarifs

### Tests CRUD
- [ ] Liste des articles s'affiche
- [ ] Ajout d'un nouvel article
- [ ] Modification d'un article
- [ ] Suppression d'un article
- [ ] Sélection de la société
- [ ] Type d'article défini
- [ ] Prix saisi correctement
- [ ] Recherche fonctionne
- [ ] Filtres par type

**URL de test :** `pages/tarif.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 10. 💸 Gestion des Dépenses

### Tests CRUD
- [ ] Liste des dépenses s'affiche
- [ ] Ajout d'une nouvelle dépense
- [ ] Modification d'une dépense
- [ ] Suppression d'une dépense
- [ ] Sélection du type de dépense
- [ ] Sélection de la devise
- [ ] Date de dépense enregistrée
- [ ] Calcul du total correct
- [ ] Filtres fonctionnent
- [ ] Recherche fonctionne

**URL de test :** `pages/depenses.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 11. 👥 Gestion des Utilisateurs

### Tests CRUD
- [ ] Liste des utilisateurs s'affiche (13 colonnes)
- [ ] Ajout d'un nouvel utilisateur
- [ ] Capture photo via webcam
- [ ] Upload photo depuis fichier
- [ ] Modification d'un utilisateur
- [ ] Suppression d'un utilisateur
- [ ] Protection anti-auto-suppression
- [ ] Déconnexion forcée d'un utilisateur
- [ ] Recherche fonctionne
- [ ] Filtre par rôle
- [ ] Filtre par site
- [ ] Pagination (15 utilisateurs/page)
- [ ] Badges colorés (statut)

**URL de test :** `pages/utilisateur.html`

**Tests spécifiques :**
- [ ] Spinner de chargement visible
- [ ] Message d'erreur si API inaccessible
- [ ] Données de démonstration chargées si nécessaire
- [ ] Validation mot de passe (confirmation)

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 12. 🏢 Gestion des Sociétés

### Tests CRUD
- [ ] Liste des sociétés s'affiche
- [ ] Ajout d'une nouvelle société
- [ ] Modification d'une société
- [ ] Suppression d'une société
- [ ] Informations complètes enregistrées
- [ ] Adresse gérée correctement

**URL de test :** `pages/societe.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 13. 🏨 Gestion des Sites

### Tests CRUD
- [ ] Liste des sites s'affiche
- [ ] Ajout d'un nouveau site
- [ ] Modification d'un site
- [ ] Suppression d'un site
- [ ] Association avec société
- [ ] Adresse complète enregistrée
- [ ] Informations de contact

**URL de test :** `pages/site.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 14. 🏷️ Gestion des Types de Catalogue

### Tests CRUD
- [ ] Liste des types s'affiche
- [ ] Ajout d'un nouveau type
- [ ] Modification d'un type
- [ ] Suppression d'un type
- [ ] Description enregistrée
- [ ] Association avec catalogues

**URL de test :** `pages/type-chambre.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 15. 📊 Rapports

### Tests d'affichage
- [ ] Rapport général s'affiche
- [ ] Filtres par période fonctionnent
- [ ] Graphiques s'affichent
- [ ] Export de données possible
- [ ] Statistiques correctes

**URL de test :** `pages/rapport.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 16. ⚙️ Gestion de Session

### Tests de sécurité
- [ ] Redirection vers login si non connecté
- [ ] Informations utilisateur affichées correctement
- [ ] Bouton déconnexion fonctionne
- [ ] Session supprimée après déconnexion
- [ ] Vérification périodique (attendre 30s)
- [ ] Impossible d'accéder aux pages sans connexion

**Tests à effectuer :**
1. Ouvrir `pages/dashboard.html` sans être connecté
2. Vérifier la redirection vers `index.html`
3. Se connecter
4. Vérifier les infos utilisateur en haut à droite
5. Cliquer sur Déconnexion
6. Vérifier la redirection vers `index.html`

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 17. 🎨 Design et Responsive

### Tests visuels
- [ ] Sidebar s'affiche correctement
- [ ] Header avec infos utilisateur
- [ ] Cards avec ombres
- [ ] Badges colorés
- [ ] Boutons avec icônes
- [ ] Modals s'ouvrent correctement
- [ ] Tableaux responsives
- [ ] Spinners de chargement

### Tests responsive
- [ ] Desktop (> 1200px) - Design correct
- [ ] Tablette (768px - 1199px) - Design correct
- [ ] Mobile (< 767px) - Design correct
- [ ] Sidebar devient hamburger sur mobile
- [ ] Tableaux scrollent horizontalement sur mobile

**Comment tester :**
1. Appuyer sur F12
2. Cliquer sur l'icône mobile (Ctrl+Shift+M)
3. Tester différentes résolutions

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 18. 🔌 Intégration API

### Tests de connexion
- [ ] Backend accessible à `https://192.168.1.131:7106`
- [ ] Endpoint AUTHENTICATE fonctionne
- [ ] Endpoint USERS fonctionne
- [ ] Endpoint CLIENTS fonctionne
- [ ] Endpoint CATALOGUES fonctionne
- [ ] Endpoint RESERVATIONS fonctionne
- [ ] Endpoint PAIEMENTS fonctionne
- [ ] Endpoint DEPENSES fonctionne
- [ ] Tous les autres endpoints fonctionnent

### Tests de gestion d'erreur
- [ ] Message d'erreur si backend inaccessible
- [ ] Retry automatique (3 tentatives)
- [ ] Timeout après 10 secondes
- [ ] Fallback vers données locales

**Console de test :**
Ouvrir F12 et taper :
```javascript
debugApiEndpoint('/api/Utilisateurs')
```

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 19. 🧪 Pages de test

### Vérification des tests
- [ ] `tests/test-utilisateur-simple.html` fonctionne
- [ ] `tests/test-clients-simple.html` fonctionne
- [ ] `tests/test-catalogues-simple.html` fonctionne
- [ ] `tests/test-connection.html` fonctionne
- [ ] `tests/test-api-integration.html` fonctionne

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 20. 📱 Navigation

### Tests de navigation
- [ ] Tous les liens du menu fonctionnent
- [ ] Redirection depuis fichiers racine fonctionnent
- [ ] Breadcrumb (si présent) fonctionne
- [ ] Bouton retour (si présent) fonctionne
- [ ] Menu actif indiqué visuellement

**Test complet de navigation :**
1. Dashboard → Clients → Catalogues → Réservations
2. Commandes → Paiements → Stock → Articles
3. Dépenses → Utilisateurs → Sociétés → Sites
4. Types Catalogue → Rapports → Paramètres → Dashboard

**Notes :**
```
____________________________________________________
____________________________________________________
```

---

## 📊 Résumé des tests

### Statistiques
- Total de modules : 17
- Modules testés : _____ / 17
- Modules fonctionnels : _____ / 17
- Taux de réussite : _____ %

### Problèmes critiques identifiés
```
1. ________________________________________________
2. ________________________________________________
3. ________________________________________________
```

### Problèmes mineurs identifiés
```
1. ________________________________________________
2. ________________________________________________
3. ________________________________________________
```

### Améliorations suggérées
```
1. ________________________________________________
2. ________________________________________________
3. ________________________________________________
```

---

## ✅ Validation finale

- [ ] Tous les modules testés
- [ ] Aucun problème critique
- [ ] Problèmes mineurs documentés
- [ ] Backend accessible et fonctionnel
- [ ] Design cohérent sur toutes les pages
- [ ] Responsive fonctionnel
- [ ] Session sécurisée
- [ ] Documentation complète

### Verdict final
- [ ] ✅ Système validé pour production
- [ ] ⚠️ Corrections mineures nécessaires
- [ ] ❌ Corrections majeures nécessaires

---

**Date des tests :** __________________  
**Testeur :** __________________  
**Environnement :** __________________  
**Navigateur :** __________________  

**Signature :** __________________

---

## 📖 Documentation de référence

- `GUIDE_UTILISATEURS.md` - Guide complet
- `CONTROLE_SYSTEME_COMPLET.md` - Contrôle du système
- `docs/CORRECTION_PAGE_UTILISATEURS.md` - Doc technique
- `RESUME_CORRECTIONS_UTILISATEURS.md` - Résumé corrections

---

**Bon courage pour les tests ! 🚀**


