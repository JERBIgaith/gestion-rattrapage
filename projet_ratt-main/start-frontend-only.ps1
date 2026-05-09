# Frontend Only Startup Script
# Use this if backend is already running

$frontendPath = "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Frontend Only" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if frontend folder exists
if (-Not (Test-Path $frontendPath)) {
    Write-Host "[ERROR] Frontend folder not found at:" -ForegroundColor Red
    Write-Host "  $frontendPath" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please update the path in this script." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[OK] Frontend folder found" -ForegroundColor Green
Write-Host "Navigating to: $frontendPath" -ForegroundColor Yellow
Write-Host ""

# Navigate to frontend folder
Set-Location $frontendPath

# Check if package.json exists
if (-Not (Test-Path "package.json")) {
    Write-Host "[ERROR] package.json not found!" -ForegroundColor Red
    Write-Host "This doesn't appear to be a Node.js project." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[OK] package.json found" -ForegroundColor Green
Write-Host ""

# Check if node_modules exists
if (-Not (Test-Path "node_modules")) {
    Write-Host "[WARNING] node_modules not found. Running npm install..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "Starting frontend development server..." -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

# Start the frontend
npm run dev
