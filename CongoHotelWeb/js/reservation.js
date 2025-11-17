document.addEventListener('DOMContentLoaded', function() {
    // Récupérer l'idSite depuis la session utilisateur
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const userSiteId = user.idSite || user.IdSite;
    
    console.log('ID Site utilisateur:', userSiteId);

    const formReservation = document.getElementById('form-reservation');
    const tableReservations = document.getElementById('table-reservations');
    
    // Éléments de filtres
    const searchInput = document.getElementById('searchInput');
    const statutFilter = document.getElementById('statutFilter');
    const modePaiementFilter = document.getElementById('modePaiementFilter');
    const dateDebutFilter = document.getElementById('dateDebutFilter');
    const dateFinFilter = document.getElementById('dateFinFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    // Configuration des endpoints - Utilisation de la configuration centralisée
    const RESERVATIONS_ENDPOINT = API_CONFIG.ENDPOINTS.RESERVATIONS;
    const CATALOGUES_ENDPOINT = API_CONFIG.ENDPOINTS.CATALOGUES_BY_SITE;
    const CLIENTS_ENDPOINT = API_CONFIG.ENDPOINTS.CLIENTS_BY_SITE;
    const SITES_ENDPOINT = API_CONFIG.ENDPOINTS.SITES;
    
    let currentEditId = null;
    let allReservations = []; // Stocker toutes les réservations pour le filtrage
    
    // Fonction pour récupérer le nom complet du client
    async function getClientName(idClient) {
        if (!idClient) return 'N/A';
        
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.CLIENTS}/${idClient}`, {
                method: 'GET'
            });
            return response.nomComplet || 'N/A';
        } catch (error) {
            console.error(`Erreur lors de la récupération du client ${idClient}:`, error);
            return 'N/A';
        }
    }
    
    // Fonction pour récupérer les informations complètes du catalogue
    async function getCatalogueInfo(idCatalogue) {
        // Normaliser l'ID (peut être camelCase ou PascalCase, ou même undefined)
        const catalogueId = idCatalogue?.idCatalogue || idCatalogue?.IdCatalogue || idCatalogue;
        
        if (!catalogueId || catalogueId === 'undefined' || catalogueId === 'null') {
            console.warn('⚠️ ID catalogue invalide:', idCatalogue);
            return { libelle: 'N/A', montant: 0 };
        }
        
        try {
            const catalogue = await apiCall(`${API_CONFIG.ENDPOINTS.CATALOGUES}/${catalogueId}`, {
                method: 'GET'
            });
            
            // Récupérer le type de catalogue pour obtenir le libellé et le montant
            if (catalogue.idTypeCatalogue) {
                const typeCatalogue = await apiCall(`${API_CONFIG.ENDPOINTS.TYPECATALOGUES}/${catalogue.idTypeCatalogue}`, {
                    method: 'GET'
                });
                
                const libelle = typeCatalogue.libelle || 'N/A';
                const montant = typeCatalogue.montant || 0;
                
                return { libelle, montant, numeroChambre: catalogue.numeroChambre };
            }
            
            return { libelle: 'N/A', montant: 0, numeroChambre: catalogue.numeroChambre || '' };
        } catch (error) {
            console.error(`Erreur lors de la récupération du catalogue ${idCatalogue}:`, error);
            return { libelle: 'N/A', montant: 0, numeroChambre: '' };
        }
    }
    
    // Fonction pour récupérer le libellé du catalogue (pour l'affichage)
    async function getCatalogueLibelle(idCatalogue) {
        const info = await getCatalogueInfo(idCatalogue);
        return info.libelle;
    }
    
    // Fonction pour récupérer le nom du site
    async function getSiteName(idSite) {
        if (!idSite) return 'N/A';
        
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.SITES}/${idSite}`, {
                method: 'GET'
            });
            return response.nomSite || 'N/A';
        } catch (error) {
            console.error(`Erreur lors de la récupération du site ${idSite}:`, error);
            return 'N/A';
        }
    }
    
    // Variable pour savoir si l'événement de changement est déjà attaché
    let typeCatalogueChangeListenerAttached = false;
    
    // Charger les types de catalogue dans le select
    async function loadTypesCatalogues() {
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.TYPECATALOGUES_BY_SITE}?idSite=${userSiteId}`, {
                method: 'GET'
            });
            
            const typeCatalogues = response;
            const selectTypeCatalogue = document.getElementById('idTypeCatalogue');
            
            if (selectTypeCatalogue) {
                selectTypeCatalogue.innerHTML = '<option value="" disabled selected>Sélectionner un type de catalogue (obligatoire)</option>';
                
                // Gérer le cas où l'API renvoie un objet unique ou un tableau
                let typesArray = typeCatalogues;
                if (typeCatalogues && !Array.isArray(typeCatalogues)) {
                    typesArray = [typeCatalogues];
                }
                
                if (typesArray && Array.isArray(typesArray)) {
                    typesArray.forEach(type => {
                        const option = document.createElement('option');
                        const idTypeCatalogue = type.idTypeCatalogue || type.IdTypeCatalogue;
                        const libelle = type.libelle || type.Libelle || 'Type inconnu';
                        const montant = type.montant || type.Montant || 0;
                        
                        option.value = idTypeCatalogue;
                        option.textContent = `${libelle}${montant > 0 ? ' - ' + montant.toLocaleString() + ' €' : ''}`;
                        // Stocker le montant dans un attribut data
                        option.setAttribute('data-montant', montant);
                        selectTypeCatalogue.appendChild(option);
                        
                        console.log(`✅ Type catalogue ajouté: ${libelle}, Montant: ${montant} €`);
                    });
                    
                    console.log(`📋 Total types de catalogue chargés: ${typesArray.length}`);
                }
                
                // Ajouter un événement pour remplir automatiquement le montant
                if (!typeCatalogueChangeListenerAttached) {
                    selectTypeCatalogue.addEventListener('change', function() {
                        const selectedOption = this.options[this.selectedIndex];
                        const montant = selectedOption.getAttribute('data-montant');
                        const libelle = selectedOption.textContent;
                        
                        console.log('🔔 Type de catalogue sélectionné:', libelle);
                        console.log('💰 Montant récupéré:', montant);
                        
                        const montantInput = document.getElementById('montantReservation');
                        if (montantInput) {
                            if (montant && parseFloat(montant) > 0) {
                                montantInput.value = parseFloat(montant);
                                console.log('✅ Montant rempli automatiquement:', montant);
                                showNotification(`Montant défini à ${parseFloat(montant).toLocaleString()} € pour ${libelle}`, 'info');
                            } else {
                                console.warn('⚠️ Aucun montant défini pour ce type de catalogue');
                                montantInput.value = '';
                                showNotification(`⚠️ Attention: Ce type de chambre n'a pas de tarif défini. Veuillez saisir le montant manuellement.`, 'warning');
                            }
                        } else {
                            console.error('❌ Champ montantReservation non trouvé');
                        }
                    });
                    typeCatalogueChangeListenerAttached = true;
                    console.log('✅ Événement de changement de type de catalogue attaché');
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des types de catalogue:', error);
            showNotification('Erreur lors du chargement des types de catalogue', 'danger');
        }
    }
    
    // Trouver automatiquement un catalogue disponible pour un type donné
    // excludeIdCatalogue : ID du catalogue à exclure de la recherche (optionnel)
    async function trouverCatalogueDisponible(idTypeCatalogue, excludeIdCatalogue = null) {
        try {
            console.log('🔍 Recherche d\'un catalogue disponible pour le type:', idTypeCatalogue);
            if (excludeIdCatalogue) {
                console.log('🚫 Exclusion du catalogue:', excludeIdCatalogue);
            }
            
            const response = await apiCall(CATALOGUES_ENDPOINT, {
                method: 'GET'
            });
            
            console.log('📊 Catalogues reçus de l\'API:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let cataloguesArray = response;
            if (response && !Array.isArray(response)) {
                cataloguesArray = [response];
            }
            
            if (cataloguesArray && Array.isArray(cataloguesArray)) {
                console.log('📋 Total catalogues:', cataloguesArray.length);
                
                // Afficher tous les catalogues pour debug
                cataloguesArray.forEach(c => {
                    console.log(`  - Catalogue ${c.idCatalogue}: Type=${c.idTypeCatalogue}, État=${c.etat}, Numéro=${c.numeroChambre}`);
                });
                
                // Normaliser l'état pour la comparaison
                const normalizeEtat = (etat) => {
                    if (!etat) return '';
                    const e = etat.toLowerCase().trim();
                    // Accepter plusieurs variantes de "disponible"
                    if (e === 'disponible' || e === 'dispo' || e === 'libre' || e === 'available') {
                        return 'disponible';
                    }
                    // États occupés
                    if (e === 'occupee' || e === 'occupé' || e === 'occupied' || e === 'reservee' || e === 'réservé') {
                        return 'occupee';
                    }
                    // Autres états
                    return e;
                };
                
                // Filtrer les catalogues par type et disponibilité, en excluant celui spécifié
                const cataloguesDisponibles = cataloguesArray.filter(c => {
                    const catalogueId = c.idCatalogue || c.IdCatalogue;
                    const typeMatch = (c.idTypeCatalogue || c.IdTypeCatalogue) == idTypeCatalogue;
                    const etatNormalise = normalizeEtat(c.etat || c.Etat);
                    const etatMatch = etatNormalise === 'disponible';
                    const notExcluded = !excludeIdCatalogue || catalogueId != excludeIdCatalogue;
                    
                    console.log(`  Catalogue ${catalogueId}: typeMatch=${typeMatch}, état="${c.etat}" → "${etatNormalise}", etatMatch=${etatMatch}, notExcluded=${notExcluded}`);
                    
                    return typeMatch && etatMatch && notExcluded;
                });
                
                console.log(`✅ Catalogues disponibles trouvés: ${cataloguesDisponibles.length}`);
                
                if (cataloguesDisponibles.length === 0) {
                    console.warn('⚠️ Aucun catalogue disponible pour ce type');
                    return null;
                }
                
                // Retourner le premier catalogue disponible
                const catalogueChoisi = cataloguesDisponibles[0].idCatalogue || cataloguesDisponibles[0].IdCatalogue;
                console.log(`✅ Catalogue choisi: ${catalogueChoisi}`);
                
                return catalogueChoisi;
            }
            
            console.warn('⚠️ Réponse invalide de l\'API');
            return null;
        } catch (error) {
            console.error('❌ Erreur lors de la recherche d\'un catalogue disponible:', error);
            return null;
        }
    }
    
    
    // Charger les clients dans le select
    // Variable pour stocker les clients (pour la recherche)
    let allClients = [];
    let clientInputEventsAttached = false;
    
    async function loadClients() {
        try {
            const response = await apiCall(CLIENTS_ENDPOINT, {
                method: 'GET'
            });
            
            const clients = response;
            const datalistClients = document.getElementById('clientsList');
            const inputClient = document.getElementById('idClientInput');
            
            // Stocker tous les clients pour la recherche
            let clientsArray = clients;
            if (clients && !Array.isArray(clients)) {
                clientsArray = [clients];
            }
            allClients = clientsArray && Array.isArray(clientsArray) ? clientsArray : [];
            
            if (datalistClients) {
                datalistClients.innerHTML = '';
                
                if (allClients && allClients.length > 0) {
                    allClients.forEach(client => {
                        const option = document.createElement('option');
                        option.value = client.nomComplet || `${client.prenom || ''} ${client.nom || ''}`.trim();
                        option.setAttribute('data-id', client.idClient || client.IdClient);
                        datalistClients.appendChild(option);
                    });
                    console.log(`✅ ${allClients.length} clients chargés dans la combo box`);
                }
            }
            
            // Gérer la sélection du client dans l'input (une seule fois)
            if (inputClient && !clientInputEventsAttached) {
                // Événement lorsque l'utilisateur tape ou sélectionne un client
                const clientInputHandler = function() {
                    const inputValue = this.value.trim();
                    const hiddenInput = document.getElementById('idClient');
                    
                    if (!inputValue) {
                        hiddenInput.value = '';
                        return;
                    }
                    
                    // Chercher le client correspondant (correspondance exacte pour la sélection)
                    const client = allClients.find(c => {
                        const nomComplet = c.nomComplet || `${c.prenom || ''} ${c.nom || ''}`.trim();
                        return nomComplet.toLowerCase() === inputValue.toLowerCase();
                    });
                    
                    if (client) {
                        hiddenInput.value = client.idClient || client.IdClient;
                        console.log('✅ Client sélectionné:', client.nomComplet, 'ID:', hiddenInput.value);
                    } else {
                        // Si aucun client trouvé, réinitialiser l'ID
                        hiddenInput.value = '';
                        console.log('⚠️ Client non trouvé, champ ID réinitialisé');
                    }
                };
                
                // Événement input pour la recherche en temps réel
                inputClient.addEventListener('input', clientInputHandler);
                
                // Événement change pour confirmer la sélection depuis la datalist
                inputClient.addEventListener('change', clientInputHandler);
                
                // Événement blur pour valider la sélection finale
                inputClient.addEventListener('blur', function() {
                    const inputValue = this.value.trim();
                    const hiddenInput = document.getElementById('idClient');
                    
                    if (!inputValue) {
                        hiddenInput.value = '';
                        return;
                    }
                    
                    // Si un ID existe déjà, on garde
                    if (hiddenInput.value) {
                        return;
                    }
                    
                    // Chercher le client le plus proche
                    const client = allClients.find(c => {
                        const nomComplet = c.nomComplet || `${c.prenom || ''} ${c.nom || ''}`.trim();
                        return nomComplet.toLowerCase() === inputValue.toLowerCase();
                    });
                    
                    if (client) {
                        hiddenInput.value = client.idClient || client.IdClient;
                        this.value = client.nomComplet || `${client.prenom || ''} ${client.nom || ''}`.trim();
                    } else {
                        hiddenInput.value = '';
                    }
                });
                
                clientInputEventsAttached = true;
                console.log('✅ Événements de sélection client attachés');
            }
        } catch (error) {
            console.error('Erreur lors du chargement des clients:', error);
            showNotification('Erreur lors du chargement des clients', 'danger');
        }
    }
    
    // Note: Le champ site a été supprimé du formulaire
    // Le site est automatiquement récupéré depuis l'utilisateur connecté
    
    // Charger les réservations depuis l'API
    async function loadReservations() {
        try {
            console.log('Chargement des réservations depuis l\'API...');
            const endpoint = `${RESERVATIONS_ENDPOINT}/site/${userSiteId}`;
            console.log('Endpoint utilisé:', endpoint);
            
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('Réservations reçues:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let reservationsArray = response;
            if (response && !Array.isArray(response)) {
                reservationsArray = [response];
            }
            
            if (reservationsArray && Array.isArray(reservationsArray)) {
                allReservations = reservationsArray; // Stocker toutes les réservations
                await renderReservations(reservationsArray);
            } else {
                console.error('Format de réponse invalide:', response);
                showNotification('Format de réponse invalide de l\'API', 'danger');
            }
        } catch (error) {
            console.error('Erreur lors du chargement des réservations:', error);
            showNotification('Erreur lors du chargement des réservations', 'danger');
        }
    }
    
    // Afficher les réservations dans le tableau
    async function renderReservations(reservations) {
        if (!tableReservations) return;
        
        const tbody = tableReservations.querySelector('tbody');
        tbody.innerHTML = '';
        
        // Traiter chaque réservation
        for (const reservation of reservations) {
            // Formater les dates
            const dateDebut = reservation.dateDebut ? new Date(reservation.dateDebut).toLocaleDateString('fr-FR') : '-';
            const dateFin = reservation.dateFin ? new Date(reservation.dateFin).toLocaleDateString('fr-FR') : '-';
            const dateReservation = reservation.dateReservation ? new Date(reservation.dateReservation).toLocaleDateString('fr-FR') : '-';
            
            // Récupérer le nom complet du client
            const nomComplet = await getClientName(reservation.idClient);
            
            // Récupérer le libellé complet du catalogue (normaliser camelCase/PascalCase)
            const catalogueId = reservation.idCatalogue || reservation.IdCatalogue;
            const catalogueLibelle = await getCatalogueLibelle(catalogueId);
            
            // Récupérer le nom du site
            const nomSite = await getSiteName(reservation.idSite);
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${nomComplet}</td>
                <td>${catalogueLibelle}</td>
                <td>${nomSite}</td>
                <td>${dateDebut}</td>
                <td>${dateFin}</td>
                <td><span class="badge ${getStatutBadgeClass(reservation.statut)}">${reservation.statut || '-'}</span></td>
                <td>${dateReservation}</td>
                <td>${reservation.modePaiement || '-'}</td>
                <td>${reservation.montantReservation ? reservation.montantReservation + ' €' : '-'}</td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-reservation' data-id='${reservation.idReservation}' title='Modifier'>
                            <i class='fas fa-edit'></i>
                        </button>
                        ${reservation.statut !== 'Annulée' ? `<button class='btn btn-sm btn-outline-warning btn-annuler-reservation' data-id='${reservation.idReservation}' title='Annuler'>
                            <i class='fas fa-ban'></i>
                        </button>` : ''}
                        <button class='btn btn-sm btn-outline-danger btn-supprimer-reservation' data-id='${reservation.idReservation}' title='Supprimer'>
                            <i class='fas fa-trash'></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
            
            // Attacher les événements directement après avoir ajouté la ligne
            const modifierBtn = tr.querySelector('.btn-modifier-reservation');
            const annulerBtn = tr.querySelector('.btn-annuler-reservation');
            const supprimerBtn = tr.querySelector('.btn-supprimer-reservation');
            
            if (modifierBtn) {
                modifierBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton modifier, ID:', id);
                    loadReservationForEdit(id);
                });
            }
            
            if (annulerBtn) {
                annulerBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton annuler, ID:', id);
                    
                    if (!id || id === 'undefined' || id === 'null') {
                        console.error('ID invalide pour l\'annulation:', id);
                        showNotification('Erreur: ID de réservation invalide', 'danger');
                        return;
                    }
                    
                    annulerReservation(id);
                });
            }
            
            if (supprimerBtn) {
                supprimerBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton supprimer, ID:', id);
                    
                    if (!id || id === 'undefined' || id === 'null') {
                        console.error('ID invalide pour la suppression:', id);
                        showNotification('Erreur: ID de réservation invalide', 'danger');
                        return;
                    }
                    
                    deleteReservation(id);
                });
            }
        }
        
        console.log('Événements attachés pour', reservations.length, 'réservations');
    }
    
    // Charger une réservation pour modification
    async function loadReservationForEdit(id) {
        try {
            // Charger d'abord toutes les réservations pour récupérer les détails
            const endpoint = `${RESERVATIONS_ENDPOINT}/site/${userSiteId}`;
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            let reservationsArray = response;
            if (response && !Array.isArray(response)) {
                reservationsArray = [response];
            }
            
            const reservation = reservationsArray.find(r => r.idReservation == id);
            
            if (reservation) {
                // Normaliser l'ID du catalogue (camelCase et PascalCase)
                const catalogueId = reservation.idCatalogue || reservation.IdCatalogue;
                
                // Récupérer d'abord les infos du catalogue pour connaître le type
                try {
                    if (!catalogueId) {
                        console.error('❌ ID du catalogue manquant dans la réservation:', reservation);
                        throw new Error('ID du catalogue manquant');
                    }
                    
                    const catalogue = await apiCall(`/api/Catalogues/${catalogueId}`, {
                        method: 'GET'
                    });
                    
                    // Remplir le type de catalogue
                    if (catalogue && catalogue.idTypeCatalogue) {
                        document.getElementById('idTypeCatalogue').value = catalogue.idTypeCatalogue;
                        
                        // Déclencher l'événement change pour remplir le montant
                        const event = new Event('change');
                        document.getElementById('idTypeCatalogue').dispatchEvent(event);
                    }
                } catch (error) {
                    console.error('Erreur lors du chargement du catalogue:', error);
                }
                
                // Remplir le reste du formulaire
                const idClientValue = reservation.idClient || reservation.IdClient || '';
                
                // Remplir le champ caché avec l'ID du client
                document.getElementById('idClient').value = idClientValue;
                
                // Récupérer et remplir le nom complet du client dans l'input visible
                if (idClientValue) {
                    try {
                        const nomComplet = await getClientName(idClientValue);
                        document.getElementById('idClientInput').value = nomComplet || '';
                    } catch (error) {
                        console.error('Erreur lors de la récupération du nom du client:', error);
                        document.getElementById('idClientInput').value = '';
                    }
                } else {
                    document.getElementById('idClientInput').value = '';
                }
                
                document.getElementById('dateDebut').value = reservation.dateDebut ? reservation.dateDebut.split('T')[0] : '';
                document.getElementById('dateFin').value = reservation.dateFin ? reservation.dateFin.split('T')[0] : '';
                document.getElementById('montantReservation').value = reservation.montantReservation || '';
                document.getElementById('statut').value = reservation.statut || '';
                document.getElementById('modePaiement').value = reservation.modePaiement || '';
                document.getElementById('commentaire').value = reservation.commentaire || '';
                
                // Stocker l'ID du catalogue actuel pour la modification (normaliser camelCase/PascalCase)
                // Utiliser catalogueId déjà défini en haut de la fonction
                formReservation.setAttribute('data-current-catalogue', catalogueId);
                
                currentEditId = reservation.idReservation;
                
                // Changer le titre du modal
                document.getElementById('modalReservationLabel').textContent = 'Modifier la réservation';
                
                // Afficher le modal
                const modal = new bootstrap.Modal(document.getElementById('modalReservation'));
                modal.show();
            }
        } catch (error) {
            console.error('Erreur lors du chargement de la réservation:', error);
            showNotification('Erreur lors du chargement de la réservation', 'danger');
        }
    }
    
    // Annuler une réservation
    async function annulerReservation(id) {
        if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
            return;
        }
        
        try {
            console.log('Annulation de la réservation avec ID:', id);
            
            // Récupérer d'abord la réservation actuelle
            const endpoint = `${RESERVATIONS_ENDPOINT}/site/${userSiteId}`;
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            let reservationsArray = response;
            if (response && !Array.isArray(response)) {
                reservationsArray = [response];
            }
            
            const reservation = reservationsArray.find(r => r.idReservation == id);
            
            if (!reservation) {
                showNotification('Réservation non trouvée', 'danger');
                return;
            }
            
            // Préparer les données mises à jour
            const updatedData = {
                ...reservation,
                statut: 'Annulée'
            };
            
            // Mettre à jour la réservation
            const updateUrl = `${RESERVATIONS_ENDPOINT}/${id}`;
            console.log('URL de mise à jour:', updateUrl);
            
            await apiCall(updateUrl, {
                method: 'PUT',
                body: JSON.stringify(updatedData)
            });
            
            showNotification('Réservation annulée avec succès', 'success');
            loadReservations(); // Recharger la liste
            
        } catch (error) {
            console.error('Erreur lors de l\'annulation:', error);
            
            let errorMessage = 'Erreur lors de l\'annulation de la réservation';
            
            if (error.message.includes('HTTP 404')) {
                errorMessage = 'Erreur 404: Réservation non trouvée.';
            } else if (error.message.includes('HTTP 400')) {
                errorMessage = 'Erreur 400: Données invalides pour l\'annulation.';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'Erreur 500: Erreur interne du serveur lors de l\'annulation.';
            } else if (error.message.includes('HTTP 403')) {
                errorMessage = 'Erreur 403: Vous n\'avez pas les permissions pour annuler cette réservation.';
            }
            
            showNotification(errorMessage, 'danger');
        }
    }
    
    // Supprimer une réservation
    async function deleteReservation(id) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette réservation ?')) {
            return;
        }
        
        try {
            console.log('Suppression de la réservation avec ID:', id);
            const deleteUrl = `${RESERVATIONS_ENDPOINT}/${id}`;
            console.log('URL de suppression:', deleteUrl);
            
            await apiCall(deleteUrl, {
                method: 'DELETE'
            });
            
            showNotification('Réservation supprimée avec succès', 'success');
            loadReservations(); // Recharger la liste
            
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            
            let errorMessage = 'Erreur lors de la suppression de la réservation';
            
            if (error.message.includes('HTTP 404')) {
                errorMessage = 'Erreur 404: Réservation non trouvée ou déjà supprimée.';
            } else if (error.message.includes('HTTP 400')) {
                errorMessage = 'Erreur 400: Données invalides pour la suppression.';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'Erreur 500: Erreur interne du serveur lors de la suppression.';
            } else if (error.message.includes('HTTP 403')) {
                errorMessage = 'Erreur 403: Vous n\'avez pas les permissions pour supprimer cette réservation.';
            }
            
            showNotification(errorMessage, 'danger');
        }
    }
    
    // Gérer la soumission du formulaire
    if (formReservation) {
        formReservation.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('📝 SOUMISSION DU FORMULAIRE DE RÉSERVATION');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            
            const idTypeCatalogue = parseInt(document.getElementById('idTypeCatalogue').value) || 0;
            
            console.log('🔍 Type de catalogue sélectionné:', idTypeCatalogue);
            
            // Validation du type de catalogue
            if (!idTypeCatalogue || idTypeCatalogue <= 0) {
                console.error('❌ Type de catalogue non sélectionné');
                showNotification('❌ Veuillez sélectionner un type de chambre', 'warning');
                return;
            }
            console.log('✅ Type de catalogue validé:', idTypeCatalogue);
            
            let idCatalogue;
            
            // Si c'est une modification, utiliser le catalogue actuel s'il est du même type
            if (currentEditId) {
                const currentCatalogue = formReservation.getAttribute('data-current-catalogue');
                if (currentCatalogue) {
                    idCatalogue = parseInt(currentCatalogue);
                    console.log(`📦 Utilisation du catalogue existant: ${idCatalogue}`);
                }
            }
            
            // Sinon, trouver automatiquement un catalogue disponible
            if (!idCatalogue || isNaN(idCatalogue)) {
                console.log('🔎 Recherche d\'un catalogue disponible pour le type:', idTypeCatalogue);
                idCatalogue = await trouverCatalogueDisponible(idTypeCatalogue);
                
                if (!idCatalogue || isNaN(idCatalogue)) {
                    console.error('❌ Aucun catalogue disponible trouvé pour le type:', idTypeCatalogue);
                    showNotification('❌ AUCUNE CHAMBRE DISPONIBLE pour ce type!\n\n' +
                        'Toutes les chambres de ce type sont occupées ou réservées.\n\n' +
                        '💡 Solutions:\n' +
                        '• Choisissez un autre type de chambre\n' +
                        '• Attendez qu\'une chambre se libère\n' +
                        '• Vérifiez l\'état des chambres dans la page Catalogues', 
                        'danger');
                    return;
                }
                
                console.log(`✅ Catalogue automatiquement attribué: ${idCatalogue} (Type: ${idTypeCatalogue})`);
            }
            
            // Double vérification que idCatalogue est valide avant de continuer
            if (!idCatalogue || isNaN(idCatalogue) || idCatalogue <= 0) {
                console.error('❌ ID catalogue invalide après recherche:', idCatalogue);
                showNotification('❌ Erreur: ID de catalogue invalide. Impossible de créer la réservation.', 'danger');
                return;
            }
            
            // Récupérer le site de l'utilisateur connecté automatiquement
            const user = JSON.parse(sessionStorage.getItem('user') || '{}');
            const siteUtilisateur = user.idSite || user.IdSite;
            
            console.log('👤 Utilisateur:', user);
            console.log('🏢 Site utilisateur:', siteUtilisateur);
            
            // Récupérer les informations du client
            const idClient = parseInt(document.getElementById('idClient').value) || 0;
            let clientInfo = null;
            
            if (idClient > 0) {
                try {
                    console.log('📡 Récupération des informations du client:', idClient);
                    clientInfo = await apiCall(`${API_CONFIG.ENDPOINTS.CLIENTS}/${idClient}`, {
                        method: 'GET'
                    });
                    console.log('✅ Informations client récupérées:', clientInfo);
                } catch (error) {
                    console.error('❌ Erreur lors de la récupération des informations du client:', error);
                    showNotification('❌ Erreur lors de la récupération des informations du client', 'danger');
                    return;
                }
            }
            
            // Récupérer le nom complet et le téléphone du client
            const nomCompletClient = clientInfo ? (
                clientInfo.nomComplet || 
                clientInfo.NomComplet || 
                `${clientInfo.prenom || clientInfo.Prenom || ''} ${clientInfo.nom || clientInfo.Nom || ''}`.trim()
            ) : '';
            
            const telephoneClient = clientInfo ? (
                clientInfo.telephone || 
                clientInfo.Telephone || 
                ''
            ) : '';
            
            // Utiliser la date actuelle pour la date de réservation (sera confirmée par le backend)
            const dateActuelle = new Date().toISOString();
            
            const formData = {
                idReservation: 0, // Sera mis à jour selon l'opération
                idCatalogue: idCatalogue,
                idClient: idClient,
                idSite: siteUtilisateur, // Site de l'utilisateur connecté
                IdTypeCatalogue: idTypeCatalogue, // ID du type de catalogue (requis par l'API)
                NomCompletClient: nomCompletClient, // Nom complet du client (requis par l'API)
                TelephoneClient: telephoneClient, // Téléphone du client (requis par l'API)
                dateDebut: document.getElementById('dateDebut').value + 'T00:00:00.000Z',
                dateFin: document.getElementById('dateFin').value + 'T23:59:59.999Z',
                dateReservation: dateActuelle, // Date actuelle - peut être remplacée par le backend
                montantReservation: parseFloat(document.getElementById('montantReservation').value) || 0,
                statut: document.getElementById('statut').value || 'En attente',
                commentaire: document.getElementById('commentaire').value || '',
                modePaiement: document.getElementById('modePaiement').value
            };
            
            console.log('📦 Données de la réservation préparées:', formData);
            
            // Validations avec logs détaillés
            console.log('🔍 Validation des données...');
            
            if (!formData.idClient || formData.idClient <= 0) {
                console.error('❌ Client non sélectionné');
                showNotification('❌ Veuillez sélectionner un client', 'warning');
                return;
            }
            console.log('✅ Client validé:', formData.idClient);
            
            // Validation des champs requis par l'API
            if (!formData.IdTypeCatalogue || formData.IdTypeCatalogue <= 0) {
                console.error('❌ Type de catalogue invalide:', formData.IdTypeCatalogue);
                showNotification('❌ Erreur: Type de catalogue invalide', 'danger');
                return;
            }
            console.log('✅ Type de catalogue validé:', formData.IdTypeCatalogue);
            
            if (!formData.NomCompletClient || formData.NomCompletClient.trim() === '') {
                console.error('❌ Nom complet du client manquant');
                showNotification('❌ Erreur: Nom complet du client manquant', 'danger');
                return;
            }
            console.log('✅ Nom complet client validé:', formData.NomCompletClient);
            
            if (!formData.TelephoneClient || formData.TelephoneClient.trim() === '') {
                console.error('❌ Téléphone du client manquant');
                showNotification('❌ Erreur: Téléphone du client manquant. Veuillez compléter les informations du client.', 'danger');
                return;
            }
            console.log('✅ Téléphone client validé:', formData.TelephoneClient);
            
            if (!formData.idSite || formData.idSite <= 0) {
                console.error('❌ Site non trouvé');
                showNotification('❌ Erreur: Site utilisateur non trouvé. Veuillez vous reconnecter.', 'danger');
                return;
            }
            console.log('✅ Site validé:', formData.idSite);
            
            if (!formData.dateDebut || formData.dateDebut === 'T00:00:00.000Z') {
                console.error('❌ Date d\'arrivée manquante');
                showNotification('❌ Veuillez sélectionner une date d\'arrivée', 'warning');
                return;
            }
            console.log('✅ Date d\'arrivée validée:', formData.dateDebut);
            
            if (!formData.dateFin || formData.dateFin === 'T23:59:59.999Z') {
                console.error('❌ Date de départ manquante');
                showNotification('❌ Veuillez sélectionner une date de départ', 'warning');
                return;
            }
            console.log('✅ Date de départ validée:', formData.dateFin);
            
            // Vérifier que la date de départ est après la date d'arrivée
            const dateDebut = new Date(formData.dateDebut);
            const dateFin = new Date(formData.dateFin);
            if (dateFin <= dateDebut) {
                console.error('❌ Dates invalides: départ <= arrivée');
                showNotification('❌ La date de départ doit être après la date d\'arrivée', 'warning');
                return;
            }
            console.log('✅ Dates cohérentes');
            
            if (!formData.montantReservation || formData.montantReservation <= 0) {
                console.error('❌ Montant invalide:', formData.montantReservation);
                showNotification('❌ Le montant de la réservation doit être supérieur à 0', 'warning');
                return;
            }
            console.log('✅ Montant validé:', formData.montantReservation);
            
            if (!formData.statut) {
                console.error('❌ Statut manquant');
                showNotification('❌ Veuillez sélectionner un statut', 'warning');
                return;
            }
            console.log('✅ Statut validé:', formData.statut);
            
            if (!formData.modePaiement) {
                console.error('❌ Mode de paiement manquant');
                showNotification('❌ Veuillez sélectionner un mode de paiement', 'warning');
                return;
            }
            console.log('✅ Mode de paiement validé:', formData.modePaiement);
            
            // S'assurer que les valeurs numériques sont des nombres valides
            if (isNaN(formData.idCatalogue) || isNaN(formData.idClient) || 
                isNaN(formData.idSite) || isNaN(formData.montantReservation)) {
                console.error('❌ Valeurs numériques invalides:', {
                    idCatalogue: formData.idCatalogue,
                    idClient: formData.idClient,
                    idSite: formData.idSite,
                    montantReservation: formData.montantReservation
                });
                showNotification('❌ Erreur dans les valeurs numériques. Vérifiez les champs.', 'warning');
                return;
            }
            console.log('✅ Toutes les validations passées');
            
            try {
                let endpoint, method;
                
                if (currentEditId) {
                    // Pour la modification : PUT avec l'ID dans l'URL
                    endpoint = `${RESERVATIONS_ENDPOINT}/${currentEditId}`;
                    method = 'PUT';
                    // Ajouter l'idReservation dans les données pour les modifications
                    formData.idReservation = currentEditId;
                } else {
                    // Pour l'ajout : POST
                    endpoint = RESERVATIONS_ENDPOINT;
                    method = 'POST';
                    // Pour les nouvelles réservations, idReservation doit être 0
                    formData.idReservation = 0;
                }
                
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.log('📤 ENVOI DE LA RÉSERVATION');
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.log('🌐 Endpoint:', endpoint);
                console.log('🔧 Méthode:', method);
                console.log('📦 Données complètes:', formData);
                console.log('📄 JSON:', JSON.stringify(formData, null, 2));
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                
                const response = await apiCall(endpoint, {
                    method: method,
                    body: JSON.stringify(formData)
                });
                
                console.log('✅ SUCCÈS - Réponse reçue:', response);
                
                // Afficher le message de succès
                const successMessage = currentEditId ? 
                    '✅ Réservation modifiée avec succès !' : 
                    '✅ Réservation ajoutée avec succès !';
                showNotification(successMessage, 'success');
                
                // Réinitialiser le formulaire
                formReservation.reset();
                document.getElementById('idClientInput').value = '';
                document.getElementById('idClient').value = '';
                currentEditId = null;
                document.getElementById('modalReservationLabel').textContent = 'Ajouter une réservation';
                document.getElementById('statut').value = 'En attente';
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalReservation'));
                if (modal) {
                    modal.hide();
                }
                
                // Recharger la liste
                console.log('🔄 Rechargement de la liste des réservations...');
                await loadReservations();
                console.log('✅ Liste rechargée');
                
            } catch (error) {
                console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.error('❌ ERREUR LORS DE L\'ENREGISTREMENT');
                console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.error('Type d\'erreur:', error.name);
                console.error('Message:', error.message);
                console.error('Stack:', error.stack);
                console.error('Données envoyées:', JSON.stringify(formData, null, 2));
                console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                
                let errorMessage = '❌ Erreur lors de l\'enregistrement de la réservation';
                let shouldRetry = false;
                
                // Détecter si c'est une erreur de disponibilité de chambre
                if (error.message.includes('chambre') && error.message.includes('pas disponible')) {
                    console.log('🔄 Chambre non disponible, tentative de trouver une autre chambre...');
                    
                    // Si ce n'est pas une modification, essayer de trouver une autre chambre
                    if (!currentEditId && idTypeCatalogue) {
                        try {
                            // Exclure la chambre qui a échoué
                            const nouvelleChambre = await trouverCatalogueDisponible(idTypeCatalogue, idCatalogue);
                            
                            if (nouvelleChambre && nouvelleChambre !== idCatalogue) {
                                console.log(`✅ Nouvelle chambre trouvée: ${nouvelleChambre} (ancienne: ${idCatalogue})`);
                                // Mettre à jour l'ID de la chambre et réessayer
                                formData.idCatalogue = nouvelleChambre;
                                
                                // Réessayer la création de la réservation avec la nouvelle chambre
                                console.log('🔄 Nouvelle tentative avec la chambre', nouvelleChambre);
                                try {
                                    const retryResponse = await apiCall(endpoint, {
                                        method: method,
                                        body: JSON.stringify(formData)
                                    });
                                    
                                    console.log('✅ SUCCÈS avec la nouvelle chambre - Réponse reçue:', retryResponse);
                                    
                                    const successMessage = '✅ Réservation ajoutée avec succès ! (Chambre ' + nouvelleChambre + ')';
                                    showNotification(successMessage, 'success');
                                    
                                    // Réinitialiser le formulaire
                                    formReservation.reset();
                                    document.getElementById('idClientInput').value = '';
                                    document.getElementById('idClient').value = '';
                                    currentEditId = null;
                                    document.getElementById('modalReservationLabel').textContent = 'Ajouter une réservation';
                                    document.getElementById('statut').value = 'En attente';
                                    
                                    // Fermer le modal
                                    const modal = bootstrap.Modal.getInstance(document.getElementById('modalReservation'));
                                    if (modal) {
                                        modal.hide();
                                    }
                                    
                                    // Recharger la liste
                                    console.log('🔄 Rechargement de la liste des réservations...');
                                    await loadReservations();
                                    console.log('✅ Liste rechargée');
                                    
                                    return; // Sortir de la fonction en cas de succès
                                } catch (retryError) {
                                    console.error('❌ Nouvelle tentative échouée:', retryError);
                                    errorMessage = '❌ Aucune chambre disponible pour cette période. Veuillez choisir d\'autres dates ou un autre type de chambre.';
                                }
                            } else {
                                errorMessage = '❌ Aucune chambre disponible pour cette période. Veuillez choisir d\'autres dates ou un autre type de chambre.';
                            }
                        } catch (findError) {
                            console.error('❌ Erreur lors de la recherche d\'une autre chambre:', findError);
                            errorMessage = '❌ La chambre n\'est pas disponible pour cette période. Veuillez choisir d\'autres dates.';
                        }
                    } else {
                        errorMessage = '❌ La chambre n\'est pas disponible pour cette période. Veuillez choisir d\'autres dates.';
                    }
                } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                    errorMessage = '❌ Impossible de joindre le serveur. Vérifiez que le backend est accessible.';
                } else if (error.message.includes('HTTP 405')) {
                    errorMessage = '❌ Erreur 405: Méthode HTTP non autorisée. Vérifiez la configuration de l\'API.';
                } else if (error.message.includes('HTTP 400')) {
                    // Extraire le message d'erreur détaillé si disponible
                    try {
                        const errorMatch = error.message.match(/"message":\s*"([^"]+)"/);
                        if (errorMatch && errorMatch[1]) {
                            errorMessage = `❌ ${errorMatch[1]}`;
                        } else {
                            errorMessage = '❌ Erreur 400: Données invalides. Le serveur a rejeté les données.';
                        }
                    } catch (e) {
                        errorMessage = '❌ Erreur 400: Données invalides. Le serveur a rejeté les données.';
                    }
                } else if (error.message.includes('HTTP 500')) {
                    errorMessage = '❌ Erreur 500: Erreur interne du serveur. Contactez l\'administrateur.';
                } else if (error.message.includes('HTTP 404')) {
                    errorMessage = '❌ Erreur 404: Endpoint non trouvé. URL incorrecte.';
                } else if (error.message.includes('HTTP 401')) {
                    errorMessage = '❌ Erreur 401: Non autorisé. Veuillez vous reconnecter.';
                } else {
                    errorMessage = `❌ Erreur: ${error.message}`;
                }
                
                showNotification(errorMessage, 'danger');
                
                // Afficher les détails pour le debug
                console.log('💡 Pour déboguer, vérifiez:');
                console.log('1. Le backend est accessible sur:', API_CONFIG.BASE_URL);
                console.log('2. Les données envoyées ci-dessus');
                console.log('3. Le catalogue ID', formData.idCatalogue, 'existe-t-il dans la base de données?');
            }
        });
    }
    
    function getStatutBadgeClass(statut) {
        switch(statut) {
            case 'Confirmée': return 'bg-success';
            case 'Annulée': return 'bg-danger';
            case 'En attente': return 'bg-warning';
            default: return 'bg-secondary';
        }
    }
    
    // Initialisation
    loadTypesCatalogues();
    loadClients();
    loadReservations();
    
    // Afficher le site de l'utilisateur dans la console
    console.log('🏢 Site de l\'utilisateur:', userSiteId);
    
    // Réinitialiser le formulaire quand le modal est fermé
    document.getElementById('modalReservation').addEventListener('hidden.bs.modal', function() {
        formReservation.reset();
        document.getElementById('idClientInput').value = '';
        document.getElementById('idClient').value = '';
        currentEditId = null;
        formReservation.removeAttribute('data-current-catalogue');
        document.getElementById('modalReservationLabel').textContent = 'Ajouter une réservation';
        
        // Réinitialiser le statut par défaut
        document.getElementById('statut').value = 'En attente';
    });
    
    // Gestion de l'ouverture du modal pour ajouter une nouvelle réservation
    const btnOpenModal = document.querySelector('[data-bs-target="#modalReservation"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            // Réinitialiser le formulaire
            formReservation.reset();
            document.getElementById('idClientInput').value = '';
            document.getElementById('idClient').value = '';
            formReservation.removeAttribute('data-current-catalogue');
            
            // Recharger les données
            loadTypesCatalogues();
            loadClients();
            
            // S'assurer qu'on est en mode ajout
            currentEditId = null;
            
            // Définir le statut par défaut
            document.getElementById('statut').value = 'En attente';
            
            // Remettre le titre original
            document.getElementById('modalReservationLabel').textContent = 'Ajouter une réservation';
        });
    }
    
    // Fonction de filtrage des réservations
    async function filterReservations() {
        const searchTerm = searchInput.value.toLowerCase();
        const statut = statutFilter.value;
        const modePaiement = modePaiementFilter.value;
        const dateDebut = dateDebutFilter.value;
        const dateFin = dateFinFilter.value;
        
        if (allReservations.length === 0) {
            return;
        }
        
        let filteredReservations = [];
        
        for (const reservation of allReservations) {
            // Récupérer les données complètes pour le filtrage
            const nomComplet = await getClientName(reservation.idClient);
            const catalogueId = reservation.idCatalogue || reservation.IdCatalogue;
            const catalogueLibelle = await getCatalogueLibelle(catalogueId);
            const nomSite = await getSiteName(reservation.idSite);
            
            // Vérifier la recherche textuelle
            const matchesSearch = !searchTerm || 
                nomComplet.toLowerCase().includes(searchTerm) ||
                catalogueLibelle.toLowerCase().includes(searchTerm) ||
                nomSite.toLowerCase().includes(searchTerm) ||
                (reservation.statut && reservation.statut.toLowerCase().includes(searchTerm)) ||
                (reservation.modePaiement && reservation.modePaiement.toLowerCase().includes(searchTerm)) ||
                (reservation.montantReservation && reservation.montantReservation.toString().includes(searchTerm));
            
            // Vérifier le filtre de statut
            const matchesStatut = !statut || reservation.statut === statut;
            
            // Vérifier le filtre de mode de paiement
            const matchesModePaiement = !modePaiement || reservation.modePaiement === modePaiement;
            
            // Vérifier le filtre de date de début
            const matchesDateDebut = !dateDebut || (reservation.dateDebut && reservation.dateDebut.split('T')[0] >= dateDebut);
            
            // Vérifier le filtre de date de fin
            const matchesDateFin = !dateFin || (reservation.dateFin && reservation.dateFin.split('T')[0] <= dateFin);
            
            if (matchesSearch && matchesStatut && matchesModePaiement && matchesDateDebut && matchesDateFin) {
                filteredReservations.push(reservation);
            }
        }
        
        // Afficher les réservations filtrées
        await renderReservations(filteredReservations);
    }
    
    // Fonction pour effacer tous les filtres
    function clearAllFilters() {
        searchInput.value = '';
        statutFilter.value = '';
        modePaiementFilter.value = '';
        dateDebutFilter.value = '';
        dateFinFilter.value = '';
        
        // Recharger toutes les réservations
        renderReservations(allReservations);
    }
    
    // Événements de filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterReservations);
    }
    
    if (statutFilter) {
        statutFilter.addEventListener('change', filterReservations);
    }
    
    if (modePaiementFilter) {
        modePaiementFilter.addEventListener('change', filterReservations);
    }
    
    if (dateDebutFilter) {
        dateDebutFilter.addEventListener('change', filterReservations);
    }
    
    if (dateFinFilter) {
        dateFinFilter.addEventListener('change', filterReservations);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}); 