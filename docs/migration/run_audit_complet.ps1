# ============================================================================
# Script PowerShell d'audit complet BarberBook (Backend + Frontend)
# Corrige les sections vides des transcriptions précédentes en capturant
# stdout + stderr via 2>&1 et Tee-Object.
#
# Utilisation :
#   .\run_audit_complet.ps1 `
#     -BackendPath "C:\Users\ALSENY BARRY\Desktop\Projet-BarderBook\barberbook_backend" `
#     -FrontendPath "C:\Users\ALSENY BARRY\Desktop\Projet-BarderBook\barberbook_mobile_app"
# ============================================================================
param(
  [string]$BackendPath = "C:\Users\ALSENY BARRY\Desktop\Projet-BarderBook\barberbook_backend",
  [string]$FrontendPath = "C:\Users\ALSENY BARRY\Desktop\Projet-BarderBook\barberbook_mobile_app"
)

$ErrorActionPreference = "Continue"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$ReportFile = Join-Path (Get-Location) "AUDIT_COMPLET_$Timestamp.txt"

function Write-Section($Title) {
  $Banner = "`n" + ("=" * 60) + "`n$Title`n" + ("=" * 60)
  $Banner | Out-File -FilePath $ReportFile -Append -Encoding utf8
  Write-Host $Banner -ForegroundColor Yellow
}

function Run-Step($Label, $WorkDir, $CommandBlock) {
  Write-Section $Label
  Push-Location $WorkDir
  try {
    & $CommandBlock 2>&1 | Out-String | Tee-Object -FilePath $ReportFile -Append | Out-Null
    Write-Host "OK: $Label (code $LASTEXITCODE)" -ForegroundColor Cyan
  } catch {
    "ERREUR: $_" | Tee-Object -FilePath $ReportFile -Append
  } finally {
    Pop-Location
  }
}

"RAPPORT D'AUDIT COMPLET BARBERBOOK - $Timestamp" | Out-File -FilePath $ReportFile -Encoding utf8

# --- BACKEND ---
if (Test-Path $BackendPath) {
  Run-Step "BACKEND - Versions Node / NPM" $BackendPath { node -v; npm -v }
  Run-Step "BACKEND - Verification TypeScript (tsc --noEmit)" $BackendPath { npx tsc --noEmit }
  Run-Step "BACKEND - Prisma Validate" $BackendPath { npx prisma validate }
  Run-Step "BACKEND - Prisma Migrate Status" $BackendPath { npx prisma migrate status }
  Run-Step "BACKEND - Nest Build" $BackendPath { npm run build }
  Run-Step "BACKEND - Tests Vitest" $BackendPath { npm test }
  Run-Step "BACKEND - Lint Oxlint" $BackendPath { npm run lint }
} else {
  Write-Section "BACKEND INTROUVABLE : $BackendPath"
}

# --- FRONTEND ---
if (Test-Path $FrontendPath) {
  Run-Step "FRONTEND - Version Flutter & Doctor" $FrontendPath { flutter --version; flutter doctor -v }
  Run-Step "FRONTEND - Dependencies (flutter pub get)" $FrontendPath { flutter pub get }
  Run-Step "FRONTEND - Analyse Statique (flutter analyze)" $FrontendPath { flutter analyze }
  Run-Step "FRONTEND - Tests (flutter test)" $FrontendPath { flutter test }
  Run-Step "FRONTEND - Dependances Obsoletes" $FrontendPath { flutter pub outdated }
} else {
  Write-Section "FRONTEND INTROUVABLE : $FrontendPath"
}

Write-Section "AUDIT TERMINE -> $ReportFile"
