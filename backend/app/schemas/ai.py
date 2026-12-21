from typing import List, Optional
from pydantic import BaseModel

class ClassificationRequest(BaseModel):
    title: str
    description: str

class ClassificationResponse(BaseModel):
    suggested_category: str
    confidence: float
    reasoning: str
    suggested_priority: str
    priority_reasoning: str
    is_ai_powered: bool = True

class PriorityRequest(BaseModel):
    title: str
    description: str

class PriorityResponse(BaseModel):
    priority: str
    explanation: str
    urgency_score: int
    is_ai_powered: bool = True

class DuplicateCheckRequest(BaseModel):
    title: str
    description: str
    category_id: Optional[int] = None

class DuplicateMatch(BaseModel):
    id: int
    tracking_number: str
    title: str
    status: str
    similarity_score: float
    reason: str

class DuplicateCheckResponse(BaseModel):
    is_potential_duplicate: bool
    matches: List[DuplicateMatch] = []
    is_ai_powered: bool = True

class ResolutionSuggestionRequest(BaseModel):
    issue_id: int

class ResolutionSuggestionResponse(BaseModel):
    root_cause_analysis: str
    troubleshooting_steps: List[str]
    suggested_resolution: str
    estimated_resolution_time: str
    preventive_measures: str
    is_ai_powered: bool = True

class ChatbotMessage(BaseModel):
    role: str
    content: str

class ChatbotRequest(BaseModel):
    message: str
    history: List[ChatbotMessage] = []

class ChatbotResponse(BaseModel):
    reply: str
    suggested_actions: List[str] = []
    is_ai_powered: bool = True

class PlatformInsightsResponse(BaseModel):
    executive_summary: str
    key_bottlenecks: List[str]
    workload_recommendations: List[str]
    recurring_patterns: List[str]
    is_ai_powered: bool = True
