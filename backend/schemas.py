from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime

class MessageRequest(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    content: str
    session_id: Optional[int] = None
    model_id: Optional[str] = None

class MessageResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    id: int
    session_id: int
    role: str
    content: str
    model_used: str
    input_tokens: int
    output_tokens: int
    total_tokens: int
    cost: float
    created_at: datetime

class SessionCreate(BaseModel):
    session_name: str

class SessionResponse(BaseModel):
    id: int
    session_name: str
    created_at: datetime
    updated_at: datetime
    total_tokens_used: int
    total_cost: float

class AnalysisRequest(BaseModel):
    text: str
    analysis_type: str  # "document", "data", "research", etc.
    session_id: Optional[int] = None

class AnalysisResponse(BaseModel):
    id: int
    session_id: Optional[int]
    analysis_type: str
    result: str
    input_tokens: int
    output_tokens: int
    cost: float
    created_at: datetime

class TokenUsageResponse(BaseModel):
    total_sessions: int
    total_tokens: int
    total_cost: float
    session_breakdown: List[dict]
