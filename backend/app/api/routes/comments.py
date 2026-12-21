from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.issue import Issue
from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentResponse
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.models.notification import NotificationType

router = APIRouter(prefix="/comments", tags=["Comments"])

@router.post("/{issue_id}", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def add_comment(
    issue_id: int,
    comment_data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add a comment or internal investigation note to an issue."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    # Authorization
    if current_user.role == UserRole.USER and issue.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    # Only Staff and Admin can flag comments as internal notes
    is_internal = comment_data.is_internal if current_user.role in [UserRole.STAFF, UserRole.ADMIN] else False

    new_comment = Comment(
        issue_id=issue.id,
        user_id=current_user.id,
        comment_text=comment_data.comment_text.strip(),
        is_internal=is_internal
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    # Dispatch notification to other party if not internal
    if not is_internal:
        if current_user.id == issue.user_id and issue.assigned_staff_id:
            create_notification(
                db,
                user_id=issue.assigned_staff_id,
                title=f"New comment on {issue.tracking_number}",
                message=f"{current_user.full_name}: {new_comment.comment_text[:80]}...",
                notification_type=NotificationType.COMMENT,
                link=f"/staff/issues/{issue.id}"
            )
        elif current_user.id != issue.user_id:
            create_notification(
                db,
                user_id=issue.user_id,
                title=f"Staff Response on {issue.tracking_number}",
                message=f"{current_user.full_name}: {new_comment.comment_text[:80]}...",
                notification_type=NotificationType.COMMENT,
                link=f"/dashboard/issues/{issue.id}"
            )

    log_activity(
        db, action="COMMENT_ADDED", entity_type="comment", entity_id=new_comment.id,
        user_id=current_user.id, details=f"Added comment on issue {issue.tracking_number}"
    )
    return new_comment

@router.get("/{issue_id}", response_model=List[CommentResponse])
def get_comments(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve comments for an issue."""
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

    query = db.query(Comment).filter(Comment.issue_id == issue_id)
    if current_user.role == UserRole.USER:
        query = query.filter(Comment.is_internal == False)

    return query.order_by(Comment.created_at.asc()).all()
