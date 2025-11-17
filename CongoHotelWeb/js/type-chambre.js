document.addEventListener('DOMContentLoaded', function() {
    // Initialiser window.userSiteId depuis la session si nécessaire
    if (!window.userSiteId) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.userSiteId = user.idSite || user.IdSite;
    }

    const formTypeChambre = document.getElementById('form-type-chambre');
    const tableTypeChambres = document.getElementById('table-type-chambres');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const siteFilter = document.getElementById('siteFilter');
    
    // Stockage des données pour le filtrage
    let allTypeChambres = [];
    let allSites = [];

    // Fonction utilitaire pour construire l'endpoint TYPECHAMBRES
    function buildTypeChambresEndpoint(suffix = '') {
        const baseEndpoint = API_CONFIG.ENDPOINTS.TYPECHAMBRES;
        return suffix ? `${baseEndpoint}/${suffix}` : baseEndpoint;
    }

    // Fonction pour charger le nom du site par ID
    async function loadSiteNameById(idSite) {
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.SITES}/${idSite}`, {
                method: 'GET'
            });
            return response.nomSite || 'Catalogue inconnu';
        } catch (error) {
            console.error(`Erreur lors du chargement du catalogue ${idSite}:`, error);
            return 'Catalogue inconnu';
        }
    }

    // Fonction pour charger la liste des sites
    async function loadSites() {
        try {
            const response = await apiCall(API_CONFIG.ENDPOINTS.SITES, {
                method: 'GET'
            });
            
            if (response && Array.isArray(response)) {
                allSites = response; // Stocker pour le filtrage
                
                const selectSite = document.getElementById('idSite');
                if (selectSite) {
                    selectSite.innerHTML = '<option value="" disabled selected>Sélectionner un site</option>';
                    
                    response.forEach(site => {
                        const option = document.createElement('option');
                        option.value = site.idSite;
                        option.textContent = site.nomSite;
                        selectSite.appendChild(option);
                    });
                }
                
                // Remplir le filtre
                if (siteFilter) {
                    siteFilter.innerHTML = '<option value="">Site</option>';
                    response.forEach(site => {
                        const filterOption = document.createElement('option');
                        filterOption.value = site.idSite;
                        filterOption.textContent = site.nomSite;
                        siteFilter.appendChild(filterOption);
                    });
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des catalogues:', error);
        }
    }

    // Charger les types de chambres depuis l'API
    async function loadTypeChambresFromAPI() {
        try {
            console.log('Chargement des types de catalogues depuis l\'API...');
            const endpoint = buildTypeChambresEndpoint();
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let typeChambresArray = response;
            if (response && !Array.isArray(response)) {
                // Si c'est un objet unique, le convertir en tableau
                typeChambresArray = [response];
            }
            
            if (typeChambresArray && Array.isArray(typeChambresArray)) {
                console.log('Données brutes reçues de l\'API:', typeChambresArray);
                
                // Charger les noms de sites pour chaque type de catalogue
                const typeChambresWithSiteNames = await Promise.all(
                    typeChambresArray.map(async (typeChambre) => {
                        console.log('Type catalogue individuel:', typeChambre);
                        
                        // Normaliser l'ID - utiliser idTypeCatalogue de manière cohérente
                        const idTypeCatalogue = typeChambre.idTypeCatalogue || typeChambre.IdTypeCatalogue || 
                                               typeChambre.idTypeChambre || typeChambre.IdTypeChambre;
                        
                        const nomSite = await loadSiteNameById(typeChambre.idSite || typeChambre.IdSite);
                        const mappedData = {
                            idTypeCatalogue: idTypeCatalogue,
                            libelle: typeChambre.libelle || typeChambre.Libelle,
                            description: typeChambre.description || typeChambre.Description,
                            montant: typeChambre.montant || typeChambre.Montant || 0,
                            tva: typeChambre.tva || typeChambre.TVA || typeChambre.Tva || 0,
                            idSite: typeChambre.idSite || typeChambre.IdSite,
                            nomSite: nomSite
                        };
                        console.log('Données mappées avec ID:', idTypeCatalogue, mappedData);
                        return mappedData;
                    })
                );
                
                localStorage.setItem('typeChambres', JSON.stringify(typeChambresWithSiteNames));
                allTypeChambres = typeChambresWithSiteNames; // Stocker pour le filtrage
                renderTypeChambres();
                console.log('Types de catalogues chargés avec succès:', typeChambresWithSiteNames);
            } else {
                console.error('Format de réponse invalide:', response);
                showNotification('Format de réponse invalide de l\'API', 'danger');
            }
        } catch (error) {
            console.error('Erreur lors du chargement des types de catalogues:', error);
            showNotification('Erreur lors du chargement des types de catalogues', 'danger');
            
            // Afficher un message dans le tableau
            const tbody = tableTypeChambres?.querySelector('tbody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger"><i class="fas fa-exclamation-triangle me-2"></i>Erreur lors du chargement des types de catalogues</td></tr>';
            }
        }
    }

    function getTypeChambres() {
        return JSON.parse(localStorage.getItem('typeChambres') || '[]');
    }

    function saveTypeChambres(typeChambres) {
        localStorage.setItem('typeChambres', JSON.stringify(typeChambres));
    }

    let currentPageTypeChambres = 1;
    const rowsPerPageTypeChambres = 15;

    function renderTypeChambres(page = 1) {
        if (!tableTypeChambres) return;
        
        if (!allTypeChambres || allTypeChambres.length === 0) {
            console.warn('allTypeChambres est vide');
            const tbody = tableTypeChambres.querySelector('tbody');
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Aucun type de catalogue trouvé</td></tr>';
            return;
        }
        
        const tbody = tableTypeChambres.querySelector('tbody');
        tbody.innerHTML = '';
        
        // Pagination
        const totalRows = allTypeChambres.length;
        const totalPages = Math.ceil(totalRows / rowsPerPageTypeChambres);
        currentPageTypeChambres = Math.max(1, Math.min(page, totalPages));
        const start = (currentPageTypeChambres - 1) * rowsPerPageTypeChambres;
        const end = start + rowsPerPageTypeChambres;
        const pageTypeChambres = allTypeChambres.slice(start, end);
        
        pageTypeChambres.forEach((typeChambre, index) => {
            const realIndex = start + index;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${typeChambre.libelle || '-'}</td>
                <td>${typeChambre.description || '-'}</td>
                <td>${typeChambre.montant && typeChambre.montant > 0 ? typeChambre.montant + ' €' : '-'}</td>
                <td>${typeChambre.nomSite || '-'}</td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-type-chambre' data-index='${realIndex}' data-id='${typeChambre.idTypeCatalogue}' title='Modifier'><i class='fas fa-edit'></i></button>
                        <button class='btn btn-sm btn-outline-danger btn-supprimer-type-chambre' data-index='${realIndex}' data-id='${typeChambre.idTypeCatalogue}' title='Supprimer'><i class='fas fa-trash'></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        console.log(`✅ Rendu de ${pageTypeChambres.length} types de catalogue (page ${currentPageTypeChambres}/${totalPages})`);
        
        // Attacher les événements aux boutons après le rendu
        attachButtonEvents();

        // Pagination controls
        let paginationDiv = document.getElementById('pagination-type-chambres');
        if (!paginationDiv) {
            paginationDiv = document.createElement('div');
            paginationDiv.id = 'pagination-type-chambres';
            paginationDiv.className = 'd-flex justify-content-center align-items-center mt-3';
            tableTypeChambres.parentNode.appendChild(paginationDiv);
        }
        paginationDiv.innerHTML = '';
        if (totalPages > 1) {
            const prevBtn = document.createElement('button');
            prevBtn.textContent = 'Précédent';
            prevBtn.className = 'btn btn-outline-secondary btn-sm me-2';
            prevBtn.disabled = currentPageTypeChambres === 1;
            prevBtn.onclick = () => renderTypeChambres(currentPageTypeChambres - 1);
            paginationDiv.appendChild(prevBtn);
            const pageInfo = document.createElement('span');
            pageInfo.textContent = `Page ${currentPageTypeChambres} / ${totalPages}`;
            pageInfo.className = 'mx-2';
            paginationDiv.appendChild(pageInfo);
            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Suivant';
            nextBtn.className = 'btn btn-outline-secondary btn-sm ms-2';
            nextBtn.disabled = currentPageTypeChambres === totalPages;
            nextBtn.onclick = () => renderTypeChambres(currentPageTypeChambres + 1);
            paginationDiv.appendChild(nextBtn);
        }
    }
    
    // Fonction de recherche et filtrage
    function filterTypeChambres() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const selectedSite = siteFilter ? siteFilter.value : '';
        
        if (!allTypeChambres || allTypeChambres.length === 0) {
            return;
        }
        
        let filteredTypeChambres = allTypeChambres.filter(typeChambre => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                (typeChambre.libelle && typeChambre.libelle.toLowerCase().includes(searchTerm)) ||
                (typeChambre.description && typeChambre.description.toLowerCase().includes(searchTerm)) ||
                (typeChambre.nomSite && typeChambre.nomSite.toLowerCase().includes(searchTerm)) ||
                (typeChambre.montant && typeChambre.montant.toString().includes(searchTerm));
            
            // Filtre par site
            const matchesSite = !selectedSite || typeChambre.idSite.toString() === selectedSite;
            
            return matchesSearch && matchesSite;
        });
        
        // Utiliser une fonction de rendu spécifique pour les données filtrées
        renderFilteredTypeChambres(filteredTypeChambres);
    }
    
    // Fonction pour rendre les types de chambres filtrés
    function renderFilteredTypeChambres(typeChambres) {
        if (!tableTypeChambres) return;
        
        const tbody = tableTypeChambres.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (typeChambres.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Aucun type de catalogue trouvé</td></tr>';
            return;
        }
        
        typeChambres.forEach((typeChambre) => {
            const typeId = typeChambre.idTypeCatalogue;
            
            if (!typeId) {
                console.error('❌ ID manquant pour le type de catalogue (filtré):', typeChambre);
                return;
            }
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${typeChambre.libelle}</td>
                <td>${typeChambre.description || '-'}</td>
                <td>${typeChambre.montant > 0 ? typeChambre.montant + ' €' : '-'}</td>
                <td>${typeChambre.nomSite}</td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-type-chambre' data-id='${typeChambre.idTypeCatalogue}' title='Modifier'>
                            <i class='fas fa-edit'></i>
                        </button>
                        <button class='btn btn-sm btn-outline-danger btn-supprimer-type-chambre' data-id='${typeChambre.idTypeCatalogue}' title='Supprimer'>
                            <i class='fas fa-trash'></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Réattacher les événements aux boutons
        attachButtonEvents();
    }
    
    // Fonction pour attacher les événements aux boutons
    function attachButtonEvents() {
        const tbody = tableTypeChambres?.querySelector('tbody');
        
        if (!tbody) {
            console.error('❌ Tbody non trouvé pour attacher les événements');
            return;
        }
        
        const btnModifier = tbody.querySelectorAll('.btn-modifier-type-chambre');
        const btnSupprimer = tbody.querySelectorAll('.btn-supprimer-type-chambre');
        
        console.log(`🔗 Attachement des événements: ${btnModifier.length} boutons modifier, ${btnSupprimer.length} boutons supprimer`);
        console.log(`📊 allTypeChambres contient ${allTypeChambres.length} éléments`);
        
        // Boutons supprimer
        btnSupprimer.forEach((btn, btnIndex) => {
            btn.addEventListener('click', async function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const id = parseInt(this.getAttribute('data-id'));
                console.log(`🗑️ Clic sur supprimer - ID: ${id}, Bouton: ${btnIndex}`);
                
                if (isNaN(id) || !id) {
                    console.error('❌ ID invalide:', id);
                    showNotification('Erreur: ID non trouvé', 'danger');
                    return;
                }
                
                const typeChambreToDelete = allTypeChambres.find(t => t.idTypeCatalogue === id);
                
                if (!typeChambreToDelete) {
                    console.error('❌ Type de catalogue non trouvé avec ID:', id);
                    showNotification('Erreur: élément non trouvé', 'danger');
                    return;
                }
                
                console.log('✅ Type de catalogue à supprimer:', typeChambreToDelete);
                
                if (confirm(`Êtes-vous sûr de vouloir supprimer le type de catalogue "${typeChambreToDelete.libelle}" ?`)) {
                    try {
                        console.log('Suppression du type de catalogue:', typeChambreToDelete);
                        
                        const deleteEndpoint = `${API_CONFIG.ENDPOINTS.TYPECHAMBRES}/${id}`;
                        console.log('🌐 Endpoint de suppression:', deleteEndpoint);
                        
                        await apiCall(deleteEndpoint, {
                            method: 'DELETE',
                            headers: {
                                'Content-Type': 'application/json',
                                'Accept': 'application/json'
                            }
                        });
                        
                        console.log('✅ Suppression réussie');
                        showNotification('Type de catalogue supprimé avec succès.', 'success');
                        
                        // Recharger les données depuis l'API
                        await loadTypeChambresFromAPI();
                        
                    } catch (error) {
                        console.error('Erreur lors de la suppression du type de catalogue:', error);
                        
                        let errorMessage = 'Erreur lors de la suppression. Veuillez réessayer.';
                        
                        if (error.message.includes('HTTP 404')) {
                            errorMessage = 'Type de catalogue non trouvé. Il a peut-être déjà été supprimé.';
                        } else if (error.message.includes('HTTP 400')) {
                            errorMessage = 'Données invalides pour la suppression.';
                        } else if (error.message.includes('HTTP 500')) {
                            errorMessage = 'Erreur serveur lors de la suppression.';
                        } else if (error.message.includes('Failed to fetch')) {
                            errorMessage = 'Impossible de se connecter au serveur.';
                        }
                        
                        showNotification(errorMessage, 'danger');
                    }
                }
            });
        });
        
        // Boutons modifier
        btnModifier.forEach((btn, btnIndex) => {
            btn.addEventListener('click', async function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const id = parseInt(this.getAttribute('data-id'));
                console.log(`✏️ Clic sur modifier - ID: ${id}, Bouton: ${btnIndex}`);
                
                if (isNaN(id) || !id) {
                    console.error('❌ ID invalide:', id);
                    showNotification('Erreur: ID non trouvé', 'danger');
                    return;
                }
                
                const typeChambre = allTypeChambres.find(t => t.idTypeCatalogue === id);
                
                if (!typeChambre) {
                    console.error('❌ Type de catalogue non trouvé avec ID:', id);
                    showNotification('Erreur: élément non trouvé', 'danger');
                    return;
                }
                
                console.log('✅ Type de catalogue à modifier:', typeChambre);
                
                // Charger les sites avant de remplir le formulaire
                await loadSites();
                
                // Remplir le formulaire avec les données existantes
                document.getElementById('libelle').value = typeChambre.libelle || '';
                document.getElementById('description').value = typeChambre.description || '';
                document.getElementById('idSite').value = typeChambre.idSite || '';
                document.getElementById('montant').value = typeChambre.montant || '';
                document.getElementById('tva').value = typeChambre.tva || '';
                
                // Marquer le formulaire comme étant en mode édition
                const idx = allTypeChambres.findIndex(t => t.idTypeCatalogue === id);
                formTypeChambre.setAttribute('data-edit-index', idx);
                formTypeChambre.setAttribute('data-edit-id', id);
                
                console.log(`📝 Formulaire prêt pour modification - Index: ${idx}, ID: ${id}`);
                
                // Changer le titre du modal
                document.getElementById('modalTypeChambreLabel').textContent = 'Modifier le type de catalogue';
                
                // Ouvrir le modal
                const modal = new bootstrap.Modal(document.getElementById('modalTypeChambre'));
                modal.show();
                
                console.log('✅ Modal de modification ouvert');
            });
        });
        
        console.log('✅ Événements attachés aux boutons');
    }

    // Initialiser l'affichage
    loadSites();
    loadTypeChambresFromAPI();
    
    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterTypeChambres);
    }
    
    if (siteFilter) {
        siteFilter.addEventListener('change', filterTypeChambres);
    }

    // Gestion du formulaire
    if (formTypeChambre) {
        formTypeChambre.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const libelle = document.getElementById('libelle').value.trim();
            const description = document.getElementById('description').value.trim();
            const idSite = document.getElementById('idSite').value;
            const montant = document.getElementById('montant').value;
            const tva = document.getElementById('tva').value;
            
            // Validation côté client
            const errors = [];
            
            if (!libelle) {
                errors.push('Le libellé est obligatoire');
            }
            
            if (!idSite) {
                errors.push('Le site est obligatoire');
            }
            
            if (!montant || parseFloat(montant) <= 0) {
                errors.push('Le montant doit être supérieur à 0');
            }
            
            // Validation des valeurs numériques
            if (montant && isNaN(parseFloat(montant))) {
                errors.push('Le montant doit être un nombre valide');
            }
            
            if (tva && isNaN(parseFloat(tva))) {
                errors.push('La TVA doit être un nombre valide');
            }
            
            if (errors.length > 0) {
                showNotification('Erreurs de validation:\n' + errors.join('\n'), 'danger');
                return;
            }
            
            const editIndex = formTypeChambre.getAttribute('data-edit-index');
            
            // Préparer les données pour l'API avec le format correct
            const typeChambreData = {
                idTypeCatalogue: 0, // Sera mis à jour pour la modification
                libelle: libelle,
                description: description || null,
                montant: parseFloat(montant),
                tva: tva ? parseFloat(tva) : 0,
                idSite: parseInt(idSite)
            };
            
            console.log('Données à envoyer:', typeChambreData);
            
            // Validation supplémentaire des données avant envoi
            if (!typeChambreData.libelle || typeChambreData.libelle.trim() === '') {
                showNotification('Le libellé est obligatoire.', 'danger');
                return;
            }
            
            if (!typeChambreData.idSite || typeChambreData.idSite <= 0) {
                showNotification('Le site est obligatoire.', 'danger');
                return;
            }
            
            try {
                if (editIndex !== null) {
                    // Mode modification
                    const editId = formTypeChambre.getAttribute('data-edit-id');
                    
                    if (!editId) {
                        showNotification('Erreur: ID du type de catalogue non trouvé', 'danger');
                        return;
                    }
                    
                    console.log('Modification du type de catalogue avec ID:', editId);
                    
                    // Pour la modification, inclure l'ID dans le corps de la requête
                    const typeChambreDataForUpdate = {
                        idTypeCatalogue: parseInt(editId),
                        libelle: libelle,
                        description: description || null,
                        montant: parseFloat(montant),
                        tva: tva ? parseFloat(tva) : 0,
                        idSite: parseInt(idSite)
                    };
                    
                    console.log('Modification - Données avec ID:', typeChambreDataForUpdate);
                    
                    const updateEndpoint = `${API_CONFIG.ENDPOINTS.TYPECHAMBRES}/${editId}`;
                    console.log('Endpoint de modification:', updateEndpoint);
                    
                    await apiCall(updateEndpoint, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(typeChambreDataForUpdate)
                    });
                    
                    console.log('Modification réussie');
                    showNotification('Type de catalogue modifié avec succès.', 'success');
                    
                    formTypeChambre.removeAttribute('data-edit-index');
                } else {
                    // Mode ajout
                    console.log('Ajout - Données sans ID:', typeChambreData);
                    
                    const createEndpoint = API_CONFIG.ENDPOINTS.TYPECHAMBRES;
                    console.log('Endpoint de création:', createEndpoint);
                    
                    await apiCall(createEndpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(typeChambreData)
                    });
                    
                    console.log('Création réussie');
                    showNotification('Type de catalogue créé avec succès.', 'success');
                }
                
                // Recharger les données depuis l'API
                await loadTypeChambresFromAPI();
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalTypeChambre'));
                if (modal) modal.hide();
                
                // Réinitialiser le formulaire
                formTypeChambre.reset();
                formTypeChambre.removeAttribute('data-edit-index');
                formTypeChambre.removeAttribute('data-edit-id');
                
                // Remettre le titre original du modal
                document.getElementById('modalTypeChambreLabel').textContent = 'Ajouter un type de catalogue';
                
            } catch (error) {
                console.error('Erreur lors de la sauvegarde du type de catalogue:', error);
                
                let errorMessage = 'Erreur lors de la sauvegarde. Veuillez réessayer.';
                
                if (error.message.includes('typeChambre')) {
                    errorMessage = 'Le champ typeChambre est requis.';
                } else if (error.message.includes('tarifParNuit')) {
                    errorMessage = 'Problème avec la conversion des tarifs.';
                } else if (error.message.includes('HTTP 404')) {
                    errorMessage = 'Type de catalogue non trouvé pour la modification.';
                } else if (error.message.includes('HTTP 400')) {
                    errorMessage = 'Données invalides. Vérifiez les champs obligatoires.';
                } else if (error.message.includes('HTTP 500')) {
                    errorMessage = 'Erreur serveur lors de la sauvegarde.';
                } else if (error.message.includes('Failed to fetch')) {
                    errorMessage = 'Impossible de se connecter au serveur.';
                }
                
                showNotification(errorMessage, 'danger');
            }
        });
    }

    // Gestion de l'ouverture du modal pour ajouter un nouveau type de catalogue
    const btnOpenModal = document.querySelector('[data-bs-target="#modalTypeChambre"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            // Réinitialiser le formulaire
            formTypeChambre.reset();
            
            // Recharger les sites
            loadSites();
            
            // S'assurer qu'on est en mode ajout
            formTypeChambre.removeAttribute('data-edit-index');
            formTypeChambre.removeAttribute('data-edit-id');
            
            // Remettre le titre original
            document.getElementById('modalTypeChambreLabel').textContent = 'Ajouter un type de catalogue';
        });
    }

    // Gestion de la fermeture du modal
    const modalTypeChambre = document.getElementById('modalTypeChambre');
    if (modalTypeChambre) {
        modalTypeChambre.addEventListener('hidden.bs.modal', function() {
            // Réinitialiser le formulaire à la fermeture
            formTypeChambre.reset();
            formTypeChambre.removeAttribute('data-edit-index');
            formTypeChambre.removeAttribute('data-edit-id');
            document.getElementById('modalTypeChambreLabel').textContent = 'Ajouter un type de catalogue';
        });
    }
}); 