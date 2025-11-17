// Utilitaires d'export pour l'application de gestion hôtelière
class ExportUtils {
    constructor() {
        this.initializeExportFunctions();
    }

    // Initialiser les fonctions d'export
    initializeExportFunctions() {
        // Export Excel
        const exportExcelBtn = document.getElementById('exportExcel');
        if (exportExcelBtn) {
            exportExcelBtn.addEventListener('click', () => this.exportToExcel());
        }

        // Export PDF
        const exportPDFBtn = document.getElementById('exportPDF');
        if (exportPDFBtn) {
            exportPDFBtn.addEventListener('click', () => this.exportToPDF());
        }

        // Export CSV
        const exportCSVBtn = document.getElementById('exportCSV');
        if (exportCSVBtn) {
            exportCSVBtn.addEventListener('click', () => this.exportToCSV());
        }

        // Export filtré
        const exportFilteredBtn = document.getElementById('exportFiltered');
        if (exportFilteredBtn) {
            exportFilteredBtn.addEventListener('click', () => this.exportFiltered());
        }
    }

    // Obtenir les données actuelles (tous les clients ou filtrés)
    async getCurrentData() {
        // Vérifier s'il y a des filtres actifs
        const searchInput = document.getElementById('searchInput');
        const genreFilter = document.getElementById('genreFilter');
        const typeClientFilter = document.getElementById('typeClientFilter');

        const hasFilters = (searchInput && searchInput.value.trim()) ||
                          (genreFilter && genreFilter.value) ||
                          (typeClientFilter && typeClientFilter.value);

        if (hasFilters) {
            // Retourner les données filtrées actuelles
            return this.getFilteredData();
        } else {
            // Retourner tous les clients
            return await this.getAllClients();
        }
    }

    // Obtenir tous les clients
    async getAllClients() {
        try {
            // Utiliser la fonction existante pour charger les clients
            if (typeof loadClientsFromAPI === 'function') {
                return await loadClientsFromAPI();
            } else {
                // Fallback si la fonction n'existe pas - utiliser apiCall
                const data = await apiCall(`${API_CONFIG.ENDPOINTS.CLIENTS}?idSite=${window.userSiteId || 1}`, {
                    method: 'GET'
                });
                return Array.isArray(data) ? data : [data];
            }
        } catch (error) {
            console.error('Erreur lors du chargement des clients pour export:', error);
            return [];
        }
    }

    // Obtenir les données filtrées actuelles
    getFilteredData() {
        const tableBody = document.querySelector('#table-clients tbody');
        if (!tableBody) return [];

        const rows = tableBody.querySelectorAll('tr');
        const filteredData = [];

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 9) { // Vérifier qu'on a assez de colonnes
                const client = {
                    nom: cells[0]?.textContent?.trim() || '',
                    prenom: cells[1]?.textContent?.trim() || '',
                    genre: cells[2]?.textContent?.trim() || '',
                    email: cells[3]?.textContent?.trim() || '',
                    telephone: cells[4]?.textContent?.trim() || '',
                    typeClient: cells[5]?.textContent?.trim() || '',
                    dateNaissance: cells[6]?.textContent?.trim() || '',
                    adresse: cells[7]?.textContent?.trim() || '',
                    pieceIdentite: cells[8]?.textContent?.trim() || ''
                };
                filteredData.push(client);
            }
        });

        return filteredData;
    }

    // Formater les données pour l'export
    formatDataForExport(clients) {
        return clients.map(client => ({
            'Nom': client.nom || client.Nom || '',
            'Prénom': client.prenom || client.Prenom || '',
            'Genre': client.genre || client.Genre || '',
            'Email': client.email || client.Email || '',
            'Téléphone': client.telephone || client.Telephone || '',
            'Type de client': client.typeClient || client.TypeClient || 'ORDINAIRE',
            'Date de naissance': client.dateNaissance || client.DateNaissance ? 
                new Date(client.dateNaissance || client.DateNaissance).toLocaleDateString('fr-FR') : '',
            'Adresse': client.adresseClient || client.AdresseClient || '',
            'Pièce d\'identité': client.pieceIdentite || client.PieceIdentite ? 'Oui' : 'Non'
        }));
    }

    // Export vers Excel
    async exportToExcel() {
        try {
            const clients = await this.getCurrentData();
            if (clients.length === 0) {
                this.showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = this.formatDataForExport(clients);
            
            // Créer le workbook
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(formattedData);

            // Ajuster la largeur des colonnes
            const colWidths = [
                { wch: 15 }, // Nom
                { wch: 15 }, // Prénom
                { wch: 10 }, // Genre
                { wch: 25 }, // Email
                { wch: 15 }, // Téléphone
                { wch: 15 }, // Type de client
                { wch: 15 }, // Date de naissance
                { wch: 30 }, // Adresse
                { wch: 15 }  // Pièce d'identité
            ];
            ws['!cols'] = colWidths;

            // Ajouter la feuille au workbook
            XLSX.utils.book_append_sheet(wb, ws, 'Clients');

            // Générer le fichier
            const fileName = `clients_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);

            this.showNotification('Export Excel réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export Excel:', error);
            this.showNotification('Erreur lors de l\'export Excel', 'danger');
        }
    }

    // Export vers PDF
    async exportToPDF() {
        try {
            const clients = await this.getCurrentData();
            if (clients.length === 0) {
                this.showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = this.formatDataForExport(clients);
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Titre
            doc.setFontSize(18);
            doc.text('Liste des Clients', 14, 22);
            doc.setFontSize(12);
            doc.text(`Exporté le ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

            // Préparer les données pour le tableau
            const tableData = formattedData.map(client => [
                client['Nom'],
                client['Prénom'],
                client['Genre'],
                client['Email'],
                client['Téléphone'],
                client['Type de client'],
                client['Date de naissance'],
                client['Adresse']
            ]);

            // Ajouter le tableau
            doc.autoTable({
                head: [['Nom', 'Prénom', 'Genre', 'Email', 'Téléphone', 'Type', 'Date naiss.', 'Adresse']],
                body: tableData,
                startY: 40,
                styles: {
                    fontSize: 8,
                    cellPadding: 2
                },
                headStyles: {
                    fillColor: [99, 102, 241],
                    textColor: 255
                },
                alternateRowStyles: {
                    fillColor: [248, 249, 250]
                }
            });

            // Sauvegarder le PDF
            const fileName = `clients_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);

            this.showNotification('Export PDF réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export PDF:', error);
            this.showNotification('Erreur lors de l\'export PDF', 'danger');
        }
    }

    // Export vers CSV
    async exportToCSV() {
        try {
            const clients = await this.getCurrentData();
            if (clients.length === 0) {
                this.showNotification('Aucune donnée à exporter', 'warning');
                return;
            }

            const formattedData = this.formatDataForExport(clients);
            
            // Créer l'en-tête CSV
            const headers = Object.keys(formattedData[0]);
            const csvContent = [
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
            link.setAttribute('download', `clients_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            this.showNotification('Export CSV réussi !', 'success');
        } catch (error) {
            console.error('Erreur lors de l\'export CSV:', error);
            this.showNotification('Erreur lors de l\'export CSV', 'danger');
        }
    }

    // Export des données filtrées
    async exportFiltered() {
        const searchInput = document.getElementById('searchInput');
        const genreFilter = document.getElementById('genreFilter');
        const typeClientFilter = document.getElementById('typeClientFilter');

        const hasFilters = (searchInput && searchInput.value.trim()) ||
                          (genreFilter && genreFilter.value) ||
                          (typeClientFilter && typeClientFilter.value);

        if (!hasFilters) {
            this.showNotification('Aucun filtre actif. Utilisez les filtres avant d\'exporter.', 'info');
            return;
        }

        // Afficher un modal pour choisir le format
        this.showExportFormatModal();
    }

    // Afficher un modal pour choisir le format d'export filtré
    showExportFormatModal() {
        const modalHtml = `
            <div class="modal fade" id="exportFormatModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Choisir le format d'export</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>Choisissez le format pour exporter les données filtrées :</p>
                            <div class="d-grid gap-2">
                                <button class="btn btn-outline-success" onclick="exportUtils.exportFilteredToExcel()">
                                    <i class="fas fa-file-excel me-2"></i>Excel (.xlsx)
                                </button>
                                <button class="btn btn-outline-danger" onclick="exportUtils.exportFilteredToPDF()">
                                    <i class="fas fa-file-pdf me-2"></i>PDF
                                </button>
                                <button class="btn btn-outline-primary" onclick="exportUtils.exportFilteredToCSV()">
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

        // Nettoyer le modal après fermeture
        document.getElementById('exportFormatModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    // Méthodes pour l'export filtré
    async exportFilteredToExcel() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('exportFormatModal'));
        if (modal) modal.hide();
        await this.exportToExcel();
    }

    async exportFilteredToPDF() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('exportFormatModal'));
        if (modal) modal.hide();
        await this.exportToPDF();
    }

    async exportFilteredToCSV() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('exportFormatModal'));
        if (modal) modal.hide();
        await this.exportToCSV();
    }

    // Afficher une notification
    showNotification(message, type = 'info') {
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            // Fallback simple
            alert(message);
        }
    }
}

// Initialiser les utilitaires d'export
let exportUtils;
document.addEventListener('DOMContentLoaded', function() {
    exportUtils = new ExportUtils();
});
