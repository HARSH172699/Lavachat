[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\popup_with_all_160c11.png')
$cSheet = $bmp.GetPixel(500, 700)
$cHost = $bmp.GetPixel(700, 1000)
$cSearch = $bmp.GetPixel(500, 1400)
$cUser1 = $bmp.GetPixel(700, 1600)
$cUser2 = $bmp.GetPixel(700, 1840)

Write-Host ("Sheet bg at (500,700): #{0:X2}{1:X2}{2:X2}" -f $cSheet.R, $cSheet.G, $cSheet.B)
Write-Host ("Host card at (700,1000): #{0:X2}{1:X2}{2:X2}" -f $cHost.R, $cHost.G, $cHost.B)
Write-Host ("Search bar at (500,1400): #{0:X2}{1:X2}{2:X2}" -f $cSearch.R, $cSearch.G, $cSearch.B)
Write-Host ("User card 1 at (700,1600): #{0:X2}{1:X2}{2:X2}" -f $cUser1.R, $cUser1.G, $cUser1.B)
Write-Host ("User card 2 at (700,1840): #{0:X2}{1:X2}{2:X2}" -f $cUser2.R, $cUser2.G, $cUser2.B)
$bmp.Dispose()
