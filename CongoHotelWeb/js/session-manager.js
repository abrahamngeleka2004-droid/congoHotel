// session-manager.js - Gestionnaire centralisé de session utilisateur

// Mode démo: activez via ?demo=1 dans l'URL
const SESSION_DEMO_MODE = (() => {
    try {
        const params = new URLSearchParams(window.location.search);
        return params.get('demo') === '1';
    } catch (_) { return false; }
})();

// Fonction pour vérifier si l'utilisateur est connecté
function isUserLoggedIn() {
    try {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return !!(user.idUtilisateur || user.IdUtilisateur);
    } catch (error) {
        console.error('Erreur lors de la vérification de session:', error);
        return false;
    }
}

// Fonction pour obtenir les données utilisateur
function getUserData() {
    try {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return user;
    } catch (error) {
        console.error('Erreur lors de la récupération des données utilisateur:', error);
        return {};
    }
}

// Fonction pour vérifier la session et rediriger si nécessaire
function checkSessionAndRedirect() {
    console.log('Vérification de session en cours...');
    const user = getUserData();
    console.log('Données utilisateur récupérées:', user);
    
    if (!isUserLoggedIn()) {
        if (SESSION_DEMO_MODE) {
            console.log('Mode démo activé: aucune redirection même si non connecté');
            return true;
        }
        console.log('Utilisateur non connecté, redirection vers la page de connexion');
        console.log('SessionStorage contenu:', sessionStorage.getItem('user'));
        window.location.href = '../index.html';
        return false;
    }
    
    console.log('Session valide, utilisateur connecté');
    return true;
}

// Fonction pour afficher les informations utilisateur
function displayUserInfo() {
    const user = getUserData();
    const userInfo = document.getElementById('user-info');
    
    if (userInfo && user) {
        const prenom = user.prenomUtilisateur || user.PrenomUtilisateur || '';
        const nom = user.nomUtilisateur || user.NomUtilisateur || '';
        const userRole = user.nomRole || user.NomRole || '';
        const userSite = user.nomSite || user.NomSite || '';
        
        userInfo.textContent = `${prenom} ${nom} (${userRole})`;
        
        // Affichage du nom du site dans le sidebar
        const siteTitle = document.querySelector('h4.text-white.mt-2');
        if (siteTitle && userSite) {
            siteTitle.textContent = userSite;
        }
    }
}

// Fonction pour gérer la déconnexion (rapide et synchrone)
function handleLogout() {
    // Désactiver le bouton pour éviter les doubles clics
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.disabled = true;
        logoutBtn.style.opacity = '0.6';
        logoutBtn.style.cursor = 'not-allowed';
    }
    
    // Récupérer l'ID utilisateur AVANT de nettoyer la session
    const user = getUserData();
    const userId = user.idUtilisateur || user.IdUtilisateur;
    
    // Nettoyer les préférences utilisateur
    if (window.userPreferencesManager) {
        try {
            window.userPreferencesManager.clearUserPreferences();
        } catch(e) {
            console.warn('Erreur lors du nettoyage des préférences:', e);
        }
    }
    
    // Nettoyer la session immédiatement
    try {
        sessionStorage.clear();
        localStorage.removeItem('user');
        console.log('Session utilisateur supprimée');
    } catch(e) {
        console.warn('Erreur lors du nettoyage de la session:', e);
    }
    
    // Rediriger immédiatement vers la page de connexion (sans attendre l'API)
    try {
        window.location.href = '../index.html';
    } catch(e) {
        // Fallback si window.location.href échoue
        window.location.replace('../index.html');
    }
    
    // Tenter la déconnexion côté serveur en arrière-plan (sans bloquer)
    // Cette partie est optionnelle et ne ralentit pas la déconnexion
    if (userId && typeof apiCall === 'function') {
        // Ne pas attendre la réponse - exécution en arrière-plan
        apiCall(`/api/Utilisateurs/logout/${userId}`, { method: 'POST' })
            .then(() => console.log('Déconnexion côté serveur réussie'))
            .catch(error => console.warn('Erreur lors de la déconnexion côté serveur (non bloquant):', error));
    }
}

// Fonction pour initialiser la gestion de session
function initSessionManager() {
    console.log('Initialisation du gestionnaire de session...');
    
    // Fonction d'initialisation interne
    function doInit() {
        // Vérifier la session au chargement de la page
        if (!checkSessionAndRedirect()) {
            console.log('Session invalide, arrêt de l\'initialisation');
            return;
        }
        
        console.log('Session valide, initialisation des composants...');
        
        // Afficher les informations utilisateur
        displayUserInfo();
        
        // Gérer le bouton de déconnexion - configuration immédiate et robuste
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            // Retirer tous les anciens écouteurs pour éviter les doublons
            const newLogoutBtn = logoutBtn.cloneNode(true);
            logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
            
            // Ajouter le nouvel écouteur
            newLogoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                handleLogout();
            });
            
            console.log('Bouton de déconnexion configuré');
        } else {
            console.warn('Bouton de déconnexion non trouvé');
        }
        
        console.log('Gestionnaire de session initialisé avec succès');
    }
    
    // Initialiser immédiatement si le DOM est prêt, sinon attendre
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', doInit);
    } else {
        // Si le DOM est déjà chargé, initialiser immédiatement
        doInit();
    }
    
    // Vérifier la session périodiquement (toutes les 30 secondes)
    setInterval(() => {
        if (!isUserLoggedIn()) {
            if (SESSION_DEMO_MODE) {
                // En mode démo, ne pas rediriger périodiquement
                return;
            }
            console.log('Session expirée, redirection vers la page de connexion');
            window.location.href = '../index.html';
        }
    }, 30000);
}

// Fonction pour sauvegarder les données utilisateur
function saveUserData(userData) {
    try {
        sessionStorage.setItem('user', JSON.stringify(userData));
        console.log('Données utilisateur sauvegardées');
        return true;
    } catch (error) {
        console.error('Erreur lors de la sauvegarde des données utilisateur:', error);
        return false;
    }
}

// Fonction pour obtenir l'ID du site de l'utilisateur
function getUserSiteId() {
    const user = getUserData();
    return user.idSite || user.IdSite;
}

// Fonction pour obtenir l'ID de l'utilisateur
function getUserId() {
    const user = getUserData();
    return user.idUtilisateur || user.IdUtilisateur;
}

// Initialisation automatique si le DOM est déjà chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSessionManager);
} else {
    initSessionManager();
}

// Export des fonctions pour utilisation dans d'autres scripts
window.SessionManager = {
    isUserLoggedIn,
    getUserData,
    checkSessionAndRedirect,
    displayUserInfo,
    handleLogout,
    initSessionManager,
    saveUserData,
    getUserSiteId,
    getUserId
}; 