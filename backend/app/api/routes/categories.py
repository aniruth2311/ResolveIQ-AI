from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import require_admin
from app.models.category import IssueCategory
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.services.activity_service import log_activity

router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """List all active issue categories."""
    return db.query(IssueCategory).filter(IssueCategory.is_active == True).order_by(IssueCategory.name.asc()).all()

@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    cat_data: CategoryCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Create an issue category."""
    existing = db.query(IssueCategory).filter(IssueCategory.name == cat_data.name.strip()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category already exists.")

    new_cat = IssueCategory(
        name=cat_data.name.strip(),
        description=cat_data.description.strip() if cat_data.description else None,
        icon=cat_data.icon or "Folder",
        is_active=cat_data.is_active
    )
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    log_activity(db, action="ADMIN_CREATED_CATEGORY", entity_type="category", entity_id=new_cat.id, user_id=admin.id)
    return new_cat

@router.put("/{cat_id}", response_model=CategoryResponse)
def update_category(
    cat_id: int,
    cat_data: CategoryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Update an issue category."""
    cat = db.query(IssueCategory).filter(IssueCategory.id == cat_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    if cat_data.name is not None:
        cat.name = cat_data.name.strip()
    if cat_data.description is not None:
        cat.description = cat_data.description.strip()
    if cat_data.icon is not None:
        cat.icon = cat_data.icon
    if cat_data.is_active is not None:
        cat.is_active = cat_data.is_active

    db.commit()
    db.refresh(cat)
    log_activity(db, action="ADMIN_UPDATED_CATEGORY", entity_type="category", entity_id=cat.id, user_id=admin.id)
    return cat

@router.delete("/{cat_id}")
def delete_category(
    cat_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin: Soft delete / disable category."""
    cat = db.query(IssueCategory).filter(IssueCategory.id == cat_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")
    cat.is_active = False
    db.commit()
    log_activity(db, action="ADMIN_DEACTIVATED_CATEGORY", entity_type="category", entity_id=cat.id, user_id=admin.id)
    return {"message": "Category deactivated successfully"}
