-- Script pour corriger le schéma de base de données
-- Ajout des colonnes manquantes pour l'adresse physique des utilisateurs

-- Vérifier si les colonnes existent avant de les ajouter
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Avenue')
BEGIN
    ALTER TABLE Utilisateurs ADD Avenue NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Commune')
BEGIN
    ALTER TABLE Utilisateurs ADD Commune NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Numero')
BEGIN
    ALTER TABLE Utilisateurs ADD Numero NVARCHAR(20) NULL;
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Province')
BEGIN
    ALTER TABLE Utilisateurs ADD Province NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Quartier')
BEGIN
    ALTER TABLE Utilisateurs ADD Quartier NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'Ville')
BEGIN
    ALTER TABLE Utilisateurs ADD Ville NVARCHAR(100) NULL;
END

-- Mettre à jour les adresses existantes si nécessaire
-- Exemple : diviser l'adresse physique en composants
UPDATE Utilisateurs 
SET 
    Ville = CASE 
        WHEN AdressePhysiqueUtilisateur LIKE '%Kinshasa%' THEN 'Kinshasa'
        WHEN AdressePhysiqueUtilisateur LIKE '%Lubumbashi%' THEN 'Lubumbashi'
        ELSE 'Kinshasa'
    END,
    Commune = CASE 
        WHEN AdressePhysiqueUtilisateur LIKE '%Limete%' THEN 'Limete'
        WHEN AdressePhysiqueUtilisateur LIKE '%Gombe%' THEN 'Gombe'
        WHEN AdressePhysiqueUtilisateur LIKE '%Ngaliema%' THEN 'Ngaliema'
        ELSE 'Limete'
    END,
    Quartier = 'Centre',
    Avenue = 'Principale',
    Numero = '1',
    Province = 'Kinshasa'
WHERE AdressePhysiqueUtilisateur IS NOT NULL 
    AND (Ville IS NULL OR Commune IS NULL OR Quartier IS NULL OR Avenue IS NULL OR Numero IS NULL OR Province IS NULL);

PRINT 'Schéma de base de données mis à jour avec succès !'; 