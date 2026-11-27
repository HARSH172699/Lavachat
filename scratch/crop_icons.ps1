[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\figma_invite_friends.png')
# Crop y from 520 to 610
$rect = New-Object System.Drawing.Rectangle(0, 520, $bmp.Width, 90)
$crop = $bmp.Clone($rect, $bmp.PixelFormat)
$crop.Save('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\scratch\figma_bottom_icons.png')
Write-Host "Saved bottom icons crop"
$bmp.Dispose()
$crop.Dispose()
