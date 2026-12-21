# ResolveIQ AI – Technical Documentation & Architecture Guide

ResolveIQ AI is an intelligent enterprise issue reporting, automated triage, and incident resolution management platform powered by Google Gemini AI, FastAPI, React (Vite), and MySQL.

---

## 1. System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React.js + Vite)"]
        UI_User["User Portal (/dashboard)"]
        UI_Staff["Staff Workspace (/staff/dashboard)"]
        UI_Admin["Admin Console (/admin/dashboard)"]
        ThreeCanvas["Three.js 3D Interactive Hero Canvas"]
        AIChatbot["AI Concierge Chatbot Widget"]
    end

    subgraph API_Gateway["FastAPI Backend (REST API)"]
        AuthMiddleware["JWT Authentication & RBAC Middleware"]
        IssueRouter["/api/issues Router"]
        AIRouter["/api/ai Router"]
        AnalyticsRouter["/api/analytics Router"]
        StaffRouter["/api/staff Router"]
        UsersRouter["/api/users Router"]
    end

    subgraph AI_Engine["AI Intelligence Layer"]
        GeminiService["Google Gemini API (gemini-2.5-flash)"]
        FallbackEngine["Smart Rule-Based Triage Engine"]
    end

    subgraph Storage["Data & File Layer"]
        MySQL_DB[("MySQL Database (resolveiq_db)")]
        UploadStorage["Local Encrypted Uploads (/uploads)"]
    end

    Client -->|Axios JSON + Bearer JWT| AuthMiddleware
    AuthMiddleware --> IssueRouter
    AuthMiddleware --> AIRouter
    AuthMiddleware --> AnalyticsRouter
    AuthMiddleware --> StaffRouter
    AuthMiddleware --> UsersRouter

    AIRouter --> GeminiService
    AIRouter -.->|Fallback if no API key| FallbackEngine

    IssueRouter --> MySQL_DB
    AnalyticsRouter --> MySQL_DB
    StaffRouter --> MySQL_DB
    UsersRouter --> MySQL_DB
```

---

## 2. Database Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ issues : "reports"
    users ||--o{ comments : "writes"
    users ||--o{ notifications : "receives"
    users ||--o{ activity_logs : "triggers"
    users ||--o| staff_profiles : "has"
    users ||--o{ issue_assignments : "assigns/assigned"

    issue_categories ||--o{ issues : "classifies"
    issues ||--o{ comments : "contains"
    issues ||--o{ attachments : "holds"
    issues ||--o{ issue_assignments : "tracks"

    users {
        int id PK
        string full_name
        string email UK
        string hashed_password
        enum role "user, staff, admin"
        string phone
        string avatar_url
        boolean is_active
        datetime created_at
    }

    staff_profiles {
        int id PK
        int user_id FK
        string department
        string specialization
        int max_assigned_issues
        boolean is_available
    }

    issue_categories {
        int id PK
        string name UK
        text description
        string icon
        boolean is_active
    }

    issues {
        int id PK
        string tracking_number UK
        string title
        text description
        int category_id FK
        string location
        enum priority "low, medium, high, critical"
        enum status "submitted, under_review, assigned, in_progress, resolved, rejected, reopened"
        int user_id FK
        int assigned_staff_id FK
        string ai_predicted_category
        decimal ai_confidence
        text ai_priority_explanation
        text ai_suggested_resolution
        text resolution_notes
        datetime resolved_at
        datetime created_at
    }

    comments {
        int id PK
        int issue_id FK
        int user_id FK
        text comment_text
        boolean is_internal
        datetime created_at
    }

    attachments {
        int id PK
        int issue_id FK
        int uploader_id FK
        string file_name
        string file_path
        bigint file_size
        string mime_type
        datetime created_at
    }

    notifications {
        int id PK
        int user_id FK
        string title
        text message
        string link
        boolean is_read
        enum notification_type
        datetime created_at
    }

    activity_logs {
        int id PK
        int user_id FK
        string action
        string entity_type
        int entity_id
        text details
        string ip_address
        datetime created_at
    }
```

---

## 3. Incident Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Submitted : User submits issue
    Submitted --> Under_Review : Admin/AI triage
    Under_Review --> Assigned : Admin assigns Staff
    Submitted --> Assigned : Direct assignment
    Assigned --> In_Progress : Staff starts investigation
    In_Progress --> Resolved : Staff submits fix & resolution notes
    In_Progress --> Rejected : Staff/Admin determines invalid
    Under_Review --> Rejected : Duplicate or out-of-scope
    Resolved --> Reopened : Problem recurs
    Reopened --> In_Progress : Re-investigation
    Resolved --> [*] : Verified closed
    Rejected --> [*] : Closed
```

---

## 4. Role-Based Access Control (RBAC) Matrix

| Feature / Action | Normal User | Staff Specialist | System Administrator |
| :--- | :---: | :---: | :---: |
| Report New Incident | ✅ | ✅ | ✅ |
| Live AI Triage Assistant | ✅ | ✅ | ✅ |
| View Personal Tickets | ✅ | ✅ | ✅ |
| View All Platform Tickets | ❌ | ❌ | ✅ |
| View Assigned Tickets | ❌ | ✅ | ✅ |
| Staff Investigation Workspace | ❌ | ✅ | ✅ |
| Ask AI for Resolution Diagnosis | ❌ | ✅ | ✅ |
| Post Public Comment | ✅ | ✅ | ✅ |
| Post Internal Investigation Note | ❌ | ✅ | ✅ |
| Change Ticket Priority | ❌ | ✅ | ✅ |
| Change Ticket Status | ❌ | ✅ | ✅ |
| Assign / Reassign Staff | ❌ | ❌ | ✅ |
| Executive AI Insights & Recharts | ❌ | ❌ | ✅ |
| User Account Management | ❌ | ❌ | ✅ |
| Staff Roster Management | ❌ | ❌ | ✅ |
| Category Architecture Management | ❌ | ❌ | ✅ |
| Export Telemetry CSV Reports | ❌ | ❌ | ✅ |
| View Audit Trail Logs | ❌ | ❌ | ✅ |

---

## 5. Google Gemini AI Engine Architecture

ResolveIQ AI communicates with Google Gemini API (`gemini-2.5-flash`) for five key operational capabilities:

1. **Issue Classification**: Evaluates unstructured incident text against active taxonomy categories with confidence rating.
2. **Priority Assessment**: Evaluates business impact, keywords, and safety/security urgency to assign `low`, `medium`, `high`, or `critical`.
3. **Duplicate Detection**: Computes semantic similarity between new submissions and open backlog tickets to prevent duplicate tickets during major outages.
4. **Resolution Diagnosis**: Generates root-cause analysis, 4-step diagnostic workflows, and preventive countermeasures for support staff.
5. **AI Concierge Chatbot**: Multi-turn conversational assistant answering user questions, tracking tickets by code (`RIQ-2026-XXXX`), and clarifying policies.
6. **Executive Insights**: Ingests platform metrics, category ratios, and resolution rates to output high-level operations summaries and bottleneck alerts for admins.

### Graceful Fallback Protocol
If `GEMINI_API_KEY` is not provided in `backend/.env`, the application automatically activates its **Smart Heuristic Fallback Engine**. The UI displays an honest banner indicating fallback mode and provides full keyword-based categorization, severity detection, and suggested troubleshooting without throwing HTTP 500 errors.

---

## 6. Security & Hardening

- **JWT Bearer Authentication**: Uses HS256 signed JSON Web Tokens with configurable expiration (`ACCESS_TOKEN_EXPIRE_MINUTES`).
- **Cryptographic Password Hashing**: Hashed with bcrypt and unique per-user salts.
- **Strict Role Verification**: Protected endpoints enforce dependency injection checks via `require_admin`, `require_staff`, or `require_staff_or_admin`. Normal registration endpoints are hardcoded to `role = USER` to prevent privilege escalation.
- **SQL Injection Prevention**: Built entirely on SQLAlchemy ORM with parameterized queries.
- **Upload Validation**: File uploads enforce strict extension whitelisting (`.png`, `.jpg`, `.pdf`, `.txt`, `.log`, `.doc`, `.docx`) and max 10MB limits, stored with collision-resistant UUID filenames.
- **Audit Logging**: Sensitive administrative actions and ticket state transitions are immutably logged to `activity_logs`.
