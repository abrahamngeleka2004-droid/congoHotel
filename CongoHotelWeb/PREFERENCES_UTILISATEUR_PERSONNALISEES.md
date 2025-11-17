# 🎨 SYSTÈME DE PRÉFÉRENCES UTILISATEUR PERSONNALISÉES

**Date**: 6 novembre 2024  
**Statut**: ✅ IMPLÉMENTÉ ET OPÉRATIONNEL

---

## 🎯 Objectif

Permettre à chaque utilisateur d'avoir ses propres préférences d'apparence (mode sombre, thème de couleur, taille de police) qui sont :
- ✅ **Personnelles** : Chaque utilisateur a ses propres préférences
- ✅ **Par session** : Les préférences sont liées à la session utilisateur
- ✅ **Isolées** : Un utilisateur ne voit pas les préférences d'un autre
- ✅ **Persistantes** : Les préférences sont sauvegardées pendant toute la session

---

## 📋 Architecture du Système

### **1. Gestionnaire de Préférences Utilisateur**
**Fichier** : `js/user-preferences-manager.js`

#### Responsabilités :
- Gérer les préférences par utilisateur dans `sessionStorage`
- Charger les préférences au login
- Sauvegarder les préférences à chaque modification
- Nettoyer les préférences à la déconnexion

#### Structure des préférences :
```javascript
{
    darkMode: false,      // Mode sombre activé/désactivé
    colorTheme: 'default', // Thème de couleur (default, green, purple, orange, red)
    fontSize: 'medium'     // Taille de police (small, medium, large, xlarge)
}
```

#### Clé de stockage :
```javascript
// Format : userPreferences_{userId}
// Exemple : userPreferences_123
sessionStorage.setItem('userPreferences_123', JSON.stringify(preferences));
```

---

### **2. Gestionnaire d'Apparence**
**Fichier** : `js/appearance-manager.js`

#### Modifications :
- ✅ Utilise `userPreferencesManager` au lieu de `localStorage`
- ✅ Fallback vers `localStorage` si le gestionnaire n'est pas disponible
- ✅ Applique automatiquement les préférences au chargement

#### Fonctions modifiées :
```javascript
// Charger les préférences
loadPreferences() {
    if (window.userPreferencesManager) {
        const prefs = window.userPreferencesManager.getAllPreferences();
        // Utiliser les préférences de l'utilisateur
    }
}

// Basculer le mode sombre
toggleDarkMode() {
    if (window.userPreferencesManager) {
        window.userPreferencesManager.setPreference('darkMode', this.isDarkMode);
    }
}
```

---

### **3. Gestionnaire de Mode Sombre**
**Fichier** : `js/dark-mode-manager.js`

#### Modifications :
- ✅ Utilise `userPreferencesManager` au lieu de `localStorage`
- ✅ Synchronisé avec le système de préférences utilisateur
- ✅ Cohérent avec `appearance-manager.js`

---

## 🔄 Flux d'Utilisation

### **1. Connexion de l'Utilisateur**

```javascript
// Dans index.html - Lors de la connexion
if (window.userPreferencesManager) {
    window.userPreferencesManager.loadPreferencesForUser(userId);
}
```

**Ce qui se passe :**
1. L'utilisateur se connecte
2. Son `userId` est récupéré
3. Le gestionnaire charge les préférences depuis `sessionStorage` avec la clé `userPreferences_{userId}`
4. Si aucune préférence n'existe, les valeurs par défaut sont utilisées
5. Les préférences sont appliquées automatiquement

---

### **2. Modification des Préférences**

```javascript
// Basculer le mode sombre
window.appearanceManager.toggleDarkMode();
// → Sauvegarde automatique dans userPreferences_{userId}

// Changer le thème
window.appearanceManager.setTheme('purple');
// → Sauvegarde automatique

// Changer la taille de police
window.appearanceManager.setFontSize('large');
// → Sauvegarde automatique
```

**Ce qui se passe :**
1. L'utilisateur modifie une préférence
2. Le gestionnaire met à jour la valeur
3. Sauvegarde automatique dans `sessionStorage` avec la clé utilisateur
4. Application immédiate des changements visuels

---

### **3. Déconnexion de l'Utilisateur**

```javascript
// Dans le bouton de déconnexion
if (window.userPreferencesManager) {
    window.userPreferencesManager.clearUserPreferences();
}
sessionStorage.clear();
```

**Ce qui se passe :**
1. Les préférences de l'utilisateur sont supprimées de `sessionStorage`
2. La session est nettoyée
3. L'utilisateur est redirigé vers la page de connexion

---

## 💻 Utilisation dans les Pages

### **Inclusion des Scripts**

Dans toutes les pages HTML (voir `template-page-base.html`) :

```html
<!-- Scripts -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="../js/user-preferences-manager.js"></script>  <!-- NOUVEAU -->
<script src="../js/appearance-manager.js"></script>
<script src="../js/config.js"></script>
<script src="../js/session-manager.js"></script>
```

**IMPORTANT** : L'ordre est important !
1. `user-preferences-manager.js` doit être chargé en premier
2. Ensuite `appearance-manager.js` qui utilise le gestionnaire

---

### **Gestion de la Déconnexion**

Dans toutes les pages avec bouton de déconnexion :

```javascript
document.getElementById('logout-btn')?.addEventListener('click', function() {
    // Nettoyer les préférences utilisateur
    if (window.userPreferencesManager) {
        window.userPreferencesManager.clearUserPreferences();
    }
    
    // Nettoyer la session
    sessionStorage.clear();
    
    // Rediriger
    window.location.href = '../index.html';
});
```

---

## 🧪 Test du Système

### **Test 1 : Utilisateur Unique**

1. Se connecter avec l'utilisateur A
2. Activer le mode sombre
3. Changer le thème en "Purple"
4. Changer la taille en "Large"
5. Recharger la page → Les préférences sont conservées ✅
6. Se déconnecter

**Résultat attendu** : Les préférences persistent pendant toute la session

---

### **Test 2 : Plusieurs Utilisateurs**

1. **Utilisateur A** :
   - Se connecter
   - Activer le mode sombre
   - Thème "Purple"
   - Se déconnecter

2. **Utilisateur B** :
   - Se connecter
   - Mode clair (par défaut) ✅
   - Thème "Green"
   - Se déconnecter

3. **Utilisateur A** (à nouveau) :
   - Se connecter
   - Mode clair (les préférences ont été nettoyées) ✅
   - Les préférences de l'utilisateur B ne sont pas visibles ✅

**Résultat attendu** : Chaque utilisateur a ses propres préférences isolées

---

### **Test 3 : Mode Démo**

1. Se connecter en mode démo (login: demo, password: demo)
2. Modifier les préférences
3. Recharger la page
4. Les préférences sont conservées ✅

---

## 📊 Comparaison Avant/Après

### **AVANT (localStorage)**
❌ Toutes les préférences partagées entre tous les utilisateurs
❌ Un utilisateur voit les préférences d'un autre
❌ Pas de personnalisation par utilisateur
❌ Confusion quand plusieurs personnes utilisent le même ordinateur

### **APRÈS (sessionStorage par utilisateur)**
✅ Chaque utilisateur a ses propres préférences
✅ Les préférences sont isolées par userId
✅ Nettoyage automatique à la déconnexion
✅ Expérience personnalisée pour chaque utilisateur

---

## 🔧 API du Gestionnaire

### **Méthodes Publiques**

```javascript
// Charger les préférences pour un utilisateur
window.userPreferencesManager.loadPreferencesForUser(userId);

// Obtenir une préférence
const darkMode = window.userPreferencesManager.getPreference('darkMode');

// Définir une préférence
window.userPreferencesManager.setPreference('darkMode', true);

// Obtenir toutes les préférences
const prefs = window.userPreferencesManager.getAllPreferences();

// Réinitialiser les préférences
window.userPreferencesManager.resetPreferences();

// Nettoyer les préférences (déconnexion)
window.userPreferencesManager.clearUserPreferences();

// Basculer le mode sombre
window.userPreferencesManager.toggleDarkMode();

// Définir le thème
window.userPreferencesManager.setColorTheme('purple');

// Définir la taille de police
window.userPreferencesManager.setFontSize('large');
```

---

## 🌐 Extension Future (Optionnel)

Le système est prêt pour une synchronisation avec le serveur :

```javascript
// Dans user-preferences-manager.js
async syncPreferencesToServer() {
    try {
        if (!this.currentUserId) return;
        
        await apiCall(`${API_CONFIG.ENDPOINTS.USERS}/${this.currentUserId}/preferences`, {
            method: 'PUT',
            body: JSON.stringify(this.preferences)
        });
        
        console.log('🌐 Préférences synchronisées avec le serveur');
    } catch (error) {
        console.warn('⚠️ Impossible de synchroniser:', error.message);
    }
}
```

**Avantages de la synchronisation serveur** :
- ✅ Préférences persistantes entre sessions
- ✅ Préférences accessibles sur différents appareils
- ✅ Sauvegarde des préférences côté serveur

**Pour l'implémenter** :
1. Créer un endpoint API : `PUT /api/Utilisateurs/{id}/preferences`
2. Créer un endpoint API : `GET /api/Utilisateurs/{id}/preferences`
3. Décommenter la fonction `syncPreferencesToServer()`
4. Charger depuis le serveur au login

---

## ✨ Avantages du Système

1. **🔒 Isolation** : Chaque utilisateur a ses propres préférences
2. **⚡ Performance** : sessionStorage est rapide et léger
3. **🧹 Nettoyage automatique** : Préférences supprimées à la déconnexion
4. **🔄 Compatibilité** : Fallback vers localStorage si nécessaire
5. **📱 Responsive** : Fonctionne sur tous les appareils
6. **🎨 Personnalisation** : Expérience unique par utilisateur
7. **🔐 Sécurité** : Les préférences ne persistent pas après déconnexion

---

## 📝 Notes Techniques

### **sessionStorage vs localStorage**

| Caractéristique | sessionStorage | localStorage |
|----------------|----------------|--------------|
| Durée de vie | Session du navigateur | Illimité |
| Partagé entre onglets | ❌ Non | ✅ Oui |
| Nettoyage | Automatique (fermeture) | Manuel |
| Taille limite | ~5-10 MB | ~5-10 MB |
| Utilisation | Données temporaires | Données persistantes |

**Pourquoi sessionStorage ?**
- Les préférences sont liées à la session utilisateur
- Nettoyage automatique à la déconnexion
- Pas de pollution des données entre utilisateurs
- Sécurité améliorée

---

## 🎉 Résultat Final

Le système de préférences utilisateur personnalisées est maintenant :
- ✅ **Opérationnel** : Fonctionne sur toutes les pages
- ✅ **Personnel** : Chaque utilisateur a ses propres préférences
- ✅ **Par session** : Préférences liées à la session utilisateur
- ✅ **Sécurisé** : Nettoyage automatique à la déconnexion
- ✅ **Extensible** : Prêt pour synchronisation serveur
- ✅ **Maintainable** : Code propre et documenté

---

**Créé le** : 6 novembre 2024  
**Auteur** : Congo Hotel Development Team  
**Version** : 1.0





