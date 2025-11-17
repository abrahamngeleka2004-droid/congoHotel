document.addEventListener('DOMContentLoaded', function() {
    const formSite = document.getElementById('form-site');
    const tableSites = document.getElementById('table-sites');
    const idSocieteSelect = document.getElementById('idSociete');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const societeFilter = document.getElementById('societeFilter');
    const typeFilter = document.getElementById('typeFilter');
    
    // Stockage des données pour le filtrage
    let allSites = [];
    let allSocietes = [];

    // Charger les sociétés pour le select
    async function loadSocietes() {
        try {
            const response = await apiCall(API_CONFIG.ENDPOINTS.SOCIETES, {
                method: 'GET'
            });
            
            if (response && Array.isArray(response)) {
                allSocietes = response; // Stocker pour le filtrage
                
                idSocieteSelect.innerHTML = '<option value="" disabled selected>Sélectionner un hôtel</option>';
                response.forEach(societe => {
                    const option = document.createElement('option');
                    option.value = societe.idSociete;
                    option.textContent = societe.raisonSocial;
                    idSocieteSelect.appendChild(option);
                });
                
                // Remplir le filtre
                if (societeFilter) {
                    societeFilter.innerHTML = '<option value="">Hôtel</option>';
                    response.forEach(societe => {
                        const filterOption = document.createElement('option');
                        filterOption.value = societe.idSociete;
                        filterOption.textContent = societe.raisonSocial;
                        societeFilter.appendChild(filterOption);
                    });
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des sociétés:', error);
        }
    }

    // Charger les sites depuis l'API
    async function loadSitesFromAPI() {
        try {
            console.log('Chargement des sites depuis l\'API...');
            
            // Charger TOUS les sites (pas seulement ceux d'une société)
            const response = await apiCall(API_CONFIG.ENDPOINTS.SITES, {
                method: 'GET'
            });
            
            console.log('Réponse brute des sites:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let sitesArray = response;
            if (response && !Array.isArray(response)) {
                sitesArray = [response];
            }
            
            if (sitesArray && Array.isArray(sitesArray)) {
                // Charger les sociétés pour faire correspondre les noms
                const societesResponse = await apiCall(API_CONFIG.ENDPOINTS.SOCIETES, {
                    method: 'GET'
                });
                
                console.log('Réponse des sociétés:', societesResponse);
                
                let societesMap = {};
                if (societesResponse && Array.isArray(societesResponse)) {
                    societesMap = societesResponse.reduce((map, societe) => {
                        map[societe.idSociete || societe.IdSociete] = societe.raisonSocial || societe.RaisonSocial;
                        return map;
                    }, {});
                }
                
                // Ajouter le nom de la société à chaque site
                const sitesWithSocieteNames = sitesArray.map(site => ({
                    idSite: site.idSite || site.IdSite,
                    nomSite: site.nomSite || site.NomSite,
                    type: site.type || site.Type || '',
                    contact: site.contact || site.Contact || '',
                    email: site.email || site.Email || '',
                    province: site.province || site.Province || '',
                    ville: site.ville || site.Ville || '',
                    commune: site.commune || site.Commune || '',
                    quartier: site.quartier || site.Quartier || '',
                    avenue: site.avenue || site.Avenue || '',
                    numero: site.numero || site.Numero || '',
                    idSociete: site.idSociete || site.IdSociete,
                    raisonSocial: societesMap[site.idSociete || site.IdSociete] || 'Société inconnue'
                }));
                
                console.log('Sites avec noms de sociétés:', sitesWithSocieteNames);
                
                // Stocker toutes les données pour le filtrage
                allSites = sitesWithSocieteNames;
                
                localStorage.setItem('sites', JSON.stringify(sitesWithSocieteNames));
                renderSites();
                console.log('✅ Sites chargés avec succès:', sitesWithSocieteNames.length, 'site(s)');
            } else {
                console.warn('Format de réponse invalide:', response);
                allSites = [];
                localStorage.setItem('sites', JSON.stringify([]));
                renderSites();
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des sites:', error);
            showNotification('Erreur lors du chargement des sites. Vérifiez que le backend est accessible.', 'danger');
            
            // Afficher un tableau vide au lieu de données fictives
            allSites = [];
            localStorage.setItem('sites', JSON.stringify([]));
            renderSites();
        }
    }

    function getSites() {
        return JSON.parse(localStorage.getItem('sites') || '[]');
    }

    function saveSites(sites) {
        localStorage.setItem('sites', JSON.stringify(sites));
    }

    // Fonction pour formater l'adresse complète
    function formatAdresse(site) {
        const adresseParts = [];
        if (site.province) adresseParts.push(site.province);
        if (site.ville) adresseParts.push(site.ville);
        if (site.commune) adresseParts.push(site.commune);
        if (site.quartier) adresseParts.push(site.quartier);
        if (site.avenue) adresseParts.push(site.avenue);
        if (site.numero) adresseParts.push(site.numero);
        
        return adresseParts.length > 0 ? adresseParts.join(', ') : '-';
    }

    function renderSites() {
        if (!tableSites) return;
        
        const sites = getSites();
        const tbody = tableSites.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (!sites || sites.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Aucun site trouvé. Ajoutez un site en cliquant sur le bouton "Ajouter un site".</td></tr>';
            return;
        }
        
        sites.forEach((site, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${site.raisonSocial || '-'}</td>
                <td>${site.nomSite || '-'}</td>
                <td><span class="badge bg-primary">${site.type || '-'}</span></td>
                <td>${site.contact || '-'}</td>
                <td>${site.email ? `<a href="mailto:${site.email}">${site.email}</a>` : '-'}</td>
                <td>${formatAdresse(site)}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2 btn-modifier-site' data-index='${index}' title='Modifier'><i class='fas fa-edit'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-site' data-index='${index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Attacher les événements aux boutons
        attachButtonEvents();
    }
    
    // Fonction de recherche et filtrage
    function filterSites() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedSociete = societeFilter.value;
        const selectedType = typeFilter.value;
        
        if (allSites.length === 0) {
            return;
        }
        
        let filteredSites = allSites.filter(site => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                (site.nomSite && site.nomSite.toLowerCase().includes(searchTerm)) ||
                (site.type && site.type.toLowerCase().includes(searchTerm)) ||
                (site.contact && site.contact.toLowerCase().includes(searchTerm)) ||
                (site.email && site.email.toLowerCase().includes(searchTerm)) ||
                (site.raisonSocial && site.raisonSocial.toLowerCase().includes(searchTerm)) ||
                (site.province && site.province.toLowerCase().includes(searchTerm)) ||
                (site.ville && site.ville.toLowerCase().includes(searchTerm)) ||
                (site.commune && site.commune.toLowerCase().includes(searchTerm)) ||
                (site.quartier && site.quartier.toLowerCase().includes(searchTerm)) ||
                (site.avenue && site.avenue.toLowerCase().includes(searchTerm)) ||
                (site.numero && site.numero.toLowerCase().includes(searchTerm));
            
            // Filtre par société
            const matchesSociete = !selectedSociete || (site.idSociete && site.idSociete.toString() === selectedSociete);
            
            // Filtre par type
            const matchesType = !selectedType || (site.type && site.type === selectedType);
            
            return matchesSearch && matchesSociete && matchesType;
        });
        
        // Utiliser une fonction de rendu spécifique pour les données filtrées
        renderFilteredSites(filteredSites);
    }
    
    // Fonction pour attacher les événements aux boutons
    function attachButtonEvents() {
        const tbody = tableSites.querySelector('tbody');
        
        // Gestion de la suppression
        tbody.querySelectorAll('.btn-supprimer-site').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const sites = allSites; // Utiliser allSites au lieu de getSites()
                const siteToDelete = sites[idx];
                
                if (confirm('Êtes-vous sûr de vouloir supprimer ce site ?')) {
                    try {
                        await apiCall(`${API_CONFIG.ENDPOINTS.SITES}/${siteToDelete.idSite}`, {
                            method: 'DELETE'
                        });
                        
                        showNotification('Site supprimé avec succès', 'success');
                        
                        // Recharger les données depuis l'API
                        await loadSitesFromAPI();
                        
                    } catch (error) {
                        console.error('Erreur lors de la suppression du site:', error);
                        showNotification('Erreur lors de la suppression. Veuillez réessayer.', 'danger');
                    }
                }
            });
        });

        // Gestion de la modification
        tbody.querySelectorAll('.btn-modifier-site').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const sites = allSites; // Utiliser allSites au lieu de getSites()
                const site = sites[idx];
                
                // Remplir le formulaire avec les données existantes
                document.getElementById('idSociete').value = site.idSociete || '';
                document.getElementById('nomSite').value = site.nomSite || '';
                document.getElementById('type').value = site.type || '';
                document.getElementById('contact').value = site.contact || '';
                document.getElementById('email').value = site.email || '';
                document.getElementById('province').value = site.province || '';
                document.getElementById('ville').value = site.ville || '';
                document.getElementById('commune').value = site.commune || '';
                document.getElementById('quartier').value = site.quartier || '';
                document.getElementById('avenue').value = site.avenue || '';
                document.getElementById('numero').value = site.numero || '';
                
                // Marquer le formulaire comme étant en mode édition
                formSite.setAttribute('data-edit-index', idx);
                formSite.setAttribute('data-edit-id', site.idSite);
                
                // Changer le titre du modal
                document.getElementById('modalSiteLabel').textContent = 'Modifier le site';
                
                // Ouvrir le modal
                const modal = new bootstrap.Modal(document.getElementById('modalSite'));
                modal.show();
            });
        });
    }
    
    // Fonction pour rendre les sites filtrés
    function renderFilteredSites(sites) {
        if (!tableSites) return;
        
        const tbody = tableSites.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (sites.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Aucun site trouvé</td></tr>';
            return;
        }
        
        sites.forEach((site, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${site.raisonSocial || '-'}</td>
                <td>${site.nomSite || '-'}</td>
                <td><span class="badge bg-primary">${site.type || '-'}</span></td>
                <td>${site.contact || '-'}</td>
                <td>${site.email ? `<a href="mailto:${site.email}">${site.email}</a>` : '-'}</td>
                <td>${formatAdresse(site)}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2 btn-modifier-site' data-index='${index}' title='Modifier'><i class='fas fa-edit'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-site' data-index='${index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Attacher les événements aux boutons
        attachButtonEvents();
    }

    // Initialiser l'affichage
    loadSocietes();
    loadSitesFromAPI();
    
    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterSites);
    }
    
    if (societeFilter) {
        societeFilter.addEventListener('change', filterSites);
    }
    
    if (typeFilter) {
        typeFilter.addEventListener('change', filterSites);
    }

    // Gestion du formulaire
    if (formSite) {
        formSite.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const idSociete = document.getElementById('idSociete').value;
            const nomSite = document.getElementById('nomSite').value;
            const type = document.getElementById('type').value;
            const contact = document.getElementById('contact').value;
            const email = document.getElementById('email').value;
            const province = document.getElementById('province').value;
            const ville = document.getElementById('ville').value;
            const commune = document.getElementById('commune').value;
            const quartier = document.getElementById('quartier').value;
            const avenue = document.getElementById('avenue').value;
            const numero = document.getElementById('numero').value;
            
            const editIndex = formSite.getAttribute('data-edit-index');
            
            // Préparer les données pour l'API selon le nouveau format JSON
            const siteData = {
                idSociete: parseInt(idSociete),
                nomSite: nomSite,
                type: type,
                contact: contact,
                email: email,
                province: province,
                ville: ville,
                commune: commune,
                quartier: quartier,
                avenue: avenue,
                numero: numero
            };
            
            console.log('Données à envoyer:', siteData);
            
            try {
                const editId = formSite.getAttribute('data-edit-id');
                
                if (editId) {
                    // Mode modification
                    const siteDataWithId = {
                        ...siteData,
                        idSite: parseInt(editId)
                    };
                    
                    console.log('Modification - Données avec ID:', siteDataWithId);
                    
                    await apiCall(`${API_CONFIG.ENDPOINTS.SITES}/${editId}`, {
                        method: 'PUT',
                        body: JSON.stringify(siteDataWithId)
                    });
                    
                    formSite.removeAttribute('data-edit-index');
                    formSite.removeAttribute('data-edit-id');
                    showNotification('Site modifié avec succès', 'success');
                } else {
                    // Mode ajout
                    console.log('Ajout - Données sans ID:', siteData);
                    
                    await apiCall(API_CONFIG.ENDPOINTS.SITES, {
                        method: 'POST',
                        body: JSON.stringify(siteData)
                    });
                    
                    showNotification('Site ajouté avec succès', 'success');
                }
                
                // Recharger les données depuis l'API
                await loadSitesFromAPI();
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalSite'));
                if (modal) modal.hide();
                
                // Réinitialiser le formulaire
                formSite.reset();
                
                // Remettre le titre original du modal
                document.getElementById('modalSiteLabel').textContent = 'Ajouter un site';
                
            } catch (error) {
                console.error('Erreur lors de la sauvegarde du site:', error);
                showNotification('Erreur lors de la sauvegarde. Veuillez réessayer.', 'danger');
            }
        });
    }

    // Gestion de l'ouverture du modal pour ajouter un nouveau site
    const btnOpenModal = document.querySelector('[data-bs-target="#modalSite"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            // Réinitialiser le formulaire
            formSite.reset();
            
            // S'assurer qu'on est en mode ajout
            formSite.removeAttribute('data-edit-index');
            
            // Remettre le titre original
            document.getElementById('modalSiteLabel').textContent = 'Ajouter un site';
        });
    }

    // Gestion de la fermeture du modal
    const modalSite = document.getElementById('modalSite');
    if (modalSite) {
        modalSite.addEventListener('hidden.bs.modal', function() {
            // Réinitialiser le formulaire à la fermeture
            formSite.reset();
            formSite.removeAttribute('data-edit-index');
            document.getElementById('modalSiteLabel').textContent = 'Ajouter un site';
        });
    }
}); 