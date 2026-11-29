# DHL Global Logistics & Supply Chain Platform

A full-featured, responsive logistics storefront and operations **Control Tower** built with React, TypeScript, Tailwind CSS, and Firebase (Cloud Firestore + Google Authentication).

## Features

- **Public Storefront (`src/components/PublicHome.tsx`)**:
  - **Real-Time Shipment Tracking**: Look up shipments by waybill ID (e.g., `DHL-US-84920144`) with live milestone checkpoint updates via Firestore `onSnapshot`.
  - **Rate Quote Calculator**: Instant pricing estimates for *DHL Express Worldwide*, *DHL Global Forwarding*, and *DHL Supply Chain Freight* driven by live tariffs.
  - **Shipment Booking**: Authenticated users can generate electronic waybills with isolated shipper/recipient contact records.
  - **Live Trade & Customs Advisories**: Dynamically displays active regional advisories published from the Admin Console.
- **Logistics Control Tower (`src/components/ControlTower.tsx`)**:
  - **Global Overview**: Live KPI strip, 7-stage fulfillment workflow pipeline, and regional hub gateway matrix (`CVG`, `LAX`, `JFK`, `LEJ`, `LHR`, `SIN`, `HKG`, `NRT`).
  - **Shipments & Tracking Updates**: Searchable waybill table where Admins and Operators can push real-time scan milestones, customs clearance changes, and ETA updates.
  - **Warehouse Inventory Tracking**: Multi-hub SKU ledger (`On Hand`, `Reserved`, `Available`, `Reorder Point`), quick stock adjustments (`+10` / `-10`), SKU creation, and CSV export.
  - **User Management (Admin Only)**: Role-based access control (`admin`, `operator`, `customer`), hub assignments, and account status management.
  - **Website & CMS Controls (Admin Only)**: Live editing of homepage hero copy, announcement banner, tariff rates, SLA targets, and service advisories.

---

## Prerequisites

- **Node.js** `20.x` or later (includes `npm`)
- A **Firebase project** with **Cloud Firestore** and **Firebase Authentication (Google provider)** enabled

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` if you are configuring host URLs or server-side keys:

```bash
cp .env.example .env
```

Variables in `.env.example`:
- `APP_URL`: The base URL where the app is hosted (e.g., `http://localhost:3000`).
- `GEMINI_API_KEY`: Optional if extending with server-side Gemini capabilities.

### 3. Configure Firebase

The frontend reads its Firebase client configuration from `/firebase-applet-config.json` in the project root:

```json
{
  "projectId": "your-firebase-project-id",
  "appId": "your-firebase-web-app-id",
  "apiKey": "your-firebase-web-api-key",
  "authDomain": "your-firebase-project-id.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "your-firebase-project-id.firebasestorage.app",
  "messagingSenderId": "your-sender-id",
  "measurementId": ""
}
```

If you are setting up on a fresh Firebase project:
1. **Enable Google Sign-In**: In the Firebase Console, go to **Authentication → Sign-in method**, enable **Google**, and add `localhost` (plus your production domain) under **Authorized domains**.
2. **Create a Firestore Database**: In **Firestore Database**, create a database matching `firestoreDatabaseId` in `firebase-applet-config.json` (use `"(default)"` for standard projects).
3. **Configure the Bootstrapped Admin Email**:
   - Update `BOOTSTRAPPED_ADMIN_EMAIL` in `src/lib/firebase.ts`.
   - Update the matching email check inside `isBootstrappedAdmin()` in `firestore.rules`.
4. **Deploy Security Rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```
   *(You can validate the rules locally beforehand with `npx eslint firestore.rules`.)*

### 4. Start the Development Server

```bash
npm run dev
```

The application runs on **`http://localhost:3000`** (`vite --port=3000 --host=0.0.0.0`).

---

## Initial Data Seeding

When you first sign in with the bootstrapped admin Google account and open the **Control Tower**, the app automatically seeds initial sample records into Firestore if `siteConfig/global` does not yet exist:
- **Sample Trackable Waybills**: `DHL-US-84920144`, `DHL-DE-39104821`, `DHL-SG-77201945`, `DHL-JP-61840291`
- **Warehouse Inventory SKUs**: `SKU-MED-401`, `SKU-SEMI-902`, `SKU-AUTO-215`, `SKU-RFID-770`, `SKU-PHARMA-118`
- **Global Service Advisories** & **Homepage Site Configuration**

You can also refresh or re-seed sample network data anytime from **Control Tower → Website & CMS Controls → Seed Sample Network**.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server on port `3000` |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run preview` | Previews the production `dist/` build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npx eslint firestore.rules` | Validates Firestore security rules against `@firebase/eslint-plugin-security-rules` |

---

## Project Structure

```text
├── firebase-applet-config.json   # Firebase client SDK configuration
├── firebase-blueprint.json       # Entity schemas and Firestore collection map
├── firestore.rules               # Production Firestore security rules
├── index.html                    # HTML entry point & Google Fonts
├── package.json                  # Dependencies and npm scripts
└── src/
    ├── App.tsx                   # Top-level app shell and modal/view routing
    ├── index.css                 # Tailwind CSS v4 & DHL theme tokens
    ├── contexts/
    │   └── FirebaseContext.tsx   # Auth state, RBAC resolution, & live config
    ├── lib/
    │   ├── firebase.ts           # Firebase initialization & structured error helper
    │   └── logisticsService.ts   # Firestore CRUD for shipments, inventory, users, CMS
    ├── types/
    │   └── logistics.ts          # Shared TypeScript models & hub/status constants
    └── components/
        ├── Navbar.tsx            # Responsive 3-zone top navigation
        ├── PublicHome.tsx        # DHL US public storefront & tracking entry
        ├── TrackingPanel.tsx     # Real-time milestone timeline viewer
        ├── ShippingModals.tsx    # Quote calculator & shipment creation modals
        ├── ControlTower.tsx      # Logistics dashboard shell & overview
        └── dashboard/
            ├── ShipmentsManager.tsx
            ├── InventoryManager.tsx
            ├── UsersManager.tsx
            └── WebsiteControls.tsx
```
