[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp1 = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795199975335_58326129.jpg')
$bmp2 = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\.user_uploaded\media_1795200021340_6c259714.png')

Write-Host "Image 1 size: $($bmp1.Width)x$($bmp1.Height)"
Write-Host "Image 2 size: $($bmp2.Width)x$($bmp2.Height)"

# In Image 2 (Figma), what is the background color of the popup?
# Around "Room Details":
Write-Host "Figma around Room Details (x=100, y=100): " ($bmp2.GetPixel(100, 100))
Write-Host "Figma under Room Details (x=100, y=120): " ($bmp2.GetPixel(100, 120))
Write-Host "Figma card 1 background: " ($bmp2.GetPixel(300, 150))
Write-Host "Figma between card 1 and 'Online room Users': " ($bmp2.GetPixel(100, 240))
Write-Host "Figma 'Online room Users' background: " ($bmp2.GetPixel(100, 260))
Write-Host "Figma search bar background: " ($bmp2.GetPixel(100, 310))
Write-Host "Figma between search bar and user cards: " ($bmp2.GetPixel(100, 350))
Write-Host "Figma user card 1 background: " ($bmp2.GetPixel(300, 400))
Write-Host "Figma gap between user card 1 and 2: " ($bmp2.GetPixel(100, 470))
Write-Host "Figma user card 2 background: " ($bmp2.GetPixel(300, 520))

$bmp1.Dispose()
$bmp2.Dispose()
