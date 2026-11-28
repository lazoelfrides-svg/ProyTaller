# Genera un APK debug de la app apuntando a la IP configurada en src/app/servicios/api-config.ts
# Uso: clic derecho > Ejecutar con PowerShell  (o: powershell -ExecutionPolicy Bypass -File .\generar-apk.ps1)

$ErrorActionPreference = 'Stop'
$jdk = 'C:\Users\ASUS\android-tools\jdk21\jdk-21.0.13.1+2'
$sdk = 'C:\Users\ASUS\android-sdk'

$env:JAVA_HOME = $jdk
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$env:PATH = "$jdk\bin;$sdk\platform-tools;$env:PATH"

Set-Location $PSScriptRoot

Write-Host '1/3 Compilando la web...'
npm run build

Write-Host '2/3 Copiando la web a Android...'
npx cap sync android

Write-Host '3/3 Compilando el APK...'
Push-Location android
& 'C:\Users\ASUS\android-tools\gradle-8.14.3\bin\gradle.bat' assembleDebug --no-daemon
Pop-Location

$apk = Join-Path $PSScriptRoot 'android\app\build\outputs\apk\debug\app-debug.apk'
if (Test-Path $apk) {
  $destino = Join-Path $PSScriptRoot 'Biblioteca-debug.apk'
  Copy-Item $apk $destino -Force
  Write-Host ''
  Write-Host "APK generado: $apk"
  Write-Host "Copia lista para enviar al telefono: $destino"
} else {
  throw 'No se encontró el APK generado.'
}
