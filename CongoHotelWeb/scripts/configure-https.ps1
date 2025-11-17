# Configuration HTTPS pour Gestion Hôtelière Web
Write-Host "Configuration HTTPS pour Gestion Hôtelière Web" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

$settingsPath = ".vscode/settings.json"

# Vérifier si les certificats existent
$certExists = Test-Path "ssl/cert.pem"
$keyExists = Test-Path "ssl/key.pem"

if ($certExists -and $keyExists) {
    Write-Host "✓ Certificats SSL trouvés" -ForegroundColor Green
    
    # Activer HTTPS
    $settings = Get-Content $settingsPath | ConvertFrom-Json
    $settings.'liveServer.settings.https'.enable = $true
    $settings.'liveServer.settings.https'.cert = "ssl/cert.pem"
    $settings.'liveServer.settings.https'.key = "ssl/key.pem"
    
    $settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath
    
    Write-Host "✓ HTTPS activé !" -ForegroundColor Green
    Write-Host "L'application sera accessible sur https://localhost:6600" -ForegroundColor Cyan
} else {
    Write-Host "✗ Certificats SSL non trouvés" -ForegroundColor Red
    Write-Host ""
    Write-Host "Options disponibles :" -ForegroundColor Yellow
    Write-Host "1. Générer les certificats SSL et activer HTTPS" -ForegroundColor White
    Write-Host "2. Désactiver HTTPS et utiliser HTTP" -ForegroundColor White
    Write-Host "3. Quitter" -ForegroundColor White
    Write-Host ""
    
    $choice = Read-Host "Choisissez une option (1-3)"
    
    switch ($choice) {
        "1" {
            # Vérifier si OpenSSL est installé
            try {
                $null = Get-Command openssl -ErrorAction Stop
                Write-Host "✓ OpenSSL trouvé" -ForegroundColor Green
            } catch {
                Write-Host "✗ ERREUR: OpenSSL n'est pas installé" -ForegroundColor Red
                Write-Host "Veuillez installer OpenSSL depuis https://slproweb.com/products/Win32OpenSSL.html" -ForegroundColor Yellow
                Read-Host "Appuyez sur Entrée pour quitter"
                exit 1
            }
            
            # Créer le dossier ssl
            if (!(Test-Path "ssl")) {
                New-Item -ItemType Directory -Name "ssl" | Out-Null
                Write-Host "✓ Dossier ssl créé" -ForegroundColor Green
            }
            
            # Générer les certificats
            Write-Host "Génération des certificats SSL..." -ForegroundColor Yellow
            $opensslCmd = "openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes -subj `/"/C=CD/ST=Kinshasa/L=Kinshasa/O=Gestion Hoteliere/OU=IT/CN=localhost`""
            $result = Invoke-Expression $opensslCmd
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✓ Certificats générés avec succès !" -ForegroundColor Green
                
                # Activer HTTPS
                $settings = Get-Content $settingsPath | ConvertFrom-Json
                $settings.'liveServer.settings.https'.enable = $true
                $settings.'liveServer.settings.https'.cert = "ssl/cert.pem"
                $settings.'liveServer.settings.https'.key = "ssl/key.pem"
                
                $settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath
                
                Write-Host "✓ HTTPS activé !" -ForegroundColor Green
                Write-Host "L'application sera accessible sur https://localhost:6600" -ForegroundColor Cyan
            } else {
                Write-Host "✗ ERREUR: Impossible de générer les certificats" -ForegroundColor Red
            }
        }
        "2" {
            # Désactiver HTTPS
            $settings = Get-Content $settingsPath | ConvertFrom-Json
            $settings.'liveServer.settings.https'.enable = $false
            
            $settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath
            
            Write-Host "✓ HTTPS désactivé !" -ForegroundColor Green
            Write-Host "L'application sera accessible sur http://localhost:6600" -ForegroundColor Cyan
        }
        "3" {
            Write-Host "Configuration annulée." -ForegroundColor Yellow
            exit 0
        }
        default {
            Write-Host "Option invalide. Configuration annulée." -ForegroundColor Red
            exit 1
        }
    }
}

Write-Host ""
Write-Host "Pour démarrer le serveur :" -ForegroundColor Cyan
Write-Host "1. Ouvrez VS Code" -ForegroundColor White
Write-Host "2. Appuyez sur Ctrl+Shift+P" -ForegroundColor White
Write-Host "3. Tapez 'Live Server: Open With Live Server'" -ForegroundColor White
Write-Host ""
Read-Host "Appuyez sur Entrée pour quitter" 