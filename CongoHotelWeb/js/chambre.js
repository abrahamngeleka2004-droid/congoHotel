document.addEventListener('DOMContentLoaded', function() {
    // Initialiser window.userSiteId depuis la session si nécessaire
    if (!window.userSiteId) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.userSiteId = user.idSite || user.IdSite;
    }

    const formChambre = document.getElementById('form-chambre');
    const tableChambres = document.getElementById('table-chambres');
    const searchInput = document.getElementById('searchInput');
    const etatFilter = document.getElementById('etatFilter');
    const typeChambreFilter = document.getElementById('typeChambreFilter');

    // Fonction utilitaire pour construire l'endpoint CATALOGUES
    function buildCataloguesEndpoint(suffix = '') {
        const baseEndpoint = API_CONFIG.ENDPOINTS.CHAMBRES; // Utilise l'endpoint Catalogues
        return suffix ? `${baseEndpoint}/${suffix}` : baseEndpoint;
    }



    // Variable pour éviter les appels multiples
    let isLoadingTypes = false;
    let typesLoaded = false;

    // Fonction pour charger les types de catalogue depuis l'API
    async function loadTypeCatalogues() {
        console.log('🔄 Début du chargement des types de catalogue...');
        
        // Éviter les appels multiples
        if (isLoadingTypes) {
            console.log('⏳ Chargement déjà en cours, attente...');
            return;
        }
        
        if (typesLoaded) {
            console.log('✅ Types déjà chargés, pas de rechargement nécessaire');
            return;
        }
        
        isLoadingTypes = true;
        
        try {
            // Récupérer l'idSite depuis window.userSiteId ou depuis la session
            let userSiteId = window.userSiteId;
            if (!userSiteId) {
                const user = JSON.parse(sessionStorage.getItem('user') || '{}');
                userSiteId = user.idSite || user.IdSite;
            }
            
            console.log('📍 idSite récupéré:', userSiteId);
            
            if (!userSiteId) {
                console.error('❌ ID du site non trouvé pour l\'utilisateur connecté');
                return;
            }
            
            const endpoint = `${API_CONFIG.ENDPOINTS.TYPECATALOGUES_BY_SITE}?idSite=${userSiteId}`;
            console.log('🌐 Appel de l\'endpoint:', endpoint);
            
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('📊 Types de catalogue chargés:', response);
            
            // Gérer le cas où l'API retourne un objet unique ou un tableau
            let typesArray = [];
            if (response) {
                if (Array.isArray(response)) {
                    typesArray = response;
                    console.log('📋 Réponse est un tableau');
                } else {
                    // Si c'est un objet unique, le convertir en tableau
                    typesArray = [response];
                    console.log('📋 Réponse est un objet unique, converti en tableau');
                }
            }
            
            console.log('📋 Types array final:', typesArray);
            
            if (typesArray.length > 0) {
                console.log(`✅ ${typesArray.length} type(s) de catalogue trouvé(s)`);
                
                // Charger dans le select du formulaire modal
                const selectTypeChambre = document.getElementById('typeChambre');
                if (selectTypeChambre) {
                    console.log('📝 Chargement dans le select du modal...');
                    selectTypeChambre.innerHTML = '<option value="" disabled selected>Sélectionner un type de catalogue</option>';
                    
                    typesArray.forEach((typeCatalogue, index) => {
                        const option = document.createElement('option');
                        option.value = typeCatalogue.idTypeCatalogue;
                        option.textContent = typeCatalogue.libelle;
                        selectTypeChambre.appendChild(option);
                        console.log(`➕ Option ${index + 1} ajoutée: ${typeCatalogue.libelle} (ID: ${typeCatalogue.idTypeCatalogue})`);
                    });
                } else {
                    console.warn('⚠️ Élément selectTypeChambre non trouvé');
                }
                
                // Charger dans le filtre de la page
                const typeChambreFilter = document.getElementById('typeChambreFilter');
                if (typeChambreFilter) {
                    console.log('🔍 Chargement dans le filtre de la page...');
                    console.log('🔍 Disponibilité avant nettoyage:', typeChambreFilter.innerHTML);
                    
                    // Nettoyer complètement le select avant d'ajouter les nouvelles options
                    typeChambreFilter.innerHTML = '';
                    
                    console.log('🔍 Disponibilité après nettoyage:', typeChambreFilter.innerHTML);
                    
                    // Ajouter l'option par défaut
                    const defaultOption = document.createElement('option');
                    defaultOption.value = '';
                    defaultOption.textContent = 'Type de catalogue';
                    typeChambreFilter.appendChild(defaultOption);
                    
                    console.log('🔍 Option par défaut ajoutée');
                    
                    // Ajouter les options dynamiques
                    typesArray.forEach((typeCatalogue, index) => {
                        const option = document.createElement('option');
                        option.value = typeCatalogue.libelle;
                        option.textContent = typeCatalogue.libelle;
                        typeChambreFilter.appendChild(option);
                        console.log(`➕ Option filtre ${index + 1} ajoutée: ${typeCatalogue.libelle}`);
                    });
                    
                    console.log('🔍 Disponibilité final du filtre:', typeChambreFilter.innerHTML);
                } else {
                    console.warn('⚠️ Élément typeChambreFilter non trouvé');
                }
                
                typesLoaded = true;
                console.log('✅ Types de catalogue chargés avec succès');
            } else {
                console.warn('⚠️ Réponse invalide ou vide:', response);
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des types de catalogue:', error);
            console.error('❌ Détails de l\'erreur:', error.message);
            console.error('❌ Stack trace:', error.stack);
        } finally {
            isLoadingTypes = false;
        }
    }

    // Fonction pour charger le nom du type de catalogue par ID
    async function loadTypeCatalogueNameById(idTypeCatalogue) {
        try {
            // Pour un ID spécifique, utiliser l'endpoint direct
            const endpoint = `${API_CONFIG.ENDPOINTS.TYPECATALOGUES}/${idTypeCatalogue}`;
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            if (response && response.libelle) {
                return response.libelle;
            }
            return 'Type de catalogue inconnu';
        } catch (error) {
            console.error(`Erreur lors du chargement du type de catalogue ${idTypeCatalogue}:`, error);
            return 'Type de catalogue inconnu';
        }
    }

    // Fonction pour charger les catalogues depuis l'API
    async function loadCataloguesFromAPI() {
        try {
            const endpoint = buildCataloguesEndpoint();
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('Données brutes des catalogues:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let cataloguesArray = response;
            if (response && !Array.isArray(response)) {
                // Si c'est un objet unique, le convertir en tableau
                cataloguesArray = [response];
            }
            
            if (cataloguesArray && Array.isArray(cataloguesArray)) {
                // Charger les noms des types de catalogue pour chaque catalogue
                const cataloguesWithTypeNames = await Promise.all(
                    cataloguesArray.map(async (catalogue) => {
                        const typeCatalogueName = await loadTypeCatalogueNameById(catalogue.idTypeCatalogue);
                        return {
                            idCatalogue: catalogue.idCatalogue,
                            numeroChambre: catalogue.numeroChambre,
                            description: catalogue.description || '',
                            etat: mapEtatFromAPI(catalogue.etat),
                            idTypeCatalogue: catalogue.idTypeCatalogue,
                            typeCatalogue: typeCatalogueName
                        };
                    })
                );
                
                console.log('Catalogues avec noms de types:', cataloguesWithTypeNames);
                return cataloguesWithTypeNames;
            }
            return [];
        } catch (error) {
            console.error('Erreur lors du chargement des catalogues:', error);
            return [];
        }
    }

    let cataloguesData = [];

    async function getCatalogues() {
        if (cataloguesData.length === 0) {
            cataloguesData = await loadCataloguesFromAPI();
        }
        return cataloguesData;
    }

    async function saveCatalogues(catalogues) {
        cataloguesData = catalogues;
    }

    function getEtatBadgeClass(etat) {
        switch(etat) {
            case 'dispo': return 'badge-modern badge-success';
            case 'occupee': return 'badge-modern badge-danger';
            case 'travaux': return 'badge-modern badge-warning';
            case 'Disponible': return 'badge-modern badge-success';
            case 'Occupée': return 'badge-modern badge-danger';
            case 'Travaux': return 'badge-modern badge-warning';
            case 'Réservé': return 'badge-modern badge-info';
            default: return 'badge-modern badge-neutral';
        }
    }

    // Fonction pour mapper les états de l'interface vers l'API
    function mapEtatToAPI(etat) {
        switch(etat) {
            case 'Disponible': return 'dispo';
            case 'Occupée': return 'occupee';
            case 'Travaux': return 'travaux';
            case 'dispo': return 'dispo';
            case 'occupee': return 'occupee';
            case 'travaux': return 'travaux';
            default: return 'dispo'; // Valeur par défaut
        }
    }

    // Fonction pour mapper les états de l'API vers l'interface
    function mapEtatFromAPI(etat) {
        switch(etat) {
            case 'dispo': return 'Disponible';
            case 'occupee': return 'Occupée';
            case 'travaux': return 'Travaux';
            default: return etat;
        }
    }

    let currentPage = 1;
    const rowsPerPage = 15;

    async function renderCatalogues(page = 1) {
        if (!tableChambres) return;
        const catalogues = await getCatalogues();
        const tbody = tableChambres.querySelector('tbody');
        tbody.innerHTML = '';
        // Pagination
        const totalRows = catalogues.length;
        const totalPages = Math.ceil(totalRows / rowsPerPage);
        currentPage = Math.max(1, Math.min(page, totalPages));
        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const pageCatalogues = catalogues.slice(start, end);
        pageCatalogues.forEach((catalogue, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${catalogue.numeroChambre || '-'}</td>
                <td>${catalogue.description || '-'}</td>
                <td><span class="${getEtatBadgeClass(catalogue.etat)}">${catalogue.etat || 'Inconnu'}</span></td>
                <td>${catalogue.typeCatalogue || 'Type de catalogue inconnu'}</td>
                <td>
                    <div class='table-actions'>
                        <button class='btn btn-sm btn-modern-outline btn-modifier-chambre' data-index='${start + index}' title='Modifier'><i class='fas fa-edit'></i></button>
                        <button class='btn btn-sm btn-danger btn-supprimer-chambre' data-index='${start + index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        // Suppression
        tbody.querySelectorAll('.btn-supprimer-chambre').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const catalogues = await getCatalogues();
                const catalogueToDelete = catalogues[idx];
                
                if (confirm('Êtes-vous sûr de vouloir supprimer ce catalogue ?')) {
                    try {
                        const deleteEndpoint = `${API_CONFIG.ENDPOINTS.CATALOGUES}/${catalogueToDelete.idCatalogue}`;
                        await apiCall(deleteEndpoint, {
                            method: 'DELETE'
                        });
                        
                        // Recharger les données depuis l'API
                        cataloguesData = [];
                        await renderCatalogues();
                        
                        showNotification('Catalogue supprimé avec succès !', 'success');
                    } catch (error) {
                        console.error('Erreur lors de la suppression:', error);
                        showNotification('Erreur lors de la suppression du catalogue', 'danger');
                    }
                }
            });
        });
        
        // Modification
        tbody.querySelectorAll('.btn-modifier-chambre').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const catalogues = await getCatalogues();
                const catalogue = catalogues[idx];
                
                document.getElementById('numeroChambre').value = catalogue.numeroChambre;
                document.getElementById('typeChambre').value = catalogue.idTypeCatalogue;
                document.getElementById('description').value = catalogue.description || '';
                document.getElementById('etat').value = catalogue.etat;
                formChambre.setAttribute('data-edit-index', idx);
                formChambre.setAttribute('data-edit-id', catalogue.idCatalogue);
                
                // Changer le titre du modal
                document.getElementById('modalChambreLabel').textContent = 'Modifier le catalogue';
                
                const modal = new bootstrap.Modal(document.getElementById('modalChambre'));
                modal.show();
            });
        });
        // Pagination controls
        let paginationDiv = document.getElementById('pagination-catalogues');
        if (!paginationDiv) {
            paginationDiv = document.createElement('div');
            paginationDiv.id = 'pagination-catalogues';
            paginationDiv.className = 'd-flex justify-content-center align-items-center mt-3';
            tableChambres.parentNode.appendChild(paginationDiv);
        }
        paginationDiv.innerHTML = '';
        if (totalPages > 1) {
            const prevBtn = document.createElement('button');
            prevBtn.textContent = 'Précédent';
            prevBtn.className = 'btn btn-outline-secondary btn-sm me-2';
            prevBtn.disabled = currentPage === 1;
            prevBtn.onclick = () => renderCatalogues(currentPage - 1);
            paginationDiv.appendChild(prevBtn);
            const pageInfo = document.createElement('span');
            pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
            pageInfo.className = 'mx-2';
            paginationDiv.appendChild(pageInfo);
            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Suivant';
            nextBtn.className = 'btn btn-outline-secondary btn-sm ms-2';
            nextBtn.disabled = currentPage === totalPages;
            nextBtn.onclick = () => renderCatalogues(currentPage + 1);
            paginationDiv.appendChild(nextBtn);
        }
    }

    renderCatalogues();

    // Initialiser l'affichage avec un délai pour s'assurer que le DOM est prêt
    console.log('🚀 Chargement initial des types de catalogue...');
    
    // Attendre que le DOM soit complètement chargé
    setTimeout(() => {
        console.log('⏰ DOM prêt, chargement des types de catalogue...');
        loadTypeCatalogues();
    }, 100);
    
    renderCatalogues();

    if (formChambre) {
        formChambre.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const numeroChambre = document.getElementById('numeroChambre').value;
            const idTypeCatalogue = parseInt(document.getElementById('typeChambre').value);
            const description = document.getElementById('description').value;
            const etat = document.getElementById('etat').value;
            
            const editIndex = formChambre.getAttribute('data-edit-index');
            const editId = formChambre.getAttribute('data-edit-id');
            
            try {
                // Validation des données
                if (!numeroChambre || !idTypeCatalogue || !etat) {
                    showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
                    return;
                }
                
                const catalogueData = {
                    idCatalogue: editIndex !== null && editId !== null ? parseInt(editId) : 0,
                    numeroChambre: numeroChambre.trim(),
                    description: description ? description.trim() : "",
                    etat: mapEtatToAPI(etat),
                    idTypeCatalogue: parseInt(idTypeCatalogue)
                };
                
                // Vérification finale des données
                console.log('Données finales à envoyer:', JSON.stringify(catalogueData, null, 2));
                
                console.log('Données à envoyer:', catalogueData);
                console.log('État mappé:', mapEtatToAPI(etat));
                console.log('ID Type Catalogue:', idTypeCatalogue, 'Type:', typeof idTypeCatalogue);
                
                if (editIndex !== null && editId !== null) {
                    // Mode modification - PUT
                    const updateEndpoint = `${API_CONFIG.ENDPOINTS.CATALOGUES}/${editId}`;
                    await apiCall(updateEndpoint, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(catalogueData)
                    });
                    
                    formChambre.removeAttribute('data-edit-index');
                    formChambre.removeAttribute('data-edit-id');
                    showNotification('Catalogue modifié avec succès !', 'success');
                } else {
                    // Mode ajout - POST
                    await apiCall(API_CONFIG.ENDPOINTS.CATALOGUES, {
                        method: 'POST',
                        body: JSON.stringify(catalogueData)
                    });
                    
                    showNotification('Catalogue ajouté avec succès !', 'success');
                }
                
                // Recharger les données depuis l'API
                cataloguesData = [];
                await renderCatalogues();
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalChambre'));
                if (modal) modal.hide();
                formChambre.reset();
                
            } catch (error) {
                console.error('Erreur lors de l\'enregistrement:', error);
                showNotification('Erreur lors de l\'enregistrement du catalogue', 'danger');
            }
        });
    }

    // Gestion de l'ouverture du modal pour ajouter une nouvelle chambre
    const btnOpenModal = document.querySelector('[data-bs-target="#modalChambre"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            // Réinitialiser le formulaire
            formChambre.reset();
            
            // S'assurer qu'on est en mode ajout
            formChambre.removeAttribute('data-edit-index');
            formChambre.removeAttribute('data-edit-id');
            
            // Remettre le titre original
            document.getElementById('modalChambreLabel').textContent = 'Ajouter un catalogue';
        });
    }

    // Fonction de recherche et filtrage
    async function filterCatalogues() {
        const searchTerm = searchInput.value.toLowerCase();
        const etat = etatFilter.value;
        const typeChambre = typeChambreFilter.value;
        
        console.log('🔍 Filtrage en cours:', { searchTerm, etat, typeChambre });
        
        try {
            // Récupérer tous les catalogues depuis le stockage local
            const allCatalogues = await getCatalogues();
            console.log('📊 Catalogues disponibles:', allCatalogues.length);
            
            let filteredCatalogues = allCatalogues.filter(catalogue => {
                const matchesSearch = 
                    catalogue.numeroChambre.toLowerCase().includes(searchTerm) ||
                    (catalogue.description && catalogue.description.toLowerCase().includes(searchTerm)) ||
                    (catalogue.typeCatalogue && catalogue.typeCatalogue.toLowerCase().includes(searchTerm));
                
                const matchesEtat = !etat || catalogue.etat === etat;
                const matchesTypeChambre = !typeChambre || catalogue.typeCatalogue === typeChambre;
                
                const matches = matchesSearch && matchesEtat && matchesTypeChambre;
                
                if (searchTerm || etat || typeChambre) {
                    console.log(`📋 Catalogue ${catalogue.numeroChambre}:`, {
                        matchesSearch,
                        matchesEtat,
                        matchesTypeChambre,
                        matches
                    });
                }
                
                return matches;
            });
            
            console.log('✅ Catalogues filtrés:', filteredCatalogues.length);
            await renderCataloguesFromData(filteredCatalogues);
        } catch (error) {
            console.error('❌ Erreur lors du filtrage des catalogues:', error);
        }
    }

    // Fonction pour rendre les catalogues à partir de données spécifiques
    async function renderCataloguesFromData(catalogues) {
        if (!tableChambres) return;
        
        const tbody = tableChambres.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (catalogues.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Aucun catalogue trouvé</td></tr>';
            return;
        }
        
        // Récupérer tous les catalogues pour avoir les bons index
        const allCatalogues = await getCatalogues();
        
        catalogues.forEach((catalogue) => {
            // Trouver l'index réel dans allCatalogues
            const realIndex = allCatalogues.findIndex(c => c.idCatalogue === catalogue.idCatalogue);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${catalogue.numeroChambre || '-'}</td>
                <td>${catalogue.description || '-'}</td>
                <td><span class="${getEtatBadgeClass(catalogue.etat)}">${catalogue.etat || 'Inconnu'}</span></td>
                <td>${catalogue.typeCatalogue || 'Type de catalogue inconnu'}</td>
                <td>
                    <div class='table-actions'>
                        <button class='btn btn-sm btn-modern-outline btn-modifier-chambre' data-index='${realIndex}' title='Modifier'>
                            <i class='fas fa-edit'></i>
                        </button>
                        <button class='btn btn-sm btn-danger btn-supprimer-chambre' data-index='${realIndex}' title='Supprimer'>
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
    
    // Fonction pour attacher les événements aux boutons de modification et suppression
    function attachButtonEvents() {
        const tbody = tableChambres.querySelector('tbody');
        
        // Événements de modification
        tbody.querySelectorAll('.btn-modifier-chambre').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const catalogues = await getCatalogues();
                const catalogue = catalogues[idx];
                
                document.getElementById('numeroChambre').value = catalogue.numeroChambre;
                document.getElementById('typeChambre').value = catalogue.idTypeCatalogue;
                document.getElementById('description').value = catalogue.description || '';
                document.getElementById('etat').value = catalogue.etat;
                formChambre.setAttribute('data-edit-index', idx);
                formChambre.setAttribute('data-edit-id', catalogue.idCatalogue);
                
                // Changer le titre du modal
                document.getElementById('modalChambreLabel').textContent = 'Modifier le catalogue';
                
                const modal = new bootstrap.Modal(document.getElementById('modalChambre'));
                modal.show();
            });
        });
        
        // Événements de suppression
        tbody.querySelectorAll('.btn-supprimer-chambre').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const catalogues = await getCatalogues();
                const catalogueToDelete = catalogues[idx];
                
                if (confirm('Êtes-vous sûr de vouloir supprimer ce catalogue ?')) {
                    try {
                        const deleteEndpoint = `${API_CONFIG.ENDPOINTS.CATALOGUES}/${catalogueToDelete.idCatalogue}`;
                        await apiCall(deleteEndpoint, {
                            method: 'DELETE'
                        });
                        
                        // Recharger les données depuis l'API
                        cataloguesData = [];
                        await renderCatalogues();
                        
                        showNotification('Catalogue supprimé avec succès !', 'success');
                    } catch (error) {
                        console.error('Erreur lors de la suppression:', error);
                        showNotification('Erreur lors de la suppression du catalogue', 'danger');
                    }
                }
            });
        });
    }

    // Fonction de debounce pour éviter trop d'appels
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Événements de recherche et filtrage avec debounce
    if (searchInput) {
        searchInput.addEventListener('input', debounce(() => filterCatalogues().catch(console.error), 300));
    }
    
    if (etatFilter) {
        etatFilter.addEventListener('change', () => filterCatalogues().catch(console.error));
    }
    
    if (typeChambreFilter) {
        typeChambreFilter.addEventListener('change', () => filterCatalogues().catch(console.error));
    }

    // Gestion de la fermeture du modal
    const modalChambre = document.getElementById('modalChambre');
    if (modalChambre) {
        modalChambre.addEventListener('hidden.bs.modal', function() {
            // Réinitialiser le formulaire à la fermeture
            formChambre.reset();
            formChambre.removeAttribute('data-edit-index');
            formChambre.removeAttribute('data-edit-id');
            document.getElementById('modalChambreLabel').textContent = 'Ajouter un catalogue';
        });
    }

    // ============= FONCTIONS D'EXPORTATION =============
    
    // Formater les données pour l'export
    function formatCataloguesForExport(catalogues) {
        return catalogues.map(catalogue => ({
            'Numéro': catalogue.numeroChambre || '',
            'Description': catalogue.description || '',
            'État': catalogue.etat || '',
            'Type': catalogue.typeCatalogue || ''
        }));
    }

    // Export vers Excel
    async function exportToExcel() {
        try {
            const catalogues = await getCatalogues();
            if (catalogues.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatCataloguesForExport(catalogues);
            
            // Créer le workbook
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(formattedData);

            // Ajuster la largeur des colonnes
            const colWidths = [
                { wch: 15 }, // Numéro
                { wch: 40 }, // Description
                { wch: 15 }, // État
                { wch: 25 }  // Type
            ];
            ws['!cols'] = colWidths;

            // Ajouter la feuille au workbook
            XLSX.utils.book_append_sheet(wb, ws, 'Catalogues');

            // Générer le fichier
            const fileName = `catalogues_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);

            showNotification('Export Excel réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export Excel:', error);
            showNotification('Erreur lors de l\'export Excel', 'danger');
        }
    }

    // Export vers PDF
    async function exportToPDF() {
        try {
            const catalogues = await getCatalogues();
            if (catalogues.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatCataloguesForExport(catalogues);
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Titre
            doc.setFontSize(18);
            doc.text('Liste des Catalogues', 14, 22);
            doc.setFontSize(12);
            doc.text(`Exporté le ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

            // Préparer les données pour le tableau
            const tableData = formattedData.map(catalogue => [
                catalogue['Numéro'],
                catalogue['Description'],
                catalogue['État'],
                catalogue['Type']
            ]);

            // Ajouter le tableau
            doc.autoTable({
                head: [['Numéro', 'Description', 'État', 'Type']],
                body: tableData,
                startY: 40,
                styles: {
                    fontSize: 10,
                    cellPadding: 3
                },
                headStyles: {
                    fillColor: [99, 102, 241],
                    textColor: 255
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                },
                columnStyles: {
                    0: { cellWidth: 30 },  // Numéro
                    1: { cellWidth: 80 },  // Description
                    2: { cellWidth: 30 },  // État
                    3: { cellWidth: 50 }   // Type
                }
            });

            // Sauvegarder le PDF
            const fileName = `catalogues_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);

            showNotification('Export PDF réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export PDF:', error);
            showNotification('Erreur lors de l\'export PDF', 'danger');
        }
    }

    // Export vers CSV
    async function exportToCSV() {
        try {
            const catalogues = await getCatalogues();
            if (catalogues.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatCataloguesForExport(catalogues);
            
            // Créer l'en-tête CSV
            const headers = Object.keys(formattedData[0]);
            const csvContent = [
                headers.join(';'),
                ...formattedData.map(row => 
                    headers.map(header => {
                        const value = row[header] || '';
                        // Échapper les guillemets et entourer de guillemets si nécessaire
                        return value.includes(';') || value.includes('"') || value.includes('\n') 
                            ? `"${value.replace(/"/g, '""')}"` 
                            : value;
                    }).join(';')
                )
            ].join('\n');

            // Créer le blob et télécharger
            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `catalogues_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showNotification('Export CSV réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export CSV:', error);
            showNotification('Erreur lors de l\'export CSV', 'danger');
        }
    }

    // Obtenir les données filtrées actuelles
    function getFilteredCatalogues() {
        const tbody = tableChambres.querySelector('tbody');
        if (!tbody) return [];

        const rows = tbody.querySelectorAll('tr');
        const filteredData = [];

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 4) { // Vérifier qu'on a assez de colonnes
                const catalogue = {
                    numeroChambre: cells[0]?.textContent?.trim() || '',
                    description: cells[1]?.textContent?.trim() || '',
                    etat: cells[2]?.textContent?.trim() || '',
                    typeCatalogue: cells[3]?.textContent?.trim() || ''
                };
                filteredData.push(catalogue);
            }
        });

        return filteredData;
    }

    // Export des données filtrées
    async function exportFiltered() {
        const searchTerm = searchInput?.value || '';
        const etat = etatFilter?.value || '';
        const typeChambre = typeChambreFilter?.value || '';

        const hasFilters = searchTerm.trim() || etat || typeChambre;

        if (!hasFilters) {
            showNotification('Aucun filtre actif. Utilisez les filtres avant d\'exporter.', 'info');
            return;
        }

        // Afficher un modal pour choisir le format
        showExportFormatModal();
    }

    // Afficher un modal pour choisir le format d'export filtré
    function showExportFormatModal() {
        const modalHtml = `
            <div class="modal fade" id="exportFormatModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Choisir le format d'export</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>Choisissez le format pour exporter les données filtrées :</p>
                            <div class="d-grid gap-2">
                                <button class="btn btn-outline-success" id="exportFilteredExcel">
                                    <i class="fas fa-file-excel me-2"></i>Excel (.xlsx)
                                </button>
                                <button class="btn btn-outline-danger" id="exportFilteredPDF">
                                    <i class="fas fa-file-pdf me-2"></i>PDF
                                </button>
                                <button class="btn btn-outline-primary" id="exportFilteredCSV">
                                    <i class="fas fa-file-csv me-2"></i>CSV
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Supprimer l'ancien modal s'il existe
        const existingModal = document.getElementById('exportFormatModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Ajouter le nouveau modal
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // Afficher le modal
        const modal = new bootstrap.Modal(document.getElementById('exportFormatModal'));
        modal.show();

        // Attacher les événements aux boutons
        document.getElementById('exportFilteredExcel').addEventListener('click', async () => {
            modal.hide();
            await exportToExcel();
        });
        
        document.getElementById('exportFilteredPDF').addEventListener('click', async () => {
            modal.hide();
            await exportToPDF();
        });
        
        document.getElementById('exportFilteredCSV').addEventListener('click', async () => {
            modal.hide();
            await exportToCSV();
        });

        // Nettoyer le modal après fermeture
        document.getElementById('exportFormatModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    // Attacher les événements aux boutons d'export
    const exportExcelBtn = document.getElementById('exportExcel');
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            exportToExcel();
        });
    }

    const exportPDFBtn = document.getElementById('exportPDF');
    if (exportPDFBtn) {
        exportPDFBtn.addEventListener('click', (e) => {
            e.preventDefault();
            exportToPDF();
        });
    }

    const exportCSVBtn = document.getElementById('exportCSV');
    if (exportCSVBtn) {
        exportCSVBtn.addEventListener('click', (e) => {
            e.preventDefault();
            exportToCSV();
        });
    }

    const exportFilteredBtn = document.getElementById('exportFiltered');
    if (exportFilteredBtn) {
        exportFilteredBtn.addEventListener('click', (e) => {
            e.preventDefault();
            exportFiltered();
        });
    }
}); 