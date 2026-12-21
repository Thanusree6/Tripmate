<<<<<<< HEAD
# TripMate AI — Voice-First AI Travel Planner

TripMate AI is a full-stack, mobile-responsive travel planner that creates proximity-grouped, day-by-day itineraries (up to 7 days) strictly within your INR budget — complete with hotels, breakfast/lunch/dinner restaurants, interactive day-wise route maps, PDF export, JWT authentication, and a **multilingual voice-first AI agent** (English, Telugu, and Hindi).

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Leaflet + OpenStreetMap, jsPDF + AutoTable, Web Speech API (STT & TTS)
- **Backend:** Node.js, Express REST API, Zod validation, JWT (`jsonwebtoken`) + `bcryptjs`
- **Database:** MySQL 8+ (`mysql2/promise`) — tables: `users`, `trips`, `itinerary_items`, `saved_places`
  - Includes an optional `DB_MODE=local` JSON fallback for instant testing without a running MySQL server.
- **AI:** Google Gemini API (`responseMimeType: application/json`)
  - Includes a clearly labeled **Demo AI mode** when `GEMINI_API_KEY` is blank so the full app works out of the box.
- **Maps & Places:** Free **Leaflet + OpenStreetMap** by default, with optional Google Places API enrichment via `GOOGLE_MAPS_API_KEY`.

## Folder Structure

```text
Tripmate/
├── server/
│   ├── db/
│   │   ├── schema.sql          # MySQL 8 schema (users, trips, itinerary_items, saved_places)
│   │   └── init.js             # Initializes MySQL schema
│   ├── src/
│   │   ├── config/env.js       # Environment loader (.env)
│   │   ├── db/                 # MySQL pool + local JSON fallback adapter
│   │   ├── middleware/         # JWT auth, Zod validation, error handler
│   │   ├── services/           # Gemini AI, multilingual fallback, budget/proximity optimizer, maps
│   │   ├── routes/             # auth, ai, trips, places
│   │   ├── app.js
│   │   └── index.js
│   ├── tests/api.test.js       # Automated backend integration tests
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── context/            # AuthContext, TripContext
│   │   ├── hooks/              # useVoiceAgent (EN / TE / HI Web Speech API)
│   │   ├── services/           # api.js, pdfExport.js
│   │   ├── components/         # Navbar, TripForm, VoiceAssistant, ItineraryTimeline, TripMap, BudgetBreakdown, AuthModal
│   │   └── pages/              # HomePage, PlannerPage, SavedPage
│   └── .env.example
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

*(Or run `npm install` separately inside `server/` and `client/`.)*

### 2. Configure Environment Variables

Copy the example `.env` files (never commit `.env` with real secrets):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```env
PORT=5000
JWT_SECRET=your-strong-random-secret
DB_MODE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tripmate_ai

# Optional: live Gemini AI (leave blank for Demo AI mode)
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

# Optional: Google Places API enrichment
GOOGLE_MAPS_API_KEY=
```

> **Quick Demo without MySQL:** Set `DB_MODE=local` in `server/.env` to store users, trips, and saved places locally in `server/data/local-db.json`.

### 3. Initialize MySQL Database

Make sure MySQL Server 8+ is running, then run:

```bash
npm run db:init
```

This applies `server/db/schema.sql` and creates the `tripmate_ai` database with `users`, `trips`, `itinerary_items`, and `saved_places`.

### 4. Run the App

In two terminals from the root folder:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:client
```

Vite automatically proxies `/api` requests to `http://localhost:5000`.

### 5. Run Automated Tests

```bash
npm run test:server
```

## Voice-First AI Examples

Click **Voice AI** (or the mic icon), select your language (**EN**, **తెలుగు**, or **हिन्दी**), and try saying:

- **Plan a trip:**
  - *"Plan 5 days in Goa under 30,000 from Jan 10 for 2 people"*
  - *"గోవా కోసం 3 రోజులు 20,000 బడ్జెట్‌లో ఇద్దరికి ప్లాన్ చేయి"*
  - *"जयपुर के लिए 4 दिन 25000 में 2 लोगों का प्लान बनाओ"*
- **Modify an active itinerary:**
  - *"Replace day 2 hotel with a cheaper one"*
  - *"Add a beach on day 3"*
  - *"Make the trip cheaper"*

> Note: Browser speech recognition works best in **Google Chrome** or **Microsoft Edge**. A text input box is always available as a fallback.

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server health, DB mode, AI mode, Maps mode |
| `POST` | `/api/auth/register` | Public | Register a new user & receive JWT |
| `POST` | `/api/auth/login` | Public | Log in & receive JWT |
| `GET` | `/api/auth/me` | JWT | Current authenticated user |
| `POST` | `/api/ai/parse-intent` | Public | Extract form fields / detect edits from speech/text (EN/TE/HI) |
| `POST` | `/api/ai/generate` | Public | Generate proximity-grouped, budget-balanced itinerary (1–7 days) |
| `POST` | `/api/ai/modify` | Public | Modify existing itinerary via voice/text instruction |
| `GET` | `/api/trips` | JWT | List user's saved trips |
| `GET` | `/api/trips/:id` | JWT | Fetch single saved trip with itinerary items |
| `POST` | `/api/trips` | JWT | Save a new trip |
| `PUT` | `/api/trips/:id` | JWT | Update a saved trip |
| `DELETE` | `/api/trips/:id` | JWT | Delete a saved trip |
| `GET` | `/api/places` | JWT | List user's saved places |
| `POST` | `/api/places` | JWT | Bookmark a place |
| `DELETE` | `/api/places/:id` | JWT | Delete a bookmarked place |
=======
# Tripmate
>>>>>>> eaa709970688545ef70342007115c574acd23a5f
