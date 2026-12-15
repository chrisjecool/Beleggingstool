# Beleggingsleeromgeving - snapshot (commit) van alle wijzigingen
# Vaste werkafspraak in dit project: na ELKE wijzigingsronde wordt zo'n snapshot gemaakt.
#
# Gebruik:  powershell -File tools\snapshot.ps1 -Message "korte omschrijving"
#
# Werkt de snapshot-lijst in README.md bij (tussen de markers) en neemt de
# Git-PATH-valkuil weg (zet C:\Program Files\Git\cmd vooraan).

param(
    [Parameter(Mandatory = $true)][string]$Message
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$gitDir = Join-Path $env:ProgramFiles 'Git\cmd'
if (Test-Path -LiteralPath (Join-Path $gitDir 'git.exe')) { $env:Path = $gitDir + ';' + $env:Path }

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Output 'FOUT: git niet gevonden. Installeer Git for Windows en probeer opnieuw.'
    exit 1
}
if (-not (Test-Path -LiteralPath (Join-Path $root '.git'))) {
    Write-Output 'FOUT: dit is nog geen git-repository. Draai eerst tools\init_git.ps1.'
    exit 1
}

# Werkt de snapshot-lijst in README.md bij (tussen de markers). Draait vóór de commit.
function Update-ReadmeSnapshots {
    $readme = Join-Path $root 'README.md'
    if (-not (Test-Path -LiteralPath $readme)) { return }
    $start = '<!-- snapshots:start -->'
    $end   = '<!-- snapshots:end -->'
    $text  = [System.IO.File]::ReadAllText($readme)
    $i = $text.IndexOf($start)
    $j = $text.IndexOf($end)
    if ($i -lt 0 -or $j -le $i) { return }
    $lines = @(git --no-pager log --pretty=format:'%h  %s' -10)
    $block = ((@($start, '') + @('```') + $lines + @('```', '', $end)) -join "`r`n")
    [System.IO.File]::WriteAllText($readme, $text.Substring(0, $i) + $block + $text.Substring($j + $end.Length), (New-Object System.Text.UTF8Encoding($false)))
}

Update-ReadmeSnapshots
git add -A
$staged = @(git diff --cached --name-only)
if ($staged.Count -eq 0) {
    Write-Output 'Geen wijzigingen om vast te leggen (werkmap is al schoon).'
    exit 0
}

$out = (git commit -m $Message) 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Output ($out | Out-String)
    exit 1
}

$hash = (git rev-parse --short HEAD)
Write-Output ("snapshot " + $hash + " vastgelegd (" + $staged.Count + " bestanden): " + $Message)
git --no-pager log --oneline -5
