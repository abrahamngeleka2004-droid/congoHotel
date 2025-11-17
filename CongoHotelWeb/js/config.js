// Configuration de l'API
window.API_CONFIG = {
    // Mode démo désactivé
    DEMO_MODE: false,
    
    // URL de base de l'API directe (sans proxy)
    BASE_URL: 'https://192.168.1.131:7106', // URL directe du backend
    
    // Endpoints de l'API
    ENDPOINTS: {
        // Authentification
        AUTHENTICATE: '/api/Utilisateurs/authenticate',
        LOGOUT: '/api/Utilisateurs/logout/{id}',
        
        // Utilisateurs
        USERS: '/api/Utilisateurs',
        
        // Rôles
        ROLES: '/api/Roles',
        
        // Sites et Sociétés
        SITES: '/api/Sites',
        SOCIETES: '/api/Societes',
        
        // Clients
        CLIENTS: '/api/Clients',
        CLIENTS_BY_SITE: '/api/Clients/site',
        
        // Catalogues (Chambres)
        CATALOGUES: '/api/Catalogues',
        CATALOGUES_BY_SITE: '/api/Catalogues/site',
        CHAMBRES: '/api/Catalogues', // Alias pour compatibilité
        
        // Types de catalogues
        TYPECATALOGUES: '/api/TypeCatalogues',
        TYPECATALOGUES_BY_SITE: '/api/TypeCatalogues/Site',
        TYPECHAMBRES: '/api/TypeCatalogues', // Alias pour compatibilité
        
        // Réservations
        RESERVATIONS: '/api/Reservations',
        RESERVATIONS_BY_SITE: '/api/Reservations/site',
        
        // Paiements / Facturation
        PAIEMENTS: '/api/Paiements',
        PAIEMENTS_BY_SITE: '/api/Paiements/site',
        
        // Stock / Restauration
        STOCKS: '/api/Stocks',
        STOCKS_BY_SITE: '/api/Stocks/Site',
        ARTICLES: '/api/Articles',
        RESTAURATION: '/api/Restauration',
        
        // Tarifs
        TARIFS: '/api/Tarifs',
        
        // Dépenses
        DEPENSES: '/api/Depenses',
        DEPENSES_BY_SITE: '/api/Depenses/site',
        
        // Rapports
        RAPPORTS: '/api/Rapports'
    },
    
    // Headers par défaut
    DEFAULT_HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    
    // Timeout des requêtes (en millisecondes)
    TIMEOUT: 10000,
    
    // Configuration des retry
    RETRY_CONFIG: {
        maxRetries: 3,
        retryDelay: 1000,
        retryStatusCodes: [408, 429, 500, 502, 503, 504]
    }
};

// Fonction utilitaire pour construire l'URL complète
window.buildApiUrl = function(endpoint) {
    return API_CONFIG.BASE_URL + endpoint;
};

// Fonction de debug pour analyser l'API
window.debugApiEndpoint = async function(endpoint) {
    console.log('🔍 DEBUG: Analyse de l\'endpoint:', endpoint);
    
    const url = buildApiUrl(endpoint);
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
    const results = {};
    
    for (const method of methods) {
        try {
            console.log(`\n📡 Test ${method} sur ${url}`);
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            console.log(`   Status: ${response.status} ${response.statusText}`);
            console.log(`   Headers:`, Object.fromEntries(response.headers.entries()));
            
            results[method] = {
                status: response.status,
                statusText: response.statusText,
                headers: Object.fromEntries(response.headers.entries()),
                allowed: response.status !== 405
            };
            
            if (response.ok) {
                try {
                    const data = await response.text();
                    console.log(`   Body: ${data.substring(0, 200)}...`);
                } catch (e) {
                    console.log(`   Body: [Erreur lecture]`);
                }
            }
            
        } catch (error) {
            console.log(`   Erreur: ${error.message}`);
            results[method] = {
                error: error.message,
                allowed: false
            };
        }
    }
    
    console.log('\n📊 Résumé des méthodes autorisées:');
    for (const [method, result] of Object.entries(results)) {
        const status = result.allowed ? '✅' : '❌';
        console.log(`   ${status} ${method}: ${result.status || result.error}`);
    }
    
    return results;
};

// Fonction utilitaire pour faire des appels API avec découverte automatique
window.apiCall = async function(endpoint, options = {}) {
    // Si le mode démo est activé, utiliser les données de démonstration
    if (API_CONFIG.DEMO_MODE) {
        console.log('🎭 Mode démo activé - Utilisation des données de démonstration');
        return await getDemoData(endpoint, options);
    }
    
    const url = buildApiUrl(endpoint);
    
    // Configuration par défaut
    const defaultConfig = {
        method: 'GET',
        headers: { ...API_CONFIG.DEFAULT_HEADERS },
        timeout: API_CONFIG.TIMEOUT
    };
    
    const config = { ...defaultConfig, ...options };
    
    // Configuration normale pour tous les endpoints
    
    // Pour les autres endpoints, utiliser la configuration normale
    let lastError = null;
    
    for (let attempt = 1; attempt <= API_CONFIG.RETRY_CONFIG.maxRetries; attempt++) {
        try {
            console.log(`Tentative ${attempt}/${API_CONFIG.RETRY_CONFIG.maxRetries} - Envoi de la requête vers:`, url);
            console.log('Données envoyées:', options.body);
            
            const response = await fetch(url, config);
            
            console.log('Réponse reçue:', response.status, response.statusText);
            
            if (!response.ok) {
                // Essayer de lire le message d'erreur du serveur
                let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                let errorDetails = null;
                
                try {
                    const errorData = await response.text();
                    if (errorData) {
                        errorMessage += ` - ${errorData}`;
                        
                        // Essayer de parser les détails JSON de l'erreur
                        try {
                            errorDetails = JSON.parse(errorData);
                            console.log('Détails de l\'erreur JSON:', errorDetails);
                        } catch (jsonParseError) {
                            console.log('Erreur non-JSON:', errorData);
                        }
                    }
                } catch (e) {
                    // Ignorer si on ne peut pas lire le message d'erreur
                }
                
                // Gestion spécifique de l'erreur 405
                if (response.status === 405) {
                    console.error('Erreur 405 - Méthode HTTP non autorisée');
                    console.error('Méthode utilisée:', config.method);
                    console.error('URL:', url);
                    throw new Error(`Méthode HTTP '${config.method}' non autorisée pour cet endpoint. Vérifiez la documentation de l'API.`);
                }
                
                // Gestion spécifique de l'erreur de colonnes manquantes
                if (response.status === 500 && errorMessage.includes('Nom de colonne non valide')) {
                    const specificError = 'Erreur de base de données : Colonnes d\'adresse manquantes. Contactez l\'administrateur pour corriger le schéma de base de données.';
                    throw new Error(specificError);
                }
                
                // Gestion spécifique des erreurs 400 avec détails
                if (response.status === 400) {
                    console.error('Erreur 400 - Détails complets:', {
                        status: response.status,
                        statusText: response.statusText,
                        errorMessage: errorMessage,
                        errorDetails: errorDetails,
                        url: url,
                        method: config.method,
                        body: options.body
                    });
                    
                    // Si on a des détails JSON, les inclure dans l'erreur
                    if (errorDetails) {
                        errorMessage = `HTTP 400 - Validation Error: ${JSON.stringify(errorDetails, null, 2)}`;
                    }
                }
                
                // Si c'est une erreur de retry et qu'il reste des tentatives
                if (API_CONFIG.RETRY_CONFIG.retryStatusCodes.includes(response.status) && attempt < API_CONFIG.RETRY_CONFIG.maxRetries) {
                    console.log(`Erreur ${response.status}, nouvelle tentative dans ${API_CONFIG.RETRY_CONFIG.retryDelay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_CONFIG.retryDelay));
                    continue;
                }
                
                throw new Error(errorMessage);
            }
            
            // Vérifier si la réponse a du contenu avant de parser en JSON
            const contentType = response.headers.get('content-type');
            const contentLength = response.headers.get('content-length');
            
            // Si pas de contenu ou méthode DELETE, retourner un objet de succès
            if (config.method === 'DELETE' || contentLength === '0' || !contentType || !contentType.includes('application/json')) {
                console.log('Réponse sans contenu JSON - opération réussie');
                return { success: true, message: 'Opération réussie' };
            }
            
            // Sinon, parser le JSON
            try {
                const data = await response.json();
                console.log('Données reçues:', data);
                return data;
            } catch (jsonError) {
                console.warn('Erreur parsing JSON, réponse probablement vide:', jsonError.message);
                return { success: true, message: 'Opération réussie (réponse vide)' };
            }
            
        } catch (error) {
            lastError = error;
            console.error(`Erreur API (tentative ${attempt}):`, error);
            
            // Gestion spécifique des erreurs CORS
            if (error.message.includes('CORS') || error.message.includes('NetworkError')) {
                console.error('Erreur CORS détectée - Vérifiez la configuration CORS du serveur backend');
                throw new Error('Erreur CORS: Impossible d\'accéder à l\'API. Vérifiez la configuration CORS du serveur backend.');
            }
            
            // Si c'est la dernière tentative, lancer l'erreur
            if (attempt === API_CONFIG.RETRY_CONFIG.maxRetries) {
                throw error;
            }
            
            // Sinon, attendre avant la prochaine tentative
            await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_CONFIG.retryDelay));
        }
    }
    
    throw lastError;
};

// Fonction utilitaire pour valider les données avant envoi
window.validateApiData = function(data, requiredFields = []) {
    const errors = [];
    
    for (const field of requiredFields) {
        if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
            errors.push(`Le champ '${field}' est obligatoire`);
        }
    }
    
    if (errors.length > 0) {
        throw new Error('Validation échouée:\n' + errors.join('\n'));
    }
    
    return true;
};

// Fonction utilitaire pour formater les erreurs API
window.formatApiError = function(error) {
    if (error.message.includes('Failed to fetch')) {
        return 'Erreur de connexion : Impossible de joindre le serveur backend. Vérifiez que le serveur est démarré et accessible.';
    }
    
    if (error.message.includes('timeout')) {
        return 'Erreur de timeout : La requête a pris trop de temps. Réessayez plus tard.';
    }
    
    if (error.message.includes('HTTP 401')) {
        return 'Erreur d\'authentification : Session expirée. Veuillez vous reconnecter.';
    }
    
    if (error.message.includes('HTTP 403')) {
        return 'Erreur d\'autorisation : Vous n\'avez pas les permissions nécessaires.';
    }
    
    if (error.message.includes('HTTP 404')) {
        return 'Erreur 404 : Ressource non trouvée.';
    }
    
    if (error.message.includes('HTTP 405')) {
        return 'Erreur 405 : Méthode HTTP non autorisée. Contactez l\'administrateur pour vérifier la configuration de l\'API.';
    }
    
    if (error.message.includes('HTTP 500')) {
        return 'Erreur serveur : Problème interne du serveur. Contactez l\'administrateur.';
    }
    
    if (error.message.includes('CORS')) {
        return 'Erreur CORS : Impossible d\'accéder à l\'API. Vérifiez la configuration CORS du serveur backend.';
    }
    
    return error.message;
};

// Fonction utilitaire pour afficher les notifications
window.showNotification = function(message, type = 'info') {
    // Créer une notification toast
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-suppression après 5 secondes
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
};

// Fonction utilitaire pour afficher les erreurs de validation dans un popup
window.showValidationErrors = function(errors) {
    const errorModal = document.getElementById('errorModal');
    const errorList = document.getElementById('errorList');
    
    if (errorModal && errorList) {
        // Formater les erreurs en HTML
        const errorHtml = errors.map(error => `<p class="mb-2"><i class="fas fa-times-circle me-2"></i>${error}</p>`).join('');
        errorList.innerHTML = errorHtml;
        
        // Afficher le modal
        const modal = new bootstrap.Modal(errorModal);
        modal.show();
    } else {
        // Fallback vers showNotification si le modal n'est pas disponible
        showNotification(errors.join('\n'), 'danger');
    }
};

// Configuration terminée