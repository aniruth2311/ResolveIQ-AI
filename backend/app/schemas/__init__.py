from app.schemas.user import (
    UserRegister, UserLogin, Token, TokenData, UserResponse, UserUpdate,
    StaffCreate, StaffProfileResponse, StaffProfileUpdate, PasswordReset
)
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.schemas.comment import CommentCreate, CommentResponse, AttachmentResponse
from app.schemas.issue import (
    IssueCreate, IssueUpdate, StatusUpdate, AssignmentCreate,
    IssueResponse, IssueDetailResponse, IssueAssignmentResponse
)
from app.schemas.notification import NotificationResponse
from app.schemas.analytics import (
    AdminDashboardStats, UserDashboardStats, StaffDashboardStats,
    CategoryCount, StatusCount, PriorityCount, MonthlyTrend, StaffWorkloadItem
)
from app.schemas.ai import (
    ClassificationRequest, ClassificationResponse,
    PriorityRequest, PriorityResponse,
    DuplicateCheckRequest, DuplicateCheckResponse, DuplicateMatch,
    ResolutionSuggestionRequest, ResolutionSuggestionResponse,
    ChatbotRequest, ChatbotResponse,
    PlatformInsightsResponse
)
