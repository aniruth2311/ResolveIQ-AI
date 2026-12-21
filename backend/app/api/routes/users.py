from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_admin
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, UserUpdate
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.models.notification import NotificationType

router = APIRouter(prefix="/users", tags=["User Management (Admin)"])

@router.get("", response_model=List[UserResponse])
def get_all_users(
    role: Optional[str] = Query(None, description="Filter by role: user, staff, admin"),
    search: Optional[str] = Query(None, description="Search by name or email"),
    is_active: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Retrieve all users with optional filters."""
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter((User.full_name.ilike(s)) | (User.email.ilike(s)))
    
    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
    return users

@router.get("/{user_id}", response_model=UserResponse)
def get_user_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Retrieve a single user's details."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

@router.put("/{user_id}", response_model=UserResponse)
def update_user_by_admin(
    user_id: int,
    update_data: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Update user details, role, or active status."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Prevent admin from deactivating their own account
    if user.id == admin.id and update_data.is_active is False:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own administrative account.",
        )

    if update_data.full_name is not None:
        user.full_name = update_data.full_name.strip()
    if update_data.phone is not None:
        user.phone = update_data.phone.strip()
    if update_data.role is not None:
        user.role = update_data.role
    if update_data.is_active is not None:
        user.is_active = update_data.is_active
        action_msg = "activated" if user.is_active else "deactivated"
        create_notification(
            db,
            user_id=user.id,
            title=f"Account Status Changed",
            message=f"Your ResolveIQ AI account was {action_msg} by an administrator.",
            notification_type=NotificationType.SYSTEM
        )

    db.commit()
    db.refresh(user)
    log_activity(
        db, action="ADMIN_UPDATED_USER", entity_type="user", entity_id=user.id,
        user_id=admin.id, details=f"Admin {admin.email} modified user {user.email}"
    )
    return user

@router.delete("/{user_id}")
def delete_user_by_admin(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Delete a user account with verification."""
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own administrative account.",
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    email = user.email
    db.delete(user)
    db.commit()
    log_activity(
        db, action="ADMIN_DELETED_USER", entity_type="user", entity_id=user_id,
        user_id=admin.id, details=f"Admin {admin.email} deleted user {email}"
    )
    return {"message": f"User {email} has been permanently deleted."}
