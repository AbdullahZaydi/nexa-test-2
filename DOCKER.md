# Nexa MVP - Docker Setup

Complete Docker Compose setup for the Nexa MVP order management system. Run the entire application stack with a single command!

## 🚀 Quick Start

### Production Setup
```bash
# Clone the repository
git clone <repository-url>
cd nexa-test-2

# Start all services
docker compose up -d

# View logs
docker compose logs -f
```

### Development Setup
```bash
# Start development environment with hot reload
docker compose -f docker-compose.dev.yml up -d

# View logs
docker compose -f docker-compose.dev.yml logs -f
```

## 🌐 Access Points

### Production Mode
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api
- **With Nginx**: http://localhost (frontend) + http://api.localhost (backend)

### Development Mode
- **Frontend**: http://localhost:3001 (with hot reload)
- **Backend API**: http://localhost:3000 (with hot reload)
- **API Documentation**: http://localhost:3000/api

## 🐳 Services

### Backend Service
- **Container**: `nexa-backend`
- **Port**: 3000
- **Technology**: NestJS + TypeScript + JSON Database
- **Health Check**: HTTP check on `/api` endpoint
- **Volumes**: 
  - `backend_data`: Persistent database storage
  - `backend_uploads`: Photo upload storage

### Frontend Service
- **Container**: `nexa-frontend`
- **Port**: 3001
- **Technology**: Next.js + TypeScript + TanStack Query
- **Health Check**: HTTP check on root endpoint
- **Dependencies**: Waits for backend to be healthy

### Nginx Service (Optional)
- **Container**: `nexa-nginx`
- **Ports**: 80, 443
- **Purpose**: Reverse proxy and load balancing
- **Profile**: Only runs with `--profile production`

## 📁 Project Structure

```
nexa-test-2/
├── docker-compose.yml          # Production setup
├── docker-compose.dev.yml      # Development setup
├── nginx.conf                  # Nginx configuration
├── backend/
│   ├── Dockerfile              # Production backend image
│   ├── Dockerfile.dev          # Development backend image
│   └── ...
├── frontend/
│   ├── Dockerfile              # Production frontend image
│   ├── Dockerfile.dev          # Development frontend image
│   └── ...
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Backend
- `NODE_ENV`: production/development
- `PORT`: 3000
- `HOST`: 0.0.0.0

#### Frontend
- `NODE_ENV`: production/development
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `PORT`: 3001

### Volumes
- **backend_data**: Persistent JSON database storage
- **backend_uploads**: Photo evidence storage
- **Development volumes**: Live code mounting for hot reload

## 🚀 Commands

### Production Commands
```bash
# Start all services
docker compose up -d

# Start with Nginx reverse proxy
docker compose --profile production up -d

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart a service
docker compose restart backend

# Scale services
docker compose up -d --scale backend=2
```

### Development Commands
```bash
# Start development environment
docker compose -f docker-compose.dev.yml up -d

# Stop development environment
docker compose -f docker-compose.dev.yml down

# View development logs
docker compose -f docker-compose.dev.yml logs -f

# Rebuild and restart
docker compose -f docker-compose.dev.yml up -d --build
```

### Maintenance Commands
```bash
# Clean up unused images
docker image prune

# Clean up everything
docker system prune -a

# View resource usage
docker stats

# Access container shell
docker exec -it nexa-backend sh
docker exec -it nexa-frontend sh
```

## 🔍 Health Checks

Both services include health checks:

### Backend Health Check
- **Test**: HTTP GET to `http://localhost:3000/api`
- **Interval**: 30 seconds
- **Timeout**: 10 seconds
- **Retries**: 3
- **Start Period**: 40 seconds

### Frontend Health Check
- **Test**: HTTP GET to `http://localhost:3001`
- **Interval**: 30 seconds
- **Timeout**: 10 seconds
- **Retries**: 3
- **Start Period**: 40 seconds

## 🛠️ Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Check what's using the port
lsof -i :3000
lsof -i :3001

# Kill the process
kill -9 <PID>
```

#### Container Won't Start
```bash
# Check container logs
docker compose logs backend
docker compose logs frontend

# Check container status
docker compose ps

# Restart specific service
docker compose restart backend
```

#### Database Issues
```bash
# Access backend container
docker exec -it nexa-backend sh

# Check database file
ls -la /app/database/
cat /app/database/data.json
```

#### Frontend Build Issues
```bash
# Rebuild frontend
docker compose build frontend

# Check frontend logs
docker compose logs frontend
```

### Development Issues

#### Hot Reload Not Working
```bash
# Ensure volumes are mounted correctly
docker compose -f docker-compose.dev.yml config

# Restart with rebuild
docker compose -f docker-compose.dev.yml up -d --build
```

#### API Connection Issues
```bash
# Check if backend is accessible from frontend
docker exec -it nexa-frontend-dev wget -qO- http://backend-dev:3000/api

# Check network connectivity
docker network ls
docker network inspect nexa-test-2_nexa-network
```

## 📊 Monitoring

### View Resource Usage
```bash
# Real-time stats
docker stats

# Service status
docker compose ps

# Health check status
docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
```

### Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend

# Last 100 lines
docker compose logs --tail=100 -f
```

## 🔒 Security Considerations

### Production Security
- Non-root users in containers
- Minimal base images (Alpine Linux)
- No unnecessary packages
- Proper file permissions
- Network isolation

### Development Security
- Volume mounting for live development
- Hot reload enabled
- Debug mode available
- Source code accessible

## 🚀 Deployment

### Production Deployment
```bash
# Build and start production services
docker compose up -d --build

# With Nginx reverse proxy
docker compose --profile production up -d --build

# Verify services are running
docker compose ps
curl http://localhost:3001
curl http://localhost:3000/api
```

### Scaling
```bash
# Scale backend service
docker compose up -d --scale backend=3

# Scale with load balancer
docker compose --profile production up -d --scale backend=3
```

## 📝 Environment Files

Create these files for custom configuration:

### `.env` (Root directory)
```bash
# Custom configuration
COMPOSE_PROJECT_NAME=nexa-mvp
BACKEND_PORT=3000
FRONTEND_PORT=3001
```

### `backend/.env`
```bash
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
```

### `frontend/.env.local`
```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## 🎯 Complete Workflow

1. **Start Services**: `docker compose up -d`
2. **Access Frontend**: http://localhost:3001
3. **Seed Masters**: Use the "Seed Masters" button
4. **Create Order**: Add a new order
5. **Assign Master**: Automatic assignment
6. **Upload Photos**: Add photo evidence
7. **Complete Order**: Mark as completed
8. **View Analytics**: Check performance metrics

## 🔧 Customization

### Custom Ports
```yaml
# In docker-compose.yml
services:
  backend:
    ports:
      - "8080:3000"  # Custom backend port
  frontend:
    ports:
      - "8081:3001"  # Custom frontend port
```

### Additional Services
```yaml
# Add Redis for caching
redis:
  image: redis:alpine
  container_name: nexa-redis
  ports:
    - "6379:6379"
  networks:
    - nexa-network
```

---

**🎉 Your complete Nexa MVP system is now containerized and ready for deployment!**

**Run `docker compose up -d` and access your application at http://localhost:3001**
