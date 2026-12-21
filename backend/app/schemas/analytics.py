from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class AdminDashboardStats(BaseModel):
    total_users: int
    total_staff: int
    total_issues: int
    submitted_issues: int
    under_review_issues: int
    assigned_issues: int
    in_progress_issues: int
    resolved_issues: int
    rejected_issues: int
    reopened_issues: int
    avg_resolution_hours: float
    resolution_rate_percent: float

class CategoryCount(BaseModel):
    category: str
    count: int

class StatusCount(BaseModel):
    status: str
    count: int

class PriorityCount(BaseModel):
    priority: str
    count: int

class MonthlyTrend(BaseModel):
    month: str
    total: int
    resolved: int

class StaffWorkloadItem(BaseModel):
    staff_id: int
    name: str
    email: str
    department: str
    active_issues: int
    resolved_issues: int
    max_capacity: int
    utilization_percent: float

class UserDashboardStats(BaseModel):
    my_total_issues: int
    in_progress_issues: int
    resolved_issues: int
    pending_issues: int

class StaffDashboardStats(BaseModel):
    assigned_to_me: int
    in_progress: int
    resolved_by_me: int
    pending_review: int
