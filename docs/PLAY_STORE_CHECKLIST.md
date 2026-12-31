# Google Play Launch Checklist & Store Listing — UseWise

Use this checklist when you are ready to publish **UseWise - Smart Expiry & Renewal Tracker** on Google Play (Phase 8).

---

## 1. Pre-Publish Checklist

### Backend & Database (Phase 7)
- [ ] MongoDB Atlas cluster created (free M0 tier), DB user created, network access configured.
- [ ] Render web service deployed using [render.yaml](../render.yaml) with real environment variables:
  - `MONGODB_URI`
  - `PUBLIC_BASE_URL` (e.g., `https://usewise-api.onrender.com`)
  - `ALLOWED_ORIGINS` (your Render URL)
  - SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`)
  - `SUPPORT_EMAIL`
- [ ] Verified in a browser:
  - `https://<your-api>/health` returns `database: "connected"`
  - `https://<your-api>/privacy` loads Privacy Policy
  - `https://<your-api>/terms` loads Terms of Service
  - `https://<your-api>/delete-account` loads Deletion Request page
- [ ] Tested forgot-password email and web deletion confirmation email end-to-end.

### Mobile App & EAS Build (Phase 8)
- [ ] Updated `mobile/eas.json` (`production` and `preview` profiles) with your real Render HTTPS URL.
- [ ] Replaced placeholder `android.package` (`com.usewise.tracker`) in `mobile/app.json` if you prefer your own unique reverse-domain package name.
- [ ] Ran `eas init` inside `mobile/` so `extra.eas.projectId` is populated.
- [ ] Built signed production Android App Bundle:
  ```powershell
  cd mobile
  npm install -g eas-cli
  eas login
  eas build --platform android --profile production
  ```
- [ ] Downloaded and verified `.aab` targets **Android 16 (API level 36)**.
- [ ] Tested a `preview` APK on a real Android phone (register, add item with photo, notification fires, Renewed button, dark mode, delete account).

### Google Play Console Setup
- [ ] Google Play Developer account created ($25 one-time fee).
- [ ] App created with name: **UseWise: Expiry & Renewal**
- [ ] **Privacy Policy URL:** `https://<your-api>/privacy`
- [ ] **Data Safety Form:**
  - Data collected: Name, Email, User-created content (tracked items, notes, optional photos).
  - Encrypted in transit: **Yes** (HTTPS).
  - Can users request data deletion: **Yes** (`https://<your-api>/delete-account` + in-app *Settings → Delete Account*).
  - Shared with third parties: **No**.
  - Used for ads or tracking: **No**.
- [ ] **App Access:** Provide a test email/password account for Google Play reviewers so they can sign in and test the dashboard.
- [ ] **Content Rating:** Complete questionnaire (likely Everyone / 3+).
- [ ] **Graphics uploaded:**
  - App Icon: `512 × 512` PNG (export from `mobile/assets/images/icon.png`)
  - Feature Graphic: `1024 × 500` PNG
  - Phone Screenshots: 2–8 screenshots (Home dashboard, Items list, Add item, Item detail with Renewal History, Dark mode Settings).
- [ ] Uploaded `.aab` to **Internal testing** first, tested on device, then promoted to **Closed testing / Production**.

---

## 2. Ready-to-Use Google Play Store Listing

### Title (max 30 chars)
`UseWise: Expiry & Renewal`

### Short Description (max 80 chars)
`Track food, medicine, documents, bills & warranties with timely expiry alerts.`

### Full Description
Never miss an expiry date or forget a renewal again. **UseWise** helps you organize everything with a deadline in one clean, private app — from groceries and medicines to passports, insurance policies, subscriptions, warranties, and vehicle papers.

**Key Features**
- **Smart Status Tracking:** Instantly see what is Safe (green), Expiring Soon within 7 days (orange), or Expired (red).
- **Dashboard Overview:** Check status counts and upcoming dates at a glance.
- **Easy Organization:** Categorize items across Food, Medicine, Documents, Insurance, Subscription, Warranty, Vehicle, and Other.
- **Fast Search & Filters:** Find any item quickly with search, category filters, status filters, and sorting.
- **Timely Local Reminders:** Get alerts 30 days, 7 days, 1 day before, and on the expiry day — or customize your own schedule and notification time. Reminders are scheduled locally on your device.
- **One-Tap Renewal & History:** Mark repeating monthly or yearly items as Renewed to advance the next date automatically while keeping a full renewal history.
- **Optional Photos & Prices:** Attach a photo of a receipt, bottle, or document and record its price.
- **Dark Mode & Clean Design:** Switch between Light, Dark, and System themes anytime.
- **Privacy First:** No ads, no tracking, no broad storage permissions. Your data belongs to you, and you can delete your account and all data anytime inside the app or online.

Track smarter. Renew on time. Stay organized with **UseWise**.
