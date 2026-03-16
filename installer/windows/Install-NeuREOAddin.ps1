param(
  [string]$ManifestPath = ".\\manifest.xml",
  [string]$AddinName = "NeuREO ERP Add-in"
)

$ErrorActionPreference = "Stop"

function Ensure-OfficeSideloadFolder {
  $folder = Join-Path $env:LOCALAPPDATA "Microsoft\\Office\\16.0\\Wef"
  if (-not (Test-Path $folder)) {
    New-Item -Path $folder -ItemType Directory -Force | Out-Null
  }
  return $folder
}

if (-not (Test-Path $ManifestPath)) {
  throw "Manifest file not found at path: $ManifestPath"
}

$targetFolder = Ensure-OfficeSideloadFolder
$targetManifest = Join-Path $targetFolder "neureo-erp-addin-manifest.xml"
Copy-Item -Path $ManifestPath -Destination $targetManifest -Force

Write-Host "Installed $AddinName manifest to: $targetManifest"
Write-Host "Next steps:"
Write-Host "1) Close all Excel instances"
Write-Host "2) Open Excel and verify ribbon tab 'NeuREO ERP'"
Write-Host "3) If not visible, clear Office cache and reopen Excel"
