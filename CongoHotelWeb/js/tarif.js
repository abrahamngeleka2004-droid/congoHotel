document.addEventListener('DOMContentLoaded', function() {
    const formTarif = document.getElementById('form-tarif');
    const tableTarifs = document.getElementById('table-tarifs');
    const nomSocieteSelect = document.getElementById('nomSociete');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const typeArticleFilter = document.getElementById('typeArticleFilter');
    
    // Stockage des données pour le filtrage
    let allArticles = [];
    
    // Configuration de l'API - Utilisation de la configuration centralisée
    const ARTICLES_ENDPOINT = API_CONFIG.ENDPOINTS.ARTICLES;
    const SOCIETES_ENDPOINT = API_CONFIG.ENDPOINTS.SOCIETES;
    
    // Vérifier la configuration des endpoints
    console.log('✅ Configuration des endpoints (centralisée):');
    console.log('- ARTICLES_ENDPOINT:', ARTICLES_ENDPOINT);
    console.log('- SOCIETES_ENDPOINT:', SOCIETES_ENDPOINT);
    
    let currentEditId = null;
    let idSociete = null; // Sera récupéré lors de l'authentification
    
    // Récupérer l'idSociete depuis la session utilisateur
    function getIdSociete() {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return user.idSociete || user.IdSociete || localStorage.getItem('idSociete') || 1;
    }
    
    // Charger les sociétés dans le select
    async function loadSocietes() {
        try {
            console.log('📡 Chargement des sociétés...');
            const response = await apiCall(SOCIETES_ENDPOINT, {
                method: 'GET'
            });
            
            console.log('Sociétés reçues:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let societesArray = response;
            if (response && !Array.isArray(response)) {
                societesArray = [response];
            }
            
            // Remplir le select du modal
            nomSocieteSelect.innerHTML = '<option value="" disabled selected>Sélectionner une société (obligatoire)</option>';
            
            if (societesArray && Array.isArray(societesArray)) {
                societesArray.forEach(societe => {
                    const option = document.createElement('option');
                    option.value = societe.idSociete || societe.IdSociete;
                    option.textContent = societe.raisonSocial || societe.RaisonSocial;
                    nomSocieteSelect.appendChild(option);
                });
                console.log('✅ Sociétés chargées:', societesArray.length, 'société(s)');
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des sociétés:', error);
            showAlert('Erreur lors du chargement des sociétés', 'danger');
        }
    }
    
    // Charger les articles avec les noms des sociétés
    async function loadArticles() {
        try {
            console.log('📡 Chargement des articles depuis l\'API...');
            
            // Essayer différents endpoints possibles
            let articles = [];
            const idSociete = getIdSociete();
            console.log('ID Société utilisé:', idSociete);
            
            try {
                // Essayer d'abord l'endpoint avec société
                console.log('Tentative 1: Chargement avec /Societe');
                articles = await apiCall(`${ARTICLES_ENDPOINT}/Societe?idSociete=${idSociete}`, {
                    method: 'GET'
                });
            } catch (error) {
                console.log('Tentative 2: Chargement de tous les articles');
                // Si ça échoue, charger tous les articles
                articles = await apiCall(ARTICLES_ENDPOINT, {
                    method: 'GET'
                });
            }
            
            console.log('Articles reçus:', articles);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let articlesArray = articles;
            if (articles && !Array.isArray(articles)) {
                articlesArray = [articles];
            }
            
            if (!articlesArray || articlesArray.length === 0) {
                console.warn('⚠️ Aucun article trouvé');
                allArticles = [];
                renderArticles([]);
                return;
            }
            
            // Récupérer les données des sociétés pour enrichir les articles
            const societes = await loadSocietesData();
            
            console.log('Sociétés reçues:', societes);
            
            // Enrichir les articles avec les noms des sociétés
            const enrichedArticles = articlesArray.map(article => {
                const societe = societes.find(s => 
                    (s.idSociete || s.IdSociete) === (article.idSociete || article.IdSociete)
                );
                
                return {
                    idArticle: article.idArticle || article.IdArticle,
                    libelle: article.libelle || article.Libelle || '',
                    tva: article.tva || article.Tva || article.TVA || 0,
                    codeBareQR: article.codeBareQR || article.CodeBareQR || '',
                    remise: article.remise || article.Remise || 0,
                    typeArticle: article.typeArticle || article.TypeArticle || '',
                    idSociete: article.idSociete || article.IdSociete,
                    raisonSocial: societe ? (societe.raisonSocial || societe.RaisonSocial) : 'N/A'
                };
            });
            
            console.log('Articles enrichis:', enrichedArticles);
            
            // Stocker toutes les données pour le filtrage
            allArticles = enrichedArticles;
            
            renderArticles(enrichedArticles);
            console.log('✅ Articles affichés avec succès:', enrichedArticles.length, 'article(s)');
        } catch (error) {
            console.error('❌ Erreur lors du chargement des articles:', error);
            showAlert('Erreur lors du chargement des articles. Vérifiez que le backend est accessible.', 'danger');
            allArticles = [];
            renderArticles([]);
        }
    }
    
    // Charger les données des sociétés
    async function loadSocietesData() {
        try {
            const response = await apiCall(SOCIETES_ENDPOINT, {
                method: 'GET'
            });
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let societesArray = response;
            if (response && !Array.isArray(response)) {
                societesArray = [response];
            }
            
            return societesArray || [];
        } catch (error) {
            console.error('Erreur lors du chargement des sociétés:', error);
            return [];
        }
    }
    
    // Afficher les articles dans le tableau
    function renderArticles(articles) {
        if (!tableTarifs) return;
        
        const tbody = tableTarifs.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (!articles || articles.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Aucun article trouvé. Ajoutez un article en cliquant sur le bouton "Ajouter un article".</td></tr>';
            console.log('⚠️ Aucun article à afficher');
            return;
        }
        
        console.log('🎨 Rendu de', articles.length, 'article(s)');
        
        articles.forEach((article, index) => {
            // Vérifier que l'article a un ID valide
            if (!article.idArticle) {
                console.warn('Article sans ID trouvé:', article);
                return; // Ignorer cet article
            }
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${article.libelle || ''}</td>
                <td>${article.tva || 0}%</td>
                <td>${article.codeBareQR || '-'}</td>
                <td>${article.raisonSocial || 'N/A'}</td>
                <td>${article.remise || 0}%</td>
                <td>${article.typeArticle || ''}</td>
                <td>
                    <div class="table-actions">
                        <button class='btn btn-sm btn-outline-primary btn-modifier-article' data-id='${article.idArticle}' title='Modifier'>
                            <i class='fas fa-edit'></i>
                        </button>
                        <button class='btn btn-sm btn-outline-danger btn-supprimer-article' data-id='${article.idArticle}' title='Supprimer'>
                            <i class='fas fa-trash'></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
            
            // Attacher les événements directement après avoir ajouté la ligne
            const modifierBtn = tr.querySelector('.btn-modifier-article');
            const supprimerBtn = tr.querySelector('.btn-supprimer-article');
            
            if (modifierBtn) {
                modifierBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton modifier, ID:', id);
                    loadArticleForEdit(id);
                });
            }
            
            if (supprimerBtn) {
                supprimerBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton supprimer, ID:', id);
                    
                    if (!id || id === 'undefined' || id === 'null') {
                        console.error('ID invalide pour la suppression:', id);
                        showAlert('Erreur: ID d\'article invalide', 'danger');
                        return;
                    }
                    
                    deleteArticle(id);
                });
            }
        });
        
        console.log('Événements attachés pour', articles.length, 'articles');
    }
    
    // Fonction de recherche et filtrage
    function filterArticles() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedType = typeArticleFilter.value;
        
        if (allArticles.length === 0) {
            return;
        }
        
        let filteredArticles = allArticles.filter(article => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                article.libelle.toLowerCase().includes(searchTerm) ||
                article.tva.toString().includes(searchTerm) ||
                (article.codeBareQR && article.codeBareQR.toLowerCase().includes(searchTerm)) ||
                article.raisonSocial.toLowerCase().includes(searchTerm) ||
                (article.remise && article.remise.toString().includes(searchTerm)) ||
                article.typeArticle.toLowerCase().includes(searchTerm);
            
            // Filtre par type d'article
            const matchesType = !selectedType || article.typeArticle === selectedType;
            
            return matchesSearch && matchesType;
        });
        
        renderArticles(filteredArticles);
    }
    
    // Charger un article pour modification
    async function loadArticleForEdit(id) {
        try {
            const idSociete = getIdSociete();
            const articles = await apiCall(`${ARTICLES_ENDPOINT}/Societe?idSociete=${idSociete}`, {
                method: 'GET'
            });
            const article = articles.find(a => a.idArticle == id);
            
            if (article) {
                // Remplir le formulaire
                document.getElementById('libelle').value = article.libelle || '';
                document.getElementById('tva').value = article.tva || '';
                document.getElementById('codeBareQR').value = article.codeBareQR || '';
                document.getElementById('remise').value = article.remise || '';
                document.getElementById('typeArticle').value = article.typeArticle || '';
                
                // Sélectionner la société
                if (article.idSociete) {
                    nomSocieteSelect.value = article.idSociete;
                }
                
                currentEditId = article.idArticle;
                
                // Changer le titre du modal
                document.getElementById('modalTarifLabel').textContent = 'Modifier l\'article';
                
                // Afficher le modal
                const modal = new bootstrap.Modal(document.getElementById('modalTarif'));
                modal.show();
            }
        } catch (error) {
            console.error('Erreur lors du chargement de l\'article:', error);
            showAlert('Erreur lors du chargement de l\'article', 'danger');
        }
    }
    
    // Supprimer un article
    async function deleteArticle(id) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
            return;
        }
        
        try {
            console.log('Suppression de l\'article avec ID:', id);
            
            const deleteUrl = `${ARTICLES_ENDPOINT}/${id}`;
            console.log('URL de suppression:', deleteUrl);
            
            await apiCall(deleteUrl, {
                method: 'DELETE'
            });
            
            showAlert('Article supprimé avec succès', 'success');
            loadArticles(); // Recharger la liste
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            
            let errorMessage = 'Erreur lors de la suppression de l\'article';
            
            if (error.message.includes('HTTP 404')) {
                errorMessage = 'Erreur 404: Article non trouvé ou déjà supprimé.';
            } else if (error.message.includes('HTTP 400')) {
                errorMessage = 'Erreur 400: Données invalides pour la suppression.';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'Erreur 500: Erreur interne du serveur lors de la suppression.';
            } else if (error.message.includes('HTTP 403')) {
                errorMessage = 'Erreur 403: Vous n\'avez pas les permissions pour supprimer cet article.';
            }
            
            showAlert(errorMessage, 'danger');
        }
    }
    
    // Gérer la soumission du formulaire
    formTarif.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            idArticle: 0, // Sera mis à jour selon l'opération
            libelle: document.getElementById('libelle').value.trim(),
            tva: parseFloat(document.getElementById('tva').value) || 0,
            codeBareQR: document.getElementById('codeBareQR').value.trim() || '',
            idSociete: parseInt(nomSocieteSelect.value) || 0,
            remise: parseFloat(document.getElementById('remise').value) || 0,
            typeArticle: document.getElementById('typeArticle').value.trim()
        };
        
        // Validation des données obligatoires
        if (!formData.libelle || formData.libelle.length === 0) {
            showAlert('Le libellé est obligatoire', 'warning');
            return;
        }
        
        if (!formData.typeArticle || formData.typeArticle.length === 0) {
            showAlert('Le type d\'article est obligatoire', 'warning');
            return;
        }
        
        if (!formData.idSociete || formData.idSociete <= 0) {
            showAlert('Veuillez sélectionner une société', 'warning');
            return;
        }
        
        // Validation des valeurs numériques
        if (formData.tva < 0 || formData.tva > 100) {
            showAlert('La TVA doit être comprise entre 0 et 100%', 'warning');
            return;
        }
        
        if (formData.remise < 0 || formData.remise > 100) {
            showAlert('La remise doit être comprise entre 0 et 100%', 'warning');
            return;
        }
        
        // S'assurer que les valeurs numériques sont des nombres valides
        if (isNaN(formData.tva) || isNaN(formData.remise) || isNaN(formData.idSociete)) {
            showAlert('Veuillez vérifier que les valeurs numériques sont correctes', 'warning');
            return;
        }
        
        // Convertir les pourcentages en format décimal si nécessaire
        if (formData.tva > 1) {
            formData.tva = formData.tva / 100; // Convertir 16% en 0.16
        }
        
        if (formData.remise > 1) {
            formData.remise = formData.remise / 100; // Convertir 2% en 0.02
        }
        
        try {
            let url, method;
            
            if (currentEditId) {
                // Pour la modification : PUT avec l'ID dans l'URL
                url = `${ARTICLES_ENDPOINT}/${currentEditId}`;
                method = 'PUT';
                // Ajouter l'idArticle dans les données pour les modifications
                formData.idArticle = currentEditId;
            } else {
                // Pour l'ajout : POST
                url = ARTICLES_ENDPOINT;
                method = 'POST';
                // Pour les nouveaux articles, idArticle doit être 0
                formData.idArticle = 0;
            }
            
            console.log('Envoi de la requête:', { url, method, formData });
            console.log('Données JSON envoyées:', JSON.stringify(formData, null, 2));
            
            await apiCall(url, {
                method: method,
                body: JSON.stringify(formData)
            });
            
            // Afficher le message de succès
            const successMessage = currentEditId ? 'Article modifié avec succès' : 'Article ajouté avec succès';
            showAlert(successMessage, 'success');
            
            // Réinitialiser le formulaire
            formTarif.reset();
            currentEditId = null;
            document.getElementById('modalTarifLabel').textContent = 'Ajouter un article';
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalTarif'));
            modal.hide();
            
            // Recharger la liste
            loadArticles();
            
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement:', error);
            console.log('Données envoyées:', formData);
            
            let errorMessage = 'Erreur lors de l\'enregistrement de l\'article';
            
            if (error.message.includes('SyntaxError') && error.message.includes('JSON.parse')) {
                errorMessage = 'Erreur de parsing JSON: La réponse du serveur est invalide. L\'opération a peut-être réussi malgré l\'erreur.';
            } else if (error.message.includes('HTTP 405')) {
                errorMessage = 'Erreur 405: Méthode HTTP non autorisée. L\'API n\'accepte pas cette méthode pour les modifications.';
            } else if (error.message.includes('HTTP 400')) {
                errorMessage = 'Erreur 400: Données invalides. Vérifiez que tous les champs obligatoires sont remplis et que les valeurs sont correctes.';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'Erreur 500: Erreur interne du serveur. Vérifiez que toutes les données obligatoires sont remplies.';
            } else if (error.message.includes('HTTP 404')) {
                errorMessage = 'Erreur 404: Endpoint non trouvé. Contactez l\'administrateur.';
            }
            
            showAlert(errorMessage, 'danger');
        }
    });
    
    // Utiliser la fonction showNotification globale
    function showAlert(message, type) {
        showNotification(message, type);
    }
    
    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterArticles);
    }
    
    if (typeArticleFilter) {
        typeArticleFilter.addEventListener('change', filterArticles);
    }
    
    // Initialisation
    loadSocietes();
    loadArticles();
    
    // Réinitialiser le formulaire quand le modal est fermé
    document.getElementById('modalTarif').addEventListener('hidden.bs.modal', function() {
        formTarif.reset();
        currentEditId = null;
        document.getElementById('modalTarifLabel').textContent = 'Ajouter un article';
    });
}); 