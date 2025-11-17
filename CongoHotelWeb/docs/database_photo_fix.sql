-- Script pour corriger le problème de type de données pour PhotoUtilisateur
-- Le problème : PhotoUtilisateur est stocké en VARBINARY mais le code C# essaie de le lire comme string

-- Vérifier le type actuel de la colonne PhotoUtilisateur
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Utilisateurs' 
AND COLUMN_NAME = 'PhotoUtilisateur';

-- Option 1 : Convertir la colonne en NVARCHAR pour stocker les photos en base64
-- (Recommandé si vous voulez stocker les photos comme des chaînes base64)

-- Vérifier d'abord si la colonne existe
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'PhotoUtilisateur')
BEGIN
    -- Sauvegarder les données existantes si nécessaire
    -- (Cette étape peut être omise si la colonne est vide ou si vous voulez la vider)
    
    -- Convertir la colonne en NVARCHAR(MAX) pour stocker les photos en base64
    ALTER TABLE Utilisateurs ALTER COLUMN PhotoUtilisateur NVARCHAR(MAX) NULL;
    
    PRINT 'Colonne PhotoUtilisateur convertie en NVARCHAR(MAX) avec succès !';
END
ELSE
BEGIN
    -- Si la colonne n'existe pas, la créer
    ALTER TABLE Utilisateurs ADD PhotoUtilisateur NVARCHAR(MAX) NULL;
    PRINT 'Colonne PhotoUtilisateur créée avec le type NVARCHAR(MAX) !';
END

-- Option 2 : Si vous préférez garder le type VARBINARY, 
-- vous devrez modifier le code C# pour gérer les byte[]
-- (Décommentez les lignes ci-dessous si vous choisissez cette option)

/*
-- Vérifier si la colonne existe
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Utilisateurs' AND COLUMN_NAME = 'PhotoUtilisateur')
BEGIN
    -- Convertir en VARBINARY(MAX) si ce n'est pas déjà le cas
    ALTER TABLE Utilisateurs ALTER COLUMN PhotoUtilisateur VARBINARY(MAX) NULL;
    PRINT 'Colonne PhotoUtilisateur convertie en VARBINARY(MAX) avec succès !';
END
ELSE
BEGIN
    -- Créer la colonne si elle n'existe pas
    ALTER TABLE Utilisateurs ADD PhotoUtilisateur VARBINARY(MAX) NULL;
    PRINT 'Colonne PhotoUtilisateur créée avec le type VARBINARY(MAX) !';
END
*/

-- Vérifier le résultat
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'Utilisateurs' 
AND COLUMN_NAME = 'PhotoUtilisateur';

PRINT 'Correction du type de données terminée !'; 