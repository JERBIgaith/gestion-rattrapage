# Spring Boot Application Startup Script
# Run this script to start your application

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Rattrapage Application" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set environment variables (replace with your actual values)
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
    exit 1
}

Write-Host ""
Write-Host "Starting Spring Boot application..." -ForegroundColor Yellow
Write-Host "Application will be available at: http://localhost:8084" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the application" -ForegroundColor Yellow
Write-Host ""

# Run the application
./mvnw spring-boot:run
