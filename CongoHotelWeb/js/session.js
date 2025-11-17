// session.js : gestion centralisée de la session utilisateur sur toutes les pages (sauf index.html)

document.addEventListener('DOMContentLoaded', function() {
    // 1. Vérifier la session utilisateur
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    if (!user.idUtilisateur && !user.IdUtilisateur) {
        window.location.href = '../index.html';
        return;
    }

    // 2. Affichage dynamique des infos utilisateur (nom complet, rôle, site)
    const prenom = user.prenomUtilisateur || user.PrenomUtilisateur || '';
    const nom = user.nomUtilisateur || user.NomUtilisateur || '';
    const userRole = user.nomRole || user.NomRole || '';
    const userSite = user.nomSite || user.NomSite || '';
    const userInfo = document.getElementById('user-info');
    if (userInfo) {
        userInfo.textContent = `${prenom} ${nom} (${userRole})`;
    }

    // 3. Affichage dynamique du nom du site/hôtel dans le sidebar
    const siteTitle = document.querySelector('h4.text-white.mt-2');
    if (siteTitle && userSite) {
        siteTitle.textContent = userSite;
    }

    // 4. Gestion du bouton de déconnexion
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            const userId = user.idUtilisateur || user.IdUtilisateur;
            if (userId) {
                try {
                    await apiCall(`/api/Utilisateurs/logout/${userId}`, { method: 'POST' });
                } catch (error) {
                    console.error('Erreur lors de la déconnexion côté serveur:', error);
                }
            }
            sessionStorage.removeItem('user');
            window.location.href = '../index.html';
        });
    }
}); 