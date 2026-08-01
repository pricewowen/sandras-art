#Requires -Version 5.1
<#
.SYNOPSIS
  Sets AUTH_ACCOUNT_STATUS_URL (and optional shared secrets) on order/commission/artwork App Services.

.DESCRIPTION
  Fixes customer /orders/my and /commissions/my 401 when account-status is DenyAll or pointed at the gateway.
  AUTH_ACCOUNT_STATUS_URL must be the auth App Service host (not gateway):
    https://<auth-host>/api/v1/auth/internal/account-status

  Requires Azure CLI (`az login`) and Contributor on the resource group.

.EXAMPLE
  .\tools\set-account-status-appsettings.ps1 -Environment Dev `
    -AuthBaseUrl 'https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net'

.EXAMPLE
  .\tools\set-account-status-appsettings.ps1 -Environment Prod `
    -AuthBaseUrl 'https://sandras-art-prod-auth-XXXX.canadacentral-01.azurewebsites.net' `
    -JwtSecret '<same as auth>' -InternalServiceSecret '<same as auth>'
#>
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('Dev', 'Prod')]
  [string]$Environment,

  # Auth App Service base URL only (no /api/v1). Required.
  [Parameter(Mandatory = $true)]
  [string]$AuthBaseUrl,

  [string]$JwtSecret = '',
  [string]$InternalServiceSecret = '',

  [switch]$SkipRestart,
  # Also set artwork-service (same checker pattern).
  [switch]$IncludeArtwork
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

$authBase = $AuthBaseUrl.TrimEnd('/')
if ($authBase -match '/api/v1') {
  throw 'AuthBaseUrl must be the auth App Service origin only (no /api/v1 path).'
}
$statusUrl = "$authBase/api/v1/auth/internal/account-status"

if ($Environment -eq 'Dev') {
  $rg = 'sandras-art-dev-rg'
  $apps = @('sandras-art-dev-order', 'sandras-art-dev-commission')
  if ($IncludeArtwork) { $apps += 'sandras-art-dev-artwork' }
} else {
  $rg = 'sandras-art-prod-rg'
  $apps = @('sandras-art-prod-order', 'sandras-art-prod-commission')
  if ($IncludeArtwork) { $apps += 'sandras-art-prod-artwork' }
}

Write-Host "AUTH_ACCOUNT_STATUS_URL=$statusUrl"
Write-Host "Resource group: $rg"
Write-Host "Apps: $($apps -join ', ')"

foreach ($app in $apps) {
  $settings = @(
    "AUTH_ACCOUNT_STATUS_URL=$statusUrl"
  )
  if ($JwtSecret) {
    $settings += "JWT_SECRET=$JwtSecret"
  }
  if ($InternalServiceSecret) {
    $settings += "INTERNAL_SERVICE_SECRET=$InternalServiceSecret"
  }

  Write-Host "Updating $app ..."
  az webapp config appsettings set `
    --resource-group $rg `
    --name $app `
    --settings @settings | Out-Null

  if (-not $SkipRestart) {
    Write-Host "  Restarting $app ..."
    az webapp restart --resource-group $rg --name $app | Out-Null
  }
}

Write-Host ''
Write-Host 'Done. Smoke as a signed-in customer:'
Write-Host '  GET /api/v1/orders/my and /api/v1/commissions/my should be 200 (not 401).'
Write-Host '  Session cookie must not clear on those calls.'
Write-Host ''
Write-Host 'If JWT_SECRET / INTERNAL_SERVICE_SECRET were skipped, copy them from auth App Settings in the portal.'
