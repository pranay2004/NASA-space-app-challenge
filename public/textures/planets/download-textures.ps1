<#
Usage: Run from PowerShell. This script reads manifest.json and downloads each asset.
It will skip files that already exist.
#>
$folder = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifestPath = Join-Path $folder 'manifest.json'
if (-not (Test-Path $manifestPath)) { Write-Error "manifest.json not found in $folder"; exit 1 }

Write-Host "Downloading textures to: $folder"
$manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
foreach ($asset in $manifest.assets) {
    $target = Join-Path $folder $asset.file
    if (Test-Path $target) {
        Write-Host "Skipping existing: $($asset.file)"
        continue
    }
    try {
        Write-Host "Downloading $($asset.id) from $($asset.source) -> $($asset.file)"
        Invoke-WebRequest -Uri $asset.source -OutFile $target -UseBasicParsing
        Write-Host "Saved $target"
    } catch {
        Write-Warning "Failed to download $($asset.source): $_"
    }
}

Write-Host "Download script finished. Check the folder for downloaded textures."