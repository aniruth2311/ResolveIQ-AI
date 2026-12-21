# ResolveIQ AI – AI-Powered Issue Reporting & Resolution Platform

![ResolveIQ AI](https://img.shields.io/badge/Platform-ResolveIQ%20AI-4f46e5?style=for-the-badge&logo=shield)
![Status](https://img.shields.io/badge/Status-Production%20Ready-emerald?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-Google%20Gemini%202.5%20Flash-06b6d4?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20Tailwind-61DAFB?style=for-the-badge&logo=react)
![Database](https://img.shields.io/badge/Database-MySQL%208.0%20%7C%20SQLAlchemy-4479A1?style=for-the-badge&logo=mysql)

**ResolveIQ AI** is a commercial-grade, full-stack enterprise issue reporting, automated triage, and incident resolution management platform. Designed for modern IT, facilities, and DevOps organizations, it combines automated Google Gemini AI triage with role-based access control, interactive 3D visualizations, and comprehensive telemetry dashboards.

---

## 🌟 Key Features

### 1. User Incident Reporting Portal
- **Interactive 3D Landing Page**: High-performance Three.js cyber scene, real-time KPI telemetry bar, and modern SaaS design.
- **Smart Ticket Submission**: Submit issues with title, rich description, location, category, and file attachments (images, logs, documents up to 10MB).
- **Live AI Auto-Triage**: As you draft your problem description, click "Auto-Triage with AI" to automatically detect the issue category and priority with clear reasoning.
- **AI Duplicate Detection**: Prevents duplicate tickets during outages by warning users if a matching incident is already open.
- **Interactive Lifecycle Tracker**: Visual milestone progress bar (`Submitted` → `Under Review` → `Assigned` → `In Progress` → `Resolved`).
- **Real-Time AI Concierge Chatbot**: Floating 24/7 assistant to answer questions, track tickets by tracking number (`RIQ-2026-XXXX`), and clarify platform policies.
- **In-App Notification Center**: Instant bell alerts when ticket statuses change or staff members post updates.

### 2. Staff Dispatch & Investigation Workspace
- **Dedicated Staff Portal**: Separate `/staff/login` gateway with department and specialization tracking.
- **Assigned Queue Dashboard**: Real-time metrics on assigned tickets, in-progress tasks, pending reviews, and personal workload utilization.
- **Ask AI for Resolution Suggestions**: One-click AI diagnosis providing Root Cause Analysis, 4-step diagnostic workflows, suggested fix, estimated fix time, and preventive countermeasures.
- **One-Click Resolution Insertion**: Copy AI-generated diagnostic workflows straight into resolution summary notes.
- **Dual Communication Channels**: Toggle between posting public responses to users or logging private internal staff investigation notes.
- **Status Workflow Management**: Transition tickets between `Under Review`, `In Progress`, `Resolved`, `Rejected`, or `Reopened`.

### 3. Executive Administrative Console
- **Dedicated Admin Portal**: Separate `/admin/login` gateway with elevated RBAC security and audit logging.
- **Executive Operations Center**: Real-time KPI counters (Total Tickets, In Progress, Resolved, Avg Resolution Hours, 94%+ Resolution Rate).
- **Interactive Recharts Visualizations**:
  - 6-Month Influx vs Resolution Area Chart
  - Category Distribution Donut Chart
  - Status Stage Bar Chart
  - Staff Workload & Capacity Utilization Gauges
- **Gemini Executive Operations Insights**: Proactive AI synthesis of platform bottlenecks, recurring issue patterns, and staff workload directives.
- **Master Ticket Inventory**: Search, filter by category/priority/status, adjust priorities inline, and assign tickets to staff specialists.
- **User Governance & RBAC**: View all users, promote/demote roles, activate/deactivate accounts, and delete users with confirmation safeguards.
- **Staff Directory Management**: Provision staff accounts, set department specializations, and configure max ticket capacity.
- **Category Taxonomy Architecture**: Add, configure, and maintain incident categories for AI classification.
- **Security & Audit Logs**: Immutable chronological record of system events, logins, and status transitions.
- **One-Click Telemetry Export**: Download a comprehensive CSV summary report for external BI or compliance audits.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript, HTML5, CSS3, Tailwind CSS, Framer Motion, Three.js, Recharts, Lucide React, Axios |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2, PyJWT, bcrypt, python-multipart, Uvicorn |
| **Database** | MySQL 8.0 (with automatic local SQLite zero-friction development fallback) |
| **AI Engine** | Google Gemini API (`gemini-2.5-flash`) + Intelligent Rule-Based Offline Fallback Engine |
| **Containerization**| Docker & Docker Compose |

---

## 📁 Project Folder Structure

```
ResolveIQ-AI/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/           # ThreeHeroScene, AIChatbotModal, StatusBadge, PriorityBadge, Navbar, Sidebar
│   │   │   └── layout/           # DashboardLayout
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── pages/
│   │   │   ├── auth/             # UserLogin, AdminLogin, StaffLogin, Register, ForgotPassword
│   │   │   ├── user/             # UserDashboard, CreateIssueModal, IssueDetail, UserProfile
│   │   │   ├── admin/            # AdminDashboard, AdminIssues, AdminUsers, AdminStaff, AdminCategories, AdminActivityLogs
│   │   │   ├── staff/            # StaffDashboard, StaffIssueWorkspace
│   │   │   └── LandingPage.jsx   # Modern 3D SaaS Landing Page
│   │   ├── routes/               # AppRoutes (Protected routes & RBAC guards)
│   │   ├── services/             # Axios API Client
│   │   ├── styles/               # Tailwind CSS & Glassmorphism styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
│
├── backend/
│   ├── app/
│   │   ├── ai/                   # Google Gemini AI Service & Heuristic Fallback
│   │   ├── api/routes/           # auth, users, staff, issues, categories, comments, attachments, notifications, analytics, ai, activity
│   │   ├── core/                 # Settings, JWT, bcrypt security, RBAC dependencies
│   │   ├── database/             # SQLAlchemy engine & session management
│   │   ├── middleware/           # CORS & error handling
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── schemas/              # Pydantic v2 request/response schemas
│   │   ├── services/             # Analytics, activity logging, notification services
│   │   └── main.py               # FastAPI entrypoint
│   ├── uploads/                  # User/Staff file attachments
│   ├── requirements.txt
│   ├── seed.py                   # Initial admin, staff, categories & sample issues seeder
│   ├── .env.example
│   └── Dockerfile
│
├── database/
│   └── schema.sql                # Full MySQL 8.0 DDL relational schema
│
├── docs/
│   └── PROJECT_DOCUMENTATION.md  # Architecture, ERD, State Machine, RBAC Matrix
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 📋 Prerequisites

Before starting, ensure the following are installed on your Windows 11 machine:

1. **Python 3.10, 3.11, or 3.12+**
   - Download from [python.org](https://www.python.org/downloads/)
   - **Crucial**: Check the box **"Add python.exe to PATH"** during installation.
2. **Node.js (v18.0 or v20.0+)**
   - Download from [nodejs.org](https://nodejs.org/) (LTS recommended).
3. **MySQL Server 8.0** *(Optional — see automatic fallback note below)*
   - Download MySQL Community Server or use XAMPP / WampServer.

> [!NOTE]
> **Zero-Friction Fallback:** ResolveIQ AI is configured to automatically use a local SQLite database (`resolveiq.db`) if MySQL is not currently running or configured. You can test and run the full application out-of-the-box immediately without configuring MySQL first, or seamlessly switch to MySQL when ready!

---

## ⚡ Quick Start Guide (Windows 11 PowerShell)

Open **PowerShell** as Administrator or standard user and follow these step-by-step commands.

### Step 1: Open the Project Directory
```powershell
cd C:\ResolveIQ-AI
```

---

### Step 2: Set Up Backend Environment & Dependencies

1. **Create and activate a Python virtual environment:**
```powershell
python -m venv backend\venv
backend\venv\Scripts\Activate.ps1
```

2. **Install backend dependencies:**
```powershell
pip install -r backend\requirements.txt
```

---

### Step 3: Configure Environment Variables

A ready-to-use `.env` file is already provided in `backend/.env`.

If creating a new one:
```powershell
Copy-Item backend\.env.example backend\.env
```

Open `backend\.env` in Notepad or your editor:
```powershell
notepad backend\.env
```

**Key Configuration Settings:**
```env
# For MySQL (Ensure resolveiq_db exists in MySQL):
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/resolveiq_db

# Or for SQLite (enabled by default if MySQL is unavailable):
# DATABASE_URL=sqlite:///./resolveiq.db
ALLOW_SQLITE_FALLBACK=True

# Google Gemini API Key (Get free key from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here
```

*(Note: If you leave `GEMINI_API_KEY` blank, the platform automatically activates its smart offline heuristic triage engine!)*

---

### Step 4: Configure Database & Seed Initial Records

If using MySQL, create the database:
```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS resolveiq_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p resolveiq_db < database\schema.sql
```

Now seed initial categories, admin account, staff specialists, and sample issues:
```powershell
python backend\seed.py
```

You will see:
```text
==================================================
ResolveIQ AI - Seeding Initial Database Records
==================================================
[+] Category created: Hardware & Equipment
[+] Category created: Software & Applications
[+] Category created: Network & Connectivity
[+] Category created: Security & Access
[+] Category created: Facilities & Maintenance
[+] Category created: General & Administrative
[+] Admin created: admin@resolveiq.ai (Password: Admin@123456)
[+] Staff created: staff.alex@resolveiq.ai (Password: Staff@123456)
[+] Regular user created: user@resolveiq.ai (Password: User@123456)
==================================================
```

---

### Step 5: Install Frontend Dependencies

Open a new PowerShell terminal:
```powershell
cd C:\ResolveIQ-AI\frontend
npm install
```

---

### Step 6: Start the Application

You will run the backend and frontend in two separate PowerShell windows.

#### Window 1: Start FastAPI Backend
```powershell
cd C:\ResolveIQ-AI
backend\venv\Scripts\Activate.ps1
uvicorn app.main:app --app-dir backend --reload --port 8000
```
- API Server: **http://127.0.0.1:8000**
- Interactive Swagger API Documentation: **http://127.0.0.1:8000/docs**

#### Window 2: Start React Frontend
```powershell
cd C:\ResolveIQ-AI\frontend
npm run dev
```
- Web Application: **http://localhost:5173**

---

## 🔑 Default Seeded Demo Accounts

You can sign in immediately using these pre-seeded accounts:

| Portal | Role | Email Address | Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Console** (`/admin/login`) | Administrator | `admin@resolveiq.ai` | `Admin@123456` | Full platform control, user/staff management, analytics, issue assignments |
| **Staff Dispatch** (`/staff/login`) | Technical Staff | `staff.alex@resolveiq.ai` | `Staff@123456` | Assigned tickets, AI diagnosis, status updates, internal investigation notes |
| **User Portal** (`/login`) | Standard User | `user@resolveiq.ai` | `User@123456` | Issue reporting, tracking progress, AI chatbot, public comments |

*(Tip: Each login page includes an **"Auto-fill"** demo button for 1-click login!)*

---

## 🐳 Optional: Running with Docker Compose

If you have Docker Desktop installed on Windows, you can start the entire stack (MySQL, FastAPI, and React) with a single command:

```powershell
cd C:\ResolveIQ-AI
docker-compose up --build -d
```
Access points:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- Swagger Docs: `http://localhost:8000/docs`

---

## 🔧 Troubleshooting Guide

### 1. `Activate.ps1 cannot be loaded because running scripts is disabled`
PowerShell on Windows restricts unsigned scripts by default. Run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
Then run `backend\venv\Scripts\Activate.ps1` again.

### 2. MySQL Connection Refused (`WinError 10061` or `WinError 10013`)
- Make sure MySQL service is running: Open Windows Services (`services.msc`) and start `MySQL80`.
- Verify your password in `backend/.env`.
- Or, let the automatic fallback use SQLite by leaving `ALLOW_SQLITE_FALLBACK=True` in `backend/.env`.

### 3. Port 8000 or 5173 Already in Use
Check and terminate the conflicting process:
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess | Stop-Process -Force
```

### 4. Gemini AI Shows "Offline Rule-Based Mode"
- Obtain a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey).
- Open `backend/.env` and paste your key: `GEMINI_API_KEY=AIzaSy...`
- Restart the backend server. The AI banner will update to **Live Google Gemini 2.5 Flash**.

---

## 📄 License
ResolveIQ AI is released under the **MIT License**.
Developed for high-velocity enterprise IT operations and modern incident management.
