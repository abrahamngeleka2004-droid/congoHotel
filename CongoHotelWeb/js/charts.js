// Initialisation des graphiques pour le tableau de bord de gestion hôtelière

document.addEventListener('DOMContentLoaded', function() {
    // Graphique de performance des hôtels
    initHotelPerformanceChart();
    
    // Graphique de taux d'occupation
    initOccupancyChart();
    
    // Gestionnaire pour le changement de période
    document.querySelectorAll('.dropdown-menu a').forEach(item => {
        item.addEventListener('click', event => {
            event.preventDefault();
            const selectedPeriod = event.target.textContent;
            const dropdownButton = event.target.closest('.dropdown').querySelector('.dropdown-toggle');
            dropdownButton.textContent = selectedPeriod;
            updateCharts(selectedPeriod);
        });
    });
});

// Fonction pour initialiser le graphique de performance des hôtels
function initHotelPerformanceChart() {
    const ctx = document.getElementById('hotelPerformanceChart').getContext('2d');
    
    const data = {
        labels: ['Hôtel GOMBE', 'Hôtel KABINDA', 'Hôtel HUILERIE', 'Hôtel WANGATA', 'Hôtel BANDAL'],
        datasets: [
            {
                label: 'Taux d\'occupation (%)',
                data: [88, 85, 92, 78, 65],
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
                yAxisID: 'y'
            },
            {
                label: 'Revenu ($)',
                data: [11280, 12450, 14350, 9820, 7850],
                backgroundColor: 'rgba(255, 159, 64, 0.5)',
                borderColor: 'rgba(255, 159, 64, 1)',
                borderWidth: 1,
                yAxisID: 'y1'
            },
            {
                label: 'Nombre de clients',
                data: [58, 68, 72, 54, 42],
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
                yAxisID: 'y2'
            }
        ]
    };
    
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    boxWidth: 12,
                    padding: 15
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                callbacks: {
                    label: function(context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.dataset.yAxisID === 'y') {
                            label += context.parsed.y + '%';
                        } else if (context.dataset.yAxisID === 'y1') {
                            label += '$' + context.parsed.y.toLocaleString();
                        } else {
                            label += context.parsed.y;
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                }
            },
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: {
                    display: true,
                    text: 'Taux d\'occupation (%)'
                },
                min: 0,
                max: 100,
                ticks: {
                    callback: function(value) {
                        return value + '%';
                    }
                }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: {
                    display: true,
                    text: 'Revenu ($)'
                },
                min: 0,
                grid: {
                    drawOnChartArea: false
                }
            },
            y2: {
                type: 'linear',
                display: false,
                min: 0
            }
        }
    };
    
    window.hotelPerformanceChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: options
    });
}

// Fonction pour initialiser le graphique de taux d'occupation
function initOccupancyChart() {
    const ctx = document.getElementById('occupancyChart').getContext('2d');
    
    const data = {
        labels: ['Hôtel GOMBE', 'Hôtel KABINDA', 'Hôtel HUILERIE', 'Hôtel WANGATA', 'Hôtel BANDAL'],
        datasets: [{
            data: [88, 85, 92, 78, 65],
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
    
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        return `${label}: ${value}% d'occupation`;
                    }
                }
            }
        }
    };
    
    window.occupancyChart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: options
    });
}

// Fonction pour mettre à jour les graphiques en fonction de la période sélectionnée
function updateCharts(period) {
    // Ces données seraient normalement récupérées depuis une API
    const chartData = {
        'Aujourd\'hui': {
            occupation: [82, 80, 88, 72, 60],
            revenus: [9500, 8200, 10800, 7500, 5200],
            clients: [48, 52, 58, 42, 32]
        },
        'Cette semaine': {
            occupation: [88, 85, 92, 78, 65],
            revenus: [11280, 12450, 14350, 9820, 7850],
            clients: [58, 68, 72, 54, 42]
        },
        'Ce mois': {
            occupation: [90, 87, 94, 82, 70],
            revenus: [45000, 42000, 52000, 38000, 32000],
            clients: [220, 245, 280, 210, 185]
        },
        'Cette année': {
            occupation: [85, 82, 88, 75, 68],
            revenus: [520000, 480000, 580000, 420000, 380000],
            clients: [2800, 2600, 3100, 2400, 2200]
        }
    };
    
    const data = chartData[period] || chartData['Cette semaine'];
    
    // Mettre à jour le graphique de performance des hôtels
    if (window.hotelPerformanceChart) {
        window.hotelPerformanceChart.data.datasets[0].data = data.occupation;
        window.hotelPerformanceChart.data.datasets[1].data = data.revenus;
        window.hotelPerformanceChart.data.datasets[2].data = data.clients;
        window.hotelPerformanceChart.update();
    }
    
    // Mettre à jour le graphique de taux d'occupation
    if (window.occupancyChart) {
        window.occupancyChart.data.datasets[0].data = data.occupation;
        window.occupancyChart.update();
    }
}