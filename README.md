# GreenSweep

GreenSweep is a web-based garbage complaint management system with:
- a static frontend (`frontend/`) for reporting, tracking, awareness, login, and admin views
- a Node + Express + MongoDB backend (`backend/`) with JWT auth, complaints API, and stats API

## Project Structure

```text
GreenSweep/
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── awareness.html
│   ├── report.html
│   ├── login.html
│   ├── track.html
│   ├── dashboard.html
│   ├── css/
│   └── js/
├── backend/
│   ├── server.js
│   ├── .env
│   ├── models/
│   ├── routes/
│   └── middleware/
└── README.md
```

## Backend Setup

1. Go to backend:
   - `cd backend`
2. Install dependencies:
   - `npm install`
3. Configure env:
   - edit `backend/.env`
4. Run server:
   - `npm start`

## Implemented APIs

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/complaints` (admin)
- `GET /api/complaints/:id` (auth)
- `POST /api/complaints` (auth)
- `PUT /api/complaints/:id` (admin)
- `GET /api/complaints/track/:trackingId` (public)
- `GET /api/stats` (admin)
