# Bedrock-AI-Lab

A personal AI research lab powered by AWS Bedrock. Features chat, document analysis, research capabilities, and detailed token/cost tracking.

![alt text](image.png)

## Features

✨ **Multi-Modal AI Capabilities**
- Chat with Claude 3 Sonnet via Bedrock
- Document and data analysis
- Research assistance
- Support for multiple Bedrock models

📊 **Token & Cost Tracking**
- Real-time token usage per interaction
- Session-level cost tracking
- Cumulative usage statistics
- Cost breakdown by operation type

💾 **Persistent Storage**
- SQLite for local development (SQLAlchemy supports PostgreSQL for production)
- Full message history with metadata
- Analysis records and research logs
- Token usage audit trail

🚀 **Scalable Architecture**
- FastAPI backend (async, lightweight, fast)
- React frontend (modern, responsive)
- Modular database design
- Ready to scale as data grows

## Project Structure

```
bedrock-lab/
├── backend/               # Python FastAPI application
│   ├── main.py           # FastAPI app & endpoints
│   ├── config.py         # Configuration management
│   ├── database.py       # Database setup (SQLAlchemy)
│   ├── models.py         # DB models (ChatSession, Message, etc.)
│   ├── bedrock_client.py # AWS Bedrock integration
│   ├── schemas.py        # Pydantic schemas for API
│   ├── requirements.txt  # Python dependencies
│   └── .env.example      # Environment variables template
│
├── frontend/             # React TypeScript application
│   ├── src/
│   │   ├── main.tsx      # Entry point
│   │   ├── App.tsx       # Main app component
│   │   ├── api.ts        # API client (axios)
│   │   ├── store.ts      # State management (zustand)
│   │   └── components/
│   │       ├── Sidebar.tsx      # Session list & token stats
│   │       └── ChatWindow.tsx   # Chat interface
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
└── README.md
```

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- AWS Bedrock credentials (access key & secret key)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python -m venv venv

   # On Windows:
   venv\Scripts\activate

   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your AWS credentials:
   ```
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_key
   AWS_SECRET_ACCESS_KEY=your_secret
   ```

5. **Run the backend:**
   ```bash
   python main.py
   ```

   Backend will be available at `http://localhost:8000`
   API docs: `http://localhost:8000/docs`

### Frontend Setup

1. **In a new terminal, navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

   Frontend will be available at `http://localhost:3000`

## API Endpoints

### Sessions
- `POST /sessions` - Create new chat session
- `GET /sessions` - List all sessions
- `GET /sessions/{session_id}` - Get session details

### Chat
- `POST /chat` - Send message to Bedrock
- `GET /chat/history/{session_id}` - Get chat history

### Analysis
- `POST /analyze` - Analyze text with specialized prompts

### Token Usage
- `GET /token-usage` - Get token usage statistics

### Health
- `GET /health` - Check API health

## Usage Example

1. **Create a new session:**
   - Click "+ New Chat" button in sidebar
   - Enter a session name

2. **Send a message:**
   - Type in the chat input box
   - Click Send or press Enter
   - See response with token count and cost

3. **View statistics:**
   - Token usage displayed in sidebar
   - Per-message token tracking in chat
   - Session-level cost breakdown

## Configuration

### Database
- **Development:** SQLite (file-based, no setup needed)
- **Production:** Update `DATABASE_URL` in `.env` to PostgreSQL:
  ```
  DATABASE_URL=postgresql://user:password@localhost/bedrock_lab
  ```

### Bedrock Models
- Default: `anthropic.claude-3-sonnet-20240229-v1:0`
- Can be changed in `.env` via `DEFAULT_MODEL_ID`
- Supported: Claude 3 family models

### Token Pricing
Edit `bedrock_client.py` `calculate_cost()` method with current pricing:
```python
input_cost_per_1k = 0.003   # Cost per 1000 input tokens
output_cost_per_1k = 0.015  # Cost per 1000 output tokens
```

## Development

### Backend
- Framework: FastAPI
- Database: SQLAlchemy (ORM)
- API Client: Boto3
- Validation: Pydantic

### Frontend
- Framework: React 18
- Language: TypeScript
- Build Tool: Vite
- State Management: Zustand
- HTTP Client: Axios
- CSS: Component-scoped

## Scaling Considerations

✅ **Ready for Growth:**
- Async FastAPI handles concurrent requests
- SQLAlchemy supports PostgreSQL for production scale
- Frontend bundled with Vite (efficient code splitting)
- Database indexes on frequently queried fields
- Token/cost tracking at granular level

📈 **When Scaling:**
1. Switch to PostgreSQL database
2. Add Redis for session caching
3. Implement request rate limiting
4. Add monitoring/logging (e.g., Prometheus, ELK)
5. Deploy with Docker containers
6. Use cloud database (RDS, Aurora)

## Troubleshooting

**Backend won't start:**
- Check AWS credentials in `.env`
- Ensure Python dependencies installed: `pip install -r requirements.txt`
- Verify port 8000 is not in use

**Frontend can't reach backend:**
- Ensure backend is running on port 8000
- Check CORS configuration in `main.py`
- Verify API URL in `frontend/src/api.ts`

**API returns 500 errors:**
- Check backend console for error messages
- Verify AWS credentials have Bedrock permissions
- Ensure Bedrock is available in your AWS region

## Personal Use Notes

- All data stored locally (SQLite) by default
- No telemetry or external logging
- Full token/cost tracking for budget awareness
- Can analyze private documents
- Suitable for research and learning

## License

MIT - Use freely for personal projects

## Support

For AWS Bedrock documentation: https://docs.aws.amazon.com/bedrock/
For FastAPI: https://fastapi.tiangolo.com/
For React: https://react.dev/

