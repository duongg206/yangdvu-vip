param(
  [string]$WorkerUrl = "https://yangdvu-vip.nnguynn0909.workers.dev",
  [string]$AdminPassword = "",
  [string]$PublicIp = "",
  [int]$Port = 443,
  [switch]$OpenFirewall
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $RepoRoot

if ($OpenFirewall) {
  $ruleName = "YangDvu MITM $Port"
  $existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
  if (-not $existing) {
    New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort $Port -Action Allow | Out-Null
    Write-Host "[OK] Added Windows Firewall inbound rule TCP $Port" -ForegroundColor Green
  } else {
    Write-Host "[OK] Firewall rule '$ruleName' already exists" -ForegroundColor Green
  }
}

if (-not (Test-Path "dist/mitm/server.js")) {
  npm run build
}

$argsList = @("dist/mitm/server.js", "--port", "$Port", "--worker", $WorkerUrl)
if ($AdminPassword) {
  $argsList += @("--sync", "--password", $AdminPassword)
  if ($PublicIp) {
    $argsList += @("--ip", $PublicIp)
  }
}

Write-Host "Starting YangDvu Direct MITM Server on TCP $Port..." -ForegroundColor Cyan
node @argsList
