[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null

$bmpLive = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\user_live_screen.png')
$bmpFigma = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795200021340_6c259714.png')

# Let's save a side-by-side or crop to inspect
# Crop live popup: y from 650 to 2400
$rectLive = New-Object System.Drawing.Rectangle(0, 650, $bmpLive.Width, ($bmpLive.Height - 650))
$cropLive = $bmpLive.Clone($rectLive, $bmpLive.PixelFormat)
$cropLive.Save('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\scratch\live_popup_cropped.png')

Write-Host "Live popup cropped saved."
$bmpLive.Dispose()
$bmpFigma.Dispose()
$cropLive.Dispose()
