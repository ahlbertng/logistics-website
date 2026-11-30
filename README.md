# Global Logistics & Supply Chain Portal

A production-ready, mobile-and-desktop responsive logistics website inspired by **DHL United States**, paired with a private **Admin Control Tower** for managing global shipments, live package tracking updates, email status alert subscriptions, warehouse inventory, users, and **live white-label company branding**.

You can deploy it as-is or customize it to **any company name, brand colors, waybill prefix, support contact details, and service division names** directly from the Admin Control Tower—without editing any code.

---

## Table of Contents

1. [What This Website Includes](#what-this-website-includes)
2. [Rebranding to Another Company Name & Details](#rebranding-to-another-company-name--details)
3. [Prerequisites](#prerequisites)
4. [Firebase Setup (Required Once)](#firebase-setup-required-once)
5. [Running Locally for Development](#running-locally-for-development)
6. [Deploying on a Private Server (VPS / Dedicated Linux)](#deploying-on-a-private-server-vps--dedicated-linux)
7. [Quick Verification & Testing Guide](#quick-verification--testing-guide)
8. [Useful Commands & Project Structure](#useful-commands--project-structure)

---

## What This Website Includes

### 1. Public Customer Storefront (`/`)
- **Live Package Tracking**: Customers enter a tracking/waybill number to inspect current facility location, customs status, estimated delivery, a 7-stage visual progress bar, chronological scan history, copyable waybill ID, and a print-ready shipment receipt.
- **Get Updates by Email**: Directly inside the tracking results view, customers or guests can submit their email address to subscribe to shipment status updates. Subscriptions are stored securely in Firestore under `/shipments/{waybill}/notifications`. *(Note: Connect a mail delivery trigger such as a Cloud Function or the Firebase Trigger Email extension to dispatch outbound emails automatically when a shipment status changes.)*
- **Instant Shipping Rate Calculator**: Select origin hub, destination hub, service tier, and package weight to compute live freight/express tariffs.
- **Book a Shipment & My Shipments**: Signed-in users can dispatch new waybills (using your configured company prefix) and monitor their own booked shipments without seeing other customers' shipments or any internal admin tools.
- **Global Customs & Operational Advisories**: Live regional service notices managed from the Admin Control Tower.

### 2. Private Admin Control Tower (`/admin`)
Hidden from public navigation and **restricted strictly to verified administrator accounts**:
- **Global Overview**: Live KPI counters for active shipments, packages in transit, customs holds/exceptions, warehouse stock totals, workflow stage pipeline, and gateway matrix (`CVG`, `LAX`, `JFK`, `LEJ`, `LHR`, `SIN`, `HKG`, `NRT`).
- **Shipments & Tracking**: Search waybills, filter by status, view private shipper/recipient manifest contacts and email alert subscribers, push real-time tracking scan milestones, and delete test records.
- **Warehouse Inventory**: Monitor stock on hand, reserved units, and reorder alerts across global hubs; restock/dispatch (`+10` / `-10`), add new SKUs, and export branded CSV snapshots.
- **User Management**: Assign roles (`Admin`, `Operator`, `Customer`), assign hub codes, and activate or suspend accounts.
- **Website & Brand Controls**: Live white-label customization of company identity, colors, contacts, division names, homepage copy, rate tariffs (`$/kg`), SLA target, and advisories.

---

## Rebranding to Another Company Name & Details

### Option A: Live White-Label Rebranding (Recommended — No Code Required)
1. Sign in at `/admin` with your administrator Google account.
2. Open **Website & Brand Controls**.
3. Under **Company Identity & Brand Theme**, customize:
   - **Company Name** (updates logo badge, browser `<title>`, tracking labels, modals, CSV filenames, and footer)
   - **Waybill Tracking Prefix** (e.g., `APEX` generates `APEX-US-12345678`)
   - **Company Tagline** and **Region / Portal Label**
   - **Primary & Accent Brand Colors** (hex color pickers for buttons, highlights, and header bars)
4. Under **Support Contact & Footer Details**, update **Support Email**, **Support Phone**, and **Footer Copyright Notice**.
5. Under **Service Division Names**, rename the four divisions (*Express*, *Forwarding*, *Supply Chain*, *Sustainability*).
6. Click **Publish Brand & Storefront Settings** to push changes live immediately.

### Option B: Updating Built-In Code Defaults
If you want your custom company name to appear on initial load before Firestore config is fetched:
1. `src/types/logistics.ts` → Edit `DEFAULT_SITE_CONFIG`.
2. `index.html` → Update `<title>`, `<meta name="description">`, `og:title`, and `og:description`.
3. `metadata.json` → Update `"name"` and `"description"`.

---

## Prerequisites

- **Node.js 20 LTS or newer** (includes `npm`)
- **A Firebase project** with Firestore Database and Google Authentication enabled

---

## Firebase Setup (Required Once)

If you are deploying with your own Firebase project (or moving from AI Studio to your own project):

1. Open the [Firebase Console](https://console.firebase.google.com/) and create/select a project.
2. **Enable Google Sign-In**:
   - Go to **Authentication → Sign-in method** and enable **Google**.
   - Go to **Authentication → Settings → Authorized domains** and add `localhost` plus your production domain (e.g., `shipping.yourdomain.com`).
3. **Create Firestore Database**:
   - Go to **Firestore Database → Create database**.
4. **Update `firebase-applet-config.json`** in the project root with your Firebase Web App credentials:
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
5. **Configure Your Bootstrapped Admin Email** in both files:
   - `src/lib/firebase.ts` (`BOOTSTRAPPED_ADMIN_EMAIL`)
   - `firestore.rules` (`isBootstrappedAdmin()`)
6. **Deploy Firestore Security Rules**:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules
   ```

---

## Running Locally for Development

```bash
npm install
npm run dev
```

- **Public Storefront**: `http://localhost:3000`
- **Admin Control Tower**: `http://localhost:3000/admin`

---

## Deploying on a Private Server (VPS / Dedicated Linux)

This application includes a built-in production Express server (`server.ts` compiled to `dist/server.mjs`) that serves the optimized Vite frontend, adds HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), caches hashed assets, provides a `/api/health` endpoint, and serves SPA fallback routes so refreshing `/admin` always works.

### Step 1: Prepare Your Server
Install **Node.js 20+**, **npm**, **PM2** (process manager), and **Nginx** (reverse proxy + HTTPS) on your Linux server (Ubuntu/Debian example):

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx
sudo npm install -g pm2
```

### Step 2: Upload & Build the Project
Copy or clone the repository onto your server (for example, `/var/www/logistics-portal`), then install dependencies and build the production bundle:

```bash
cd /var/www/logistics-portal
npm ci
npm run build
```

Verify the build created `dist/index.html` and `dist/server.mjs`.

> **Note:** Make sure `firebase-applet-config.json` is present on the server before running `npm run build` so Vite bundles your Firebase project configuration into the client assets.

### Step 3: Run the App in the Background with PM2
Start the production Node.js server on port `3000` (or choose another port with `PORT=3000`):

```bash
PORT=3000 pm2 start dist/server.mjs --name logistics-portal
pm2 save
pm2 startup
```

Verify it is healthy locally on the server:

```bash
curl http://127.0.0.1:3000/api/health
```
Expected response: `{"status":"ok","timestamp":"..."}`

### Step 4: Configure Nginx Reverse Proxy & HTTPS (Recommended)
Create an Nginx site configuration (e.g., `/etc/nginx/sites-available/logistics-portal`) pointing your domain to port `3000`:

```nginx
server {
    listen 80;
    server_name shipping.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site and enable free SSL/HTTPS with Certbot (HTTPS is strongly recommended and required by browsers/Google Sign-In for custom domains):

```bash
sudo ln -s /etc/nginx/sites-available/logistics-portal /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d shipping.yourdomain.com
```

### Step 5: Final Firebase Production Checklist
1. **Authorize Your Domain**: Add `shipping.yourdomain.com` (and/or your server domain) under **Firebase Console → Authentication → Settings → Authorized domains**, otherwise Google Sign-In popups will be blocked (`auth/unauthorized-domain`).
2. **Review & Deploy Rules**: Review `firestore.rules` to verify access rules match your organization's requirements and run `npx firebase-tools deploy --only firestore:rules` if you made changes.
3. **Optional Email Delivery Trigger**: Saved alert subscriptions live under `/shipments/{waybill}/notifications/{notificationId}`. To automatically send emails when a shipment updates, deploy a Cloud Function or configure the **Trigger Email from Firestore** Firebase Extension to watch `shipments/{waybill}` status updates and read active documents from its `notifications` subcollection.

---

## Quick Verification & Testing Guide

1. **Initial Admin Login & Auto-Seeding**:
   - Open `https://your-domain.com/admin` and click **Admin Sign In** with the configured `BOOTSTRAPPED_ADMIN_EMAIL`.
   - On first admin sign-in, if `siteConfig/global` does not yet exist, sample shipments, warehouse SKUs, advisories, and default brand settings are seeded automatically.
2. **Test Tracking & Email Alerts**:
   - Search a seeded waybill (or create a new shipment after signing in) on `/`, view the live tracking timeline, and submit an email in **Get updates by email**.
   - Open `/admin` → **Shipments & Tracking** → **Update Tracking** on that waybill to view subscriber emails and publish a real-time scan update.
3. **Verify Customer Isolation**:
   - Sign in on `/` with a non-admin Google account: `/admin` access is blocked and **Control Tower** links remain hidden.

---

## Useful Commands & Project Structure

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server on port `3000` |
| `npm run build` | Build frontend (`dist/`) and bundle Express server (`dist/server.mjs`) |
| `npm start` | Start production server (`node dist/server.mjs`) |
| `npm run lint` | Run TypeScript type checks (`tsc --noEmit`) |
| `npx eslint firestore.rules` | Audit Firestore rules with `@firebase/eslint-plugin-security-rules` |

### Key Files
- `server.ts` — Production Express server (security headers, static caching, `/api/health`, SPA `/admin` fallback)
- `src/App.tsx` — Client router (`/` public portal, `/admin` Admin Control Tower)
- `src/types/logistics.ts` — TypeScript models, validation limits, and `DEFAULT_SITE_CONFIG`
- `src/components/PublicHome.tsx` — Public landing page, tracking bar, divisions, advisories, footer
- `src/components/TrackingPanel.tsx` — Live tracking timeline, print receipt, and **Get updates by email** form
- `src/components/ShippingModals.tsx` — Instant shipping rate calculator and shipment creation modal
- `src/components/CustomerShipmentsModal.tsx` — Customer's own booked shipments list
- `src/components/ControlTower.tsx` — Admin-only dashboard shell and KPI overview
- `src/components/dashboard/` — Admin tabs (`ShipmentsManager`, `InventoryManager`, `UsersManager`, `WebsiteControls`)
- `src/lib/firebase.ts` — Firebase initialization and `BOOTSTRAPPED_ADMIN_EMAIL`
- `src/lib/logisticsService.ts` — Firestore read/write helpers and initial data seeder
- `firestore.rules` — Firestore security rules
