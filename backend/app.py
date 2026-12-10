from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.staticfiles import StaticFiles
from config import MAPBOX_TOKEN
from groq_service import GroqService, MissingApiKeyError

app = FastAPI()

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_service = GroqService()

class UserInput(BaseModel):
    message: str

@app.post("/analyze")
async def analyze_input(user_input: UserInput):
    try:
        ai_response = groq_service.analyze_neighborhood(user_input.message)
    except MissingApiKeyError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Groq request failed: {type(e).__name__}: {e}")
    
    return {
        "response": ai_response
    }

@app.post("/clear")
async def clear_conversation():
    groq_service.clear_conversation()
    return {"message": "Conversation history cleared"}

@app.get("/config")
async def get_config():
    # Public client-side config. The Mapbox token is read from the environment.
    return {"mapboxToken": MAPBOX_TOKEN}

# Serve the frontend at http://localhost:8000/ (registered last so API routes win).
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)