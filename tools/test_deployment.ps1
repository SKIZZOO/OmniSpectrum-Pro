$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$fixture = Join-Path ([IO.Path]::GetTempPath()) ('OmniSpectrum-deploy-test-' + [Guid]::NewGuid().ToString('N'))
$primary = Join-Path $fixture 'primary'
$secondary = Join-Path $fixture 'secondary'
New-Item -ItemType Directory -Path $primary, $secondary -Force | Out-Null
Set-Content -LiteralPath (Join-Path $primary 'SpectraPulse Studio.html') -Value 'previous-custom-version'
Set-Content -LiteralPath (Join-Path $primary 'OmniSpectrum Pro.html') -Value 'retired-alias'
Set-Content -LiteralPath (Join-Path $primary 'SpectraPulse Studio v1.0.html') -Value 'frozen-installed-copy'
Set-Content -LiteralPath (Join-Path $secondary 'Cosmic Studio.html') -Value 'redundant-installed-copy'
Set-Content -LiteralPath (Join-Path $primary 'Unrelated.html') -Value 'keep-primary'
Set-Content -LiteralPath (Join-Path $secondary 'Unrelated.html') -Value 'keep-secondary'
$prior = @(Get-ChildItem -LiteralPath (Join-Path $root 'artifacts') -Directory -Filter 'deployment-backup-*' | Select-Object -ExpandProperty Name)
& (Join-Path $root 'deploy_effects.ps1') -Destination $primary -ConsolidateFrom $secondary
$created = @(Get-ChildItem -LiteralPath (Join-Path $root 'artifacts') -Directory -Filter 'deployment-backup-*' | Where-Object Name -NotIn $prior)
if ($created.Count -ne 1) { throw 'Expected one deployment backup.' }
$manifest = Get-Content -LiteralPath (Join-Path $created[0].FullName 'manifest.json') -Raw | ConvertFrom-Json
if (@($manifest.Files).Count -ne 4) { throw 'Expected backups for four modified installed files.' }
foreach ($item in $manifest.Files) { if (-not (Test-Path -LiteralPath $item.Backup)) { throw "Missing backup: $($item.Backup)" } }
if ((Get-Content -LiteralPath (Join-Path $created[0].FullName 'primary\SpectraPulse Studio.html')).Trim() -ne 'previous-custom-version') { throw 'Original custom content not preserved.' }
foreach ($file in @('OmniSpectrum Pro.html', 'SpectraPulse Studio v1.0.html')) {
    if (Test-Path -LiteralPath (Join-Path $primary $file)) { throw "Retired installed entry remains: $file" }
}
if (Test-Path -LiteralPath (Join-Path $secondary 'Cosmic Studio.html')) { throw 'Secondary duplicate remains.' }
if ((Get-Content -LiteralPath (Join-Path $primary 'Unrelated.html')).Trim() -ne 'keep-primary') { throw 'Unrelated primary effect changed.' }
if ((Get-Content -LiteralPath (Join-Path $secondary 'Unrelated.html')).Trim() -ne 'keep-secondary') { throw 'Unrelated secondary effect changed.' }
$effects = Get-Content -LiteralPath (Join-Path $root 'effects.json') -Raw | ConvertFrom-Json
foreach ($effect in $effects) {
    foreach ($extension in @('html', 'png')) {
        if ((Get-FileHash -LiteralPath (Join-Path $root "$effect.$extension")).Hash -ne (Get-FileHash -LiteralPath (Join-Path $primary "$effect.$extension")).Hash) { throw "Installed content mismatch: $effect" }
    }
}
& (Join-Path $root 'deploy_effects.ps1') -Destination $primary -ConsolidateFrom $secondary
if (Test-Path -LiteralPath (Join-Path $secondary 'Cosmic Studio.html')) { throw 'Repeat deployment recreated a duplicate.' }
Write-Host 'DEPLOYMENT TEST PASS: backups, exact contents, retired aliases, unrelated-file preservation, repeat installation.'
