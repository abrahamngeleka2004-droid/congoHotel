document.addEventListener('DOMContentLoaded', function() {
    const formPaiement = document.getElementById('form-paiement');
    const tablePaiements = document.getElementById('table-paiements');

    // Configuration des endpoints API
    const PAIEMENTS_ENDPOINT = API_CONFIG.ENDPOINTS.PAIEMENTS;

    // Fonction pour charger les paiements depuis l'API
    async function getPaiements() {
        try {
            console.log('Chargement des paiements depuis l\'API...');
            const endpoint = `${PAIEMENTS_ENDPOINT}/site/${window.userSiteId}`;
            
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('Paiements reçus:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let paiementsArray = response;
            if (response && !Array.isArray(response)) {
                paiementsArray = [response];
            }
            
            return paiementsArray || [];
        } catch (error) {
            console.error('Erreur lors du chargement des paiements:', error);
            showNotification('Erreur lors du chargement des paiements. Les données seront affichées quand le backend sera disponible.', 'warning');
            return [];
        }
    }
    
    // Fonction pour sauvegarder un paiement via l'API
    async function savePaiement(paiement) {
        try {
            const response = await apiCall(PAIEMENTS_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(paiement)
            });
            
            return response;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde du paiement:', error);
            throw error;
        }
    }
    
    // Fonction pour supprimer un paiement via l'API
    async function deletePaiement(idPaiement) {
        try {
            await apiCall(`${PAIEMENTS_ENDPOINT}/${idPaiement}`, {
                method: 'DELETE'
            });
        } catch (error) {
            console.error('Erreur lors de la suppression du paiement:', error);
            throw error;
        }
    }

    let currentPagePaiements = 1;
    const rowsPerPagePaiements = 15;

    async function renderPaiements(page = 1) {
        if (!tablePaiements) return;
        const paiements = await getPaiements();
        const tbody = tablePaiements.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (!paiements || paiements.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" class="text-center text-muted">Aucun paiement trouvé</td></tr>';
            return;
        }
        
        // Pagination
        const totalRows = paiements.length;
        const totalPages = Math.ceil(totalRows / rowsPerPagePaiements);
        currentPagePaiements = Math.max(1, Math.min(page, totalPages));
        const start = (currentPagePaiements - 1) * rowsPerPagePaiements;
        const end = start + rowsPerPagePaiements;
        const pagePaiements = paiements.slice(start, end);
        
        pagePaiements.forEach((p) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.refPaiement || '-'}</td>
                <td>${p.designationArticle || '-'}</td>
                <td>${p.codeTva || '-'}</td>
                <td>${p.prixHT || 0}</td>
                <td>${p.prixTTC || 0}</td>
                <td>${p.quantite || 0}</td>
                <td>${p.prixTotalHT || 0}</td>
                <td>${p.prixTotalTTC || 0}</td>
                <td>${p.taux || 0}</td>
                <td>${p.datePaiement ? new Date(p.datePaiement).toLocaleDateString('fr-FR') : '-'}</td>
                <td>${p.nomsClient || '-'}</td>
                <td>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-paiement' data-id='${p.idPaiement}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Suppression
        tbody.querySelectorAll('.btn-supprimer-paiement').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idPaiement = this.getAttribute('data-id');
                
                if (confirm('Êtes-vous sûr de vouloir supprimer ce paiement ?')) {
                    try {
                        await deletePaiement(idPaiement);
                        showNotification('Paiement supprimé avec succès', 'success');
                        await renderPaiements();
                    } catch (error) {
                        showNotification('Erreur lors de la suppression du paiement', 'danger');
                    }
                }
            });
        });
        
        // Pagination controls
        let paginationDiv = document.getElementById('pagination-paiements');
        if (!paginationDiv) {
            paginationDiv = document.createElement('div');
            paginationDiv.id = 'pagination-paiements';
            paginationDiv.className = 'd-flex justify-content-center align-items-center mt-3';
            tablePaiements.parentNode.appendChild(paginationDiv);
        }
        paginationDiv.innerHTML = '';
        if (totalPages > 1) {
            const prevBtn = document.createElement('button');
            prevBtn.textContent = 'Précédent';
            prevBtn.className = 'btn btn-outline-secondary btn-sm me-2';
            prevBtn.disabled = currentPagePaiements === 1;
            prevBtn.onclick = () => renderPaiements(currentPagePaiements - 1);
            paginationDiv.appendChild(prevBtn);
            const pageInfo = document.createElement('span');
            pageInfo.textContent = `Page ${currentPagePaiements} / ${totalPages}`;
            pageInfo.className = 'mx-2';
            paginationDiv.appendChild(pageInfo);
            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Suivant';
            nextBtn.className = 'btn btn-outline-secondary btn-sm ms-2';
            nextBtn.disabled = currentPagePaiements === totalPages;
            nextBtn.onclick = () => renderPaiements(currentPagePaiements + 1);
            paginationDiv.appendChild(nextBtn);
        }
    }

    // Initialiser le chargement des paiements
    renderPaiements();

    if (formPaiement) {
        formPaiement.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const paiementData = {
                idPaiement: 0,
                refPaiement: document.getElementById('refPaiement').value,
                designationArticle: document.getElementById('designationArticle').value,
                codeTva: document.getElementById('codeTva').value,
                prixHT: parseFloat(document.getElementById('prixHT').value) || 0,
                prixTTC: parseFloat(document.getElementById('prixTTC').value) || 0,
                quantite: parseInt(document.getElementById('quantite').value) || 0,
                prixTotalHT: parseFloat(document.getElementById('prixTotalHT').value) || 0,
                prixTotalTTC: parseFloat(document.getElementById('prixTotalTTC').value) || 0,
                taux: parseFloat(document.getElementById('taux').value) || 0,
                datePaiement: document.getElementById('datePaiement').value + 'T00:00:00.000Z',
                nomsClient: document.getElementById('nomsClient').value,
                idSite: window.userSiteId || 1
            };
            
            try {
                await savePaiement(paiementData);
                showNotification('Paiement ajouté avec succès', 'success');
                await renderPaiements();
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalPaiement'));
                if (modal) modal.hide();
                formPaiement.reset();
            } catch (error) {
                showNotification('Erreur lors de l\'ajout du paiement', 'danger');
            }
        });
    }
}); 