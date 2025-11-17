document.addEventListener('DOMContentLoaded', function() {
    // Initialiser window.userSiteId depuis la session si nécessaire
    if (!window.userSiteId) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.userSiteId = user.idSite || user.IdSite;
    }

    const tableCommandes = document.getElementById('tableCommandes');
    const searchInput = document.getElementById('searchInput');
    const disponibiliteFilter = document.getElementById('disponibiliteFilter');
    const typeChambreFilter = document.getElementById('typeChambreFilter');
    
    // Éléments du modal
    const modalCommande = document.getElementById('modalCommande');
    const modalCommandeLabel = document.getElementById('modalCommandeLabel');
    const formCommande = document.getElementById('form-commande');
    const saveCommandeBtn = document.getElementById('saveCommande');
    
    // Configuration des endpoints - Utilisation de la configuration centralisée
    const CLIENTS_ENDPOINT = API_CONFIG.ENDPOINTS.CLIENTS_BY_SITE;
    const CATALOGUES_ENDPOINT = API_CONFIG.ENDPOINTS.CATALOGUES_BY_SITE;
    const RESERVATIONS_ENDPOINT = API_CONFIG.ENDPOINTS.RESERVATIONS;

    // Variable pour stocker les commandes chargées depuis l'API
    let commandesData = [];

    // Fonction pour obtenir la classe CSS du statut
    function getStatusClass(statut) {
        switch(statut) {
            case 'Confirmee':
                return 'status-confirmee';
            case 'En attente':
                return 'status-en-attente';
            case 'Annulee':
                return 'status-annulee';
            case 'Nuité':
                return 'status-sejour';
            default:
                return 'status-sejour';
        }
    }

    // Fonction pour calculer la durée entre deux dates
    function calculateDuration(dateArrivee, dateDepart) {
        const arrivee = new Date(dateArrivee);
        const depart = new Date(dateDepart);
        const diffTime = Math.abs(depart - arrivee);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    // Fonction pour formater la date
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    }
    
    // Fonction pour charger les commandes/réservations depuis l'API
    async function loadCommandes() {
        try {
            console.log('Chargement des commandes/réservations depuis l\'API...');
            const endpoint = `${RESERVATIONS_ENDPOINT}/site/${window.userSiteId}`;
            
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('Réservations reçues:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let reservationsArray = response;
            if (response && !Array.isArray(response)) {
                reservationsArray = [response];
            }
            
            // Transformer les réservations en format commandes
            if (reservationsArray && Array.isArray(reservationsArray)) {
                commandesData = await Promise.all(reservationsArray.map(async (reservation) => {
                    // Récupérer les informations du client et du catalogue
                    const clientName = await getClientName(reservation.idClient);
                    const catalogueName = await getCatalogueName(reservation.idCatalogue);
                    
                    return {
                        numero: reservation.idReservation?.toString() || 'N/A',
                        client: clientName,
                        chambre: catalogueName,
                        heureArrivee: reservation.dateDebut ? new Date(reservation.dateDebut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '-',
                        dates: reservation.dateDebut ? formatDate(reservation.dateDebut) : '-',
                        typeCommande: reservation.modePaiement || 'Nuité',
                        statut: reservation.statut || 'En attente',
                        duree: calculateDuration(reservation.dateDebut, reservation.dateFin),
                        dateArrivee: reservation.dateDebut ? reservation.dateDebut.split('T')[0] : '',
                        dateDepart: reservation.dateFin ? reservation.dateFin.split('T')[0] : '',
                        idReservation: reservation.idReservation
                    };
                }));
                
                renderCommandes();
            } else {
                console.warn('Format de réponse invalide:', response);
                commandesData = [];
                renderCommandes();
            }
        } catch (error) {
            console.error('Erreur lors du chargement des commandes:', error);
            showNotification('Erreur lors du chargement des commandes. Les données seront affichées quand le backend sera disponible.', 'warning');
            commandesData = [];
            renderCommandes();
        }
    }
    
    // Fonction pour récupérer le nom du client
    async function getClientName(idClient) {
        if (!idClient) return 'N/A';
        
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.CLIENTS}/${idClient}`, {
                method: 'GET'
            });
            return response.nomComplet || `${response.prenom} ${response.nom}` || 'N/A';
        } catch (error) {
            console.error(`Erreur lors de la récupération du client ${idClient}:`, error);
            return 'N/A';
        }
    }
    
    // Fonction pour récupérer le nom du catalogue
    async function getCatalogueName(idCatalogue) {
        if (!idCatalogue) return 'N/A';
        
        try {
            const response = await apiCall(`${API_CONFIG.ENDPOINTS.CATALOGUES}/${idCatalogue}`, {
                method: 'GET'
            });
            return response.numeroChambre || 'N/A';
        } catch (error) {
            console.error(`Erreur lors de la récupération du catalogue ${idCatalogue}:`, error);
            return 'N/A';
        }
    }
    
    // Fonction pour charger les clients
    async function loadClients() {
        try {
            const response = await apiCall(CLIENTS_ENDPOINT, {
                method: 'GET'
            });
            
            const clients = response;
            const selectClient = document.getElementById('clientCommande');
            
            if (selectClient) {
                selectClient.innerHTML = '<option value="" disabled selected>Sélectionner un client</option>';
                
                let clientsArray = clients;
                if (clients && !Array.isArray(clients)) {
                    clientsArray = [clients];
                }
                
                if (clientsArray && Array.isArray(clientsArray)) {
                    clientsArray.forEach(client => {
                        const option = document.createElement('option');
                        option.value = client.idClient;
                        option.textContent = client.nomComplet;
                        selectClient.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des clients:', error);
            showNotification('Erreur lors du chargement des clients', 'danger');
        }
    }
    
    // Fonction pour charger les chambres
    async function loadChambres() {
        try {
            const response = await apiCall(CATALOGUES_ENDPOINT, {
                method: 'GET'
            });
            
            const chambres = response;
            const selectChambre = document.getElementById('chambreCommande');
            
            if (selectChambre) {
                selectChambre.innerHTML = '<option value="" disabled selected>Sélectionner une chambre</option>';
                
                let chambresArray = chambres;
                if (chambres && !Array.isArray(chambres)) {
                    chambresArray = [chambres];
                }
                
                if (chambresArray && Array.isArray(chambresArray)) {
                    chambresArray.forEach(chambre => {
                        const option = document.createElement('option');
                        option.value = chambre.idCatalogue;
                        option.textContent = chambre.numeroChambre;
                        selectChambre.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement des chambres:', error);
            showNotification('Erreur lors du chargement des chambres', 'danger');
        }
    }

    // Fonction pour afficher les commandes
    function renderCommandes(commandes = commandesData) {
        if (!tableCommandes) return;
        
        const tbody = tableCommandes.querySelector('tbody');
        tbody.innerHTML = '';
        
        commandes.forEach((commande, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${commande.numero}</td>
                <td>${commande.client}</td>
                <td>${commande.chambre}</td>
                <td>${commande.heureArrivee}</td>
                <td>${commande.dates}</td>
                <td>${commande.typeCommande}</td>
                <td><span class="${getStatusClass(commande.statut)}">${commande.statut}</span></td>
                <td>${commande.duree}</td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-commande' data-index='${index}' title='Modifier'>
                            <i class='fas fa-edit'></i>
                        </button>
                        ${commande.statut === 'Annulee' ? 
                            '<button class="btn btn-sm btn-outline-secondary" disabled title="Annuler"><i class="fas fa-ban"></i></button>' :
                            '<button class="btn btn-sm btn-outline-danger btn-annuler-commande" data-index="' + index + '" title="Annuler"><i class="fas fa-ban"></i></button>'
                        }
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Gestion des boutons modifier
        tbody.querySelectorAll('.btn-modifier-commande').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const commande = commandes[idx];
                
                // Changer le titre du modal
                modalCommandeLabel.textContent = 'Modifier la commande';
                
                // Remplir le modal
                document.getElementById('numeroCommande').value = commande.numero;
                
                // Charger les données et sélectionner les bonnes valeurs
                loadClients().then(() => {
                    document.getElementById('clientCommande').value = commande.client;
                });
                
                loadChambres().then(() => {
                    document.getElementById('chambreCommande').value = commande.chambre;
                });
                
                document.getElementById('heureArrivee').value = commande.heureArrivee;
                document.getElementById('dateArrivee').value = commande.dateArrivee;
                document.getElementById('dateDepart').value = commande.dateDepart;
                document.getElementById('typeCommande').value = commande.typeCommande;
                document.getElementById('statutCommande').value = commande.statut;
                
                // Stocker l'index pour la sauvegarde
                formCommande.setAttribute('data-edit-index', idx);
                
                const modal = new bootstrap.Modal(modalCommande);
                modal.show();
            });
        });
        
        // Gestion des boutons annuler
        tbody.querySelectorAll('.btn-annuler-commande').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const commande = commandes[idx];
                
                if (confirm(`Êtes-vous sûr de vouloir annuler la commande ${commande.numero} ?`)) {
                    commandes[idx].statut = 'Annulee';
                    renderCommandes();
                    showNotification('Commande annulée avec succès !', 'success');
                }
            });
        });
    }

    // Fonction de recherche et filtrage
    function filterCommandes() {
        const searchTerm = searchInput.value.toLowerCase();
        const statut = disponibiliteFilter.value;
        const typeCommande = typeChambreFilter.value;
        
        let filteredCommandes = commandesData.filter(commande => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                commande.numero.toLowerCase().includes(searchTerm) ||
                commande.client.toLowerCase().includes(searchTerm) ||
                commande.chambre.toLowerCase().includes(searchTerm) ||
                commande.typeCommande.toLowerCase().includes(searchTerm) ||
                commande.statut.toLowerCase().includes(searchTerm) ||
                commande.duree.toLowerCase().includes(searchTerm);
            
            // Filtre par statut
            const matchesStatut = !statut || commande.statut === statut;
            
            // Filtre par type de commande
            const matchesTypeCommande = !typeCommande || commande.typeCommande === typeCommande;
            
            return matchesSearch && matchesStatut && matchesTypeCommande;
        });
        
        renderCommandes(filteredCommandes);
    }

    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterCommandes);
    }
    
    if (disponibiliteFilter) {
        disponibiliteFilter.addEventListener('change', filterCommandes);
    }
    
    if (typeChambreFilter) {
        typeChambreFilter.addEventListener('change', filterCommandes);
    }
    
    // Gestion de la sauvegarde dans le modal
    if (saveCommandeBtn) {
        saveCommandeBtn.addEventListener('click', function() {
            const editIndex = formCommande.getAttribute('data-edit-index');
            
            // Validation des champs obligatoires
            const client = document.getElementById('clientCommande').value;
            const chambre = document.getElementById('chambreCommande').value;
            const heureArrivee = document.getElementById('heureArrivee').value;
            const dateArrivee = document.getElementById('dateArrivee').value;
            const dateDepart = document.getElementById('dateDepart').value;
            const typeCommande = document.getElementById('typeCommande').value;
            const statut = document.getElementById('statutCommande').value;
            
            if (!client || !chambre || !heureArrivee || !dateArrivee || !dateDepart || !typeCommande || !statut) {
                showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
                return;
            }
            
            if (editIndex !== null) {
                // Mode modification
                const idx = parseInt(editIndex);
                const commande = commandesData[idx];
                
                // Mettre à jour les données
                commande.heureArrivee = heureArrivee;
                commande.dateArrivee = dateArrivee;
                commande.dateDepart = dateDepart;
                commande.typeCommande = typeCommande;
                commande.statut = statut;
                
                // Mettre à jour les champs calculés
                commande.dates = formatDate(commande.dateArrivee);
                commande.duree = calculateDuration(commande.dateArrivee, commande.dateDepart);
                
                showNotification('Commande modifiée avec succès !', 'success');
            } else {
                // Mode ajout
                const newCommande = {
                    numero: '100' + (commandesData.length + 1),
                    client: document.getElementById('clientCommande').options[document.getElementById('clientCommande').selectedIndex].text,
                    chambre: document.getElementById('chambreCommande').options[document.getElementById('chambreCommande').selectedIndex].text,
                    heureArrivee: heureArrivee,
                    dates: formatDate(dateArrivee),
                    typeCommande: typeCommande,
                    statut: statut,
                    duree: calculateDuration(dateArrivee, dateDepart),
                    dateArrivee: dateArrivee,
                    dateDepart: dateDepart
                };
                
                commandesData.push(newCommande);
                showNotification('Commande ajoutée avec succès !', 'success');
            }
            
            // Re-rendre le tableau
            renderCommandes();
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(modalCommande);
            if (modal) modal.hide();
            
            // Nettoyer le formulaire
            formCommande.removeAttribute('data-edit-index');
            formCommande.reset();
            modalCommandeLabel.textContent = 'Ajouter une commande';
        });
    }

    // Fonction pour afficher les notifications
    function showNotification(message, type = 'info') {
        // Créer une notification Bootstrap
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(alertDiv);
        
        // Auto-supprimer après 5 secondes
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.parentNode.removeChild(alertDiv);
            }
        }, 5000);
    }

    // Gestion du toggle sidebar
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            document.getElementById('wrapper').classList.toggle('toggled');
        });
    }

    // Gestion de la déconnexion
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                sessionStorage.removeItem('user');
                window.location.href = '../index.html';
            }
        });
    }

    // Initialiser l'affichage
    console.log('🚀 Chargement initial des commandes de chambre...');
    
    // Charger les données depuis l'API
    loadCommandes();
    loadClients();
    loadChambres();
    
    // Gestion de l'ouverture du modal pour ajouter une nouvelle commande
    modalCommande.addEventListener('show.bs.modal', function(event) {
        // Si c'est pour ajouter (pas d'index d'édition)
        if (!formCommande.getAttribute('data-edit-index')) {
            modalCommandeLabel.textContent = 'Ajouter une commande';
            formCommande.reset();
            
            // Charger les données fraîches
            loadClients();
            loadChambres();
        }
    });
    
    // Gestion de la fermeture du modal
    modalCommande.addEventListener('hidden.bs.modal', function() {
        formCommande.reset();
        formCommande.removeAttribute('data-edit-index');
        modalCommandeLabel.textContent = 'Ajouter une commande';
    });
}); 