# Abre Remotion Studio con el video N del lote (1 a 10). Uso:  .\preview.ps1 3
param([int]$n = 1)
Set-Location $PSScriptRoot
if ($n -lt 1 -or $n -gt 10) { Write-Host "Elige un número de 1 a 10"; exit 1 }
if (-not (Test-Path node_modules)) { Write-Host "Primera vez: instalando dependencias (un par de minutos)..."; npm install }
$f = "videos/{0:00}.tsx" -f $n
Write-Host "Abriendo $f en http://localhost:3000 (Ctrl+C para cerrar)"
npx remotion studio $f --port 3000
