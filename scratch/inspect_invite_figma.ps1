[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\figma_invite_friends.png')
Write-Host "Width: $($bmp.Width), Height: $($bmp.Height)"
$midX = [int]($bmp.Width / 2)
for ($y = 20; $y -lt $bmp.Height; $y += 40) {
    $c = $bmp.GetPixel($midX, $y)
    Write-Host ("y={0,4}: #{1:X2}{2:X2}{3:X2}" -f $y, $c.R, $c.G, $c.B)
}
$bmp.Dispose()
