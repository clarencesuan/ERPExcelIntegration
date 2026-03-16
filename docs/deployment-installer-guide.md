# NeuREO ERP Excel Add-in Deployment and Installer Guide

This guide explains the path from deployment to an installable Windows executable named `neureo-erp-addin-installer.exe`.

## A) Deploy the services

1. Deploy backend API (`backend/src/server.ts`) to your hosting target (App Service/K8s/VM).
2. Configure SSO integration in backend auth routes (`/api/auth/connect`, `/api/auth/refresh`) and RBAC policy in middleware.
3. Deploy task pane web assets (Office add-in frontend bundle) to HTTPS domain (example: `https://addin.neureo.com`).
4. Set CORS allow-list to frontend domain and Excel web origins.
5. Store client secrets in a secure vault (never in frontend code).

## B) Update the manifest for deployed URLs

Update these values in `office-addin/manifest.xml`:
- `IconUrl`, `HighResolutionIconUrl`
- `SourceLocation`
- `AppDomains`
- `Commands.Url`
- `Taskpane.Url`

Example production domains:
- Frontend: `https://addin.neureo.com`
- Backend: `https://api.neureo.com`

## C) Validate manifest

Run:

```bash
python - <<'PY'
import xml.etree.ElementTree as ET
ET.parse('office-addin/manifest.xml')
print('manifest xml ok')
PY
```

## D) Generate `neureo-erp-addin-installer.exe`

### Option 1 (Quick): PS2EXE-based installer (provided in this repo)

Files:
- `installer/windows/Install-NeuREOAddin.ps1`
- `installer/windows/build-exe.ps1`

Steps on a Windows build machine:

1. Copy the final `manifest.xml` next to `Install-NeuREOAddin.ps1`.
2. Open PowerShell as current user.
3. Run:

```powershell
cd installer\windows
.\build-exe.ps1
```

4. Output generated:
- `installer/windows/neureo-erp-addin-installer.exe`

What this EXE does:
- Copies manifest into user sideload folder: `%LOCALAPPDATA%\Microsoft\Office\16.0\Wef\neureo-erp-addin-manifest.xml`

### Option 2 (Enterprise packaging): Intune/SCCM via Win32 app

1. Wrap `neureo-erp-addin-installer.exe` as Win32 package using Microsoft Win32 Content Prep Tool.
2. Configure install command:
   - `neureo-erp-addin-installer.exe`
3. Configure uninstall command:
   - `powershell.exe -ExecutionPolicy Bypass -File Uninstall-NeuREOAddin.ps1`
4. Assign to user/device groups in Intune.

## E) Install and verify on user machine

1. Run `neureo-erp-addin-installer.exe`.
2. Close all Excel windows.
3. Open Excel and verify **NeuREO ERP** ribbon tab appears.
4. Click **Connect** and complete SSO.
5. Click **Load Template** and verify endpoint-driven columns are generated.

## F) Production recommendation for large rollout

For enterprise managed rollout, prefer **Centralized Deployment** through Microsoft 365 Admin Center (Integrated Apps) with the final manifest URL. Keep the EXE path mainly for controlled pilot groups or offline desktop distribution scenarios.
