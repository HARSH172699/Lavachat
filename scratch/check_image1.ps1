[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp1 = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795199975335_58326129.jpg')

Write-Host "--- USER'S FIRST IMAGE (Image 1: what was created) ---"
# Check sheet bg at top
$cTop = $bmp1.GetPixel(250, 350)
$cTitle = $bmp1.GetPixel(250, 390)
$cHost = $bmp1.GetPixel(250, 480)
$cUser = $bmp1.GetPixel(250, 800)
$cGap = $bmp1.GetPixel(50, 600)

Write-Host ("Top sheet bg: #{0:X2}{1:X2}{2:X2} (R={0}, G={1}, B={2})" -f $cTop.R, $cTop.G, $cTop.B)
Write-Host ("Title bg: #{0:X2}{1:X2}{2:X2} (R={0}, G={1}, B={2})" -f $cTitle.R, $cTitle.G, $cTitle.B)
Write-Host ("Host card: #{0:X2}{1:X2}{2:X2} (R={0}, G={1}, B={2})" -f $cHost.R, $cHost.G, $cHost.B)
Write-Host ("User card: #{0:X2}{1:X2}{2:X2} (R={0}, G={1}, B={2})" -f $cUser.R, $cUser.G, $cUser.B)
Write-Host ("Gap bg: #{0:X2}{1:X2}{2:X2} (R={0}, G={1}, B={2})" -f $cGap.R, $cGap.G, $cGap.B)

$bmp1.Dispose()
