/**
 * Utilitaires de validation des données
 * Centralise toutes les validations avant envoi à l'API
 */

// Schémas de validation pour chaque entité
window.VALIDATION_SCHEMAS = {
    CLIENT: {
        required: ['nom', 'prenom', 'genre'],
        email: ['email'],
        phone: ['telephone'],
        date: ['dateNaissance']
    },
    UTILISATEUR: {
        required: ['nomUtilisateur', 'prenomUtilisateur', 'login', 'motDePasse', 'sexe', 'province', 'ville', 'commune', 'quartier', 'avenue', 'numero'],
        email: ['email'],
        phone: ['numeroTelephone'],
        date: ['dateNaissance']
    },
    RESERVATION: {
        required: ['idClient', 'idChambre', 'dateArrivee', 'dateDepart'],
        date: ['dateArrivee', 'dateDepart']
    },
    CHAMBRE: {
        required: ['numeroChambre', 'typeChambre', 'prix'],
        number: ['prix']
    },
    TARIF: {
        required: ['idTypeChambre', 'prix', 'dateDebut', 'dateFin'],
        number: ['prix'],
        date: ['dateDebut', 'dateFin']
    }
};

/**
 * Valide un email
 * @param {string} email - L'email à valider
 * @returns {boolean} - True si valide
 */
window.validateEmail = function(email) {
    if (!email) return true; // Email optionnel
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Valide un numéro de téléphone
 * @param {string} phone - Le numéro à valider
 * @returns {boolean} - True si valide
 */
window.validatePhone = function(phone) {
    if (!phone) return true; // Téléphone optionnel
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,15}$/;
    return phoneRegex.test(phone);
};

/**
 * Valide une date
 * @param {string} date - La date à valider
 * @returns {boolean} - True si valide
 */
window.validateDate = function(date) {
    if (!date) return false;
    const dateObj = new Date(date);
    return !isNaN(dateObj.getTime());
};

/**
 * Valide qu'une date est dans le futur
 * @param {string} date - La date à valider
 * @returns {boolean} - True si dans le futur
 */
window.validateFutureDate = function(date) {
    if (!validateDate(date)) return false;
    const dateObj = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dateObj >= today;
};

/**
 * Valide qu'une date de fin est après la date de début
 * @param {string} startDate - Date de début
 * @param {string} endDate - Date de fin
 * @returns {boolean} - True si valide
 */
window.validateDateRange = function(startDate, endDate) {
    if (!validateDate(startDate) || !validateDate(endDate)) return false;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return end > start;
};

/**
 * Valide un nombre
 * @param {string|number} value - La valeur à valider
 * @param {number} min - Valeur minimale (optionnel)
 * @param {number} max - Valeur maximale (optionnel)
 * @returns {boolean} - True si valide
 */
window.validateNumber = function(value, min = null, max = null) {
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    if (min !== null && num < min) return false;
    if (max !== null && num > max) return false;
    return true;
};

/**
 * Valide une chaîne de caractères
 * @param {string} value - La valeur à valider
 * @param {number} minLength - Longueur minimale (optionnel)
 * @param {number} maxLength - Longueur maximale (optionnel)
 * @returns {boolean} - True si valide
 */
window.validateString = function(value, minLength = null, maxLength = null) {
    if (!value || typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (minLength !== null && trimmed.length < minLength) return false;
    if (maxLength !== null && trimmed.length > maxLength) return false;
    return true;
};

/**
 * Valide des données selon un schéma
 * @param {Object} data - Les données à valider
 * @param {string} schemaName - Nom du schéma à utiliser
 * @returns {Object} - Résultat de la validation
 */
window.validateData = function(data, schemaName) {
    const schema = VALIDATION_SCHEMAS[schemaName];
    if (!schema) {
        throw new Error(`Schéma de validation '${schemaName}' non trouvé`);
    }
    
    const result = {
        isValid: true,
        errors: [],
        warnings: []
    };
    
    // Validation des champs requis
    if (schema.required) {
        for (const field of schema.required) {
            if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
                result.isValid = false;
                result.errors.push(`Le champ '${field}' est obligatoire`);
            }
        }
    }
    
    // Validation des emails
    if (schema.email) {
        for (const field of schema.email) {
            if (data[field] && !validateEmail(data[field])) {
                result.isValid = false;
                result.errors.push(`Le champ '${field}' n'est pas un email valide`);
            }
        }
    }
    
    // Validation des téléphones
    if (schema.phone) {
        for (const field of schema.phone) {
            if (data[field] && !validatePhone(data[field])) {
                result.isValid = false;
                result.errors.push(`Le champ '${field}' n'est pas un numéro de téléphone valide`);
            }
        }
    }
    
    // Validation des dates
    if (schema.date) {
        for (const field of schema.date) {
            if (data[field] && !validateDate(data[field])) {
                result.isValid = false;
                result.errors.push(`Le champ '${field}' n'est pas une date valide`);
            }
        }
    }
    
    // Validation des nombres
    if (schema.number) {
        for (const field of schema.number) {
            if (data[field] && !validateNumber(data[field])) {
                result.isValid = false;
                result.errors.push(`Le champ '${field}' n'est pas un nombre valide`);
            }
        }
    }
    
    return result;
};

/**
 * Valide spécifiquement les données d'adresse
 * @param {Object} data - Les données contenant l'adresse
 * @returns {Object} - Résultat de la validation
 */
window.validateAddress = function(data) {
    const result = {
        isValid: true,
        errors: []
    };
    
    // Validation du champ adresseClient unifié (maintenant optionnel)
    // Aucune validation requise car le champ est optionnel
    
    return result;
};

/**
 * Valide les données de réservation
 * @param {Object} data - Les données de réservation
 * @returns {Object} - Résultat de la validation
 */
window.validateReservation = function(data) {
    const result = validateData(data, 'RESERVATION');
    
    // Validation spécifique aux réservations
    if (data.dateArrivee && data.dateDepart) {
        if (!validateDateRange(data.dateArrivee, data.dateDepart)) {
            result.isValid = false;
            result.errors.push('La date de départ doit être après la date d\'arrivée');
        }
    }
    
    if (data.dateArrivee && !validateFutureDate(data.dateArrivee)) {
        result.isValid = false;
        result.errors.push('La date d\'arrivée doit être dans le futur');
    }
    
    return result;
};

/**
 * Valide les données de tarif
 * @param {Object} data - Les données de tarif
 * @returns {Object} - Résultat de la validation
 */
window.validateTarif = function(data) {
    const result = validateData(data, 'TARIF');
    
    // Validation spécifique aux tarifs
    if (data.dateDebut && data.dateFin) {
        if (!validateDateRange(data.dateDebut, data.dateFin)) {
            result.isValid = false;
            result.errors.push('La date de fin doit être après la date de début');
        }
    }
    
    if (data.prix && !validateNumber(data.prix, 0)) {
        result.isValid = false;
        result.errors.push('Le prix doit être un nombre positif');
    }
    
    return result;
};

/**
 * Nettoie et formate les données avant envoi
 * @param {Object} data - Les données à nettoyer
 * @returns {Object} - Les données nettoyées
 */
window.cleanData = function(data) {
    const cleaned = {};
    
    for (const [key, value] of Object.entries(data)) {
        if (value !== null && value !== undefined) {
            if (typeof value === 'string') {
                cleaned[key] = value.trim();
            } else {
                cleaned[key] = value;
            }
        }
    }
    
    return cleaned;
};

/**
 * Formate les erreurs de validation pour l'affichage
 * @param {Object} validationResult - Résultat de la validation
 * @returns {string} - Message formaté
 */
window.formatValidationErrors = function(validationResult) {
    if (validationResult.isValid) {
        return '';
    }
    
    let message = 'Erreurs de validation:\n';
    validationResult.errors.forEach(error => {
        message += `• ${error}\n`;
    });
    
    if (validationResult.warnings.length > 0) {
        message += '\nAvertissements:\n';
        validationResult.warnings.forEach(warning => {
            message += `• ${warning}\n`;
        });
    }
    
    return message;
}; 