from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.chat import router as chat_router

app = FastAPI(title="Mindful AI API", debug=True)

# ✅ CORS setup
origins = [
    "http://localhost:8080",   # React dev server
    "http://192.168.29.239:8080/",   # just in case
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,        # or ["*"] during dev
    allow_credentials=True,
    allow_methods=["*"],          # allows POST, GET, OPTIONS, etc.
    allow_headers=["*"],
)

# ✅ Include your API routes
app.include_router(chat_router, prefix="/api")
