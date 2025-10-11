from fastapi import APIRouter, HTTPException, Depends, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime
from models.dbModels import Journal, User
from core.db import get_db
from core.oauth2 import get_current_user
from fastapi.responses import FileResponse, StreamingResponse
from typing import List, Optional, Dict, Any
from datetime import date, datetime
import json
import io
import time # Used for generating unique filenames
from fastapi import APIRouter 
from core.db import get_db
from sqlalchemy.orm import Session
from datetime import timezone,datetime,timedelta
from models.dbModels import Journal
from models.journal import JournalCreate, JournalOut, JournalUpdate, StreakResponse
from core.journalAnalysis import analyze_journal_entry


router = APIRouter(prefix="/streak", tags=["streak"])

def compute_journaling_streak(db: Session, user_id: int) -> int:
    """
    Computes a simple streak: consecutive days including today that have an entry.
    This is a DB-driven implementation but minimal — for larger datasets consider optimizing.
    """
    today = datetime.now(timezone.utc).date()
    # fetch dates for user's journals ordered desc
    rows = db.query(Journal.date).filter(Journal.user_id == user_id).order_by(Journal.date.desc()).all()
    dates = [r[0] for r in rows]
    streak = 0
    current = today
    for d in dates:
        if d == current:
            streak += 1
            current = current - timedelta(days=1)
        elif d < current:
            break  # Gap in the streak
    return int(streak)

router = APIRouter(prefix="/journals", tags=["Journals"])



@router.get("/streak", response_model=StreakResponse)
def get_journal_streak(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """
    Computes and returns the user's current journaling streak.
    Requires authentication via Bearer token.
    """
    # Ensure we pass the correct types (Session and int)
    # Access the actual value of id if it's a SQLAlchemy Column
    # Extract the actual value from SQLAlchemy InstrumentedAttribute if needed
    # Try to get a plain int for user_id, avoiding SQLAlchemy Column objects
    user_id = current_user.id
    # If user_id is a SQLAlchemy Column, get the value from __dict__
    if not isinstance(user_id, int):
        user_id = getattr(current_user, '__dict__', {}).get('id', None)
    if not isinstance(user_id, int):
        raise HTTPException(status_code=500, detail="Invalid user id")
    s = compute_journaling_streak(db, user_id)
    return {"streak": int(s or 0)}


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
    # Analyze the journal entry asynchronously (non-blocking)
    isAnalyzed = analyze_journal_entry(current_user.id, journal_in.content,db) #type: ignore
    if not isAnalyzed:
        raise HTTPException(status_code=500, detail="Error analyzing journal entry")
    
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
    
    # Use setattr to avoid assigning to the Column object
    if hasattr(journal_entry, '__dict__') and 'updated_at' in journal_entry.__dict__:
        setattr(journal_entry, 'updated_at', datetime.utcnow())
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












# def summarize_journal_for_psychologist(entry: Journal) -> Dict[str, Any]:
#     """
#     Generates a structured, summarized report. 
#     In a real app, this should use an LLM or NLP for accurate summarization.
#     """
#     # Summary of the entry, maintaining authenticity and precision.
#     summary = (
#         f"Journal entry from {entry.date.isoformat()}. "
#         f"Title: '{entry.title}'. "
#         f"User-Reported Mood: {entry.mood or 'Not specified'}."
#     )
    
#     # Access actual values from SQLAlchemy instance
#     # Access actual values from SQLAlchemy instance, not Column objects
#     tags = getattr(entry, 'tags', [])
#     if tags is None:
#         tags = []
#     content = getattr(entry, 'content', "")
#     if content is None:
#         content = ""
#     # Ensure content is a string before slicing
#     if not isinstance(content, str):
#         content = str(content)
#     content_snippet = content[:200] + "..." if len(content) > 200 else content
#     data = {
#         "report_type": "Psychologist Journal Summary Report",
#         "entry_id": entry.id,
#         "date_of_entry": entry.date.isoformat() if hasattr(entry.date, 'isoformat') else str(entry.date),
#         "user_reported_mood": entry.mood,
#         "summary": summary,
#         "keywords_extracted": tags,
#         "content_snippet": content_snippet,
#         "note": "This structured data is intended for professional use to quickly assess the user's mental state and content themes."
#     }
#     return data



# #TODO why the fuck are we staring this?????????
# @router.get("/{journal_id}/share")
# async def share_journal_entry(
#     journal_id: int,
#     format: str = Query(..., description="Desired output format: 'json' (summarized for psychologist) or 'pdf' (full entry)"), # Kept for API contract
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """
#     Generates a summarized JSON file for sharing. 
#     (PDF generation is handled client-side).
#     """
#     # ❌ MODIFIED: Only process JSON format on the backend
#     if format != "json": 
#         # Since the frontend will handle PDF, we only need to respond if it's JSON.
#         # If the frontend somehow calls with 'pdf', we raise a clear error.
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Invalid format specified. Only 'json' is supported via the API."
#         )

#     journal_entry = (
#         db.query(Journal)
#         .filter(Journal.user_id == current_user.id, Journal.id == journal_id)
#         .first()
#     )
#     if not journal_entry:
#         raise HTTPException(
#             status_code=status.HTTP_404_NOT_FOUND,
#             detail="Journal entry not found."
#         )
    
#     # 1. JSON Format (Summarized for Psychologist) - REMAINS THE SAME
#     if format == "json":
#         summary_data = summarize_journal_for_psychologist(journal_entry)
        
#         filename = f"journal_summary_report_{journal_entry.id}_{int(time.time())}.json"
        
#         json_data = json.dumps(summary_data, indent=2).encode('utf-8')
        
#         return StreamingResponse(
#             io.BytesIO(json_data),
#             media_type="application/json",
#             headers={
#                 "Content-Disposition": f"attachment; filename={filename}"
#             }
#         )
