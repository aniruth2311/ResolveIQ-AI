import csv
import io
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_admin, get_current_user, require_staff
from app.models.user import User
from app.models.issue import Issue
from app.services.analytics_service import (
    get_admin_dashboard_stats, get_category_distribution, get_status_distribution,
    get_priority_distribution, get_monthly_trends, get_staff_workloads,
    get_user_dashboard_stats, get_staff_dashboard_stats
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/admin")
def get_admin_analytics(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Comprehensive analytics dashboard payload."""
    stats = get_admin_dashboard_stats(db)
    categories = get_category_distribution(db)
    statuses = get_status_distribution(db)
    priorities = get_priority_distribution(db)
    trends = get_monthly_trends(db)
    staff_workload = get_staff_workloads(db)

    return {
        "stats": stats,
        "categories": categories,
        "statuses": statuses,
        "priorities": priorities,
        "trends": trends,
        "staff_workload": staff_workload
    }

@router.get("/user")
def get_user_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """User: Personal issue reporting metrics."""
    return get_user_dashboard_stats(db, current_user.id)

@router.get("/staff")
def get_staff_analytics(
    db: Session = Depends(get_db),
    staff: User = Depends(require_staff)
):
    """Staff: Personal assigned workload metrics."""
    return get_staff_dashboard_stats(db, staff.id)

@router.get("/export-report")
def export_csv_report(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Export complete CSV report of all tickets and metrics."""
    issues = db.query(Issue).order_by(Issue.created_at.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Tracking Number", "Title", "Category", "Priority", "Status",
        "Reporter Email", "Assigned Staff", "Location", "Created At", "Resolved At"
    ])

    for issue in issues:
        writer.writerow([
            issue.tracking_number,
            issue.title,
            issue.category.name if issue.category else "Uncategorized",
            issue.priority.value.upper(),
            issue.status.value.replace("_", " ").upper(),
            issue.reporter.email if issue.reporter else "N/A",
            issue.assigned_staff.full_name if issue.assigned_staff else "Unassigned",
            issue.location or "N/A",
            issue.created_at.strftime("%Y-%m-%d %H:%M:%S") if issue.created_at else "",
            issue.resolved_at.strftime("%Y-%m-%d %H:%M:%S") if issue.resolved_at else ""
        ])

    csv_data = output.getvalue()
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=resolveiq_issues_report.csv"}
    )
