# Tableau de Bord Dynamique - Documentation

## Vue d'ensemble

Le tableau de bord a été rendu dynamique en utilisant les endpoints API disponibles dans votre application de gestion hôtelière. Toutes les données affichées proviennent maintenant de votre API backend en temps réel.

## Fonctionnalités implémentées

### 1. Chargement des données en temps réel
- **Clients** : Récupération depuis `/api/Clients/site`
- **Catalogues** : Récupération depuis `/api/Catalogues`
- **Réservations** : Récupération depuis `/api/Reservations`
- **Paiements** : Récupération depuis `/api/Paiements`
- **Sites** : Récupération depuis `/api/Sites`

### 2. Statistiques dynamiques
Les cartes de statistiques affichent maintenant :
- **Nombre de clients actifs** : Basé sur les clients réels de votre base de données
- **Catalogues occupés** : Calculé à partir de l'état des catalogues
- **Catalogues disponibles** : Calculé à partir de l'état des catalogues
- **Revenu journalier** : Calculé à partir des paiements du jour

### 3. Graphiques dynamiques
- **Performance des hôtels** : Graphique en barres montrant le taux d'occupation par site
- **Taux d'occupation** : Graphique linéaire montrant l'évolution de l'occupation

### 4. Tableau des hôtels dynamique
- Affichage des vrais noms des sites/hôtels
- Statistiques réelles d'occupation
- Revenus calculés à partir des réservations
- Nombre de réservations par site

### 5. Réservations récentes
- Affichage des 5 réservations les plus récentes
- Informations client, site, catalogue, dates d'arrivée et de départ

### 6. Notifications intelligentes
- Notifications pour nouveaux clients (24h)
- Notifications pour nouvelles réservations (aujourd'hui)
- Alertes pour faible taux d'occupation (< 50%)

## Fichiers modifiés/créés

### 1. `js/dashboard-dynamic.js` (NOUVEAU)
Script principal pour la gestion dynamique du tableau de bord :
- `loadDashboardData()` : Fonction principale de chargement
- `loadClientsData()` : Chargement des clients
- `loadCataloguesData()` : Chargement des catalogues
- `loadReservationsData()` : Chargement des réservations
- `loadPaiementsData()` : Chargement des paiements
- `loadSitesData()` : Chargement des sites
- `updateStatisticsCards()` : Mise à jour des statistiques
- `updateCharts()` : Mise à jour des graphiques
- `updateHotelsTable()` : Mise à jour du tableau des hôtels
- `updateRecentReservations()` : Mise à jour des réservations récentes
- `updateNotifications()` : Mise à jour des notifications

### 2. `dashboard.html` (MODIFIÉ)
- Ajout du script `dashboard-dynamic.js`
- Ajout d'IDs spécifiques pour les cartes de statistiques
- Ajout de styles CSS pour l'état de chargement
- Amélioration des styles visuels

### 3. `test-dashboard-dynamic.html` (NOUVEAU)
Page de test pour vérifier le fonctionnement du tableau de bord dynamique.

## Endpoints utilisés

| Endpoint | Description | Utilisation |
|----------|-------------|-------------|
| `/api/Clients/site` | Clients par site | Statistiques clients |
| `/api/Catalogues` | Tous les catalogues | Statistiques d'occupation |
| `/api/Reservations` | Toutes les réservations | Réservations récentes, revenus |
| `/api/Paiements` | Tous les paiements | Calcul du revenu journalier |
| `/api/Sites` | Tous les sites | Noms des hôtels |

## Fonctionnalités avancées

### 1. Actualisation automatique
- Les données se mettent à jour automatiquement toutes les 5 minutes
- Indicateurs de chargement pendant les mises à jour

### 2. Gestion des erreurs
- Gestion robuste des erreurs API
- Affichage de notifications d'erreur
- Fallback vers des données par défaut en cas d'erreur

### 3. Performance
- Chargement parallèle des données
- Mise en cache des données
- Optimisation des requêtes API

### 4. Interface utilisateur
- Indicateurs de chargement animés
- Transitions fluides
- Design responsive

## Utilisation

### 1. Accès au tableau de bord
Ouvrez `dashboard.html` dans votre navigateur. Le tableau de bord se chargera automatiquement avec les données de votre API.

### 2. Test du fonctionnement
Ouvrez `test-dashboard-dynamic.html` pour vérifier que tous les endpoints fonctionnent correctement.

### 3. Personnalisation
Vous pouvez modifier les fonctions dans `js/dashboard-dynamic.js` pour :
- Changer la fréquence d'actualisation
- Ajouter de nouveaux graphiques
- Modifier les calculs de statistiques
- Personnaliser les notifications

## Configuration requise

### 1. API Backend
Assurez-vous que votre API backend est accessible à l'adresse configurée dans `js/config.js` :
```javascript
BASE_URL: 'https://192.168.43.139:7155'
```

### 2. Session utilisateur
L'utilisateur doit être connecté avec une session valide contenant :
- `idSite` : ID du site de l'utilisateur
- `nom` : Nom de l'utilisateur
- `email` : Email de l'utilisateur

### 3. Permissions
L'utilisateur doit avoir les permissions pour accéder aux endpoints :
- Clients
- Catalogues
- Réservations
- Paiements
- Sites

## Dépannage

### 1. Données ne se chargent pas
- Vérifiez la connexion à l'API
- Vérifiez les logs de la console du navigateur
- Vérifiez que l'utilisateur est connecté

### 2. Erreurs API
- Vérifiez les logs du serveur backend
- Vérifiez la configuration des endpoints
- Vérifiez les permissions utilisateur

### 3. Graphiques ne s'affichent pas
- Vérifiez que Chart.js est chargé
- Vérifiez les données reçues de l'API
- Vérifiez les logs de la console

## Améliorations futures possibles

### 1. Filtres temporels
- Ajouter des filtres par période (jour, semaine, mois)
- Historique des performances

### 2. Graphiques supplémentaires
- Évolution des revenus dans le temps
- Répartition des types de catalogues
- Statistiques de satisfaction client

### 3. Notifications avancées
- Notifications en temps réel
- Alertes personnalisables
- Intégration avec les emails

### 4. Export de données
- Export PDF des rapports
- Export Excel des données
- Rapports automatisés

## Support

Pour toute question ou problème :
1. Vérifiez les logs de la console du navigateur
2. Testez avec `test-dashboard-dynamic.html`
3. Vérifiez la documentation de l'API
4. Contactez l'équipe de développement 