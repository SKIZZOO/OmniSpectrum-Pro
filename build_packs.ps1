$ErrorActionPreference = "Stop"

$packsDir = "g:\AntiGraivty\Playground\Shareable_Packs"
if (-not (Test-Path $packsDir)) {
    New-Item -ItemType Directory -Path $packsDir -Force | Out-Null
}

function Build-ZipPackage {
    param(
        [string]$ZipName,
        [string[]]$FilesToInclude
    )
    $tempDir = Join-Path $env:TEMP ("pack_" + [System.IO.Path]::GetFileNameWithoutExtension($ZipName))
    if (Test-Path $tempDir) {
        Remove-Item $tempDir -Recurse -Force
    }
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

    foreach ($file in $FilesToInclude) {
        Copy-Item $file -Destination $tempDir -Force
    }

    $zipPath = Join-Path $packsDir $ZipName
    if (Test-Path $zipPath) {
        Remove-Item $zipPath -Force
    }

    Compress-Archive -Path (Join-Path $tempDir "*") -DestinationPath $zipPath -CompressionLevel Optimal
    Remove-Item $tempDir -Recurse -Force
    Write-Host "Created $ZipName"
}

Build-ZipPackage -ZipName "SynthWave Studio.zip" -FilesToInclude @(
    "g:\AntiGraivty\Playground\SynthWave Studio.html",
    "g:\AntiGraivty\Playground\SynthWave Studio.png",
    "g:\AntiGraivty\Playground\Shareable_Packs\Instructiuni Instalare.txt"
)

Build-ZipPackage -ZipName "Sine Wave Studio.zip" -FilesToInclude @(
    "g:\AntiGraivty\Playground\Sine Wave Studio.html",
    "g:\AntiGraivty\Playground\Sine Wave Studio.png",
    "g:\AntiGraivty\Playground\Shareable_Packs\Instructiuni Instalare.txt"
)

Build-ZipPackage -ZipName "Nature Studio.zip" -FilesToInclude @(
    "g:\AntiGraivty\Playground\Nature Studio.html",
    "g:\AntiGraivty\Playground\Nature Studio.png",
    "g:\AntiGraivty\Playground\Shareable_Packs\Instructiuni Instalare.txt"
)

Build-ZipPackage -ZipName "SignalRGB_Studio_Effects_Pack.zip" -FilesToInclude @(
    "g:\AntiGraivty\Playground\SynthWave Studio.html",
    "g:\AntiGraivty\Playground\SynthWave Studio.png",
    "g:\AntiGraivty\Playground\Sine Wave Studio.html",
    "g:\AntiGraivty\Playground\Sine Wave Studio.png",
    "g:\AntiGraivty\Playground\Nature Studio.html",
    "g:\AntiGraivty\Playground\Nature Studio.png",
    "g:\AntiGraivty\Playground\Aetheria Ambient Studio.html",
    "g:\AntiGraivty\Playground\Aetheria Ambient Studio.png",
    "g:\AntiGraivty\Playground\Shareable_Packs\Instructiuni Instalare.txt"
)

Write-Host "All packages built successfully!"
