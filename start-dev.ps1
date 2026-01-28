# ============================================================================
# SigWeb Development Startup Script
# Démarre le backend et le frontend avec un seul commande
# ============================================================================

# Couleurs pour la sortie
$Green = "`e[32m"
$Blue = "`e[34m"
$Yellow = "`e[33m"
$Red = "`e[31m"
$Reset = "`e[0m"

# Configuration
$BackendDir = "$PSScriptRoot\sigweb-backend"
$FrontendDir = "$PSScriptRoot\sigweb-frontend"

function Write-Header {
    Clear-Host
    Write-Host @"
    
    ╔════════════════════════════════════════════════════════════════════════╗
    ║                    🚀 SigWeb Development Server                       ║
    ║                                                                        ║
    ║  Backend:  http://localhost:3001                                       ║
    ║  Frontend: http://localhost:5173                                       ║
    ║                                                                        ║
    ╚════════════════════════════════════════════════════════════════════════╝
    
"@ -ForegroundColor Cyan
}

function Check-Folder {
    param([string]$Path, [string]$Name)
    
    if (-Not (Test-Path $Path)) {
        Write-Host "$Red✗ Dossier '$Name' non trouvé: $Path$Reset" -ForegroundColor Red
        return $false
    }
    Write-Host "$Green✓ Dossier '$Name' trouvé$Reset" -ForegroundColor Green
    return $true
}

function Check-Dependencies {
    param([string]$Path, [string]$Name)
    
    $nodeModules = Join-Path $Path "node_modules"
    if (-Not (Test-Path $nodeModules)) {
        Write-Host "$Yellow⚠ Les dépendances ne sont pas installées pour '$Name'$Reset" -ForegroundColor Yellow
        Write-Host "  Installation en cours... `n"
        
        Push-Location $Path
        npm install
        Pop-Location
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "$Green✓ Dépendances installées pour '$Name'$Reset`n" -ForegroundColor Green
        } else {
            Write-Host "$Red✗ Erreur lors de l'installation$Reset" -ForegroundColor Red
            return $false
        }
    } else {
        Write-Host "$Green✓ Dépendances présentes pour '$Name'$Reset" -ForegroundColor Green
    }
    return $true
}

# ============================================================================
# VALIDATION
# ============================================================================

Write-Header

Write-Host "`n$Blue📋 Vérification de la structure...`n$Reset" -ForegroundColor Blue

$BackendOk = Check-Folder $BackendDir "Backend"
$FrontendOk = Check-Folder $FrontendDir "Frontend"

if (-Not $BackendOk -Or -Not $FrontendOk) {
    Write-Host "`n$Red✗ Structure de dossiers invalide$Reset`n" -ForegroundColor Red
    exit 1
}

Write-Host "`n$Blue📦 Vérification des dépendances...`n$Reset" -ForegroundColor Blue

$BackendDeps = Check-Dependencies $BackendDir "Backend"
$FrontendDeps = Check-Dependencies $FrontendDir "Frontend"

if (-Not $BackendDeps -Or -Not $FrontendDeps) {
    Write-Host "`n$Red✗ Erreur lors de l'installation des dépendances$Reset`n" -ForegroundColor Red
    exit 1
}

# ============================================================================
# DÉMARRAGE
# ============================================================================

Write-Host "`n$Blue🚀 Démarrage des serveurs...`n$Reset" -ForegroundColor Blue

# Arrêter les processus existants
Write-Host "Arrêt des serveurs existants..." -ForegroundColor Yellow
Stop-Process -Name node -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

# Démarrer le backend dans une nouvelle fenêtre PowerShell
Write-Host "$Green✓ Démarrage du Backend (port 3001)$Reset" -ForegroundColor Green
$BackendScript = @"
    Set-Location "$BackendDir"
    Write-Host '`n`e[32m✓ Backend en cours d`'exécution sur http://localhost:3001`e[0m`n' -ForegroundColor Green
    npm run dev
"@

Start-Process PowerShell -ArgumentList "-NoExit", "-Command", $BackendScript -WindowStyle Normal

# Attendre le démarrage du backend
Start-Sleep -Seconds 3

# Démarrer le frontend dans une nouvelle fenêtre PowerShell
Write-Host "$Green✓ Démarrage du Frontend (port 5173)$Reset`n" -ForegroundColor Green
$FrontendScript = @"
    Set-Location "$FrontendDir"
    Write-Host '`n`e[32m✓ Frontend en cours d`'exécution sur http://localhost:5173`e[0m`n' -ForegroundColor Green
    npm run dev
"@

Start-Process PowerShell -ArgumentList "-NoExit", "-Command", $FrontendScript -WindowStyle Normal

# ============================================================================
# MESSAGE FINAL
# ============================================================================

Write-Host @"

    ╔════════════════════════════════════════════════════════════════════════╗
    ║                     ✅ Serveurs en cours d'exécution                  ║
    ║                                                                        ║
    ║  Frontend: http://localhost:5173                                       ║
    ║  Backend:  http://localhost:3001                                       ║
    ║  API:      http://localhost:3001/api                                   ║
    ║                                                                        ║
    ║  Appuyez sur Ctrl+C pour arrêter les serveurs                          ║
    ║                                                                        ║
    ╚════════════════════════════════════════════════════════════════════════╝

" -ForegroundColor Cyan

# Garder la fenêtre ouverte
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
