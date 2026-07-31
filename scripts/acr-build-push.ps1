#Requires -Version 5.1
<#
.SYNOPSIS
  Build and push all Sandra Armstrong images to Azure Container Registry.

.EXAMPLE
  .\scripts\acr-build-push.ps1 -AcrName sandrasartdevacr -Tag v1
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$AcrName,

  [string]$Tag = "latest",

  [string]$GatewayPublicApiUrl = ""
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $root

Write-Host "Resolving ACR login server for $AcrName..."
$login = az acr show -n $AcrName --query loginServer -o tsv
if (-not $login) { throw "Could not resolve ACR login server for $AcrName" }

Write-Host "Logging in to $login..."
az acr login -n $AcrName | Out-Null

$images = @(
  @{ Name = "sandras-art-gateway";    File = "apps/api-gateway/Dockerfile";      Context = "." },
  @{ Name = "sandras-art-auth";       File = "apps/auth-service/Dockerfile";     Context = "." },
  @{ Name = "sandras-art-artwork";    File = "apps/artwork-service/Dockerfile";  Context = "." },
  @{ Name = "sandras-art-commission"; File = "apps/commission-service/Dockerfile"; Context = "." },
  @{ Name = "sandras-art-order";      File = "apps/order-service/Dockerfile";    Context = "." }
)

foreach ($img in $images) {
  $ref = "$login/$($img.Name):$Tag"
  Write-Host "`n=== Building $ref ==="
  docker build -f $img.File -t $ref $img.Context
  if ($LASTEXITCODE -ne 0) { throw "docker build failed for $($img.Name)" }
  Write-Host "=== Pushing $ref ==="
  docker push $ref
  if ($LASTEXITCODE -ne 0) { throw "docker push failed for $($img.Name)" }
}

$feRef = "$login/sandras-art-frontend:$Tag"
$feArgs = @("build", "-f", "apps/frontend/Dockerfile", "-t", $feRef)
if ($GatewayPublicApiUrl) {
  $feArgs += @("--build-arg", "NEXT_PUBLIC_API_URL=$GatewayPublicApiUrl")
}
$feArgs += "apps/frontend"
Write-Host "`n=== Building $feRef ==="
& docker @feArgs
if ($LASTEXITCODE -ne 0) { throw "docker build failed for frontend" }
Write-Host "=== Pushing $feRef ==="
docker push $feRef
if ($LASTEXITCODE -ne 0) { throw "docker push failed for frontend" }

Write-Host "`nDone. Replace ACR_LOGIN_SERVER=$login and TAG=$Tag in deploy/k8s/*.yaml"
