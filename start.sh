#!/bin/bash

# Nexa MVP Docker Startup Script

echo "🚀 Starting Nexa MVP Order Management System..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

# Function to check if ports are available
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "⚠️  Port $port is already in use. Please free the port and try again."
        return 1
    fi
    return 0
}

# Check if ports are available
echo "🔍 Checking if ports are available..."
if ! check_port 3000 || ! check_port 3001; then
    exit 1
fi

echo "✅ Ports 3000 and 3001 are available"
echo ""

# Start the application
echo "🏭 Starting Nexa MVP with pnpm..."
docker compose up -d --build

echo ""
echo "⏳ Waiting for services to start..."

# Wait for services to be healthy
sleep 10

# Check if services are running
if docker compose ps | grep -q "Up"; then
    echo ""
    echo "✅ Services are starting up!"
    echo ""
    echo "🌐 Access Points:"
    echo "   Frontend: http://localhost:3001"
    echo "   Backend API: http://localhost:3000"
    echo "   API Documentation: http://localhost:3000/api"
    echo ""
    echo "📊 To view logs: docker compose logs -f"
    echo "🛑 To stop: docker compose down"
    echo ""
    echo "🎯 Complete Workflow:"
    echo "   1. Open http://localhost:3001"
    echo "   2. Click 'Seed Masters' to create sample data"
    echo "   3. Create a new order"
    echo "   4. Assign a master (automatic)"
    echo "   5. Upload photo evidence"
    echo "   6. Complete the order"
    echo "   7. View analytics dashboard"
    echo ""
else
    echo "❌ Services failed to start. Check logs with: docker compose logs"
    exit 1
fi
