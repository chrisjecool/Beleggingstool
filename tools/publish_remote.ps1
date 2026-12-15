# Beleggingsleeromgeving - privé remote koppelen en naar main pushen
#
# Gebruik:  powershell -File tools\publish_remote.ps1 -Remote https://github.com/<jouw>/<repo>.git
#
# Maakt (of vervangt) de remote "origin" en pusht de main-branch. Gebruik bij
# voorkeur een PRIVÉ repository: de git-geschiedenis bevat auteur/e-mail per commit.

param(
    [Parameter(Mandatory = $true)][string]$Remote,
    [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$gitDir = Join-Path $env:ProgramFiles 'Git\cmd'
if (Test-Path -LiteralPath (Join-Path $gitDir 'git.exe')) { $env:Path = $gitDir + ';' + $env:Path }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Output 'FOUT: git niet gevonden.'; exit 1
}
if (-not (Test-Path -LiteralPath (Join-Path $root '.git'))) {
    Write-Output 'FOUT: geen git-repository. Draai eerst tools\init_git.ps1.'; exit 1
}

$bestaand = (git remote)
if ($bestaand -contains 'origin') {
    git remote set-url origin $Remote
    Write-Output 'remote origin bijgewerkt.'
} else {
    git remote add origin $Remote
    Write-Output 'remote origin toegevoegd.'
}

git push -u origin $Branch
Write-Output ''
Write-Output ("Gepusht naar " + $Remote + " (" + $Branch + ").")
Write-Output 'Maak de repository PRIVÉ (GitHub: Settings -> General -> Danger Zone, of bij het aanmaken).'
