/* ========================================================
   CONGO HOTEL - GESTIONNAIRE DE PRÉFÉRENCES UTILISATEUR
   Gère les préférences personnelles de chaque utilisateur
   Mode sombre, thèmes, taille de police - Par session utilisateur
======================================================== */

/**
 * Gestionnaire de préférences utilisateur
 * Stocke les préférences par utilisateur dans sessionStorage
 * Permet des préférences personnalisées et persistantes par session
 */
class UserPreferencesManager {
    constructor() {
        this.currentUserId = null;
        this.preferences = {
            darkMode: false,
            colorTheme: 'default',
            fontSize: 'medium'
        };
        
        this.init();
    }

    /**
     * Initialiser le gestionnaire
     */
    init() {
        console.log('🎨 Initialisation du gestionnaire de préférences utilisateur');
        
        // Récupérer l'ID de l'utilisateur connecté
        this.loadCurrentUser();
        
        // Charger les préférences de l'utilisateur
        if (this.currentUserId) {
            this.loadUserPreferences();
        } else {
            // Si pas d'utilisateur connecté, utiliser les préférences par défaut
            this.loadDefaultPreferences();
        }
        
        console.log('✅ Préférences utilisateur initialisées pour:', this.currentUserId || 'Utilisateur par défaut');
    }

    /**
     * Récupérer l'utilisateur actuellement connecté
     */
    loadCurrentUser() {
        try {
            // Essayer de récupérer depuis window.userId
            if (window.userId) {
                this.currentUserId = window.userId;
                console.log('👤 Utilisateur trouvé (window.userId):', this.currentUserId);
                return;
            }
            
            // Essayer de récupérer depuis sessionStorage
            const user = JSON.parse(sessionStorage.getItem('user') || '{}');
            if (user && (user.idUtilisateur || user.IdUtilisateur)) {
                this.currentUserId = user.idUtilisateur || user.IdUtilisateur;
                console.log('👤 Utilisateur trouvé (sessionStorage):', this.currentUserId);
                return;
            }
            
            console.warn('⚠️ Aucun utilisateur connecté trouvé');
            this.currentUserId = null;
        } catch (error) {
            console.error('❌ Erreur lors du chargement de l\'utilisateur:', error);
            this.currentUserId = null;
        }
    }

    /**
     * Générer la clé de stockage pour l'utilisateur actuel
     */
    getUserPreferencesKey() {
        if (!this.currentUserId) {
            return 'userPreferences_default';
        }
        return `userPreferences_${this.currentUserId}`;
    }

    /**
     * Charger les préférences de l'utilisateur depuis sessionStorage
     */
    loadUserPreferences() {
        try {
            const key = this.getUserPreferencesKey();
            const stored = sessionStorage.getItem(key);
            
            if (stored) {
                const parsed = JSON.parse(stored);
                this.preferences = { ...this.preferences, ...parsed };
                console.log('📂 Préférences chargées depuis sessionStorage:', this.preferences);
            } else {
                // Pas de préférences sauvegardées, charger les valeurs par défaut
                console.log('📂 Aucune préférence sauvegardée, utilisation des valeurs par défaut');
                this.loadDefaultPreferences();
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des préférences:', error);
            this.loadDefaultPreferences();
        }
    }

    /**
     * Charger les préférences par défaut
     */
    loadDefaultPreferences() {
        let darkModePreference = false;

        try {
            // Vérifier d'abord si une préférence globale a déjà été enregistrée
            const appPrefsRaw = localStorage.getItem('appPreferences');
            if (appPrefsRaw) {
                const appPrefs = JSON.parse(appPrefsRaw);
                if (typeof appPrefs.darkMode === 'boolean') {
                    darkModePreference = appPrefs.darkMode;
                }
            }

            // Fallback historique vers localStorage.darkMode (anciennes versions)
            // Seulement si appPreferences n'existe pas
            if (!appPrefsRaw && localStorage.getItem('darkMode') !== null) {
                darkModePreference = localStorage.getItem('darkMode') === 'true';
            }

            // IMPORTANT: Ne pas utiliser la préférence système par défaut
            // Toujours commencer en mode clair lors de la première connexion
            // L'utilisateur peut activer le mode sombre manuellement s'il le souhaite
        } catch (error) {
            console.warn('⚠️ Impossible de charger les préférences locales, utilisation du mode clair par défaut.', error);
            darkModePreference = false;
        }

        this.preferences = {
            darkMode: darkModePreference,
            colorTheme: 'default',
            fontSize: 'medium'
        };
        
        console.log('📂 Préférences par défaut chargées:', this.preferences);
    }

    /**
     * Sauvegarder les préférences de l'utilisateur dans sessionStorage
     */
    saveUserPreferences() {
        try {
            const key = this.getUserPreferencesKey();
            sessionStorage.setItem(key, JSON.stringify(this.preferences));
            console.log('💾 Préférences sauvegardées dans sessionStorage:', this.preferences);

            this.updateLocalStoragePreferences();
            
            // Optionnel : Sauvegarder côté serveur pour persistence entre sessions
            this.syncPreferencesToServer();
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde des préférences:', error);
        }
    }

    /**
     * Synchroniser les préférences avec le serveur (optionnel)
     */
    async syncPreferencesToServer() {
        // Cette fonction peut être implémentée plus tard pour sauvegarder
        // les préférences côté serveur et les récupérer entre sessions
        
        // Pour l'instant, on utilise seulement sessionStorage
        // qui persiste pendant la session de l'utilisateur
        
        /*
        try {
            if (!this.currentUserId) return;
            
            await apiCall(`${API_CONFIG.ENDPOINTS.USERS}/${this.currentUserId}/preferences`, {
                method: 'PUT',
                body: JSON.stringify(this.preferences)
            });
            
            console.log('🌐 Préférences synchronisées avec le serveur');
        } catch (error) {
            console.warn('⚠️ Impossible de synchroniser avec le serveur:', error.message);
        }
        */
    }

    /**
     * Obtenir une préférence spécifique
     */
    getPreference(key) {
        return this.preferences[key];
    }

    /**
     * Définir une préférence spécifique
     */
    setPreference(key, value) {
        this.preferences[key] = value;
        this.saveUserPreferences();
        console.log(`✏️ Préférence mise à jour: ${key} = ${value}`);
    }

    /**
     * Mettre à jour les préférences globales dans localStorage pour assurer la cohérence sur toutes les pages
     */
    updateLocalStoragePreferences() {
        try {
            const currentAppPrefs = localStorage.getItem('appPreferences');
            let appPrefs = {};

            if (currentAppPrefs) {
                appPrefs = JSON.parse(currentAppPrefs);
            }

            appPrefs = { ...appPrefs, ...this.preferences };
            localStorage.setItem('appPreferences', JSON.stringify(appPrefs));

            if (typeof this.preferences.darkMode === 'boolean') {
                localStorage.setItem('darkMode', this.preferences.darkMode.toString());
            }
        } catch (error) {
            console.warn('⚠️ Impossible de mettre à jour localStorage avec les préférences utilisateur.', error);
        }
    }

    /**
     * Obtenir toutes les préférences
     */
    getAllPreferences() {
        return { ...this.preferences };
    }

    /**
     * Réinitialiser toutes les préférences
     */
    resetPreferences() {
        console.log('🔄 Réinitialisation des préférences');
        this.loadDefaultPreferences();
        this.saveUserPreferences();
    }

    /**
     * Basculer le mode sombre
     */
    toggleDarkMode() {
        this.preferences.darkMode = !this.preferences.darkMode;
        this.saveUserPreferences();
        return this.preferences.darkMode;
    }

    /**
     * Définir le thème de couleur
     */
    setColorTheme(theme) {
        this.preferences.colorTheme = theme;
        this.saveUserPreferences();
    }

    /**
     * Définir la taille de police
     */
    setFontSize(size) {
        this.preferences.fontSize = size;
        this.saveUserPreferences();
    }

    /**
     * Nettoyer les préférences de l'utilisateur (lors de la déconnexion)
     */
    clearUserPreferences() {
        try {
            const key = this.getUserPreferencesKey();
            sessionStorage.removeItem(key);
            console.log('🗑️ Préférences utilisateur supprimées de sessionStorage');
        } catch (error) {
            console.error('❌ Erreur lors de la suppression des préférences:', error);
        }
    }

    /**
     * Charger les préférences pour un nouvel utilisateur (lors du login)
     */
    loadPreferencesForUser(userId) {
        console.log('🔄 Chargement des préférences pour l\'utilisateur:', userId);
        this.currentUserId = userId;
        this.loadUserPreferences();
        return this.preferences;
    }
}

// Créer une instance globale
const userPreferencesManager = new UserPreferencesManager();

// Exposer globalement
window.UserPreferencesManager = UserPreferencesManager;
window.userPreferencesManager = userPreferencesManager;

console.log('🎨 Gestionnaire de préférences utilisateur chargé');





