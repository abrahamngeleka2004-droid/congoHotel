document.addEventListener('DOMContentLoaded', function() {
    const formSociete = document.getElementById('form-societe');
    const tableSocietes = document.getElementById('table-societes');
    
    // Éléments de filtrage
    const searchInput = document.getElementById('searchInput');
    const provinceFilter = document.getElementById('provinceFilter');
    
    // Stockage des données pour le filtrage
    let allSocietes = [];
    let allProvinces = [];

    // Variables pour la capture d'image du logo
    let logoStream = null;
    let capturedLogoData = null;

    // Charger les sociétés depuis l'API
    async function loadSocietesFromAPI() {
        try {
            console.log('Chargement des sociétés depuis l\'API...');
            const response = await apiCall(API_CONFIG.ENDPOINTS.SOCIETES, {
                method: 'GET'
            });
            
            if (response && Array.isArray(response)) {
                // Stocker toutes les données pour le filtrage
                allSocietes = response;
                
                // Extraire les provinces uniques pour le filtre
                allProvinces = [...new Set(response.map(societe => societe.province).filter(province => province))];
                
                // Remplir le filtre des provinces
                if (provinceFilter) {
                    provinceFilter.innerHTML = '<option value="">Province</option>';
                    allProvinces.forEach(province => {
                        const option = document.createElement('option');
                        option.value = province;
                        option.textContent = province;
                        provinceFilter.appendChild(option);
                    });
                }
                
                // Les données de l'API sont déjà dans le bon format
                localStorage.setItem('societes', JSON.stringify(response));
                renderSocietes();
                console.log('Sociétés chargées avec succès:', response);
            } else {
                console.error('Format de réponse invalide:', response);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des sociétés:', error);
            // En cas d'erreur, utiliser des données fictives
            const fakeSocietes = [
                { 
                    idSociete: 1,
                    raisonSocial: 'Hôtel Kamul Inter', 
                    impot: 'IMP-2024-001', 
                    rccm: 'RCCM-CD-2024-001', 
                    idNat: 'IDN-2024-001', 
                    contact: '+243 123 456 789',
                    email: 'contact@kamulinter.com',
                    siteWeb: 'https://www.kamulinter.com', 
                    logo: 'https://example.com/logo.png',
                    province: 'Kinshasa',
                    ville: 'Kinshasa',
                    commune: 'Gombe',
                    quartier: 'Centre-ville',
                    avenue: 'Avenue du Commerce',
                    numero: '123'
                }
            ];
            allSocietes = fakeSocietes;
            allProvinces = [...new Set(fakeSocietes.map(societe => societe.province).filter(province => province))];
            
            if (provinceFilter) {
                provinceFilter.innerHTML = '<option value="">Province</option>';
                allProvinces.forEach(province => {
                    const option = document.createElement('option');
                    option.value = province;
                    option.textContent = province;
                    provinceFilter.appendChild(option);
                });
            }
            
            localStorage.setItem('societes', JSON.stringify(fakeSocietes));
            renderSocietes();
        }
    }

    function getSocietes() {
        return JSON.parse(localStorage.getItem('societes') || '[]');
    }

    function saveSocietes(societes) {
        localStorage.setItem('societes', JSON.stringify(societes));
    }

    // Fonction pour formater l'adresse complète
    function formatAdresse(societe) {
        const adresseParts = [];
        if (societe.province) adresseParts.push(societe.province);
        if (societe.ville) adresseParts.push(societe.ville);
        if (societe.commune) adresseParts.push(societe.commune);
        if (societe.quartier) adresseParts.push(societe.quartier);
        if (societe.avenue) adresseParts.push(societe.avenue);
        if (societe.numero) adresseParts.push(societe.numero);
        
        return adresseParts.length > 0 ? adresseParts.join(', ') : '-';
    }

    function renderSocietes() {
        if (!tableSocietes) return;
        
        const societes = getSocietes();
        const tbody = tableSocietes.querySelector('tbody');
        tbody.innerHTML = '';
        
        societes.forEach((societe, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${societe.raisonSocial || '-'}</td>
                <td>${societe.contact || '-'}</td>
                <td>${societe.email || '-'}</td>
                <td>${societe.impot || '-'}</td>
                <td>${societe.rccm || '-'}</td>
                <td>${societe.idNat || '-'}</td>
                <td>${societe.siteWeb ? `<a href="${societe.siteWeb.startsWith('http') ? societe.siteWeb : 'https://' + societe.siteWeb}" target="_blank">${societe.siteWeb}</a>` : '-'}</td>
                <td>${societe.logo ? `<img src="data:image/jpeg;base64,${societe.logo}" class="img-thumbnail" style="max-width: 50px; max-height: 50px;" title="Logo de la société">` : '-'}</td>
                <td>${formatAdresse(societe)}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2 btn-modifier-societe' data-index='${index}' title='Modifier'><i class='fas fa-edit'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-societe' data-index='${index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Gestion de la suppression
        tbody.querySelectorAll('.btn-supprimer-societe').forEach(btn => {
            btn.addEventListener('click', async function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const societes = getSocietes();
                const societeToDelete = societes[idx];
                
                if (confirm('Êtes-vous sûr de vouloir supprimer cette société ?')) {
                    try {
                        await apiCall(`${API_CONFIG.ENDPOINTS.SOCIETES}/${societeToDelete.idSociete}`, {
                            method: 'DELETE'
                        });
                        
                        // Recharger les données depuis l'API
                        await loadSocietesFromAPI();
                        
                    } catch (error) {
                        console.error('Erreur lors de la suppression de la société:', error);
                        showNotification('Erreur lors de la suppression. Veuillez réessayer.', 'danger');
                    }
                }
            });
        });

        // Gestion de la modification
        tbody.querySelectorAll('.btn-modifier-societe').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const societes = getSocietes();
                const societe = societes[idx];
                
                // Remplir le formulaire avec les données existantes
                document.getElementById('raisonSocial').value = societe.raisonSocial || '';
                document.getElementById('impot').value = societe.impot || '';
                document.getElementById('rccm').value = societe.rccm || '';
                document.getElementById('idNat').value = societe.idNat || '';
                document.getElementById('contact').value = societe.contact || '';
                document.getElementById('email').value = societe.email || '';
                document.getElementById('siteWeb').value = societe.siteWeb || '';
                document.getElementById('province').value = societe.province || '';
                document.getElementById('ville').value = societe.ville || '';
                document.getElementById('commune').value = societe.commune || '';
                document.getElementById('quartier').value = societe.quartier || '';
                document.getElementById('avenue').value = societe.avenue || '';
                document.getElementById('numero').value = societe.numero || '';
                
                // Gérer l'affichage du logo existant
                if (societe.logo) {
                    capturedLogoData = societe.logo;
                    const previewLogoImg = document.getElementById('previewLogoImg');
                    const logoPreview = document.getElementById('logoPreview');
                    previewLogoImg.src = `data:image/jpeg;base64,${societe.logo}`;
                    logoPreview.style.display = 'block';
                } else {
                    capturedLogoData = null;
                    document.getElementById('logoPreview').style.display = 'none';
                }
                
                // Marquer le formulaire comme étant en mode édition
                formSociete.setAttribute('data-edit-index', idx);
                
                // Changer le titre du modal
                document.getElementById('modalSocieteLabel').textContent = 'Modifier la société';
                
                // Ouvrir le modal
                const modal = new bootstrap.Modal(document.getElementById('modalSociete'));
                modal.show();
            });
        });
    }
    
    // Fonction de recherche et filtrage
    function filterSocietes() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedProvince = provinceFilter.value;
        
        if (allSocietes.length === 0) {
            return;
        }
        
        let filteredSocietes = allSocietes.filter(societe => {
            // Recherche textuelle dans tous les champs pertinents
            const matchesSearch = 
                (societe.raisonSocial && societe.raisonSocial.toLowerCase().includes(searchTerm)) ||
                (societe.contact && societe.contact.toLowerCase().includes(searchTerm)) ||
                (societe.email && societe.email.toLowerCase().includes(searchTerm)) ||
                (societe.impot && societe.impot.toLowerCase().includes(searchTerm)) ||
                (societe.rccm && societe.rccm.toLowerCase().includes(searchTerm)) ||
                (societe.idNat && societe.idNat.toLowerCase().includes(searchTerm)) ||
                (societe.siteWeb && societe.siteWeb.toLowerCase().includes(searchTerm)) ||
                (societe.province && societe.province.toLowerCase().includes(searchTerm)) ||
                (societe.ville && societe.ville.toLowerCase().includes(searchTerm)) ||
                (societe.commune && societe.commune.toLowerCase().includes(searchTerm)) ||
                (societe.quartier && societe.quartier.toLowerCase().includes(searchTerm)) ||
                (societe.avenue && societe.avenue.toLowerCase().includes(searchTerm)) ||
                (societe.numero && societe.numero.toLowerCase().includes(searchTerm));
            
            // Filtre par province
            const matchesProvince = !selectedProvince || (societe.province && societe.province === selectedProvince);
            
            return matchesSearch && matchesProvince;
        });
        
        // Utiliser une fonction de rendu spécifique pour les données filtrées
        renderFilteredSocietes(filteredSocietes);
    }
    
    // Fonction pour rendre les sociétés filtrées
    function renderFilteredSocietes(societes) {
        if (!tableSocietes) return;
        
        const tbody = tableSocietes.querySelector('tbody');
        tbody.innerHTML = '';
        
        if (societes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted">Aucune société trouvée</td></tr>';
            return;
        }
        
        societes.forEach((societe, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${societe.raisonSocial || '-'}</td>
                <td>${societe.contact || '-'}</td>
                <td>${societe.email || '-'}</td>
                <td>${societe.impot || '-'}</td>
                <td>${societe.rccm || '-'}</td>
                <td>${societe.idNat || '-'}</td>
                <td>${societe.siteWeb ? `<a href="${societe.siteWeb.startsWith('http') ? societe.siteWeb : 'https://' + societe.siteWeb}" target="_blank">${societe.siteWeb}</a>` : '-'}</td>
                <td>${societe.logo ? `<img src="data:image/jpeg;base64,${societe.logo}" class="img-thumbnail" style="max-width: 50px; max-height: 50px;" title="Logo de la société">` : '-'}</td>
                <td>${formatAdresse(societe)}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2 btn-modifier-societe' data-index='${index}' title='Modifier'><i class='fas fa-edit'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-societe' data-index='${index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Attacher les événements aux boutons
        attachButtonEvents();
    }

    // Initialiser l'affichage
    loadSocietesFromAPI();
    
    // Événements de recherche et filtrage
    if (searchInput) {
        searchInput.addEventListener('input', filterSocietes);
    }
    
    if (provinceFilter) {
        provinceFilter.addEventListener('change', filterSocietes);
    }

    // Gestion de la capture d'image du logo
    const scanLogoBtn = document.getElementById('scanLogoBtn');
    const browseLogoBtn = document.getElementById('browseLogoBtn');
    const logoInput = document.getElementById('logo');
    const logoPreview = document.getElementById('logoPreview');
    const previewLogoImg = document.getElementById('previewLogoImg');
    const removeLogoBtn = document.getElementById('removeLogoBtn');
    
    if (scanLogoBtn) {
        scanLogoBtn.addEventListener('click', function() {
            const captureLogoModal = new bootstrap.Modal(document.getElementById('captureLogoModal'));
            captureLogoModal.show();
            startLogoWebcam();
        });
    }
    
    if (browseLogoBtn) {
        browseLogoBtn.addEventListener('click', function() {
            logoInput.click();
        });
    }
    
    if (logoInput) {
        logoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    capturedLogoData = e.target.result;
                    previewLogoImg.src = capturedLogoData;
                    logoPreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    if (removeLogoBtn) {
        removeLogoBtn.addEventListener('click', function() {
            capturedLogoData = null;
            logoPreview.style.display = 'none';
            logoInput.value = '';
        });
    }

    // Gestion de la webcam pour le logo
    const webcamLogo = document.getElementById('webcamLogo');
    const canvasLogo = document.getElementById('canvasLogo');
    const capturedLogoImage = document.getElementById('capturedLogoImage');
    const capturedLogoImg = document.getElementById('capturedLogoImg');
    const captureLogoPhotoBtn = document.getElementById('captureLogoPhotoBtn');
    const useLogoPhotoBtn = document.getElementById('useLogoPhotoBtn');
    const retakeLogoBtn = document.getElementById('retakeLogoBtn');
    
    async function startLogoWebcam() {
        try {
            logoStream = await navigator.mediaDevices.getUserMedia({ video: true });
            webcamLogo.srcObject = logoStream;
            webcamLogo.style.display = 'block';
            capturedLogoImage.style.display = 'none';
            captureLogoPhotoBtn.style.display = 'block';
            useLogoPhotoBtn.style.display = 'none';
            retakeLogoBtn.style.display = 'none';
        } catch (error) {
            console.error('Erreur lors de l\'accès à la webcam:', error);
            showNotification('Impossible d\'accéder à la webcam. Veuillez utiliser le bouton "Parcourir" pour sélectionner une image.', 'warning');
        }
    }
    
    if (captureLogoPhotoBtn) {
        captureLogoPhotoBtn.addEventListener('click', function() {
            const context = canvasLogo.getContext('2d');
            canvasLogo.width = webcamLogo.videoWidth;
            canvasLogo.height = webcamLogo.videoHeight;
            context.drawImage(webcamLogo, 0, 0, canvasLogo.width, canvasLogo.height);
            
            capturedLogoData = canvasLogo.toDataURL('image/jpeg');
            capturedLogoImg.src = capturedLogoData;
            
            webcamLogo.style.display = 'none';
            capturedLogoImage.style.display = 'block';
            captureLogoPhotoBtn.style.display = 'none';
            useLogoPhotoBtn.style.display = 'block';
            retakeLogoBtn.style.display = 'block';
        });
    }
    
    if (useLogoPhotoBtn) {
        useLogoPhotoBtn.addEventListener('click', function() {
            previewLogoImg.src = capturedLogoData;
            logoPreview.style.display = 'block';
            
            // Fermer le modal de capture
            const modal = bootstrap.Modal.getInstance(document.getElementById('captureLogoModal'));
            if (modal) modal.hide();
            
            // Arrêter la webcam
            if (logoStream) {
                logoStream.getTracks().forEach(track => track.stop());
                logoStream = null;
            }
        });
    }
    
    if (retakeLogoBtn) {
        retakeLogoBtn.addEventListener('click', function() {
            webcamLogo.style.display = 'block';
            capturedLogoImage.style.display = 'none';
            captureLogoPhotoBtn.style.display = 'block';
            useLogoPhotoBtn.style.display = 'none';
            retakeLogoBtn.style.display = 'none';
        });
    }

    // Gestion du formulaire
    if (formSociete) {
        formSociete.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const raisonSocial = document.getElementById('raisonSocial').value;
            const impot = document.getElementById('impot').value;
            const rccm = document.getElementById('rccm').value;
            const idNat = document.getElementById('idNat').value;
            const contact = document.getElementById('contact').value;
            const email = document.getElementById('email').value;
            const siteWeb = document.getElementById('siteWeb').value;
            const province = document.getElementById('province').value;
            const ville = document.getElementById('ville').value;
            const commune = document.getElementById('commune').value;
            const quartier = document.getElementById('quartier').value;
            const avenue = document.getElementById('avenue').value;
            const numero = document.getElementById('numero').value;
            
            const editIndex = formSociete.getAttribute('data-edit-index');
            
            // Convertir l'image du logo en base64 si elle existe
            let logoBinary = null;
            if (capturedLogoData) {
                logoBinary = await convertImageToBinary(capturedLogoData);
                console.log('Logo converti:', logoBinary ? 'Succès' : 'Aucune image');
            }
            
            // Préparer les données pour l'API selon le nouveau format JSON
            const societeData = {
                raisonSocial: raisonSocial,
                impot: impot,
                rccm: rccm,
                idNat: idNat,
                contact: contact,
                email: email,
                siteWeb: siteWeb || "",
                logo: logoBinary || "",
                province: province,
                ville: ville,
                commune: commune,
                quartier: quartier,
                avenue: avenue,
                numero: numero
            };
            
            console.log('Données à envoyer:', societeData);
            
            try {
                if (editIndex !== null) {
                    // Mode modification
                    const societes = getSocietes();
                    const societeToUpdate = societes[parseInt(editIndex)];
                    
                    // Pour la modification, inclure l'ID dans les données
                    const societeDataWithId = {
                        ...societeData,
                        idSociete: societeToUpdate.idSociete
                    };
                    
                    console.log('Modification - Données avec ID:', societeDataWithId);
                    
                    await apiCall(`${API_CONFIG.ENDPOINTS.SOCIETES}/${societeToUpdate.idSociete}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(societeDataWithId)
                    });
                    
                    formSociete.removeAttribute('data-edit-index');
                } else {
                    // Mode ajout
                    console.log('Ajout - Données sans ID:', societeData);
                    
                    await apiCall(API_CONFIG.ENDPOINTS.SOCIETES, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(societeData)
                    });
                }
                
                // Recharger les données depuis l'API
                await loadSocietesFromAPI();
                
                // Fermer le modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalSociete'));
                if (modal) modal.hide();
                
                // Réinitialiser le formulaire
                formSociete.reset();
                capturedLogoData = null;
                logoPreview.style.display = 'none';
                
                // Remettre le titre original du modal
                document.getElementById('modalSocieteLabel').textContent = 'Ajouter une société';
                
            } catch (error) {
                console.error('Erreur lors de la sauvegarde de la société:', error);
                showNotification('Erreur lors de la sauvegarde. Veuillez réessayer.', 'danger');
            }
        });
    }

    // Gestion de l'ouverture du modal pour ajouter une nouvelle société
    const btnOpenModal = document.querySelector('[data-bs-target="#modalSociete"]');
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', function() {
            // Réinitialiser le formulaire
            formSociete.reset();
            capturedLogoData = null;
            logoPreview.style.display = 'none';
            
            // S'assurer qu'on est en mode ajout
            formSociete.removeAttribute('data-edit-index');
            
            // Remettre le titre original
            document.getElementById('modalSocieteLabel').textContent = 'Ajouter une société';
        });
    }

    // Gestion de la fermeture du modal
    const modalSociete = document.getElementById('modalSociete');
    if (modalSociete) {
        modalSociete.addEventListener('hidden.bs.modal', function() {
            // Réinitialiser le formulaire à la fermeture
            formSociete.reset();
            capturedLogoData = null;
            logoPreview.style.display = 'none';
            formSociete.removeAttribute('data-edit-index');
            document.getElementById('modalSocieteLabel').textContent = 'Ajouter une société';
        });
    }
}); 