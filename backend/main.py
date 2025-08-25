from fastapi import FastAPI
from api.chat import router as chat_router

app = FastAPI(title="Mindful AI API", debug=True)

app.include_router(chat_router,prefix="/api")