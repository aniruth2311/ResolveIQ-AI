from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.models.activity import ActivityLog

router = APIRouter(prefix="/activity", tags=["Activity Logs (Admin)"])

@router.get("")
def get_activity_logs(
    limit: int = Query(50, ge=1, le=200),
    entity_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Retrieve platform audit activity logs."""
    query = db.query(ActivityLog)
    if entity_type:
        query = query.filter(ActivityLog.entity_type == entity_type)
    
    logs = query.order_by(ActivityLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": log.id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "details": log.details,
            "user_email": log.user.email if log.user else "System",
            "created_at": log.created_at
        }
        for log in logs
    ]
