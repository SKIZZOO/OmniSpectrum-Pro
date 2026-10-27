param(
    [string]$Destination = (Join-Path $env:USERPROFILE 'Documents\WhirlwindFX\Effects'),
    [string[]]$ConsolidateFrom = @()
)
$ErrorActionPreference = 'Stop'
$effects = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'effects.json') -Raw | ConvertFrom-Json
$retired = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'retired-effects.json') -Raw | ConvertFrom-Json
& node (Join-Path $PSScriptRoot 'validate_meta.js')
if ($LASTEXITCODE -ne 0) { throw 'Effect validation failed.' }
if (-not (Test-Path -LiteralPath $Destination -PathType Container)) { throw "Effects destination does not exist: $Destination" }
$destinationPath = (Resolve-Path -LiteralPath $Destination).Path
$sources = @()
foreach ($effect in $effects) {
    foreach ($extension in @('html', 'png')) {
        $source = Join-Path $PSScriptRoot "$effect.$extension"
        if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Missing $source" }
        $sources += $source
    }
}
# Only explicit suite filenames are retired or consolidated. Other effects remain.
$plan = @()
foreach ($source in $sources) {
    $target = Join-Path $destinationPath ([IO.Path]::GetFileName($source))
    if (Test-Path -LiteralPath $target -PathType Leaf) { $plan += [PSCustomObject]@{ Original = $target; Group = 'primary'; Action = 'Replace'; Backup = '' } }
}
foreach ($name in $retired) {
    foreach ($extension in @('html', 'png')) {
        $target = Join-Path $destinationPath "$name.$extension"
        if (Test-Path -LiteralPath $target -PathType Leaf) { $plan += [PSCustomObject]@{ Original = $target; Group = 'primary'; Action = 'Retire'; Backup = '' } }
    }
}
$index = 0
foreach ($location in $ConsolidateFrom) {
    if (-not (Test-Path -LiteralPath $location -PathType Container)) { throw "Consolidation folder does not exist or is inaccessible: $location" }
    $resolved = (Resolve-Path -LiteralPath $location).Path
    if ($resolved -eq $destinationPath) { throw 'Cannot consolidate the primary destination into itself.' }
    foreach ($name in @($effects) + @($retired)) {
        foreach ($extension in @('html', 'png')) {
            $target = Join-Path $resolved "$name.$extension"
            if (Test-Path -LiteralPath $target -PathType Leaf) { $plan += [PSCustomObject]@{ Original = $target; Group = "secondary-$index"; Action = 'Consolidate'; Backup = '' } }
        }
    }
    $index++
}
$backup = Join-Path $PSScriptRoot ('artifacts\deployment-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup | Out-Null
# Complete and verify backups before changing any installed file.
foreach ($item in $plan) {
    $folder = Join-Path $backup $item.Group
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    $item.Backup = Join-Path $folder ([IO.Path]::GetFileName($item.Original))
    Copy-Item -LiteralPath $item.Original -Destination $item.Backup
    if ((Get-FileHash -LiteralPath $item.Original).Hash -ne (Get-FileHash -LiteralPath $item.Backup).Hash) { throw "Backup mismatch: $($item.Original)" }
}
[PSCustomObject]@{ Primary = $destinationPath; Files = $plan; Installed = @($sources | ForEach-Object { Join-Path $destinationPath ([IO.Path]::GetFileName($_)) }) } | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $backup 'manifest.json') -Encoding utf8
foreach ($source in $sources) {
    $target = Join-Path $destinationPath ([IO.Path]::GetFileName($source))
    Copy-Item -LiteralPath $source -Destination $target -Force
    if ((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash) { throw "Deployment mismatch: $target" }
}
# File-only removals, with exact original paths and verified recoverable backups.
foreach ($item in $plan | Where-Object Action -ne 'Replace') {
    Remove-Item -LiteralPath $item.Original -Force
}
Write-Host "Installed $($sources.Count) files in one primary effects folder: $destinationPath"
Write-Host "Archived $(@($plan | Where-Object Action -ne 'Replace').Count) redundant files outside scanned folders."
Write-Host "Backups and original paths: $backup"
