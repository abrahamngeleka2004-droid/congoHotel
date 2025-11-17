#!/usr/bin/env node
// Script pour ajouter le mode sombre à toutes les pages HTML

const fs = require('fs');
const path = require('path');

// Fonction pour ajouter le mode sombre à une page HTML
function addDarkModeToPage(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Vérifier si le mode sombre est déjà ajouté
        if (content.includes('dark-mode.css') || content.includes('dark-mode-manager.js')) {
            console.log(`✅ Mode sombre déjà présent dans: ${filePath}`);
            return;
        }
        
        // Ajouter le CSS du mode sombre après modern-dashboard.css
        if (content.includes('modern-dashboard.css')) {
            content = content.replace(
                '<link rel="stylesheet" href="../css/modern-dashboard.css">',
                '<link rel="stylesheet" href="../css/modern-dashboard.css">\n    <!-- Dark Mode CSS -->\n    <link rel="stylesheet" href="../css/dark-mode.css">'
            );
        }
        
        // Ajouter le JavaScript du mode sombre après session-manager.js
        if (content.includes('session-manager.js')) {
            content = content.replace(
                '<script src="../js/session-manager.js"></script>',
                '<script src="../js/session-manager.js"></script>\n    <script src="../js/dark-mode-manager.js"></script>'
            );
        }
        
        // Écrire le fichier modifié
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`🌙 Mode sombre ajouté à: ${filePath}`);
        
    } catch (error) {
        console.error(`❌ Erreur lors de la modification de ${filePath}:`, error.message);
    }
}

// Fonction pour parcourir récursivement les dossiers
function scanDirectory(dirPath) {
    const items = fs.readdirSync(dirPath);
    
    items.forEach(item => {
        const fullPath = path.join(dirPath, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            // Ignorer certains dossiers
            if (!['node_modules', '.git', 'css', 'js', 'img', 'docs', 'tests', 'scripts'].includes(item)) {
                scanDirectory(fullPath);
            }
        } else if (stat.isFile() && item.endsWith('.html')) {
            addDarkModeToPage(fullPath);
        }
    });
}

// Fonction principale
function main() {
    console.log('🌙 Ajout du mode sombre à toutes les pages HTML...\n');
    
    const pagesDir = path.join(__dirname, 'pages');
    const rootDir = __dirname;
    
    // Traiter les fichiers HTML dans le dossier pages
    if (fs.existsSync(pagesDir)) {
        console.log('📁 Traitement du dossier pages/');
        scanDirectory(pagesDir);
    }
    
    // Traiter les fichiers HTML à la racine
    console.log('\n📁 Traitement des fichiers à la racine');
    const rootFiles = fs.readdirSync(rootDir);
    rootFiles.forEach(file => {
        if (file.endsWith('.html') && file !== 'index.html') {
            addDarkModeToPage(path.join(rootDir, file));
        }
    });
    
    console.log('\n✅ Ajout du mode sombre terminé !');
    console.log('\n📋 Instructions:');
    console.log('1. Ouvrez n\'importe quelle page du système');
    console.log('2. Allez dans Paramètres');
    console.log('3. Activez le "Mode sombre"');
    console.log('4. Le mode sombre sera synchronisé sur toutes les pages !');
}

// Exécuter le script
if (require.main === module) {
    main();
}

module.exports = { addDarkModeToPage, scanDirectory };










