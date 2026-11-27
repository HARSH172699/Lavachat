[Reflection.Assembly]::LoadWithPartialName('System.Drawing') | Out-Null
$bmp = New-Object System.Drawing.Bitmap('C:\Users\shuka\.gemini\antigravity\brain\ebacc236-916e-4218-9d43-07e9850c62ed\figma_invite_friends.png')

# In figma_invite_friends.png:
# y=540.75, height=45.5
# 4 icons with gap 44
$y = 541
$h = 45
$w = 45
# Let's find centers:
# icon 1: x around 30 to 75
# icon 2: x around 120 to 165
# icon 3: x around 209 to 254
# icon 4: x around 298 to 343

$crop1 = $bmp.Clone((New-Object System.Drawing.Rectangle(30, $y, $w, $h)), $bmp.PixelFormat)
$crop1.Save('src\assets\chat_room\share_social_1.png')

$crop2 = $bmp.Clone((New-Object System.Drawing.Rectangle(120, $y, $w, $h)), $bmp.PixelFormat)
$crop2.Save('src\assets\chat_room\share_social_2.png')

$crop3 = $bmp.Clone((New-Object System.Drawing.Rectangle(209, $y, $w, $h)), $bmp.PixelFormat)
$crop3.Save('src\assets\chat_room\share_social_3.png')

$crop4 = $bmp.Clone((New-Object System.Drawing.Rectangle(298, $y, $w, $h)), $bmp.PixelFormat)
$crop4.Save('src\assets\chat_room\share_social_4.png')

Write-Host "4 social share icons extracted successfully!"
$bmp.Dispose()
$crop1.Dispose()
$crop2.Dispose()
$crop3.Dispose()
$crop4.Dispose()
