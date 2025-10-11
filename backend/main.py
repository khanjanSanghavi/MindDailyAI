from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from api.chat import router as chat_router
from api.users import router as users_router
from api.journal import router as journal_router
from api.psychologist import router as psychologist_router
from api.session import router as session_router
from models.dbModels import Base
from core.db import engine, get_db

# Create DB tables
Base.metadata.create_all(bind=engine)
app = FastAPI(title="Mindful AI API", debug=True)

# ✅ Add CORS middleware
origins = [
      "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8080",
    "http://localhost:8080/chat", # keep if using 8080
    "http://192.168.29.239:8080",
    # You can add your deployed frontend URL here later, e.g. "https://myapp.com"
]

app.add_middleware(
    CORSMiddleware,
      allow_origins=["*"],
    # allow_origins=origins,      # Or ["*"] to allow all origins (not recommended for prod)
    allow_credentials=True,
    allow_methods=["*"],        # Important for OPTIONS
    allow_headers=["*"],
)

@app.options("/{rest_of_path:path}")
async def preflight_handler(request: Request, rest_of_path: str):
    return JSONResponse(content={"message": "CORS preflight passed"})


# ✅ Register your routers
app.include_router(chat_router, prefix="/api")
app.include_router(users_router)
app.include_router(journal_router, prefix="/api")
app.include_router(psychologist_router)
app.include_router(session_router)