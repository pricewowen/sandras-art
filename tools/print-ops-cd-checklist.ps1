#Requires -Version 5.1
<#
.SYNOPSIS
  Prints the exact ops steps for artwork publish-profile CD and Playwright Actions config.

.DESCRIPTION
  Azure CLI and gh are not required. Copy/paste checklist for the remaining CI/CD blockers
  after the frontend BFF and Playwright code fixes landed.
#>

Write-Host @'
=== 1. Artwork prod deploy (invalid publish profile) ===

Portal → App Service sandras-art-prod-artwork
  - Overview: Started (restart if SCM was dead)
  - Configuration → General settings: SCM Basic Auth Publishing Credentials = On
  - Download publish profile (production slot; workflow has no slot-name)

GitHub → Settings → Secrets and variables → Actions
  - Update secret AZURE_WEBAPP_PUBLISH_PROFILE_PROD_ARTWORK with the FULL XML
  - Confirm XML site name contains sandras-art-prod-artwork (not -dev- or another service)

Actions → failed Deploy Artwork Service job → Re-run failed jobs

=== 2. Playwright Actions config ===

Variables:
  - PROD_GATEWAY_API_URL = https://<prod-gateway-host>/api/v1
    (required; Playwright workflow fails closed if empty)

Secrets:
  - E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD = real ADMIN account
    (e2e-crudSA expects 403 on /admin/users — not SUPER_ADMIN)
  - Optional: JWT_SECRET (same as auth), INTERNAL_SERVICE_SECRET, PROD_AUTH_SERVICE_URL

Then re-run workflow "Playwright Tests" on main (apps/frontend/** paths).

=== 3. Account-status 401 fix (orders/commissions) ===

Use tools/set-account-status-appsettings.ps1 after az login, e.g.:

  .\tools\set-account-status-appsettings.ps1 -Environment Prod `
    -AuthBaseUrl 'https://<prod-auth-host>.azurewebsites.net' `
    -JwtSecret '<same as auth>' `
    -InternalServiceSecret '<same as auth>' `
    -IncludeArtwork

Or set in portal on sandras-art-prod-order and sandras-art-prod-commission:
  AUTH_ACCOUNT_STATUS_URL = https://<prod-auth-host>/api/v1/auth/internal/account-status
  JWT_SECRET + INTERNAL_SERVICE_SECRET = same as auth
  Then restart both App Services.
'@
