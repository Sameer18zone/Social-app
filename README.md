# Mini Social Post App
React + MUI, Node + Express, MongoDB (collections: users, posts).

## Run locally (needs Node 20+)
1. Atlas: create a free cluster, a DB user, and allow IP 0.0.0.0/0. Copy the connection string.
2. Backend: `cd backend`, copy `.env.example` to `.env`, fill it, `npm install`, `npm start`
3. Frontend (new terminal): `cd frontend`, copy `.env.example` to `.env`, `npm install`, `npm run dev`

## Deploy
- Render (Web Service): root `backend`, build `npm install`, start `npm start`, add MONGO_URI and JWT_SECRET
- Vercel: root `frontend`, add VITE_API_URL = your Render URL (no trailing slash), deploy
