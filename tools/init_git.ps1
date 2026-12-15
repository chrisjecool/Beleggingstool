# Beleggingsleeromgeving - eenmalige git-setup
# Maakt een LOKALE git-repository op branch "main" en legt de eerste commit vast.
# Doel: volledige terugrolmogelijkheid + een geschiedenis die gitleaks kan scannen.
#
# Gebruik:   powershell -File tools\init_git.ps1
#            powershell -File tools\init_git.ps1 -Remote https://github.com/<jouw>/<repo>.git
# Vereist:   Git for Windows   (winget install --id Git.Git -e)
#
# Opties:    -Name / -Email   zet de LOKALE commit-identiteit (nooit --global)
#            -Remote <url>    koppelt meteen een remote en pusht naar main
#            -SkipCommit      alles stagen maar nog niet committen

param(
    [string]$Name  = 'Beleggingslogboek',
    [string]$Email = 'noreply@localhost',
    [string]$Remote = '',
    [switch]$SkipCommit
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Output 'FOUT: git is niet gevonden. Installeer Git for Windows (winget install --id Git.Git -e) en open daarna een nieuwe terminal.'
    exit 1
}

if (Test-Path -LiteralPath (Join-Path $root '.git')) {
    Write-Output 'Deze map is al een git-repository; niets gedaan.'
    exit 0
}

git init -b main

# Alleen een LOKALE identiteit (nooit --global); puur voor de commit-metadata.
if (-not (git config --get user.name))  { git config user.name  $Name }
if (-not (git config --get user.email)) { git config user.email $Email }

git add -A
$count = (git diff --cached --name-only | Measure-Object).Count
Write-Output ("bestanden klaar voor de eerste commit: " + $count)

if ($SkipCommit) {
    Write-Output 'Gestaged maar niet gecommit (-SkipCommit).'
} else {
    git commit -m "Beleggingsleeromgeving v6.3 - initial snapshot (local-first, geen externe verzoeken)"
    git --no-pager log --oneline
}

if ($Remote -ne '') {
    git remote remove origin 2>$null
    git remote add origin $Remote
    git push -u origin main
    Write-Output ("remote gekoppeld en gepusht: " + $Remote)
} else {
    Write-Output ''
    Write-Output 'Nog geen remote gekoppeld. Voeg een PRIVE remote toe en push met:'
    Write-Output '  powershell -File tools\publish_remote.ps1 -Remote https://github.com/<jouw>/<repo>.git'
}

Write-Output ''
Write-Output 'Volgende stappen:'
Write-Output '  - geheimen scannen :  gitleaks detect --no-git -s . -c .gitleaks.toml -v'
Write-Output '  - iets terugdraaien:  git log --oneline   /   git restore <bestand>'
