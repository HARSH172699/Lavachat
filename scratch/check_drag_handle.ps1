[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\user_live_screen.png')

# Drag handle was at x=540, y around 680 to 720
# Let's inspect along x=540 from y=660 to y=760
for ($y = 660; $y -le 740; $y += 5) {
    $c = $bmp.GetPixel(540, $y)
    Write-Host ("y={0}: #{1:X2}{2:X2}{3:X2}" -f $y, $c.R, $c.G, $c.B)
}
$bmp.Dispose()
