from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.refresh_tokens import AUTH_ALLOWED_ORIGINS

from routers import auth, chat, health, profile, records


app = FastAPI(
    title="Fitness Hub AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=AUTH_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health.router)
app.include_router(chat.router)
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(records.router)