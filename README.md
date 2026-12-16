# Stockroom — AI-Assisted Inventory Management Application

## Project overview

Stockroom is a small, complete inventory management web app built for an internship assignment. Authenticated users can sign up, sign in, and manage their own inventory items in Firebase. The UI is a light SaaS-style dashboard with sidebar navigation, summary cards, search/filter controls, and full create/read/update/delete flows backed by Cloud Firestore.

The app uses the Next.js App Router, TypeScript, Firebase Authentication (email/password), Cloud Firestore, and Tailwind CSS. Firebase web config is loaded from environment variables. Secrets in `.env.local` are not committed.

There is also an **Android wrapper** built with **Capacitor**. The Android app loads the live web deployment and uses the project brand logo (Jinny) for the launcher icon, splash screen, and in-app branding.

**Live web app:** [https://stock-home-inventory-9rj1.vercel.app/](https://stock-home-inventory-9rj1.vercel.app/)

**GitHub:** [https://github.com/omdeshmukh304-create/StockHome-Inventory](https://github.com/omdeshmukh304-create/StockHome-Inventory)

## Main features

Implemented and exercised in local testing:

- Email/password **sign up** and **log in** via Firebase Authentication
- Auth session persistence across page reloads (Firebase client default local persistence)
- **Protected dashboard** — unauthenticated users are redirected to `/login`
- Guest routes for `/login` and `/signup` that redirect signed-in users to `/dashboard`
- Inventory CRUD under `users/{userId}/inventory/{itemId}`
- Add item modal with form validation (the first quantity is saved as the item's first history reading)
- Edit item modal
- Delete confirmation dialog (also deletes the item's quantity history)
- Inline quantity increment/decrement
- Inline status updates (`In Stock` / `Out of Stock`)
- Automatic status rules:
  - quantity `0` → `Out of Stock`
  - quantity `> 0` → `In Stock`
  - negative quantities blocked
- **Quantity history:** every create and quantity change writes a timestamped reading to `users/{userId}/inventory/{itemId}/history` (the newest 500 readings are loaded per item)
- **Stock graph:** a line chart of each item's quantity over time, filterable by category, with a red alert line at the critical threshold (quantity ≤ 2)
- Search inventory by **item name**
- Filter by **category** (including Uncategorized)
- Filter by **status**, including a Low stock filter
- Low-stock warnings when quantity is **1–5** and status is In Stock (badge and table warning)
- Dashboard alert banner listing items at or below 2 units
- Loading states during auth and inventory operations
- Success and error notifications
- Responsive layout: sidebar (drawer on small screens), table on wider screens, card list on mobile
- Brand logo across auth, dashboard, loading, and setup screens
- Setup screen when required Firebase env vars are missing
- **Android APK** via Capacitor (loads the Vercel deployment; custom launcher icon + splash)

Not claimed as complete product features:

- Offline-first native storage inside the Android shell
- Multi-user collaboration inside one shared inventory
- Automated Rules Playground proof for every deny case (rules are implemented; same-user CRUD was verified live)

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | React 19, Tailwind CSS 4 |
| Auth | Firebase Authentication (Email/Password) |
| Database | Cloud Firestore |
| Hosting | Vercel |
| Mobile | Capacitor 9 (Android) |
| Tooling | ESLint, `create-next-app` scaffold |

## Project folder structure

```text
StockHome-Inventory/
├── .env.example                 # Example env keys (empty values)
├── .env.local.example           # Local env template
├── capacitor.config.ts          # Capacitor + Android server URL
├── firebase.json                # Points Firestore rules file
├── firestore.rules              # Security rules (publish in Console)
├── package.json
├── README.md
├── public/                      # Web brand assets (logo, favicon)
├── www/                         # Minimal webDir for Capacitor sync
├── android/                     # Capacitor Android project
└── src/
    ├── app/
    │   ├── page.tsx             # Home redirect
    │   ├── layout.tsx           # Root layout + AuthProvider
    │   ├── globals.css
    │   ├── login/page.tsx
    │   ├── signup/page.tsx
    │   └── dashboard/page.tsx
    ├── components/
    │   ├── auth/                # Auth screens + route guards
    │   ├── brand/               # AppLogo (Jinny brand mark)
    │   ├── dashboard/           # Welcome, stats, low-stock alert
    │   ├── graph/               # Stock graph section + SVG line chart
    │   ├── inventory/           # Dashboard screen, table, toolbar, forms, delete dialog
    │   ├── layout/              # Sidebar + header
    │   ├── providers/           # AuthProvider
    │   ├── setup/               # Missing Firebase env screen
    │   └── ui/                  # Button, fields, modal, alerts, badges
    ├── hooks/
    │   ├── useInventory.ts      # Inventory load/mutations + messages
    │   ├── useInventoryHistories.ts # Live quantity history per item (for the graph)
    │   └── useIsClient.ts
    ├── lib/
    │   ├── firebase.ts          # Firebase app/auth/db init + env reads
    │   ├── firebase/
    │   │   ├── auth.ts          # Sign up / sign in / sign out
    │   │   ├── inventory.ts     # Firestore inventory + history service
    │   │   ├── client.ts
    │   │   └── config.ts
    │   ├── graph.ts             # Builds chart series and x-positions from readings
    │   ├── validation.ts
    │   ├── errors.ts
    │   └── format.ts
    └── types/
        └── inventory.ts         # Inventory types, reading type, thresholds, status helpers
```

Auth logic is isolated in `src/lib/firebase/auth.ts`. Database logic (inventory and history) is isolated in `src/lib/firebase/inventory.ts`.

## Prerequisites

- **Node.js 20+** (tested with Node 22)
- **npm**
- A Google account for the [Firebase Console](https://console.firebase.google.com/)
- A Firebase project with Authentication and Firestore enabled
- For Android builds: **Android Studio**, JDK **21**, and Android SDK

## Installation instructions

```bash
git clone https://github.com/omdeshmukh304-create/StockHome-Inventory.git
cd StockHome-Inventory
npm install
```

## How to run the application locally

1. Configure Firebase and `.env.local` (sections below).
2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000).

Other scripts:

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Android app (Capacitor)

The Android shell opens the hosted web app configured in `capacitor.config.ts`:

```ts
server: {
  url: 'https://stock-home-inventory-9rj1.vercel.app/',
  cleartext: false
}
```

### Sync and open Android Studio

```bash
npx cap sync android
npx cap open android
```

Use `npx cap …` (not `npm cap …`).

### Build a debug APK

From the `android/` folder (with JDK 21 and `ANDROID_HOME` / `local.properties` set):

```bash
cd android
.\gradlew.bat assembleDebug
```

APK output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

**Important:** After changing the launcher icon, **uninstall** the old `stockroom` app before installing a new APK. Updating in place can keep the previous icon cached on the device.

### Branding assets

| Asset | Location |
| --- | --- |
| Web logo | `public/logo.png` (+ favicon / apple-touch icons) |
| In-app logo component | `src/components/brand/AppLogo.tsx` |
| Android launcher icons | `android/app/src/main/res/mipmap-*/ic_launcher*.png` |
| Android splash | `android/app/src/main/res/drawable*/splash.png` |

## Firebase project setup

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a project (or open an existing one).
3. Click **Add app** → **Web** (`</>`).
4. Register the app and copy the `firebaseConfig` values.
5. You do **not** need Firebase Hosting for local development (Vercel hosts the web app).

## Firebase Authentication configuration

1. In Firebase Console, open **Authentication**.
2. Click **Get started** if prompted.
3. Open **Sign-in method**.
4. Enable **Email/Password**.
5. Confirm **Authorized domains** includes `localhost` and your Vercel domain for testing.

## Firestore database configuration

1. Open **Firestore Database**.
2. Click **Create database**.
3. Choose **Standard** edition.
4. Pick a region and finish creation.
5. Do **not** manually create collections for normal use — the app creates documents under `users/{uid}/inventory` when items are added.
6. Publish security rules from this repo (next section / rules section).

### Data model

Path: `users/{userId}/inventory/{itemId}`

| Field | Type | Notes |
| --- | --- | --- |
| `name` | string | Required, 1–80 characters |
| `quantity` | number | Whole number ≥ 0 |
| `category` | string | Optional; stored as `""` when empty |
| `status` | string | `"In Stock"` or `"Out of Stock"` |
| `createdAt` | timestamp | Set with `serverTimestamp()` on create |
| `updatedAt` | timestamp | Set on create and every update |

### Quantity history

Path: `users/{userId}/inventory/{itemId}/history/{readingId}`

| Field | Type | Notes |
| --- | --- | --- |
| `quantity` | number | Whole number ≥ 0 |
| `recordedAt` | timestamp | Set with `serverTimestamp()` |

A reading is written in the same batch as each item create or quantity change, so the item and its history stay in sync. Readings are append-only: the app creates and reads them, and deletes them only when the parent item is deleted. They are not edited.

## Environment variable configuration

1. Copy the example file:

```bash
cp .env.local.example .env.local
```

Windows PowerShell:

```powershell
Copy-Item .env.local.example .env.local
```

2. Fill values from Firebase Project settings → Your apps → Web config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

3. Restart `npm run dev` after changing env values.

Notes:

- Only `NEXT_PUBLIC_*` keys are used (client SDK).
- `.env.local` is gitignored via `.env*`.
- If variables are missing, the app shows a setup screen listing them instead of crashing.

## Firestore security rules

Rules live in `firestore.rules`. Important behaviors:

- Default deny for unmatched paths
- Only the signed-in owner can read/write `users/{userId}/inventory/{itemId}`
- Allowed fields only: `name`, `quantity`, `category`, `status`, `createdAt`, `updatedAt`
- Validates name, non-negative whole quantity, category string, and status values
- Enforces status/quantity pairing (`0` ↔ Out of Stock, `> 0` ↔ In Stock)
- Prevents changing `createdAt` on update
- History readings (`.../history/{readingId}`): owner-only read, create, and delete; create validates allowed fields (`quantity`, `recordedAt`) and a non-negative whole quantity; readings cannot be updated

### Publish rules

1. Firebase Console → **Firestore Database** → **Rules**
2. Paste the contents of `firestore.rules`
3. Click **Publish**

### Suggested Rules Playground checks

- Same-user read/write → allow
- Other-user path → deny
- `quantity: 0` with status `"In Stock"` → deny
- Extra unexpected fields → deny

## How to use the application

1. Open the app and go to **Sign up** (or **Log in** if you already have an account).
2. After auth, you land on the **Inventory Dashboard**.
3. Click **Add New Item**, enter name and quantity (category optional), then save.
4. Use **+ / −** to change quantity; status updates automatically when quantity hits 0 or returns above 0.
5. Use the status dropdown to mark Out of Stock (sets quantity to 0) or In Stock (ensures quantity ≥ 1).
6. Use **Edit** to change details in a modal.
7. Use **Delete** and confirm to remove an item.
8. Use **Search by name**, **Filter by category**, and the status filter (including Low stock) to narrow the list.
9. Open the **stock graph** on the dashboard to see each item's quantity over time. Filter the graph by category; items at or below 2 units are flagged in red.
10. Use **Logout** in the sidebar or header when finished.

## AI Usage Explanation

This project was built as an AI-assisted assignment using **Cursor** as the coding assistant (assignment also allows ChatGPT or similar tools).

### How AI / Cursor was used

- Scaffolded the Next.js + TypeScript + Tailwind project
- Generated modular Firebase auth and Firestore service code
- Built auth screens, route guards, dashboard layout, inventory table/forms, and UI primitives
- Added quantity history recording, the stock line-chart graph, and status/low-stock filters
- Wrote Firestore security rules and env example files
- Added Capacitor Android packaging, brand logo, launcher icons, and splash screens
- Iterated on bugs found during local runs (env inlining, hydration, permission rules for JS number types, lint issues)
- Authored documentation content for this README

### What was AI-generated

- Most application source under `src/`
- `firestore.rules`, `firebase.json`
- `.env.example` / `.env.local.example`
- Capacitor Android project scaffolding and brand asset wiring
- Initial Next.js project files from `create-next-app`
- This README

### What was done independently / under human direction

- Creating and configuring the Firebase project in the Console
- Enabling Email/Password authentication
- Creating the Firestore database
- Publishing security rules in the Console
- Filling `.env.local` with the real web app config
- Deploying the web app to Vercel
- Providing brand artwork and directing Android icon/splash updates
- Running the app locally, reproducing permission/hydration issues, and directing fixes
- Manual end-to-end testing of signup/login, protected routes, add/update/delete inventory, and auth persistence
- Assignment judgment calls: keep the UI functional rather than over-designed, keep data user-scoped, avoid committing secrets, prefer maintainable modular structure

## Assumptions and trade-offs

- **Client SDK + security rules** instead of a custom backend/Admin SDK — simpler for this assignment scope; authorization depends on correctly published rules.
- Inventory is **per authenticated user**, not a shared multi-tenant warehouse.
- Search, category, and status filtering run **client-side** after one `orderBy("createdAt", "desc")` query; each item's history is a separate live listener — fine for small personal inventories; not optimized for very large catalogs.
- Status is derived from quantity for consistency with rules; marking Out of Stock sets quantity to 0.
- Low stock is a **UI rule** (1–5), not a stored Firestore field. The graph and dashboard alert use a separate, stricter critical threshold (≤ 2).
- Graph history is stored as one reading per create or quantity change. Items created before history existed show a single point from their current quantity.
- Deleting an item removes its history first (chunked batch deletes), then the item document. If the app closes mid-delete, the item remains with part of its history missing; retrying the delete completes it.
- The Android app is a **WebView shell** around the Vercel deployment (`server.url`), not a fully offline native client.
- Cross-user rule denial was designed into `firestore.rules` and should be verified in Rules Playground; live testing in this project focused on same-user happy paths.

## Future improvements

- Offline caching / native storage for Android
- Automated tests (unit tests for validation/status helpers; Playwright for auth + CRUD)
- Soft-delete or activity history
- CSV import/export
- Pagination or server-side search for larger inventories
- Stronger password reset / email verification flows
- Role-based shared inventories for teams

## License

Private internship assignment project. It published as an open-source package.
