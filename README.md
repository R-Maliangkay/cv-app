# CV web app

My CV as a bilingual (Dutch / English) web app, built as a learning project: **React** frontend, **Python FastAPI** API and **MongoDB** database, running together on one **AWS EC2** server (Ubuntu).

Live: https://maliangkay.nl/

Built with the help of AI. I set up and run the server myself.

## How it works

```
Visitor (browser)
│
├── 1. opens the site
│       FastAPI sends the built React site (frontend/dist)
│
├── 2. React runs in the browser and asks for the CV: GET /api/cv
│       FastAPI reads it from MongoDB (reachable from the server itself only)
│
└── 3. the browser shows the CV in the chosen language (?lang=nl or ?lang=en)
```

- **One document in MongoDB** (`cvdb.cv`) holds both languages, under the keys `nl` and `en`.
- **FastAPI serves both the API and the built site**, so there is no separate web server.
- **React is built on my own computer.** Only the result (`dist`) goes to the server, so the server needs no Node.
- **The API documentation pages are switched off** (`/docs`, `/redoc`, `/openapi.json`).
- The page has a print layout, and two ready-made PDF downloads (one per language).

## Project layout

```
cv-app
├── frontend/          React + Vite
│   ├── src/           App.jsx (content and structure), App.css (design), main.jsx
│   └── public/        the two PDF downloads
├── backend/           main.py (API and site), requirements.txt
├── db/                cv.json (the CV text, nl + en), seed.py (loads it into MongoDB)
└── server/            cv-app.service (systemd unit that runs the app on the server)
```

## Run it locally

You need Python 3, Node.js and a local MongoDB (listening on `127.0.0.1:27017`).

```powershell
# 1. Backend
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt

# 2. Load the CV into MongoDB
cd ..\db
..\backend\.venv\Scripts\python seed.py

# 3. Start the API (http://127.0.0.1:8000)
cd ..\backend
.venv\Scripts\python -m uvicorn main:app --port 8000

# 4. Frontend in development mode (http://localhost:5173, in a second terminal)
cd frontend
npm install
npm run dev
```

To serve the built site from FastAPI, run `npm run build` in `frontend` and restart the API.

## Deploy

1. Build the frontend locally: `npm run build`.
2. Copy `backend`, `db`, `server` and `frontend/dist` to the server (not `.venv` or `node_modules`).
3. On the server: create a virtual environment, `pip install -r requirements.txt`, run `db/seed.py`.
4. Install `server/cv-app.service` in `/etc/systemd/system/` and start it. It runs uvicorn on `127.0.0.1:8000`, so it is not reachable from outside.
5. Install Caddy, copy `server/Caddyfile` to `/etc/caddy/Caddyfile` and restart Caddy. Caddy listens on ports 80 and 443, gets a free Let's Encrypt certificate by itself, redirects http to https and passes requests on to the API.

MongoDB listens on `127.0.0.1` only, and its port is closed in the AWS security group. Only ports 80 and 443 are open to everyone; SSH (22) is limited to one IP address.

## Notes

- The code is meant to be readable: plain, step-by-step Python and React, with short comments.
- The CV text in `db/cv.json` and the PDFs are personal and are not meant for reuse.
- The server has a fixed (Elastic) IP address, and the domain points to it with a DNS A record.

## License

Code: MIT, see [LICENSE](LICENSE).
