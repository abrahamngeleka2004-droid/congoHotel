document.addEventListener('DOMContentLoaded', function() {
    // Initialiser window.userSiteId depuis la session si nécessaire
    if (!window.userSiteId) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.userSiteId = user.idSite || user.IdSite;
    }

    const formUtilisateur = document.getElementById('form-utilisateur');
    const tableUtilisateurs = document.getElementById('table-utilisateurs');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const roleFilter = document.getElementById('roleFilter');
    const siteFilter = document.getElementById('siteFilter');
    
    // Stockage des données pour le filtrage
    let allUtilisateurs = [];
    let allRoles = [];
    let allSites = [];

    // Fonction utilitaire pour construire l'endpoint USERS avec l'idSite
    function buildUsersEndpoint(suffix = '') {
        // Utiliser l'endpoint simple pour récupérer tous les utilisateurs
        const baseEndpoint = API_CONFIG.ENDPOINTS.USERS;
        return suffix ? `${baseEndpoint}/${suffix}` : baseEndpoint;
    }

    // Vérifier l'authentification
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    if (!user.idUtilisateur && !user.IdUtilisateur) {
        window.location.href = '../index.html';
        return;
    }

    // Afficher les infos utilisateur dans le nouveau design
    if (user && (user.nomUtilisateur || user.NomUtilisateur)) {
        const prenom = user.prenomUtilisateur || user.PrenomUtilisateur || '';
        const nom = user.nomUtilisateur || user.NomUtilisateur || '';
        const userRole = user.nomRole || user.NomRole || '';
        
        // Nouveau design avec user-name et user-role séparés
        const userNameElement = document.getElementById('user-name');
        const userRoleElement = document.getElementById('user-role');
        const userAvatarElement = document.getElementById('user-avatar');
        
        if (userNameElement) {
            userNameElement.textContent = `${prenom} ${nom}`;
        }
        
        if (userRoleElement) {
            userRoleElement.textContent = userRole;
        }
        
        if (userAvatarElement) {
            const initiales = (prenom[0] || '') + (nom[0] || '');
            userAvatarElement.textContent = initiales.toUpperCase();
        }
        
        console.log('✅ Infos utilisateur affichées:', `${prenom} ${nom} (${userRole})`);
    }

    // Affichage dynamique du nom du site/hôtel dans le sidebar
    const siteName = user.nomSite || user.NomSite || '';
    const siteTitle = document.querySelector('.sidebar-header h4');
    if (siteTitle && siteName) {
        // On garde "Congo Hotel" comme titre, pas besoin de le changer
        console.log('🏨 Site:', siteName);
    }

    // Déconnexion
    document.getElementById('logout-btn').addEventListener('click', async function() {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        const userId = user.idUtilisateur || user.IdUtilisateur;
        if (userId) {
            try {
                await apiCall(`/api/Utilisateurs/logout/${userId}`, {
                    method: 'POST',
                });
            } catch (error) {
                console.error('Erreur lors de la déconnexion côté serveur:', error);
                // Optionnel: afficher un message à l'utilisateur
            }
        }
        sessionStorage.removeItem('user');
        window.location.href = '../index.html';
    });

    // Charger les utilisateurs depuis l'API
    async function loadUtilisateurs() {
        console.log('🚀 ========== DÉBUT CHARGEMENT UTILISATEURS ==========');
        
        const errorMessage = document.getElementById('error-message');
        const errorText = document.getElementById('error-text');
        const loadingIndicator = document.getElementById('loading-indicator');
        
        try {
            console.log('📡 Chargement des utilisateurs depuis l\'API...');
            console.log('🔍 Éléments UI:', {
                errorMessage: errorMessage ? '✅' : '❌',
                errorText: errorText ? '✅' : '❌',
                loadingIndicator: loadingIndicator ? '✅' : '❌'
            });
            
            // Afficher l'indicateur de chargement
            if (loadingIndicator) {
                loadingIndicator.style.display = 'block';
                console.log('✅ Indicateur de chargement affiché');
            }
            if (errorMessage) errorMessage.style.display = 'none';
            
            const endpoint = buildUsersEndpoint();
            console.log('📍 Endpoint:', endpoint);
            
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            console.log('✅ Utilisateurs reçus:', response);
            console.log('📊 Type de réponse:', Array.isArray(response) ? 'Tableau' : 'Objet');
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let utilisateurs = response;
            if (response && !Array.isArray(response)) {
                console.log('🔄 Conversion objet → tableau');
                utilisateurs = [response];
            }
            
            console.log(`📦 Nombre d'utilisateurs à afficher: ${utilisateurs.length}`);
            
            // Stocker toutes les données pour le filtrage
            allUtilisateurs = utilisateurs;
            
            // Masquer l'indicateur de chargement
            if (loadingIndicator) {
                loadingIndicator.style.display = 'none';
                console.log('✅ Indicateur de chargement masqué');
            }
            
            console.log('🎨 Appel de renderUtilisateurs...');
            renderUtilisateurs(utilisateurs);
            console.log('✅ renderUtilisateurs terminé');
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement des utilisateurs:', error);
            console.log('🔄 Activation du mode fallback...');
            
            // Masquer l'indicateur de chargement
            if (loadingIndicator) {
                loadingIndicator.style.display = 'none';
                console.log('✅ Indicateur masqué');
            }
            
            // Afficher le message d'erreur
            if (errorMessage && errorText) {
                errorText.textContent = 'Impossible de charger les utilisateurs depuis le serveur. Affichage des données locales.';
                errorMessage.style.display = 'block';
                console.log('⚠️ Message d\'erreur affiché');
            }
            
            // Afficher un tableau vide si l'API n'est pas disponible
            console.log('⚠️ Impossible de charger les utilisateurs depuis l\'API');
            allUtilisateurs = [];
            renderUtilisateurs([]);
            console.log('✅ Tableau vide affiché (attente de connexion au backend)');
        }
        
        console.log('🏁 ========== FIN CHARGEMENT UTILISATEURS ==========');
    }

    function getLocalUtilisateurs() {
        return JSON.parse(localStorage.getItem('utilisateurs') || '[]');
    }
    
    function saveLocalUtilisateurs(utilisateurs) {
        localStorage.setItem('utilisateurs', JSON.stringify(utilisateurs));
    }

    // Charger les rôles depuis l'API
    async function loadRoles() {
        try {
            console.log('Chargement des rôles depuis l\'API...');
            const roles = await apiCall(API_CONFIG.ENDPOINTS.ROLES, {
                method: 'GET'
            });
            console.log('Rôles reçus:', roles);
            console.log('Type de données reçues:', typeof roles);
            console.log('Est-ce un tableau?', Array.isArray(roles));
            allRoles = roles; // Stocker pour le filtrage
            populateRolesDropdown(roles);
            populateRoleFilter(roles);
        } catch (error) {
            console.error('Erreur lors du chargement des rôles:', error);
            // Fallback vers des rôles par défaut si l'API n'est pas accessible
            const defaultRoles = [
                { idRole: 1, nomRole: 'Administrateur' },
                { idRole: 2, nomRole: 'Manager' },
                { idRole: 3, nomRole: 'Réceptionniste' },
                { idRole: 4, nomRole: 'Caissier' },
                { idRole: 5, nomRole: 'Admin' }
            ];
            allRoles = defaultRoles;
            populateRolesDropdown(defaultRoles);
            populateRoleFilter(defaultRoles);
        }
    }
    
    // Remplir la liste déroulante des rôles
    function populateRolesDropdown(roles) {
        const roleSelect = document.getElementById('idRole');
        console.log('Élément select trouvé:', roleSelect);
        if (!roleSelect) {
            console.error('Élément select avec id "idRole" non trouvé');
            return;
        }
        
        // Garder l'option par défaut
        roleSelect.innerHTML = '<option value="" disabled selected>Sélectionner le rôle</option>';
        
        if (roles && roles.length > 0) {
            roles.forEach(role => {
                const option = document.createElement('option');
                option.value = role.idRole || role.IdRole;
                // Gérer les différents formats de nom de rôle
                option.textContent = role.nomRole || role.NomRole || role.nom || role.Nom;
                roleSelect.appendChild(option);
            });
            console.log(`${roles.length} rôles chargés avec succès`);
            console.log('Rôles disponibles:', roles.map(r => ({ id: r.idRole || r.IdRole, nom: r.nomRole || r.NomRole || r.nom || r.Nom })));
        } else {
            console.warn('Aucun rôle reçu de l\'API');
        }
    }
    
    // Fonction pour recharger les rôles (utile en cas d'erreur)
    function reloadRoles() {
        console.log('Rechargement des rôles...');
        loadRoles();
    }
    
    // Charger les sites depuis l'API
    async function loadSites() {
        try {
            console.log('Chargement des sites depuis l\'API...');
            const sites = await apiCall(API_CONFIG.ENDPOINTS.SITES, {
                method: 'GET'
            });
            console.log('Sites reçus:', sites);
            console.log('Type de données reçues:', typeof sites);
            console.log('Est-ce un tableau?', Array.isArray(sites));
            allSites = sites; // Stocker pour le filtrage
            populateSitesDropdown(sites);
            populateSiteFilter(sites);
        } catch (error) {
            console.error('Erreur lors du chargement des sites:', error);
            // Fallback vers des sites par défaut si l'API n'est pas accessible
            const defaultSites = [
                { idSite: 1, nomSite: 'KM LIMETE' },
                { idSite: 2, nomSite: 'Site 2' },
                { idSite: 3, nomSite: 'Site 3' }
            ];
            allSites = defaultSites;
            populateSitesDropdown(defaultSites);
            populateSiteFilter(defaultSites);
        }
    }
    
    // Remplir la liste déroulante des sites
    function populateSitesDropdown(sites) {
        const siteSelect = document.getElementById('idSite');
        console.log('Élément select site trouvé:', siteSelect);
        if (!siteSelect) {
            console.error('Élément select avec id "idSite" non trouvé');
            return;
        }
        
        // Garder l'option par défaut
        siteSelect.innerHTML = '<option value="" disabled selected>Sélectionner le site</option>';
        
        if (sites && sites.length > 0) {
            sites.forEach(site => {
                const option = document.createElement('option');
                option.value = site.idSite || site.IdSite;
                // Gérer les différents formats de nom de site
                option.textContent = site.nomSite || site.NomSite || site.nom || site.Nom;
                siteSelect.appendChild(option);
            });
            console.log(`${sites.length} sites chargés avec succès`);
            console.log('Sites disponibles:', sites.map(s => ({ id: s.idSite || s.IdSite, nom: s.nomSite || s.NomSite || s.nom || s.Nom })));
        } else {
            console.warn('Aucun site reçu de l\'API');
        }
    }
    
    // Fonction pour recharger les sites (utile en cas d'erreur)
    function reloadSites() {
        console.log('Rechargement des sites...');
        loadSites();
    }

    // Remplir le filtre des rôles
    function populateRoleFilter(roles) {
        if (roleFilter) {
            roleFilter.innerHTML = '<option value="">Rôle</option>';
            if (roles && roles.length > 0) {
                roles.forEach(role => {
                    const option = document.createElement('option');
                    option.value = role.idRole || role.IdRole;
                    option.textContent = role.nomRole || role.NomRole || role.nom || role.Nom;
                    roleFilter.appendChild(option);
                });
            }
        }
    }
    
    // Remplir le filtre des sites
    function populateSiteFilter(sites) {
        if (siteFilter) {
            siteFilter.innerHTML = '<option value="">Site de travail</option>';
            if (sites && sites.length > 0) {
                sites.forEach(site => {
                    const option = document.createElement('option');
                    option.value = site.idSite || site.IdSite;
                    option.textContent = site.nomSite || site.NomSite;
                    siteFilter.appendChild(option);
                });
            }
        }
    }

    let currentPageUtilisateurs = 1;
    const rowsPerPageUtilisateurs = 15;

    function renderUtilisateurs(utilisateurs, page = 1) {
        console.log('🔧 renderUtilisateurs - Début', utilisateurs ? `${utilisateurs.length} utilisateurs` : 'aucune donnée');
        
        if (!tableUtilisateurs) {
            console.error('❌ tableUtilisateurs non trouvé');
            return;
        }
        
        const tbody = tableUtilisateurs.querySelector('tbody');
        if (!tbody) {
            console.error('❌ tbody non trouvé');
            return;
        }
        
        console.log('✅ tbody trouvé, nettoyage en cours...');
        tbody.innerHTML = ''; // Vider le spinner
        
        // Vérifier si on a des utilisateurs
        if (!utilisateurs || utilisateurs.length === 0) {
            console.warn('⚠️ Aucun utilisateur à afficher');
            tbody.innerHTML = '<tr><td colspan="12" class="text-center py-4 text-muted"><i class="fas fa-users fa-3x mb-3 d-block"></i>Aucun utilisateur trouvé</td></tr>';
            return;
        }
        
        console.log(`✅ ${utilisateurs.length} utilisateur(s) trouvé(s), calcul de la pagination...`);
        
        // Pagination
        const totalRows = utilisateurs.length;
        const totalPages = Math.ceil(totalRows / rowsPerPageUtilisateurs);
        currentPageUtilisateurs = Math.max(1, Math.min(page, totalPages));
        const start = (currentPageUtilisateurs - 1) * rowsPerPageUtilisateurs;
        const end = start + rowsPerPageUtilisateurs;
        const pageUtilisateurs = utilisateurs.slice(start, end);
        
        console.log(`📄 Page ${currentPageUtilisateurs}/${totalPages} - Affichage de ${pageUtilisateurs.length} utilisateur(s)`);
        
        pageUtilisateurs.forEach((utilisateur, index) => {
            const tr = document.createElement('tr');
            
            // Formatage de la date
            const dateNaissance = utilisateur.dateNaissanceUtilisateur ? 
                new Date(utilisateur.dateNaissanceUtilisateur).toLocaleDateString('fr-FR') : 
                'Non spécifiée';
            
            // Vérifier si c'est l'utilisateur connecté pour la sécurité
            const currentUser = JSON.parse(sessionStorage.getItem('user') || '{}');
            const currentUserId = currentUser.idUtilisateur || currentUser.IdUtilisateur;
            const isCurrentUser = currentUserId && parseInt(utilisateur.idUtilisateur || utilisateur.IdUtilisateur) === parseInt(currentUserId);
            
            const deleteButtonDisabled = isCurrentUser ? 'disabled' : '';
            const deleteButtonClass = isCurrentUser ? 'btn-secondary' : 'btn-outline-danger';
            const deleteButtonTitle = isCurrentUser ? 'Vous ne pouvez pas supprimer votre propre compte' : 'Supprimer';
            
            // Formater les données
            const nom = (utilisateur.nomUtilisateur || utilisateur.NomUtilisateur || 'N/A').toUpperCase();
            const postnom = utilisateur.postNomUtilisateur || utilisateur.PostNomUtilisateur || '-';
            const prenom = utilisateur.prenomUtilisateur || utilisateur.PrenomUtilisateur || 'N/A';
            const sexe = utilisateur.sexeUtilisateur || utilisateur.SexeUtilisateur || '-';
            const telephone = utilisateur.numeroTelephoneUtilisateur || utilisateur.NumeroTelephoneUtilisateur || '-';
            const login = utilisateur.loginUtilisateur || utilisateur.LoginUtilisateur || 'N/A';
            const role = utilisateur.nomRole || utilisateur.NomRole || 'N/A';
            const site = utilisateur.nomSite || utilisateur.NomSite || 'N/A';
            const statut = utilisateur.statutUtilisateur || utilisateur.StatutUtilisateur || 'Actif';
            
            // Générer les initiales pour le placeholder
            const initiales = (prenom[0] || '') + (nom[0] || '');
            
            tr.innerHTML = `
                <td class="user-photo-cell">
                    ${utilisateur.photoUtilisateur ? 
                        `<img src="${utilisateur.photoUtilisateur.startsWith('data:') ? utilisateur.photoUtilisateur : 'data:image/jpeg;base64,' + utilisateur.photoUtilisateur}" alt="Photo" class="user-avatar-table">` : 
                        `<div class="user-placeholder">${initiales.toUpperCase()}</div>`
                    }
                </td>
                <td><strong>${nom}</strong></td>
                <td>${postnom}</td>
                <td>${prenom}</td>
                <td><span class="text-center d-block">${sexe}</span></td>
                <td><span class="text-muted">${dateNaissance}</span></td>
                <td><span class="text-muted">${telephone}</span></td>
                <td><code>${login}</code></td>
                <td><span class="badge bg-primary">${role}</span></td>
                <td><span class="fw-semibold text-secondary">${site}</span></td>
                <td><span class="badge ${statut === 'Actif' ? 'bg-success' : 'bg-danger'}">${statut}</span></td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-utilisateur' 
                                data-id='${utilisateur.idUtilisateur || utilisateur.IdUtilisateur}' 
                                title='Modifier cet utilisateur'>
                            <i class='fas fa-edit'></i>
                        </button>
                        <button class='btn btn-sm ${deleteButtonClass} btn-supprimer-utilisateur' 
                                data-id='${utilisateur.idUtilisateur || utilisateur.IdUtilisateur}' 
                                title='${deleteButtonTitle}' 
                                ${deleteButtonDisabled}>
                            <i class='fas fa-trash'></i>
                        </button>
                        <button class='btn btn-sm btn-outline-warning btn-deconnecter-utilisateur' 
                                data-id='${utilisateur.idUtilisateur || utilisateur.IdUtilisateur}' 
                                title='Forcer la déconnexion de cet utilisateur'>
                            <i class='fas fa-sign-out-alt'></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
            console.log(`  ✅ Ligne ${index + 1} ajoutée : ${utilisateur.nomUtilisateur || utilisateur.NomUtilisateur}`);
        });
        
        console.log(`🎉 ${pageUtilisateurs.length} ligne(s) ajoutée(s) au tableau avec succès !`);
        
        // Suppression
        tbody.querySelectorAll('.btn-supprimer-utilisateur').forEach(btn => {
            btn.addEventListener('click', async function() {
                const id = this.getAttribute('data-id');
                
                // Récupérer l'ID de l'utilisateur connecté pour la sécurité
                const currentUser = JSON.parse(sessionStorage.getItem('user') || '{}');
                const currentUserId = currentUser.idUtilisateur || currentUser.IdUtilisateur;
                
                // Vérifier si l'utilisateur essaie de se supprimer lui-même
                if (currentUserId && parseInt(id) === parseInt(currentUserId)) {
                    showNotification('❌ Vous ne pouvez pas supprimer votre propre compte !\n\nCette action est interdite pour des raisons de sécurité.', 'danger');
                    return;
                }
                
                // Demander confirmation avec plus de détails
                const utilisateurToDelete = utilisateurs.find(u => (u.idUtilisateur || u.IdUtilisateur) == id);
                const nomUtilisateur = utilisateurToDelete ? 
                    `${utilisateurToDelete.nomUtilisateur || utilisateurToDelete.NomUtilisateur} ${utilisateurToDelete.prenomUtilisateur || utilisateurToDelete.PrenomUtilisateur}` : 
                    'cet utilisateur';
                
                if (confirm(`⚠️ Êtes-vous sûr de vouloir supprimer ${nomUtilisateur} ?\n\nCette action est irréversible et supprimera définitivement l'utilisateur.`)) {
                    try {
                        console.log(`Suppression de l'utilisateur ID: ${id}`);
                        const deleteEndpoint = `${API_CONFIG.ENDPOINTS.USERS}/${id}`;
                        const result = await apiCall(deleteEndpoint, {
                            method: 'DELETE'
                        });
                        console.log('✅ Utilisateur supprimé avec succès:', result);
                        showNotification(`✅ L'utilisateur ${nomUtilisateur} a été supprimé avec succès.`, 'success');
                        loadUtilisateurs(); // Recharger la liste
                    } catch (error) {
                        console.error('❌ Erreur lors de la suppression:', error);
                        
                        // Messages d'erreur spécifiques
                        let errorMessage = 'Erreur lors de la suppression de l\'utilisateur';
                        if (error.message.includes('HTTP 404')) {
                            errorMessage = 'Utilisateur non trouvé. Il a peut-être déjà été supprimé.';
                        } else if (error.message.includes('HTTP 403')) {
                            errorMessage = 'Vous n\'avez pas les permissions pour supprimer cet utilisateur.';
                        } else if (error.message.includes('HTTP 500')) {
                            errorMessage = 'Erreur serveur. L\'utilisateur ne peut pas être supprimé pour le moment.';
                        } else if (error.message.includes('JSON.parse')) {
                            // Ignorer les erreurs de parsing JSON pour les suppressions
                            console.log('✅ Suppression réussie (erreur JSON ignorée)');
                            showNotification(`✅ L'utilisateur ${nomUtilisateur} a été supprimé avec succès.`, 'success');
                            loadUtilisateurs(); // Recharger la liste
                            return;
                        }
                        
                        showNotification(`❌ ${errorMessage}`, 'danger');
                    }
                }
            });
        });
        
        // Modification
        tbody.querySelectorAll('.btn-modifier-utilisateur').forEach(btn => {
            btn.addEventListener('click', async function() {
                const id = this.getAttribute('data-id');
                try {
                    const endpoint = buildUsersEndpoint(id);
                    const utilisateur = await apiCall(endpoint, {
                        method: 'GET'
                    });
                    
                    // Remplir le formulaire avec les données
                    document.getElementById('nom').value = utilisateur.nomUtilisateur || '';
                    document.getElementById('postnom').value = utilisateur.postNomUtilisateur || '';
                    document.getElementById('prenom').value = utilisateur.prenomUtilisateur || '';
                    document.getElementById('sexe').value = utilisateur.sexeUtilisateur || '';
                    document.getElementById('dateNaissance').value = utilisateur.dateNaissanceUtilisateur ? utilisateur.dateNaissanceUtilisateur.split('T')[0] : '';
                    document.getElementById('numeroTelephone').value = utilisateur.numeroTelephoneUtilisateur || '';
                    document.getElementById('email').value = utilisateur.emailUtilisateur || '';
                    document.getElementById('login').value = utilisateur.loginUtilisateur || '';
                    document.getElementById('province').value = utilisateur.provinceUtilisateur || '';
                    document.getElementById('ville').value = utilisateur.villeUtilisateur || '';
                    document.getElementById('commune').value = utilisateur.communeUtilisateur || '';
                    document.getElementById('quartier').value = utilisateur.quartierUtilisateur || '';
                    document.getElementById('avenue').value = utilisateur.avenueUtilisateur || '';
                    document.getElementById('numero').value = utilisateur.numeroUtilisateur || '';
                    document.getElementById('idRole').value = utilisateur.idRole || '';
                    document.getElementById('idSite').value = utilisateur.idSite || '';
                    document.getElementById('statut').value = utilisateur.statutUtilisateur || 'Actif';
                    
                    // Gestion de la photo
                    if (utilisateur.photoUtilisateur) {
                        const photoUrl = utilisateur.photoUtilisateur.startsWith('data:') ? 
                            utilisateur.photoUtilisateur : 
                            'data:image/jpeg;base64,' + utilisateur.photoUtilisateur;
                        updatePhotoPreview(photoUrl);
                        capturedPhoto = utilisateur.photoUtilisateur; // Garder le format original pour l'envoi
                    } else {
                        updatePhotoPreview(null);
                        capturedPhoto = null;
                    }
                    
                    formUtilisateur.setAttribute('data-edit-id', id);
                    
                    // Changer le titre du modal
                    document.getElementById('modalUtilisateurLabel').textContent = 'Modifier un utilisateur';
                    
                    const modal = new bootstrap.Modal(document.getElementById('modalUtilisateur'));
                    modal.show();
                } catch (error) {
                    console.error('Erreur lors du chargement de l\'utilisateur:', error);
                    showNotification('Erreur lors du chargement des données de l\'utilisateur', 'danger');
                }
            });
        });
        
        // Déconnexion
        tbody.querySelectorAll('.btn-deconnecter-utilisateur').forEach(btn => {
            btn.addEventListener('click', async function() {
                const id = this.getAttribute('data-id');
                
                // Récupérer l'ID de l'utilisateur connecté pour la sécurité
                const currentUser = JSON.parse(sessionStorage.getItem('user') || '{}');
                const currentUserId = currentUser.idUtilisateur || currentUser.IdUtilisateur;
                
                // Vérifier si l'utilisateur essaie de se déconnecter lui-même
                if (currentUserId && parseInt(id) === parseInt(currentUserId)) {
                    showNotification('❌ Vous ne pouvez pas vous déconnecter vous-même depuis cette interface !\n\nUtilisez le bouton "Déconnexion" dans l\'en-tête pour vous déconnecter.', 'warning');
                    return;
                }
                
                // Demander confirmation
                const utilisateurToLogout = utilisateurs.find(u => (u.idUtilisateur || u.IdUtilisateur) == id);
                const nomUtilisateur = utilisateurToLogout ? 
                    `${utilisateurToLogout.nomUtilisateur || utilisateurToLogout.NomUtilisateur} ${utilisateurToLogout.prenomUtilisateur || utilisateurToLogout.PrenomUtilisateur}` : 
                    'cet utilisateur';
                
                if (confirm(`⚠️ Êtes-vous sûr de vouloir déconnecter ${nomUtilisateur} ?\n\nCette action forcera la déconnexion de l'utilisateur s'il est actuellement connecté.`)) {
                    try {
                        console.log(`Déconnexion de l'utilisateur ID: ${id}`);
                        const logoutEndpoint = API_CONFIG.ENDPOINTS.LOGOUT.replace('{id}', id);
                        const result = await apiCall(logoutEndpoint, {
                            method: 'POST'
                        });
                        console.log('✅ Utilisateur déconnecté avec succès:', result);
                        showNotification(`✅ L'utilisateur ${nomUtilisateur} a été déconnecté avec succès.`, 'success');
                        loadUtilisateurs(); // Recharger la liste
                    } catch (error) {
                        console.error('❌ Erreur lors de la déconnexion:', error);
                        
                        // Messages d'erreur spécifiques
                        let errorMessage = 'Erreur lors de la déconnexion de l\'utilisateur';
                        if (error.message.includes('HTTP 404')) {
                            errorMessage = 'Utilisateur non trouvé.';
                        } else if (error.message.includes('HTTP 403')) {
                            errorMessage = 'Vous n\'avez pas les permissions pour déconnecter cet utilisateur.';
                        } else if (error.message.includes('HTTP 500')) {
                            errorMessage = 'Erreur serveur. La déconnexion ne peut pas être effectuée pour le moment.';
                        } else if (error.message.includes('JSON.parse')) {
                            // Ignorer les erreurs de parsing JSON pour les déconnexions
                            console.log('✅ Déconnexion réussie (erreur JSON ignorée)');
                            showNotification(`✅ L'utilisateur ${nomUtilisateur} a été déconnecté avec succès.`, 'success');
                            loadUtilisateurs(); // Recharger la liste
                            return;
                        }
                        
                        showNotification(`❌ ${errorMessage}`, 'danger');
                    }
                }
            });
        });

        // Pagination controls
        let paginationDiv = document.getElementById('pagination-utilisateurs');
        if (!paginationDiv) {
            paginationDiv = document.createElement('div');
            paginationDiv.id = 'pagination-utilisateurs';
            paginationDiv.className = 'd-flex justify-content-center align-items-center mt-3';
            tableUtilisateurs.parentNode.appendChild(paginationDiv);
        }
        paginationDiv.innerHTML = '';
        if (totalPages > 1) {
            const prevBtn = document.createElement('button');
            prevBtn.textContent = 'Précédent';
            prevBtn.className = 'btn btn-outline-secondary btn-sm me-2';
            prevBtn.disabled = currentPageUtilisateurs === 1;
            prevBtn.onclick = () => renderUtilisateurs(utilisateurs, currentPageUtilisateurs - 1);
            paginationDiv.appendChild(prevBtn);
            const pageInfo = document.createElement('span');
            pageInfo.textContent = `Page ${currentPageUtilisateurs} / ${totalPages}`;
            pageInfo.className = 'mx-2';
            paginationDiv.appendChild(pageInfo);
            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Suivant';
            nextBtn.className = 'btn btn-outline-secondary btn-sm ms-2';
            nextBtn.disabled = currentPageUtilisateurs === totalPages;
            nextBtn.onclick = () => renderUtilisateurs(utilisateurs, currentPageUtilisateurs + 1);
            paginationDiv.appendChild(nextBtn);
        }
    }

    // Fonction pour formater l'adresse dans le tableau
    function formatAdresse(utilisateur) {
        const parts = [];
        if (utilisateur.provinceUtilisateur) parts.push(utilisateur.provinceUtilisateur);
        if (utilisateur.villeUtilisateur) parts.push(utilisateur.villeUtilisateur);
        if (utilisateur.communeUtilisateur) parts.push(utilisateur.communeUtilisateur);
        if (utilisateur.quartierUtilisateur) parts.push(utilisateur.quartierUtilisateur);
        if (utilisateur.avenueUtilisateur) parts.push(utilisateur.avenueUtilisateur);
        if (utilisateur.numeroUtilisateur) parts.push(utilisateur.numeroUtilisateur);
        
        return parts.length > 0 ? parts.join(', ') : 'N/A';
    }
    
    // Fonction de recherche et filtrage
    function filterUtilisateurs() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedRole = roleFilter.value;
        const selectedSite = siteFilter.value;
        
        if (allUtilisateurs.length === 0) {
            return;
        }
        
        let filteredUtilisateurs = allUtilisateurs.filter(utilisateur => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                (utilisateur.nomUtilisateur && utilisateur.nomUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.postnomUtilisateur && utilisateur.postnomUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.prenomUtilisateur && utilisateur.prenomUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.sexeUtilisateur && utilisateur.sexeUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.numeroTelephoneUtilisateur && utilisateur.numeroTelephoneUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.emailUtilisateur && utilisateur.emailUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.loginUtilisateur && utilisateur.loginUtilisateur.toLowerCase().includes(searchTerm)) ||
                (utilisateur.nomRole && utilisateur.nomRole.toLowerCase().includes(searchTerm)) ||
                (utilisateur.nomSite && utilisateur.nomSite.toLowerCase().includes(searchTerm)) ||
                (utilisateur.statutUtilisateur && utilisateur.statutUtilisateur.toLowerCase().includes(searchTerm));
            
            // Filtre par rôle
            const matchesRole = !selectedRole || (utilisateur.idRole && utilisateur.idRole.toString() === selectedRole);
            
            // Filtre par site
            const matchesSite = !selectedSite || (utilisateur.idSite && utilisateur.idSite.toString() === selectedSite);
            
            return matchesSearch && matchesRole && matchesSite;
        });
        
        // Utiliser une fonction de rendu spécifique pour les données filtrées
        renderFilteredUtilisateurs(filteredUtilisateurs);
    }
    
    // Fonction pour rendre les utilisateurs filtrés
    function renderFilteredUtilisateurs(utilisateurs) {
        if (!tableUtilisateurs) return;
        
        const tbody = tableUtilisateurs.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (utilisateurs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="13" class="text-center text-muted">Aucun utilisateur trouvé</td></tr>';
            return;
        }
        
        utilisateurs.forEach((utilisateur, index) => {
            const tr = document.createElement('tr');
            
            // Générer les initiales pour le placeholder
            const nom = utilisateur.nomUtilisateur || utilisateur.NomUtilisateur || '';
            const prenom = utilisateur.prenomUtilisateur || utilisateur.PrenomUtilisateur || '';
            const initiales = (prenom[0] || '') + (nom[0] || '');
            
            const photoCell = utilisateur.photoUtilisateur ? 
                `<img src="${utilisateur.photoUtilisateur.startsWith('data:') ? utilisateur.photoUtilisateur : 'data:image/jpeg;base64,' + utilisateur.photoUtilisateur}" alt="Photo" class="user-avatar-table">` : 
                `<div class="user-placeholder">${initiales.toUpperCase()}</div>`;
            
            const login = utilisateur.loginUtilisateur || utilisateur.LoginUtilisateur || '-';
            const role = utilisateur.nomRole || utilisateur.NomRole || '-';
            
            tr.innerHTML = `
                <td class="user-photo-cell">${photoCell}</td>
                <td><strong>${nom}</strong></td>
                <td>${utilisateur.postnomUtilisateur || '-'}</td>
                <td>${prenom}</td>
                <td><span class="text-center d-block">${utilisateur.sexeUtilisateur || '-'}</span></td>
                <td><span class="text-muted">${utilisateur.dateNaissanceUtilisateur ? new Date(utilisateur.dateNaissanceUtilisateur).toLocaleDateString('fr-FR') : '-'}</span></td>
                <td><span class="text-muted">${utilisateur.numeroTelephoneUtilisateur || '-'}</span></td>
                <td><code>${login}</code></td>
                <td><span class="badge bg-primary">${role}</span></td>
                <td><span class="fw-semibold text-secondary">${utilisateur.nomSite || '-'}</span></td>
                <td>
                    <span class="badge ${utilisateur.statutUtilisateur === 'Actif' ? 'bg-success' : 'bg-danger'}">
                        ${utilisateur.statutUtilisateur || 'Inconnu'}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-sm btn-outline-primary btn-modifier-utilisateur" data-index="${index}" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger btn-supprimer-utilisateur" data-id="${utilisateur.idUtilisateur}" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Attacher les événements aux boutons
        attachButtonEvents();
    }

    // ========== INITIALISATION DE LA PAGE ==========
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║   INITIALISATION DE LA PAGE UTILISATEURS                 ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log('📋 Vérification des éléments DOM:');
    console.log('  - tableUtilisateurs:', tableUtilisateurs ? '✅ Trouvé' : '❌ Manquant');
    console.log('  - formUtilisateur:', formUtilisateur ? '✅ Trouvé' : '❌ Manquant');
    console.log('  - searchInput:', searchInput ? '✅ Trouvé' : '❌ Manquant');
    console.log('  - roleFilter:', roleFilter ? '✅ Trouvé' : '❌ Manquant');
    console.log('  - siteFilter:', siteFilter ? '✅ Trouvé' : '❌ Manquant');
    console.log('🔧 Configuration API:', typeof API_CONFIG !== 'undefined' ? '✅ Définie' : '❌ Manquante');
    console.log('👤 Session utilisateur:', user.idUtilisateur || user.IdUtilisateur ? '✅ Valide' : '❌ Invalide');
    console.log('');
    console.log('🚀 Démarrage du chargement des utilisateurs...');
    
    // Charger les utilisateurs au démarrage
    loadUtilisateurs();
    
    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterUtilisateurs);
        console.log('✅ Event listener recherche ajouté');
    }
    
    if (roleFilter) {
        roleFilter.addEventListener('change', filterUtilisateurs);
        console.log('✅ Event listener filtre rôle ajouté');
    }
    
    if (siteFilter) {
        siteFilter.addEventListener('change', filterUtilisateurs);
        console.log('✅ Event listener filtre site ajouté');
    }
    
    // Charger les rôles et sites pour les filtres
    console.log('📥 Chargement des rôles et sites...');
    loadRoles();
    loadSites();
    
    // Charger les rôles et sites uniquement à l'ouverture de la modale utilisateur
    const modalUtilisateur = document.getElementById('modalUtilisateur');
    if (modalUtilisateur) {
        modalUtilisateur.addEventListener('show.bs.modal', function () {
            loadRoles();
            loadSites();
        });
    }
    
    // Gestion du titre du modal lors de l'ouverture pour ajouter
    const btnOpenModal = document.querySelector('[data-bs-target="#modalUtilisateur"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            document.getElementById('modalUtilisateurLabel').textContent = 'Ajouter un utilisateur';
        });
    }

    // Variables pour la webcam
    let stream = null;
    let capturedPhoto = null;
    
    // Fonction pour convertir une image en format binaire
    function convertImageToBinary(imageData) {
        if (!imageData) return null;
        
        try {
            // Si c'est déjà en base64 avec préfixe, extraire seulement les données
            if (typeof imageData === 'string' && imageData.startsWith('data:image')) {
                console.log('Image en format base64 avec préfixe - extraction des données');
                // Extraire seulement les données base64 sans le préfixe
                const base64Data = imageData.split(',')[1];
                return base64Data;
            }
            
            // Si c'est un File object, on le convertit en base64
            if (imageData instanceof File) {
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        console.log('Image convertie en base64 depuis File');
                        // Extraire seulement les données base64 sans le préfixe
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
            
            // Si c'est déjà une chaîne base64 sans préfixe, on la retourne
            if (typeof imageData === 'string') {
                console.log('Image déjà en format base64 sans préfixe');
                return imageData;
            }
            
            console.warn('Format d\'image non reconnu:', typeof imageData);
            return null;
        } catch (error) {
            console.error('Erreur lors de la conversion de l\'image:', error);
            return null;
        }
    }

    // Gestion de la capture photo
    const capturePhotoBtn = document.getElementById('capturePhotoBtn');
    if (capturePhotoBtn) {
        capturePhotoBtn.addEventListener('click', async function() {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                document.getElementById('webcam').srcObject = stream;
                const webcamModal = new bootstrap.Modal(document.getElementById('webcamModal'));
                webcamModal.show();
            } catch (error) {
                console.error('Erreur d\'accès à la webcam:', error);
                showNotification('Impossible d\'accéder à la webcam. Vérifiez les permissions.', 'warning');
            }
        });
    }

    // Gestion du bouton parcourir
    const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
    if (uploadPhotoBtn) {
        uploadPhotoBtn.addEventListener('click', function() {
            document.getElementById('photoFile').click();
        });
    }

    // Gestion du fichier photo
    const photoFileInput = document.getElementById('photoFile');
    if (photoFileInput) {
        photoFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    capturedPhoto = e.target.result;
                    updatePhotoPreview(capturedPhoto);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Gestion de la capture webcam
    const captureBtn = document.getElementById('captureBtn');
    if (captureBtn) {
        captureBtn.addEventListener('click', function() {
            const video = document.getElementById('webcam');
            const canvas = document.getElementById('canvas');
            const context = canvas.getContext('2d');
            
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0);
            
            capturedPhoto = canvas.toDataURL('image/jpeg');
            updatePhotoPreview(capturedPhoto);
            
            document.getElementById('captureBtn').style.display = 'none';
            document.getElementById('retakeBtn').style.display = 'inline-block';
            document.getElementById('usePhotoBtn').style.display = 'inline-block';
        });
    }

    // Gestion du bouton reprendre
    const retakeBtn = document.getElementById('retakeBtn');
    if (retakeBtn) {
        retakeBtn.addEventListener('click', function() {
            document.getElementById('captureBtn').style.display = 'inline-block';
            document.getElementById('retakeBtn').style.display = 'none';
            document.getElementById('usePhotoBtn').style.display = 'none';
            capturedPhoto = null;
            updatePhotoPreview(null);
        });
    }

    // Gestion du bouton utiliser photo
    const usePhotoBtn = document.getElementById('usePhotoBtn');
    if (usePhotoBtn) {
        usePhotoBtn.addEventListener('click', function() {
            const webcamModal = bootstrap.Modal.getInstance(document.getElementById('webcamModal'));
            webcamModal.hide();
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        });
    }

    // Fermeture du modal webcam
    const webcamModalEl = document.getElementById('webcamModal');
    if (webcamModalEl) {
        webcamModalEl.addEventListener('hidden.bs.modal', function() {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        });
    }

    // Mise à jour de l'aperçu photo
    function updatePhotoPreview(photoData) {
        const preview = document.getElementById('photoPreview');
        if (photoData) {
            preview.innerHTML = `<img src="${photoData}" alt="Photo" style="max-width: 100%; max-height: 200px; border-radius: 8px;">`;
        } else {
            preview.innerHTML = `
                <div class="text-muted">
                    <i class="fas fa-user fa-3x"></i>
                    <p class="mt-2">Aperçu de la photo</p>
                </div>
            `;
        }
    }

    // Validation des mots de passe
    const confirmationMotDePasse = document.getElementById('confirmationMotDePasse');
    if (confirmationMotDePasse) {
        confirmationMotDePasse.addEventListener('input', function() {
            const motDePasse = document.getElementById('motDePasse').value;
            const confirmation = this.value;
            const passwordMatch = document.getElementById('passwordMatch');
            
            if (confirmation && motDePasse !== confirmation) {
                passwordMatch.style.display = 'block';
            } else {
                passwordMatch.style.display = 'none';
            }
        });
    }

    if (formUtilisateur) {
        formUtilisateur.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            // Validation des mots de passe
            const motDePasse = document.getElementById('motDePasse').value;
            const confirmationMotDePasse = document.getElementById('confirmationMotDePasse').value;
            
            if (motDePasse !== confirmationMotDePasse) {
                showNotification('Les mots de passe ne correspondent pas', 'danger');
                return;
            }
            
            const nomUtilisateur = document.getElementById('nom').value;
            const postNomUtilisateur = document.getElementById('postnom').value;
            const prenomUtilisateur = document.getElementById('prenom').value;
            const sexe = document.getElementById('sexe').value;
            const dateNaissance = document.getElementById('dateNaissance').value;
            const numeroTelephone = document.getElementById('numeroTelephone').value;
            const email = document.getElementById('email').value;
            const login = document.getElementById('login').value;
            const province = document.getElementById('province').value;
            const ville = document.getElementById('ville').value;
            const commune = document.getElementById('commune').value;
            const quartier = document.getElementById('quartier').value;
            const avenue = document.getElementById('avenue').value;
            const numero = document.getElementById('numero').value;
            const statut = document.getElementById('statut').value;
            const idRole = parseInt(document.getElementById('idRole').value);
            const idSite = parseInt(document.getElementById('idSite').value);
            const editId = formUtilisateur.getAttribute('data-edit-id');
            
            // Gestion de la photo avec conversion binaire
            async function saveUser(photoData) {
                try {
                    // Convertir la photo en format binaire
                    console.log('Conversion de la photo en format binaire...');
                    const photoBinary = await convertImageToBinary(photoData);
                    console.log('Photo convertie:', photoBinary ? 'Succès' : 'Aucune photo');
                    
                    // Structure des données comme attendu par l'API (sans objet utilisateur encapsulant)
                    const userData = {
                        idUtilisateur: 0,
                        nomUtilisateur: nomUtilisateur,
                        postNomUtilisateur: postNomUtilisateur,
                        prenomUtilisateur: prenomUtilisateur,
                        sexe: sexe,
                        dateNaissance: dateNaissance + 'T00:00:00.000Z',
                        numeroTelephone: numeroTelephone,
                        email: email,
                        login: login,
                        motDePasse: motDePasse,
                        province: province,
                        ville: ville,
                        commune: commune,
                        quartier: quartier,
                        avenue: avenue,
                        numero: numero,
                        photo: photoBinary || '',
                        statut: statut,
                        isConnecte: false,
                        idSite: idSite,
                        idRole: idRole
                    };
                    
                    if (editId !== null) {
                        // Modification - Format différent pour PUT
                        const updateEndpoint = `${API_CONFIG.ENDPOINTS.USERS}/${editId}`;
                        
                        // Structure des données pour PUT (sans motDePasse, isConnecte, statut, avec idAdresse)
                        const updateData = {
                            province: province,
                            ville: ville,
                            commune: commune,
                            quartier: quartier,
                            avenue: avenue,
                            numero: numero,
                            nomUtilisateur: nomUtilisateur,
                            postNomUtilisateur: postNomUtilisateur,
                            prenomUtilisateur: prenomUtilisateur,
                            sexe: sexe,
                            dateNaissance: dateNaissance + 'T00:00:00.000Z',
                            numeroTelephone: numeroTelephone,
                            email: email,
                            login: login,
                            photo: photoBinary || '',
                            idAdresse: 0, // Valeur par défaut
                            idSite: idSite,
                            idRole: idRole
                        };
                        
                        await apiCall(updateEndpoint, {
                            method: 'PUT',
                            body: JSON.stringify(updateData)
                        });
                        console.log('Utilisateur modifié avec succès');
                    } else {
                        // Ajout
                        await apiCall(API_CONFIG.ENDPOINTS.USERS, {
                            method: 'POST',
                            body: JSON.stringify(userData)
                        });
                        console.log('Utilisateur ajouté avec succès');
                    }
                    
                    // Recharger la liste
                    loadUtilisateurs();
                    
                    // Fermer le modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('modalUtilisateur'));
                    if (modal) modal.hide();
                    
                    // Réinitialiser le formulaire
                    formUtilisateur.reset();
                    formUtilisateur.removeAttribute('data-edit-id');
                    updatePhotoPreview(null); // Clear photo preview
                    
                } catch (error) {
                    console.error('Erreur lors de la sauvegarde:', error);
                    showNotification('Erreur lors de la sauvegarde de l\'utilisateur', 'danger');
                }
            }
            
            // Utiliser la photo capturée ou une chaîne vide
            saveUser(capturedPhoto || '');
        });
    }
});