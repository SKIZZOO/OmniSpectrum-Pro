$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$effects = Get-Content -LiteralPath (Join-Path $root 'effects.json') -Raw | ConvertFrom-Json
$retired = Get-Content -LiteralPath (Join-Path $root 'retired-effects.json') -Raw | ConvertFrom-Json
foreach ($effect in $retired) {
    if (Test-Path -LiteralPath (Join-Path $root "Shareable_Packs\$effect.zip")) { throw "Retired archive still published: $effect" }
    if (Test-Path -LiteralPath (Join-Path $root "public\effects\$effect.html")) { throw "Retired effect still served: $effect" }
}
function Test-Package([string]$Name, [string[]]$Expected) {
    $archive = [IO.Compression.ZipFile]::OpenRead((Join-Path $root "Shareable_Packs\$Name.zip"))
    try {
        if ($archive.Entries.Count -ne $Expected.Count) { throw "Wrong entry count: $Name" }
        foreach ($file in $Expected) {
            $entry = $archive.GetEntry([IO.Path]::GetFileName($file))
            if ($null -eq $entry) { throw "Missing $file in $Name" }
            $stream = $entry.Open()
            try {
                $sha = [Security.Cryptography.SHA256]::Create()
                try { $actual = [Convert]::ToHexString($sha.ComputeHash($stream)) } finally { $sha.Dispose() }
            } finally { $stream.Dispose() }
            $expectedHash = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
            if ($actual -ne $expectedHash) { throw "Content mismatch: $Name / $file" }
        }
        Write-Host "Verified $Name"
    } finally { $archive.Dispose() }
}
$instructions = Join-Path $root 'Shareable_Packs\Instructiuni Instalare.txt'
$allFiles = @($instructions)
foreach ($effect in $effects) {
    $files = @((Join-Path $root "$effect.html"), (Join-Path $root "$effect.png"), $instructions)
    Test-Package $effect $files
    $allFiles += $files[0..1]
    foreach ($extension in @('html', 'png')) {
        $source = (Get-FileHash -LiteralPath (Join-Path $root "$effect.$extension")).Hash
        $copy = (Get-FileHash -LiteralPath (Join-Path $root "public\effects\$effect.$extension")).Hash
        if ($source -ne $copy) { throw "Stale public copy: $effect.$extension" }
    }
}
Test-Package 'SignalRGB_Studio_Effects_Pack' $allFiles
