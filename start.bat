@echo off
echo 🚀 Starting Shop Microservices...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
)

REM Copy environment files if they don't exist
echo 🔧 Setting up environment files...

if not exist "api-gateway\.env" (
    copy "api-gateway\.env.example" "api-gateway\.env"
    echo ✅ Created api-gateway\.env
)

if not exist "user-auth-service\.env" (
    copy "user-auth-service\.env.example" "user-auth-service\.env"
    echo ✅ Created user-auth-service\.env
)

if not exist "catalog-service\.env" (
    copy "catalog-service\.env.example" "catalog-service\.env"
    echo ✅ Created catalog-service\.env
)

if not exist "frontend\.env.local" (
    copy "frontend\env.example" "frontend\.env.local"
    echo ✅ Created frontend\.env.local
)

echo.
echo 🎯 Available commands:
echo   npm run dev:microservices  - Start all microservices
echo   npm run dev:gateway        - Start API Gateway only
echo   npm run dev:auth          - Start User Auth Service only
echo   npm run dev:catalog       - Start Catalog Service only
echo   npm run dev               - Start frontend
echo.
echo 📋 Services will run on:
echo   API Gateway:      http://localhost:4200
echo   User Auth Service: Port 4201
echo   Catalog Service:  Port 4202
echo   Frontend:         http://localhost:4200
echo.
echo ✨ Setup complete! Run 'npm run dev:microservices' to start all services.
pause
