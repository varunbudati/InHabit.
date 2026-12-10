# backend/config.py

import os
from pathlib import Path

from dotenv import load_dotenv

# Load .env from the repo root (or the current directory) if present.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MAPBOX_TOKEN = os.getenv("MAPBOX_TOKEN", "")
