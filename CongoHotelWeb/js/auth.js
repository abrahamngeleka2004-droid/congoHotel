// ... code existant ...

// Fonction de connexion avec configuration centralisée des endpoints
async function seConnecter() {
    const login = document.getElementById('login').value;
    const motDePasse = document.getElementById('motDePasse').value;
    
    // Vérification des champs
    if (!login || !motDePasse) {
        afficherErreur("Veuillez remplir tous les champs");
        return;
    }
    
    // Préparation des données
    const donnees = {
        login: login,
        motDePasse: motDePasse
    };
    
    try {
        console.log('🔐 Tentative de connexion pour:', login);
        
        // Utilisation de la configuration centralisée depuis config.js
        console.log('🌐 URL d\'authentification:', API_CONFIG.ENDPOINTS.AUTHENTICATE);
        
        const data = await apiCall(API_CONFIG.ENDPOINTS.AUTHENTICATE, {
            method: 'POST',
            body: JSON.stringify(donnees)
        });
        
        console.log('✅ Connexion réussie');
        
        // Sauvegarder dans sessionStorage (plus sécurisé que localStorage)
        sessionStorage.setItem('user', JSON.stringify(data));
        
        // Redirection vers le dashboard
        window.location.href = 'pages/dashboard.html';
        
    } catch (error) {
        console.error('❌ Erreur de connexion:', error);
        
        let messageErreur = "Erreur de connexion au serveur.";
        
        if (error.message.includes('Identifiants incorrects')) {
            messageErreur = "Identifiants incorrects. Veuillez réessayer.";
        } else if (error.message.includes('Utilisateur non trouvé')) {
            messageErreur = "Utilisateur non trouvé.";
        } else if (error.message.includes('Failed to fetch')) {
            messageErreur = "Impossible de joindre le serveur. Vérifiez votre connexion réseau.";
        } else if (error.message.includes('NetworkError')) {
            messageErreur = "Erreur réseau. Le serveur backend est peut-être hors ligne.";
        }
        
        afficherErreur(messageErreur);
    }
}

function afficherErreur(message) {
    const erreurElement = document.getElementById('erreur-message');
    if (erreurElement) {
        erreurElement.textContent = message;
        erreurElement.style.display = 'block';
    } else {
        alert(message);
    }
}

// ... code existant ...