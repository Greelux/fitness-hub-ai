from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, chat, health, profile, records


app = FastAPI(
    title="Fitness Hub AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(chat.router)
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(records.router)