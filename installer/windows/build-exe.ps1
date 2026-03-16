param(
  [string]$SourceScript = ".\\Install-NeuREOAddin.ps1",
  [string]$OutputExe = ".\\neureo-erp-addin-installer.exe"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Module -ListAvailable -Name ps2exe)) {
  Write-Host "Installing ps2exe module for current user..."
  Install-Module -Name ps2exe -Scope CurrentUser -Force
}

Import-Module ps2exe -Force

Invoke-PS2EXE -inputFile $SourceScript -outputFile $OutputExe -title "NeuREO ERP Add-in Installer" -description "Installs NeuREO ERP Excel add-in manifest for current user"
Write-Host "Generated installer: $OutputExe"
