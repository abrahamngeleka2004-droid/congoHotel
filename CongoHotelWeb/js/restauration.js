document.addEventListener('DOMContentLoaded', function() {
    const formStock = document.getElementById('form-stock');
    const tableStocks = document.getElementById('table-stocks');
    const nomSiteSelect = document.getElementById('nomSite');
    const libelleArticleSelect = document.getElementById('libelleArticle');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const siteFilter = document.getElementById('siteFilter');
    const articleFilter = document.getElementById('articleFilter');
    
    // Stockage des données pour le filtrage
    let allStocks = [];
    let allSites = [];
    let allArticles = [];
    
    // Configuration de l'API - Utilisation de la configuration centralisée
    const STOCKS_ENDPOINT = API_CONFIG.ENDPOINTS.STOCKS;
    const SITES_ENDPOINT = API_CONFIG.ENDPOINTS.SITES;
    const ARTICLES_ENDPOINT = API_CONFIG.ENDPOINTS.ARTICLES;
    
    // Vérifier la configuration des endpoints
    console.log('✅ Configuration des endpoints (centralisée):');
    console.log('- STOCKS_ENDPOINT:', STOCKS_ENDPOINT);
    console.log('- SITES_ENDPOINT:', SITES_ENDPOINT);
    console.log('- ARTICLES_ENDPOINT:', ARTICLES_ENDPOINT);
    
    let currentEditId = null;
    let idSite = null; // Sera récupéré lors de l'authentification
    let idArticle = null;
    
    // Récupérer l'idSite depuis la session utilisateur
    function getIdSite() {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return user.idSite || user.IdSite || window.userSiteId || 1;
    }
    
    // Récupérer l'idSociete depuis la session utilisateur
    function getIdSociete() {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return user.idSociete || user.IdSociete || 1;
    }
    
    // Charger les sites dans le select
    async function loadSites() {
        try {
            console.log('📡 Chargement des sites...');
            
            // Essayer différents endpoints
            let sites = [];
            try {
                const idSociete = getIdSociete();
                sites = await apiCall(`${SITES_ENDPOINT}/Societe?idSociete=${idSociete}`, {
                    method: 'GET'
                });
            } catch (error) {
                console.log('Chargement de tous les sites...');
                sites = await apiCall(SITES_ENDPOINT, {
                    method: 'GET'
                });
            }
            
            console.log('Sites reçus:', sites);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let sitesArray = sites;
            if (sites && !Array.isArray(sites)) {
                sitesArray = [sites];
            }
            
            allSites = sitesArray || []; // Stocker pour le filtrage
            
            // Remplir le select du modal
            nomSiteSelect.innerHTML = '<option value="" disabled selected>Sélectionner un site (obligatoire)</option>';
            
            // Remplir le filtre
            if (siteFilter) {
                siteFilter.innerHTML = '<option value="">Site</option>';
            }
            
            if (sitesArray && Array.isArray(sitesArray)) {
                sitesArray.forEach(site => {
                    const option = document.createElement('option');
                    option.value = site.idSite || site.IdSite;
                    option.textContent = site.nomSite || site.NomSite;
                    nomSiteSelect.appendChild(option);
                    
                    // Ajouter au filtre
                    if (siteFilter) {
                        const filterOption = document.createElement('option');
                        filterOption.value = site.idSite || site.IdSite;
                        filterOption.textContent = site.nomSite || site.NomSite;
                        siteFilter.appendChild(filterOption);
                    }
                });
                console.log('✅ Sites chargés:', sitesArray.length, 'site(s)');
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des sites:', error);
            showAlert('Erreur lors du chargement des sites', 'danger');
        }
    }
    
    // Charger les articles dans le select
    async function loadArticles() {
        try {
            console.log('📡 Chargement des articles...');
            
            // Essayer différents endpoints
            let articles = [];
            try {
                const idSociete = getIdSociete();
                articles = await apiCall(`${ARTICLES_ENDPOINT}?idSociete=${idSociete}&type=STOCK`, {
                    method: 'GET'
                });
            } catch (error) {
                console.log('Chargement de tous les articles type STOCK...');
                articles = await apiCall(`${ARTICLES_ENDPOINT}?type=STOCK`, {
                    method: 'GET'
                });
            }
            
            console.log('Articles reçus:', articles);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let articlesArray = articles;
            if (articles && !Array.isArray(articles)) {
                articlesArray = [articles];
            }
            
            allArticles = articlesArray || []; // Stocker pour le filtrage
            
            // Remplir le select du modal
            libelleArticleSelect.innerHTML = '<option value="" disabled selected>Sélectionner un article (obligatoire)</option>';
            
            // Remplir le filtre
            if (articleFilter) {
                articleFilter.innerHTML = '<option value="">Article</option>';
            }
            
            if (articlesArray && Array.isArray(articlesArray)) {
                articlesArray.forEach(article => {
                    const option = document.createElement('option');
                    option.value = article.idArticle || article.IdArticle;
                    option.textContent = article.libelle || article.Libelle;
                    libelleArticleSelect.appendChild(option);
                    
                    // Ajouter au filtre
                    if (articleFilter) {
                        const filterOption = document.createElement('option');
                        filterOption.value = article.idArticle || article.IdArticle;
                        filterOption.textContent = article.libelle || article.Libelle;
                        articleFilter.appendChild(filterOption);
                    }
                });
                console.log('✅ Articles chargés:', articlesArray.length, 'article(s)');
            }
        } catch (error) {
            console.error('❌ Erreur lors du chargement des articles:', error);
            showAlert('Erreur lors du chargement des articles', 'danger');
        }
    }
    
    // Charger les stocks avec les noms des sites et articles
    async function loadStocks() {
        try {
            console.log('📡 Chargement des stocks...');
            
            // Essayer différents endpoints
            let stocks = [];
            try {
                const idSite = getIdSite();
                console.log('ID Site utilisé:', idSite);
                stocks = await apiCall(`${STOCKS_ENDPOINT}/Site?idSite=${idSite}`, {
                    method: 'GET'
                });
            } catch (error) {
                console.log('Chargement de tous les stocks...');
                stocks = await apiCall(STOCKS_ENDPOINT, {
                    method: 'GET'
                });
            }
            
            console.log('Stocks reçus:', stocks);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let stocksArray = stocks;
            if (stocks && !Array.isArray(stocks)) {
                stocksArray = [stocks];
            }
            
            if (!stocksArray || stocksArray.length === 0) {
                console.warn('⚠️ Aucun stock trouvé');
                allStocks = [];
                renderStocks([]);
                return;
            }
            
            // Récupérer les données des sites et articles pour enrichir les stocks
            const sites = await loadSitesData();
            const articles = await loadArticlesData();
            
            console.log('Sites pour enrichissement:', sites.length);
            console.log('Articles pour enrichissement:', articles.length);
            
            // Enrichir les stocks avec les noms des sites et articles
            const enrichedStocks = stocksArray.map(stock => {
                const site = sites.find(s => 
                    (s.idSite || s.IdSite) === (stock.idSite || stock.IdSite)
                );
                const article = articles.find(a => 
                    (a.idArticle || a.IdArticle) === (stock.idArticle || stock.IdArticle)
                );
                
                return {
                    idStock: stock.idStock || stock.IdStock,
                    idArticle: stock.idArticle || stock.IdArticle,
                    idSite: stock.idSite || stock.IdSite,
                    quantiteStock: stock.quantiteStock || stock.QuantiteStock || 0,
                    prixAchat: stock.prixAchat || stock.PrixAchat || 0,
                    prixVenteHT: stock.prixVenteHT || stock.PrixVenteHT || 0,
                    seuilAlerte: stock.seuilAlerte || stock.SeuilAlerte || 0,
                    dateCreation: stock.dateCreation || stock.DateCreation,
                    nomSite: site ? (site.nomSite || site.NomSite) : 'N/A',
                    libelle: article ? (article.libelle || article.Libelle) : 'N/A'
                };
            });
            
            console.log('Stocks enrichis:', enrichedStocks);
            
            // Stocker toutes les données pour le filtrage
            allStocks = enrichedStocks;
            
            renderStocks(enrichedStocks);
            console.log('✅ Stocks affichés avec succès:', enrichedStocks.length, 'stock(s)');
        } catch (error) {
            console.error('❌ Erreur lors du chargement des stocks:', error);
            showAlert('Erreur lors du chargement des stocks. Vérifiez que le backend est accessible.', 'danger');
            allStocks = [];
            renderStocks([]);
        }
    }
    
    // Charger les données des sites
    async function loadSitesData() {
        try {
            let sites = [];
            try {
                const idSociete = getIdSociete();
                sites = await apiCall(`${SITES_ENDPOINT}/Societe?idSociete=${idSociete}`, {
                    method: 'GET'
                });
            } catch (error) {
                sites = await apiCall(SITES_ENDPOINT, {
                    method: 'GET'
                });
            }
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let sitesArray = sites;
            if (sites && !Array.isArray(sites)) {
                sitesArray = [sites];
            }
            
            return sitesArray || [];
        } catch (error) {
            console.error('Erreur lors du chargement des sites:', error);
            return [];
        }
    }
    
    // Charger les données des articles
    async function loadArticlesData() {
        try {
            let articles = [];
            try {
                const idSociete = getIdSociete();
                articles = await apiCall(`${ARTICLES_ENDPOINT}?idSociete=${idSociete}&type=STOCK`, {
                    method: 'GET'
                });
            } catch (error) {
                articles = await apiCall(`${ARTICLES_ENDPOINT}?type=STOCK`, {
                    method: 'GET'
                });
            }
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let articlesArray = articles;
            if (articles && !Array.isArray(articles)) {
                articlesArray = [articles];
            }
            
            return articlesArray || [];
        } catch (error) {
            console.error('Erreur lors du chargement des articles:', error);
            return [];
        }
    }
    
    // Afficher les stocks dans le tableau
    function renderStocks(stocks) {
        if (!tableStocks) return;
        
        const tbody = tableStocks.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (!stocks || stocks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Aucun stock trouvé. Ajoutez un stock en cliquant sur le bouton "Ajouter un stock".</td></tr>';
            console.log('⚠️ Aucun stock à afficher');
            return;
        }
        
        console.log('🎨 Rendu de', stocks.length, 'stock(s)');
        
        stocks.forEach((stock, index) => {
            // Vérifier que le stock a un ID valide
            if (!stock.idStock) {
                console.warn('Stock sans ID trouvé:', stock);
                return; // Ignorer ce stock
            }
            
            // Formater la date de création
            const dateCreation = stock.dateCreation ? new Date(stock.dateCreation).toLocaleDateString('fr-FR') : '-';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${stock.nomSite || 'N/A'}</td>
                <td>${stock.libelle || 'N/A'}</td>
                <td>${stock.quantiteStock || 0}</td>
                <td>${stock.prixAchat || 0} €</td>
                <td>${stock.prixVenteHT || 0} €</td>
                <td>${stock.seuilAlerte || 0}</td>
                <td>${dateCreation}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2 btn-modifier-stock' data-id='${stock.idStock}' title='Modifier'>
                        <i class='fas fa-edit'></i>
                    </button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-stock' data-id='${stock.idStock}' title='Supprimer'>
                        <i class='fas fa-trash'></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
            
            // Attacher les événements directement après avoir ajouté la ligne
            const modifierBtn = tr.querySelector('.btn-modifier-stock');
            const supprimerBtn = tr.querySelector('.btn-supprimer-stock');
            
            if (modifierBtn) {
                modifierBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton modifier, ID:', id);
                    loadStockForEdit(id);
                });
            }
            
            if (supprimerBtn) {
                supprimerBtn.addEventListener('click', function() {
                    const id = this.getAttribute('data-id');
                    console.log('Clic sur bouton supprimer, ID:', id);
                    
                    if (!id || id === 'undefined' || id === 'null') {
                        console.error('ID invalide pour la suppression:', id);
                        showAlert('Erreur: ID de stock invalide', 'danger');
                        return;
                    }
                    
                    deleteStock(id);
                });
            }
        });
        
        console.log('Événements attachés pour', stocks.length, 'stocks');
    }
    
    // Fonction de recherche et filtrage
    function filterStocks() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const selectedSite = siteFilter ? siteFilter.value : '';
        const selectedArticle = articleFilter ? articleFilter.value : '';
        
        if (allStocks.length === 0) {
            renderStocks([]);
            return;
        }
        
        let filteredStocks = allStocks.filter(stock => {
            // Recherche textuelle dans tous les champs pertinents (avec gestion des valeurs null)
            const matchesSearch = !searchTerm || 
                (stock.nomSite && stock.nomSite.toLowerCase().includes(searchTerm)) ||
                (stock.libelle && stock.libelle.toLowerCase().includes(searchTerm)) ||
                (stock.quantiteStock && stock.quantiteStock.toString().includes(searchTerm)) ||
                (stock.prixAchat && stock.prixAchat.toString().includes(searchTerm)) ||
                (stock.prixVenteHT && stock.prixVenteHT.toString().includes(searchTerm)) ||
                (stock.seuilAlerte && stock.seuilAlerte.toString().includes(searchTerm));
            
            // Filtre par site
            const matchesSite = !selectedSite || (stock.idSite && stock.idSite.toString() === selectedSite);
            
            // Filtre par article
            const matchesArticle = !selectedArticle || (stock.idArticle && stock.idArticle.toString() === selectedArticle);
            
            return matchesSearch && matchesSite && matchesArticle;
        });
        
        console.log('Stocks filtrés:', filteredStocks.length);
        renderStocks(filteredStocks);
    }
    
    // Charger un stock pour modification
    async function loadStockForEdit(id) {
        try {
            console.log('📝 Chargement du stock pour modification, ID:', id);
            
            // Utiliser allStocks si disponible, sinon recharger
            let stocks = allStocks;
            if (!stocks || stocks.length === 0) {
                const idSite = getIdSite();
                stocks = await apiCall(`${STOCKS_ENDPOINT}/Site?idSite=${idSite}`, {
                    method: 'GET'
                });
                
                // Gérer le cas où l'API renvoie un objet unique ou un tableau
                if (stocks && !Array.isArray(stocks)) {
                    stocks = [stocks];
                }
            }
            
            const stock = stocks.find(s => (s.idStock || s.IdStock) == id);
            
            if (stock) {
                // Remplir le formulaire
                document.getElementById('quantiteStock').value = stock.quantiteStock || '';
                document.getElementById('prixAchat').value = stock.prixAchat || '';
                document.getElementById('prixVenteHT').value = stock.prixVenteHT || '';
                document.getElementById('seuilAlerte').value = stock.seuilAlerte || '';
                
                // Sélectionner le site
                if (stock.idSite) {
                    nomSiteSelect.value = stock.idSite;
                }
                
                // Sélectionner l'article
                if (stock.idArticle) {
                    libelleArticleSelect.value = stock.idArticle;
                }
                
                currentEditId = stock.idStock;
                
                // Changer le titre du modal
                document.getElementById('modalStockLabel').textContent = 'Modifier le stock';
                
                // Afficher le modal
                const modal = new bootstrap.Modal(document.getElementById('modalStock'));
                modal.show();
            }
        } catch (error) {
            console.error('Erreur lors du chargement du stock:', error);
            showAlert('Erreur lors du chargement du stock', 'danger');
        }
    }
    
    // Supprimer un stock
    async function deleteStock(id) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce stock ?')) {
            return;
        }
        
        try {
            console.log('Suppression du stock avec ID:', id);
            
            const deleteUrl = `${STOCKS_ENDPOINT}/${id}`;
            console.log('URL de suppression:', deleteUrl);
            
            await apiCall(deleteUrl, {
                method: 'DELETE'
            });
            
            showAlert('Stock supprimé avec succès', 'success');
            loadStocks(); // Recharger la liste
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            
            let errorMessage = 'Erreur lors de la suppression du stock';
            
            if (error.message.includes('HTTP 404')) {
                errorMessage = 'Erreur 404: Stock non trouvé ou déjà supprimé.';
            } else if (error.message.includes('HTTP 400')) {
                errorMessage = 'Erreur 400: Données invalides pour la suppression.';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'Erreur 500: Erreur interne du serveur lors de la suppression.';
            } else if (error.message.includes('HTTP 403')) {
                errorMessage = 'Erreur 403: Vous n\'avez pas les permissions pour supprimer ce stock.';
            }
            
            showAlert(errorMessage, 'danger');
        }
    }
    
    // Gérer la soumission du formulaire
    formStock.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            idStock: 0, // Sera mis à jour selon l'opération
            idArticle: parseInt(libelleArticleSelect.value) || 0,
            idSite: parseInt(nomSiteSelect.value) || 0,
            quantiteStock: parseInt(document.getElementById('quantiteStock').value) || 0,
            prixAchat: parseFloat(document.getElementById('prixAchat').value) || 0,
            prixVenteHT: parseFloat(document.getElementById('prixVenteHT').value) || 0,
            seuilAlerte: parseInt(document.getElementById('seuilAlerte').value) || 0,
            dateCreation: new Date().toISOString(),
            dateLastModification: new Date().toISOString()
        };
        
        // Validation des données obligatoires
        if (!formData.idSite || formData.idSite <= 0) {
            showAlert('Veuillez sélectionner un site', 'warning');
            return;
        }
        
        if (!formData.idArticle || formData.idArticle <= 0) {
            showAlert('Veuillez sélectionner un article', 'warning');
            return;
        }
        
        if (formData.quantiteStock < 0) {
            showAlert('La quantité en stock ne peut pas être négative', 'warning');
            return;
        }
        
        if (formData.prixAchat < 0) {
            showAlert('Le prix d\'achat ne peut pas être négatif', 'warning');
            return;
        }
        
        if (formData.prixVenteHT < 0) {
            showAlert('Le prix de vente ne peut pas être négatif', 'warning');
            return;
        }
        
        if (formData.seuilAlerte < 0) {
            showAlert('Le seuil d\'alerte ne peut pas être négatif', 'warning');
            return;
        }
        
        // S'assurer que les valeurs numériques sont des nombres valides
        if (isNaN(formData.quantiteStock) || isNaN(formData.prixAchat) || 
            isNaN(formData.prixVenteHT) || isNaN(formData.seuilAlerte) || 
            isNaN(formData.idSite) || isNaN(formData.idArticle)) {
            showAlert('Veuillez vérifier que les valeurs numériques sont correctes', 'warning');
            return;
        }
        
        try {
            let url, method;
            
            if (currentEditId) {
                // Pour la modification : PUT avec l'ID dans l'URL
                url = `${STOCKS_ENDPOINT}/${currentEditId}`;
                method = 'PUT';
                // Ajouter l'idStock dans les données pour les modifications
                formData.idStock = currentEditId;
            } else {
                // Pour l'ajout : POST
                url = STOCKS_ENDPOINT;
                method = 'POST';
                // Pour les nouveaux stocks, idStock doit être 0
                formData.idStock = 0;
            }
            
            console.log('Envoi de la requête:', { url, method, formData });
            console.log('Données JSON envoyées:', JSON.stringify(formData, null, 2));
            
            await apiCall(url, {
                method: method,
                body: JSON.stringify(formData)
            });
            
            // Afficher le message de succès
            const successMessage = currentEditId ? 'Stock modifié avec succès' : 'Stock ajouté avec succès';
            showAlert(successMessage, 'success');
            
            // Réinitialiser le formulaire
            formStock.reset();
            currentEditId = null;
            document.getElementById('modalStockLabel').textContent = 'Ajouter un stock';
            
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalStock'));
            modal.hide();
            
            // Recharger la liste
            loadStocks();
            
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement:', error);
            console.log('Données envoyées:', formData);
            
            let errorMessage = 'Erreur lors de l\'enregistrement du stock';
            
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
        searchInput.addEventListener('input', filterStocks);
    }
    
    if (siteFilter) {
        siteFilter.addEventListener('change', filterStocks);
    }
    
    if (articleFilter) {
        articleFilter.addEventListener('change', filterStocks);
    }
    
    // Initialisation
    loadSites();
    loadArticles();
    loadStocks();
    
    // Réinitialiser le formulaire quand le modal est fermé
    document.getElementById('modalStock').addEventListener('hidden.bs.modal', function() {
        formStock.reset();
        currentEditId = null;
        document.getElementById('modalStockLabel').textContent = 'Ajouter un stock';
    });
}); 