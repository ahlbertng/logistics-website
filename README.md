# Global Logistics & Supply Chain Portal (White-Label Ready)

A production-ready, mobile-and-desktop responsive logistics website inspired by **DHL United States**, paired with a private **Admin Control Tower** for managing global shipments, live package tracking updates, warehouse inventory, users, and **live white-label company branding**.

You can run this website out-of-the-box or customize it to **any company name, brand colors, waybill prefix, support contact details, and service division names** directly from the Admin Control Tower—no code changes required.

---

## What This Website Does

There are **two separate experiences** built into this application:

### 1. Public Customer Website (`/`)
What regular visitors and shipping customers see:
- **Track Any Package in Real Time**: Enter a tracking number (waybill) in the hero search bar to view its current location, customs status, estimated delivery, step-by-step scan timeline, copy the waybill number, or print a clean shipment receipt.
- **Instant Shipping Rate Calculator**: Choose an origin hub, destination hub, service type (*Express Worldwide*, *Global Forwarding*, or *Supply Chain Freight*), and package weight to see an instant price quote.
- **Book a Shipment**: Sign in with Google to create a new shipment, automatically generate a waybill using your configured company prefix, and save sender/recipient details.
- **My Shipments**: Signed-in customers can view and track the shipments they created without seeing anyone else's shipments or internal admin tools.
- **Live Customs & Service Advisories**: Displays active regional alerts and shipping notices published by the admin.

### 2. Private Admin Control Tower (`/admin`)
Hidden from public visitors and **strictly locked to verified administrator accounts**:
- **Global Workflow Overview**: Live summary counts of active shipments, packages in transit, customs holds/exceptions, warehouse inventory totals, and hub activity across global gateways (`CVG`, `LAX`, `JFK`, `LEJ`, `LHR`, `SIN`, `HKG`, `NRT`).
- **Live Tracking Updates**: Search any shipment, inspect private shipper/recipient manifest contacts, change its workflow stage (*Picked Up*, *Hub Sorted*, *Customs Clearance*, *In Transit*, *Out for Delivery*, *Delivered*, *Exception*), update its location and ETA, and publish a new scan milestone immediately.
- **Warehouse Inventory Tracking**: View stock on hand, reserved quantities, available units, and low-stock alerts across hubs; adjust stock (`+10` / `-10`), add new SKUs, and export inventory as a branded CSV spreadsheet.
- **User Management**: View registered users, assign roles (`Admin`, `Operator`, `Customer`), assign warehouse hubs, and activate or suspend accounts.
- **Website & Brand Controls**: Rebrand the entire website (company name, tagline, region label, waybill prefix, primary/accent hex colors, support email/phone, footer copyright, service division names) and update homepage copy, shipping rates (`$/kg`), SLA target, and advisories in real time.

---

## How to Change the Website to a Different Company Name & Details

You can rebrand the website in **two ways**:

### Option A: Live From the Admin Control Tower (Easiest — Zero Code Changes)
1. Sign in at `/admin` with your administrator Google account.
2. Open **Website & Brand Controls**.
3. Under **Company Identity & Brand Theme**, update:
   - **Company Name** (updates the header logo, page title, tracking labels, modals, CSV exports, and footer)
   - **Waybill Tracking Prefix** (e.g., change `DHL` to `APEX` so new shipments generate `APEX-US-12345678`)
   - **Company Tagline** & **Region / Portal Label**
   - **Primary & Accent Brand Colors** (color pickers + hex codes for buttons, logo, and header bar)
4. Under **Support Contact & Footer Details**, update your **Support Email**, **Support Phone**, and **Footer Copyright Notice**.
5. Under **Service Division Names**, rename the 4 core divisions (*Express*, *Forwarding*, *Supply Chain*, *Sustainability*).
6. Click **Publish Brand & Storefront Settings**. Changes go live across all browsers immediately.

### Option B: Change the Built-In Code Defaults (For Fresh Deployments)
If you want a new company name to appear before the database has even loaded:
1. **`src/types/logistics.ts`**: Edit `DEFAULT_SITE_CONFIG` (`companyName`, `companyTagline`, `regionLabel`, `waybillPrefix`, `primaryColor`, `accentColor`, `supportEmail`, `supportPhone`, `footerCopyright`, and division labels).
2. **`index.html`**: Update `<title>`, `<meta name="description">`, `og:title`, and `og:description`.
3. **`metadata.json`**: Update `"name"` and `"description"`.

---

## Before You Start

You need two things ready:
1. **Node.js (version 20 or newer)** — Download from [nodejs.org](https://nodejs.org/). This installs `npm`.
2. **A Firebase project** — Stores shipments, inventory, users, branding config, and handles Google Sign-In. *(If you downloaded this inside AI Studio, `firebase-applet-config.json` is already filled in.)*

---

## Running Locally (Development)

### Step 1: Install Packages
```bash
npm install
```

### Step 2: Configure Firebase (Only Needed If Using Your Own Firebase Project)
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create or open a project.
2. **Turn on Google Sign-In**:
   - Open **Authentication → Sign-in method** and enable **Google**.
   - Under **Authentication → Settings → Authorized domains**, add `localhost` (and your production domain later).
3. **Create the Firestore Database**:
   - Open **Firestore Database** and click **Create database**.
4. **Update `firebase-applet-config.json`** in the project root with your Firebase web app config:
   ```json
   {
     "projectId": "your-project-id",
     "appId": "your-app-id",
     "apiKey": "your-api-key",
     "authDomain": "your-project-id.firebaseapp.com",
     "firestoreDatabaseId": "(default)",
     "storageBucket": "your-project-id.firebasestorage.app",
     "messagingSenderId": "your-sender-id",
     "measurementId": ""
   }
   ```
5. **Set Your Admin Email** in both files:
   - `src/lib/firebase.ts`: update `BOOTSTRAPPED_ADMIN_EMAIL`
   - `firestore.rules`: update the email inside `isBootstrappedAdmin()`
6. **Deploy the Firestore Security Rules**:
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

### Step 3: Start Development Server
```bash
npm run dev
```
Open your browser:
- **Public Storefront**: `http://localhost:3000`
- **Admin Control Tower**: `http://localhost:3000/admin`

---

## Production Build & Deployment

This project ships with a production Node.js/Express server (`server.ts`) that serves the optimized Vite bundle, adds HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), caches hashed static assets, exposes a `/api/health` endpoint, and handles SPA fallback routing so refreshing `/admin` works in production.

### 1. Build for Production
```bash
npm run build
```
This compiles:
- Static frontend bundle → `dist/`
- Node.js Express production server → `dist/server.mjs`

### 2. Start the Production Server
```bash
npm start
```
By default, the server listens on port `3000` (or `process.env.PORT` if set by your hosting provider such as Cloud Run, Railway, Render, or Docker).
- Health check endpoint: `GET /api/health` → returns `{ "status": "ok", ... }`

### 3. Production Security Checklist (Do Before Sharing Publicly)
- **Authorized Domains**: Add your live domain (e.g., `logistics.yourcompany.com`) in **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works in production.
- **Review `firestore.rules`**: Confirm `isBootstrappedAdmin()` contains your real administrator email, and verify all collection rules match your organization's security requirements before deploying broadly.
- **Deploy Latest Rules**: Run `npx firebase-tools deploy --only firestore:rules` (or verify rules deployment) whenever `firestore.rules` changes.

---

## How to Test Everything Right Away

1. **Log in as the Admin first**:
   - Visit `/admin` and click **Admin Sign In** using your configured admin Google account (`BOOTSTRAPPED_ADMIN_EMAIL`).
   - On your first login, the app automatically seeds sample data if the database is empty:
     - **4 Sample Tracking Numbers**: `DHL-US-84920144`, `DHL-DE-39104821`, `DHL-SG-77201945`, `DHL-JP-61840291`
     - **5 Warehouse Inventory SKUs**: `SKU-MED-401`, `SKU-SEMI-902`, `SKU-AUTO-215`, `SKU-RFID-770`, `SKU-PHARMA-118`
     - **3 Service Advisories** and default storefront/branding settings.
2. **Try a Live Rebrand**:
   - Inside `/admin`, open **Website & Brand Controls**, change the Company Name, Waybill Prefix, and Brand Colors, and click **Publish Brand & Storefront Settings**. Return to `/` to see the entire site update instantly.
3. **Try a Live Tracking Update**:
   - Inside `/admin`, open **Shipments & Tracking**, click **Update Tracking** on any waybill, add a scan note, and click **Publish Live Scan**. Then track that waybill on the public homepage.
4. **Test Customer Access**:
   - Sign in with any *other* Google account on `/`. Regular customers only see **My Shipments** and cannot access `/admin`.

---

## Useful Commands

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | Starts the development server on `http://localhost:3000` |
| `npm run build` | Builds the frontend (`dist/`) and bundles `server.ts` (`dist/server.mjs`) |
| `npm start` | Runs the production Express server (`node dist/server.mjs`) |
| `npm run lint` | Checks all TypeScript code for errors (`tsc --noEmit`) |
| `npx eslint firestore.rules` | Checks Firestore security rules for vulnerabilities |

---

## Where Important Files Live

- `server.ts` — Production Express server with security headers, `/api/health`, static asset caching, and SPA `/admin` fallback
- `src/App.tsx` — Main app router (`/` for public site, `/admin` for Admin Control Tower)
- `src/types/logistics.ts` — Data models and `DEFAULT_SITE_CONFIG` (built-in default company name, colors, and contacts)
- `src/components/PublicHome.tsx` — Public storefront, tracking search, divisions, advisories, and footer
- `src/components/TrackingPanel.tsx` — Live package tracking view, print receipt, and scan history timeline
- `src/components/ShippingModals.tsx` — Rate quote calculator and new shipment form
- `src/components/CustomerShipmentsModal.tsx` — Signed-in customer's own shipment list
- `src/components/ControlTower.tsx` — Admin-only dashboard shell and overview metrics
- `src/components/dashboard/` — Admin modules (`ShipmentsManager`, `InventoryManager`, `UsersManager`, `WebsiteControls`)
- `src/lib/firebase.ts` — Firebase connection setup and `BOOTSTRAPPED_ADMIN_EMAIL`
- `src/lib/logisticsService.ts` — All Firestore read/write operations and initial sample data seeder
- `firestore.rules` — Database security rules controlling who can read or edit data
