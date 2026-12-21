from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from app.models.user import UserRole

# Authentication Schemas
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None
    role: Optional[str] = None

class PasswordReset(BaseModel):
    email: EmailStr
    new_password: str = Field(..., min_length=6)

# User Profile & Response Schemas
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: UserRole
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: Optional[bool] = None
    role: Optional[UserRole] = None

# Staff Profile Schemas
class StaffProfileResponse(BaseModel):
    id: int
    user_id: int
    department: str
    specialization: Optional[str] = None
    max_assigned_issues: int
    is_available: bool
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class StaffCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(..., min_length=6)
    phone: Optional[str] = None
    department: str = "General Support"
    specialization: Optional[str] = None
    max_assigned_issues: int = 15

class StaffProfileUpdate(BaseModel):
    department: Optional[str] = None
    specialization: Optional[str] = None
    max_assigned_issues: Optional[int] = None
    is_available: Optional[bool] = None

Token.model_rebuild()
