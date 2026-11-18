# Arma dist/<plugin>-<versión>.zip para subir en Plugins → Añadir nuevo → Subir plugin.
# Deja afuera las pruebas: no tienen que quedar en el servidor.
#   pwsh plugins/empaquetar.ps1    (Capital Cultural – Programación, con espacios y formularios)
param([string] $Plugin = 'capital-cultural-programacion')
$ErrorActionPreference = 'Stop'
$src     = Join-Path $PSScriptRoot $Plugin
$main    = Join-Path $src "$Plugin.php"
$version = (Select-String -Path $main -Pattern 'Version:\s*([\d.]+)').Matches[0].Groups[1].Value
$dist    = Join-Path $PSScriptRoot '../dist'
$tmp     = Join-Path ([IO.Path]::GetTempPath()) "$Plugin-$version"
$zip     = Join-Path $dist "$Plugin-$version.zip"

if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Force $tmp, $dist | Out-Null
Copy-Item $src -Destination $tmp -Recurse
Get-ChildItem (Join-Path $tmp $Plugin) -Recurse -Directory -Filter 'tests' | Remove-Item -Recurse -Force
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path (Join-Path $tmp $Plugin) -DestinationPath $zip
Remove-Item $tmp -Recurse -Force
Write-Output "Listo: $zip"
