from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_staff_or_admin, require_admin
from app.models.user import User
from app.models.category import IssueCategory
from app.models.issue import Issue, IssueStatus
from app.schemas.ai import (
    ClassificationRequest, ClassificationResponse,
    PriorityRequest, PriorityResponse,
    DuplicateCheckRequest, DuplicateCheckResponse,
    ResolutionSuggestionRequest, ResolutionSuggestionResponse,
    ChatbotRequest, ChatbotResponse,
    PlatformInsightsResponse
)
from app.ai.gemini_service import gemini_service
from app.services.analytics_service import get_admin_dashboard_stats

router = APIRouter(prefix="/ai", tags=["AI Engine"])

@router.get("/status")
def get_ai_status():
    """Checks whether Google Gemini API key is configured and active."""
    configured = gemini_service.is_configured()
    return {
        "is_configured": configured,
        "model": "gemini-2.5-flash" if configured else "rule-based-engine",
        "message": (
            "Google Gemini AI is active."
            if configured else
            "Gemini API key is not configured. ResolveIQ AI is currently running in smart heuristic fallback mode."
        )
    }

@router.post("/classify", response_model=ClassificationResponse)
async def classify_issue(
    request: ClassificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """AI Issue Classification & Priority Detection based on problem description."""
    categories = [c.name for c in db.query(IssueCategory).filter(IssueCategory.is_active == True).all()]
    result = await gemini_service.classify_and_prioritize(
        title=request.title,
        description=request.description,
        categories=categories
    )
    return result

@router.post("/duplicates", response_model=DuplicateCheckResponse)
async def check_duplicates(
    request: DuplicateCheckRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Compares new report against existing open issues to prevent duplicate ticket creation."""
    open_issues = db.query(Issue).filter(
        Issue.status.in_([IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW, IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS])
    ).order_by(Issue.created_at.desc()).limit(20).all()

    issue_dicts = [
        {
            "id": i.id,
            "tracking_number": i.tracking_number,
            "title": i.title,
            "description": i.description[:200],
            "status": i.status.value
        }
        for i in open_issues
    ]

    result = await gemini_service.detect_duplicates(
        title=request.title,
        description=request.description,
        existing_issues=issue_dicts
    )
    return result

@router.post("/suggest-resolution", response_model=ResolutionSuggestionResponse)
async def get_resolution_suggestions(
    request: ResolutionSuggestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin)
):
    """AI Resolution Suggestions for technical staff to troubleshoot and solve the issue."""
    issue = db.query(Issue).filter(Issue.id == request.issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    category_name = issue.category.name if issue.category else "General"
    result = await gemini_service.suggest_resolution(
        title=issue.title,
        description=issue.description,
        category=category_name
    )

    # Cache suggestion on issue model
    issue.ai_suggested_resolution = result.get("suggested_resolution")
    db.commit()

    return result

@router.post("/chat", response_model=ChatbotResponse)
async def support_chatbot(
    request: ChatbotRequest,
    current_user: User = Depends(get_current_user)
):
    """AI Support Chatbot providing conversational answers to user questions."""
    history_dicts = [{"role": m.role, "content": m.content} for m in request.history]
    result = await gemini_service.chatbot_reply(
        user_message=request.message,
        history=history_dicts
    )
    return result

@router.get("/insights", response_model=PlatformInsightsResponse)
async def get_platform_insights(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """AI Executive Insights and recommendations for the Admin Dashboard."""
    stats = get_admin_dashboard_stats(db).model_dump()
    categories = [c.name for c in db.query(IssueCategory).filter(IssueCategory.is_active == True).all()]
    result = await gemini_service.generate_platform_insights(stats=stats, categories=categories)
    return result
