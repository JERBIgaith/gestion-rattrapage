# Full Stack Application Startup Script
# This script starts both backend and frontend

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Full Stack Application Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Backend path (current directory)
$backendPath = Get-Location

# Frontend path (update if needed)
$frontendPath = "C:\Users\GAYTH\Desktop\mdm hana\projet_ratt_front_admin-main"

# Set environment variables for backend
Write-Host "Setting environment variables..." -ForegroundColor Yellow
$env:GEMINI_API_KEY = "your_gemini_api_key_here"
$env:DB_PASSWORD = ""

# Check if MySQL is running
Write-Host "Checking MySQL service..." -ForegroundColor Yellow
$mysqlService = Get-Service -Name MySQL* -ErrorAction SilentlyContinue
if ($mysqlService -and $mysqlService.Status -eq 'Running') {
    Write-Host "[OK] MySQL is running" -ForegroundColor Green
} else {
    Write-Host "[ERROR] MySQL is not running. Please start MySQL first." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if frontend folder exists
if (-Not (Test-Path $frontendPath)) {
    Write-Host "[ERROR] Frontend folder not found at: $frontendPath" -ForegroundColor Red
    Write-Host "Please update the path in this script." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[OK] Frontend folder found" -ForegroundColor Green
Write-Host ""

# Start Backend in new window
Write-Host "Starting Backend..." -ForegroundColor Yellow
Write-Host "Backend will run on: http://localhost:8084" -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
    Set-Location '$backendPath'
    `$env:GEMINI_API_KEY = '$env:GEMINI_API_KEY'
    `$env:DB_PASSWORD = '$env:DB_PASSWORD'
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host '  BACKEND - Spring Boot' -ForegroundColor Cyan
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host 'Running on: http://localhost:8084' -ForegroundColor Green
    Write-Host 'Press Ctrl+C to stop' -ForegroundColor Yellow
    Write-Host ''
    ./mvnw spring-boot:run
"@

Write-Host "[OK] Backend terminal opened" -ForegroundColor Green
Write-Host ""
Write-Host "Waiting 5 seconds before starting frontend..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Start Frontend in new window
Write-Host "Starting Frontend..." -ForegroundColor Yellow

Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
    Set-Location '$frontendPath'
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host '  FRONTEND - Admin Panel' -ForegroundColor Cyan
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host 'Starting development server...' -ForegroundColor Yellow
    Write-Host ''
    if (Test-Path 'package.json') {
        npm run dev
    } else {
        Write-Host 'Error: package.json not found!' -ForegroundColor Red
        Write-Host 'Make sure you are in the correct frontend directory.' -ForegroundColor Yellow
        Read-Host 'Press Enter to close'
    }
"@

Write-Host "[OK] Frontend terminal opened" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Both applications are starting!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:  http://localhost:8084" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000 (or check frontend terminal)" -ForegroundColor Green
Write-Host ""
Write-Host "Two new terminal windows have been opened." -ForegroundColor Yellow
Write-Host "Keep both windows open while using the application." -ForegroundColor Yellow
Write-Host ""
Write-Host "To stop: Press Ctrl+C in each terminal window" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to close this window"
