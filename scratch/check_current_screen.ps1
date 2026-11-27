[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\current_user_screen.png')
Write-Host "Width: $($bmp.Width), Height: $($bmp.Height)"

# Check points in the popup
$cSheet = $bmp.GetPixel(500, 700)
$cHost = $bmp.GetPixel(700, 1000)
$cUser1 = $bmp.GetPixel(700, 1600)
Write-Host ("Sheet: #{0:X2}{1:X2}{2:X2}" -f $cSheet.R, $cSheet.G, $cSheet.B)
Write-Host ("Host card: #{0:X2}{1:X2}{2:X2}" -f $cHost.R, $cHost.G, $cHost.B)
Write-Host ("User card: #{0:X2}{1:X2}{2:X2}" -f $cUser1.R, $cUser1.G, $cUser1.B)

# Check points behind the popup (ChatScreen background)
$cChatBg1 = $bmp.GetPixel(100, 300)
$cChatBg2 = $bmp.GetPixel(500, 300)
Write-Host ("ChatScreen bg at (100,300): #{0:X2}{1:X2}{2:X2}" -f $cChatBg1.R, $cChatBg1.G, $cChatBg1.B)
Write-Host ("ChatScreen bg at (500,300): #{0:X2}{1:X2}{2:X2}" -f $cChatBg2.R, $cChatBg2.G, $cChatBg2.B)
$bmp.Dispose()
