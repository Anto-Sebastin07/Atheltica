#!/usr/bin/env bash
# ATHLETICA Refactor - Deployment & Testing Script

echo "================================"
echo "ATHLETICA Refactor - Quick Start"
echo "================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    exit 1
fi

echo "✅ Docker found"
echo ""

# Navigate to project root
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" || exit

echo "📦 Building containers..."
docker-compose build

echo ""
echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to start (10 seconds)..."
sleep 10

echo ""
echo "🔍 Checking service health..."

# Check Postgres
echo -n "  PostgreSQL: "
if curl -s http://localhost:5432 > /dev/null 2>&1 || docker exec athletica_postgres pg_isready -U athletica > /dev/null 2>&1; then
    echo "✅ Running"
else
    echo "⚠️  Starting..."
fi

# Check Backend
echo -n "  Backend API: "
if curl -s http://localhost:8001 > /dev/null 2>&1; then
    echo "✅ Running"
    echo "    → http://localhost:8001"
    echo "    → Docs: http://localhost:8001/docs"
else
    echo "⏳ Still starting... (try again in 10 seconds)"
fi

# Check Frontend
echo -n "  Frontend: "
if curl -s http://localhost:8000 > /dev/null 2>&1; then
    echo "✅ Running"
    echo "    → http://localhost:8000"
else
    echo "⏳ Still starting... (try again in 10 seconds)"
fi

echo ""
echo "================================"
echo "NEXT STEPS"
echo "================================"
echo ""
echo "1. 📱 Open browser: http://localhost:8000"
echo "2. 🔐 Login with test credentials (if set up)"
echo "3. 📸 Test media upload on dashboard"
echo "4. 👤 Click profile avatar → verify dropdown menu"
echo "5. 🔍 Use search bar (try searching)"
echo "6. 🧩 Backend API: http://localhost:8001"
echo "7. 📚 Backend docs: http://localhost:8001/docs"
echo ""
echo "📖 Full validation guide: REFACTOR_VALIDATION.md"
echo ""
echo "🛑 Stop services: docker-compose down"
echo "📋 View logs: docker-compose logs -f backend"
echo ""
