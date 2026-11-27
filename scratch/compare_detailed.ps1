[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmpLive = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\user_live_screen.png')
$bmpFigma = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795200021340_6c259714.png')

Write-Host "--- FIGMA PIXELS ---"
Write-Host "Top-left area (x=50, y=70): " ($bmpFigma.GetPixel(50, 70))
Write-Host "Top-center (x=196, y=70): " ($bmpFigma.GetPixel(196, 70))
Write-Host "Behind title (x=196, y=100): " ($bmpFigma.GetPixel(196, 100))
Write-Host "Card 1 (Host) (x=196, y=160): " ($bmpFigma.GetPixel(196, 160))
Write-Host "Card 2 (User) (x=196, y=400): " ($bmpFigma.GetPixel(196, 400))
Write-Host "Sheet bg between cards (x=30, y=340): " ($bmpFigma.GetPixel(30, 340))

Write-Host "--- LIVE SCREEN PIXELS ---"
Write-Host "Sheet bg behind title (x=540, y=770): " ($bmpLive.GetPixel(540, 770))
Write-Host "Sheet bg top left (x=100, y=700): " ($bmpLive.GetPixel(100, 700))
Write-Host "Card 1 (Host) (x=540, y=1000): " ($bmpLive.GetPixel(540, 1000))
Write-Host "Card 2 (User) (x=540, y=1600): " ($bmpLive.GetPixel(540, 1600))
Write-Host "Sheet bg between cards (x=30, y=1250): " ($bmpLive.GetPixel(30, 1250))

$bmpLive.Dispose()
$bmpFigma.Dispose()
