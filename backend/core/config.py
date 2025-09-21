from dotenv import load_dotenv
import os

# Load .env file from project root
load_dotenv()

class Config:
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    PG_DB_URL = os.getenv("PG_DB_URL")
    SECRET_KEY = os.getenv("SECRET_KEY")

    if PG_DB_URL is None:
        raise ValueError("❌ PG_DB_URL is not set. Check your .env file.")
    if SECRET_KEY is None:
        raise ValueError("❌ SECRET_KEY is not set. Check your .env file.")

config = Config()
