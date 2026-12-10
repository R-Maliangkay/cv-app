import json
from pathlib import Path

from pymongo import MongoClient

# Same connection and database name as in backend/main.py.
client = MongoClient("mongodb://127.0.0.1:27017", serverSelectionTimeoutMS=3000)
database = client["cvdb"]

# cv.json is in the same folder as this file.
CV_FILE = Path(__file__).resolve().parent / "cv.json"

# The CV exists in these languages, and each one must contain all of these sections.
LANGUAGES = ["nl", "en"]
REQUIRED_SECTIONS = ["profiel", "ervaring", "opleiding", "vaardigheden", "projecten"]

with open(CV_FILE, encoding="utf-8") as file:
    cv = json.load(file)

# Stop with a clear message if a language or a section is missing.
for language in LANGUAGES:
    if language not in cv:
        raise SystemExit(f"Missing language in cv.json: {language}")
    missing = [name for name in REQUIRED_SECTIONS if name not in cv[language]]
    if missing:
        raise SystemExit(f"Missing sections in cv.json ({language}): {missing}")

# Remove old CVs first, so running this again does not create duplicates.
database["cv"].delete_many({})
database["cv"].insert_one(cv)

print("CV loaded. Number of documents in collection cv:", database["cv"].count_documents({}))
