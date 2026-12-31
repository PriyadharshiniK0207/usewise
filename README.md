# UseWise — Smart Expiry & Renewal Tracker

UseWise is a production-ready Android app (**React Native + Expo + Expo Router**) and REST API (**Node.js + Express + TypeScript + MongoDB Atlas**) that helps users track expiry and renewal dates for food, medicine, documents, insurance, subscriptions, warranties, vehicle papers, and more — with local reminders before anything expires.

## Project Structure

```text
App/
├── docs/
│   ├── ARCHITECTURE.md         # Blueprint, schemas, API list & security design
│   └── PLAY_STORE_CHECKLIST.md # Google Play launch checklist & store description
├── server/                     # Backend API (Express + TypeScript + Mongoose)
│   ├── src/
│   │   ├── app.ts              # Express app (helmet, cors, rate limit, routes)
│   │   ├── server.ts           # DB connection & HTTP startup
│   │   ├── config/             # Zod env validation & MongoDB connection
│   │   ├── models/             # User, RefreshToken, Item, DeletionRequest
│   │   ├── schemas/            # Zod request validation schemas
│   │   ├── middleware/         # Auth JWT, validation, rate limiting, errors
│   │   ├── services/           # Business logic (auth, user, items, renewals)
│   │   ├── controllers/        # Express request handlers
│   │   ├── routes/             # /api/auth, /api/users, /api/items, web pages
│   │   ├── utils/              # Dates, tokens, nodemailer, ApiError
│   │   └── views/              # /privacy, /terms, /delete-account, /reset-password
│   ├── tests/                  # Automated Jest + Supertest integration tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── mobile/                     # Mobile app (Expo + React Native + Expo Router)
│   ├── assets/images/          # App icon, adaptive icon, splash icon, 512px Play icon
│   ├── src/
│   │   ├── app/                # File-based screens: (auth), (tabs), item/[id], edit
│   │   ├── components/         # Reusable UI + ItemForm + ItemCard + StatusBadge
│   │   ├── context/            # AuthContext & ThemeContext (Light/Dark/System)
│   │   ├── services/           # API client (auto-refresh), SecureStore, notifications
│   │   ├── constants/          # Categories, reminder presets, repeat cycles
│   │   ├── theme/              # Light & dark color palettes
│   │   ├── types/              # TypeScript interfaces
│   │   └── utils/              # Local date/time/price formatting
│   ├── .env.example
│   ├── app.json                # Android API 36 targeting & least-privilege permissions
│   ├── eas.json                # EAS Build profiles (development, preview, production AAB)
│   ├── package.json
│   └── tsconfig.json
├── render.yaml                 # One-click Render backend blueprint
├── .gitignore
└── README.md
```

---

## How to Run Locally (Beginner Steps — Windows PowerShell)

### 1. Run Backend Tests (No MongoDB Setup Needed!)
Tests use an in-memory MongoDB database automatically:
```powershell
cd "d:\Semester 4\App\server"
npm test
```

### 2. Start the Backend API Server
1. Copy the environment template:
   ```powershell
   cd "d:\Semester 4\App\server"
   Copy-Item .env.example .env
   ```
2. Open `server/.env` and fill in:
   - `MONGODB_URI` — your free [MongoDB Atlas](https://www.mongodb.com/atlas) connection string (or local MongoDB URI)
   - `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` — two different random strings (at least 32 characters each). Generate one in PowerShell:
     ```powershell
     node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
     ```
   - Optional for local testing: SMTP values for sending real password-reset / account-deletion emails (in `development`, emails are also printed to the server terminal so you can test right away).
3. Start the server:
   ```powershell
   npm run dev
   ```
4. Check it in your browser:
   - Health check: `http://localhost:5000/health`
   - Privacy policy: `http://localhost:5000/privacy`
   - Terms: `http://localhost:5000/terms`
   - Web account deletion page: `http://localhost:5000/delete-account`

### 3. Run the Mobile App (Expo Go on Your Android Phone)
1. Copy the mobile environment template:
   ```powershell
   cd "d:\Semester 4\App\mobile"
   Copy-Item .env.example .env
   ```
2. Edit `mobile/.env`:
   - **Android Emulator:** `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000`
   - **Real Android Phone (same Wi-Fi):** find your PC's IPv4 address using `ipconfig` and set `EXPO_PUBLIC_API_URL=http://<YOUR_PC_IP>:5000`
3. Start Expo:
   ```powershell
   npx expo start
   ```
4. Scan the QR code with the **Expo Go** app on Android (or press `a` to open on an Android emulator).

---

## Deploying to Production (Phase 7 & 8)

### Backend on Render
1. Push this repo to GitHub (make sure `.env` is NOT committed — `.gitignore` blocks it).
2. In [Render](https://render.com), choose **New → Blueprint** and select this repository (`render.yaml` is pre-configured).
3. Enter the required secret values (`MONGODB_URI`, `PUBLIC_BASE_URL`, `ALLOWED_ORIGINS`, SMTP settings, `SUPPORT_EMAIL`).
4. Verify `https://<your-service>.onrender.com/health` returns `database: "connected"`.

### Android App Bundle (`.aab`) for Google Play
1. Update `EXPO_PUBLIC_API_URL` in [mobile/eas.json](./mobile/eas.json) with your live Render HTTPS URL.
2. Run:
   ```powershell
   cd "d:\Semester 4\App\mobile"
   npm install -g eas-cli
   eas login
   eas init
   eas build --platform android --profile production
   ```
3. Follow [docs/PLAY_STORE_CHECKLIST.md](./docs/PLAY_STORE_CHECKLIST.md) for uploading the `.aab`, icons, privacy policy URL, deletion URL, Data Safety answers, and store description.

---

## Security Highlights
- Every API item query filters by the signed-in user's `userId` (users can never view or edit someone else's data).
- Passwords hashed with `bcrypt`; refresh tokens stored as SHA-256 hashes with rotation & reuse detection.
- Auth tokens stored in Android Keystore via `expo-secure-store`.
- `helmet`, `express-rate-limit`, restricted CORS, and strict Zod validation on all inputs.
- Confirmation-based `/reset-password` and `/delete-account` web forms (`GET` renders confirmation, `POST` performs action).
- Minimal Android permissions (`POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, optional `CAMERA`; `READ_MEDIA_IMAGES` explicitly blocked).
- Targets **Android 16 (API 36)** via `expo-build-properties`.
