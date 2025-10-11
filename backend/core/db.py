from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os
import models.dbModels as DBModels  

load_dotenv()

PG_DB_URL = os.getenv("PG_DB_URL")

# Create engine
if PG_DB_URL is None:
    raise ValueError("PG_DB_URL environment variable is not set or invalid.")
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
