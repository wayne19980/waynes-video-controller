# build_xpi.ps1 - Packages the video controller for Firefox (XPI) and Chrome/Edge (ZIP) with optimized manifests
$ErrorActionPreference = "Stop"

# Create a clean dist directory for outputs
$distDir = Join-Path (Get-Location) "dist"
if (!(Test-Path $distDir)) {
    New-Item -ItemType Directory -Path $distDir | Out-Null
}

$xpiPath = Join-Path $distDir "waynes-video-controller.xpi"
$zipPath = Join-Path $distDir "waynes-video-controller.zip"

$originalManifestPath = Join-Path (Get-Location) "manifest.json"
$backupManifestPath = Join-Path (Get-Location) "manifest.json.bak"

# Import compression libraries
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

# Reusable function to package the extension files
function Package-Extension($targetPath) {
    if (Test-Path $targetPath) {
        Remove-Item $targetPath -Force
    }
    
    $zipFile = [System.IO.Compression.ZipFile]::Open($targetPath, "Create")
    try {
        # Recursively get all files, ignoring build scripts, backups, dist directory and git directories
        $files = Get-ChildItem -Recurse -File | Where-Object { 
            $_.FullName -notmatch "build_xpi\.ps1$" -and 
            $_.FullName -notmatch "waynes-video-controller\.user\.js$" -and 
            $_.FullName -notmatch "manifest\.json\.bak$" -and 
            $_.FullName -notmatch "\\dist\\" -and 
            $_.FullName -notmatch "\\dist$" -and 
            $_.FullName -notmatch "\.git" 
        }

        foreach ($file in $files) {
            $relative = Resolve-Path -Relative $file.FullName
            # Normalize: Remove leading '.\' and replace backslashes with forward slashes
            $archiveName = $relative -replace '^\.\\', '' -replace '\\', '/'
            
            # Create ZIP entry
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zipFile, $file.FullName, $archiveName) | Out-Null
        }
    }
    finally {
        if ($null -ne $zipFile) {
            $zipFile.Dispose()
        }
    }
}

try {
    # 1. Back up original manifest.json
    if (Test-Path $backupManifestPath) {
        Remove-Item $backupManifestPath -Force
    }
    Copy-Item $originalManifestPath -Destination $backupManifestPath

    # Load original manifest data
    $manifestJson = Get-Content -Raw -Path $originalManifestPath

    # 2. Package Firefox (XPI) Version
    Write-Host "Configuring manifest for Firefox..."
    $ffManifest = ConvertFrom-Json $manifestJson
    # Firefox V3 prefers scripts array in background, remove service_worker
    $ffManifest.background = [PSCustomObject]@{
        scripts = @("background.js")
    }
    # Save Firefox manifest
    $ffJson = ConvertTo-Json $ffManifest -Depth 10
    Set-Content -Path $originalManifestPath -Value $ffJson
    
    Write-Host "Packaging Firefox Extension..."
    Package-Extension $xpiPath
    Write-Host "Success: Extension packaged into dist/waynes-video-controller.xpi for Firefox!"

    # 3. Package Chrome/Edge (ZIP) Version
    Write-Host "Configuring manifest for Chrome/Edge..."
    $chromeManifest = ConvertFrom-Json $manifestJson
    # Chrome V3 requires service_worker string in background, remove scripts
    $chromeManifest.background = [PSCustomObject]@{
        service_worker = "background.js"
    }
    # Chrome does not support Firefox browser_specific_settings, remove it
    if ($chromeManifest.PSObject.Properties["browser_specific_settings"]) {
        $chromeManifest.PSObject.Properties.Remove("browser_specific_settings")
    }
    # Save Chrome manifest
    $chromeJson = ConvertTo-Json $chromeManifest -Depth 10
    Set-Content -Path $originalManifestPath -Value $chromeJson
    
    Write-Host "Packaging Chrome/Edge Extension..."
    Package-Extension $zipPath
    Write-Host "Success: Extension packaged into dist/waynes-video-controller.zip for Chrome/Edge/Opera!"

}
catch {
    Write-Error "Packaging failed: $_"
}
finally {
    # 4. Restore original manifest.json backup
    if (Test-Path $backupManifestPath) {
        Copy-Item $backupManifestPath -Destination $originalManifestPath -Force
        Remove-Item $backupManifestPath -Force
        Write-Host "Restored original manifest.json."
    }
}
