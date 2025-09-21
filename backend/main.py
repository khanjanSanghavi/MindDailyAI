from fastapi import FastAPI
<<<<<<< HEAD
=======
from fastapi.middleware.cors import CORSMiddleware
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
from api.chat import router as chat_router
from api.users import router as users_router
from api.session import router as session_router

app = FastAPI(title="Mindful AI API", debug=True)

<<<<<<< HEAD
app.include_router(chat_router,prefix="/api")
app.include_router(users_router,prefix="/api")
app.include_router(session_router,prefix="/api")
=======
# ✅ Add CORS middleware
origins = [
      "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:8080",   # keep if using 8080
    "http://192.168.29.239:8080",
    # You can add your deployed frontend URL here later, e.g. "https://myapp.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,      # Or ["*"] to allow all origins (not recommended for prod)
    allow_credentials=True,
    allow_methods=["*"],        # Important for OPTIONS
    allow_headers=["*"],
)

# ✅ Register your routers
app.include_router(chat_router, prefix="/api")
app.include_router(users_router, prefix="/api")
>>>>>>> 820e1b119a6a8ff197f57bb8b525993ed6ee666f
