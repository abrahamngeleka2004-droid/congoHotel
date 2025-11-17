/* ========================================================
   CONGO HOTEL - GESTIONNAIRE DE DÉCONNEXION GLOBAL
   Assure que le bouton de déconnexion fonctionne rapidement
   sur toutes les pages, même avant le chargement complet
======================================================== */

(function() {
    'use strict';
    
    // Fonction de déconnexion rapide et synchrone
    function quickLogout() {
        // Désactiver le bouton immédiatement
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.disabled = true;
            logoutBtn.style.opacity = '0.6';
            logoutBtn.style.cursor = 'not-allowed';
        }
        
        // Nettoyer les préférences utilisateur
        if (window.userPreferencesManager) {
            try {
                window.userPreferencesManager.clearUserPreferences();
            } catch(e) {
                // Ignorer les erreurs
            }
        }
        
        // Nettoyer la session immédiatement
        try {
            sessionStorage.clear();
            localStorage.removeItem('user');
        } catch(e) {
            // Ignorer les erreurs
        }
        
        // Rediriger immédiatement
        try {
            window.location.href = '../index.html';
        } catch(e) {
            window.location.replace('../index.html');
        }
    }
    
    // Fonction pour configurer le bouton de déconnexion
    function setupLogoutButton() {
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn && !logoutBtn.hasAttribute('data-logout-handler-setup')) {
            // Marquer comme configuré
            logoutBtn.setAttribute('data-logout-handler-setup', 'true');
            
            // Ajouter l'écouteur
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // Utiliser handleLogout si disponible (de session-manager.js), sinon quickLogout
                if (typeof handleLogout === 'function') {
                    handleLogout();
                } else {
                    quickLogout();
                }
            });
        }
    }
    
    // Configurer le bouton dès que possible
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupLogoutButton);
    } else {
        setupLogoutButton();
    }
    
    // Réessayer après un court délai au cas où le bouton n'existerait pas encore
    setTimeout(setupLogoutButton, 100);
    
    // Exposer la fonction globalement
    window.quickLogout = quickLogout;
})();

