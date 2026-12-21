from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.schemas.user import UserResponse

class CommentCreate(BaseModel):
    comment_text: str
    is_internal: bool = False

class CommentResponse(BaseModel):
    id: int
    issue_id: int
    user_id: int
    comment_text: str
    is_internal: bool
    created_at: datetime
    author: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class AttachmentResponse(BaseModel):
    id: int
    issue_id: int
    uploader_id: int
    file_name: str
    file_path: str
    file_size: int
    mime_type: str
    created_at: datetime
    uploader: Optional[UserResponse] = None

    class Config:
        from_attributes = True
