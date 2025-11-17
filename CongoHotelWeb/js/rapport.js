document.addEventListener('DOMContentLoaded', function() {
    // Récupérer l'idSite depuis la session utilisateur
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const userSiteId = user.idSite || user.IdSite;
    
    console.log('ID Site utilisateur pour les rapports:', userSiteId);
    
    // ============= RÉCUPÉRATION DES DONNÉES DEPUIS L'API =============
    
    async function loadReservations() {
        try {
            const endpoint = `${API_CONFIG.ENDPOINTS.RESERVATIONS_BY_SITE}/${userSiteId}`;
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
    
    async function loadClients() {
        try {
            const endpoint = `${API_CONFIG.ENDPOINTS.CLIENTS_BY_SITE}?idSite=${userSiteId}`;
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
    
    async function loadCatalogues() {
        try {
            const endpoint = API_CONFIG.ENDPOINTS.CATALOGUES_BY_SITE;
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
    
    async function loadPaiements() {
        try {
            const endpoint = `${API_CONFIG.ENDPOINTS.PAIEMENTS_BY_SITE}/${userSiteId}`;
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
    
    async function loadDepenses() {
        try {
            let response;
            try {
                response = await apiCall(`${API_CONFIG.ENDPOINTS.DEPENSES_BY_SITE}/${userSiteId}`, { method: 'GET' });
            } catch (error) {
                response = await apiCall(`${API_CONFIG.ENDPOINTS.DEPENSES}?idSite=${userSiteId}`, { method: 'GET' });
            }
            
            let depensesArray = response;
            if (response && !Array.isArray(response)) {
                depensesArray = [response];
            }
            
            return depensesArray || [];
        } catch (error) {
            console.error('Erreur lors du chargement des dépenses:', error);
            return [];
        }
    }
    
    // ============= GÉNÉRATION DES RAPPORTS =============
    
    async function genererRapportMensuel() {
        try {
            showNotification('Génération du rapport mensuel...', 'info');
            
            const reservations = await loadReservations();
            const paiements = await loadPaiements();
            
            // Obtenir le mois actuel
            const now = new Date();
            const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
            const finMois = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            
            // Filtrer les réservations du mois
            const reservationsMois = reservations.filter(r => {
                const dateRes = new Date(r.dateReservation);
                return dateRes >= debutMois && dateRes <= finMois;
            });
            
            // Calculer les statistiques
            const totalReservations = reservationsMois.length;
            const reservationsConfirmees = reservationsMois.filter(r => r.statut === 'Confirmée').length;
            const reservationsAnnulees = reservationsMois.filter(r => r.statut === 'Annulée').length;
            const montantTotal = reservationsMois.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // En-tête
            doc.setFontSize(20);
            doc.setTextColor(59, 130, 246);
            doc.text('Rapport Mensuel', 14, 20);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Période: ${debutMois.toLocaleDateString('fr-FR')} - ${finMois.toLocaleDateString('fr-FR')}`, 14, 30);
            doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 37);
            
            // Ligne de séparation
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 42, 196, 42);

    // Statistiques
            doc.setFontSize(14);
            doc.setTextColor(59, 130, 246);
            doc.text('Statistiques du mois', 14, 52);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            let yPos = 62;
            doc.text(`Total des réservations: ${totalReservations}`, 14, yPos);
            yPos += 8;
            doc.text(`Réservations confirmées: ${reservationsConfirmees}`, 14, yPos);
            yPos += 8;
            doc.text(`Réservations annulées: ${reservationsAnnulees}`, 14, yPos);
            yPos += 8;
            doc.text(`Montant total: ${montantTotal.toFixed(2)} €`, 14, yPos);
            
            // Tableau des réservations
            if (reservationsMois.length > 0) {
                yPos += 15;
                doc.setFontSize(14);
                doc.setTextColor(59, 130, 246);
                doc.text('Détail des réservations', 14, yPos);
                
                const tableData = reservationsMois.map(r => [
                    new Date(r.dateReservation).toLocaleDateString('fr-FR'),
                    r.statut || '-',
                    r.modePaiement || '-',
                    (r.montantReservation || 0).toFixed(2) + ' €'
                ]);
                
                doc.autoTable({
                    head: [['Date', 'Statut', 'Mode paiement', 'Montant']],
                    body: tableData,
                    startY: yPos + 5,
                    styles: { fontSize: 9 },
                    headStyles: { fillColor: [59, 130, 246] }
                });
            }
            
            // Sauvegarder
            doc.save(`rapport_mensuel_${now.getFullYear()}_${now.getMonth() + 1}.pdf`);
            showNotification('Rapport mensuel généré avec succès !', 'success');
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport mensuel:', error);
            showNotification('Erreur lors de la génération du rapport mensuel', 'danger');
        }
    }
    
    async function genererRapportFinancier() {
        try {
            showNotification('Génération du rapport financier...', 'info');
            
            const reservations = await loadReservations();
            const paiements = await loadPaiements();
            
            // Calculer les statistiques financières
            const totalReservations = reservations.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
            const totalPaiements = paiements.reduce((sum, p) => sum + (p.montant || 0), 0);
            
            // Grouper par mode de paiement
            const parModePaiement = {};
            reservations.forEach(r => {
                const mode = r.modePaiement || 'Non spécifié';
                parModePaiement[mode] = (parModePaiement[mode] || 0) + (r.montantReservation || 0);
            });
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // En-tête
            doc.setFontSize(20);
            doc.setTextColor(16, 185, 129);
            doc.text('Rapport Financier', 14, 20);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
            
            // Ligne de séparation
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 35, 196, 35);
            
            // Statistiques
            doc.setFontSize(14);
            doc.setTextColor(16, 185, 129);
            doc.text('Résumé Financier', 14, 45);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            let yPos = 55;
            doc.text(`Total des réservations: ${totalReservations.toFixed(2)} €`, 14, yPos);
            yPos += 8;
            doc.text(`Nombre de réservations: ${reservations.length}`, 14, yPos);
            yPos += 8;
            doc.text(`Montant moyen par réservation: ${(totalReservations / (reservations.length || 1)).toFixed(2)} €`, 14, yPos);
            
            // Répartition par mode de paiement
            yPos += 15;
            doc.setFontSize(14);
            doc.setTextColor(16, 185, 129);
            doc.text('Répartition par mode de paiement', 14, yPos);
            
            const tableData = Object.entries(parModePaiement).map(([mode, montant]) => [
                mode,
                montant.toFixed(2) + ' €',
                ((montant / totalReservations) * 100).toFixed(1) + ' %'
            ]);
            
            doc.autoTable({
                head: [['Mode de paiement', 'Montant', 'Pourcentage']],
                body: tableData,
                startY: yPos + 5,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [16, 185, 129] }
            });
            
            // Sauvegarder
            doc.save(`rapport_financier_${new Date().toISOString().split('T')[0]}.pdf`);
            showNotification('Rapport financier généré avec succès !', 'success');
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport financier:', error);
            showNotification('Erreur lors de la génération du rapport financier', 'danger');
        }
    }
    
    async function genererRapportClients() {
        try {
            showNotification('Génération du rapport clients...', 'info');
            
            const clients = await loadClients();
            const reservations = await loadReservations();
            
            // Calculer les statistiques
            const totalClients = clients.length;
            const clientsParType = {};
            
            clients.forEach(c => {
                const type = c.typeClient || 'ORDINAIRE';
                clientsParType[type] = (clientsParType[type] || 0) + 1;
            });
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // En-tête
            doc.setFontSize(20);
            doc.setTextColor(245, 158, 11);
            doc.text('Rapport Clients', 14, 20);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
            
            // Ligne de séparation
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 35, 196, 35);
            
            // Statistiques
            doc.setFontSize(14);
            doc.setTextColor(245, 158, 11);
            doc.text('Statistiques Clients', 14, 45);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            let yPos = 55;
            doc.text(`Total de clients: ${totalClients}`, 14, yPos);
            yPos += 8;
            doc.text(`Nombre de réservations: ${reservations.length}`, 14, yPos);
            
            // Répartition par type
            yPos += 15;
            doc.setFontSize(14);
            doc.setTextColor(245, 158, 11);
            doc.text('Répartition par type de client', 14, yPos);
            
            const tableData = Object.entries(clientsParType).map(([type, count]) => [
                type,
                count.toString(),
                ((count / totalClients) * 100).toFixed(1) + ' %'
            ]);
            
            doc.autoTable({
                head: [['Type de client', 'Nombre', 'Pourcentage']],
                body: tableData,
                startY: yPos + 5,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [245, 158, 11] }
            });
            
            // Liste des clients
            if (clients.length > 0) {
                const clientsTableData = clients.slice(0, 20).map(c => [
                    c.nom || '-',
                    c.prenom || '-',
                    c.email || '-',
                    c.typeClient || 'ORDINAIRE'
                ]);
                
                doc.autoTable({
                    head: [['Nom', 'Prénom', 'Email', 'Type']],
                    body: clientsTableData,
                    startY: doc.lastAutoTable.finalY + 15,
                    styles: { fontSize: 8 },
                    headStyles: { fillColor: [245, 158, 11] }
                });
            }
            
            // Sauvegarder
            doc.save(`rapport_clients_${new Date().toISOString().split('T')[0]}.pdf`);
            showNotification('Rapport clients généré avec succès !', 'success');
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport clients:', error);
            showNotification('Erreur lors de la génération du rapport clients', 'danger');
        }
    }
    
    async function genererRapportOccupation() {
        try {
            showNotification('Génération du rapport d\'occupation...', 'info');
            
            const catalogues = await loadCatalogues();
            const reservations = await loadReservations();
            
            // Calculer les statistiques d'occupation
            const totalCatalogues = catalogues.length;
            const parEtat = {};
            
            catalogues.forEach(c => {
                const etat = c.etat || 'Disponible';
                parEtat[etat] = (parEtat[etat] || 0) + 1;
            });
            
            const tauxOccupation = ((parEtat['Occupée'] || 0) / totalCatalogues * 100).toFixed(1);
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // En-tête
            doc.setFontSize(20);
            doc.setTextColor(139, 92, 246);
            doc.text('Rapport d\'Occupation', 14, 20);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
            
            // Ligne de séparation
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 35, 196, 35);
            
            // Statistiques
            doc.setFontSize(14);
            doc.setTextColor(139, 92, 246);
            doc.text('Statistiques d\'Occupation', 14, 45);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            let yPos = 55;
            doc.text(`Total de catalogues: ${totalCatalogues}`, 14, yPos);
            yPos += 8;
            doc.text(`Catalogues occupés: ${parEtat['Occupée'] || 0}`, 14, yPos);
            yPos += 8;
            doc.text(`Catalogues disponibles: ${parEtat['Disponible'] || 0}`, 14, yPos);
            yPos += 8;
            doc.text(`Taux d'occupation: ${tauxOccupation}%`, 14, yPos);
            
            // Répartition par état
            yPos += 15;
            doc.setFontSize(14);
            doc.setTextColor(139, 92, 246);
            doc.text('Répartition par état', 14, yPos);
            
            const tableData = Object.entries(parEtat).map(([etat, count]) => [
                etat,
                count.toString(),
                ((count / totalCatalogues) * 100).toFixed(1) + ' %'
            ]);
            
            doc.autoTable({
                head: [['État', 'Nombre', 'Pourcentage']],
                body: tableData,
                startY: yPos + 5,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [139, 92, 246] }
            });
            
            // Réservations actives
            const reservationsActives = reservations.filter(r => r.statut === 'Confirmée');
            
            if (reservationsActives.length > 0) {
                doc.setFontSize(14);
                doc.setTextColor(139, 92, 246);
                doc.text(`Réservations actives (${reservationsActives.length})`, 14, doc.lastAutoTable.finalY + 15);
                
                const resaTableData = reservationsActives.slice(0, 15).map(r => [
                    new Date(r.dateDebut).toLocaleDateString('fr-FR'),
                    new Date(r.dateFin).toLocaleDateString('fr-FR'),
                    r.statut || '-',
                    (r.montantReservation || 0).toFixed(2) + ' €'
                ]);
                
                doc.autoTable({
                    head: [['Date début', 'Date fin', 'Statut', 'Montant']],
                    body: resaTableData,
                    startY: doc.lastAutoTable.finalY + 20,
                    styles: { fontSize: 8 },
                    headStyles: { fillColor: [139, 92, 246] }
                });
            }
            
            // Sauvegarder
            doc.save(`rapport_occupation_${new Date().toISOString().split('T')[0]}.pdf`);
            showNotification('Rapport d\'occupation généré avec succès !', 'success');
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport d\'occupation:', error);
            showNotification('Erreur lors de la génération du rapport d\'occupation', 'danger');
        }
    }
    
    // ============= RAPPORT PERSONNALISÉ =============
    
    async function genererRapportPersonnalise() {
        try {
            const dateDebut = document.getElementById('dateDebut').value;
            const dateFin = document.getElementById('dateFin').value;
            const typeRapport = document.getElementById('typeRapport').value;
            
            if (!dateDebut || !dateFin) {
                showNotification('Veuillez sélectionner une période', 'warning');
                return;
            }
            
            if (!typeRapport) {
                showNotification('Veuillez sélectionner un type de rapport', 'warning');
                return;
            }
            
            const debut = new Date(dateDebut);
            const fin = new Date(dateFin);
            
            if (debut > fin) {
                showNotification('La date de début doit être antérieure à la date de fin', 'warning');
                return;
            }
            
            showNotification('Génération du rapport personnalisé...', 'info');
            
            switch (typeRapport) {
                case 'financier':
                    await genererRapportFinancierPersonnalise(debut, fin);
                    break;
                case 'occupation':
                    await genererRapportOccupationPersonnalise(debut, fin);
                    break;
                case 'clients':
                    await genererRapportClientsPersonnalise(debut, fin);
                    break;
                case 'revenus':
                    await genererRapportRevenusPersonnalise(debut, fin);
                    break;
                case 'depenses':
                    await genererRapportDepensesPersonnalise(debut, fin);
                    break;
                default:
                    showNotification('Type de rapport non reconnu', 'danger');
            }
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport personnalisé:', error);
            showNotification('Erreur lors de la génération du rapport personnalisé', 'danger');
        }
    }
    
    async function genererRapportFinancierPersonnalise(debut, fin) {
        const reservations = await loadReservations();
        
        // Filtrer par période
        const reservationsPeriode = reservations.filter(r => {
            const dateRes = new Date(r.dateReservation);
            return dateRes >= debut && dateRes <= fin;
        });
        
        const totalMontant = reservationsPeriode.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
        
        // Créer le PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(16, 185, 129);
        doc.text('Rapport Financier Personnalisé', 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période: ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}`, 14, 30);
        doc.text(`Nombre de réservations: ${reservationsPeriode.length}`, 14, 37);
        doc.text(`Montant total: ${totalMontant.toFixed(2)} €`, 14, 44);
        doc.text(`Montant moyen: ${(totalMontant / (reservationsPeriode.length || 1)).toFixed(2)} €`, 14, 51);
        
        if (reservationsPeriode.length > 0) {
            const tableData = reservationsPeriode.map(r => [
                new Date(r.dateReservation).toLocaleDateString('fr-FR'),
                r.statut || '-',
                r.modePaiement || '-',
                (r.montantReservation || 0).toFixed(2) + ' €'
            ]);
            
            doc.autoTable({
                head: [['Date', 'Statut', 'Mode paiement', 'Montant']],
                body: tableData,
                startY: 60,
                styles: { fontSize: 9 },
                headStyles: { fillColor: [16, 185, 129] }
            });
        }
        
        doc.save(`rapport_financier_${debut.toISOString().split('T')[0]}_${fin.toISOString().split('T')[0]}.pdf`);
        showNotification('Rapport financier personnalisé généré !', 'success');
    }
    
    async function genererRapportOccupationPersonnalise(debut, fin) {
        const reservations = await loadReservations();
        const catalogues = await loadCatalogues();
        
        // Filtrer les réservations par période
        const reservationsPeriode = reservations.filter(r => {
            const dateDebut = new Date(r.dateDebut);
            const dateFin = new Date(r.dateFin);
            return (dateDebut >= debut && dateDebut <= fin) || (dateFin >= debut && dateFin <= fin);
        });
        
        // Créer le PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(139, 92, 246);
        doc.text('Rapport d\'Occupation Personnalisé', 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période: ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}`, 14, 30);
        doc.text(`Total de catalogues: ${catalogues.length}`, 14, 37);
        doc.text(`Réservations dans la période: ${reservationsPeriode.length}`, 14, 44);
        
        if (reservationsPeriode.length > 0) {
            const tableData = reservationsPeriode.map(r => [
                new Date(r.dateDebut).toLocaleDateString('fr-FR'),
                new Date(r.dateFin).toLocaleDateString('fr-FR'),
                r.statut || '-',
                (r.montantReservation || 0).toFixed(2) + ' €'
            ]);
            
            doc.autoTable({
                head: [['Date début', 'Date fin', 'Statut', 'Montant']],
                body: tableData,
                startY: 55,
                styles: { fontSize: 9 },
                headStyles: { fillColor: [139, 92, 246] }
            });
        }
        
        doc.save(`rapport_occupation_${debut.toISOString().split('T')[0]}_${fin.toISOString().split('T')[0]}.pdf`);
        showNotification('Rapport d\'occupation personnalisé généré !', 'success');
    }
    
    async function genererRapportClientsPersonnalise(debut, fin) {
        const clients = await loadClients();
        const reservations = await loadReservations();
        
        // Filtrer les réservations par période
        const reservationsPeriode = reservations.filter(r => {
            const dateRes = new Date(r.dateReservation);
            return dateRes >= debut && dateRes <= fin;
        });
        
        // Créer le PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(245, 158, 11);
        doc.text('Rapport Clients Personnalisé', 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période: ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}`, 14, 30);
        doc.text(`Total de clients: ${clients.length}`, 14, 37);
        doc.text(`Réservations dans la période: ${reservationsPeriode.length}`, 14, 44);
        
        doc.save(`rapport_clients_${debut.toISOString().split('T')[0]}_${fin.toISOString().split('T')[0]}.pdf`);
        showNotification('Rapport clients personnalisé généré !', 'success');
    }
    
    async function genererRapportRevenusPersonnalise(debut, fin) {
        const reservations = await loadReservations();
        
        // Filtrer par période
        const reservationsPeriode = reservations.filter(r => {
            const dateRes = new Date(r.dateReservation);
            return dateRes >= debut && dateRes <= fin;
        });
        
        const totalMontant = reservationsPeriode.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
        const reservationsConfirmees = reservationsPeriode.filter(r => r.statut === 'Confirmée');
        const revenuConfirme = reservationsConfirmees.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
        
        // Créer le PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(16, 185, 129);
        doc.text('Rapport des Revenus', 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période: ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}`, 14, 30);
        doc.text(`Revenu total: ${totalMontant.toFixed(2)} €`, 14, 40);
        doc.text(`Revenu confirmé: ${revenuConfirme.toFixed(2)} €`, 14, 47);
        doc.text(`Nombre de réservations: ${reservationsPeriode.length}`, 14, 54);
        doc.text(`Réservations confirmées: ${reservationsConfirmees.length}`, 14, 61);
        
        if (reservationsPeriode.length > 0) {
            // Grouper par mois
            const parMois = {};
            reservationsPeriode.forEach(r => {
                const date = new Date(r.dateReservation);
                const mois = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                parMois[mois] = (parMois[mois] || 0) + (r.montantReservation || 0);
            });
            
            const tableData = Object.entries(parMois).map(([mois, montant]) => [
                mois,
                montant.toFixed(2) + ' €'
            ]);
            
            doc.autoTable({
                head: [['Mois', 'Revenu']],
                body: tableData,
                startY: 70,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [16, 185, 129] }
            });
        }
        
        doc.save(`rapport_revenus_${debut.toISOString().split('T')[0]}_${fin.toISOString().split('T')[0]}.pdf`);
        showNotification('Rapport des revenus généré !', 'success');
    }
    
    async function genererRapportDepensesPersonnalise(debut, fin) {
        const depenses = await loadDepenses();
        
        // Filtrer par période
        const depensesPeriode = depenses.filter(d => {
            const dateDepense = new Date(d.dateDepense || d.DateDepense);
            return dateDepense >= debut && dateDepense <= fin;
        });
        
        const totalMontant = depensesPeriode.reduce((sum, d) => sum + (d.montant || d.Montant || 0), 0);
        
        // Grouper par type
        const parType = {};
        depensesPeriode.forEach(d => {
            const type = d.type || d.Type || 'Non spécifié';
            parType[type] = (parType[type] || 0) + (d.montant || d.Montant || 0);
        });
        
        // Créer le PDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.setTextColor(239, 68, 68);
        doc.text('Rapport des Dépenses Personnalisé', 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(`Période: ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}`, 14, 30);
        doc.text(`Nombre de dépenses: ${depensesPeriode.length}`, 14, 37);
        doc.text(`Montant total: ${totalMontant.toFixed(2)} €`, 14, 44);
        
        if (Object.keys(parType).length > 0) {
            const tableTypeData = Object.entries(parType).map(([type, montant]) => [
                type,
                montant.toFixed(2) + ' €',
                ((montant / totalMontant) * 100).toFixed(1) + ' %'
            ]);
            
            doc.autoTable({
                head: [['Type', 'Montant', 'Pourcentage']],
                body: tableTypeData,
                startY: 55,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [239, 68, 68] }
            });
        }
        
        if (depensesPeriode.length > 0) {
            const tableData = depensesPeriode.map(d => [
                new Date(d.dateDepense || d.DateDepense).toLocaleDateString('fr-FR'),
                d.libelle || d.Libelle || '-',
                d.type || d.Type || '-',
                `${(d.montant || d.Montant || 0).toFixed(2)} ${d.devise || d.Devise || 'USD'}`
            ]);
            
            const startY = Object.keys(parType).length > 0 ? doc.lastAutoTable.finalY + 15 : 55;
            
            doc.autoTable({
                head: [['Date', 'Libellé', 'Type', 'Montant']],
                body: tableData,
                startY: startY,
                styles: { fontSize: 9 },
                headStyles: { fillColor: [239, 68, 68] }
            });
        }
        
        doc.save(`rapport_depenses_${debut.toISOString().split('T')[0]}_${fin.toISOString().split('T')[0]}.pdf`);
        showNotification('Rapport des dépenses personnalisé généré !', 'success');
    }
    
    async function genererRapportDepenses() {
        try {
            showNotification('Génération du rapport des dépenses...', 'info');
            
            const depenses = await loadDepenses();
            
            // Obtenir le mois actuel
            const now = new Date();
            const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
            const finMois = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            
            // Filtrer les dépenses du mois
            const depensesMois = depenses.filter(d => {
                const dateDepense = new Date(d.dateDepense || d.DateDepense);
                return dateDepense >= debutMois && dateDepense <= finMois;
            });
            
            // Calculer les statistiques
            const totalDepenses = depenses.length;
            const totalMontant = depenses.reduce((sum, d) => sum + (d.montant || d.Montant || 0), 0);
            const totalMoisMontant = depensesMois.reduce((sum, d) => sum + (d.montant || d.Montant || 0), 0);
            
            // Grouper par type
            const parType = {};
            depenses.forEach(d => {
                const type = d.type || d.Type || 'Non spécifié';
                parType[type] = (parType[type] || 0) + (d.montant || d.Montant || 0);
            });
            
            // Grouper par devise
            const parDevise = {};
            depenses.forEach(d => {
                const devise = d.devise || d.Devise || 'USD';
                parDevise[devise] = (parDevise[devise] || 0) + (d.montant || d.Montant || 0);
            });
            
            // Créer le PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // En-tête
            doc.setFontSize(20);
            doc.setTextColor(239, 68, 68);
            doc.text('Rapport des Dépenses', 14, 20);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
            
            // Ligne de séparation
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 35, 196, 35);
            
            // Statistiques globales
            doc.setFontSize(14);
            doc.setTextColor(239, 68, 68);
            doc.text('Statistiques Globales', 14, 45);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            let yPos = 55;
            doc.text(`Total des dépenses: ${totalDepenses}`, 14, yPos);
            yPos += 8;
            doc.text(`Montant total global: ${totalMontant.toFixed(2)} €`, 14, yPos);
            yPos += 8;
            doc.text(`Dépenses du mois: ${depensesMois.length}`, 14, yPos);
            yPos += 8;
            doc.text(`Montant du mois: ${totalMoisMontant.toFixed(2)} €`, 14, yPos);
            
            // Répartition par type
            yPos += 15;
            doc.setFontSize(14);
            doc.setTextColor(239, 68, 68);
            doc.text('Répartition par type', 14, yPos);
            
            const tableTypeData = Object.entries(parType).map(([type, montant]) => [
                type,
                montant.toFixed(2) + ' €',
                ((montant / totalMontant) * 100).toFixed(1) + ' %'
            ]);
            
            doc.autoTable({
                head: [['Type', 'Montant', 'Pourcentage']],
                body: tableTypeData,
                startY: yPos + 5,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [239, 68, 68] }
            });
            
            // Répartition par devise
            yPos = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(14);
            doc.setTextColor(239, 68, 68);
            doc.text('Répartition par devise', 14, yPos);
            
            const tableDeviseData = Object.entries(parDevise).map(([devise, montant]) => [
                devise,
                montant.toFixed(2)
            ]);
            
            doc.autoTable({
                head: [['Devise', 'Montant total']],
                body: tableDeviseData,
                startY: yPos + 5,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [239, 68, 68] }
            });
            
            // Sauvegarder
            doc.save(`rapport_depenses_${new Date().toISOString().split('T')[0]}.pdf`);
            showNotification('Rapport des dépenses généré avec succès !', 'success');
            
        } catch (error) {
            console.error('Erreur lors de la génération du rapport des dépenses:', error);
            showNotification('Erreur lors de la génération du rapport des dépenses', 'danger');
        }
    }
    
    // ============= FONCTIONS D'IMPRESSION =============
    
    function createPrintWindow(title, content) {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${title}</title>
                <style>
                    @media print {
                        @page {
                            margin: 2cm;
                        }
                    }
                    body {
                        font-family: 'Arial', sans-serif;
                        line-height: 1.6;
                        color: #333;
                        max-width: 210mm;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    h1 {
                        color: #3b82f6;
                        border-bottom: 3px solid #3b82f6;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                    }
                    h2 {
                        color: #10b981;
                        margin-top: 30px;
                        margin-bottom: 15px;
                    }
                    .header-info {
                        background: #f3f4f6;
                        padding: 15px;
                        border-radius: 8px;
                        margin-bottom: 20px;
                    }
                    .stats-grid {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 15px;
                        margin-bottom: 20px;
                    }
                    .stat-box {
                        background: #f9fafb;
                        padding: 15px;
                        border-left: 4px solid #3b82f6;
                        border-radius: 4px;
                    }
                    .stat-label {
                        font-size: 0.9em;
                        color: #6b7280;
                        margin-bottom: 5px;
                    }
                    .stat-value {
                        font-size: 1.5em;
                        font-weight: bold;
                        color: #111827;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 20px;
                        background: white;
                    }
                    th {
                        background: #3b82f6;
                        color: white;
                        padding: 12px;
                        text-align: left;
                        font-weight: 600;
                    }
                    td {
                        padding: 10px 12px;
                        border-bottom: 1px solid #e5e7eb;
                    }
                    tr:hover {
                        background: #f9fafb;
                    }
                    .footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 2px solid #e5e7eb;
                        text-align: center;
                        font-size: 0.9em;
                        color: #6b7280;
                    }
                    .print-button {
                        background: #3b82f6;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-bottom: 20px;
                    }
                    .print-button:hover {
                        background: #2563eb;
                    }
                    @media print {
                        .print-button {
                            display: none;
                        }
                    }
                </style>
            </head>
            <body>
                <button class="print-button" onclick="window.print()">🖨️ Imprimer</button>
                ${content}
                <div class="footer">
                    <p>CongoHotel - Système de Gestion Hôtelière</p>
                    <p>Document généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
    }
    
    async function imprimerRapportMensuel() {
        try {
            showNotification('Préparation du rapport pour impression...', 'info');
            
            const reservations = await loadReservations();
            
            // Obtenir le mois actuel
            const now = new Date();
            const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
            const finMois = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            
            // Filtrer les réservations du mois
            const reservationsMois = reservations.filter(r => {
                const dateRes = new Date(r.dateReservation);
                return dateRes >= debutMois && dateRes <= finMois;
            });
            
            // Calculer les statistiques
            const totalReservations = reservationsMois.length;
            const reservationsConfirmees = reservationsMois.filter(r => r.statut === 'Confirmée').length;
            const reservationsAnnulees = reservationsMois.filter(r => r.statut === 'Annulée').length;
            const montantTotal = reservationsMois.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
            
            // Générer le HTML
            let tableRows = '';
            reservationsMois.forEach(r => {
                tableRows += `
                    <tr>
                        <td>${new Date(r.dateReservation).toLocaleDateString('fr-FR')}</td>
                        <td>${r.statut || '-'}</td>
                        <td>${r.modePaiement || '-'}</td>
                        <td style="text-align: right; font-weight: bold;">${(r.montantReservation || 0).toFixed(2)} €</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>📊 Rapport Mensuel</h1>
                <div class="header-info">
                    <p><strong>Période:</strong> ${debutMois.toLocaleDateString('fr-FR')} - ${finMois.toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Statistiques du mois</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Total des réservations</div>
                        <div class="stat-value">${totalReservations}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Réservations confirmées</div>
                        <div class="stat-value">${reservationsConfirmees}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Réservations annulées</div>
                        <div class="stat-value">${reservationsAnnulees}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Montant total</div>
                        <div class="stat-value">${montantTotal.toFixed(2)} €</div>
                    </div>
                </div>
                
                ${reservationsMois.length > 0 ? `
                <h2>Détail des réservations</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Statut</th>
                            <th>Mode de paiement</th>
                            <th style="text-align: right;">Montant</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
                ` : '<p>Aucune réservation pour ce mois.</p>'}
            `;
            
            createPrintWindow('Rapport Mensuel', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport mensuel:', error);
            showNotification('Erreur lors de l\'impression du rapport mensuel', 'danger');
        }
    }
    
    async function imprimerRapportFinancier() {
        try {
            showNotification('Préparation du rapport pour impression...', 'info');
            
            const reservations = await loadReservations();
            
            // Calculer les statistiques financières
            const totalReservations = reservations.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
            
            // Grouper par mode de paiement
            const parModePaiement = {};
            reservations.forEach(r => {
                const mode = r.modePaiement || 'Non spécifié';
                parModePaiement[mode] = (parModePaiement[mode] || 0) + (r.montantReservation || 0);
            });
            
            // Générer le HTML des modes de paiement
            let tableRows = '';
            Object.entries(parModePaiement).forEach(([mode, montant]) => {
                tableRows += `
                    <tr>
                        <td>${mode}</td>
                        <td style="text-align: right; font-weight: bold;">${montant.toFixed(2)} €</td>
                        <td style="text-align: right;">${((montant / totalReservations) * 100).toFixed(1)} %</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>💰 Rapport Financier</h1>
                <div class="header-info">
                    <p><strong>Date de génération:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Résumé Financier</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Total des réservations</div>
                        <div class="stat-value">${totalReservations.toFixed(2)} €</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Nombre de réservations</div>
                        <div class="stat-value">${reservations.length}</div>
                    </div>
                    <div class="stat-box" style="grid-column: span 2;">
                        <div class="stat-label">Montant moyen par réservation</div>
                        <div class="stat-value">${(totalReservations / (reservations.length || 1)).toFixed(2)} €</div>
                    </div>
                </div>
                
                <h2>Répartition par mode de paiement</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Mode de paiement</th>
                            <th style="text-align: right;">Montant</th>
                            <th style="text-align: right;">Pourcentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            `;
            
            createPrintWindow('Rapport Financier', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport financier:', error);
            showNotification('Erreur lors de l\'impression du rapport financier', 'danger');
        }
    }
    
    async function imprimerRapportClients() {
        try {
            showNotification('Préparation du rapport pour impression...', 'info');
            
            const clients = await loadClients();
            const reservations = await loadReservations();
            
            // Calculer les statistiques
            const totalClients = clients.length;
            const clientsParType = {};
            
            clients.forEach(c => {
                const type = c.typeClient || 'ORDINAIRE';
                clientsParType[type] = (clientsParType[type] || 0) + 1;
            });
            
            // Générer les rows des types
            let typeRows = '';
            Object.entries(clientsParType).forEach(([type, count]) => {
                typeRows += `
                    <tr>
                        <td>${type}</td>
                        <td style="text-align: center;">${count}</td>
                        <td style="text-align: right;">${((count / totalClients) * 100).toFixed(1)} %</td>
                    </tr>
                `;
            });
            
            // Liste des clients
            let clientRows = '';
            clients.slice(0, 30).forEach(c => {
                clientRows += `
                    <tr>
                        <td>${c.nom || '-'}</td>
                        <td>${c.prenom || '-'}</td>
                        <td>${c.email || '-'}</td>
                        <td>${c.typeClient || 'ORDINAIRE'}</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>👥 Rapport Clients</h1>
                <div class="header-info">
                    <p><strong>Date de génération:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Statistiques Clients</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Total de clients</div>
                        <div class="stat-value">${totalClients}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Nombre de réservations</div>
                        <div class="stat-value">${reservations.length}</div>
                    </div>
                </div>
                
                <h2>Répartition par type de client</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Type de client</th>
                            <th style="text-align: center;">Nombre</th>
                            <th style="text-align: right;">Pourcentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${typeRows}
                    </tbody>
                </table>
                
                ${clients.length > 0 ? `
                <h2>Liste des clients ${clients.length > 30 ? '(30 premiers)' : ''}</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Prénom</th>
                            <th>Email</th>
                            <th>Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clientRows}
                    </tbody>
                </table>
                ` : ''}
            `;
            
            createPrintWindow('Rapport Clients', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport clients:', error);
            showNotification('Erreur lors de l\'impression du rapport clients', 'danger');
        }
    }
    
    async function imprimerRapportOccupation() {
        try {
            showNotification('Préparation du rapport pour impression...', 'info');
            
            const catalogues = await loadCatalogues();
            const reservations = await loadReservations();
            
            // Calculer les statistiques d'occupation
            const totalCatalogues = catalogues.length;
            const parEtat = {};
            
            catalogues.forEach(c => {
                const etat = c.etat || 'Disponible';
                parEtat[etat] = (parEtat[etat] || 0) + 1;
            });
            
            const tauxOccupation = ((parEtat['Occupée'] || 0) / totalCatalogues * 100).toFixed(1);
            
            // Générer les rows des états
            let etatRows = '';
            Object.entries(parEtat).forEach(([etat, count]) => {
                etatRows += `
                    <tr>
                        <td>${etat}</td>
                        <td style="text-align: center;">${count}</td>
                        <td style="text-align: right;">${((count / totalCatalogues) * 100).toFixed(1)} %</td>
                    </tr>
                `;
            });
            
            // Réservations actives
            const reservationsActives = reservations.filter(r => r.statut === 'Confirmée');
            let resaRows = '';
            reservationsActives.slice(0, 20).forEach(r => {
                resaRows += `
                    <tr>
                        <td>${new Date(r.dateDebut).toLocaleDateString('fr-FR')}</td>
                        <td>${new Date(r.dateFin).toLocaleDateString('fr-FR')}</td>
                        <td>${r.statut || '-'}</td>
                        <td style="text-align: right; font-weight: bold;">${(r.montantReservation || 0).toFixed(2)} €</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>🏨 Rapport d'Occupation</h1>
                <div class="header-info">
                    <p><strong>Date de génération:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Statistiques d'Occupation</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Total de catalogues</div>
                        <div class="stat-value">${totalCatalogues}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Catalogues occupés</div>
                        <div class="stat-value">${parEtat['Occupée'] || 0}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Catalogues disponibles</div>
                        <div class="stat-value">${parEtat['Disponible'] || 0}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Taux d'occupation</div>
                        <div class="stat-value">${tauxOccupation} %</div>
                    </div>
                </div>
                
                <h2>Répartition par état</h2>
                <table>
                    <thead>
                        <tr>
                            <th>État</th>
                            <th style="text-align: center;">Nombre</th>
                            <th style="text-align: right;">Pourcentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${etatRows}
                    </tbody>
                </table>
                
                ${reservationsActives.length > 0 ? `
                <h2>Réservations actives (${reservationsActives.length}) ${reservationsActives.length > 20 ? '- 20 premières' : ''}</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Date début</th>
                            <th>Date fin</th>
                            <th>Statut</th>
                            <th style="text-align: right;">Montant</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${resaRows}
                    </tbody>
                </table>
                ` : ''}
            `;
            
            createPrintWindow('Rapport d\'Occupation', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport d\'occupation:', error);
            showNotification('Erreur lors de l\'impression du rapport d\'occupation', 'danger');
        }
    }
    
    async function imprimerRapportPersonnalise() {
        try {
            const dateDebut = document.getElementById('dateDebut').value;
            const dateFin = document.getElementById('dateFin').value;
            const typeRapport = document.getElementById('typeRapport').value;
            
            if (!dateDebut || !dateFin) {
                showNotification('Veuillez sélectionner une période', 'warning');
                return;
            }
            
            if (!typeRapport) {
                showNotification('Veuillez sélectionner un type de rapport', 'warning');
                return;
            }
            
            const debut = new Date(dateDebut);
            const fin = new Date(dateFin);
            
            if (debut > fin) {
                showNotification('La date de début doit être antérieure à la date de fin', 'warning');
                return;
            }
            
            showNotification('Préparation du rapport pour impression...', 'info');
            
            // Générer le rapport selon le type (simplifié pour l'impression)
            const reservations = await loadReservations();
            const reservationsPeriode = reservations.filter(r => {
                const dateRes = new Date(r.dateReservation);
                return dateRes >= debut && dateRes <= fin;
            });
            
            const totalMontant = reservationsPeriode.reduce((sum, r) => sum + (r.montantReservation || 0), 0);
            
            let tableRows = '';
            reservationsPeriode.forEach(r => {
                tableRows += `
                    <tr>
                        <td>${new Date(r.dateReservation).toLocaleDateString('fr-FR')}</td>
                        <td>${r.statut || '-'}</td>
                        <td>${r.modePaiement || '-'}</td>
                        <td style="text-align: right; font-weight: bold;">${(r.montantReservation || 0).toFixed(2)} €</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>📋 Rapport ${typeRapport.charAt(0).toUpperCase() + typeRapport.slice(1)} Personnalisé</h1>
                <div class="header-info">
                    <p><strong>Période:</strong> ${debut.toLocaleDateString('fr-FR')} - ${fin.toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Statistiques</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Nombre de réservations</div>
                        <div class="stat-value">${reservationsPeriode.length}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Montant total</div>
                        <div class="stat-value">${totalMontant.toFixed(2)} €</div>
                    </div>
                    <div class="stat-box" style="grid-column: span 2;">
                        <div class="stat-label">Montant moyen</div>
                        <div class="stat-value">${(totalMontant / (reservationsPeriode.length || 1)).toFixed(2)} €</div>
                    </div>
                </div>
                
                ${reservationsPeriode.length > 0 ? `
                <h2>Détail des réservations</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Statut</th>
                            <th>Mode de paiement</th>
                            <th style="text-align: right;">Montant</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
                ` : '<p>Aucune réservation trouvée pour cette période.</p>'}
            `;
            
            createPrintWindow('Rapport Personnalisé', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport personnalisé:', error);
            showNotification('Erreur lors de l\'impression du rapport personnalisé', 'danger');
        }
    }
    
    async function imprimerRapportDepenses() {
        try {
            showNotification('Préparation du rapport pour impression...', 'info');
            
            const depenses = await loadDepenses();
            
            // Obtenir le mois actuel
            const now = new Date();
            const debutMois = new Date(now.getFullYear(), now.getMonth(), 1);
            const finMois = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            
            // Filtrer les dépenses du mois
            const depensesMois = depenses.filter(d => {
                const dateDepense = new Date(d.dateDepense || d.DateDepense);
                return dateDepense >= debutMois && dateDepense <= finMois;
            });
            
            // Calculer les statistiques
            const totalDepenses = depenses.length;
            const totalMontant = depenses.reduce((sum, d) => sum + (d.montant || d.Montant || 0), 0);
            const totalMoisMontant = depensesMois.reduce((sum, d) => sum + (d.montant || d.Montant || 0), 0);
            
            // Grouper par type
            const parType = {};
            depenses.forEach(d => {
                const type = d.type || d.Type || 'Non spécifié';
                parType[type] = (parType[type] || 0) + (d.montant || d.Montant || 0);
            });
            
            // Grouper par devise
            const parDevise = {};
            depenses.forEach(d => {
                const devise = d.devise || d.Devise || 'USD';
                parDevise[devise] = (parDevise[devise] || 0) + (d.montant || d.Montant || 0);
            });
            
            // Générer les rows par type
            let typeRows = '';
            Object.entries(parType).forEach(([type, montant]) => {
                typeRows += `
                    <tr>
                        <td>${type}</td>
                        <td style="text-align: right; font-weight: bold;">${montant.toFixed(2)} €</td>
                        <td style="text-align: right;">${((montant / totalMontant) * 100).toFixed(1)} %</td>
                    </tr>
                `;
            });
            
            // Générer les rows par devise
            let deviseRows = '';
            Object.entries(parDevise).forEach(([devise, montant]) => {
                deviseRows += `
                    <tr>
                        <td>${devise}</td>
                        <td style="text-align: right; font-weight: bold;">${montant.toFixed(2)}</td>
                    </tr>
                `;
            });
            
            // Dépenses du mois
            let depensesRows = '';
            depensesMois.slice(0, 30).forEach(d => {
                depensesRows += `
                    <tr>
                        <td>${new Date(d.dateDepense || d.DateDepense).toLocaleDateString('fr-FR')}</td>
                        <td>${d.libelle || d.Libelle || '-'}</td>
                        <td>${d.type || d.Type || '-'}</td>
                        <td style="text-align: right; font-weight: bold;">${(d.montant || d.Montant || 0).toFixed(2)} ${d.devise || d.Devise || 'USD'}</td>
                    </tr>
                `;
            });
            
            const content = `
                <h1>🧾 Rapport des Dépenses</h1>
                <div class="header-info">
                    <p><strong>Date de génération:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                
                <h2>Statistiques Globales</h2>
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="stat-label">Total des dépenses</div>
                        <div class="stat-value">${totalDepenses}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Montant total global</div>
                        <div class="stat-value">${totalMontant.toFixed(2)} €</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Dépenses du mois</div>
                        <div class="stat-value">${depensesMois.length}</div>
                    </div>
                    <div class="stat-box">
                        <div class="stat-label">Montant du mois</div>
                        <div class="stat-value">${totalMoisMontant.toFixed(2)} €</div>
                    </div>
                </div>
                
                <h2>Répartition par type</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th style="text-align: right;">Montant</th>
                            <th style="text-align: right;">Pourcentage</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${typeRows}
                    </tbody>
                </table>
                
                <h2>Répartition par devise</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Devise</th>
                            <th style="text-align: right;">Montant total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviseRows}
                    </tbody>
                </table>
                
                ${depensesMois.length > 0 ? `
                <h2>Dépenses du mois ${depensesMois.length > 30 ? '(30 premières)' : ''}</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Libellé</th>
                            <th>Type</th>
                            <th style="text-align: right;">Montant</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${depensesRows}
                    </tbody>
                </table>
                ` : ''}
            `;
            
            createPrintWindow('Rapport des Dépenses', content);
            
        } catch (error) {
            console.error('Erreur lors de l\'impression du rapport des dépenses:', error);
            showNotification('Erreur lors de l\'impression du rapport des dépenses', 'danger');
        }
    }
    
    // ============= ATTACHER LES ÉVÉNEMENTS AUX BOUTONS =============
    
    // Boutons PDF
    const btnGenererMensuel = document.getElementById('btnGenererMensuel');
    if (btnGenererMensuel) btnGenererMensuel.addEventListener('click', genererRapportMensuel);
    
    const btnGenererFinancier = document.getElementById('btnGenererFinancier');
    if (btnGenererFinancier) btnGenererFinancier.addEventListener('click', genererRapportFinancier);
    
    const btnGenererClients = document.getElementById('btnGenererClients');
    if (btnGenererClients) btnGenererClients.addEventListener('click', genererRapportClients);
    
    const btnGenererOccupation = document.getElementById('btnGenererOccupation');
    if (btnGenererOccupation) btnGenererOccupation.addEventListener('click', genererRapportOccupation);
    
    // Boutons Imprimer
    const btnImprimerMensuel = document.getElementById('btnImprimerMensuel');
    if (btnImprimerMensuel) btnImprimerMensuel.addEventListener('click', imprimerRapportMensuel);
    
    const btnImprimerFinancier = document.getElementById('btnImprimerFinancier');
    if (btnImprimerFinancier) btnImprimerFinancier.addEventListener('click', imprimerRapportFinancier);
    
    const btnImprimerClients = document.getElementById('btnImprimerClients');
    if (btnImprimerClients) btnImprimerClients.addEventListener('click', imprimerRapportClients);
    
    const btnImprimerOccupation = document.getElementById('btnImprimerOccupation');
    if (btnImprimerOccupation) btnImprimerOccupation.addEventListener('click', imprimerRapportOccupation);
    
    // Rapport Dépenses
    const btnGenererDepenses = document.getElementById('btnGenererDepenses');
    if (btnGenererDepenses) btnGenererDepenses.addEventListener('click', genererRapportDepenses);
    
    const btnImprimerDepenses = document.getElementById('btnImprimerDepenses');
    if (btnImprimerDepenses) btnImprimerDepenses.addEventListener('click', imprimerRapportDepenses);
    
    // Rapport personnalisé
    const btnRapportPersonnalise = document.getElementById('btnGenererRapportPersonnalise');
    if (btnRapportPersonnalise) {
        btnRapportPersonnalise.addEventListener('click', genererRapportPersonnalise);
    }
    
    const btnImprimerRapportPersonnalise = document.getElementById('btnImprimerRapportPersonnalise');
    if (btnImprimerRapportPersonnalise) {
        btnImprimerRapportPersonnalise.addEventListener('click', imprimerRapportPersonnalise);
    }
    
    console.log('✅ Système de rapports initialisé avec impression');
});
