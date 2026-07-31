# Run RandomChat on Android emulator (fixes Cyrillic path + Java)
$projectRoot = Split-Path $PSScriptRoot -Parent

subst R: /d 2>$null | Out-Null
subst R: $projectRoot | Out-Null

$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"

Set-Location "R:\mobile"

Write-Host "Starting Android emulator if needed..." -ForegroundColor Cyan
$devices = flutter devices 2>&1 | Out-String
if ($devices -notmatch "emulator-\d+") {
    flutter emulators --launch Medium_Phone_API_36.0
    Start-Sleep -Seconds 25
}

flutter run -d emulator-5554
