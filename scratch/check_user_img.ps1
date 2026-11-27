[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795201222995_7574fa0d.jpg')
Write-Host "Width: $($bmp.Width), Height: $($bmp.Height)"
$c1 = $bmp.GetPixel(250, 150)
$c2 = $bmp.GetPixel(250, 300)
$c3 = $bmp.GetPixel(250, 600)
Write-Host ("Point (250,150) bg: #{0:X2}{1:X2}{2:X2}" -f $c1.R, $c1.G, $c1.B)
Write-Host ("Point (250,300) host card: #{0:X2}{1:X2}{2:X2}" -f $c2.R, $c2.G, $c2.B)
Write-Host ("Point (250,600) user card: #{0:X2}{1:X2}{2:X2}" -f $c3.R, $c3.G, $c3.B)
$bmp.Dispose()
