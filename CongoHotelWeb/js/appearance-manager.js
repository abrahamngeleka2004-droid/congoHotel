/* ========================================================
   CONGO HOTEL - GESTIONNAIRE D'APPARENCE GLOBAL
   Gère les préférences d'apparence sur toute la plateforme
   Mode sombre, thèmes de couleur, taille de police
======================================================== */

// Classe pour gérer l'apparence globale
class AppearanceManager {
    constructor() {
        // Seul le thème bleu par défaut est disponible
        this.themes = {
            default: {
                primary: '#3b82f6',
                primaryLight: '#60a5fa',
                primaryDark: '#2563eb',
                primaryLighter: '#dbeafe',
                primaryLightest: '#eff6ff',
                sidebar: 'linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)'
            }
        };

        this.fontSizes = {
            small: '0.875rem',
            medium: '1rem',
            large: '1.125rem',
            xlarge: '1.25rem'
        };

        this.init();
    }

    // Initialisation
    init() {
        this.loadPreferences();
        this.applyAll();
    }

    // Charger les préférences depuis le gestionnaire de préférences utilisateur
    loadPreferences() {
        // Utiliser le gestionnaire de préférences utilisateur si disponible
        if (window.userPreferencesManager) {
            const prefs = window.userPreferencesManager.getAllPreferences();
            // S'assurer que darkMode est explicitement false si non défini
            this.isDarkMode = prefs.darkMode === true;
            // Forcer le thème à "default" (bleu) - les autres thèmes sont désactivés
            const savedTheme = prefs.colorTheme || 'default';
            this.currentTheme = (savedTheme === 'default' && this.themes[savedTheme]) ? savedTheme : 'default';
            this.fontSize = prefs.fontSize || 'medium';
            console.log('📂 Préférences chargées depuis userPreferencesManager:', prefs);
        } else {
            // Fallback vers localStorage si le gestionnaire n'est pas disponible
            console.warn('⚠️ userPreferencesManager non disponible, utilisation de localStorage');
            
            // Vérifier d'abord appPreferences
            let darkMode = false;
            const appPrefs = localStorage.getItem('appPreferences');
            if (appPrefs) {
                try {
                    const prefs = JSON.parse(appPrefs);
                    if (typeof prefs.darkMode === 'boolean') {
                        darkMode = prefs.darkMode;
                    }
                } catch(e) {}
            }
            
            // Fallback vers localStorage.darkMode seulement si appPreferences n'existe pas
            if (!appPrefs && localStorage.getItem('darkMode') === 'true') {
                darkMode = true;
            }
            
            this.isDarkMode = darkMode;

            // Forcer le thème à "default" (bleu) - les autres thèmes sont désactivés
            const savedTheme = localStorage.getItem('colorTheme') || 'default';
            this.currentTheme = (savedTheme === 'default' && this.themes[savedTheme]) ? savedTheme : 'default';
            
            // Si un autre thème était sauvegardé, le remplacer par "default"
            if (this.currentTheme !== savedTheme) {
                localStorage.setItem('colorTheme', 'default');
            }

            const savedFontSize = localStorage.getItem('fontSize') || 'medium';
            this.fontSize = savedFontSize;
        }
    }

    // Appliquer toutes les préférences
    applyAll() {
        this.applyDarkMode();
        this.applyTheme();
        // Toujours appeler fixInlineStylesForDarkMode pour gérer l'activation/désactivation
        this.fixInlineStylesForDarkMode();
        this.applyFontSize();
    }

    // Appliquer le mode sombre
    applyDarkMode() {
        const body = document.body;
        const root = document.documentElement;

        if (this.isDarkMode) {
            body.classList.add('dark-mode');
            root.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
            root.classList.remove('dark-mode');
        }
    }

    // Basculer le mode sombre
    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        
        // Utiliser le gestionnaire de préférences utilisateur si disponible
        if (window.userPreferencesManager) {
            window.userPreferencesManager.setPreference('darkMode', this.isDarkMode);
        } else {
            // Fallback vers localStorage
            localStorage.setItem('darkMode', this.isDarkMode.toString());
            this.updateAppPreferences('darkMode', this.isDarkMode);
        }
        
        this.applyDarkMode();
        this.fixInlineStylesForDarkMode();
        
        // Déclencher un événement personnalisé pour notifier les autres composants/pages
        document.dispatchEvent(new CustomEvent('darkModeChanged', { 
            detail: { darkMode: this.isDarkMode } 
        }));
        
        // Note: Les événements storage ne sont déclenchés que pour les autres onglets,
        // pas pour la page courante. Les autres pages détecteront le changement via
        // l'événement personnalisé ou la vérification périodique.
    }

    // Appliquer le thème de couleur
    applyTheme() {
        const theme = this.themes[this.currentTheme] || this.themes.default;
        const root = document.documentElement;

        // Appliquer les variables CSS
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--primary-light', theme.primaryLight);
        root.style.setProperty('--primary-dark', theme.primaryDark);
        root.style.setProperty('--primary-lighter', theme.primaryLighter);
        root.style.setProperty('--primary-lightest', theme.primaryLightest);
        
        // Variables pour compatibilité avec anciens fichiers CSS
        root.style.setProperty('--primary-blue', theme.primary);
        root.style.setProperty('--primary-blue-light', theme.primaryLight);
        root.style.setProperty('--primary-blue-dark', theme.primaryDark);
        root.style.setProperty('--primary-blue-lighter', theme.primaryLighter);
        root.style.setProperty('--primary-blue-lightest', theme.primaryLightest);
        
        // Sidebar gradient
        root.style.setProperty('--bg-sidebar', theme.sidebar);
        
        // Primary gradient (utilisé par modern-dashboard.css)
        root.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${theme.primary} 0%, ${theme.primaryLight} 100%)`);
        
        // Couleurs des boutons
        root.style.setProperty('--btn-primary', theme.primary);
        root.style.setProperty('--btn-primary-hover', theme.primaryDark);
        root.style.setProperty('--btn-primary-dark', theme.primaryDark);
        root.style.setProperty('--btn-primary-light', theme.primaryLighter);
        
        // Ombres avec la couleur du thème
        const shadowColor = this.hexToRgb(theme.primary);
        root.style.setProperty('--shadow-blue', `0 4px 20px rgba(${shadowColor}, 0.15)`);
        root.style.setProperty('--card-shadow', `0 4px 24px rgba(${shadowColor}, 0.08)`);
        root.style.setProperty('--card-shadow-hover', `0 8px 32px rgba(${shadowColor}, 0.15)`);
        root.style.setProperty('--btn-shadow', `0 4px 12px rgba(${shadowColor}, 0.25)`);
        
        // Mettre à jour le sidebar si présent
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.style.background = theme.sidebar;
        }
    }

    // Changer le thème
    setTheme(themeName) {
        // Forcer le thème à "default" (bleu) - les autres thèmes sont désactivés
        if (themeName !== 'default' || !this.themes[themeName]) {
            if (themeName !== 'default') {
                console.warn('⚠️ Le thème', themeName, 'n\'est plus disponible. Utilisation du thème par défaut (bleu).');
            }
            themeName = 'default';
        }
        
        if (this.themes[themeName]) {
            this.currentTheme = themeName;
            
            // Utiliser le gestionnaire de préférences utilisateur si disponible
            if (window.userPreferencesManager) {
                window.userPreferencesManager.setPreference('colorTheme', themeName);
            } else {
                // Fallback vers localStorage
                localStorage.setItem('colorTheme', themeName);
                this.updateAppPreferences('colorTheme', themeName);
            }
            
            this.applyTheme();
            
            // Déclencher un événement personnalisé pour notifier les autres composants
            document.dispatchEvent(new CustomEvent('themeChanged', { 
                detail: { theme: themeName } 
            }));
        }
    }

    // Appliquer la taille de police
    applyFontSize() {
        const size = this.fontSizes[this.fontSize] || this.fontSizes.medium;
        const root = document.documentElement;
        
        // Définir la taille de base
        root.style.setProperty('--font-size-base', size);
        
        // Calculer les tailles relatives
        const baseNum = parseFloat(size);
        root.style.setProperty('--font-size-sm', `${baseNum * 0.875}rem`);
        root.style.setProperty('--font-size-xs', `${baseNum * 0.75}rem`);
        root.style.setProperty('--font-size-lg', `${baseNum * 1.125}rem`);
        root.style.setProperty('--font-size-xl', `${baseNum * 1.25}rem`);
        root.style.setProperty('--font-size-2xl', `${baseNum * 1.5}rem`);
        root.style.setProperty('--font-size-3xl', `${baseNum * 1.875}rem`);
        
        // Appliquer au body aussi
        document.body.style.fontSize = size;
    }

    // Changer la taille de police
    setFontSize(size) {
        if (this.fontSizes[size]) {
            this.fontSize = size;
            
            // Utiliser le gestionnaire de préférences utilisateur si disponible
            if (window.userPreferencesManager) {
                window.userPreferencesManager.setPreference('fontSize', size);
            } else {
                // Fallback vers localStorage
                localStorage.setItem('fontSize', size);
                this.updateAppPreferences('fontSize', size);
            }
            
            this.applyFontSize();
        }
    }

    // Mettre à jour les préférences complètes
    updateAppPreferences(key, value) {
        let prefs = {};
        const saved = localStorage.getItem('appPreferences');
        if (saved) {
            try {
                prefs = JSON.parse(saved);
            } catch (e) {
                prefs = {};
            }
        }
        prefs[key] = value;
        localStorage.setItem('appPreferences', JSON.stringify(prefs));
    }

    // Convertir hex en rgb pour les ombres
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? 
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` :
            '59, 130, 246';
    }

    // Corriger les styles inline pour le mode sombre
    fixInlineStylesForDarkMode() {
        if (!this.isDarkMode) {
            return; // Ne rien faire si pas en mode dark
        }

        // Sélecteurs pour les éléments avec styles inline de fond blanc
        const whiteBackgroundPatterns = [
            'background: white',
            'background:white',
            'background-color: white',
            'background-color:white',
            'background:#fff',
            'background: #fff',
            'background:#ffffff',
            'background: #ffffff'
        ];

        // Fonction pour remplacer les styles inline
        const fixElement = (element) => {
            const style = element.getAttribute('style');
            if (!style) return;

            let newStyle = style;
            let modified = false;

            // Remplacer les fonds blancs
            whiteBackgroundPatterns.forEach(pattern => {
                if (newStyle.includes(pattern)) {
                    // Pour les boutons outline, utiliser transparent au lieu de fond sombre
                    if (element.classList && (element.classList.contains('btn-outline-primary') || 
                        element.classList.contains('btn-outline-secondary') ||
                        element.classList.contains('btn-outline-success') ||
                        element.classList.contains('btn-outline-danger') ||
                        element.classList.contains('btn-modern-outline'))) {
                        newStyle = newStyle.replace(
                            new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
                            'background: transparent'
                        );
                    } else {
                        newStyle = newStyle.replace(
                            new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
                            'background: #2d2d2d'
                        );
                    }
                    modified = true;
                }
            });

            // Remplacer les dégradés avec blanc
            if (newStyle.includes('linear-gradient') && 
                (newStyle.includes('#fff') || newStyle.includes('ffffff') || newStyle.includes('white'))) {
                newStyle = newStyle.replace(
                    /linear-gradient\([^)]*#fff[^)]*\)/gi,
                    'linear-gradient(135deg, #2d2d2d 0%, #1f1f1f 100%)'
                );
                newStyle = newStyle.replace(
                    /linear-gradient\([^)]*#ffffff[^)]*\)/gi,
                    'linear-gradient(135deg, #2d2d2d 0%, #1f1f1f 100%)'
                );
                newStyle = newStyle.replace(
                    /linear-gradient\([^)]*white[^)]*\)/gi,
                    'linear-gradient(135deg, #2d2d2d 0%, #1f1f1f 100%)'
                );
                modified = true;
            }

            // Remplacer les dégradés bleus par des gris
            const blueGradientPatterns = [
                { pattern: /linear-gradient\([^)]*3b82f6[^)]*\)/gi, replacement: 'linear-gradient(135deg, #4a4a4a 0%, #3a3a3a 100%)' },
                { pattern: /linear-gradient\([^)]*2563eb[^)]*\)/gi, replacement: 'linear-gradient(135deg, #4a4a4a 0%, #3a3a3a 100%)' },
                { pattern: /linear-gradient\([^)]*1e40af[^)]*\)/gi, replacement: 'linear-gradient(135deg, #4a4a4a 0%, #3a3a3a 100%)' },
                { pattern: /linear-gradient\([^)]*1d4ed8[^)]*\)/gi, replacement: 'linear-gradient(135deg, #4a4a4a 0%, #3a3a3a 100%)' }
            ];

            blueGradientPatterns.forEach(({ pattern, replacement }) => {
                if (pattern.test(newStyle)) {
                    newStyle = newStyle.replace(pattern, replacement);
                    modified = true;
                }
            });

            // Remplacer les couleurs bleues par des gris
            const blueColorPatterns = [
                { pattern: /background:\s*#3b82f6/gi, replacement: 'background: #404040' },
                { pattern: /background:\s*#2563eb/gi, replacement: 'background: #404040' },
                { pattern: /background:\s*#1e40af/gi, replacement: 'background: #404040' },
                { pattern: /background:\s*#1d4ed8/gi, replacement: 'background: #404040' },
                { pattern: /background:\s*#1976d2/gi, replacement: 'background: #404040' },
                { pattern: /background-color:\s*#3b82f6/gi, replacement: 'background-color: #404040' },
                { pattern: /background-color:\s*#2563eb/gi, replacement: 'background-color: #404040' },
                { pattern: /background-color:\s*#1e40af/gi, replacement: 'background-color: #404040' },
                { pattern: /background-color:\s*#1d4ed8/gi, replacement: 'background-color: #404040' },
                { pattern: /background-color:\s*#1976d2/gi, replacement: 'background-color: #404040' },
                { pattern: /border-color:\s*#3b82f6/gi, replacement: 'border-color: #6b7280' },
                { pattern: /border-color:\s*#2563eb/gi, replacement: 'border-color: #6b7280' },
                { pattern: /border-color:\s*#1e40af/gi, replacement: 'border-color: #6b7280' },
                { pattern: /border-color:\s*#1976d2/gi, replacement: 'border-color: #6b7280' },
                { pattern: /color:\s*#3b82f6/gi, replacement: 'color: #e0e0e0' },
                { pattern: /color:\s*#2563eb/gi, replacement: 'color: #e0e0e0' },
                { pattern: /color:\s*#1e40af/gi, replacement: 'color: #e0e0e0' },
                { pattern: /color:\s*#1976d2/gi, replacement: 'color: #e0e0e0' }
            ];
            
            // Remplacer les variables CSS dans les styles inline
            const cssVarPatterns = [
                { pattern: /var\(--primary\)/gi, replacement: '#404040' },
                { pattern: /var\(--primary-light\)/gi, replacement: '#505050' },
                { pattern: /var\(--primary-dark\)/gi, replacement: '#3a3a3a' },
                { pattern: /var\(--primary-blue\)/gi, replacement: '#404040' },
                { pattern: /var\(--primary-blue-light\)/gi, replacement: '#505050' },
                { pattern: /var\(--primary-blue-dark\)/gi, replacement: '#3a3a3a' },
                { pattern: /var\(--btn-primary\)/gi, replacement: '#404040' },
                { pattern: /var\(--btn-primary-hover\)/gi, replacement: '#505050' }
            ];

            cssVarPatterns.forEach(({ pattern, replacement }) => {
                if (pattern.test(newStyle)) {
                    newStyle = newStyle.replace(pattern, replacement);
                    modified = true;
                }
            });
            
            // Corriger les modal-body avec fond blanc ou gradient clair
            if (element.classList && element.classList.contains('modal-body')) {
                if (newStyle.includes('background') && 
                    (newStyle.includes('linear-gradient') || newStyle.includes('#fff') || newStyle.includes('white') || newStyle.includes('f8f9fa'))) {
                    newStyle = newStyle.replace(/background[^;]*/gi, 'background: #2d2d2d');
                    modified = true;
                }
            }
            
            // Corriger les modal-header avec gradients bleus
            if (element.classList && element.classList.contains('modal-header')) {
                if (newStyle.includes('background') && 
                    (newStyle.includes('linear-gradient') || newStyle.includes('3b82f6') || newStyle.includes('2563eb'))) {
                    newStyle = newStyle.replace(/background[^;]*/gi, 'background: #1f1f1f');
                    modified = true;
                }
            }

            blueColorPatterns.forEach(({ pattern, replacement }) => {
                if (pattern.test(newStyle)) {
                    newStyle = newStyle.replace(pattern, replacement);
                    modified = true;
                }
            });

            // Remplacer les couleurs orange par des gris
            const orangeColorPatterns = [
                { pattern: /background:\s*#ff6b35/gi, replacement: 'background: #404040' },
                { pattern: /background:\s*#f59e0b/gi, replacement: 'background: #404040' },
                { pattern: /background-color:\s*#ff6b35/gi, replacement: 'background-color: #404040' },
                { pattern: /background-color:\s*#f59e0b/gi, replacement: 'background-color: #404040' }
            ];
            
            orangeColorPatterns.forEach(({ pattern, replacement }) => {
                if (pattern.test(newStyle)) {
                    newStyle = newStyle.replace(pattern, replacement);
                    modified = true;
                }
            });
            
            // Remplacer les gradients bleus dans les boutons par des gris
            if ((element.classList && (element.classList.contains('btn-primary') || 
                element.classList.contains('btn-modern-primary') ||
                element.classList.contains('btn-outline-primary') ||
                element.classList.contains('btn-outline-secondary') ||
                element.classList.contains('btn-success') ||
                element.classList.contains('btn-warning'))) ||
                (element.tagName && element.tagName.toLowerCase() === 'button')) {
                
                // Remplacer les gradients bleus dans tous les boutons
                if (newStyle.includes('linear-gradient') && 
                    (newStyle.includes('3b82f6') || newStyle.includes('2563eb') || newStyle.includes('1e40af'))) {
                    newStyle = newStyle.replace(
                        /linear-gradient\([^)]*3b82f6[^)]*\)/gi,
                        'linear-gradient(135deg, #404040 0%, #505050 100%)'
                    );
                    newStyle = newStyle.replace(
                        /linear-gradient\([^)]*2563eb[^)]*\)/gi,
                        'linear-gradient(135deg, #404040 0%, #505050 100%)'
                    );
                    newStyle = newStyle.replace(
                        /linear-gradient\([^)]*1e40af[^)]*\)/gi,
                        'linear-gradient(135deg, #404040 0%, #505050 100%)'
                    );
                    modified = true;
                }
                
                // Remplacer les couleurs bleues solides dans les boutons
                if (newStyle.includes('3b82f6') || newStyle.includes('2563eb')) {
                    newStyle = newStyle.replace(/background:\s*#3b82f6/gi, 'background: #404040');
                    newStyle = newStyle.replace(/background:\s*#2563eb/gi, 'background: #404040');
                    newStyle = newStyle.replace(/background-color:\s*#3b82f6/gi, 'background-color: #404040');
                    newStyle = newStyle.replace(/background-color:\s*#2563eb/gi, 'background-color: #404040');
                    modified = true;
                }
                
                // Remplacer les couleurs orange/jaune dans les boutons warning
                if (element.classList && element.classList.contains('btn-warning')) {
                    if (newStyle.includes('f59e0b') || newStyle.includes('d97706') || newStyle.includes('orange')) {
                        newStyle = newStyle.replace(/background:\s*#f59e0b/gi, 'background: #404040');
                        newStyle = newStyle.replace(/background:\s*#d97706/gi, 'background: #404040');
                        newStyle = newStyle.replace(/background-color:\s*#f59e0b/gi, 'background-color: #404040');
                        newStyle = newStyle.replace(/background-color:\s*#d97706/gi, 'background-color: #404040');
                        modified = true;
                    }
                }
                
                // Remplacer les couleurs vertes dans les boutons success (garder légèrement différencié)
                if (element.classList && element.classList.contains('btn-success')) {
                    if (newStyle.includes('10b981') || newStyle.includes('059669')) {
                        newStyle = newStyle.replace(/background:\s*#10b981/gi, 'background: #404040');
                        newStyle = newStyle.replace(/background:\s*#059669/gi, 'background: #404040');
                        newStyle = newStyle.replace(/background-color:\s*#10b981/gi, 'background-color: #404040');
                        newStyle = newStyle.replace(/background-color:\s*#059669/gi, 'background-color: #404040');
                        modified = true;
                    }
                }
            }

            // Remplacer les couleurs de texte foncées par claires
            const darkTextPatterns = [
                { pattern: /color:\s*#111[^0-9a-f]/gi, replacement: 'color: #e0e0e0' },
                { pattern: /color:\s*#1e[^0-9a-f]/gi, replacement: 'color: #e0e0e0' },
                { pattern: /color:\s*#0f[^0-9a-f]/gi, replacement: 'color: #e0e0e0' }
            ];

            darkTextPatterns.forEach(({ pattern, replacement }) => {
                if (pattern.test(newStyle)) {
                    newStyle = newStyle.replace(pattern, replacement);
                    modified = true;
                }
            });

            if (modified) {
                element.setAttribute('style', newStyle);
            }
        };

        // Chercher tous les éléments avec attribut style
        const allElements = document.querySelectorAll('[style]');
        allElements.forEach(fixElement);

        // Observer les changements DOM pour corriger les nouveaux éléments
        if (!this.styleObserver) {
            this.styleObserver = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) { // Element node
                            if (node.hasAttribute('style')) {
                                fixElement(node);
                            }
                            // Vérifier aussi les enfants
                            const childrenWithStyle = node.querySelectorAll && node.querySelectorAll('[style]');
                            if (childrenWithStyle) {
                                childrenWithStyle.forEach(fixElement);
                            }
                        }
                    });
                });
            });

            this.styleObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }
}

// Créer une instance globale
const appearanceManager = new AppearanceManager();

// Exposer globalement pour utilisation dans d'autres scripts
window.AppearanceManager = AppearanceManager;
window.appearanceManager = appearanceManager;

