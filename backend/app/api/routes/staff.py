from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.core.dependencies import require_admin, require_staff_or_admin, get_current_user
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.staff import StaffProfile
from app.models.issue import Issue, IssueStatus
from app.schemas.user import StaffCreate, StaffProfileResponse, StaffProfileUpdate, UserResponse
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.models.notification import NotificationType

router = APIRouter(prefix="/staff", tags=["Staff Management"])

@router.get("", response_model=List[dict])
def list_all_staff(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin)
):
    """Retrieve list of all staff members with active workload statistics."""
    staff_users = db.query(User).filter(User.role == UserRole.STAFF).all()
    results = []
    for staff in staff_users:
        profile = staff.staff_profile
        active_tickets = db.query(func.count(Issue.id)).filter(
            Issue.assigned_staff_id == staff.id,
            Issue.status.in_([IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS, IssueStatus.UNDER_REVIEW])
        ).scalar() or 0

        resolved_tickets = db.query(func.count(Issue.id)).filter(
            Issue.assigned_staff_id == staff.id,
            Issue.status == IssueStatus.RESOLVED
        ).scalar() or 0

        results.append({
            "id": staff.id,
            "full_name": staff.full_name,
            "email": staff.email,
            "phone": staff.phone,
            "is_active": staff.is_active,
            "department": profile.department if profile else "General Support",
            "specialization": profile.specialization if profile else None,
            "max_assigned_issues": profile.max_assigned_issues if profile else 15,
            "is_available": profile.is_available if profile else True,
            "active_tickets": active_tickets,
            "resolved_tickets": resolved_tickets,
            "created_at": staff.created_at
        })
    return results

@router.post("", status_code=status.HTTP_201_CREATED)
def create_staff_member(
    staff_data: StaffCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Register a new Staff member and provision a staff profile."""
    existing = db.query(User).filter(User.email == staff_data.email.lower().strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists.",
        )

    new_user = User(
        full_name=staff_data.full_name.strip(),
        email=staff_data.email.lower().strip(),
        hashed_password=hash_password(staff_data.password),
        role=UserRole.STAFF,
        phone=staff_data.phone.strip() if staff_data.phone else None,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create associated StaffProfile
    profile = StaffProfile(
        user_id=new_user.id,
        department=staff_data.department.strip(),
        specialization=staff_data.specialization.strip() if staff_data.specialization else None,
        max_assigned_issues=staff_data.max_assigned_issues,
        is_available=True
    )
    db.add(profile)
    db.commit()

    create_notification(
        db,
        user_id=new_user.id,
        title="Welcome to the ResolveIQ Staff Team!",
        message=f"You have been added to the {staff_data.department} team.",
        notification_type=NotificationType.SYSTEM,
        link="/staff/dashboard"
    )

    log_activity(
        db, action="ADMIN_CREATED_STAFF", entity_type="staff", entity_id=new_user.id,
        user_id=admin.id, details=f"Admin {admin.email} created staff account {new_user.email}"
    )
    return {"message": "Staff member created successfully", "user_id": new_user.id}

@router.put("/{staff_id}/profile")
def update_staff_profile(
    staff_id: int,
    profile_data: StaffProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update staff operational profile (department, specialization, availability)."""
    # Allowed if admin or the staff member themselves
    if current_user.role != UserRole.ADMIN and current_user.id != staff_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own staff profile.",
        )

    profile = db.query(StaffProfile).filter(StaffProfile.user_id == staff_id).first()
    if not profile:
        # Create one if missing
        profile = StaffProfile(user_id=staff_id)
        db.add(profile)

    if profile_data.department is not None:
        profile.department = profile_data.department.strip()
    if profile_data.specialization is not None:
        profile.specialization = profile_data.specialization.strip()
    if profile_data.max_assigned_issues is not None:
        profile.max_assigned_issues = profile_data.max_assigned_issues
    if profile_data.is_available is not None:
        profile.is_available = profile_data.is_available

    db.commit()
    db.refresh(profile)
    return {"message": "Staff profile updated successfully"}
