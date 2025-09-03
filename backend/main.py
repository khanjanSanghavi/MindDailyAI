from fastapi import FastAPI
from api.chat import router as chat_router
from api.users import router as users_router
from api.session import router as session_router

app = FastAPI(title="Mindful AI API", debug=True)

app.include_router(chat_router,prefix="/api")
app.include_router(users_router,prefix="/api")
app.include_router(session_router,prefix="/api")
