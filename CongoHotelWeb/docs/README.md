# Gestion Hôtelière Web

Application web de gestion hôtelière avec interface moderne et fonctionnalités complètes.

## Configuration

### Ports utilisés
- **Frontend (Live Server HTTPS)**: Port 6600 (https://localhost:6600)
- **Backend API**: Port 7155 (https://192.168.43.139:7155)

### Configuration de l'API
L'application utilise un fichier de configuration centralisé (`js/config.js`) pour gérer les paramètres de l'API.

#### Variables de configuration
- `BASE_URL`: URL de base de l'API (par défaut: `https://192.168.43.139:7155`)
- `ENDPOINTS`: Points de terminaison de l'API
- `DEFAULT_HEADERS`: En-têtes HTTP par défaut
- `TIMEOUT`: Délai d'attente des requêtes (10 secondes)

## Démarrage de l'application

### 1. Démarrer le serveur backend
Assurez-vous que votre serveur backend est démarré sur le port 7155.

### 2. Configurer HTTPS pour le frontend (optionnel)
```bash
# Option 1: Configuration interactive (recommandé)
.\configure-https.ps1

# Option 2: Génération automatique des certificats
.\start-https-server.ps1

# Option 3: Utiliser le script batch
.\start-https-server.bat

# Option 4: Manuellement avec OpenSSL
mkdir ssl
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj "/C=CD/ST=Kinshasa/L=Kinshasa/O=Gestion Hoteliere/OU=IT/CN=localhost"
```

**Note**: Si Live Server ne se lance plus après la configuration HTTPS, utilisez :
```bash
.\disable-https.ps1
```

### 3. Démarrer le serveur frontend
```bash
# Avec Live Server (VS Code)
# L'application sera accessible sur http://localhost:6600 (ou https://localhost:6600 si HTTPS activé)

# Ou avec live-server (npm)
npx live-server --port=6600
```

## Résolution des problèmes

### Erreur 405 Method Not Allowed
- **Cause**: Endpoint API incorrect ou méthode HTTP non autorisée
- **Solution**: Vérifier que l'endpoint `/api/Utilisateurs/authenticate` existe et accepte les requêtes POST

### Erreur HTTP 400 Bad Request
- **Cause**: Données envoyées au serveur dans un format incorrect
- **Solution**: 
  1. Vérifier le format des données d'authentification (champs sensibles à la casse)
  2. Utiliser la page de test (`test-api.html`) pour diagnostiquer
  3. Vérifier que le serveur attend `Login` et `MotDePasse` (avec majuscules)
  4. Consulter `API_FORMAT.md` pour les formats exacts

### Erreur CORS
- **Cause**: Le serveur backend n'autorise pas les requêtes depuis le domaine frontend
- **Solution**: Configurer CORS sur le serveur backend pour autoriser `https://localhost:6600`

### Erreur "Failed to fetch"
- **Cause**: Le serveur backend n'est pas accessible
- **Solution**: 
  1. Vérifier que le serveur backend est démarré
  2. Vérifier que le port 7155 est correct
  3. Vérifier la connectivité réseau

### Erreur "Erreur réseau"
- **Cause**: Problème de connexion au serveur API
- **Solution**: Vérifier que le serveur backend est accessible sur `https://192.168.43.139:7155`

### Mode de démonstration
Si le serveur backend n'est pas accessible, l'application propose un mode de démonstration :
- **Identifiants de test** : `admin` / `admin`
- **Fonctionnalités** : Toutes les fonctionnalités sont disponibles avec des données fictives

## Structure des fichiers

```
GestionHoteliereWeb/
├── index.html              # Page de connexion
├── test-api.html           # Page de test de l'API
├── dashboard.html          # Tableau de bord principal
├── js/
│   ├── config.js          # Configuration de l'API
│   ├── dashboard.js       # Logique du tableau de bord
│   ├── utilisateur.js     # Gestion des utilisateurs
│   └── ...                # Autres modules
├── css/
│   └── style.css          # Styles CSS
├── .vscode/
│   └── settings.json      # Configuration Live Server
├── configure-https.ps1     # Configuration HTTPS interactive
├── disable-https.ps1       # Désactivation HTTPS
├── API_FORMAT.md           # Documentation des formats d'API
└── .gitignore             # Fichiers à ignorer
```

## Fonctionnalités

- **Authentification**: Connexion sécurisée des utilisateurs
- **Gestion des utilisateurs**: CRUD complet des utilisateurs
- **Gestion des clients**: Gestion de la clientèle
- **Gestion des chambres**: Suivi des chambres et leur état
- **Réservations**: Système de réservation
- **Paiements**: Gestion des paiements
- **Restauration**: Gestion du service de restauration
- **Tarifs**: Gestion des tarifs
- **Rapports**: Génération de rapports

## Support

Pour toute question ou problème, vérifiez d'abord :
1. Que le serveur backend est démarré
2. Que les ports sont correctement configurés
3. Que la console du navigateur ne montre pas d'erreurs 