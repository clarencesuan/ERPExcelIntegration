$ErrorActionPreference = "Stop"

$manifestPath = Join-Path $env:LOCALAPPDATA "Microsoft\\Office\\16.0\\Wef\\neureo-erp-addin-manifest.xml"

if (Test-Path $manifestPath) {
  Remove-Item -Path $manifestPath -Force
  Write-Host "Removed manifest: $manifestPath"
} else {
  Write-Host "Manifest not found. Nothing to remove."
}
