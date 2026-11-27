[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmpFigma = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795200021340_6c259714.png')
$bmpLive = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\user_live_screen.png')

Write-Host "Figma total pixels:"
# Sample 10 points inside Card 1 (Host card) in Figma
for ($x = 100; $x -le 300; $x += 50) {
    for ($y = 140; $y -le 180; $y += 20) {
        $c = $bmpFigma.GetPixel($x, $y)
        Write-Host ("Figma card at ($x, $y): #{0:X2}{1:X2}{2:X2}" -f $c.R, $c.G, $c.B)
    }
}

# Sample 10 points inside Card 1 in Live
for ($x = 300; $x -le 700; $x += 100) {
    for ($y = 950; $y -le 1050; $y += 50) {
        $c = $bmpLive.GetPixel($x, $y)
        Write-Host ("Live card at ($x, $y): #{0:X2}{1:X2}{2:X2}" -f $c.R, $c.G, $c.B)
    }
}

$bmpFigma.Dispose()
$bmpLive.Dispose()
