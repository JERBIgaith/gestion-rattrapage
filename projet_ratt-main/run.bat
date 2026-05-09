@echo off
REM Spring Boot Application Startup Script
REM Run this script to start your application

echo ========================================
echo   Starting Rattrapage Application
echo ========================================
echo.

REM Set environment variables (replace with your actual values)
echo Setting environment variables...
set GEMINI_API_KEY=your_gemini_api_key_here
set DB_PASSWORD=

echo.
echo Starting Spring Boot application...
echo Application will be available at: http://localhost:8084
echo.
echo Press Ctrl+C to stop the application
echo.

REM Run the application
mvnw.cmd spring-boot:run
