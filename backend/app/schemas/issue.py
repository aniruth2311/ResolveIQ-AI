from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.issue import IssuePriority, IssueStatus
from app.schemas.user import UserResponse
from app.schemas.category import CategoryResponse
from app.schemas.comment import CommentResponse, AttachmentResponse

class IssueCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=10)
    category_id: Optional[int] = None
    location: Optional[str] = None
    priority: Optional[IssuePriority] = IssuePriority.MEDIUM

class IssueUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    location: Optional[str] = None
    priority: Optional[IssuePriority] = None
    status: Optional[IssueStatus] = None
    assigned_staff_id: Optional[int] = None
    resolution_notes: Optional[str] = None

class StatusUpdate(BaseModel):
    status: IssueStatus
    resolution_notes: Optional[str] = None

class AssignmentCreate(BaseModel):
    staff_id: int
    notes: Optional[str] = None

class IssueAssignmentResponse(BaseModel):
    id: int
    issue_id: int
    staff_id: int
    assigned_by: int
    notes: Optional[str] = None
    is_current: bool
    assigned_at: datetime
    staff: Optional[UserResponse] = None
    assigner: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class IssueResponse(BaseModel):
    id: int
    tracking_number: str
    title: str
    description: str
    category_id: Optional[int] = None
    location: Optional[str] = None
    priority: IssuePriority
    status: IssueStatus
    user_id: int
    assigned_staff_id: Optional[int] = None
    ai_predicted_category: Optional[str] = None
    ai_confidence: Optional[float] = None
    ai_priority_explanation: Optional[str] = None
    ai_suggested_resolution: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    reporter: Optional[UserResponse] = None
    assigned_staff: Optional[UserResponse] = None
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True

class IssueDetailResponse(IssueResponse):
    assignments: List[IssueAssignmentResponse] = []
    comments: List[CommentResponse] = []
    attachments: List[AttachmentResponse] = []
