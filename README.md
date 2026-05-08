# 🎭 Theatre Booking App — CN6035

A mobile application for booking seats at theatre performances.  
**Stack:** React Native · Node.js/Express · MariaDB · JWT Authentication

---

## Architecture

```
theatre-app/
├── database/
│   └── theatre_db.sql          # MariaDB schema + sample data
├── backend/
│   ├── server.js               # Express entry point
│   ├── config/db.js            # MySQL2 connection pool
│   ├── middleware/auth.js      # JWT middleware
│   ├── routes/
│   │   ├── auth.js             # /register, /login, /refresh, /me
│   │   ├── theatres.js         # /theatres
│   │   ├── shows.js            # /shows
│   │   ├── showtimes.js        # /showtimes
│   │   ├── seats.js            # /seats (with availability)
│   │   └── reservations.js     # /reservations (CRUD + transactions)
│   └── .env.example
└── frontend/
    ├── App.js
    ├── app.json
    └── src/
        ├── services/api.js             # Axios + auto token refresh
        ├── context/AuthContext.js      # Global auth state
        ├── navigation/AppNavigator.js
        └── screens/
            ├── LoginScreen.js
            ├── RegisterScreen.js
            ├── TheatresScreen.js
            ├── ShowsScreen.js
            ├── ShowDetailScreen.js
            ├── SeatsScreen.js
            ├── ReservationsScreen.js
            └── ProfileScreen.js
```

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) v20 LTS
- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL)
- [Expo CLI](https://docs.expo.dev/)

### 1. Database (XAMPP)

1. Open XAMPP Control Panel → Start **MySQL** and **Apache**
2. Go to `http://localhost/phpmyadmin`
3. Create a new database: `theatre_db`
4. Click **Import** → select `database/theatre_db.sql` → Go

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in your DB credentials in .env
npm install
npm run dev
```

Server starts at `http://localhost:3000`

### 3. Frontend

```bash
cd frontend
npm install

# Run on web browser:
npx expo start --web

# Run on Android emulator:
npx expo start --android
```

> **Web**: Open `http://localhost:8081` in your browser  
> **Android Emulator**: `API_URL` automatically uses `http://10.0.2.2:3000`  
> **Physical device**: Replace `API_URL` with your machine's local IP

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Register a new user |
| POST | `/auth/login` | ❌ | Login & receive JWT token |
| POST | `/auth/refresh` | ❌ | Refresh access token |
| GET | `/auth/me` | ✅ | Get current user info |
| GET | `/theatres` | ❌ | List theatres (filter: `search`, `location`) |
| GET | `/theatres/:id` | ❌ | Get theatre details |
| GET | `/shows` | ❌ | List shows (filter: `theatreId`, `title`, `date`) |
| GET | `/shows/:id` | ❌ | Get show details |
| GET | `/showtimes?showId=X` | ❌ | Get showtimes for a show |
| GET | `/showtimes/:id` | ❌ | Get showtime details |
| GET | `/seats?showtimeId=X` | ❌ | Get seat availability for a showtime |
| POST | `/reservations` | ✅ | Create reservation (with DB transaction) |
| GET | `/reservations` | ✅ | Get user's reservation history |
| DELETE | `/reservations/:id` | ✅ | Cancel selected seats |
| DELETE | `/reservations/cancelled/all` | ✅ | Clear cancellation history |
| PUT | `/reservations/:id` | ✅ | Modify reservation |

---

## Features

- **Authentication**: JWT with AsyncStorage & automatic refresh token interceptor
- **Concurrency Control**: DB transactions + `SELECT FOR UPDATE` to prevent double-booking
- **Search**: Theatres (name, location) & shows (title, theatre, date)
- **Visual Seat Map**: Color-coded rows (Standard / VIP / Balcony / Reserved)
- **Selective Cancellation**: Choose specific seats to cancel from a booking
- **Reservation History**: Active & cancelled tabs with history clear option
- **Responsive UI**: Works on web browser and Android devices

---

## Environment Variables

Create a `.env` file in the `backend/` folder (copy from `.env.example`):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=theatre_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=30d
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native + Expo SDK 50 |
| Navigation | React Navigation v6 |
| HTTP Client | Axios with interceptors |
| Backend | Node.js + Express |
| Database | MariaDB (via XAMPP) |
| ORM | mysql2 |
| Authentication | JWT (jsonwebtoken + bcryptjs) |
| Storage | AsyncStorage |

---

*CN6035 — Mobile & Distributed Systems | 2026*
