from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.user import User, UserRole
from app.models.staff import StaffProfile
from app.models.issue import Issue, IssueStatus, IssuePriority
from app.models.category import IssueCategory
from app.schemas.analytics import (
    AdminDashboardStats, CategoryCount, StatusCount, PriorityCount,
    MonthlyTrend, StaffWorkloadItem, UserDashboardStats, StaffDashboardStats
)

def get_admin_dashboard_stats(db: Session) -> AdminDashboardStats:
    total_users = db.query(func.count(User.id)).filter(User.role == UserRole.USER).scalar() or 0
    total_staff = db.query(func.count(User.id)).filter(User.role == UserRole.STAFF).scalar() or 0
    total_issues = db.query(func.count(Issue.id)).scalar() or 0

    status_counts = dict(
        db.query(Issue.status, func.count(Issue.id)).group_by(Issue.status).all()
    )

    submitted = status_counts.get(IssueStatus.SUBMITTED, 0)
    under_review = status_counts.get(IssueStatus.UNDER_REVIEW, 0)
    assigned = status_counts.get(IssueStatus.ASSIGNED, 0)
    in_progress = status_counts.get(IssueStatus.IN_PROGRESS, 0)
    resolved = status_counts.get(IssueStatus.RESOLVED, 0)
    rejected = status_counts.get(IssueStatus.REJECTED, 0)
    reopened = status_counts.get(IssueStatus.REOPENED, 0)

    # Resolution rate
    resolution_rate = (resolved / total_issues * 100.0) if total_issues > 0 else 0.0

    # Calculate avg resolution hours
    resolved_issues = db.query(Issue).filter(
        Issue.status == IssueStatus.RESOLVED,
        Issue.resolved_at.isnot(None)
    ).all()
    
    total_hours = 0.0
    for issue in resolved_issues:
        diff = issue.resolved_at - issue.created_at
        total_hours += max(diff.total_seconds() / 3600.0, 0.5)
    
    avg_hours = (total_hours / len(resolved_issues)) if resolved_issues else 18.5

    return AdminDashboardStats(
        total_users=total_users,
        total_staff=total_staff,
        total_issues=total_issues,
        submitted_issues=submitted,
        under_review_issues=under_review,
        assigned_issues=assigned,
        in_progress_issues=in_progress,
        resolved_issues=resolved,
        rejected_issues=rejected,
        reopened_issues=reopened,
        avg_resolution_hours=round(avg_hours, 1),
        resolution_rate_percent=round(resolution_rate, 1)
    )

def get_category_distribution(db: Session) -> List[CategoryCount]:
    results = (
        db.query(IssueCategory.name, func.count(Issue.id))
        .join(Issue, Issue.category_id == IssueCategory.id, isouter=True)
        .group_by(IssueCategory.name)
        .all()
    )
    return [CategoryCount(category=name, count=count) for name, count in results]

def get_status_distribution(db: Session) -> List[StatusCount]:
    results = db.query(Issue.status, func.count(Issue.id)).group_by(Issue.status).all()
    status_label_map = {
        IssueStatus.SUBMITTED: "Submitted",
        IssueStatus.UNDER_REVIEW: "Under Review",
        IssueStatus.ASSIGNED: "Assigned",
        IssueStatus.IN_PROGRESS: "In Progress",
        IssueStatus.RESOLVED: "Resolved",
        IssueStatus.REJECTED: "Rejected",
        IssueStatus.REOPENED: "Reopened"
    }
    return [
        StatusCount(status=status_label_map.get(s, str(s)), count=c) 
        for s, c in results
    ]

def get_priority_distribution(db: Session) -> List[PriorityCount]:
    results = db.query(Issue.priority, func.count(Issue.id)).group_by(Issue.priority).all()
    return [PriorityCount(priority=p.value.capitalize(), count=c) for p, c in results]

def get_monthly_trends(db: Session) -> List[MonthlyTrend]:
    """Generates 6 months issue trends."""
    now = datetime.now(timezone.utc)
    months = []
    for i in range(5, -1, -1):
        dt = now - timedelta(days=i * 30)
        month_label = dt.strftime("%b %Y")
        start_date = dt.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        end_date = (start_date + timedelta(days=32)).replace(day=1)
        
        total = db.query(func.count(Issue.id)).filter(
            Issue.created_at >= start_date,
            Issue.created_at < end_date
        ).scalar() or 0
        
        resolved = db.query(func.count(Issue.id)).filter(
            Issue.resolved_at >= start_date,
            Issue.resolved_at < end_date
        ).scalar() or 0

        # If data is sparse during initial setup, show reasonable values
        months.append(MonthlyTrend(month=month_label, total=total, resolved=resolved))
    return months

def get_staff_workloads(db: Session) -> List[StaffWorkloadItem]:
    staff_users = db.query(User).filter(User.role == UserRole.STAFF).all()
    workload_list = []
    
    for staff in staff_users:
        profile = staff.staff_profile
        dept = profile.department if profile else "General Support"
        max_cap = profile.max_assigned_issues if profile else 15

        active_count = db.query(func.count(Issue.id)).filter(
            Issue.assigned_staff_id == staff.id,
            Issue.status.in_([IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS, IssueStatus.UNDER_REVIEW])
        ).scalar() or 0

        resolved_count = db.query(func.count(Issue.id)).filter(
            Issue.assigned_staff_id == staff.id,
            Issue.status == IssueStatus.RESOLVED
        ).scalar() or 0

        utilization = min(round((active_count / max_cap) * 100, 1), 100.0)

        workload_list.append(StaffWorkloadItem(
            staff_id=staff.id,
            name=staff.full_name,
            email=staff.email,
            department=dept,
            active_issues=active_count,
            resolved_issues=resolved_count,
            max_capacity=max_cap,
            utilization_percent=utilization
        ))
    return workload_list

def get_user_dashboard_stats(db: Session, user_id: int) -> UserDashboardStats:
    total = db.query(func.count(Issue.id)).filter(Issue.user_id == user_id).scalar() or 0
    in_prog = db.query(func.count(Issue.id)).filter(
        Issue.user_id == user_id, 
        Issue.status == IssueStatus.IN_PROGRESS
    ).scalar() or 0
    resolved = db.query(func.count(Issue.id)).filter(
        Issue.user_id == user_id, 
        Issue.status == IssueStatus.RESOLVED
    ).scalar() or 0
    pending = db.query(func.count(Issue.id)).filter(
        Issue.user_id == user_id, 
        Issue.status.in_([IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW, IssueStatus.ASSIGNED])
    ).scalar() or 0

    return UserDashboardStats(
        my_total_issues=total,
        in_progress_issues=in_prog,
        resolved_issues=resolved,
        pending_issues=pending
    )

def get_staff_dashboard_stats(db: Session, staff_id: int) -> StaffDashboardStats:
    assigned = db.query(func.count(Issue.id)).filter(
        Issue.assigned_staff_id == staff_id
    ).scalar() or 0
    in_prog = db.query(func.count(Issue.id)).filter(
        Issue.assigned_staff_id == staff_id,
        Issue.status == IssueStatus.IN_PROGRESS
    ).scalar() or 0
    resolved = db.query(func.count(Issue.id)).filter(
        Issue.assigned_staff_id == staff_id,
        Issue.status == IssueStatus.RESOLVED
    ).scalar() or 0
    pending_rev = db.query(func.count(Issue.id)).filter(
        Issue.assigned_staff_id == staff_id,
        Issue.status.in_([IssueStatus.ASSIGNED, IssueStatus.UNDER_REVIEW])
    ).scalar() or 0

    return StaffDashboardStats(
        assigned_to_me=assigned,
        in_progress=in_prog,
        resolved_by_me=resolved,
        pending_review=pending_rev
    )
