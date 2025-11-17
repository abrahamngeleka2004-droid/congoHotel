/* ========================================================
   CONGO HOTEL - INITIALISATION DU MODE SOMBRE
   Applique le mode sombre immédiatement pour éviter le flash
   Ce script doit être chargé dans le <head> avant le rendu
======================================================== */

(function() {
    try {
        // Vérifier si le mode sombre est activé dans localStorage
        let darkMode = false;
        
        // Vérifier d'abord dans appPreferences
        const appPrefs = localStorage.getItem('appPreferences');
        if (appPrefs) {
            try {
                const prefs = JSON.parse(appPrefs);
                if (typeof prefs.darkMode === 'boolean') {
                    darkMode = prefs.darkMode;
                }
            } catch(e) {
                // Ignorer les erreurs de parsing
            }
        }
        
        // Fallback vers localStorage.darkMode
        if (!darkMode && localStorage.getItem('darkMode') === 'true') {
            darkMode = true;
        }
        
        // Appliquer immédiatement si le mode sombre est activé
        if (darkMode) {
            document.documentElement.classList.add('dark-mode');
            if (document.body) {
                document.body.classList.add('dark-mode');
            } else {
                // Si body n'existe pas encore, attendre qu'il soit créé
                document.addEventListener('DOMContentLoaded', function() {
                    document.body.classList.add('dark-mode');
                });
            }
        }
    } catch(e) {
        // En cas d'erreur, continuer sans mode sombre
        console.warn('Erreur lors de l\'initialisation du mode sombre:', e);
    }
})();

