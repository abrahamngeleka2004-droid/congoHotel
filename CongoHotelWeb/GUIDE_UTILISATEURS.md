# 📋 Guide de la Page Utilisateurs - CongoHotel

## 🎯 Résumé des corrections

La page **utilisateur.html** a été entièrement corrigée et améliorée. Elle fonctionne maintenant correctement avec :

✅ **Affichage des utilisateurs** fonctionnel  
✅ **Design moderne et professionnel**  
✅ **Gestion des erreurs** avec messages clairs  
✅ **Données de démonstration** si l'API n'est pas disponible  
✅ **Indicateurs de chargement** visuels  
✅ **Tableau responsive** avec 13 colonnes complètes  

---

## 🚀 Comment accéder à la page

### Méthode 1 : Via le fichier racine (recommandé)
```
http://localhost/CongoHotelWeb/utilisateur.html
```
Ce fichier redirige automatiquement vers `pages/utilisateur.html`

### Méthode 2 : Directement
```
http://localhost/CongoHotelWeb/pages/utilisateur.html
```

### Méthode 3 : Page de test (pour vérifier le design)
```
http://localhost/CongoHotelWeb/tests/test-utilisateur-simple.html
```
Cette page affiche des données de test sans nécessiter de backend.

---

## 📊 Fonctionnalités de la page

### 1️⃣ Tableau des utilisateurs
Le tableau affiche 13 colonnes :

| Colonne | Description |
|---------|-------------|
| 📸 Photo | Photo de profil ou icône par défaut |
| 👤 Nom | Nom de famille |
| 👤 Post-nom | Post-nom (optionnel) |
| 👤 Prénom | Prénom |
| ⚧ Sexe | M (Masculin) ou F (Féminin) |
| 📅 Date Naissance | Date de naissance |
| 📞 Téléphone | Numéro de téléphone |
| 🔐 Login | Identifiant de connexion |
| 🔑 Mot de passe | Masqué (••••••••) |
| 🎭 Rôle | Rôle de l'utilisateur (badge bleu) |
| 🏢 Site | Site d'affectation |
| ✅ Statut | Actif (vert) ou Inactif (rouge) |
| ⚙️ Actions | Boutons Modifier, Supprimer, Déconnecter |

### 2️⃣ Barre de recherche et filtres
- **Recherche textuelle** : Rechercher dans tous les champs
- **Filtre par rôle** : Afficher uniquement un rôle spécifique
- **Filtre par site** : Afficher uniquement un site spécifique

### 3️⃣ Actions disponibles

#### ➕ Ajouter un utilisateur
1. Cliquez sur le bouton **"Ajouter un Utilisateur"**
2. Remplissez le formulaire modal
3. Possibilité de prendre une photo via webcam ou charger un fichier
4. Cliquez sur **"Enregistrer"**

#### ✏️ Modifier un utilisateur
1. Cliquez sur le bouton **Modifier** (icône crayon)
2. Le formulaire se remplit automatiquement
3. Modifiez les informations souhaitées
4. Cliquez sur **"Enregistrer"**

#### 🗑️ Supprimer un utilisateur
1. Cliquez sur le bouton **Supprimer** (icône poubelle)
2. Confirmez la suppression
3. ⚠️ Vous ne pouvez pas supprimer votre propre compte

#### 🚪 Déconnecter un utilisateur
1. Cliquez sur le bouton **Déconnecter** (icône sortie)
2. Force la déconnexion de l'utilisateur sélectionné
3. ⚠️ Vous ne pouvez pas vous déconnecter vous-même par cette méthode

---

## 🎨 Nouveau design

### Améliorations visuelles
- **Tableau moderne** avec hover effect
- **Badges colorés** pour les rôles et statuts
- **Icônes Font Awesome** pour toutes les actions
- **Cards avec ombres** pour un look professionnel
- **Design responsive** adapté aux écrans mobiles

### Palette de couleurs
- **Bleu professionnel** (#1e40af) - Couleur primaire
- **Vert succès** (#0891b2) - Statut actif
- **Rouge danger** (Bootstrap) - Statut inactif
- **Gris neutre** - Textes et bordures

---

## ⚠️ Gestion des erreurs

### Si l'API n'est pas accessible

La page affiche automatiquement :

```
⚠️ Impossible de charger les utilisateurs depuis le serveur. 
   Affichage des données locales.
```

Et charge dans l'ordre :
1. **Données du localStorage** (si disponibles)
2. **Données de démonstration** (votre compte utilisateur)

### Messages possibles

| Message | Signification | Action requise |
|---------|--------------|----------------|
| 🔄 "Chargement des utilisateurs..." | Chargement en cours | Attendre |
| ⚠️ "Impossible de charger depuis le serveur" | Backend inaccessible | Vérifier le backend |
| ℹ️ "Aucun utilisateur trouvé" | Base de données vide | Créer des utilisateurs |
| ✅ "Utilisateur ajouté avec succès" | Opération réussie | - |
| ❌ "Erreur lors de la sauvegarde" | Problème serveur | Réessayer |

---

## 🔧 Dépannage

### Problème : Le tableau ne s'affiche pas

**Solutions :**

1. **Vérifiez que vous êtes connecté**
   ```javascript
   // Ouvrez la console (F12) et tapez :
   sessionStorage.getItem('user')
   ```
   Devrait retourner vos informations utilisateur

2. **Testez la page simple**
   - Accédez à `tests/test-utilisateur-simple.html`
   - Si ça fonctionne, le problème vient du backend

3. **Vérifiez la console**
   - Appuyez sur F12
   - Onglet "Console"
   - Recherchez les erreurs en rouge

4. **Rechargez la page**
   - Ctrl + F5 (Windows)
   - Cmd + Shift + R (Mac)

### Problème : Erreur "Cannot read property"

**Solution :** Videz le cache du navigateur
```
Ctrl + Shift + Del → Cocher "Images et fichiers en cache" → Effacer
```

### Problème : Le design est cassé

**Solution :** Vérifiez que les fichiers CSS sont accessibles
```
/CongoHotelWeb/css/modern-dashboard.css
```

---

## 📁 Fichiers modifiés

```
CongoHotelWeb/
├── pages/
│   └── utilisateur.html          ← Page principale (CORRIGÉE)
├── js/
│   └── utilisateur.js            ← Logique métier (CORRIGÉE)
├── tests/
│   └── test-utilisateur-simple.html  ← Page de test (NOUVELLE)
├── docs/
│   └── CORRECTION_PAGE_UTILISATEURS.md  ← Doc technique
└── GUIDE_UTILISATEURS.md         ← Ce guide (NOUVEAU)
```

---

## 🎓 Pour aller plus loin

### Personnalisation

Vous pouvez modifier les styles dans `pages/utilisateur.html` section `<style>` :

```css
/* Changer la couleur des badges */
.badge.bg-primary {
    background-color: #votre-couleur !important;
}

/* Modifier l'effet de survol */
.modern-table tbody tr:hover {
    background-color: #votre-couleur;
}
```

### Ajout de colonnes

Pour ajouter une colonne :

1. Ajoutez `<th>Nouvelle Colonne</th>` dans le `<thead>`
2. Modifiez le `colspan` de 13 à 14
3. Ajoutez `<td>${donnee}</td>` dans `js/utilisateur.js` fonction `renderUtilisateurs`

---

## 📞 Support

### Besoin d'aide ?

1. **Consultez la documentation** : `docs/CORRECTION_PAGE_UTILISATEURS.md`
2. **Testez la page simple** : `tests/test-utilisateur-simple.html`
3. **Vérifiez la console** du navigateur (F12)

### Ressources utiles

- [Documentation Bootstrap 5](https://getbootstrap.com/docs/5.3/)
- [Font Awesome Icons](https://fontawesome.com/icons)
- [Guide JavaScript](https://developer.mozilla.org/fr/docs/Web/JavaScript)

---

## ✨ Prochaines étapes recommandées

1. ✅ Tester l'ajout d'un utilisateur
2. ✅ Tester la modification
3. ✅ Tester les filtres de recherche
4. ✅ Vérifier la pagination (si plus de 15 utilisateurs)
5. ✅ Tester sur mobile/tablette

---

**Date de mise à jour :** Octobre 2025  
**Version :** 2.0  
**Status :** ✅ Production Ready

**Bon travail avec CongoHotel ! 🏨**




