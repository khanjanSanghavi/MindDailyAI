from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from dotenv import load_dotenv
import os

load_dotenv()
PG_DB_URL = os.getenv("PG_DB_URL")
engine = create_engine(PG_DB_URL) #type:ignore
session = sessionmaker(autocommit= False , autoflush= False,bind= engine)

def get_db():
    db = session()
    try:
        yield db
    finally: 
        db.close()
