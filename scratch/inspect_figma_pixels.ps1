[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795200021340_6c259714.png')
Write-Host "Figma image width: $($bmp.Width), height: $($bmp.Height)"

# Sample points in Figma image
# 1. Sheet background near top "Room Details"
# 2. Host card background
# 3. User card background
# 4. Sheet background between host card and user card
# Let's sample along a vertical line at x = width / 2
$midX = [int]($bmp.Width / 2)
for ($y = 10; $y -lt $bmp.Height; $y += 30) {
    $c = $bmp.GetPixel($midX, $y)
    Write-Host ("y={0,4}: #{1:X2}{2:X2}{3:X2} (R={1,3}, G={2,3}, B={3,3})" -f $y, $c.R, $c.G, $c.B)
}

$bmp.Dispose()
