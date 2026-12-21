import os
import sys
from datetime import datetime, timedelta, timezone

# Add backend directory to sys.path so app modules are resolved
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import Base, engine, SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.staff import StaffProfile
from app.models.category import IssueCategory
from app.models.issue import Issue, IssueStatus, IssuePriority, IssueAssignment
from app.models.comment import Comment
from app.models.notification import Notification, NotificationType

def seed_database():
    print("==================================================")
    print("ResolveIQ AI - Seeding Initial Database Records")
    print("==================================================")
    
    # 1. Ensure schema exists
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 2. Seed Default Categories
        categories_data = [
            {"name": "Hardware & Equipment", "description": "Laptops, workstations, displays, peripherals, and printers", "icon": "Cpu"},
            {"name": "Software & Applications", "description": "SaaS tools, operating systems, internal apps, and bug reports", "icon": "Code"},
            {"name": "Network & Connectivity", "description": "Wi-Fi, VPN, switches, fiber connections, and routing", "icon": "Wifi"},
            {"name": "Security & Access", "description": "Permissions, MFA, credentials, phishing alerts, and access requests", "icon": "ShieldAlert"},
            {"name": "Facilities & Maintenance", "description": "HVAC, lighting, physical office spaces, and power utilities", "icon": "Building"},
            {"name": "General & Administrative", "description": "General inquiries, asset management, and onboarding requests", "icon": "HelpCircle"}
        ]

        cat_map = {}
        for c_data in categories_data:
            cat = db.query(IssueCategory).filter(IssueCategory.name == c_data["name"]).first()
            if not cat:
                cat = IssueCategory(**c_data)
                db.add(cat)
                db.commit()
                db.refresh(cat)
                print(f"[+] Category created: {cat.name}")
            cat_map[cat.name] = cat

        # 3. Seed Admin Account
        admin_email = "admin@resolveiq.ai"
        admin_user = db.query(User).filter(User.email == admin_email).first()
        if not admin_user:
            admin_user = User(
                full_name="System Administrator",
                email=admin_email,
                hashed_password=hash_password("Admin@123456"),
                role=UserRole.ADMIN,
                phone="+1 (555) 019-2831",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print(f"[+] Admin created: {admin_user.email} (Password: Admin@123456)")
        else:
            print(f"[*] Admin already exists: {admin_user.email}")

        # 4. Seed Staff Accounts
        staff_data = [
            {
                "full_name": "Alex Chen",
                "email": "staff.alex@resolveiq.ai",
                "department": "Network & Connectivity",
                "specialization": "Cisco, Meraki, VPN Gateways, DNS Routing",
                "phone": "+1 (555) 018-9921"
            },
            {
                "full_name": "Sarah Miller",
                "email": "staff.sarah@resolveiq.ai",
                "department": "Hardware & Equipment",
                "specialization": "MacBook / ThinkPad diagnostics, Dell monitors, Peripherals",
                "phone": "+1 (555) 018-4455"
            },
            {
                "full_name": "David Kumar",
                "email": "staff.david@resolveiq.ai",
                "department": "Software & Applications",
                "specialization": "Kubernetes, Cloud Infrastructure, Docker, Microservices",
                "phone": "+1 (555) 018-7711"
            }
        ]

        staff_users = []
        for s in staff_data:
            s_user = db.query(User).filter(User.email == s["email"]).first()
            if not s_user:
                s_user = User(
                    full_name=s["full_name"],
                    email=s["email"],
                    hashed_password=hash_password("Staff@123456"),
                    role=UserRole.STAFF,
                    phone=s["phone"],
                    is_active=True
                )
                db.add(s_user)
                db.commit()
                db.refresh(s_user)

                profile = StaffProfile(
                    user_id=s_user.id,
                    department=s["department"],
                    specialization=s["specialization"],
                    max_assigned_issues=15,
                    is_available=True
                )
                db.add(profile)
                db.commit()
                print(f"[+] Staff created: {s_user.email} (Password: Staff@123456)")
            staff_users.append(s_user)

        # 5. Seed Standard User
        user_email = "user@resolveiq.ai"
        regular_user = db.query(User).filter(User.email == user_email).first()
        if not regular_user:
            regular_user = User(
                full_name="Jane Doe",
                email=user_email,
                hashed_password=hash_password("User@123456"),
                role=UserRole.USER,
                phone="+1 (555) 012-3456",
                is_active=True
            )
            db.add(regular_user)
            db.commit()
            db.refresh(regular_user)
            print(f"[+] Regular user created: {regular_user.email} (Password: User@123456)")

        # 6. Seed Sample Realistic Issues
        existing_issues = db.query(Issue).count()
        if existing_issues == 0:
            print("[*] Creating sample issues for realistic dashboard visualization...")
            sample_issues = [
                {
                    "tracking_number": "RIQ-2026-1042",
                    "title": "4th Floor Conference Room Wi-Fi Dropping Periodically",
                    "description": "During client video conferences in Room 402, the 5GHz access point drops signal every 15-20 minutes causing Zoom call timeouts.",
                    "category": "Network & Connectivity",
                    "location": "HQ Building 2, Room 402",
                    "priority": IssuePriority.HIGH,
                    "status": IssueStatus.IN_PROGRESS,
                    "staff_idx": 0,
                    "ai_pred_cat": "Network & Connectivity",
                    "ai_conf": 0.94,
                    "ai_prio_exp": "Repeated video disruption during high-profile client meetings impacts company operations.",
                    "resolution_notes": "Identified channel interference from adjacent building AP. Switched channel to 44 DFS and updated AP firmware."
                },
                {
                    "tracking_number": "RIQ-2026-1088",
                    "title": "Dual Monitor HDMI Signal Flickering on Docking Station",
                    "description": "After updating Windows 11 graphics drivers, the secondary display turns black for 2 seconds every few minutes when connected through the Thunderbolt dock.",
                    "category": "Hardware & Equipment",
                    "location": "Finance Department, Desk 14",
                    "priority": IssuePriority.MEDIUM,
                    "status": IssueStatus.RESOLVED,
                    "staff_idx": 1,
                    "ai_pred_cat": "Hardware & Equipment",
                    "ai_conf": 0.96,
                    "ai_prio_exp": "Hardware peripheral instability causing moderate productivity friction.",
                    "resolution_notes": "Updated Thunderbolt dock firmware to v1.42 and replaced faulty high-speed HDMI 2.1 cable. Verified stable for 4 hours.",
                    "resolved": True
                },
                {
                    "tracking_number": "RIQ-2026-1124",
                    "title": "Database Connection Pool Exhaustion in Billing Microservice",
                    "description": "Intermittent HTTP 504 Gateway Timeouts reported on end-of-month invoice generation. Connection pool metrics show 100% saturation.",
                    "category": "Software & Applications",
                    "location": "Cloud Cluster us-east-1",
                    "priority": IssuePriority.CRITICAL,
                    "status": IssueStatus.UNDER_REVIEW,
                    "staff_idx": 2,
                    "ai_pred_cat": "Software & Applications",
                    "ai_conf": 0.98,
                    "ai_prio_exp": "Direct impact on billing and revenue collection pipeline with customer-facing timeouts."
                },
                {
                    "tracking_number": "RIQ-2026-1150",
                    "title": "Request for Production AWS Read-Only IAM Role Access",
                    "description": "Need read-only CloudWatch and S3 bucket access to audit telemetry logs for the quarterly compliance review.",
                    "category": "Security & Access",
                    "location": "Remote / VPN",
                    "priority": IssuePriority.LOW,
                    "status": IssueStatus.SUBMITTED,
                    "staff_idx": None,
                    "ai_pred_cat": "Security & Access",
                    "ai_conf": 0.91,
                    "ai_prio_exp": "Standard compliance read access request with no immediate production blockage."
                },
                {
                    "tracking_number": "RIQ-2026-1175",
                    "title": "HVAC Temperature Sensor Fault in Server Rack Room A",
                    "description": "Ambient server room temperature increased to 79°F. CRAC unit 2 is displaying diagnostic code E-04 sensor failure.",
                    "category": "Facilities & Maintenance",
                    "location": "Server Room Data Center A",
                    "priority": IssuePriority.CRITICAL,
                    "status": IssueStatus.ASSIGNED,
                    "staff_idx": 1,
                    "ai_pred_cat": "Facilities & Maintenance",
                    "ai_conf": 0.95,
                    "ai_prio_exp": "Thermal runaway risk in mission-critical server room requires immediate HVAC dispatch."
                }
            ]

            now = datetime.now(timezone.utc)
            for item in sample_issues:
                assigned_staff_id = staff_users[item["staff_idx"]].id if item["staff_idx"] is not None else None
                resolved_time = (now - timedelta(hours=3)) if item.get("resolved") else None

                issue = Issue(
                    tracking_number=item["tracking_number"],
                    title=item["title"],
                    description=item["description"],
                    category_id=cat_map[item["category"]].id,
                    location=item["location"],
                    priority=item["priority"],
                    status=item["status"],
                    user_id=regular_user.id,
                    assigned_staff_id=assigned_staff_id,
                    ai_predicted_category=item["ai_pred_cat"],
                    ai_confidence=item["ai_conf"],
                    ai_priority_explanation=item["ai_prio_exp"],
                    resolution_notes=item.get("resolution_notes"),
                    resolved_at=resolved_time,
                    created_at=now - timedelta(days=2)
                )
                db.add(issue)
                db.commit()
                db.refresh(issue)

                if assigned_staff_id:
                    assign = IssueAssignment(
                        issue_id=issue.id,
                        staff_id=assigned_staff_id,
                        assigned_by=admin_user.id,
                        notes="Assigned based on specialization.",
                        is_current=True,
                        assigned_at=now - timedelta(days=1)
                    )
                    db.add(assign)

                # Add sample comments
                c1 = Comment(
                    issue_id=issue.id,
                    user_id=regular_user.id,
                    comment_text="Issue first observed at 09:15 AM this morning.",
                    is_internal=False,
                    created_at=now - timedelta(hours=20)
                )
                db.add(c1)

                if assigned_staff_id:
                    c2 = Comment(
                        issue_id=issue.id,
                        user_id=assigned_staff_id,
                        comment_text="I am actively investigating the diagnostic logs now.",
                        is_internal=False,
                        created_at=now - timedelta(hours=14)
                    )
                    db.add(c2)

                db.commit()
                print(f"[+] Seeded issue: {issue.tracking_number} - {issue.title}")

        print("\n==================================================")
        print("Database seeding completed successfully!")
        print("Default Logins:")
        print("  Admin: admin@resolveiq.ai / Admin@123456")
        print("  Staff: staff.alex@resolveiq.ai / Staff@123456")
        print("  User:  user@resolveiq.ai / User@123456")
        print("==================================================")

    except Exception as e:
        print(f"[!] Seeding error: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
