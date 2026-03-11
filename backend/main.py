from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import upload, analyze

app = FastAPI(
    title="AI Data Analyst",
    description="Upload CSVs and analyze them using natural language",
    version="1.0.0"
)

# Allow React frontend (runs on port 5173) to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(upload.router, prefix="/api")
app.include_router(analyze.router, prefix="/api")

@app.get("/")
def root():
    return {"status": "AI Data Analyst backend is running!"}