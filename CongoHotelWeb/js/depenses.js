document.addEventListener('DOMContentLoaded', function() {
    // Récupérer l'idSite et l'idUtilisateur depuis la session
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const userSiteId = user.idSite || user.IdSite;
    const userId = user.idUtilisateur || user.IdUtilisateur;
    
    console.log('🚀 Initialisation de la page des dépenses');
    console.log('ID Site utilisateur:', userSiteId);
    console.log('ID Utilisateur:', userId);

    const formDepense = document.getElementById('depenseForm');
    const tableDepenses = document.getElementById('table-depenses');
    const searchInput = document.getElementById('searchLibelle');
    const filterType = document.getElementById('filterType');
    const filterDateDebut = document.getElementById('filterDateDebut');
    const filterDateFin = document.getElementById('filterDateFin');
    
    let currentEditId = null;
    let allDepenses = [];
    
    // Configuration des endpoints - Utilisation de la configuration centralisée
    const DEPENSES_ENDPOINT = API_CONFIG.ENDPOINTS.DEPENSES;
    
    // Charger les dépenses depuis l'API
    async function loadDepenses() {
        try {
            console.log('📡 Chargement des dépenses...');
            
            // Essayer différents endpoints
            let response;
            try {
                response = await apiCall(`${DEPENSES_ENDPOINT}/site/${userSiteId}`, {
                    method: 'GET'
                });
            } catch (error) {
                console.log('Essai avec un autre endpoint...');
                response = await apiCall(`${DEPENSES_ENDPOINT}?idSite=${userSiteId}`, {
                    method: 'GET'
                });
            }
            
            console.log('Réponse de l\'API:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let depensesArray = response;
            if (response && !Array.isArray(response)) {
                depensesArray = [response];
            }
            
            if (depensesArray && Array.isArray(depensesArray)) {
                allDepenses = depensesArray;
                console.log('✅ Dépenses chargées:', allDepenses.length);
                await renderDepenses(allDepenses);
            } else {
                console.warn('Format de réponse inattendu:', response);
                allDepenses = [];
                renderDepenses([]);
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des dépenses:', error);
            showNotification('Erreur lors du chargement des dépenses', 'danger');
            
            // Afficher un message dans le tableau
            const tbody = document.getElementById('depensesTableBody');
            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="8" class="text-center text-muted">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            Erreur lors du chargement des dépenses
                        </td>
                    </tr>
                `;
            }
        }
    }
    
    // Afficher les dépenses dans le tableau
    async function renderDepenses(depenses) {
        const tbody = document.getElementById('depensesTableBody');
        
        if (!tbody) {
            console.error('❌ Element tbody non trouvé');
            return;
        }
        
        tbody.innerHTML = '';
        
        if (!depenses || depenses.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted">
                        <i class="fas fa-inbox me-2"></i>
                        Aucune dépense trouvée
                    </td>
                </tr>
            `;
            return;
        }
        
        for (const depense of depenses) {
            // Récupérer le nom de l'utilisateur si disponible
            let nomUtilisateur = 'N/A';
            if (depense.idUtilisateur) {
                try {
                    const utilisateur = await apiCall(`${API_CONFIG.ENDPOINTS.USERS}/${depense.idUtilisateur}`, {
                        method: 'GET'
                    });
                    nomUtilisateur = `${utilisateur.nomUtilisateur || ''} ${utilisateur.prenomUtilisateur || ''}`.trim();
                } catch (error) {
                    console.error('Erreur lors du chargement de l\'utilisateur:', error);
                }
            }
            
            // Récupérer le nom du site si disponible
            let nomSite = 'N/A';
            if (depense.idSite) {
                try {
                    const site = await apiCall(`${API_CONFIG.ENDPOINTS.SITES}/${depense.idSite}`, {
                        method: 'GET'
                    });
                    nomSite = site.nomSite || 'N/A';
                } catch (error) {
                    console.error('Erreur lors du chargement du site:', error);
                }
            }
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${depense.libelle || depense.Libelle || '-'}</td>
                <td><span class="badge bg-secondary">${depense.type || depense.Type || '-'}</span></td>
                <td class="text-end fw-bold">${formatMontant(depense.montant || depense.Montant || 0)}</td>
                <td><span class="badge bg-info">${depense.devise || depense.Devise || 'USD'}</span></td>
                <td>${formatDate(depense.dateDepense || depense.DateDepense)}</td>
                <td>${nomUtilisateur}</td>
                <td>${nomSite}</td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-sm btn-outline-primary btn-modifier-depense" data-id="${depense.idDepense || depense.IdDepense}" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger btn-supprimer-depense" data-id="${depense.idDepense || depense.IdDepense}" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }
        
        // Attacher les événements aux boutons
        attachButtonEvents();
    }
    
    // Attacher les événements aux boutons
    function attachButtonEvents() {
        // Boutons modifier
        document.querySelectorAll('.btn-modifier-depense').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                editDepense(id);
            });
        });
        
        // Boutons supprimer
        document.querySelectorAll('.btn-supprimer-depense').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                const depense = allDepenses.find(d => (d.idDepense || d.IdDepense) == id);
                if (depense) {
                    deleteDepense(id, depense.libelle || depense.Libelle, `${formatMontant(depense.montant || depense.Montant)} ${depense.devise || depense.Devise}`);
                }
            });
        });
    }
    
    // Modifier une dépense
    function editDepense(id) {
        const depense = allDepenses.find(d => (d.idDepense || d.IdDepense) == id);
        if (!depense) {
            showNotification('Dépense non trouvée', 'danger');
            return;
        }
        
        currentEditId = id;
        document.getElementById('depenseId').value = id;
        document.getElementById('libelle').value = depense.libelle || depense.Libelle || '';
        document.getElementById('type').value = depense.type || depense.Type || 'Exploitation';
        document.getElementById('devise').value = depense.devise || depense.Devise || 'USD';
        document.getElementById('montant').value = depense.montant || depense.Montant || 0;
        document.getElementById('dateDepense').value = (depense.dateDepense || depense.DateDepense || '').split('T')[0];
        document.getElementById('modalTitle').textContent = 'Modifier la Dépense';
        
        // Ouvrir le modal
        const modal = new bootstrap.Modal(document.getElementById('modalDepense'));
        modal.show();
    }
    
    // Supprimer une dépense
    function deleteDepense(id, libelle, montant) {
        currentEditId = id;
        document.getElementById('deleteDepenseLibelle').textContent = libelle;
        document.getElementById('deleteDepenseMontant').textContent = montant;
        
        // Ouvrir le modal de confirmation
        const modal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
        modal.show();
    }
    
    // Confirmer la suppression
    window.confirmDeleteDepense = async function() {
        if (!currentEditId) return;
        
        try {
            console.log('🗑️ Suppression de la dépense:', currentEditId);
            
            await apiCall(`${DEPENSES_ENDPOINT}/${currentEditId}`, {
                method: 'DELETE'
            });
            
            console.log('✅ Dépense supprimée avec succès');
            showNotification('Dépense supprimée avec succès', 'success');
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('confirmDeleteModal'));
            if (modal) modal.hide();
            
            // Recharger les dépenses
            await loadDepenses();
        } catch (error) {
            console.error('❌ Erreur lors de la suppression:', error);
            showNotification('Erreur lors de la suppression de la dépense', 'danger');
        }
        
        currentEditId = null;
    };
    
    // Sauvegarder une dépense
    async function saveDepense() {
        try {
            // Validation du formulaire
            const form = document.getElementById('depenseForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const depenseData = {
                libelle: document.getElementById('libelle').value.trim(),
                type: document.getElementById('type').value,
                devise: document.getElementById('devise').value,
                montant: parseFloat(document.getElementById('montant').value),
                dateDepense: document.getElementById('dateDepense').value + 'T00:00:00.000Z',
                idUtilisateur: userId,
                idSite: userSiteId
            };
            
            // Validation des données
            if (!depenseData.libelle || !depenseData.type || !depenseData.devise || 
                !depenseData.montant || !depenseData.dateDepense) {
                showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
                return;
            }
            
            if (depenseData.montant <= 0) {
                showNotification('Le montant doit être supérieur à 0', 'warning');
                return;
            }
            
            console.log('💾 Sauvegarde de la dépense:', depenseData);
            
            let endpoint, method;
            if (currentEditId) {
                // Modification
                endpoint = `${DEPENSES_ENDPOINT}/${currentEditId}`;
                method = 'PUT';
                depenseData.idDepense = currentEditId;
            } else {
                // Création
                endpoint = DEPENSES_ENDPOINT;
                method = 'POST';
                depenseData.idDepense = 0;
            }
            
            await apiCall(endpoint, {
                method: method,
                body: JSON.stringify(depenseData)
            });
            
            const action = currentEditId ? 'modifiée' : 'créée';
            console.log(`✅ Dépense ${action} avec succès`);
            showNotification(`Dépense ${action} avec succès`, 'success');
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalDepense'));
            if (modal) modal.hide();
            
            // Recharger les dépenses
            await loadDepenses();
            
            // Réinitialiser
            currentEditId = null;
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde:', error);
            showNotification('Erreur lors de la sauvegarde de la dépense', 'danger');
        }
    }
    
    // Réinitialiser le formulaire
    function resetForm() {
        document.getElementById('depenseForm').reset();
        document.getElementById('depenseId').value = '';
        document.getElementById('modalTitle').textContent = 'Ajouter une Dépense';
        currentEditId = null;
        
        // Remettre la date par défaut à aujourd'hui
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('dateDepense').value = today;
        
        // Définir les valeurs par défaut
        document.getElementById('type').value = 'Exploitation';
        document.getElementById('devise').value = 'USD';
    }
    
    // Filtrer les dépenses
    async function filterDepenses() {
        const searchLibelle = searchInput?.value.toLowerCase() || '';
        const typeFilter = filterType?.value || '';
        const dateDebut = filterDateDebut?.value || '';
        const dateFin = filterDateFin?.value || '';
        
        let filtered = allDepenses.filter(depense => {
            // Filtre par libellé
            if (searchLibelle && !(depense.libelle || depense.Libelle || '').toLowerCase().includes(searchLibelle)) {
                return false;
            }
            
            // Filtre par type
            if (typeFilter && (depense.type || depense.Type) !== typeFilter) {
                return false;
            }
            
            // Filtre par date de début
            if (dateDebut) {
                const depenseDate = new Date(depense.dateDepense || depense.DateDepense);
                if (depenseDate < new Date(dateDebut)) {
                    return false;
                }
            }
            
            // Filtre par date de fin
            if (dateFin) {
                const depenseDate = new Date(depense.dateDepense || depense.DateDepense);
                if (depenseDate > new Date(dateFin)) {
                    return false;
                }
            }
            
            return true;
        });
        
        await renderDepenses(filtered);
    }
    
    // Réinitialiser les filtres
    window.resetFilters = function() {
        if (searchInput) searchInput.value = '';
        if (filterType) filterType.value = '';
        if (filterDateDebut) filterDateDebut.value = '';
        if (filterDateFin) filterDateFin.value = '';
        renderDepenses(allDepenses);
    };
    
    // Fonctions utilitaires
    function formatMontant(montant) {
        return new Intl.NumberFormat('fr-FR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(montant || 0);
    }
    
    function formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    }
    
    // Gestionnaires d'événements
    if (formDepense) {
        formDepense.addEventListener('submit', function(e) {
            e.preventDefault();
            saveDepense();
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', filterDepenses);
    }
    
    if (filterType) {
        filterType.addEventListener('change', filterDepenses);
    }
    
    if (filterDateDebut) {
        filterDateDebut.addEventListener('change', filterDepenses);
    }
    
    if (filterDateFin) {
        filterDateFin.addEventListener('change', filterDepenses);
    }
    
    // Réinitialiser le formulaire quand le modal se ferme
    const modalDepense = document.getElementById('modalDepense');
    if (modalDepense) {
        modalDepense.addEventListener('hidden.bs.modal', function() {
            resetForm();
        });
        
        // Définir les valeurs par défaut à l'ouverture du modal pour une nouvelle dépense
        modalDepense.addEventListener('show.bs.modal', function() {
            if (!currentEditId) {
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('dateDepense').value = today;
                document.getElementById('type').value = 'Exploitation';
                document.getElementById('devise').value = 'USD';
            }
        });
    }
    
    // Initialisation
    loadDepenses();
    
    console.log('✅ Page des dépenses initialisée');
});
