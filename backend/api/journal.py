from fastapi import APIRouter, HTTPException, Depends, status, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime

from models.dbModels import Journal, User, compute_journaling_streak
from core.db import get_db
from core.oauth2 import get_current_user


# -------------------------------#
# Pydantic models
# -------------------------------#
class JournalBase(BaseModel):
    title: str
    content: str
    date: date
    mood: Optional[str] = None
    tags: Optional[List[str]] = []
    is_locked: Optional[bool] = False

class JournalCreate(JournalBase):
    pass

class JournalUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    mood: Optional[str] = None
    tags: Optional[List[str]] = None
    is_locked: Optional[bool] = None

class JournalOut(JournalBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    class Config:
        orm_mode = True

# -------------------------------#
# Router
# -------------------------------#
router = APIRouter(prefix="/journals", tags=["Journals"])

# -------------------------------#
# Journal CRUD Operations
# -------------------------------#
@router.post("/", response_model=JournalOut, status_code=status.HTTP_201_CREATED)
def create_journal_entry(
    journal_in: JournalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Creates a new journal entry for the authenticated user.
    """
    # Check if a journal entry already exists for this date for the current user
    existing_entry = (
        db.query(Journal)
        .filter(Journal.user_id == current_user.id, Journal.date == journal_in.date)
        .first()
    )
    if existing_entry:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Journal entry for this date already exists."
        )

    now = datetime.utcnow()

    # Create the new journal entry
    new_entry = Journal(
        **journal_in.dict(),
        user_id=current_user.id,
        created_at=now,
        updated_at=now,  # ✅ FIX: set updated_at explicitly
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry


@router.get("/", response_model=List[JournalOut])
def get_all_journals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    date: Optional[date] = Query(None)
):
    """
    Retrieves all journal entries for the authenticated user.
    """
    query = db.query(Journal).filter(Journal.user_id == current_user.id)
    if date:
        query = query.filter(Journal.date == date)
        
    journals = query.order_by(Journal.date.desc()).all()
    return journals

@router.get("/{journal_id}", response_model=JournalOut)
def get_journal_by_id(
    journal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieves a single journal entry by its ID.
    """
    journal_entry = (
        db.query(Journal)
        .filter(Journal.user_id == current_user.id, Journal.id == journal_id)
        .first()
    )
    if not journal_entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found."
        )
    return journal_entry

@router.put("/{journal_id}", response_model=JournalOut)
def update_journal_entry(
    journal_id: int,
    journal_in: JournalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Updates a specific journal entry.
    """
    journal_entry = (
        db.query(Journal)
        .filter(Journal.user_id == current_user.id, Journal.id == journal_id)
        .first()
    )
    if not journal_entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found."
        )

    # Update only the provided fields
    update_data = journal_in.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(journal_entry, key, value)
    
    journal_entry.updated_at = datetime.now()
    db.commit()
    db.refresh(journal_entry)
    return journal_entry

@router.delete("/{journal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entry(
    journal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Deletes a specific journal entry.
    """
    journal_entry = (
        db.query(Journal)
        .filter(Journal.user_id == current_user.id, Journal.id == journal_id)
        .first()
    )
    if not journal_entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journal entry not found."
        )
    db.delete(journal_entry)
    db.commit()
    return {"message": "Journal entry deleted successfully"}

class StreakResponse(BaseModel):
    streak: int

@router.get("/streak", response_model=StreakResponse)
def get_journal_streak(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    s = compute_journaling_streak(db, current_user.id)
    return {"streak": int(s or 0)}

@router.get("/date/{entry_date}", response_model=Optional[JournalOut])
def get_journal_by_date(
    entry_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    journal_entry = (
        db.query(Journal)
        .filter(Journal.user_id == current_user.id, Journal.date == entry_date)
        .first()
    )
    if not journal_entry:
        raise HTTPException(status_code=404, detail="No entry found for this date")
    return journal_entry
