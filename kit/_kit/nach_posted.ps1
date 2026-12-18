# Verschiebt eingeplante Beitraege von output\ nach posted\.
# "Eingeplant" = in overview.md gibt es eine Zeile "| Datum | <slug> | geplant ... |" (schreibt der Einplan-Skill).
# Doppelklick auf nach_posted.bat genuegt. Mit -Probe nur anzeigen, nichts verschieben.
param([switch]$Probe)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot          # ...\insta
$out = Join-Path $root 'output'; $posted = Join-Path $root 'posted'; $ov = Join-Path $root 'overview.md'
if (-not (Test-Path $out) -or -not (Test-Path $ov)) { Write-Host "output oder overview.md nicht gefunden ($root)"; exit 1 }
New-Item -ItemType Directory -Force -Path $posted | Out-Null

$geplant = @{}
foreach ($z in Get-Content -LiteralPath $ov -Encoding UTF8) {
  $s = $z -split '\|' | ForEach-Object { $_.Trim() }
  if ($s.Count -ge 4 -and $s[2] -match '^\d{4}-\d{2}-\d{2}-[\w-]+$' -and $s[3] -match '^geplant') { $geplant[$s[2]] = $s[3] }
}

$verschoben = 0; $gesperrt = @()
foreach ($d in Get-ChildItem -LiteralPath $out -Directory) {
  $slug = $d.Name -replace '-(reel|carousel)$', ''
  if (-not $geplant.ContainsKey($slug)) { Write-Host ("bleibt   {0}" -f $d.Name); continue }
  Write-Host ("posted   {0}   ({1})" -f $d.Name, $geplant[$slug])
  if ($Probe) { continue }
  $ziel = Join-Path $posted $d.Name
  New-Item -ItemType Directory -Force -Path $ziel | Out-Null
  foreach ($f in Get-ChildItem -LiteralPath $d.FullName -Force) {
    try { Move-Item -LiteralPath $f.FullName -Destination (Join-Path $ziel $f.Name) -Force }
    catch { $gesperrt += $f.FullName }
  }
  if (-not (Get-ChildItem -LiteralPath $d.FullName -Force)) { Remove-Item -LiteralPath $d.FullName } 
  $verschoben++
}
Write-Host ""
Write-Host ("{0} Ordner nach posted verschoben." -f $verschoben)
if ($gesperrt.Count) { Write-Host "Nicht verschoben (Datei offen? Player/Vorschau schliessen und nochmal starten):"; $gesperrt | ForEach-Object { Write-Host "  $_" } }
