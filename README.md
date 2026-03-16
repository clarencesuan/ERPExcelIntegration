# NeuREO ERP Excel Add-in Prototype

This repository contains a metadata-driven prototype for an enterprise Microsoft Excel add-in that is functionally similar to Oracle ADFDI, but built on modern Office Add-in technology.

## 1) Recommended Architecture (Metadata-Driven)

### Why this architecture
A **metadata-driven Office Add-in + secure backend** is the best fit for dynamic ERP templates where Excel columns, validations, and payload mappings must change by endpoint URL.

### Logical components
1. **Excel Add-in Frontend (Office.js + React + TypeScript)**
   - Ribbon commands (Connect, Load Template, Refresh Metadata, Validate, Submit, Settings, Help)
   - Task pane UX for endpoint selection, validation summary, and submission status
   - Excel table generation from endpoint metadata
   - Cell-level highlighting of validation issues

2. **Identity + API Gateway Backend (Node.js/TypeScript)**
   - SSO token exchange and refresh (front-end never stores secrets)
   - RBAC enforcement for endpoint access and actions
   - Secure proxy for ERP API calls
   - Audit logging and request correlation

3. **Metadata Registry Service**
   - Stores endpoint definitions (fields, labels, rules, mapping)
   - Provides schema to add-in for dynamic table generation and validation
   - Supports modules like AP invoices, journals, suppliers, items, POs

4. **ERP REST APIs**
   - Final system of record
   - Submission target for transformed payloads

### End-to-end flow
1. User clicks **Connect** in ribbon.
2. Add-in obtains identity token using SSO, exchanges via backend for ERP-scoped access token.
3. User chooses endpoint URL / template.
4. Add-in requests endpoint metadata from metadata service.
5. Add-in dynamically creates worksheet table columns from metadata.
6. User enters or pastes data.
7. Add-in validates rows against metadata-defined rules.
8. On submit, add-in maps each row using metadata mapping and sends to backend.
9. Backend submits to ERP and returns row-level results.
10. Add-in writes Status / Message / ERP Reference No back to Excel.

## 2) Is Office Add-in the best equivalent to Oracle ADFDI?

**Yes**, for modern enterprise rollout.

### Office Add-in (recommended)
- Cross-platform (Windows, Mac, Web)
- Central deployment via Microsoft 365 admin center
- Web tech stack (React/TypeScript) improves maintainability
- Better CI/CD and versioning model
- Works with modern identity patterns (MSAL + OAuth/OIDC)

### VSTO (not preferred for this use case)
- Windows desktop only
- Heavy client-side deployment and update management
- Tighter coupling to Office desktop and .NET client footprint
- Less suitable for cloud-first, multi-platform enterprise support

## 3) Technical stack recommendation

- **Frontend:** Office.js, React, TypeScript, Fluent UI, MSAL browser
- **Backend/API proxy:** Node.js, Express, TypeScript
- **Metadata registry:** PostgreSQL or Cosmos DB + REST service
- **Validation:** AJV / JSON Schema + custom rule engine for ERP-specific constraints
- **Security:** OAuth2/OIDC, short-lived JWT, refresh token rotation, managed secrets in Key Vault
- **Ops:** Docker + Kubernetes/App Service, Application Insights, centralized logging

## 4) Project folder structure

```text
.
├── README.md
├── docs/
│   ├── deployment-installer-guide.md
│   └── implementation-plan.md
├── office-addin/
│   ├── manifest.xml
│   └── src/
│       ├── auth/
│       │   └── sso.ts
│       ├── commands/
│       │   └── commands.ts
│       ├── excel/
│       │   ├── tableGenerator.ts
│       │   ├── validation.ts
│       │   └── rowMapper.ts
│       ├── services/
│       │   ├── metadataService.ts
│       │   └── submissionService.ts
│       ├── taskpane/
│       │   └── App.tsx
│       └── types/
│           └── metadata.ts
└── backend/
    ├── metadata/
    │   └── registry.sample.json
    └── src/
        ├── middleware/
        │   └── authz.ts
        ├── routes/
        │   ├── auth.ts
        │   ├── metadata.ts
        │   └── submit.ts
        ├── services/
        │   ├── metadataRegistry.ts
        │   └── erpProxy.ts
        └── server.ts
```

## 5) Deployment/install approach

1. Host add-in web assets in trusted HTTPS domain.
2. Configure `manifest.xml` with that domain and ribbon commands.
3. Publish add-in via:
   - Microsoft 365 Admin Center (centralized deployment), or
   - AppSource (if needed externally).
4. Deploy backend + metadata service in secure environment (DEV/UAT/PROD).
5. Configure Entra ID app registrations and SSO trust.
6. Use environment-based config and secret managers.
7. For Windows pilot/offline distribution, generate `neureo-erp-addin-installer.exe` using the scripts in `installer/windows`.

See full operational steps in `docs/deployment-installer-guide.md`.

## 6) Security considerations

- Never embed client secrets in Office add-in frontend.
- Use On-Behalf-Of or token exchange at backend.
- Enforce RBAC per endpoint and action (load/validate/submit).
- Encrypt tokens at rest server-side; keep browser tokens short-lived.
- Add audit trail: who submitted what endpoint, when, and result.
- Validate and sanitize payloads server-side before ERP submission.
- Use HTTPS only and strict CORS allow-list.

## 7) Initial prototype highlights

- Ribbon tab: **NeuREO ERP** with required commands.
- Dynamic endpoint metadata retrieval.
- Excel table auto-generation from metadata.
- Schema-based row validation and cell highlighting.
- Metadata-driven row-to-payload transformation.
- Row-level submission result write-back to Excel.
- Sample registry includes 2 endpoints:
  - AP Invoice Upload
  - Journal Upload

See implementation details in `docs/implementation-plan.md` and code under `office-addin/` and `backend/`.
