from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pymongo import MongoClient

# Connection to MongoDB. This database is only reachable from the server itself (127.0.0.1).
client = MongoClient("mongodb://127.0.0.1:27017", serverSelectionTimeoutMS=3000)
database = client["cvdb"]

# The folder with the built React site. It sits next to the backend folder.
DIST_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"

# The automatic API documentation (/docs, /redoc, /openapi.json) is switched off:
# a personal CV site does not need to show how its API works.
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/api/cv")
def get_cv():
    # Fetch the single CV document. We leave out the _id field: it cannot be converted to JSON.
    cv = database["cv"].find_one({}, {"_id": 0})
    if cv is None:
        raise HTTPException(status_code=404, detail="CV not found. Have you run db/seed.py yet?")
    return cv


# Serve the React site on "/". This is deliberately after the API route, otherwise "/" would take over.
# Only if the build exists, so the API also works before the frontend has been built.
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="frontend")
