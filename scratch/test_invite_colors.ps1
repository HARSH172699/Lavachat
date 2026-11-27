[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\invite_popup_opened.png')

# Sheet bg at top
$cSheet = $bmp.GetPixel(500, 650)
# Search box bg
$cSearch = $bmp.GetPixel(500, 800)
# Friend Card 1 bg
$cCard1 = $bmp.GetPixel(500, 1000)
# Friend Card 2 bg
$cCard2 = $bmp.GetPixel(500, 1240)
# Invite button
$cBtn = $bmp.GetPixel(850, 1025)
# Bottom social row
$cSocial = $bmp.GetPixel(500, 2200)

Write-Host ("Sheet bg: #{0:X2}{1:X2}{2:X2}" -f $cSheet.R, $cSheet.G, $cSheet.B)
Write-Host ("Search box: #{0:X2}{1:X2}{2:X2}" -f $cSearch.R, $cSearch.G, $cSearch.B)
Write-Host ("Card 1 bg: #{0:X2}{1:X2}{2:X2}" -f $cCard1.R, $cCard1.G, $cCard1.B)
Write-Host ("Card 2 bg: #{0:X2}{1:X2}{2:X2}" -f $cCard2.R, $cCard2.G, $cCard2.B)
Write-Host ("Invite btn: #{0:X2}{1:X2}{2:X2}" -f $cBtn.R, $cBtn.G, $cBtn.B)
Write-Host ("Social row: #{0:X2}{1:X2}{2:X2}" -f $cSocial.R, $cSocial.G, $cSocial.B)

$bmp.Dispose()
