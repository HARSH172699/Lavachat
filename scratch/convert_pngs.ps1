Add-Type -AssemblyName System.Drawing

function Convert-ToRealPng([string]$filePath) {
    $img = [System.Drawing.Image]::FromFile($filePath)
    $tempPath = $filePath + '.tmp.png'
    $img.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $img.Dispose()
    Remove-Item -Force $filePath
    Move-Item -Force $tempPath $filePath
    Write-Host "Converted $filePath to real PNG"
}

$bg = (Resolve-Path "src/assets/chat_room/bg_room.png").Path
Convert-ToRealPng $bg

$emoji = (Resolve-Path "src/assets/chat_room/icon_emoji_yellow.png").Path
Convert-ToRealPng $emoji

if (Test-Path "src/assets/upi_logo.png") {
    Remove-Item -Force "src/assets/upi_logo.png"
    Write-Host "Removed corrupt upi_logo.png"
}
