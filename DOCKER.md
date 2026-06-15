# Docker & Docker Compose

## Quick Start

1. **Setup environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your AWS credentials:
   ```
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_key_here
   AWS_SECRET_ACCESS_KEY=your_secret_here
   ```

2. **Run with Docker Compose:**
   ```bash
   docker-compose up
   ```

   Or in detached mode:
   ```bash
   docker-compose up -d
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

4. **Stop the application:**
   ```bash
   docker-compose down
   ```

## Services

### Backend Service
- **Image:** Python 3.11-slim
- **Port:** 8000
- **Database:** SQLite (persisted in volume)
- **Environment:** Loaded from `.env`

### Frontend Service
- **Image:** Node 18-alpine
- **Port:** 3000
- **Build:** Vite (production build)
- **Depends on:** Backend service

## Volumes

- `backend-db`: Persists SQLite database between restarts

## Useful Commands

```bash
# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild images
docker-compose build --no-cache

# Remove volumes (warning: deletes data)
docker-compose down -v

# Restart services
docker-compose restart

# Run command in container
docker-compose exec backend python -c "import models; print('OK')"
```

## Development Notes

- Backend runs in development mode (DEBUG=True)
- Code changes require container rebuild: `docker-compose up --build`
- Database persists in Docker volume
- Frontend serves production build from Vite
- Both services on same network (bedrock-network)

## Production Considerations

- Set `DEBUG=False` in environment
- Use PostgreSQL instead of SQLite
- Add reverse proxy (nginx)
- Implement logging and monitoring
- Use health checks in docker-compose
- Add resource limits
