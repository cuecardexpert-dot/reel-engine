# Keeps the Reel Engine running in the background (started hidden by scripts/engine-ctl.mjs and at Windows sign-in).
# If the engine process itself ever dies, it is started again after 10 s. "npm run engine:stop" ends the loop.
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$logs = Join-Path $root 'logs\app'
New-Item -ItemType Directory -Force $logs | Out-Null
while ($true) {
  if (Test-Path (Join-Path $logs 'stop')) { break }
  & node scripts/start-app.mjs *>> (Join-Path $logs 'engine.out.log')
  if ($LASTEXITCODE -eq 3) { break }   # another copy is already running
  if (Test-Path (Join-Path $logs 'stop')) { break }
  Start-Sleep -Seconds 10
}
