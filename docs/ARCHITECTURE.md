# UseWise — Phase 1 Architecture Blueprint

This document is the complete technical plan for **UseWise - Smart Expiry & Renewal Tracker** (v1), written so both a senior reviewer and a beginner can follow every decision.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    User["User on Android Phone"] --> App["Mobile App\n(Expo + React Native + TS)"]
    App -->|"HTTPS + JWT Bearer"| API["Backend API\n(Node.js + Express + TS on Render)"]
    App -->|"Local schedule"| Notif["Device Notifications\n(expo-notifications)"]
    App -->|"Encrypted tokens"| Store["Expo SecureStore"]
    API -->|"Mongoose ODM"| DB[("MongoDB Atlas")]
    API -->|"SMTP email"| Mail["Email Provider\n(Forgot Password & Deletion Confirm)"]
    Browser["Web Browser"] -->|"GET /privacy, /terms,\n/delete-account, /reset-password"| API
```

**Why this architecture is beginner-friendly and production-ready:**
- **No Firebase push setup needed for v1:** Reminders run locally on the phone using `expo-notifications`, so they work even offline and require zero extra cloud keys.
- **No separate website host needed:** Legal pages (`/privacy`, `/terms`), password reset (`/reset-password`), and Google Play's required web deletion request page (`/delete-account`) are served directly by the Express backend.
- **No extra image CDN required for v1:** Optional item photos are resized/compressed on the phone (JPEG, max 350 KB) and stored securely in MongoDB as a validated data URI (excluded from list responses so lists stay fast). They are automatically deleted with the item or account. You can later move photos to Cloudinary/S3 without changing the mobile UI.

---

## 2. Planned Folder Structure

```text
App/
├── .gitignore
├── README.md
├── docs/
│   └── ARCHITECTURE.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.ts
│   ├── src/
│   │   ├── app.ts                    # Express app setup (helmet, cors, rate limit, routes, error handler)
│   │   ├── server.ts                 # Env validation, DB connection, HTTP listen, graceful shutdown
│   │   ├── config/
│   │   │   ├── env.ts                # Zod-validated environment variables (fails fast if missing)
│   │   │   └── db.ts                 # Mongoose connection helper
│   │   ├── constants/
│   │   │   └── item.ts               # Categories, repeat cycles, status thresholds
│   │   ├── models/
│   │   │   ├── User.ts               # User account & preferences
│   │   │   ├── RefreshToken.ts       # Hashed rotating refresh tokens (TTL auto-cleanup)
│   │   │   ├── Item.ts               # Tracked items + embedded renewalHistory
│   │   │   └── DeletionRequest.ts    # Web-based account deletion confirmation requests
│   │   ├── schemas/                  # Zod validation schemas
│   │   │   ├── auth.schema.ts
│   │   │   ├── user.schema.ts
│   │   │   └── item.schema.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts               # JWT access token verification
│   │   │   ├── validate.ts           # Reusable Zod request validator
│   │   │   ├── rateLimit.ts          # Global, auth, and web-form rate limiters
│   │   │   └── errorHandler.ts       # Consistent JSON error responses (no stack leaks in prod)
│   │   ├── utils/
│   │   │   ├── tokens.ts             # JWT sign/verify + SHA-256 token hashing
│   │   │   ├── dates.ts              # UTC calendar-day math, status calculation, cycle advance
│   │   │   ├── mailer.ts             # Nodemailer SMTP wrapper (reset + deletion emails)
│   │   │   └── apiError.ts           # Typed HTTP error class
│   │   ├── services/
│   │   │   ├── auth.service.ts       # Register, login, refresh rotation, logout, password reset
│   │   │   ├── user.service.ts       # Profile, preferences, password change, full data deletion
│   │   │   └── item.service.ts       # Dashboard, CRUD, search/filter/sort, renew & history
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── user.controller.ts
│   │   │   └── item.controller.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── item.routes.ts
│   │   │   └── web.routes.ts         # /privacy, /terms, /delete-account, /reset-password
│   │   └── views/                    # Clean, mobile-friendly HTML templates (escaped)
│   │       ├── layout.ts
│   │       ├── privacy.ts
│   │       ├── terms.ts
│   │       ├── deleteAccount.ts
│   │       └── resetPassword.ts
│   └── tests/
│       ├── helpers/
│       │   └── testDb.ts             # mongodb-memory-server setup & teardown
│       ├── auth.test.ts
│       ├── items.test.ts
│       ├── dates.test.ts
│       └── web.test.ts
└── mobile/
    ├── .env.example
    ├── app.json                      # Expo config + Android API 36 (expo-build-properties)
    ├── eas.json                      # EAS Build profiles (development, preview, production AAB)
    ├── package.json
    ├── tsconfig.json
    ├── assets/                       # Icon, adaptive icon, splash screen (Phase 8)
    └── src/
        ├── app/                      # Expo Router file-based routes
        │   ├── _layout.tsx           # Root layout (Auth, Theme, Notification sync)
        │   ├── index.tsx             # Entry redirect (auth vs tabs)
        │   ├── (auth)/
        │   │   ├── _layout.tsx
        │   │   ├── login.tsx
        │   │   ├── register.tsx
        │   │   └── forgot-password.tsx
        │   ├── (tabs)/
        │   │   ├── _layout.tsx       # Bottom tabs: Home, Items, Add, Settings
        │   │   ├── index.tsx         # Home (Dashboard)
        │   │   ├── items.tsx         # Items list (search, filter, sort)
        │   │   ├── add.tsx           # Add new item
        │   │   └── settings.tsx      # Profile, dark mode, reminder time, legal, delete account
        │   └── item/
        │       ├── [id].tsx          # Item detail, Renewed button, renewal history, delete
        │       └── edit/[id].tsx     # Edit item form
        ├── components/               # Reusable UI components
        │   ├── ui/                   # Button, Input, Card, Badge, EmptyState, ErrorState, Loader
        │   ├── ItemCard.tsx
        │   ├── ItemForm.tsx          # Shared by Add and Edit screens
        │   ├── StatusBadge.tsx
        │   ├── CategoryPicker.tsx
        │   ├── ReminderChips.tsx
        │   └── DatePickerField.tsx
        ├── services/
        │   ├── api.ts                # Fetch/Axios client with automatic access-token refresh
        │   ├── authStorage.ts        # SecureStore wrapper for JWT tokens
        │   ├── auth.service.ts
        │   ├── item.service.ts
        │   ├── user.service.ts
        │   └── notifications.ts      # expo-notifications scheduling & cancellation
        ├── context/
        │   ├── AuthContext.tsx       # Current user, login/logout, session restore
        │   └── ThemeContext.tsx      # System / Light / Dark palette
        ├── theme/
        │   └── colors.ts             # Clean accessible colors (light & dark)
        ├── constants/
        │   └── item.ts               # Categories, icons, status colors, repeat cycles
        ├── types/
        │   └── api.ts                # Shared TypeScript interfaces
        └── utils/
            └── dates.ts              # Local YYYY-MM-DD formatting & friendly labels
```

---

## 3. Database Schema (MongoDB Atlas + Mongoose)

All dates representing an **expiry date** are stored at **UTC midnight** (`YYYY-MM-DDT00:00:00.000Z`). This prevents timezone shifts from accidentally moving an expiry date by one day.

### 3.1 `users` Collection

| Field | Type | Rules & Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated primary key |
| `name` | String | Required, trimmed, 2–80 characters |
| `email` | String | Required, lowercase, trimmed, **unique index** |
| `passwordHash` | String | Required, `bcrypt` (cost 12), `select: false` |
| `tokenVersion` | Number | Default `0`; incremented on password reset to revoke old tokens |
| `preferences.theme` | String | Enum: `'system'`, `'light'`, `'dark'` (default `'system'`) |
| `preferences.notificationHour` | Number | Integer `0–23` (default `9` → 9:00 AM) |
| `preferences.notificationMinute` | Number | Integer `0–59` (default `0`) |
| `preferences.defaultReminderDays` | Number[] | Sorted unique integers `0–365` (default `[30, 7, 1, 0]`) |
| `passwordResetTokenHash` | String \| null | SHA-256 hash of single-use reset token, `select: false` |
| `passwordResetExpiresAt` | Date \| null | Expires 30 minutes after request, `select: false` |
| `createdAt`, `updatedAt` | Date | Automatic Mongoose timestamps |

### 3.2 `refreshTokens` Collection

| Field | Type | Rules & Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated |
| `userId` | ObjectId | Ref `User`, required, indexed |
| `tokenHash` | String | SHA-256 hash of refresh token, **unique index** (raw token is never stored) |
| `expiresAt` | Date | Required, **TTL index** (`expireAfterSeconds: 0`) for automatic cleanup |
| `revokedAt` | Date \| null | Set when rotated or logged out |
| `replacedByTokenHash` | String \| null | Tracks rotation chain for reuse detection |
| `createdAt` | Date | Creation timestamp |

### 3.3 `items` Collection

| Field | Type | Rules & Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated |
| `userId` | ObjectId | Ref `User`, required, **indexed** (every query filters by `userId`) |
| `name` | String | Required, trimmed, 1–120 characters |
| `category` | String | Enum: `Food`, `Medicine`, `Documents`, `Insurance`, `Subscription`, `Warranty`, `Vehicle`, `Other` |
| `expiryDate` | Date | Required, normalized to UTC start-of-day (`YYYY-MM-DDT00:00:00.000Z`) |
| `notes` | String | Optional, trimmed, max 1000 chars (default `''`) |
| `photo` | String \| null | Optional compressed JPEG data URI (`data:image/jpeg;base64,...`, max ~350 KB, `select: false` in lists) |
| `price` | Number \| null | Optional, `min: 0` |
| `currency` | String | Default `'USD'` (3-letter uppercase ISO code) |
| `repeatCycle` | String | Enum: `'none'`, `'monthly'`, `'yearly'` (default `'none'`) |
| `reminderDays` | Number[] | Unique integers `0–365`, max 6 offsets (defaults to user's `defaultReminderDays`) |
| `notificationsEnabled` | Boolean | Default `true` |
| `renewalHistory` | Subdoc[] | Embedded array (newest first): `{ _id, previousExpiryDate, newExpiryDate, renewedAt, pricePaid, note }` |
| `createdAt`, `updatedAt` | Date | Automatic Mongoose timestamps |

**Computed fields (NOT stored in DB, calculated dynamically on every read):**
- `daysRemaining`: whole calendar days from client's local `today` (`YYYY-MM-DD`, defaults to UTC today) to `expiryDate`.
- `status`:
  - `daysRemaining < 0` → `'expired'` (Red)
  - `0 <= daysRemaining <= 7` → `'expiring_soon'` (Orange)
  - `daysRemaining > 7` → `'safe'` (Green)
- `hasPhoto`: boolean (`true` if `photo` exists), returned in list endpoints without sending the image bytes.

*Why compute status instead of storing it?* If status were saved in MongoDB, it would go stale every night at midnight unless a background job updated every document. Computing it dynamically guarantees it is always right.

**Indexes:**
- `{ userId: 1, expiryDate: 1 }` — dashboard upcoming query and date sorting
- `{ userId: 1, category: 1, expiryDate: 1 }` — category filtering

### 3.4 `deletionRequests` Collection

Supports the Google Play web account deletion page.

| Field | Type | Rules & Notes |
| --- | --- | --- |
| `_id` | ObjectId | Auto-generated |
| `email` | String | Lowercase, trimmed, required |
| `tokenHash` | String | SHA-256 hash of confirmation token, **unique index** |
| `status` | String | Enum: `'pending'`, `'completed'` (default `'pending'`) |
| `expiresAt` | Date | 24 hours from creation; **TTL cleanup** after 7 days |
| `completedAt` | Date \| null | Timestamp when user confirmed deletion |
| `createdAt` | Date | Request timestamp |

---

## 4. Complete API Endpoint List

Base URL (local): `http://localhost:5000`
Base URL (production): `https://<your-service>.onrender.com`

### Response Conventions
- Success JSON: `{ success: true, data: ... }`
- Error JSON: `{ success: false, error: { code: string, message: string, details?: ... } }`
- Protected routes require header: `Authorization: Bearer <accessToken>`
- All item routes verify ownership (`userId === req.user.id`). Accessing another user's item ID returns `404 Not Found`.

### 4.1 Health Check

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server & DB status check for Render monitoring |

### 4.2 Authentication (`/api/auth`)

Rate-limited strictly (e.g., 15 requests / 15 min per IP).

| Method | Path | Auth | Body / Query | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201`: `{ user, accessToken, refreshToken }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200`: `{ user, accessToken, refreshToken }` |
| `POST` | `/api/auth/refresh` | Public | `{ refreshToken }` | `200`: `{ accessToken, refreshToken }` (old token revoked) |
| `POST` | `/api/auth/logout` | Public | `{ refreshToken }` | `200`: revokes refresh token |
| `POST` | `/api/auth/forgot-password` | Public | `{ email }` | `200`: generic message (never reveals if email exists) |
| `POST` | `/api/auth/reset-password` | Public | `{ token, newPassword }` | `200`: updates password, revokes all sessions |

**Token lifetimes:** Access token = `15m`, Refresh token = `30d` (stored in `expo-secure-store`).

### 4.3 User Profile & Settings (`/api/users`)

| Method | Path | Auth | Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/users/me` | Bearer | — | `200`: `{ user }` |
| `PATCH` | `/api/users/me` | Bearer | `{ name?, preferences?: { theme?, notificationHour?, notificationMinute?, defaultReminderDays? } }` | `200`: updated `{ user }` |
| `PATCH` | `/api/users/me/password` | Bearer | `{ currentPassword, newPassword }` | `200`: password updated, old refresh tokens revoked, returns fresh tokens |
| `DELETE` | `/api/users/me` | Bearer | `{ password }` | `200`: permanently deletes user, all items, and all refresh tokens |

### 4.4 Items & Dashboard (`/api/items`)

| Method | Path | Auth | Query / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/items/dashboard` | Bearer | `?today=YYYY-MM-DD&limit=10` | `200`: `{ counts: { total, safe, expiringSoon, expired }, byCategory, upcoming }` |
| `GET` | `/api/items` | Bearer | `?search=&category=&status=&sortBy=expiryDate\|name\|price\|createdAt&sortOrder=asc\|desc&page=1&limit=20&today=YYYY-MM-DD` | `200`: `{ items, pagination: { page, limit, total, totalPages } }` |
| `POST` | `/api/items` | Bearer | `{ name, category, expiryDate, notes?, photo?, price?, currency?, repeatCycle?, reminderDays?, notificationsEnabled? }` | `201`: `{ item }` |
| `GET` | `/api/items/:id` | Bearer | `?today=YYYY-MM-DD` | `200`: `{ item }` (includes `photo` and `renewalHistory`) |
| `PATCH` | `/api/items/:id` | Bearer | Partial item fields (`photo: null` removes photo) | `200`: `{ item }` |
| `DELETE` | `/api/items/:id` | Bearer | — | `200`: `{ deletedId }` |
| `POST` | `/api/items/:id/renew` | Bearer | `{ newExpiryDate?, pricePaid?, note?, today? }` | `200`: advances `expiryDate` by cycle (or `newExpiryDate` when cycle is `none`), logs entry in `renewalHistory` |
| `GET` | `/api/items/:id/history` | Bearer | — | `200`: `{ history: RenewalEntry[] }` |

### 4.5 Public Web Pages (Served by Express)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/privacy` | Public | Privacy Policy HTML page (linked in app & Google Play listing) |
| `GET` | `/terms` | Public | Terms of Service HTML page |
| `GET` | `/delete-account` | Public | Web form to request account deletion (Google Play requirement) |
| `POST` | `/delete-account/request` | Public | Sends confirmation link by email (rate-limited, generic message) |
| `GET` | `/delete-account/confirm` | Public | Shows confirmation screen with button (`?token=...`) — GET never deletes |
| `POST` | `/delete-account/confirm` | Public | Verifies token and deletes user + all items + all tokens |
| `GET` | `/reset-password` | Public | Web form to enter new password from email link (`?token=...`) |
| `POST` | `/reset-password` | Public | Verifies token and saves new password |

---

## 5. Renewal Date Rules

When the user taps **Renewed**:
- `repeatCycle === 'monthly'`: adds 1 calendar month to `expiryDate`, clamped to the end of the target month (e.g., Jan 31 → Feb 28 / Feb 29 on leap year).
- `repeatCycle === 'yearly'`: adds 1 calendar year to `expiryDate`, clamped to Feb 28 if starting on Feb 29 of a non-leap target year.
- `repeatCycle === 'none'`: mobile app opens a date picker so the user chooses `newExpiryDate` (required in body when `repeatCycle === 'none'`).
- A new entry `{ previousExpiryDate, newExpiryDate, renewedAt, pricePaid, note }` is prepended to `renewalHistory`.
- Mobile app automatically cancels old local notifications for that item and reschedules new ones for the updated `expiryDate`.

---

## 6. Local Notification Strategy (`expo-notifications`)

- All reminders are scheduled **locally on the device** (no push server required).
- Android notification channel: `usewise-reminders` (name: "Expiry Reminders", importance: HIGH).
- Default offsets: `[30, 7, 1, 0]` days before expiry (customizable globally in Settings and per item).
- Default fire time: `09:00` local time (customizable in Settings).
- Any reminder whose trigger time is already in the past is skipped.
- Reminder IDs per item are saved locally in AsyncStorage (non-sensitive IDs only).
- Full resync triggers:
  - Login / session restore
  - Changing notification time in Settings
  - Creating, editing, renewing, or deleting an item
- Logout or account deletion immediately cancels all scheduled UseWise notifications.

---

## 7. Security & Privacy Plan

- **Data isolation:** Every item route queries `{ _id, userId: req.user.id }`.
- **Password security:** `bcrypt` with cost factor 12; minimum password length 8 chars.
- **Token safety:** Access tokens (15m) + rotating refresh tokens (30d), stored in Android Keystore via `expo-secure-store`; only SHA-256 hashes saved in MongoDB.
- **Input protection:** Zod validates every body/query/param and strips unknown fields, preventing mass assignment and NoSQL operator injection.
- **HTTP hardening:** `helmet` headers, `express-rate-limit`, restricted CORS, JSON body size limits (`100kb` default, `1mb` on item create/update for optional photo).
- **Safe confirmation links:** Both `/reset-password` and `/delete-account/confirm` use `GET` to display a form and `POST` to perform the action, so automated email link scanners can never trigger deletions.
- **Secrets management:** All secrets live in `.env` (gitignored). Only `.env.example` templates are committed.
- **Production transport:** Render provides HTTPS automatically; mobile app forces HTTPS URLs in production builds.

---

## 8. Android Permissions & Google Play Readiness

| Permission | Why Needed | Play Store Impact |
| --- | --- | --- |
| `POST_NOTIFICATIONS` | Show expiry reminder alerts on Android 13+ | Standard runtime prompt |
| `RECEIVE_BOOT_COMPLETED` | Keep scheduled reminders after phone restart | Standard (via `expo-notifications`) |
| `INTERNET` | Communicate with the backend API | Automatic / normal |
| `CAMERA` (optional) | Only if user taps "Take Photo" for an item | Standard runtime prompt, optional |

**Explicitly avoided:**
- No `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE` (uses the Android System Photo Picker).
- No location, contacts, microphone, or SMS permissions.
- No `SCHEDULE_EXACT_ALARM` special permission required.

**Target SDK:**
- Configured via `expo-build-properties` with `compileSdkVersion: 36`, `targetSdkVersion: 36`, `buildToolsVersion: "36.0.0"` to meet Google Play's Android 16 (API 36) requirement.
- Edge-to-edge layout properly padded with `react-native-safe-area-context`.

**Google Play checklist items designed in from Day 1:**
- In-app account deletion (`Settings → Delete Account`)
- Web-based account deletion URL (`https://<api>/delete-account`)
- Privacy Policy URL (`https://<api>/privacy`)
- Terms of Service URL (`https://<api>/terms`)
- Signed production Android App Bundle (`.aab`) built via EAS Build
