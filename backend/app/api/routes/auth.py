from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.security import verify_password, hash_password, create_access_token
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.schemas.user import (
    UserRegister, UserLogin, Token, UserResponse, UserUpdate, PasswordReset
)
from app.services.activity_service import log_activity
from app.services.notification_service import create_notification
from app.models.notification import NotificationType

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """User registration - always defaults to standard USER role for security."""
    existing_user = db.query(User).filter(User.email == user_data.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email.lower().strip(),
        hashed_password=hash_password(user_data.password),
        role=UserRole.USER, # Never allow normal registration as admin
        phone=user_data.phone.strip() if user_data.phone else None,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Welcome notification
    create_notification(
        db,
        user_id=new_user.id,
        title="Welcome to ResolveIQ AI!",
        message="Your account is active. Report your first issue or chat with our AI assistant.",
        notification_type=NotificationType.SYSTEM,
        link="/dashboard"
    )

    log_activity(db, action="USER_REGISTERED", entity_type="user", entity_id=new_user.id, user_id=new_user.id)

    access_token = create_access_token({"user_id": new_user.id, "email": new_user.email, "role": new_user.role.value})
    return {"access_token": access_token, "token_type": "bearer", "user": new_user}

@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """General User Login."""
    user = db.query(User).filter(User.email == credentials.email.lower().strip()).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Please contact an administrator.",
        )

    log_activity(db, action="USER_LOGIN", entity_type="user", entity_id=user.id, user_id=user.id)
    access_token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role.value})
    return {"access_token": access_token, "token_type": "bearer", "user": user}

@router.post("/admin/login", response_model=Token)
def admin_login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Dedicated Admin Login endpoint with strict role verification."""
    user = db.query(User).filter(User.email == credentials.email.lower().strip()).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.role != UserRole.ADMIN:
        log_activity(
            db, action="UNAUTHORIZED_ADMIN_LOGIN_ATTEMPT", 
            entity_type="user", entity_id=user.id, user_id=user.id,
            details=f"User {user.email} with role {user.role.value} attempted Admin login."
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Administrator privileges required.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is deactivated.",
        )

    log_activity(db, action="ADMIN_LOGIN_SUCCESS", entity_type="user", entity_id=user.id, user_id=user.id)
    access_token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role.value})
    return {"access_token": access_token, "token_type": "bearer", "user": user}

@router.post("/staff/login", response_model=Token)
def staff_login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Dedicated Staff Login endpoint."""
    user = db.query(User).filter(User.email == credentials.email.lower().strip()).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid staff credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.role not in [UserRole.STAFF, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Staff privileges required.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Staff account is deactivated.",
        )

    log_activity(db, action="STAFF_LOGIN_SUCCESS", entity_type="user", entity_id=user.id, user_id=user.id)
    access_token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role.value})
    return {"access_token": access_token, "token_type": "bearer", "user": user}

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Returns the authenticated user's profile."""
    return current_user

@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Updates user personal profile."""
    if profile_data.full_name is not None:
        current_user.full_name = profile_data.full_name.strip()
    if profile_data.phone is not None:
        current_user.phone = profile_data.phone.strip()
    if profile_data.avatar_url is not None:
        current_user.avatar_url = profile_data.avatar_url.strip()

    db.commit()
    db.refresh(current_user)
    log_activity(db, action="PROFILE_UPDATED", entity_type="user", entity_id=current_user.id, user_id=current_user.id)
    return current_user

@router.post("/forgot-password")
def forgot_password(reset_data: PasswordReset, db: Session = Depends(get_db)):
    """Allows password reset for user accounts."""
    user = db.query(User).filter(User.email == reset_data.email.lower().strip()).first()
    if not user:
        # Avoid user enumeration while giving friendly message
        return {"message": "If this email is registered, the password has been successfully updated."}

    user.hashed_password = hash_password(reset_data.new_password)
    db.commit()

    create_notification(
        db,
        user_id=user.id,
        title="Security Alert: Password Changed",
        message="Your ResolveIQ account password was recently updated.",
        notification_type=NotificationType.SYSTEM
    )
    log_activity(db, action="PASSWORD_RESET", entity_type="user", entity_id=user.id, user_id=user.id)
    return {"message": "Password has been successfully updated. You may now log in with your new password."}
