document.addEventListener('DOMContentLoaded', function() {
    // Initialiser window.userSiteId depuis la session si nécessaire
    if (!window.userSiteId) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.userSiteId = user.idSite || user.IdSite;
    }

    const formClient = document.getElementById('form-client');
    const tableClients = document.getElementById('table-clients');
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');
    const typeClientFilter = document.getElementById('typeClientFilter');
    
    // Variables pour la capture d'image
    let stream = null;
    let capturedImageData = null;
    
    // Fonction utilitaire pour construire l'endpoint CLIENTS
    function buildClientsEndpoint(suffix = '') {
        // Récupérer l'idSite depuis window.userSiteId ou depuis la session
        let userSiteId = window.userSiteId;
        if (!userSiteId) {
            // Essayer de récupérer depuis la session
            const user = JSON.parse(sessionStorage.getItem('user') || '{}');
            userSiteId = user.idSite || user.IdSite;
        }
        if (!userSiteId) {
            console.error('ID du site non trouvé pour l\'utilisateur connecté');
            throw new Error('ID du site non trouvé');
        }
        const baseEndpoint = `${API_CONFIG.ENDPOINTS.CLIENTS}?idSite=${userSiteId}`;
        return suffix ? `${baseEndpoint}&${suffix}` : baseEndpoint;
    }
    
    // Utilisation des utilitaires d'image centralisés
    // La fonction convertImageToBinary est maintenant dans image-utils.js
    
    // Fonction pour charger les clients depuis l'API
    async function loadClientsFromAPI() {
        try {
            const endpoint = buildClientsEndpoint();
            const response = await apiCall(endpoint, {
                method: 'GET'
            });
            
            console.log('Données brutes des clients:', response);
            
            // Gérer le cas où l'API renvoie un objet unique ou un tableau
            let clientsArray = response;
            if (response && !Array.isArray(response)) {
                // Si c'est un objet unique, le convertir en tableau
                clientsArray = [response];
            }
            
            if (clientsArray && Array.isArray(clientsArray)) {
                return clientsArray.map(client => ({
                    idClient: client.IdClient || client.idClient,
                    nom: client.Nom || client.nom,
                    prenom: client.Prenom || client.prenom,
                    nomComplet: client.NomComplet || client.nomComplet || '',
                    genre: client.Genre || client.genre,
                    email: client.Email || client.email || '',
                    telephone: client.Telephone || client.telephone || '',
                    typeClient: client.TypeClient || client.typeClient || 'ORDINAIRE',
                    dateNaissance: client.DateNaissance || client.dateNaissance ? (client.DateNaissance || client.dateNaissance).split('T')[0] : '',
                    adresseClient: client.AdresseClient || client.adresseClient || '',
                    pieceIdentite: client.PieceIdentite || client.pieceIdentite || null,
                    idSite: client.IdSite || client.idSite || 0
                }));
            }
            return [];
        } catch (error) {
            console.error('Erreur lors du chargement des clients:', error);
            return [];
        }
    }

    let clientsData = [];

    async function getClients() {
        if (clientsData.length === 0) {
            clientsData = await loadClientsFromAPI();
        }
        return clientsData;
    }

    async function saveClients(clients) {
        clientsData = clients;
    }

    // Fonction pour formater l'adresse complète
    function formatAdresse(client) {
        return client.adresseClient || '-';
    }

    let currentPageClients = 1;
    const rowsPerPageClients = 15;

    async function renderClients(page = 1) {
        if (!tableClients) return;
        const clients = await getClients();
        const tbody = tableClients.querySelector('tbody');
        tbody.innerHTML = '';
        // Pagination
        const totalRows = clients.length;
        const totalPages = Math.ceil(totalRows / rowsPerPageClients);
        currentPageClients = Math.max(1, Math.min(page, totalPages));
        const start = (currentPageClients - 1) * rowsPerPageClients;
        const end = start + rowsPerPageClients;
        const pageClients = clients.slice(start, end);
        pageClients.forEach((client, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${client.nom}</td>
                <td>${client.prenom}</td>
                <td>${client.genre}</td>
                <td>${client.email || '-'}</td>
                <td>${client.telephone || '-'}</td>
                <td><span class="badge-modern ${client.typeClient === 'VIP' ? 'badge-warning' : 'badge-info'}">${client.typeClient || 'ORDINAIRE'}</span></td>
                <td>${client.dateNaissance ? new Date(client.dateNaissance).toLocaleDateString('fr-FR') : '-'}</td>
                <td>${formatAdresse(client)}</td>
                <td>${client.PieceIdentite || client.pieceIdentite ? `<img src="data:image/jpeg;base64,${client.PieceIdentite || client.pieceIdentite}" class="img-thumbnail" style="max-width: 50px; max-height: 50px;" title="Pièce d'identité">` : '<span class="text-muted">Aucune</span>'}</td>
                <td>
                    <div class='table-actions'>
                        <button class='btn btn-sm btn-modern-outline btn-modifier-client' data-index='${start + index}' title='Modifier'><i class='fas fa-edit'></i></button>
                        <button class='btn btn-sm btn-danger btn-supprimer-client' data-index='${start + index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Suppression
        tbody.querySelectorAll('.btn-supprimer-client').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const clients = await getClients();
                const clientToDelete = clients[idx];
                
                if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
                    try {
                        const deleteEndpoint = `${API_CONFIG.ENDPOINTS.CLIENTS}/${clientToDelete.idClient}`;
                        await apiCall(deleteEndpoint, {
                            method: 'DELETE'
                        });
                        
                        // Recharger les données depuis l'API
                        clientsData = [];
                        await renderClients();
                        
                        showNotification('Client supprimé avec succès !', 'success');
                    } catch (error) {
                        console.error('Erreur lors de la suppression:', error);
                        showNotification('Erreur lors de la suppression du client', 'danger');
                    }
                }
            });
        });
        
        // Modification
        tbody.querySelectorAll('.btn-modifier-client').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const clients = await getClients();
                const client = clients[idx];
                
                document.getElementById('nom').value = client.nom;
                document.getElementById('prenom').value = client.prenom;
                document.getElementById('genre').value = client.genre;
                document.getElementById('email').value = client.email || '';
                document.getElementById('telephone').value = client.telephone || '';
                document.getElementById('dateNaissance').value = client.dateNaissance || '';
                
                // Remplir le champ d'adresse
                const adresseElement = document.getElementById('adresseClient');
                if (adresseElement) adresseElement.value = client.adresseClient || '';
                
                // Gérer l'image
                const pieceIdentite = client.PieceIdentite || client.pieceIdentite;
                if (pieceIdentite) {
                    // Ajouter le préfixe data URI pour l'affichage
                    const imageSrc = pieceIdentite.startsWith('data:') ? pieceIdentite : `data:image/jpeg;base64,${pieceIdentite}`;
                    document.getElementById('previewImg').src = imageSrc;
                    document.getElementById('imagePreview').style.display = 'block';
                    capturedImageData = pieceIdentite;
                } else {
                    document.getElementById('imagePreview').style.display = 'none';
                    capturedImageData = null;
                }
                
                formClient.setAttribute('data-edit-index', idx);
                formClient.setAttribute('data-edit-id', client.idClient);
                
                // Changer le titre du modal
                document.getElementById('modalClientLabel').textContent = 'Modifier le client';
                
                const modal = new bootstrap.Modal(document.getElementById('modalClient'));
                modal.show();
            });
        });
    }

    // Gestion de la capture d'image
    const captureBtn = document.getElementById('captureBtn');
    const browseBtn = document.getElementById('browseBtn');
    const pieceIdentiteInput = document.getElementById('pieceIdentite');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImageBtn = document.getElementById('removeImageBtn');
    
    if (captureBtn) {
        captureBtn.addEventListener('click', function() {
            const captureModal = new bootstrap.Modal(document.getElementById('captureModal'));
            captureModal.show();
            startWebcam();
        });
    }
    
    if (browseBtn) {
        browseBtn.addEventListener('click', function() {
            pieceIdentiteInput.click();
        });
    }
    
    if (pieceIdentiteInput) {
        pieceIdentiteInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    capturedImageData = e.target.result;
                    previewImg.src = capturedImageData;
                    imagePreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', function() {
            capturedImageData = null;
            imagePreview.style.display = 'none';
            pieceIdentiteInput.value = '';
        });
    }
    
    // Gestion de la webcam
    const webcam = document.getElementById('webcam');
    const canvas = document.getElementById('canvas');
    const capturedImage = document.getElementById('capturedImage');
    const capturedImg = document.getElementById('capturedImg');
    const capturePhotoBtn = document.getElementById('capturePhotoBtn');
    const usePhotoBtn = document.getElementById('usePhotoBtn');
    const retakeBtn = document.getElementById('retakeBtn');
    
    async function startWebcam() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true });
            webcam.srcObject = stream;
            webcam.style.display = 'block';
            capturedImage.style.display = 'none';
            capturePhotoBtn.style.display = 'block';
            usePhotoBtn.style.display = 'none';
            retakeBtn.style.display = 'none';
                        } catch (error) {
                    console.error('Erreur lors de l\'accès à la webcam:', error);
                    showNotification('Impossible d\'accéder à la webcam. Veuillez utiliser le bouton "Parcourir" pour sélectionner une image.', 'warning');
                }
    }
    
    if (capturePhotoBtn) {
        capturePhotoBtn.addEventListener('click', function() {
            const context = canvas.getContext('2d');
            canvas.width = webcam.videoWidth;
            canvas.height = webcam.videoHeight;
            context.drawImage(webcam, 0, 0, canvas.width, canvas.height);
            
            capturedImageData = canvas.toDataURL('image/jpeg');
            capturedImg.src = capturedImageData;
            
            webcam.style.display = 'none';
            capturedImage.style.display = 'block';
            capturePhotoBtn.style.display = 'none';
            usePhotoBtn.style.display = 'block';
            retakeBtn.style.display = 'block';
        });
    }
    
    if (usePhotoBtn) {
        usePhotoBtn.addEventListener('click', function() {
            previewImg.src = capturedImageData;
            imagePreview.style.display = 'block';
            
            // Fermer le modal de capture
            const captureModal = bootstrap.Modal.getInstance(document.getElementById('captureModal'));
            if (captureModal) captureModal.hide();
            
            // Arrêter la webcam
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        });
    }
    
    if (retakeBtn) {
        retakeBtn.addEventListener('click', function() {
            startWebcam();
        });
    }
    
    // Gestion de la fermeture du modal de capture
    const captureModal = document.getElementById('captureModal');
    if (captureModal) {
        captureModal.addEventListener('hidden.bs.modal', function() {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        });
    }

    // Initialiser l'affichage
    renderClients();

    if (formClient) {
        formClient.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const dateNaissanceValue = document.getElementById('dateNaissance').value;
            // Validation : la date de naissance ne doit pas être dans le futur
            if (dateNaissanceValue) {
                const today = new Date();
                const inputDate = new Date(dateNaissanceValue);
                today.setHours(0,0,0,0);
                if (inputDate > today) {
                    showNotification("La date de naissance ne peut pas être dans le futur.", 'warning');
                    return;
                }
            }
            const nom = document.getElementById('nom').value;
            const prenom = document.getElementById('prenom').value;
            const genre = document.getElementById('genre').value;
            const email = document.getElementById('email').value;
            const telephone = document.getElementById('telephone').value;
            const typeClient = document.getElementById('typeClient').value;
            const dateNaissance = dateNaissanceValue;
            
            const editIndex = formClient.getAttribute('data-edit-index');
            const editId = formClient.getAttribute('data-edit-id');
            
            // Gestion de la pièce d'identité avec conversion binaire
            async function saveClient(imageData) {
                try {
                    // Convertir l'image en format binaire (base64)
                    console.log('Conversion de la pièce d\'identité en format binaire...');
                    const pieceIdentiteBinary = await convertImageToBinary(imageData);
                    console.log('Pièce d\'identité convertie:', pieceIdentiteBinary ? 'Succès' : 'Aucune image');

                    // Vérifier que le champ d'adresse existe
                    const adresseElement = document.getElementById('adresseClient');
                    
                    if (!adresseElement) {
                        throw new Error('Le champ d\'adresse n\'est pas disponible. Veuillez recharger la page.');
                    }
                    
                    const clientData = {
                        idClient: editIndex !== null && editId !== null ? parseInt(editId) : 0,
                        nom: nom.trim(),
                        prenom: prenom.trim(),
                        nomComplet: `${nom.trim()} ${prenom.trim()}`,
                        genre: genre,
                        email: email ? email.trim() : "",
                        telephone: telephone ? telephone.trim() : "",
                        typeClient: typeClient,
                        dateNaissance: dateNaissance + "T00:00:00.000Z", // Format DateTime pour l'API
                        adresseClient: adresseElement.value.trim(),
                        pieceIdentite: pieceIdentiteBinary || '',
                        idSite: window.userSiteId || 1
                    };

                    // Valider les données avant envoi
                    const validation = validateData(clientData, 'CLIENT');
                    if (!validation.isValid) {
                        showValidationErrors(validation.errors);
                        return;
                    }
                    
                    // Nettoyer les données
                    const cleanedData = cleanData(clientData);

                    console.log('Payload final:', cleanedData);
                    
                    // L'API s'attend à recevoir les données directement, pas dans un objet "client"
                    let payload = cleanedData;

                    if (editIndex !== null && editId !== null) {
                        // Mode modification - PUT
                        const updateEndpoint = `${API_CONFIG.ENDPOINTS.CLIENTS}/${editId}`;
                        await apiCall(updateEndpoint, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                'Accept': 'application/json'
                            },
                            body: JSON.stringify(clientData)
                        });

                        formClient.removeAttribute('data-edit-index');
                        formClient.removeAttribute('data-edit-id');
                        showNotification('Client modifié avec succès !', 'success');
                    } else {
                        // Mode ajout - POST
                        await apiCall(API_CONFIG.ENDPOINTS.CLIENTS, {
                            method: 'POST',
                            body: JSON.stringify(payload)
                        });

                        showNotification('Client ajouté avec succès !', 'success');
                    }

                    // Recharger les données depuis l'API
                    clientsData = [];
                    await renderClients();

                    // Fermer le modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('modalClient'));
                    if (modal) modal.hide();

                    // Réinitialiser le formulaire
                    formClient.reset();
                    imagePreview.style.display = 'none';
                    capturedImageData = null;
                    document.getElementById('modalClientLabel').textContent = 'Ajouter un client';

                } catch (error) {
                    console.error('Erreur lors de l\'enregistrement:', error);
                    const errorMessage = formatApiError(error);
                    showNotification(errorMessage, 'danger');
                }
            }
            
            // Utiliser l'image capturée ou une chaîne vide
            saveClient(capturedImageData || '');
        });
    }
    
    // Gestion de l'ouverture du modal pour ajouter un nouveau client
    const btnOpenModal = document.querySelector('[data-bs-target="#modalClient"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            formClient.reset();
            imagePreview.style.display = 'none';
            capturedImageData = null;
            formClient.removeAttribute('data-edit-index');
            formClient.removeAttribute('data-edit-id');
            document.getElementById('modalClientLabel').textContent = 'Ajouter un client';
        });
    }
    
    // Fonction pour calculer l'âge à partir de la date de naissance
    function calculateAge(dateNaissance) {
        if (!dateNaissance) return 0;
        const today = new Date();
        const birthDate = new Date(dateNaissance);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    // Fonction pour obtenir la tranche d'âge
    function getAgeGroup(age) {
        if (age >= 18 && age <= 25) return '18-25';
        if (age >= 26 && age <= 35) return '26-35';
        if (age >= 36 && age <= 50) return '36-50';
        if (age >= 51) return '51+';
        return 'Inconnu';
    }

    // Fonction de recherche et filtrage
    function filterClients() {
        const searchTerm = searchInput.value.toLowerCase();
        const genre = genreFilter.value;
        const typeClient = typeClientFilter.value;
        
        // Récupérer tous les clients depuis le stockage local
        const allClients = getClients();
        
        allClients.then(clients => {
            let filteredClients = clients.filter(client => {
                const matchesSearch = 
                    client.nom.toLowerCase().includes(searchTerm) ||
                    client.prenom.toLowerCase().includes(searchTerm) ||
                    client.nomComplet.toLowerCase().includes(searchTerm) ||
                    client.email.toLowerCase().includes(searchTerm) ||
                    client.telephone.toLowerCase().includes(searchTerm) ||
                    client.adresseClient.toLowerCase().includes(searchTerm);
                
                const matchesGenre = !genre || client.genre === genre;
                
                const matchesTypeClient = !typeClient || client.typeClient === typeClient;
                
                return matchesSearch && matchesGenre && matchesTypeClient;
            });
            
            renderClientsFromData(filteredClients);
        });
    }

    // Fonction pour rendre les clients à partir de données spécifiques
    async function renderClientsFromData(clients) {
        if (!tableClients) return;
        
        const tbody = tableClients.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (clients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted">Aucun client trouvé</td></tr>';
            return;
        }
        
        clients.forEach((client, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${client.nom}</td>
                <td>${client.prenom}</td>
                <td>${client.genre}</td>
                <td>${client.email || '-'}</td>
                <td>${client.telephone || '-'}</td>
                <td><span class="badge-modern ${client.typeClient === 'VIP' ? 'badge-warning' : 'badge-info'}">${client.typeClient || 'ORDINAIRE'}</span></td>
                <td>${client.dateNaissance ? new Date(client.dateNaissance).toLocaleDateString('fr-FR') : '-'}</td>
                <td>${formatAdresse(client)}</td>
                <td>${client.pieceIdentite ? '<i class="fas fa-id-card text-success"></i>' : '-'}</td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-sm btn-outline-primary btn-modifier-client" data-index="${index}" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger btn-supprimer-client" data-index="${index}" title="Supprimer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Réattacher les événements aux boutons
        attachButtonEvents();
    }

    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterClients);
    }
    
    if (genreFilter) {
        genreFilter.addEventListener('change', filterClients);
    }
    
    if (typeClientFilter) {
        typeClientFilter.addEventListener('change', filterClients);
    }



    // Gestion de la fermeture du modal
    const modalClient = document.getElementById('modalClient');
    if (modalClient) {
        modalClient.addEventListener('hidden.bs.modal', function() {
            formClient.reset();
            imagePreview.style.display = 'none';
            capturedImageData = null;
            formClient.removeAttribute('data-edit-index');
            formClient.removeAttribute('data-edit-id');
            document.getElementById('modalClientLabel').textContent = 'Ajouter un client';
        });
    }
    
    // Charger les clients au démarrage
    console.log('🚀 Chargement initial des clients...');
    renderClients().catch(error => {
        console.error('❌ Erreur lors du chargement initial des clients:', error);
        showNotification('Erreur lors du chargement des clients', 'danger');
    });

    // ============= FONCTIONS D'EXPORTATION =============
    
    // Récupérer les informations de la société et du site
    function getCompanyInfo() {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return {
            societe: user.raisonSocial || user.RaisonSocial || 'Congo Hotel',
            site: user.nomSite || user.NomSite || 'Site Principal',
            dateExport: new Date().toLocaleDateString('fr-FR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
    }
    
    // Formater les données pour l'export
    function formatClientsForExport(clients) {
        return clients.map(client => ({
            'Nom': client.nom || '',
            'Prénom': client.prenom || '',
            'Genre': client.genre || '',
            'Email': client.email || '',
            'Téléphone': client.telephone || '',
            'Type': client.typeClient || 'ORDINAIRE',
            'Date de naissance': client.dateNaissance ? new Date(client.dateNaissance).toLocaleDateString('fr-FR') : '',
            'Adresse': formatAdresse(client) || ''
        }));
    }

    // Export vers Excel
    async function exportToExcel() {
        try {
            const clients = await getClients();
            if (clients.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatClientsForExport(clients);
            const companyInfo = getCompanyInfo();
            
            // Vérifier que XLSX est chargé
            if (typeof XLSX === 'undefined') {
                showNotification('Erreur: Bibliothèque d\'export non chargée. Veuillez recharger la page.', 'danger');
                return;
            }
            
            // Créer le workbook
            const wb = XLSX.utils.book_new();
            
            // Créer les données avec en-tête
            const wsData = [
                [], // Ligne vide pour le logo
                ['LISTE DES CLIENTS'], // Titre
                [],
                [`Société: ${companyInfo.societe}`],
                [`Site: ${companyInfo.site}`],
                [`Date d'export: ${companyInfo.dateExport}`],
                [`Nombre total de clients: ${clients.length}`],
                [], // Ligne vide avant le tableau
                // En-têtes des colonnes
                ['Nom', 'Prénom', 'Genre', 'Email', 'Téléphone', 'Type', 'Date de naissance', 'Adresse'],
                // Données
                ...formattedData.map(client => [
                    client['Nom'],
                    client['Prénom'],
                    client['Genre'],
                    client['Email'],
                    client['Téléphone'],
                    client['Type'],
                    client['Date de naissance'],
                    client['Adresse']
                ])
            ];
            
            const ws = XLSX.utils.aoa_to_sheet(wsData);

            // Fusionner les cellules pour le titre
            ws['!merges'] = [
                { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }, // Titre
                { s: { r: 3, c: 0 }, e: { r: 3, c: 7 } }, // Société
                { s: { r: 4, c: 0 }, e: { r: 4, c: 7 } }, // Site
                { s: { r: 5, c: 0 }, e: { r: 5, c: 7 } }, // Date
                { s: { r: 6, c: 0 }, e: { r: 6, c: 7 } }  // Nombre
            ];

            // Style pour le titre
            ws['A2'] = { 
                v: 'LISTE DES CLIENTS', 
                s: { 
                    font: { bold: true, sz: 16 },
                    alignment: { horizontal: 'center' }
                }
            };

            // Ajuster la largeur des colonnes
            ws['!cols'] = [
                { wch: 15 }, // Nom
                { wch: 15 }, // Prénom
                { wch: 10 }, // Genre
                { wch: 25 }, // Email
                { wch: 15 }, // Téléphone
                { wch: 12 }, // Type
                { wch: 15 }, // Date de naissance
                { wch: 40 }  // Adresse
            ];

            // Ajouter la feuille au workbook
            XLSX.utils.book_append_sheet(wb, ws, 'Clients');

            // Générer le fichier
            const fileName = `clients_${companyInfo.site.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);

            showNotification('Export Excel réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export Excel:', error);
            showNotification('Erreur lors de l\'export Excel: ' + error.message, 'danger');
        }
    }

    // Export vers PDF
    async function exportToPDF() {
        try {
            const clients = await getClients();
            if (clients.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatClientsForExport(clients);
            const companyInfo = getCompanyInfo();
            
            // Vérifier que jsPDF est chargé
            if (typeof window.jspdf === 'undefined') {
                showNotification('Erreur: Bibliothèque PDF non chargée. Veuillez recharger la page.', 'danger');
                return;
            }
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('l', 'mm', 'a4'); // Landscape pour avoir plus de place
            
            let currentY = 15;

            // Ajouter le logo (si disponible)
            try {
                const logoImg = new Image();
                logoImg.src = '../img/logo.jpg';
                
                await new Promise((resolve, reject) => {
                    logoImg.onload = () => {
                        try {
                            // Ajouter le logo en haut à gauche
                            doc.addImage(logoImg, 'JPEG', 14, currentY, 30, 30);
                            resolve();
                        } catch (e) {
                            console.warn('Impossible d\'ajouter le logo au PDF:', e);
                            resolve(); // Continuer même si le logo ne charge pas
                        }
                    };
                    logoImg.onerror = () => {
                        console.warn('Logo non trouvé');
                        resolve(); // Continuer sans logo
                    };
                    
                    // Timeout pour ne pas bloquer
                    setTimeout(() => resolve(), 1000);
                });
                
                // Décaler le texte à droite du logo
                const textX = 50;
                
                // En-tête de la société
                doc.setFontSize(20);
                doc.setFont(undefined, 'bold');
                doc.text(companyInfo.societe.toUpperCase(), textX, currentY + 8);
                
                doc.setFontSize(12);
                doc.setFont(undefined, 'normal');
                doc.text(`Site: ${companyInfo.site}`, textX, currentY + 16);
                doc.text(`Date d'export: ${companyInfo.dateExport}`, textX, currentY + 22);
                
                currentY += 38;
                
            } catch (logoError) {
                console.warn('Erreur lors du chargement du logo:', logoError);
                // Continuer sans logo
                doc.setFontSize(20);
                doc.setFont(undefined, 'bold');
                doc.text(companyInfo.societe.toUpperCase(), 14, currentY);
                
                currentY += 8;
                doc.setFontSize(12);
                doc.setFont(undefined, 'normal');
                doc.text(`Site: ${companyInfo.site}`, 14, currentY);
                
                currentY += 6;
                doc.text(`Date d'export: ${companyInfo.dateExport}`, 14, currentY);
                
                currentY += 10;
            }

            // Ligne de séparation
            doc.setDrawColor(99, 102, 241);
            doc.setLineWidth(0.5);
            doc.line(14, currentY, 283, currentY);
            
            currentY += 8;

            // Titre principal
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.setTextColor(99, 102, 241);
            doc.text('LISTE DES CLIENTS', 14, currentY);
            
            doc.setFont(undefined, 'normal');
            doc.setFontSize(11);
            doc.setTextColor(100, 100, 100);
            doc.text(`Nombre total: ${clients.length} client${clients.length > 1 ? 's' : ''}`, 220, currentY);
            
            currentY += 8;

            // Préparer les données pour le tableau
            const tableData = formattedData.map(client => [
                client['Nom'],
                client['Prénom'],
                client['Genre'],
                client['Email'],
                client['Téléphone'],
                client['Type'],
                client['Date de naissance']
            ]);

            // Ajouter le tableau
            doc.autoTable({
                head: [['Nom', 'Prénom', 'Genre', 'Email', 'Téléphone', 'Type', 'Date nais.']],
                body: tableData,
                startY: currentY,
                styles: {
                    fontSize: 9,
                    cellPadding: 3,
                    lineColor: [230, 230, 230],
                    lineWidth: 0.1
                },
                headStyles: {
                    fillColor: [99, 102, 241],
                    textColor: 255,
                    fontStyle: 'bold',
                    halign: 'center'
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                },
                columnStyles: {
                    0: { cellWidth: 30 },  // Nom
                    1: { cellWidth: 30 },  // Prénom
                    2: { cellWidth: 20 },  // Genre
                    3: { cellWidth: 50 },  // Email
                    4: { cellWidth: 35 },  // Téléphone
                    5: { cellWidth: 25 },  // Type
                    6: { cellWidth: 25 }   // Date naissance
                },
                margin: { left: 14, right: 14 },
                didDrawPage: function(data) {
                    // Pied de page
                    const pageCount = doc.internal.getNumberOfPages();
                    const pageSize = doc.internal.pageSize;
                    const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();
                    
                    doc.setFontSize(8);
                    doc.setTextColor(150);
                    doc.text(
                        `Page ${data.pageNumber} sur ${pageCount}`, 
                        data.settings.margin.left, 
                        pageHeight - 10
                    );
                    doc.text(
                        `${companyInfo.societe} - ${companyInfo.site}`,
                        pageSize.width / 2,
                        pageHeight - 10,
                        { align: 'center' }
                    );
                }
            });

            // Sauvegarder le PDF
            const fileName = `clients_${companyInfo.site.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);

            showNotification('Export PDF réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export PDF:', error);
            showNotification('Erreur lors de l\'export PDF: ' + error.message, 'danger');
        }
    }

    // Export vers CSV
    async function exportToCSV() {
        try {
            const clients = await getClients();
            if (clients.length === 0) {
                showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = formatClientsForExport(clients);
            const companyInfo = getCompanyInfo();
            
            // Créer l'en-tête avec les informations de la société
            const csvHeader = [
                `LISTE DES CLIENTS`,
                ``,
                `Société;${companyInfo.societe}`,
                `Site;${companyInfo.site}`,
                `Date d'export;${companyInfo.dateExport}`,
                `Nombre total de clients;${clients.length}`,
                ``
            ];
            
            // Créer l'en-tête des colonnes
            const headers = Object.keys(formattedData[0]);
            
            // Assembler le contenu CSV
            const csvContent = [
                ...csvHeader,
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
            link.setAttribute('download', `clients_${companyInfo.site.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showNotification('Export CSV réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export CSV:', error);
            showNotification('Erreur lors de l\'export CSV: ' + error.message, 'danger');
        }
    }

    // Export des données filtrées
    async function exportFiltered() {
        const searchTerm = searchInput?.value || '';
        const genre = genreFilter?.value || '';
        const typeClient = typeClientFilter?.value || '';

        const hasFilters = searchTerm.trim() || genre || typeClient;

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