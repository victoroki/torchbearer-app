Add-Type -AssemblyName System.Drawing
$assets = @('icon.png', 'adaptive-icon.png', 'favicon.png', 'splash.png')
$assetsDir = "assets"

foreach ($asset in $assets) {
    $path = Join-Path $assetsDir $asset
    if (Test-Path $path) {
        Write-Host "Converting $path to true PNG..."
        $img = [System.Drawing.Image]::FromFile($path)
        # Create a copy so we can overwrite the original file
        $bmp = New-Object System.Drawing.Bitmap($img)
        $img.Dispose()
        $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
    }
}

$ignorePath = ".gitignore"
$ignoreContent = "`n.expo/"
if (Test-Path $ignorePath) {
    if ((Get-Content $ignorePath) -notcontains ".expo/") {
        Add-Content -Path $ignorePath -Value $ignoreContent
        Write-Host "Updated .gitignore"
    }
}
