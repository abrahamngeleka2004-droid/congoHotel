// Dashboard Dynamic - Script pour rendre le tableau de bord dynamique avec les données de l'API

document.addEventListener('DOMContentLoaded', function() {
    // Initialisation des données dynamiques
    loadDashboardData();
    
    // Actualiser les données toutes les 5 minutes
    setInterval(loadDashboardData, 300000);
    
    // Gestionnaire pour le changement de période
    document.querySelectorAll('.dropdown-menu a').forEach(item => {
        item.addEventListener('click', event => {
            event.preventDefault();
            const selectedPeriod = event.target.textContent;
            document.getElementById('dropdownMenuButton1').innerHTML = selectedPeriod;
            updateDashboardData(selectedPeriod);
        });
    });
});

// Fonction principale pour charger les données du tableau de bord
async function loadDashboardData() {
    try {
        showLoadingState();
        
        // Charger toutes les données en parallèle
        const [clientsData, cataloguesData, reservationsData, paiementsData, sitesData] = await Promise.all([
            loadClientsData(),
            loadCataloguesData(),
            loadReservationsData(),
            loadPaiementsData(),
            loadSitesData()
        ]);
        
        // Mettre à jour les cartes de statistiques
        updateStatisticsCards(clientsData, cataloguesData, reservationsData, paiementsData);
        
        // Mettre à jour les graphiques
        updateCharts(clientsData, cataloguesData, reservationsData, paiementsData);
        
        // Mettre à jour le tableau des hôtels
        updateHotelsTable(cataloguesData, reservationsData, sitesData);
        
        // Mettre à jour les réservations récentes
        updateRecentReservations(reservationsData);
        
        // Mettre à jour les notifications
        updateNotifications(clientsData, cataloguesData, reservationsData);
        
        hideLoadingState();
        
    } catch (error) {
        console.error('Erreur lors du chargement des données du tableau de bord:', error);
        showNotification('Erreur lors du chargement des données', 'danger');
        hideLoadingState();
    }
}

// Fonction pour charger les données des clients
async function loadClientsData() {
    try {
        const userSiteId = SessionManager.getUserSiteId();
        
        const endpoint = `${API_CONFIG.ENDPOINTS.CLIENTS}?idSite=${userSiteId}`;
        const response = await apiCall(endpoint, { method: 'GET' });
        
        let clientsArray = response;
        if (response && !Array.isArray(response)) {
            clientsArray = [response];
        }
        
        return clientsArray || [];
    } catch (error) {
        console.error('Erreur lors du chargement des clients:', error);
        return [];
    }
}

// Fonction pour charger les données des catalogues
async function loadCataloguesData() {
    try {
        const endpoint = API_CONFIG.ENDPOINTS.CHAMBRES;
        const response = await apiCall(endpoint, { method: 'GET' });
        
        let cataloguesArray = response;
        if (response && !Array.isArray(response)) {
            cataloguesArray = [response];
        }
        
        return cataloguesArray || [];
    } catch (error) {
        console.error('Erreur lors du chargement des catalogues:', error);
        return [];
    }
}

// Fonction pour charger les données des réservations
async function loadReservationsData() {
    try {
        const endpoint = API_CONFIG.ENDPOINTS.RESERVATIONS;
        const response = await apiCall(endpoint, { method: 'GET' });
        
        let reservationsArray = response;
        if (response && !Array.isArray(response)) {
            reservationsArray = [response];
        }
        
        return reservationsArray || [];
    } catch (error) {
        console.error('Erreur lors du chargement des réservations:', error);
        return [];
    }
}

// Fonction pour charger les données des paiements
async function loadPaiementsData() {
    try {
        const endpoint = API_CONFIG.ENDPOINTS.PAIEMENTS;
        const response = await apiCall(endpoint, { method: 'GET' });
        
        let paiementsArray = response;
        if (response && !Array.isArray(response)) {
            paiementsArray = [response];
        }
        
        return paiementsArray || [];
    } catch (error) {
        console.error('Erreur lors du chargement des paiements:', error);
        return [];
    }
}

// Fonction pour charger les données des sites
async function loadSitesData() {
    try {
        const endpoint = API_CONFIG.ENDPOINTS.SITES;
        const response = await apiCall(endpoint, { method: 'GET' });
        
        let sitesArray = response;
        if (response && !Array.isArray(response)) {
            sitesArray = [response];
        }
        
        return sitesArray || [];
    } catch (error) {
        console.error('Erreur lors du chargement des sites:', error);
        return [];
    }
}

// Fonction pour normaliser l'état des catalogues
function normalizeEtat(etat) {
    if (!etat) return '';
    const etatLower = etat.toLowerCase().trim();
    
    // Mapper tous les formats possibles vers un format standard
    if (etatLower === 'occupé' || etatLower === 'occupée' || etatLower === 'occupee' || etatLower === 'occupe') {
        return 'occupée';
    }
    if (etatLower === 'disponible' || etatLower === 'dispo') {
        return 'disponible';
    }
    if (etatLower === 'travaux' || etatLower === 'maintenance') {
        return 'travaux';
    }
    return etatLower;
}

// Fonction pour mettre à jour les cartes de statistiques
function updateStatisticsCards(clientsData, cataloguesData, reservationsData, paiementsData) {
    console.log('📊 Mise à jour des statistiques du dashboard');
    console.log('Catalogues reçus:', cataloguesData.length);
    
    // Calculer les statistiques
    const totalClients = clientsData.length;
    const totalCatalogues = cataloguesData.length;
    
    // Compter les chambres occupées et disponibles avec normalisation de l'état
    const cataloguesOccupees = cataloguesData.filter(c => {
        const etatNormalise = normalizeEtat(c.etat);
        console.log(`Catalogue ${c.idCatalogue}: état = "${c.etat}" → normalisé = "${etatNormalise}"`);
        return etatNormalise === 'occupée';
    }).length;
    
    const cataloguesDisponibles = cataloguesData.filter(c => {
        const etatNormalise = normalizeEtat(c.etat);
        return etatNormalise === 'disponible';
    }).length;
    
    console.log(`✅ Chambres occupées: ${cataloguesOccupees}`);
    console.log(`✅ Chambres disponibles: ${cataloguesDisponibles}`);
    console.log(`✅ Total catalogues: ${totalCatalogues}`);
    
    const totalReservations = reservationsData.length;
    const reservationsAujourdhui = reservationsData.filter(r => {
        const dateReservation = new Date(r.dateReservation || r.dateReservation);
        const aujourdhui = new Date();
        return dateReservation.toDateString() === aujourdhui.toDateString();
    }).length;
    
    // Calculer le revenu journalier
    const revenuJournalier = paiementsData
        .filter(p => {
            const datePaiement = new Date(p.datePaiement || p.datePaiement);
            const aujourdhui = new Date();
            return datePaiement.toDateString() === aujourdhui.toDateString();
        })
        .reduce((total, p) => total + (parseFloat(p.montant) || parseFloat(p.montantReservation) || 0), 0);
    
    // Mettre à jour les cartes avec les IDs spécifiques
    const clientsCount = document.getElementById('clients-count');
    const occupiedCount = document.getElementById('occupied-count');
    const availableCount = document.getElementById('available-count');
    const dailyRevenue = document.getElementById('daily-revenue');
    
    if (clientsCount) {
        clientsCount.textContent = totalClients;
        console.log('✅ Clients affichés:', totalClients);
    }
    if (occupiedCount) {
        occupiedCount.textContent = cataloguesOccupees;
        console.log('✅ Occupées affichées:', cataloguesOccupees);
    }
    if (availableCount) {
        availableCount.textContent = cataloguesDisponibles;
        console.log('✅ Disponibles affichées:', cataloguesDisponibles);
    }
    if (dailyRevenue) {
        dailyRevenue.textContent = `$${revenuJournalier.toLocaleString()}`;
        console.log('✅ Revenu affiché:', revenuJournalier);
    }
}

// Fonction pour mettre à jour les graphiques
function updateCharts(clientsData, cataloguesData, reservationsData, paiementsData) {
    // Mettre à jour le graphique de performance des hôtels
    updateHotelPerformanceChart(cataloguesData, reservationsData);
    
    // Mettre à jour le graphique d'occupation
    updateOccupancyChart(cataloguesData);
}

// Fonction pour mettre à jour le graphique de performance des hôtels
function updateHotelPerformanceChart(cataloguesData, reservationsData) {
    const ctx = document.getElementById('hotelPerformanceChart');
    if (!ctx) return;
    
    // Grouper les catalogues par site/hôtel
    const hotelsData = {};
    cataloguesData.forEach(catalogue => {
        const siteId = catalogue.idSite || 'unknown';
        if (!hotelsData[siteId]) {
            hotelsData[siteId] = {
                name: `Hôtel ${siteId}`,
                totalCatalogues: 0,
                occupiedCatalogues: 0,
                reservations: 0
            };
        }
        hotelsData[siteId].totalCatalogues++;
        if (normalizeEtat(catalogue.etat) === 'occupée') {
            hotelsData[siteId].occupiedCatalogues++;
        }
    });
    
    // Compter les réservations par hôtel
    reservationsData.forEach(reservation => {
        const siteId = reservation.idSite || 'unknown';
        if (hotelsData[siteId]) {
            hotelsData[siteId].reservations++;
        }
    });
    
    // Préparer les données pour le graphique
    const labels = Object.values(hotelsData).map(hotel => hotel.name);
    const data = Object.values(hotelsData).map(hotel => 
        (hotel.occupiedCatalogues / hotel.totalCatalogues * 100).toFixed(1)
    );
    
    // Créer ou mettre à jour le graphique
    if (window.hotelPerformanceChart) {
        window.hotelPerformanceChart.data.labels = labels;
        window.hotelPerformanceChart.data.datasets[0].data = data;
        window.hotelPerformanceChart.update();
    } else {
        window.hotelPerformanceChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Taux d\'occupation (%)',
                    data: data,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
}

// Fonction pour mettre à jour le graphique d'occupation
function updateOccupancyChart(cataloguesData) {
    const ctx = document.getElementById('occupancyChart');
    if (!ctx) return;
    
    // Calculer le taux d'occupation par jour de la semaine
    const joursSemaine = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const tauxOccupation = joursSemaine.map(() => {
        // Simulation basée sur les données réelles
        const totalCatalogues = cataloguesData.length;
        const cataloguesOccupees = cataloguesData.filter(c => normalizeEtat(c.etat) === 'occupée').length;
        return totalCatalogues > 0 ? (cataloguesOccupees / totalCatalogues * 100) : 0;
    });
    
    // Créer ou mettre à jour le graphique
    if (window.occupancyChart && window.occupancyChart.data && window.occupancyChart.data.datasets && window.occupancyChart.data.datasets[0]) {
        window.occupancyChart.data.datasets[0].data = tauxOccupation;
        window.occupancyChart.update();
    } else {
        window.occupancyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: joursSemaine,
                datasets: [{
                    label: 'Taux d\'occupation (%)',
                    data: tauxOccupation,
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
}

// Fonction pour mettre à jour le tableau des hôtels
function updateHotelsTable(cataloguesData, reservationsData, sitesData) {
    const tbody = document.querySelector('.table tbody');
    if (!tbody) return;
    
    // Créer un mapping des sites
    const sitesMap = {};
    sitesData.forEach(site => {
        sitesMap[site.idSite || site.IdSite] = site.nomSite || site.NomSite || `Site ${site.idSite || site.IdSite}`;
    });
    
    // Grouper les données par hôtel
    const hotelsData = {};
    cataloguesData.forEach(catalogue => {
        const siteId = catalogue.idSite || 'unknown';
        if (!hotelsData[siteId]) {
            hotelsData[siteId] = {
                name: sitesMap[siteId] || `Hôtel ${siteId}`,
                totalCatalogues: 0,
                occupiedCatalogues: 0,
                reservations: 0,
                revenue: 0
            };
        }
        hotelsData[siteId].totalCatalogues++;
        if (normalizeEtat(catalogue.etat) === 'occupée') {
            hotelsData[siteId].occupiedCatalogues++;
        }
    });
    
    // Compter les réservations et revenus par hôtel
    reservationsData.forEach(reservation => {
        const siteId = reservation.idSite || 'unknown';
        if (hotelsData[siteId]) {
            hotelsData[siteId].reservations++;
            hotelsData[siteId].revenue += parseFloat(reservation.montant || 0);
        }
    });
    
    // Générer le HTML du tableau
    tbody.innerHTML = Object.values(hotelsData).map(hotel => {
        const tauxOccupation = hotel.totalCatalogues > 0 ? 
            (hotel.occupiedCatalogues / hotel.totalCatalogues * 100).toFixed(0) : 0;
        
        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="hotel-icon bg-primary-light text-primary">${hotel.name.charAt(0)}</div>
                        <div class="ms-3">
                            <h6 class="mb-0">${hotel.name}</h6>
                            <small class="text-muted">4.8 <i class="fas fa-star text-warning small"></i></small>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="progress" style="height: 6px;">
                        <div class="progress-bar bg-success" style="width: ${tauxOccupation}%"></div>
                    </div>
                    <small class="text-muted">${tauxOccupation}%</small>
                </td>
                <td>${hotel.occupiedCatalogues}</td>
                <td>$${hotel.revenue.toLocaleString()}</td>
                <td>${hotel.reservations}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary">Détails</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Fonction pour mettre à jour les réservations récentes
function updateRecentReservations(reservationsData) {
    const tbody = document.querySelector('.table-responsive .table tbody');
    if (!tbody) return;
    
    // Trier les réservations par date (plus récentes en premier)
    const recentReservations = reservationsData
        .sort((a, b) => new Date(b.dateReservation) - new Date(a.dateReservation))
        .slice(0, 5); // Limiter à 5 réservations récentes
    
    tbody.innerHTML = recentReservations.map(reservation => {
        const dateArrivee = new Date(reservation.dateArrivee || reservation.dateArrivee).toLocaleDateString('fr-FR');
        const dateDepart = new Date(reservation.dateDepart || reservation.dateDepart).toLocaleDateString('fr-FR');
        
        return `
            <tr>
                <td>${reservation.nomClient || 'Client'}</td>
                <td>${reservation.nomSite || 'Site'}</td>
                <td>${reservation.numeroCatalogue || 'Catalogue'}</td>
                <td>${dateArrivee}</td>
                <td>${dateDepart}</td>
                <td><span class="badge bg-success">Confirmé</span></td>
            </tr>
        `;
    }).join('');
}

// Fonction pour mettre à jour les notifications
function updateNotifications(clientsData, cataloguesData, reservationsData) {
    const notificationsContainer = document.querySelector('.card-body.p-0');
    if (!notificationsContainer) return;
    
    const notifications = [];
    
    // Notification pour nouveaux clients
    const nouveauxClients = clientsData.filter(c => {
        const dateCreation = new Date(c.dateCreation || c.dateCreation);
        const aujourdhui = new Date();
        const diffTime = aujourdhui - dateCreation;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays <= 1; // Clients créés dans les dernières 24h
    });
    
    if (nouveauxClients.length > 0) {
        notifications.push({
            icon: 'fas fa-user-check',
            bgClass: 'bg-primary-light',
            textClass: 'text-primary',
            message: `${nouveauxClients.length} nouveau(x) client(s) enregistré(s)`,
            time: 'Il y a 25 minutes'
        });
    }
    
    // Notification pour nouvelles réservations
    const nouvellesReservations = reservationsData.filter(r => {
        const dateReservation = new Date(r.dateReservation || r.dateReservation);
        const aujourdhui = new Date();
        return dateReservation.toDateString() === aujourdhui.toDateString();
    });
    
    if (nouvellesReservations.length > 0) {
        notifications.push({
            icon: 'fas fa-calendar-check',
            bgClass: 'bg-success-light',
            textClass: 'text-success',
            message: `${nouvellesReservations.length} nouvelle(s) réservation(s) aujourd'hui`,
            time: 'Il y a 1 heure'
        });
    }
    
    // Notification pour catalogues avec faible occupation
    const cataloguesDisponibles = cataloguesData.filter(c => normalizeEtat(c.etat) === 'disponible').length;
    const totalCatalogues = cataloguesData.length;
    const tauxOccupation = totalCatalogues > 0 ? ((totalCatalogues - cataloguesDisponibles) / totalCatalogues * 100) : 0;
    
    if (tauxOccupation < 50) {
        notifications.push({
            icon: 'fas fa-exclamation-triangle',
            bgClass: 'bg-warning-light',
            textClass: 'text-warning',
            message: `Taux d'occupation faible: ${tauxOccupation.toFixed(1)}%`,
            time: 'Il y a 3 heures'
        });
    }
    
    // Générer le HTML des notifications
    const notificationsHtml = notifications.map(notification => `
        <div class="notification-item p-3 border-bottom">
            <div class="d-flex">
                <div class="notification-icon ${notification.bgClass} ${notification.textClass}">
                    <i class="${notification.icon}"></i>
                </div>
                <div class="ms-3">
                    <p class="mb-1">${notification.message}</p>
                    <small class="text-muted">${notification.time}</small>
                </div>
            </div>
        </div>
    `).join('');
    
    notificationsContainer.innerHTML = notificationsHtml;
}

// Fonction pour afficher l'état de chargement
function showLoadingState() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.classList.add('loading');
        card.style.opacity = '0.7';
    });
}

// Fonction pour masquer l'état de chargement
function hideLoadingState() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.classList.remove('loading');
        card.style.opacity = '1';
    });
}

// Fonction pour mettre à jour les données en fonction de la période
async function updateDashboardData(period) {
    console.log(`Mise à jour des données pour la période: ${period}`);
    
    showLoadingState();
    
    try {
        // Recharger les données avec la nouvelle période
        await loadDashboardData();
        
        // Mettre à jour les graphiques en fonction de la période
        updateChartsForPeriod(period);
        
    } catch (error) {
        console.error('Erreur lors de la mise à jour des données:', error);
        showNotification('Erreur lors de la mise à jour des données', 'danger');
    } finally {
        hideLoadingState();
    }
}

// Fonction pour mettre à jour les graphiques selon la période
function updateChartsForPeriod(period) {
    // Cette fonction peut être étendue pour filtrer les données selon la période
    console.log(`Mise à jour des graphiques pour la période: ${period}`);
    
    // Exemple de filtrage par période (à adapter selon vos besoins)
    const periodFilters = {
        'Aujourd\'hui': 1,
        'Cette semaine': 7,
        'Ce mois': 30,
        'Ce trimestre': 90,
        'Cette année': 365
    };
    
    const daysToFilter = periodFilters[period] || 7;
    console.log(`Filtrage des données pour les ${daysToFilter} derniers jours`);
} 