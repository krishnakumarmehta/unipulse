# UniPulse — Campus Event & Registration Hub

A full-stack college event discovery, registration pass, and organizer management platform built with React, Bootstrap, Express, MongoDB, and Mongoose.

## Key Features

- **Role-based JWT authentication** (`student`, `organizer`, `admin`) with bcrypt password hashing.
- **Interactive event discovery** with live search, timeframe filters (Upcoming / Past / All), and category filter chips.
- **Digital event passes** (`#UP-...`) with live seat availability indicators (`Open`, `Filling Fast`, `Full`) and duplicate registration protection.
- **Organizer Studio** to create, edit, and cancel events, pick cover artwork presets, search attendees, and export attendee rosters to CSV.
- **MongoDB Atlas + Vercel ready** with serverless connection caching and automatic initial database seeding when empty.

## Local Setup

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env` from `backend/.env.example`:
```env
PORT=3001
MONGO_URL=mongodb://127.0.0.1:27017/unipulse_db
JWT_SECRET=your_private_jwt_secret
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Credentials (Auto-seeded on empty DB)

- **Admin:** `admin@college.edu` / `Admin@123`
- **Student:** `aarav.sharma@college.edu` / `Student@123`
- **Organizer:** `organizer@college.edu` / `Organizer@123`
