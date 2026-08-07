# Forwards Stripe test webhooks to local shop + commission endpoints via the API gateway.
# Requires: Stripe CLI (`stripe`), api-gateway on :8082, artwork + commission + order services.
#
# Usage (from repo root):
#   .\scripts\stripe-listen.ps1
#
# After the CLI prints "Ready! Your webhook signing secret is whsec_..."
# 1. Set STRIPE_WEBHOOK_SECRET=whsec_... in the repo-root .env
# 2. Restart artwork-service and commission-service (secret is read at startup)
# 3. Keep this window open while you pay with a test card

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

if (-not (Get-Command stripe -ErrorAction SilentlyContinue)) {
    Write-Error "Stripe CLI not found. Install from https://stripe.com/docs/stripe-cli then re-run."
}

# Prefer the repo .env secret key. CLI `stripe login` device keys often expire while
# Checkout still works with STRIPE_SECRET_KEY — that yields paid Checkout with no orders.
$envFile = Join-Path $RepoRoot '.env'
if (Test-Path $envFile) {
    $keyLine = Get-Content $envFile | Where-Object { $_ -match '^\s*STRIPE_SECRET_KEY\s*=' } | Select-Object -First 1
    if ($keyLine) {
        $secretKey = ($keyLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
        if ($secretKey) {
            $env:STRIPE_API_KEY = $secretKey
            Write-Host "Using STRIPE_SECRET_KEY from repo-root .env for stripe listen."
        }
    }
}

if (-not $env:STRIPE_API_KEY) {
    Write-Host "No STRIPE_SECRET_KEY in .env — falling back to stripe login credentials."
}

# Fail early when the API key is expired or unauthorized.
$printSecret = & stripe listen --print-secret 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host $printSecret
    Write-Error @"
Stripe CLI cannot print a webhook secret.
Fix: set a valid STRIPE_SECRET_KEY in repo-root .env, or run: stripe login
"@
}

Write-Host ""
Write-Host "Forwarding checkout.session.completed to:"
Write-Host "  http://localhost:8082/api/v1/payments/webhook"
Write-Host "  http://localhost:8082/api/v1/commissions/payments/webhook"
Write-Host ""
Write-Host "When Ready prints a whsec_... secret:"
Write-Host "  1) Put it in repo-root .env as STRIPE_WEBHOOK_SECRET"
Write-Host "  2) Restart artwork-service and commission-service"
Write-Host "  3) Leave this listener running while you Checkout"
Write-Host ""
Write-Host "Note: browser ERR_BLOCKED_BY_CLIENT on r.stripe.com is ad-blocker noise;"
Write-Host "      orders/emails only happen when this webhook forward succeeds."
Write-Host ""

stripe listen `
    --events checkout.session.completed `
    --forward-to localhost:8082/api/v1/payments/webhook,localhost:8082/api/v1/commissions/payments/webhook
