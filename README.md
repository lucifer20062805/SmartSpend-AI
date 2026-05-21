# SmartSpend AI: Premium Fintech Expense Tracker Ecosystem

SmartSpend AI is an automated, savings-first expense tracking and wealth planning ecosystem. Designed to match the aesthetics and UX of premium fintech applications like Jupiter, CRED, and YNAB, it combines automatic transaction ingestion with an active savings protection model.

This monorepo uses **npm workspaces** to share models, Zod validation schemas, SMS regex configurations, and rule-based AI categorizers across the **React + Vite PWA** and **React Native + Expo Mobile App**.

---

## 🏗️ Architecture & Monorepo Layout

```text
ExpenseTrack/
├── package.json               # Root workspaces configuration
├── tsconfig.json              # Shared ESNext TypeScript compiler instructions
├── supabase/
│   ├── migrations/            # DB Schema (budgets, goals, sync triggers)
│   └── seed.sql               # Seed scripts for testing
├── netlify.toml               # Serverless redirects & settings
├── netlify/
│   └── functions/             # OCR receipt parsing, Gmail parse webhooks
├── packages/
│   ├── types/                 # Shared TypeScript models (Zod schema verified)
│   ├── core/                  # Core parsing, fuzzy matching & budget calculators
│   └── api/                   # Database adapters, Plaid sandbox and caching
└── apps/
    ├── web/                   # High-fidelity React + Vite + Tailwind PWA
    └── mobile/                # Cross-Platform React Native + Expo App
```

---

## ⚡ Core Ingestion & Math Engines (`@smartspend/core`)

### 1. Indian Bank/UPI SMS Parser Engine (`packages/core/src/sms.ts`)
Standard expense trackers require manual entry. SmartSpend AI parses SMS alerts in real-time from HDFC, SBI, ICICI, Paytm, and credit cards.
- **UPI Payments**: Automatically decodes UPI references (`UPI Ref 614...`), transaction values, and standard merchant endpoints.
- **Paytm/GPay Wallet**: Parses merchant payment references and cashflow types.
- **Salary Credits**: Automatically triggers payday credit adjustments.

### 2. Levenshtein Fuzzy String AI Categorizer (`packages/core/src/ai.ts`)
A multi-tier categorizer combines precise keyword mapping with fuzzy string matching. If a merchant like `"ZOMATO IND"` is encountered, the engine uses **Levenshtein distance** to correlate it to `"Zomato"` and classify it under `food` with confidence weights, avoiding hardcoded failures.

### 3. Savings-First Math Blueprint (`packages/core/src/budget.ts`)
Rather than typical budgeting (where savings are whatever is left at the end of the month), SmartSpend implements a YNAB-inspired **savings-first** rule:
$$\text{Usable Allowance} = \text{Income} - \text{Fixed Savings Target} - \text{Recurring Bills}$$
This yields a **Daily Spending Allowance** to help users stay on track. It also computes a 100-point **Financial Health Score** based on limit overruns.

---

## 💻 Tech Stack & Features

### React + Vite Web PWA (`apps/web`)
* **Aesthetics**: Sleek radial gradients, translucent card panels, animated neon borders, custom scrollbars, and Outfit/Inter typography.
* **Onboarding Stepper**: A step-by-step setup that builds the savings-first profile.
* **SVG Dashboards**: Interactive charts showing asset growth trajectories, and spending structures.
* **Automation Terminal**: Connect to a simulated sandbox email/SMS interface to copy-paste logs and watch them parse instantly.
* **Data Export**: Generates local Excel-ready CSV logs and PDF financial overviews.

### React Native + Expo Mobile App (`apps/mobile`)
* **Security Shield**: Local biometrics toggle (`expo-local-authentication`) to lock financial logs with Face ID / Touch ID.
* **Custom Charts**: Smooth asset growth curves drawn with high-performance `react-native-svg`.
* **SMS Automation Panel**: A real-time debugger that lets you choose or write banking SMS templates and observe the telemetry output.
* **Offline-First**: Powered by AsyncStorage. Works completely offline with standard schema structures.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: `v18` or `v20`+ (tested on `v22.14.0`)
* **npm**: Workspace-compatible package manager

### 1. Installation
Run npm install in the root folder to download and symlink all workspaces:
```bash
npm install
```

### 2. Running the Web Application PWA
To start the Vite development server:
```bash
npm run dev:web
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Running the Expo Mobile App
Navigate into the mobile directory and boot the Expo runner:
```bash
cd apps/mobile
npm run start
```
* Press `a` to run on an Android Emulator.
* Press `i` to run on an iOS Simulator.
* Scan the QR code using the Expo Go application on a physical device.

---

## 🗄️ Database & Cloud Deployment

### Supabase Migrations (`/supabase`)
To deploy the database schema to your Supabase instance:
1. Connect via CLI or copy the raw SQL from `supabase/migrations/20260521000000_schema.sql` into the Supabase SQL Editor.
2. The schema sets up optimized compound indexes and strict **Row Level Security (RLS)** rules to keep user logs isolated and secure.

### Netlify Serverless Functions (`/netlify`)
Deploy the serverless adapters directly to Netlify:
```bash
npm i -g netlify-cli
netlify deploy --prod
```
The serverless functions will handle receipt OCR scanning and automatic Gmail transaction polling hooks.
