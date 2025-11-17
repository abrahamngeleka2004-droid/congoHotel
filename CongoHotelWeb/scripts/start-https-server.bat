@echo off
echo Configuration du serveur HTTPS pour Gestion Hôtelière Web
echo ========================================================

REM Vérifier si OpenSSL est installé
where openssl >nul 2>nul
if %errorlevel% neq 0 (
    echo ERREUR: OpenSSL n'est pas installé ou n'est pas dans le PATH
    echo Veuillez installer OpenSSL depuis https://slproweb.com/products/Win32OpenSSL.html
    pause
    exit /b 1
)

REM Créer le dossier ssl s'il n'existe pas
if not exist "ssl" mkdir ssl

REM Générer un certificat SSL auto-signé
echo Génération du certificat SSL auto-signé...
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj "/C=CD/ST=Kinshasa/L=Kinshasa/O=Gestion Hoteliere/OU=IT/CN=localhost"

if %errorlevel% neq 0 (
    echo ERREUR: Impossible de générer le certificat SSL
    pause
    exit /b 1
)

echo Certificat SSL généré avec succès !

REM Mettre à jour la configuration Live Server
echo Mise à jour de la configuration Live Server...
powershell -Command "(Get-Content '.vscode/settings.json') -replace '\"cert\": \"\"', '\"cert\": \"ssl/cert.pem\"' -replace '\"key\": \"\"', '\"key\": \"ssl/key.pem\"' | Set-Content '.vscode/settings.json'"

echo Configuration terminée !
echo.
echo Pour démarrer le serveur HTTPS :
echo 1. Ouvrez VS Code
echo 2. Appuyez sur Ctrl+Shift+P
echo 3. Tapez "Live Server: Open With Live Server"
echo 4. L'application sera accessible sur https://localhost:6600
echo.
echo NOTE: Votre navigateur affichera un avertissement de sécurité car le certificat est auto-signé.
echo Cliquez sur "Avancer" puis "Continuer vers localhost (non sécurisé)".
echo.
pause 