# DHL Global Logistics & Supply Chain Website

A complete, mobile-and-desktop responsive logistics website inspired by **DHL United States**, paired with a private **Admin Control Tower** for managing global shipments, live package tracking updates, warehouse inventory, users, and website content.

---

## What This Website Does

There are **two separate experiences** built into this application:

### 1. Public Customer Website (`/`)
What regular visitors and shipping customers see:
- **Track Any Package in Real Time**: Enter a tracking number (waybill) in the hero search bar to view its current location, customs status, estimated delivery, and live step-by-step scan history.
- **Instant Shipping Rate Calculator**: Choose an origin hub, destination hub, service type (*Express Worldwide*, *Global Forwarding*, or *Supply Chain Freight*), and package weight to see an instant price quote.
- **Book a Shipment**: Sign in with Google to create a new shipment, generate a tracking number, and save sender/recipient details.
- **My Shipments**: Signed-in customers can view and track the shipments they created without seeing anyone else's shipments or internal admin tools.
- **Live Customs & Service Advisories**: Displays active regional alerts and shipping notices published by the admin.

### 2. Private Admin Control Tower (`/admin`)
Hidden from public visitors and **strictly locked to administrator accounts**:
- **Global Workflow Overview**: Live summary counts of active shipments, packages in transit, customs holds/exceptions, warehouse inventory totals, and hub activity across global gateways (`CVG`, `LAX`, `JFK`, `LEJ`, `LHR`, `SIN`, `HKG`, `NRT`).
- **Live Tracking Updates**: Search any shipment, change its workflow stage (*Picked Up*, *Hub Sorted*, *Customs Clearance*, *In Transit*, *Out for Delivery*, *Delivered*, *Exception*), update its location and ETA, and publish a new scan milestone that updates the public tracking page immediately.
- **Warehouse Inventory Tracking**: View stock on hand, reserved quantities, available units, and low-stock alerts across hubs; adjust stock (`+10` / `-10`), add new SKUs, and export inventory as a CSV spreadsheet.
- **User Management**: View registered users, assign roles (`Admin`, `Operator`, `Customer`), assign warehouse hubs, and activate or suspend accounts.
- **Website Controls**: Edit the homepage headline, subheadline, announcement banner, shipping rates (`$/kg`), on-time SLA percentage, and service advisories without touching any code.

---

## Before You Start

You only need two things installed/ready on your computer:
1. **Node.js (version 20 or newer)** — Download from [nodejs.org](https://nodejs.org/). This automatically installs `npm`.
2. **A free Firebase project** — Used to store shipments, inventory, users, and handle Google Sign-In. *(If you received this project already configured in AI Studio, `firebase-applet-config.json` is already filled in for you!)*

---

## Step-by-Step Setup Guide

### Step 1: Download & Install Packages
Open your terminal in the project folder and run:

```bash
npm install
```

### Step 2: Check Firebase Settings (Only Needed If Using Your Own Firebase Project)
If you are running this on a brand-new Firebase project instead of the pre-configured one:

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create or open a project.
2. **Turn on Google Sign-In**:
   - Open **Authentication → Sign-in method**.
   - Enable **Google**.
   - Under **Settings → Authorized domains**, make sure `localhost` is listed.
3. **Create the Database**:
   - Open **Firestore Database** and click **Create database**.
4. **Update `firebase-applet-config.json`** in the root folder with your Firebase project's web app keys:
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
5. **Set Your Admin Email** (replace the default email with your own Google email in both files):
   - In `src/lib/firebase.ts`: update `BOOTSTRAPPED_ADMIN_EMAIL`
   - In `firestore.rules`: update the email inside `isBootstrappedAdmin()`
6. **Publish the Database Security Rules**:
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

### Step 3: Start the Website
Run this command in your terminal:

```bash
npm run dev
```

Wait a few seconds, then open your browser and visit:
- **Public DHL Website**: `http://localhost:3000`
- **Admin Control Tower**: `http://localhost:3000/admin`

---

## How to Test Everything Right Away

1. **Log in as the Admin first**:
   - Go to `http://localhost:3000/admin` and click **Admin Sign In** using the configured admin Google account (`BOOTSTRAPPED_ADMIN_EMAIL`).
   - On your very first login, the app **automatically creates sample data** in your database:
     - **4 Sample Tracking Numbers**: `DHL-US-84920144`, `DHL-DE-39104821`, `DHL-SG-77201945`, `DHL-JP-61840291`
     - **5 Warehouse Inventory SKUs**: `SKU-MED-401`, `SKU-SEMI-902`, `SKU-AUTO-215`, `SKU-RFID-770`, `SKU-PHARMA-118`
     - **3 Service Advisories** and default homepage settings.
2. **Try a Live Tracking Update**:
   - Inside `/admin`, open **Shipments & Tracking**, click **Update Tracking** on `DHL-US-84920144`, add a new scan note, and click **Publish Live Scan**.
   - Click the waybill number (or go back to `http://localhost:3000` and search `DHL-US-84920144`) to see the public tracking timeline update immediately.
3. **Test Customer Access**:
   - Sign in with any *other* Google account on `http://localhost:3000`. That user will be a regular `customer`—they will **not** see the Control Tower link, and visiting `/admin` will block access.

---

## Useful Commands

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | Starts the website locally on `http://localhost:3000` |
| `npm run build` | Creates a production-ready build inside the `dist/` folder |
| `npm run preview` | Lets you preview the production build locally |
| `npm run lint` | Checks all TypeScript code for errors |
| `npx eslint firestore.rules` | Checks the Firestore security rules for vulnerabilities |

---

## Common Issues & Fixes

- **Google Sign-In popup closes or says `auth/unauthorized-domain`**:
  Add your domain (for example `localhost` or your deployed domain) in **Firebase Console → Authentication → Settings → Authorized domains**.
- **Tracking shows "No active shipment record found"**:
  Sign in once at `/admin` with the admin Google account so the initial sample shipments are created in Firestore, or click **Control Tower → Website & CMS Controls → Seed Sample Network**.
- **"Administrator Privileges Required" when opening `/admin`**:
  You are signed in with a customer or operator Google account. Sign out and sign in with the admin email configured in `src/lib/firebase.ts` and `firestore.rules` (or have an existing admin promote your account in **User Management**).

---

## Where Important Files Live

- `src/App.tsx` — Main app router (`/` for public site, `/admin` for Admin Control Tower)
- `src/components/PublicHome.tsx` — Public DHL homepage, tracking search, divisions, advisories, and footer
- `src/components/TrackingPanel.tsx` — Live package tracking view and scan history timeline
- `src/components/ShippingModals.tsx` — Rate quote calculator and new shipment form
- `src/components/CustomerShipmentsModal.tsx` — Signed-in customer's own shipment list
- `src/components/ControlTower.tsx` — Admin-only dashboard shell and overview metrics
- `src/components/dashboard/` — Admin modules (`ShipmentsManager`, `InventoryManager`, `UsersManager`, `WebsiteControls`)
- `src/lib/firebase.ts` — Firebase connection setup and admin email configuration
- `src/lib/logisticsService.ts` — All database read/write actions and initial sample data seeder
- `firestore.rules` — Database security rules controlling who can read or edit data
