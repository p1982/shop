#!/bin/bash

# Shop Microservices Startup Script
echo "🚀 Starting Shop Microservices..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Copy environment files if they don't exist
echo "🔧 Setting up environment files..."

if [ ! -f "api-gateway/.env" ]; then
    cp api-gateway/.env.example api-gateway/.env
    echo "✅ Created api-gateway/.env"
fi

if [ ! -f "user-auth-service/.env" ]; then
    cp user-auth-service/.env.example user-auth-service/.env
    echo "✅ Created user-auth-service/.env"
fi

if [ ! -f "catalog-service/.env" ]; then
    cp catalog-service/.env.example catalog-service/.env
    echo "✅ Created catalog-service/.env"
fi

if [ ! -f "frontend/.env.local" ]; then
    cp frontend/env.example frontend/.env.local
    echo "✅ Created frontend/.env.local"
fi

echo ""
echo "🎯 Available commands:"
echo "  npm run dev:microservices  - Start all microservices"
echo "  npm run dev:gateway        - Start API Gateway only"
echo "  npm run dev:auth          - Start User Auth Service only"
echo "  npm run dev:catalog       - Start Catalog Service only"
echo "  npm run dev               - Start frontend"
echo ""
echo "📋 Services will run on:"
echo "  API Gateway:      http://localhost:4200"
echo "  User Auth Service: Port 4201"
echo "  Catalog Service:  Port 4202"
echo "  Frontend:         http://localhost:4200"
echo ""
echo "✨ Setup complete! Run 'npm run dev:microservices' to start all services."
