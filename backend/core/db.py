from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os
import models.dbModels as DBModels  # your models

load_dotenv()

PG_DB_URL = os.getenv("PG_DB_URL")

# Create engine
engine = create_engine(PG_DB_URL)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Create tables
DBModels.Base.metadata.create_all(bind=engine)
