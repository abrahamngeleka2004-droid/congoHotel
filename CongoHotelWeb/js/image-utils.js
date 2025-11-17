/**
 * Utilitaires pour la gestion des images
 * Centralise toutes les fonctions de manipulation d'images
 */

// Configuration des images
window.IMAGE_CONFIG = {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
    COMPRESSION_QUALITY: 0.8,
    MAX_WIDTH: 800,
    MAX_HEIGHT: 600
};

/**
 * Convertit une image en base64 sans préfixe data URI
 * @param {File|string} imageData - L'image à convertir
 * @returns {Promise<string>} - Base64 sans préfixe
 */
window.convertImageToBinary = async function(imageData) {
    if (!imageData) return null;
    
    try {
        // Si c'est déjà en base64 avec préfixe data URI, on extrait la partie base64 pure
        if (typeof imageData === 'string' && imageData.startsWith('data:image')) {
            console.log('Image déjà en format base64 avec préfixe data URI');
            // Extraire uniquement la partie base64 après la virgule
            const base64Data = imageData.split(',')[1];
            return base64Data;
        }
        
        // Si c'est un File object, on le convertit en base64 pur
        if (imageData instanceof File) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    console.log('Image convertie en base64 depuis File');
                    // Extraire uniquement la partie base64 après la virgule
                    const base64Data = e.target.result.split(',')[1];
                    resolve(base64Data);
                };
                reader.onerror = function(error) {
                    console.error('Erreur lors de la conversion du fichier:', error);
                    reject(error);
                };
                reader.readAsDataURL(imageData);
            });
        }
        
        // Si c'est déjà une chaîne base64 pure (sans préfixe), on la retourne
        if (typeof imageData === 'string' && !imageData.startsWith('data:')) {
            console.log('Image déjà en format base64 pur');
            return imageData;
        }
        
        console.warn('Format d\'image non reconnu:', typeof imageData);
        return null;
    } catch (error) {
        console.error('Erreur lors de la conversion de l\'image:', error);
        return null;
    }
};

/**
 * Valide un fichier image
 * @param {File} file - Le fichier à valider
 * @returns {Object} - Résultat de la validation
 */
window.validateImageFile = function(file) {
    const result = {
        isValid: true,
        errors: []
    };
    
    // Vérifier le type de fichier
    if (!IMAGE_CONFIG.ALLOWED_TYPES.includes(file.type)) {
        result.isValid = false;
        result.errors.push(`Type de fichier non supporté. Types autorisés: ${IMAGE_CONFIG.ALLOWED_TYPES.join(', ')}`);
    }
    
    // Vérifier la taille
    if (file.size > IMAGE_CONFIG.MAX_SIZE) {
        result.isValid = false;
        result.errors.push(`Fichier trop volumineux. Taille maximale: ${IMAGE_CONFIG.MAX_SIZE / (1024 * 1024)}MB`);
    }
    
    return result;
};

/**
 * Compresse une image avant l'envoi
 * @param {File} file - Le fichier image à compresser
 * @returns {Promise<File>} - Le fichier compressé
 */
window.compressImage = function(file) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = function() {
            // Calculer les nouvelles dimensions
            let { width, height } = img;
            
            if (width > IMAGE_CONFIG.MAX_WIDTH) {
                height = (height * IMAGE_CONFIG.MAX_WIDTH) / width;
                width = IMAGE_CONFIG.MAX_WIDTH;
            }
            
            if (height > IMAGE_CONFIG.MAX_HEIGHT) {
                width = (width * IMAGE_CONFIG.MAX_HEIGHT) / height;
                height = IMAGE_CONFIG.MAX_HEIGHT;
            }
            
            // Redimensionner l'image
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            // Convertir en blob avec compression
            canvas.toBlob((blob) => {
                const compressedFile = new File([blob], file.name, {
                    type: file.type,
                    lastModified: Date.now()
                });
                resolve(compressedFile);
            }, file.type, IMAGE_CONFIG.COMPRESSION_QUALITY);
        };
        
        img.onerror = function() {
            reject(new Error('Impossible de charger l\'image'));
        };
        
        img.src = URL.createObjectURL(file);
    });
};

/**
 * Capture une image depuis la webcam
 * @param {HTMLVideoElement} video - L'élément vidéo
 * @param {HTMLCanvasElement} canvas - L'élément canvas pour la capture
 * @returns {string} - Base64 de l'image capturée
 */
window.captureFromWebcam = function(video, canvas) {
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg', IMAGE_CONFIG.COMPRESSION_QUALITY);
};

/**
 * Affiche un aperçu d'image
 * @param {string} imageData - Base64 de l'image
 * @param {HTMLElement} previewElement - Élément pour afficher l'aperçu
 */
window.showImagePreview = function(imageData, previewElement) {
    if (!imageData) {
        previewElement.style.display = 'none';
        return;
    }
    
    // Ajouter le préfixe data URI si nécessaire
    const fullImageData = imageData.startsWith('data:') ? imageData : `data:image/jpeg;base64,${imageData}`;
    
    previewElement.src = fullImageData;
    previewElement.style.display = 'block';
};

/**
 * Supprime l'aperçu d'image
 * @param {HTMLElement} previewElement - Élément de l'aperçu
 */
window.clearImagePreview = function(previewElement) {
    previewElement.src = '';
    previewElement.style.display = 'none';
};

/**
 * Gère la sélection d'un fichier image
 * @param {Event} event - Événement de sélection de fichier
 * @param {HTMLElement} previewElement - Élément pour l'aperçu
 * @returns {Promise<string>} - Base64 de l'image
 */
window.handleImageFileSelect = async function(event, previewElement) {
    const file = event.target.files[0];
    if (!file) return null;
    
    // Valider le fichier
    const validation = validateImageFile(file);
    if (!validation.isValid) {
        showNotification(validation.errors.join('\n'), 'danger');
        event.target.value = '';
        return null;
    }
    
    try {
        // Compresser l'image si nécessaire
        let processedFile = file;
        if (file.size > IMAGE_CONFIG.MAX_SIZE / 2) { // Compresser si > 2.5MB
            processedFile = await compressImage(file);
        }
        
        // Convertir en base64
        const base64Data = await convertImageToBinary(processedFile);
        
        // Afficher l'aperçu
        showImagePreview(base64Data, previewElement);
        
        return base64Data;
    } catch (error) {
        console.error('Erreur lors du traitement de l\'image:', error);
        showNotification('Erreur lors du traitement de l\'image', 'danger');
        event.target.value = '';
        return null;
    }
};

/**
 * Initialise la webcam pour la capture d'image
 * @param {HTMLVideoElement} video - Élément vidéo
 * @param {HTMLCanvasElement} canvas - Élément canvas
 * @returns {Promise<MediaStream>} - Stream de la webcam
 */
window.initializeWebcam = async function(video, canvas) {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        });
        
        video.srcObject = stream;
        video.play();
        
        return stream;
    } catch (error) {
        console.error('Erreur lors de l\'initialisation de la webcam:', error);
        showNotification('Impossible d\'accéder à la webcam', 'warning');
        throw error;
    }
};

/**
 * Arrête la webcam
 * @param {MediaStream} stream - Stream de la webcam
 */
window.stopWebcam = function(stream) {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
}; 