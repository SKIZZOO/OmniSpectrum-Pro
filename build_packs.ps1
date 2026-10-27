$ErrorActionPreference = 'Stop'
$packsDir = Join-Path $PSScriptRoot 'Shareable_Packs'
New-Item -ItemType Directory -Path $packsDir -Force | Out-Null
$effects = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'effects.json') -Raw | ConvertFrom-Json
$retired = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'retired-effects.json') -Raw | ConvertFrom-Json
& node (Join-Path $PSScriptRoot 'validate_meta.js')
if ($LASTEXITCODE -ne 0) { throw 'Effect validation failed; packages were not built.' }
$instructions = Join-Path $packsDir 'Instructiuni Instalare.txt'
$allFiles = @($instructions)
foreach ($effect in $effects) {
    $files = @((Join-Path $PSScriptRoot "$effect.html"), (Join-Path $PSScriptRoot "$effect.png"), $instructions)
    foreach ($file in $files) {
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing package input: $file" }
    }
    $allFiles += $files[0..1]
}
foreach ($effect in $retired) {
    $obsolete = Join-Path $packsDir "$effect.zip"
    if (Test-Path -LiteralPath $obsolete -PathType Leaf) {
        $archive = Join-Path $PSScriptRoot 'artifacts\retired-packages'
        New-Item -ItemType Directory -Path $archive -Force | Out-Null
        Move-Item -LiteralPath $obsolete -Destination (Join-Path $archive "$effect.zip") -Force
    }
}
# Compress explicit input files without staging directories or recursive deletion.
foreach ($effect in $effects) {
    $files = @((Join-Path $PSScriptRoot "$effect.html"), (Join-Path $PSScriptRoot "$effect.png"), $instructions)
    Compress-Archive -LiteralPath $files -DestinationPath (Join-Path $packsDir "$effect.zip") -CompressionLevel Optimal -Force
    Write-Host "Created $effect.zip"
}
Compress-Archive -LiteralPath $allFiles -DestinationPath (Join-Path $packsDir 'SignalRGB_Studio_Effects_Pack.zip') -CompressionLevel Optimal -Force
Write-Host 'All packages built successfully.'
