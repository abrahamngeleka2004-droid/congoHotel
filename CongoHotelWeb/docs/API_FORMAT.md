# Format des API - Gestion Hôtelière

## Authentification

### Endpoint
```
POST /api/Utilisateurs/authenticate
```

## Gestion des Utilisateurs

### Endpoints
```
GET    /api/Utilisateurs          # Récupérer tous les utilisateurs
GET    /api/Utilisateurs/{id}     # Récupérer un utilisateur par ID
POST   /api/Utilisateurs          # Créer un nouvel utilisateur
PUT    /api/Utilisateurs/{id}     # Modifier un utilisateur
DELETE /api/Utilisateurs/{id}     # Supprimer un utilisateur
```

**Sécurité** : L'utilisateur connecté ne peut pas supprimer son propre compte. Le bouton de suppression est désactivé visuellement et une vérification côté client empêche cette action.

## Gestion des Rôles

### Endpoints
```
GET    /api/Roles                 # Récupérer tous les rôles
GET    /api/Roles/{id}            # Récupérer un rôle par ID
POST   /api/Roles                 # Créer un nouveau rôle
PUT    /api/Roles/{id}            # Modifier un rôle
DELETE /api/Roles/{id}            # Supprimer un rôle
```

### Format de réponse pour les rôles
```json
{
    "idRole": 5,
    "nom": "Admin"
}
```

**Note :** L'API renvoie les rôles avec la propriété `nom` au lieu de `nomRole`. Le frontend gère automatiquement les deux formats pour la compatibilité.

## Gestion des Sites

### Endpoints
```
GET    /api/Sites                 # Récupérer tous les sites
GET    /api/Sites/{id}            # Récupérer un site par ID
POST   /api/Sites                 # Créer un nouveau site
PUT    /api/Sites/{id}            # Modifier un site
DELETE /api/Sites/{id}            # Supprimer un site
```

### Format de réponse pour les sites
```json
{
    "idSite": 1,
    "nomSite": "KM LIMETE"
}
```

**Note :** L'API peut renvoyer les sites avec différentes propriétés (`nomSite`, `NomSite`, `nom`, `Nom`). Le frontend gère automatiquement tous ces formats pour la compatibilité.

### Format des données d'entrée
```json
{
    "Login": "nom_utilisateur",
    "MotDePasse": "mot_de_passe"
}
```

**Important** : Les noms des champs sont sensibles à la casse (majuscules/minuscules).

### Format de réponse
```json
{
    "idUtilisateur": 1,
    "nomUtilisateur": "Nom",
    "postNomUtilisateur": "PostNom",
    "prenomUtilisateur": "Prenom",
    "loginUtilisateur": "login",
    "emailUtilisateur": "email@example.com",
    "numeroTelephoneUtilisateur": "+243812345678",
    "adressePhysiqueUtilisateur": "Adresse",
    "photoUtilisateur": "url_photo",
    "sexeUtilisateur": "Masculin/Féminin",
    "dateNaissanceUtilisateur": "2025-07-26T14:05:30.29",
    "idRole": 1,
    "nomRole": "Administrateur",
    "idSite": 1,
    "nomSite": "Hotel Principal",
    "idSociete": 1,
    "raisonSocial": "Nom de la société"
}
```

**Note** : L'API renvoie les propriétés avec des minuscules (camelCase). Le code frontend gère les deux formats (majuscules et minuscules) pour la compatibilité.

### Format des données pour création/modification
```json
{
    "idUtilisateur": 0,
    "nomUtilisateur": "Nom",
    "postNomUtilisateur": "PostNom",
    "prenomUtilisateur": "Prenom",
    "sexe": "Masculin/Féminin",
    "dateNaissance": "2025-07-26T00:00:00.000Z",
    "numeroTelephone": "+243812345678",
    "email": "email@example.com",
    "login": "login",
    "motDePasse": "mot_de_passe",
    "photo": "string (base64/binary)",
    "adressePhysique": "Adresse",
    "statut": "Actif/Inactif/Suspendu",
    "isConnecte": false,
    "idSite": 1,
    "idRole": 1
}
```

**Note sur les photos** : Le champ `photo` accepte les données au format base64 (ex: `data:image/jpeg;base64,/9j/4AAQ...`). Le frontend convertit automatiquement les images capturées ou sélectionnées en format binaire avant l'envoi à l'API.
```

## Codes d'erreur

### 400 Bad Request
- **Cause** : Données manquantes ou format incorrect
- **Exemple** : `{"MotDePasse":["The MotDePasse field is required."]}`

### 401 Unauthorized
- **Cause** : Identifiants incorrects
- **Solution** : Vérifier le nom d'utilisateur et le mot de passe

### 404 Not Found
- **Cause** : Endpoint inexistant
- **Solution** : Vérifier l'URL de l'API

### 500 Internal Server Error
- **Cause** : Erreur côté serveur
- **Solution** : Contacter l'administrateur

## Configuration

### URL de base
```
https://192.168.43.139:7155
```

### Headers requis
```javascript
{
    'Content-Type': 'application/json',
    'Accept': 'application/json'
}
```

## Test de l'API

Utilisez la page `test-api.html` pour tester la connectivité et l'authentification.

### Identifiants de test
- **Utilisateur** : `admin`
- **Mot de passe** : `admin`

### Mode de démonstration
Si le serveur n'est pas accessible, l'application propose un mode de démonstration avec des données fictives. 