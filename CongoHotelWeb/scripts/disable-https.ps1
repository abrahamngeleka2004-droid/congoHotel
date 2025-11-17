# Désactiver HTTPS pour Live Server
Write-Host "Désactivation HTTPS pour Live Server" -ForegroundColor Yellow

$settingsPath = ".vscode/settings.json"

if (Test-Path $settingsPath) {
    $settings = Get-Content $settingsPath | ConvertFrom-Json
    $settings.'liveServer.settings.https'.enable = $false
    
    $settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath
    
    Write-Host "✓ HTTPS désactivé !" -ForegroundColor Green
    Write-Host "L'application sera accessible sur http://localhost:6600" -ForegroundColor Cyan
} else {
    Write-Host "✗ Fichier de configuration non trouvé" -ForegroundColor Red
}

Write-Host ""
Write-Host "Vous pouvez maintenant démarrer Live Server normalement." -ForegroundColor Green
Read-Host "Appuyez sur Entrée pour quitter" 