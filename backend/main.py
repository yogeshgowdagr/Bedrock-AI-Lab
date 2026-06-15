from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
import models
import schemas
from database import get_db, engine
from config import settings
from bedrock_client import BedrockClient
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Lab - Bedrock", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bedrock = BedrockClient()

# ==================== Session Endpoints ====================

@app.post("/sessions", response_model=schemas.SessionResponse)
def create_session(session_data: schemas.SessionCreate, db: Session = Depends(get_db)):
    """Create a new chat session"""
    db_session = models.ChatSession(session_name=session_data.session_name)
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

@app.get("/sessions", response_model=list[schemas.SessionResponse])
def list_sessions(db: Session = Depends(get_db)):
    """List all chat sessions"""
    return db.query(models.ChatSession).order_by(models.ChatSession.created_at.desc()).all()

@app.get("/sessions/{session_id}", response_model=schemas.SessionResponse)
def get_session(session_id: int, db: Session = Depends(get_db)):
    """Get session details"""
    db_session = db.query(models.ChatSession).filter(models.ChatSession.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    return db_session

# ==================== Chat Endpoints ====================

@app.post("/chat", response_model=schemas.MessageResponse)
def chat(message_req: schemas.MessageRequest, db: Session = Depends(get_db)):
    """Send a message to Bedrock and get response"""

    try:
        model_id = message_req.model_id or bedrock.model_id
        # Invoke Bedrock model
        response_data = bedrock.invoke_model(prompt=message_req.content, model_id=model_id)
        cost = bedrock.calculate_cost(response_data["input_tokens"], response_data["output_tokens"])

        # Create or use existing session
        session_id = message_req.session_id
        if not session_id:
            db_session = models.ChatSession(session_name="Quick Chat")
            db.add(db_session)
            db.commit()
            db.refresh(db_session)
            session_id = db_session.id

        # Store user message
        user_message = models.Message(
            session_id=session_id,
            role="user",
            content=message_req.content,
            model_used=model_id,
            input_tokens=0,
            output_tokens=0,
            total_tokens=0,
            cost=0.0
        )
        db.add(user_message)

        # Store assistant response
        assistant_message = models.Message(
            session_id=session_id,
            role="assistant",
            content=response_data["response"],
            model_used=bedrock.model_id,
            input_tokens=response_data["input_tokens"],
            output_tokens=response_data["output_tokens"],
            total_tokens=response_data["input_tokens"] + response_data["output_tokens"],
            cost=cost
        )
        db.add(assistant_message)

        # Update session token count
        session = db.query(models.ChatSession).filter(models.ChatSession.id == session_id).first()
        session.total_tokens_used += assistant_message.total_tokens
        session.total_cost += cost

        # Log token usage
        token_log = models.TokenUsageLog(
            session_id=session_id,
            operation_type="chat",
            model_used=model_id,
            input_tokens=response_data["input_tokens"],
            output_tokens=response_data["output_tokens"],
            cost=cost
        )
        db.add(token_log)

        db.commit()
        db.refresh(assistant_message)

        return assistant_message

    except Exception as e:
        logger.error(f"Error in chat endpoint: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/chat/history/{session_id}", response_model=list[schemas.MessageResponse])
def get_chat_history(session_id: int, db: Session = Depends(get_db)):
    """Get chat history for a session"""
    messages = db.query(models.Message).filter(
        models.Message.session_id == session_id
    ).order_by(models.Message.created_at).all()
    return messages

# ==================== Analysis Endpoints ====================

@app.post("/analyze", response_model=schemas.AnalysisResponse)
def analyze(analysis_req: schemas.AnalysisRequest, db: Session = Depends(get_db)):
    """Analyze text using Bedrock"""

    try:
        system_prompt = f"You are an AI assistant specialized in {analysis_req.analysis_type} analysis. Provide detailed insights."

        response_data = bedrock.invoke_model(
            prompt=analysis_req.text,
            system_prompt=system_prompt
        )
        cost = bedrock.calculate_cost(response_data["input_tokens"], response_data["output_tokens"])

        # Create or use existing session
        session_id = analysis_req.session_id
        if session_id:
            session = db.query(models.ChatSession).filter(models.ChatSession.id == session_id).first()
            if session:
                session.total_tokens_used += response_data["input_tokens"] + response_data["output_tokens"]
                session.total_cost += cost

        analysis = models.AnalysisRecord(
            session_id=session_id,
            analysis_type=analysis_req.analysis_type,
            input_text=analysis_req.text,
            result=response_data["response"],
            input_tokens=response_data["input_tokens"],
            output_tokens=response_data["output_tokens"],
            cost=cost
        )
        db.add(analysis)

        # Log token usage
        token_log = models.TokenUsageLog(
            session_id=session_id,
            operation_type="analysis",
            model_used=bedrock.model_id,
            input_tokens=response_data["input_tokens"],
            output_tokens=response_data["output_tokens"],
            cost=cost
        )
        db.add(token_log)

        db.commit()
        db.refresh(analysis)

        return analysis

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Token Usage Endpoints ====================

@app.get("/token-usage", response_model=schemas.TokenUsageResponse)
def get_token_usage(db: Session = Depends(get_db)):
    """Get overall token usage statistics"""

    total_sessions = db.query(func.count(models.ChatSession.id)).scalar()

    total_tokens_result = db.query(func.sum(models.TokenUsageLog.input_tokens) + func.sum(models.TokenUsageLog.output_tokens)).scalar()
    total_tokens = total_tokens_result or 0

    total_cost_result = db.query(func.sum(models.TokenUsageLog.cost)).scalar()
    total_cost = float(total_cost_result) if total_cost_result else 0.0

    # Get session breakdown
    session_breakdown = db.query(
        models.ChatSession.id,
        models.ChatSession.session_name,
        models.ChatSession.total_tokens_used,
        models.ChatSession.total_cost
    ).all()

    breakdown = [
        {
            "session_id": s[0],
            "session_name": s[1],
            "tokens": s[2],
            "cost": float(s[3])
        }
        for s in session_breakdown
    ]

    return {
        "total_sessions": total_sessions,
        "total_tokens": total_tokens,
        "total_cost": total_cost,
        "session_breakdown": breakdown
    }

# ==================== Health Check ====================

@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "message": "AI Lab is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.API_HOST, port=settings.API_PORT)
