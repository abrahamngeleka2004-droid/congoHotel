# Configuration du serveur HTTPS pour Gestion Hôtelière Web
Write-Host "Configuration du serveur HTTPS pour Gestion Hôtelière Web" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green

# Vérifier si OpenSSL est installé
try {
    $null = Get-Command openssl -ErrorAction Stop
    Write-Host "✓ OpenSSL trouvé" -ForegroundColor Green
} catch {
    Write-Host "✗ ERREUR: OpenSSL n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    Write-Host "Veuillez installer OpenSSL depuis https://slproweb.com/products/Win32OpenSSL.html" -ForegroundColor Yellow
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}

# Créer le dossier ssl s'il n'existe pas
if (!(Test-Path "ssl")) {
    New-Item -ItemType Directory -Name "ssl" | Out-Null
    Write-Host "✓ Dossier ssl créé" -ForegroundColor Green
}

# Générer un certificat SSL auto-signé
Write-Host "Génération du certificat SSL auto-signé..." -ForegroundColor Yellow
$opensslCmd = "openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj `/"/C=CD/ST=Kinshasa/L=Kinshasa/O=Gestion Hoteliere/OU=IT/CN=localhost`""
$result = Invoke-Expression $opensslCmd

if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ ERREUR: Impossible de générer le certificat SSL" -ForegroundColor Red
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}

Write-Host "✓ Certificat SSL généré avec succès !" -ForegroundColor Green

# Mettre à jour la configuration Live Server
Write-Host "Mise à jour de la configuration Live Server..." -ForegroundColor Yellow
$settingsPath = ".vscode/settings.json"
$settings = Get-Content $settingsPath | ConvertFrom-Json

$settings.'liveServer.settings.https'.cert = "ssl/cert.pem"
$settings.'liveServer.settings.https'.key = "ssl/key.pem"

$settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath

Write-Host "✓ Configuration terminée !" -ForegroundColor Green
Write-Host ""
Write-Host "Pour démarrer le serveur HTTPS :" -ForegroundColor Cyan
Write-Host "1. Ouvrez VS Code" -ForegroundColor White
Write-Host "2. Appuyez sur Ctrl+Shift+P" -ForegroundColor White
Write-Host "3. Tapez 'Live Server: Open With Live Server'" -ForegroundColor White
Write-Host "4. L'application sera accessible sur https://localhost:6600" -ForegroundColor White
Write-Host ""
Write-Host "NOTE: Votre navigateur affichera un avertissement de sécurité car le certificat est auto-signé." -ForegroundColor Yellow
Write-Host "Cliquez sur 'Avancer' puis 'Continuer vers localhost (non sécurisé)'." -ForegroundColor Yellow
Write-Host ""
Read-Host "Appuyez sur Entrée pour quitter" 