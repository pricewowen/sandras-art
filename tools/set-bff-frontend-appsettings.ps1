#Requires -Version 5.1
<#
.SYNOPSIS
  Sets HttpOnly BFF App Settings on Sandra Art frontend App Services, then restarts.

.DESCRIPTION
  Run after merge/frontend-into-main lands on develop (Dev) and before/when promoting to main (Prod).
  Requires Azure CLI (`az login`) and Contributor (or equivalent) on the resource group.

  Cloud-dev rule: after adding variables, restart the App Service.
  Only refresh GitHub publish-profile secrets if Azure regenerated the publish profile.

.EXAMPLE
  .\tools\set-bff-frontend-appsettings.ps1 -Environment Dev
  .\tools\set-bff-frontend-appsettings.ps1 -Environment Prod -JwtSecret '<same as auth>' -InternalServiceSecret '<shared>'
#>
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('Dev', 'Prod')]
  [string]$Environment,

  # Prefer Key Vault references in portal for secrets; plaintext accepted for bootstrap.
  [string]$JwtSecret = '',
  [string]$InternalServiceSecret = '',

  [switch]$SkipRestart
)

$ErrorActionPreference = 'Stop'

function Require-Az {
  if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw 'Azure CLI (az) not found. Install Microsoft.AzureCLI, then az login.'
  }
  $account = az account show 2>$null | ConvertFrom-Json
  if (-not $account) {
    throw 'Not logged in. Run: az login'
  }
  Write-Host "Using subscription: $($account.name) ($($account.id))"
}

Require-Az

if ($Environment -eq 'Dev') {
  $rg = 'sandras-art-dev-rg'
  $app = 'sandras-art-dev-frontend'
  $internalApi = 'https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1'
  $authUrl = 'https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net'
} else {
  $rg = 'sandras-art-prod-rg'
  $app = 'sandras-art-prod-frontend'
  # Override if prod hostnames differ — check portal / GitHub var PROD_GATEWAY_API_URL.
  $internalApi = $env:PROD_GATEWAY_API_URL
  if (-not $internalApi) {
    throw 'Set PROD_GATEWAY_API_URL env var to https://<prod-gateway>/api/v1 before running for Prod.'
  }
  $authUrl = $env:PROD_AUTH_SERVICE_URL
  if (-not $authUrl) {
    throw 'Set PROD_AUTH_SERVICE_URL env var to the prod auth App Service base URL (not gateway).'
  }
}

Write-Host "Configuring $app in $rg"
Write-Host "  INTERNAL_API_URL=$internalApi"
Write-Host "  AUTH_SERVICE_URL=$authUrl"

$settings = @(
  "INTERNAL_API_URL=$internalApi"
  "AUTH_SERVICE_URL=$authUrl"
)

if ($JwtSecret) {
  $settings += "JWT_SECRET=$JwtSecret"
  Write-Host '  JWT_SECRET=(provided)'
} else {
  Write-Host '  JWT_SECRET skipped — set in portal (same value as auth-service) if missing.'
}

if ($InternalServiceSecret) {
  $settings += "INTERNAL_SERVICE_SECRET=$InternalServiceSecret"
  Write-Host '  INTERNAL_SERVICE_SECRET=(provided)'
} else {
  Write-Host '  INTERNAL_SERVICE_SECRET skipped — set in portal if Instagram hop needed.'
}

az webapp config appsettings set `
  --resource-group $rg `
  --name $app `
  --settings @settings | Out-Null

Write-Host 'App Settings updated.'

if (-not $SkipRestart) {
  Write-Host "Restarting $app ..."
  az webapp restart --resource-group $rg --name $app
  Write-Host 'Restart requested.'
}

Write-Host ''
Write-Host 'Smoke next:'
if ($Environment -eq 'Dev') {
  Write-Host '  https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net/'
  Write-Host '  https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net/api/auth/session'
  Write-Host '  https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net/api/v1/artworks?size=1'
} else {
  Write-Host '  Open prod frontend /, /api/auth/session, /api/v1/artworks?size=1, /sign-in'
}
Write-Host ''
Write-Host 'GitHub Actions: NEXT_PUBLIC_API_URL=/api/v1 is baked by azure-deploy.yml on develop/main.'
Write-Host 'Keep vars.PROD_GATEWAY_API_URL set (feeds INTERNAL_API_URL at build time for prod).'
