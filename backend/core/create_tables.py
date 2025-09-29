import os
from sqlalchemy import create_engine
from dotenv import load_dotenv
import models.dbModels as DBModels  # import your models here

load_dotenv()
PG_DB_URL = os.getenv("PG_DB_URL")
engine = create_engine(PG_DB_URL) #type:ignore

# Create all tables defined in DBModels (only missing tables will be created)
DBModels.Base.metadata.create_all(bind=engine)
# DBModels.Base.metadata.create_all(bind=engine)

print("Tables created successfully!")