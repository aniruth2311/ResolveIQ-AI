import random
import string
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.database.session import get_db
from app.core.dependencies import get_current_user, require_admin, require_staff_or_admin
from app.models.user import User, UserRole
from app.models.issue import Issue, IssueStatus, IssuePriority, IssueAssignment
from app.models.category import IssueCategory
from app.schemas.issue import (
    IssueCreate, IssueUpdate, IssueResponse, IssueDetailResponse,
    StatusUpdate, AssignmentCreate
)
from app.ai.gemini_service import gemini_service
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.models.notification import NotificationType

router = APIRouter(prefix="/issues", tags=["Issues"])

def generate_tracking_number() -> str:
    """Generates unique tracking code like RIQ-2026-7842."""
    year = datetime.now().year
    suffix = "".join(random.choices(string.digits, k=4))
    return f"RIQ-{year}-{suffix}"

@router.post("", response_model=IssueResponse, status_code=status.HTTP_201_CREATED)
async def create_issue(
    issue_data: IssueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """User: Report a new issue. AI automatically categorizes and detects priority if not provided."""
    # Ensure tracking number uniqueness
    tracking_num = generate_tracking_number()
    while db.query(Issue).filter(Issue.tracking_number == tracking_num).first():
        tracking_num = generate_tracking_number()

    # Retrieve all category names for AI classification
    categories = [c.name for c in db.query(IssueCategory).filter(IssueCategory.is_active == True).all()]
    ai_result = await gemini_service.classify_and_prioritize(issue_data.title, issue_data.description, categories)

    category_id = issue_data.category_id
    if not category_id and ai_result.get("suggested_category"):
        cat_match = db.query(IssueCategory).filter(IssueCategory.name == ai_result["suggested_category"]).first()
        if cat_match:
            category_id = cat_match.id

    # Priority determination
    priority = issue_data.priority
    if not priority:
        pred_prio = ai_result.get("suggested_priority", "medium").lower()
        priority = IssuePriority(pred_prio) if pred_prio in [e.value for e in IssuePriority] else IssuePriority.MEDIUM

    new_issue = Issue(
        tracking_number=tracking_num,
        title=issue_data.title.strip(),
        description=issue_data.description.strip(),
        category_id=category_id,
        location=issue_data.location.strip() if issue_data.location else None,
        priority=priority,
        status=IssueStatus.SUBMITTED,
        user_id=current_user.id,
        ai_predicted_category=ai_result.get("suggested_category"),
        ai_confidence=ai_result.get("confidence", 0.85),
        ai_priority_explanation=ai_result.get("priority_reasoning")
    )
    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)

    # Confirmation notification to user
    create_notification(
        db,
        user_id=current_user.id,
        title="Issue Submitted Successfully",
        message=f"Ticket #{new_issue.tracking_number} has been logged and assigned status 'Submitted'.",
        notification_type=NotificationType.STATUS_CHANGE,
        link=f"/dashboard/issues/{new_issue.id}"
    )

    # Notify admins of new submission
    admin_users = db.query(User).filter(User.role == UserRole.ADMIN).all()
    for admin in admin_users:
        create_notification(
            db,
            user_id=admin.id,
            title="New Issue Reported",
            message=f"[{new_issue.tracking_number}] {new_issue.title} was reported by {current_user.full_name}.",
            notification_type=NotificationType.STATUS_CHANGE,
            link=f"/admin/issues/{new_issue.id}"
        )

    log_activity(
        db, action="ISSUE_CREATED", entity_type="issue", entity_id=new_issue.id,
        user_id=current_user.id, details=f"Created issue {new_issue.tracking_number}"
    )
    return new_issue

@router.get("", response_model=List[IssueResponse])
def list_issues(
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    category_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    scope: Optional[str] = Query(None, description="all, assigned, mine"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve issues with role-based filtering and search."""
    query = db.query(Issue)

    # Role Scoping
    if current_user.role == UserRole.USER or scope == "mine":
        query = query.filter(Issue.user_id == current_user.id)
    elif current_user.role == UserRole.STAFF and scope != "all":
        query = query.filter(Issue.assigned_staff_id == current_user.id)

    # Status filter
    if status:
        query = query.filter(Issue.status == status)

    # Priority filter
    if priority:
        query = query.filter(Issue.priority == priority)

    # Category filter
    if category_id:
        query = query.filter(Issue.category_id == category_id)

    # Search filter
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Issue.title.ilike(s),
                Issue.tracking_number.ilike(s),
                Issue.description.ilike(s)
            )
        )

    return query.order_by(Issue.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{issue_id}", response_model=IssueDetailResponse)
def get_issue_details(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get full details of a specific issue."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    # Access control: users can only view their own issues, staff can view assigned or if admin
    if current_user.role == UserRole.USER and issue.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this ticket.",
        )

    # Filter internal comments for normal users
    if current_user.role == UserRole.USER:
        issue.comments = [c for c in issue.comments if not c.is_internal]

    return issue

@router.put("/{issue_id}/status", response_model=IssueResponse)
def update_issue_status(
    issue_id: int,
    status_data: StatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin)
):
    """Staff or Admin: Update issue status and resolution notes."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    old_status = issue.status
    new_status = status_data.status
    issue.status = new_status

    if status_data.resolution_notes:
        issue.resolution_notes = status_data.resolution_notes

    if new_status == IssueStatus.RESOLVED:
        issue.resolved_at = datetime.now(timezone.utc)
    elif old_status == IssueStatus.RESOLVED and new_status != IssueStatus.RESOLVED:
        issue.resolved_at = None

    db.commit()
    db.refresh(issue)

    # Notify issue reporter
    create_notification(
        db,
        user_id=issue.user_id,
        title=f"Status Update: {issue.tracking_number}",
        message=f"Your issue status was updated to '{new_status.value.replace('_', ' ').capitalize()}'.",
        notification_type=NotificationType.STATUS_CHANGE,
        link=f"/dashboard/issues/{issue.id}"
    )

    log_activity(
        db, action="ISSUE_STATUS_CHANGED", entity_type="issue", entity_id=issue.id,
        user_id=current_user.id, details=f"Changed status from {old_status.value} to {new_status.value}"
    )
    return issue

@router.post("/{issue_id}/assign", response_model=IssueResponse)
def assign_issue(
    issue_id: int,
    assignment_data: AssignmentCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Assign an issue to a staff member."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    staff = db.query(User).filter(User.id == assignment_data.staff_id, User.role == UserRole.STAFF).first()
    if not staff:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff member not found.")

    # Mark previous assignments as not current
    db.query(IssueAssignment).filter(IssueAssignment.issue_id == issue.id).update({"is_current": False})

    new_assignment = IssueAssignment(
        issue_id=issue.id,
        staff_id=staff.id,
        assigned_by=admin.id,
        notes=assignment_data.notes,
        is_current=True
    )
    db.add(new_assignment)

    issue.assigned_staff_id = staff.id
    if issue.status in [IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW]:
        issue.status = IssueStatus.ASSIGNED

    db.commit()
    db.refresh(issue)

    # Notify assigned staff member
    create_notification(
        db,
        user_id=staff.id,
        title="New Ticket Assigned",
        message=f"Ticket #{issue.tracking_number} '{issue.title}' was assigned to you by {admin.full_name}.",
        notification_type=NotificationType.ASSIGNMENT,
        link=f"/staff/issues/{issue.id}"
    )

    # Notify reporter
    create_notification(
        db,
        user_id=issue.user_id,
        title="Staff Specialist Assigned",
        message=f"Staff specialist {staff.full_name} is now investigating your issue #{issue.tracking_number}.",
        notification_type=NotificationType.ASSIGNMENT,
        link=f"/dashboard/issues/{issue.id}"
    )

    log_activity(
        db, action="ISSUE_ASSIGNED", entity_type="issue", entity_id=issue.id,
        user_id=admin.id, details=f"Assigned {issue.tracking_number} to staff {staff.email}"
    )
    return issue

@router.put("/{issue_id}", response_model=IssueResponse)
def update_issue(
    issue_id: int,
    update_data: IssueUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin)
):
    """Admin or Staff: Update priority, category, or metadata of an issue."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    if update_data.title is not None:
        issue.title = update_data.title.strip()
    if update_data.description is not None:
        issue.description = update_data.description.strip()
    if update_data.category_id is not None:
        issue.category_id = update_data.category_id
    if update_data.priority is not None:
        issue.priority = update_data.priority
    if update_data.location is not None:
        issue.location = update_data.location.strip()

    db.commit()
    db.refresh(issue)
    log_activity(
        db, action="ISSUE_UPDATED", entity_type="issue", entity_id=issue.id,
        user_id=current_user.id, details=f"Issue {issue.tracking_number} updated"
    )
    return issue
