from datetime import datetime, timezone
import enum
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey, Numeric, Boolean
from sqlalchemy.orm import relationship
from app.database.session import Base

class IssuePriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class IssueStatus(str, enum.Enum):
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    REJECTED = "rejected"
    REOPENED = "reopened"

class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    tracking_number = Column(String(32), unique=True, nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("issue_categories.id", ondelete="SET NULL"), nullable=True)
    location = Column(String(150), nullable=True)
    priority = Column(Enum(IssuePriority), default=IssuePriority.MEDIUM, nullable=False, index=True)
    status = Column(Enum(IssueStatus), default=IssueStatus.SUBMITTED, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_staff_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    
    # AI Enrichment Fields
    ai_predicted_category = Column(String(100), nullable=True)
    ai_confidence = Column(Numeric(5, 2), nullable=True)
    ai_priority_explanation = Column(Text, nullable=True)
    ai_suggested_resolution = Column(Text, nullable=True)

    resolution_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(
        DateTime, 
        default=lambda: datetime.now(timezone.utc), 
        onupdate=lambda: datetime.now(timezone.utc), 
        nullable=False
    )

    # Relationships
    reporter = relationship("User", foreign_keys=[user_id], back_populates="reported_issues")
    assigned_staff = relationship("User", foreign_keys=[assigned_staff_id], back_populates="assigned_issues")
    category = relationship("IssueCategory", back_populates="issues")
    assignments = relationship("IssueAssignment", back_populates="issue", cascade="all, delete-orphan", order_by="desc(IssueAssignment.assigned_at)")
    comments = relationship("Comment", back_populates="issue", cascade="all, delete-orphan", order_by="asc(Comment.created_at)")
    attachments = relationship("Attachment", back_populates="issue", cascade="all, delete-orphan")

class IssueAssignment(Base):
    __tablename__ = "issue_assignments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    issue_id = Column(Integer, ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True)
    staff_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    notes = Column(Text, nullable=True)
    is_current = Column(Boolean, default=True, nullable=False)
    assigned_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    issue = relationship("Issue", back_populates="assignments")
    staff = relationship("User", foreign_keys=[staff_id])
    assigner = relationship("User", foreign_keys=[assigned_by])
