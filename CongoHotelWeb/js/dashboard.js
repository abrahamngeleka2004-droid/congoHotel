// Dashboard.js - Script pour le tableau de bord de gestion hôtelière

document.addEventListener('DOMContentLoaded', function() {
    // Initialisation des graphiques UNIQUEMENT si les éléments existent
    if (document.getElementById('revenueChart')) {
        initRevenueChart();
    }
    if (document.getElementById('occupancyChart')) {
        initOccupancyChart();
    }
    
    // Initialisation des tooltips et popovers Bootstrap
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
    
    // Gestionnaire pour le changement de période
    document.querySelectorAll('.dropdown-menu a').forEach(item => {
        item.addEventListener('click', event => {
            event.preventDefault();
            const selectedPeriod = event.target.textContent;
            document.getElementById('dropdownMenuButton').innerHTML = `<i class="bi bi-calendar3"></i> ${selectedPeriod}`;
            updateDashboardData(selectedPeriod);
        });
    });
    
    // Gestionnaire pour le filtre d'hôtel
    document.querySelectorAll('#dropdownHotelView + .dropdown-menu a').forEach(item => {
        item.addEventListener('click', event => {
            event.preventDefault();
            const selectedHotel = event.target.textContent;
            document.getElementById('dropdownHotelView').textContent = selectedHotel;
            filterHotelData(selectedHotel);
        });
    });

    // Gestion du formulaire client (pour clients.html)
    const formClient = document.getElementById('form-client');
    const tableClients = document.getElementById('table-clients');
    const filtreClient = document.getElementById('filtre-client');
    const filtreGenre = document.getElementById('filtre-genre');
    const resultatClient = document.getElementById('resultat-client');
    const paginationClient = document.getElementById('pagination-client');
    let currentPageClient = 1;
    const rowsPerPageClient = 10;

    // Fonction pour récupérer les clients depuis le localStorage
    function getClients() {
        return JSON.parse(localStorage.getItem('clients') || '[]');
    }

    // Fonction pour sauvegarder les clients dans le localStorage
    function saveClients(clients) {
        localStorage.setItem('clients', JSON.stringify(clients));
    }

    // Fonction pour afficher la liste des clients dans le tableau
    function renderClients(page = 1) {
        if (!tableClients) return;
        let clients = getClients();
        // Appliquer les filtres
        const texte = filtreClient ? filtreClient.value.toLowerCase() : '';
        const genre = filtreGenre ? filtreGenre.value : '';
        if (texte) {
            clients = clients.filter(c =>
                c.nom.toLowerCase().includes(texte) ||
                c.prenom.toLowerCase().includes(texte) ||
                c.adresse.toLowerCase().includes(texte)
            );
        }
        if (genre) {
            clients = clients.filter(c => c.genre === genre);
        }
        // Affichage du nombre de résultats
        if (resultatClient) {
            resultatClient.textContent = `${clients.length} résultat${clients.length > 1 ? 's' : ''} trouvé${clients.length > 1 ? 's' : ''}`;
        }
        // Pagination
        const totalPages = Math.ceil(clients.length / rowsPerPageClient) || 1;
        if (page > totalPages) page = totalPages;
        currentPageClient = page;
        const start = (page - 1) * rowsPerPageClient;
        const end = start + rowsPerPageClient;
        const clientsPage = clients.slice(start, end);
        const tbody = tableClients.querySelector('tbody');
        tbody.innerHTML = '';
        clientsPage.forEach((client, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${client.nom}</td>
                <td>${client.prenom}</td>
                <td>${client.email}</td>
                <td>${client.telephone}</td>
                <td>${client.adresse}</td>
                <td>${client.genre || ''}</td>
                <td>
                    <button class='btn btn-sm btn-outline-primary me-2' title='Modifier' disabled><i class='fas fa-edit'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-supprimer-client' data-index='${start + index}' title='Supprimer'><i class='fas fa-trash'></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        // Pagination UI
        if (paginationClient) {
            paginationClient.innerHTML = '';
            for (let i = 1; i <= totalPages; i++) {
                const li = document.createElement('li');
                li.className = 'page-item' + (i === page ? ' active' : '');
                const a = document.createElement('a');
                a.className = 'page-link';
                a.href = '#';
                a.textContent = i;
                a.addEventListener('click', function(e) {
                    e.preventDefault();
                    renderClients(i);
                });
                li.appendChild(a);
                paginationClient.appendChild(li);
            }
        }
        // Gestion suppression
        tbody.querySelectorAll('.btn-supprimer-client').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-index'));
                const clients = getClients();
                clients.splice(idx, 1);
                saveClients(clients);
                renderClients(currentPageClient);
            });
        });
    }

    // Affichage initial de la liste - les données seront chargées depuis l'API
    renderClients();

    if (formClient) {
        formClient.addEventListener('submit', function(event) {
            event.preventDefault();
            // Récupération des valeurs
            const nom = document.getElementById('nom').value;
            const prenom = document.getElementById('prenom').value;
            const email = document.getElementById('email').value;
            const telephone = document.getElementById('telephone').value;
            const adresse = document.getElementById('adresse').value;
            const genre = document.getElementById('genre').value;

            // Validation du téléphone au format international
            const telPattern = /^\+[0-9]{1,3}[\s]?[0-9]{1,14}(?:[\s][0-9]{1,13})*$/;
            if (!telPattern.test(telephone)) {
                const error = document.createElement('div');
                error.className = 'alert alert-danger mt-3';
                error.textContent = 'Veuillez entrer le téléphone au format international (ex: +243 812 345 678)';
                formClient.parentNode.insertBefore(error, formClient.nextSibling);
                setTimeout(() => { error.remove(); }, 4000);
                return;
            }

            // Ajout du client dans le localStorage
            const clients = getClients();
            clients.push({ nom, prenom, email, telephone, adresse, genre });
            saveClients(clients);
            renderClients();

            // Affichage d'un message de confirmation
            const confirmation = document.createElement('div');
            confirmation.className = 'alert alert-success mt-3';
            confirmation.textContent = `Client ${prenom} ${nom} enregistré avec succès !`;
            formClient.parentNode.insertBefore(confirmation, formClient.nextSibling);

            // Réinitialisation du formulaire
            formClient.reset();

            // Suppression du message après 3 secondes
            setTimeout(() => {
                confirmation.remove();
            }, 3000);
        });
    }
});

// Fonction pour initialiser le graphique de répartition des revenus
function initRevenueChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    
    const revenueData = {
        labels: ['Hôtel GOMBE', 'Hôtel KABINDA', 'Hôtel BANDAL', 'Hôtel WANGATA', 'Hôtel HUILERIE'],
        datasets: [{
            data: [11250, 8540, 7830, 7250, 5120],
            backgroundColor: [
                'rgba(255, 99, 132, 0.7)',
                'rgba(54, 162, 235, 0.7)',
                'rgba(255, 206, 86, 0.7)',
                'rgba(75, 192, 192, 0.7)',
                'rgba(153, 102, 255, 0.7)'
            ],
            borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)'
            ],
            borderWidth: 1
        }]
    };
    
    const revenueChart = new Chart(ctx, {
        type: 'doughnut',
        data: revenueData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((acc, data) => acc + data, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: $${value} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// Fonction pour initialiser le graphique d'occupation
function initOccupancyChart() {
    const ctx = document.getElementById('occupancyChart').getContext('2d');
    
    const occupancyData = {
        labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
        datasets: [{
            label: 'Taux d\'occupation (%)',
            data: [65, 70, 75, 82, 90, 95, 88],
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true
        }]
    };
    
    const occupancyChart = new Chart(ctx, {
        type: 'line',
        data: occupancyData,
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
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Occupation: ${context.raw}%`;
                        }
                    }
                }
            }
        }
    });
}

// Fonction pour mettre à jour les données du tableau de bord en fonction de la période sélectionnée
function updateDashboardData(period) {
    console.log(`Mise à jour des données pour la période: ${period}`);
    
    // Simuler le chargement des données
    document.querySelectorAll('.card').forEach(card => {
        card.classList.add('loading');
    });
    
    // Simuler un délai de chargement
    setTimeout(() => {
        // Mettre à jour les statistiques en fonction de la période
        updateStatistics(period);
        
        // Mettre à jour les graphiques
        updateCharts(period);
        
        // Retirer l'indicateur de chargement
        document.querySelectorAll('.card').forEach(card => {
            card.classList.remove('loading');
        });
    }, 800);
}

// Fonction pour mettre à jour les statistiques
function updateStatistics(period) {
    // Ces données seraient normalement récupérées depuis une API
    const statisticsData = {
        'Aujourd\'hui': {
            clientsActifs: 182,
            tauxOccupation: 72,
            revenuMensuel: 4250,
            reservations: 15,
            tendanceClients: 2.1,
            tendanceOccupation: 3.5,
            tendanceRevenu: -0.8,
            tendanceReservations: 1.2
        },
        'Cette semaine': {
            clientsActifs: 247,
            tauxOccupation: 78,
            revenuMensuel: 128250,
            reservations: 42,
            tendanceClients: 5.27,
            tendanceOccupation: 8.4,
            tendanceRevenu: -1.08,
            tendanceReservations: 3.82
        },
        'Ce mois': {
            clientsActifs: 310,
            tauxOccupation: 82,
            revenuMensuel: 520000,
            reservations: 168,
            tendanceClients: 7.5,
            tendanceOccupation: 4.2,
            tendanceRevenu: 2.3,
            tendanceReservations: 5.1
        },
        'Ce trimestre': {
            clientsActifs: 425,
            tauxOccupation: 80,
            revenuMensuel: 1450000,
            reservations: 520,
            tendanceClients: 12.3,
            tendanceOccupation: 5.8,
            tendanceRevenu: 8.7,
            tendanceReservations: 9.2
        },
        'Cette année': {
            clientsActifs: 580,
            tauxOccupation: 75,
            revenuMensuel: 5280000,
            reservations: 2150,
            tendanceClients: 15.4,
            tendanceOccupation: 3.2,
            tendanceRevenu: 10.5,
            tendanceReservations: 12.8
        }
    };
    
    const data = statisticsData[period] || statisticsData['Cette semaine'];
    
    // Mettre à jour les valeurs dans le DOM
    document.querySelector('.card:nth-child(1) h3').textContent = data.clientsActifs;
    document.querySelector('.card:nth-child(2) h3').textContent = data.tauxOccupation + '%';
    document.querySelector('.card:nth-child(3) h3').textContent = '$' + data.revenuMensuel.toLocaleString();
    document.querySelector('.card:nth-child(4) h3').textContent = data.reservations;
    
    // Mettre à jour les tendances
    updateTrend('.card:nth-child(1) .text-success', data.tendanceClients);
    updateTrend('.card:nth-child(2) .text-success', data.tendanceOccupation);
    updateTrend('.card:nth-child(3) .text-danger', data.tendanceRevenu);
    updateTrend('.card:nth-child(4) .text-success', data.tendanceReservations);
}

// Fonction pour mettre à jour l'affichage des tendances
function updateTrend(selector, value) {
    const element = document.querySelector(selector);
    if (!element) return;
    
    const isPositive = value >= 0;
    const iconClass = isPositive ? 'bi-arrow-up' : 'bi-arrow-down';
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    
    element.innerHTML = `<i class="bi ${iconClass}"></i> ${Math.abs(value).toFixed(2)}%`;
    element.className = element.className.replace(/text-\w+/, colorClass);
}

// Fonction pour mettre à jour les graphiques
function updateCharts(period) {
    // Ces données seraient normalement récupérées depuis une API
    const chartData = {
        'Aujourd\'hui': {
            revenue: [3500, 2800, 2200, 2000, 1500],
            occupancy: [60, 65, 68, 70, 72, 75, 72]
        },
        'Cette semaine': {
            revenue: [11250, 8540, 7830, 7250, 5120],
            occupancy: [65, 70, 75, 82, 90, 95, 88]
        },
        'Ce mois': {
            revenue: [125000, 98000, 85000, 78000, 65000],
            occupancy: [70, 75, 80, 85, 88, 90, 85]
        },
        'Ce trimestre': {
            revenue: [350000, 280000, 250000, 220000, 180000],
            occupancy: [72, 78, 82, 85, 88, 92, 90]
        },
        'Cette année': {
            revenue: [1200000, 980000, 850000, 780000, 650000],
            occupancy: [68, 72, 75, 80, 85, 88, 82]
        }
    };
    
    const data = chartData[period] || chartData['Cette semaine'];
    
    // Mettre à jour le graphique de répartition des revenus
    const revenueChart = Chart.getChart('revenueChart');
    if (revenueChart) {
        revenueChart.data.datasets[0].data = data.revenue;
        revenueChart.update();
    }
    
    // Mettre à jour le graphique d'occupation
    const occupancyChart = Chart.getChart('occupancyChart');
    if (occupancyChart) {
        occupancyChart.data.datasets[0].data = data.occupancy;
        occupancyChart.update();
    }
}

// Fonction pour filtrer les données par hôtel
function filterHotelData(hotel) {
    console.log(`Filtrage des données pour l'hôtel: ${hotel}`);
    
    // Simuler le chargement des données
    document.querySelectorAll('.card').forEach(card => {
        card.classList.add('loading');
    });
    
    // Simuler un délai de chargement
    setTimeout(() => {
        if (hotel === 'Tous les hôtels') {
            // Réinitialiser à toutes les données
            document.querySelectorAll('tr').forEach(row => {
                row.style.display = '';
            });
        } else {
            // Filtrer les lignes du tableau
            document.querySelectorAll('tbody tr').forEach(row => {
                const hotelCell = row.querySelector('td:first-child');
                if (hotelCell && hotelCell.textContent.includes(hotel)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
            
            // Mettre à jour les statistiques pour cet hôtel spécifique
            updateHotelSpecificStats(hotel);
        }
        
        // Retirer l'indicateur de chargement
        document.querySelectorAll('.card').forEach(card => {
            card.classList.remove('loading');
        });
    }, 800);
}

// Fonction pour mettre à jour les statistiques spécifiques à un hôtel
function updateHotelSpecificStats(hotel) {
    // Ces données seraient normalement récupérées depuis une API
    const hotelStats = {
        'Hôtel KABINDA': {
            clientsActifs: 52,
            tauxOccupation: 85,
            revenuMensuel: 85400,
            reservations: 12
        },
        'Hôtel WANGATA': {
            clientsActifs: 48,
            tauxOccupation: 72,
            revenuMensuel: 72500,
            reservations: 9
        },
        'Hôtel HUILERIE': {
            clientsActifs: 35,
            tauxOccupation: 65,
            revenuMensuel: 51200,
            reservations: 7
        },
        'Hôtel BANDAL': {
            clientsActifs: 50,
            tauxOccupation: 78,
            revenuMensuel: 78300,
            reservations: 10
        },
        'Hôtel GOMBE': {
            clientsActifs: 62,
            tauxOccupation: 92,
            revenuMensuel: 112500,
            reservations: 14
        }
    };
    
    const data = hotelStats[hotel];
    if (!data) return;
    
    // Mettre à jour les valeurs dans le DOM
    document.querySelector('.card:nth-child(1) h3').textContent = data.clientsActifs;
    document.querySelector('.card:nth-child(2) h3').textContent = data.tauxOccupation + '%';
    document.querySelector('.card:nth-child(3) h3').textContent = '$' + data.revenuMensuel.toLocaleString();
    document.querySelector('.card:nth-child(4) h3').textContent = data.reservations;
}

// Toggle sidebar
const sidebarToggle = document.getElementById('sidebarToggle');

if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function(e) {
        e.preventDefault();
        document.body.classList.toggle('sb-toggled');
    });
}

// Hotel Performance Chart
const hotelPerformanceCtx = document.getElementById('hotelPerformanceChart');