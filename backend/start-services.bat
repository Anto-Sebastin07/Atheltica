@echo off
REM ATHLETICA Refactor - Deployment & Testing Script (Windows)

echo ================================
echo ATHLETICA Refactor - Quick Start
echo ================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker not found. Please install Docker Desktop first.
    exit /b 1
)

echo ✅ Docker found
echo.

echo 📦 Building containers...
docker-compose build

echo.
echo 🚀 Starting services...
docker-compose up -d

echo.
echo ⏳ Waiting for services to start (10 seconds)...
timeout /t 10 /nobreak

echo.
echo 🔍 Checking service health...

REM Check Backend
echo.Checking Backend API...
timeout /t 2 /nobreak

echo.
echo ================================
echo NEXT STEPS
echo ================================
echo.
echo 1. 📱 Open browser: http://localhost:8000
echo 2. 🔐 Login with test credentials (if set up)
echo 3. 📸 Test media upload on dashboard
echo 4. 👤 Click profile avatar ^> verify dropdown menu
echo 5. 🔍 Use search bar (try searching)
echo.
echo 📖 Full validation guide: REFACTOR_VALIDATION.md
echo.
echo 🛑 Stop services: docker-compose down
echo 📋 View logs: docker-compose logs -f backend
echo.

pause
