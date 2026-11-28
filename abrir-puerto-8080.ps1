# Ejecutar como Administrador para permitir que el telefono llegue al backend.
$rule = Get-NetFirewallRule -DisplayName "Biblioteca API 8080" -ErrorAction SilentlyContinue
if (-not $rule) {
  New-NetFirewallRule -DisplayName "Biblioteca API 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow -Profile Any | Out-Null
  Write-Host "Regla creada: puerto 8080 abierto para la red local."
} else {
  Write-Host "La regla ya existe."
}
