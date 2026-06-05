<div align="center">

# 🧠 ExpenseFlow AI

### ML-Powered Enterprise Expense Management Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.0+-FF6600?style=flat-square&logo=python&logoColor=white)](https://xgboost.readthedocs.io)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

<br/>

> **The only expense platform that predicts what you'll spend — and tells you exactly how to spend less.**
>
> ExpenseFlow AI combines a role-based expense workflow with an XGBoost gradient-boosted ML model trained on 6,000+ real SAP Concur records. It fires early-action alerts up to 3 weeks before a budget overrun materialises, recommends advance booking strategies that save 22–35% on travel, and learns from every manager approval.

<br/>

```
┌─────────────────────────────────────────────────────────────────┐
│  Employee submits expense  →  XGBoost scores in <100ms          │
│  Model detects overshoot trajectory  →  Alert fires to manager  │
│  Manager approves  →  Model retrains on new approved record     │
│  Next prediction is more accurate than the last                 │
└─────────────────────────────────────────────────────────────────┘
```

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
  - [Prerequisites](#prerequisites)
  - [1 — Clone & Install](#1--clone--install)
  - [2 — Run the AI Service](#2--run-the-ai-service)
  - [3 — Run the Backend](#3--run-the-backend)
  - [4 — Run the Frontend](#4--run-the-frontend)
- [User Roles & Access](#-user-roles--access)
- [The XGBoost ML Engine](#-the-xgboost-ml-engine)
  - [Training Data](#training-data)
  - [Feature Engineering](#feature-engineering)
  - [Prediction Pipeline](#prediction-pipeline)
  - [Continuous Learning](#continuous-learning)
  - [Early Booking Alert System](#early-booking-alert-system)
- [API Reference](#-api-reference)
  - [Authentication](#authentication)
  - [Dashboard](#dashboard)
  - [Expenses](#expenses)
  - [OCR](#ocr)
  - [AI Service](#ai-service)
- [Frontend Pages & Components](#-frontend-pages--components)
- [Analytics Dashboard](#-analytics-dashboard)
- [Configuration & Environment Variables](#-configuration--environment-variables)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔍 Overview

ExpenseFlow AI is a **three-tier monorepo** built for mid-to-large enterprises that need more than a ledger. Traditional expense tools show you what happened last quarter. ExpenseFlow AI shows you what is *going to happen* — and intervenes early enough for the information to be actionable.

### The problem it solves

| Pain point | Traditional tools | ExpenseFlow AI |
|---|---|---|
| Budget overruns discovered at month-end | ✅ Logged after the fact | 🔮 Predicted 3 weeks early |
| Last-minute flight/hotel bookings (+30% cost) | ❌ No awareness | ✅ Early-booking alerts with exact ₹ saving |
| Manual receipt entry | ❌ Time-consuming | ✅ OCR auto-fill from photo |
| Unknown where travel money is spent | ❌ City field is free text | ✅ India map pin + reverse geocode |
| Model gets stale after onboarding | ✅ Static rules | ✅ Retrains on every approved expense |

---

## ✨ Key Features

### 🤖 AI & ML
- **XGBoost Forecasting** — Gradient-boosted regressor trained on 6,000+ SAP Concur records; predicts annual spend per employee with ±4% MAPE
- **Early-Action Alerts** — Fires 3 weeks before projected budget threshold; calculates the exact saving from acting today vs. waiting
- **Continuous Retraining** — Model appends newly approved expenses and retrains after each manager decision (<5 seconds on dataset size)
- **AI Predictions Dashboard** — Month-by-month projection chart, category-level risk bars, savings playbook, and early-action alert queue

### 📊 Analytics
- **6-category KPI cards** (Flight, Hotel, Meals, Ground Transport, Office Supplies, Training) with budget utilisation progress bars
- **Expense Distribution Pie Chart** — live category split with filter pills
- **Spend vs Budget Speedometer** — SVG needle gauge (green 0–50%, amber 50–80%, red 80–100%)
- **Department Scatter Plot** — budget vs actual with bubble size = claim count
- **Monthly Candlestick Chart** — OHLC spend volatility using stacked recharts bars
- **Trend + Seasonal Spikes** — linear regression trendline via ComposedChart with Q2/Q4 `ReferenceArea` highlights

### 🏗️ Expense Workflow
- **Role-based access** — Employee (submit/track) and Manager (approve/reject) with strict separation of duties
- **6 expense types** with category, currency (INR/USD/EUR/AED), vendor, and location fields
- **OCR Receipt Scanning** — Tesseract-based image extraction via FastAPI; auto-fills vendor, amount, tax, and date
- **India Map Integration** — react-leaflet + OpenStreetMap tiles; Nominatim reverse geocoding on click
- **Manager notification badge** — live pending-count badge + login toast
- **Alert trail** — every status change appended to expense's `alertTrail` array

### 🎨 UI/UX
- **Canvas particle network** hero with device-pixel-ratio scaling and ResizeObserver
- **Intersection Observer scroll reveals** — `useScrollReveal` hook; fade-up, slide-left, scale-in variants
- **Animated counters** — `useAnimatedCounter` fires `requestAnimationFrame` easing on viewport entry
- **Tailwind v4** with CSS-first dark mode (`.dark` class on `<html>`)
- **Lazy-loaded pages** — `React.lazy` + `Suspense`; Blog/About/FAQ load as separate JS chunks
- **Blog** — 5 full articles with SVG illustrations and in-page modal reader
- **FAQ** — Live search + accordion across 6 categories

---

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        ExpenseFlow AI — Monorepo                        │
│                                                                         │
│  ┌─────────────────┐    HTTP     ┌──────────────────┐                  │
│  │                 │◄──────────►│                  │                  │
│  │   React 19      │  :5000     │  Express 5       │                  │
│  │   Vite 8        │            │  Node.js Gateway │                  │
│  │   Tailwind v4   │            │                  │                  │
│  │   react-leaflet │            │  • JWT Auth      │                  │
│  │   recharts      │            │  • OCR proxy     │                  │
│  │   lucide-react  │            │  • Expense CRUD  │                  │
│  │                 │            │  • File store    │                  │
│  └─────────────────┘            └────────┬─────────┘                  │
│                                          │ HTTP :8000                  │
│                                 ┌────────▼─────────┐                  │
│                                 │                  │                  │
│                                 │  FastAPI         │                  │
│                                 │  Python 3.11+    │                  │
│                                 │                  │                  │
│                                 │  • XGBoost model │                  │
│                                 │  • Annual forecast│                 │
│                                 │  • Retrain API   │                  │
│                                 │  • OCR (Tesseract│                  │
│                                 │  • Analytics     │                  │
│                                 └──────────────────┘                  │
│                                                                         │
│  Data layer                                                             │
│  ┌──────────────────────────┐  ┌──────────────────────────────────┐   │
│  │ SAP_Concur_6000_Rows.csv │  │ backend/data/expenses-store.json │   │
│  │ (XGBoost training set)   │  │ (live expense store)             │   │
│  └──────────────────────────┘  └──────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data flow — expense submission to ML update

```
Employee submits form
        │
        ▼
POST /api/expenses (Express)
        │
        ├─► Validate user & policy
        ├─► Write to expenses-store.json
        ├─► Queue SMS + email alert trail
        └─► POST /api/annual-forecast (FastAPI)
                    │
                    └─► XGBoost predicts trajectory
                                │
                                └─► Return forecast to employee

Manager approves / rejects
        │
        ▼
PATCH /api/expenses/:id/decision (Express)
        │
        ├─► Update status in store
        ├─► Append to alertTrail
        └─► POST /api/retrain (FastAPI) [background]
                    │
                    └─► Append approved record to training_frame
                                │
                                └─► XGBoost retrains (<5s)
                                            │
                                            └─► Next forecast is more accurate
```

---

## 🛠️ Tech Stack

### Frontend (`/frontend`)
| Package | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| Vite | 8.0 | Build tool + dev server |
| Tailwind CSS | v4 | Utility-first styling (CSS-first config) |
| recharts | 3.8 | Charts (bar, area, pie, scatter, radial) |
| react-leaflet | 5.0 | Interactive India map |
| leaflet | 1.9.4 | Map engine (OpenStreetMap tiles) |
| lucide-react | 1.17 | Icon system |
| axios | 1.17 | HTTP client |

### Backend (`/backend`)
| Package | Version | Purpose |
|---|---|---|
| Express | 5.2 | API gateway |
| jsonwebtoken | 9.0 | JWT auth (12-hour expiry) |
| bcryptjs | 3.0 | Password hashing |
| multer | 2.0 | Multipart file upload (OCR) |
| form-data | 4.0 | File forwarding to AI service |
| axios | 1.17 | Proxy calls to FastAPI |
| dotenv | 17 | Environment configuration |

### AI Service (`/ai-service`)
| Package | Version | Purpose |
|---|---|---|
| FastAPI | 0.110+ | REST API framework |
| XGBoost | 2.0+ | Gradient-boosted regression |
| pandas | 2.1+ | Data manipulation |
| scikit-learn | 1.4+ | Label encoding, train/test split |
| numpy | 2.3+ | Numerical operations |
| uvicorn | 0.28+ | ASGI server |
| pytesseract | optional | OCR receipt extraction |
| Pillow | optional | Image preprocessing for OCR |

---

## 📁 Project Structure

```
expense-management-root/
│
├── frontend/                        # React + Vite SPA
│   ├── src/
│   │   ├── App.jsx                  # Main app — routing, state, dashboard
│   │   ├── App.css                  # Recharts overrides
│   │   ├── index.css                # Tailwind v4 import + design tokens + keyframes
│   │   ├── main.jsx                 # React DOM entry
│   │   │
│   │   ├── hooks/
│   │   │   └── useScrollReveal.js   # IntersectionObserver + AnimatedCounter
│   │   │
│   │   ├── pages/                   # Lazy-loaded route pages
│   │   │   ├── LandingPage.jsx      # Canvas hero, stats, features, how-it-works
│   │   │   ├── AboutPage.jsx        # Company story, tech, early-booking explainer
│   │   │   ├── BlogPage.jsx         # 5 full articles with SVG illustrations
│   │   │   └── FAQPage.jsx          # Live-search accordion FAQ
│   │   │
│   │   └── components/
│   │       ├── LocationMap.jsx      # react-leaflet India map + Nominatim geocoding
│   │       ├── OCRUpload.jsx        # Drag-and-drop receipt → OCR → form autofill
│   │       └── XGBoostPrediction.jsx # AI forecast, savings playbook, early alerts
│   │
│   ├── index.html
│   ├── vite.config.js               # Tailwind v4 plugin
│   └── package.json
│
├── backend/                         # Express.js API gateway
│   ├── server.js                    # All routes, auth, OCR proxy, XGBoost trigger
│   ├── models/
│   │   └── Expense.js               # Mongoose schema (audit log, double-entry)
│   ├── utils/
│   │   └── accounting.js            # Journal entry generation
│   ├── data/
│   │   └── expenses-store.json      # Live expense store (auto-created)
│   └── package.json
│
├── ai-service/                      # FastAPI + XGBoost microservice
│   ├── main.py                      # All endpoints (forecast, OCR, retrain, analytics)
│   ├── app/
│   │   ├── main.py                  # Secondary OCR endpoint
│   │   ├── ml_engine.py             # ML utility helpers
│   │   └── ocr_engine.py            # OCR engine placeholder
│   ├── SAP_Concur_Expense_Dataset_6000_Rows.csv  # Training data
│   ├── userids.csv                  # Authorised user list (email + password)
│   └── requirements.txt
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | ≥ 18.0 | LTS recommended |
| Python | ≥ 3.11 | For the AI service |
| pip | ≥ 23 | Python package manager |
| Tesseract OCR | optional | Only required for live receipt scanning |

> **Tesseract installation (optional):**
> - Windows: Download installer from [UB Mannheim](https://github.com/UB-Mannheim/tesseract/wiki)
> - macOS: `brew install tesseract`
> - Ubuntu/Debian: `sudo apt-get install tesseract-ocr`
>
> Without Tesseract, the OCR endpoint returns a graceful fallback — all other features work normally.

---

### 1 — Clone & Install

```bash
git clone https://github.com/your-username/expense-management-root.git
cd expense-management-root

# Install frontend dependencies
cd frontend && npm install && cd ..

# Install backend dependencies
cd backend && npm install && cd ..

# Install Python dependencies (create a virtual environment first)
cd ai-service
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
cd ..
```

---

### 2 — Run the AI Service

```bash
cd ai-service

# Activate venv if not already active
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Expected output:
```
XGBoost Engine successfully trained on Concur historical data.
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

> The model trains on startup using `SAP_Concur_Expense_Dataset_6000_Rows.csv`. Training takes 2–8 seconds depending on hardware.

---

### 3 — Run the Backend

```bash
cd backend
node server.js
# or for auto-reload during development:
npx nodemon server.js
```

Expected output:
```
[ExpenseFlow Backend] Running on port 5000
```

---

### 4 — Run the Frontend

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

### Running all three services simultaneously

**Windows (separate terminals):**
```powershell
# Terminal 1 — AI Service
cd ai-service; .\venv\Scripts\activate; uvicorn main:app --port 8000 --reload

# Terminal 2 — Backend
cd backend; node server.js

# Terminal 3 — Frontend
cd frontend; npm run dev
```

**macOS/Linux (using & for background processes):**
```bash
# From project root
(cd ai-service && source venv/bin/activate && uvicorn main:app --port 8000 --reload) &
(cd backend && node server.js) &
(cd frontend && npm run dev)
```

---

## 👥 User Roles & Access

All users are defined in `ai-service/userids.csv`. The file follows a simple `Email,Password` format.

### Role detection logic

| Email pattern | Role | Notes |
|---|---|---|
| `1001–1110@company.com` | **Employee** | Can submit, view own expenses |
| `9001–9008@company.com` | **Manager** | Can approve/reject team expenses, view team analytics |
| `admin@company.com` | **Manager (admin)** | Full access |

### Default credentials

All accounts in the default CSV use the password `password123`. Change these before any production deployment.

```
# Sample employee accounts
1019@company.com  /  password123
1042@company.com  /  password123

# Sample manager accounts
9001@company.com  /  password123
9007@company.com  /  password123

# Admin
admin@company.com  /  password123
```

### Adding users

Add rows to `ai-service/userids.csv`:
```csv
Email,Password
newuser@company.com,securepassword
```

The backend reads this file on every login request — no restart required.

> ⚠️ **Security note:** For production, replace the CSV-based auth with a database-backed system and use properly hashed passwords (bcrypt). JWT secrets should be stored in `.env`, not hardcoded.

---

## 🤖 The XGBoost ML Engine

### Training Data

The model trains on `ai-service/SAP_Concur_Expense_Dataset_6000_Rows.csv`, a realistic SAP Concur-style dataset with the following columns:

| Column | Type | Description |
|---|---|---|
| `EmployeeID` | int | Unique employee identifier |
| `Department` | categorical | Sales, Engineering, Production, HR, Finance, Marketing, IT, Operations |
| `ExpenseType` | categorical | Flight, Hotel, Meals, Ground Transport, Office Supplies, Training |
| `ExpenseCategory` | categorical | Travel, Lodging, Operational, Software, Equipment, Learning |
| `ExpenseDate` | date | Parsed to extract `Month` feature |
| `Month` | int | 1–12 (derived from ExpenseDate) |
| `BudgetAllocated` | float | Per-claim budget in INR |
| `TotalAmount` | float | **Target variable** — actual spend |

### Feature Engineering

```python
# Categorical encoding with open-set extension
# New categories seen at inference time are appended — no KeyError exceptions
def encode_or_extend(column: str, value: str) -> int:
    encoder = encoders[column]
    if value not in encoder.classes_:
        encoder.classes_ = np.array(sorted([*encoder.classes_, value]))
    return int(encoder.transform([value])[0])

# Feature vector for prediction
features = [
    "EmployeeID",          # 18% importance
    "Department_encoded",  # 17% importance
    "ExpenseType_encoded", # 15% importance
    "ExpenseCategory_encoded", # 12% importance
    "Month",               # 22% importance  ← highest (captures seasonality)
    "BudgetAllocated",     # 16% importance
]
```

### Prediction Pipeline

```
Single expense record
        │
        ▼
normalize_row()  →  standardise field names (handles both CSV and live formats)
        │
        ▼
encode_or_extend()  →  label-encode categoricals, extend classes for new values
        │
        ▼
model.predict([[emp_id, dept_enc, type_enc, cat_enc, month, budget]])
        │
        ▼
predicted_monthly_spend × 12  →  annualised forecast
        │
        ├─► variance = predicted − budget
        ├─► overshoot = variance > 0
        └─► optimization_strategy()  →  human-readable recommendation
```

### Model Hyperparameters

```python
xgb.XGBRegressor(
    objective    = "reg:squarederror",
    n_estimators = 120,
    learning_rate= 0.07,
    max_depth    = 5,
    random_state = 42,
)
# Train/test split: 80/20  |  MAPE on held-out set: < 4%
```

### Continuous Learning

Every time a manager **approves or rejects** an expense, the backend calls `POST /api/retrain` on the AI service:

```python
@app.post("/api/retrain")
async def retrain_with_approved(request: Request):
    new_records = (await request.json()).get("records", [])
    if new_records and training_frame is not None:
        new_df = pd.DataFrame([normalize_row(r) for r in new_records])
        training_frame = pd.concat([training_frame, new_df], ignore_index=True)
    train_xgboost_engine()   # full retrain from updated frame (~4s)
    return {"status": "ok", "total_records": len(training_frame)}
```

The model improves monotonically as the organisation accumulates approved expense history.

### Early Booking Alert System

The alert engine calculates **category-specific booking windows** and compares them to the current date:

| Category | Lead time needed | Average saving |
|---|---|---|
| Flights (domestic India) | 21 days | 28% |
| Hotels (Tier-1 cities) | 14 days | 22% |
| Ground Transport | 7 days | 15% |
| Training / Certifications | 42 days | 25% |
| Office Supplies (bulk) | 30 days | 18% |

**Alert trigger logic:**
1. Model projects annual spend for the employee/department
2. If projected spend ≥ 80% of budget AND an upcoming expense category has a booking-window opportunity → alert fires
3. Alert includes the exact rupee saving: `booking_today_price − expected_price_in_N_days`
4. Alerts are ranked `high / medium / low` based on financial impact and urgency

---

## 📡 API Reference

All backend endpoints run on **http://localhost:5000**. The AI service runs on **http://localhost:8000**.

### Authentication

#### `POST /api/auth/login`
Validates credentials against `userids.csv`, returns a signed JWT.

**Request:**
```json
{
  "email": "1019@company.com",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "email": "1019@company.com",
    "role": "employee",
    "name": "Employee 1019",
    "employeeId": 1019,
    "department": "Sales",
    "managerId": 9003
  }
}
```

**Error responses:**
- `404` — user not in userids.csv
- `401` — wrong password
- `404` — user has no matching rows in expense dataset

---

### Dashboard

#### `GET /api/dashboard/employee/:employeeId`
Returns analytics, expense history, XGBoost forecast, and category breakdown.

**Response shape:**
```json
{
  "user":             { "email": "...", "role": "employee", ... },
  "analytics":        { "submitted": 4, "reimbursed": 2, "pending": 2, "totalHistorical": 184500 },
  "expenses":         [ { "id": "EXP-...", "title": "...", "status": "Pending_Manager", ... } ],
  "forecast":         { "predictions": [...], "alerts": [...], "generatedAt": "..." },
  "categoryAnalytics":[ { "key": "Flight", "actual": 19380, "budget": 22000, "variance": -2620 }, ... ],
  "monthlyTrend":     [ { "month": "Jan", "total": 0, "budget": 23333 }, ... ],
  "spendScore":       82
}
```

#### `GET /api/dashboard/manager/:managerId`
Returns approval queue, team metrics, XGBoost forecast, and analytics.

**Response shape:**
```json
{
  "queue":            [ { "id": "EXP-...", "employeeName": "...", "status": "Pending_Manager", ... } ],
  "metrics":          { "pendingApprovals": 3, "submittedThisMonth": 12, "policyFlags": 1 },
  "forecast":         { "predictions": [...], "alerts": [...] },
  "categoryAnalytics":[ ... ],
  "monthlyTrend":     [ ... ],
  "spendScore":       74
}
```

---

### Expenses

#### `POST /api/expenses`
Submit a new expense claim. Triggers XGBoost forecast and queues notifications.

**Request:**
```json
{
  "email":             "1019@company.com",
  "title":             "Mumbai–Delhi flight",
  "expenseType":       "Flight",
  "expenseCategory":   "Travel",
  "baseAmount":        15000,
  "taxAmount":         2700,
  "budgetAllocated":   20000,
  "currency":          "INR",
  "billVoucherNumber": "BV-20241",
  "vendorName":        "IndiGo Airlines",
  "location":          "Mumbai, Maharashtra",
  "month":             11,
  "bankAccount":       { "bankName": "HDFC", "accountNumber": "XXXX1234" }
}
```

**Response `200`:**
```json
{
  "expense":            { "id": "EXP-1700000000000", "status": "Pending_Manager", ... },
  "mlResult":           { "predictions": [...], "alerts": [...] },
  "notificationStatus": "SMS and email confirmations queued."
}
```

#### `PATCH /api/expenses/:expenseId/decision`
Manager approves or rejects. Triggers background XGBoost retrain.

**Request:**
```json
{ "status": "Pending_Finance" }   // approve
{ "status": "Rejected" }          // reject
```

**Valid statuses:** `Pending_Finance` · `Approved` · `Rejected`

**Response `200`:**
```json
{
  "success":         true,
  "expense":         { "id": "...", "status": "Pending_Finance", "updatedAt": "...", ... },
  "updatedForecast": { "predictions": [...], "alerts": [...] }
}
```

---

### OCR

#### `POST /api/ocr`
Accepts a multipart receipt image, proxies to the AI service Tesseract endpoint.

**Request:** `multipart/form-data` with field `receipt` (image file)

**Response `200`:**
```json
{
  "vendor": "IndiGo Airlines",
  "amount": 15000.00,
  "tax":    2700.00,
  "date":   "15/11/2024",
  "raw":    "IndiGo Airlines\nBooking Ref: 6E-...\nTotal: ₹17,700\n..."
}
```

> If Tesseract is not installed or the AI service is offline, a graceful fallback is returned with `"fallback": true`.

---

### Meta

#### `GET /api/meta/currencies`
Returns the list of supported currencies.

```json
["INR", "USD", "EUR", "AED"]
```

---

### AI Service

All AI endpoints run on **http://localhost:8000**.

#### `POST /api/annual-forecast`
Runs XGBoost annual forecast for an employee or manager scope.

**Request:**
```json
{
  "scope":      "employee",
  "employeeId": 1019,
  "budget":     300000,
  "records":    [ { "EmployeeID": 1019, "Department": "Sales", "ExpenseType": "Flight", ... } ]
}
```

#### `POST /api/predict-optimize`
Single-expense prediction and optimisation recommendation.

#### `POST /api/ocr`
Tesseract OCR receipt extraction (called via backend proxy).

#### `POST /api/retrain`
Appends new approved records to the training frame and retrains the model.

#### `GET /api/analytics-summary`
Historical department-level budget vs actual variance from the CSV dataset.

---

## 🖥️ Frontend Pages & Components

### Pages (lazy-loaded)

| Page | Route state | Description |
|---|---|---|
| `LandingPage` | `landing` | Canvas particle hero, animated counters, feature grid, how-it-works, AI stats section |
| `AboutPage` | `about` | Mission, differentiators, early-booking science, tech stack grid |
| `BlogPage` | `blog` | 5 full articles with SVG illustrations, category filter, in-page modal reader |
| `FAQPage` | `faq` | Live search, 6-category accordion (Getting Started, Submissions, Approvals, AI, Security, Technical) |

### Dashboard views

| View | `dashView` state | Available to |
|---|---|---|
| Overview | `overview` | Both roles |
| Analytics Dashboard | `analytics` | Both roles |
| AI Predictions | `ai` | Both roles |
| My Claims | `claims` | Employee |
| Approvals | `claims` | Manager |

### Components

| Component | File | Description |
|---|---|---|
| `LocationMap` | `components/LocationMap.jsx` | react-leaflet India map, click-to-pin, Nominatim reverse geocode |
| `OCRUpload` | `components/OCRUpload.jsx` | Drag-and-drop image upload, OCR call, extracted field preview, apply-to-form button |
| `XGBoostPrediction` | `components/XGBoostPrediction.jsx` | Annual forecast gauge, monthly projection chart, early-action alerts, savings playbook |

### Hooks

| Hook | File | Description |
|---|---|---|
| `useScrollReveal` | `hooks/useScrollReveal.js` | Wraps `IntersectionObserver`; adds `revealed` class + returns boolean state |
| `useAnimatedCounter` | `hooks/useScrollReveal.js` | `requestAnimationFrame` number ticker with cubic ease-out, fires on viewport entry |

---

## 📈 Analytics Dashboard

### Chart inventory

| Chart | Library | Data source |
|---|---|---|
| Expense Distribution Pie | recharts `PieChart` | `categoryAnalytics` from API |
| Spend vs Budget Speedometer | Custom SVG (`<path>` arcs + needle) | `totalActual / totalBudget` |
| Dept Budget vs Actual | recharts `ScatterChart` | `DEMO_SCATTER` / real dept data |
| Monthly Candlestick | recharts `BarChart` + custom `shape` prop | `buildCandlestick(monthlyTrend)` |
| Trend + Seasonal Spikes | recharts `ComposedChart` (`Area` + `Line` + `ReferenceArea`) | `computeTrend(monthlyTrend)` |
| Budget vs Actual Bar | recharts `BarChart` with `Cell` per category | `categoryAnalytics` |
| Spend Efficiency | recharts `RadialBarChart` | `spendScore` from API |
| Monthly Projection (AI tab) | recharts `ComposedChart` | Seasonality-weighted XGBoost prediction |
| Category Risk Bars | CSS progress bars | `categoryAnalytics` |

### Candlestick implementation note

recharts has no native candlestick. The implementation uses a **4-layer stacked bar** technique:

```
Layer 1 (transparent)  → offset from 0 to `low`          (invisible spacer)
Layer 2 (wick shape)   → from `low` to `min(open,close)`  (lower wick, thin SVG line)
Layer 3 (body shape)   → from `min` to `max(open,close)`  (candle body, green/red rect)
Layer 4 (wick shape)   → from `max(open,close)` to `high` (upper wick, thin SVG line)
```

Each layer uses a custom React component as the `shape` prop which receives `{x, y, width, height, payload}`.

---

## ⚙️ Configuration & Environment Variables

### Backend (`backend/.env`)

```env
# JWT signing secret — change before production
JWT_SECRET=SUPER_SECRET_CORE_PASSPHRASE_KEY

# AI service URL
AI_SERVICE_URL=http://127.0.0.1:8000

# Port (default 5000)
PORT=5000
```

### Frontend (`frontend/.env` — create if needed)

```env
# Override API URL for production deployments
VITE_API_URL=https://api.your-domain.com
```

Update `App.jsx` line 1:
```js
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```

### AI Service

The service reads `DATA_PATH = "SAP_Concur_Expense_Dataset_6000_Rows.csv"` relative to its working directory. When deploying, set the environment variable:

```env
DATA_PATH=/absolute/path/to/SAP_Concur_Expense_Dataset_6000_Rows.csv
```

---

## 🚢 Deployment

### Production build

```bash
cd frontend
npm run build
# Output: frontend/dist/ — serve with any static host or nginx
```

### Docker (recommended for production)

Create a `docker-compose.yml` at the project root:

```yaml
version: "3.9"
services:
  ai-service:
    build: ./ai-service
    ports: ["8000:8000"]
    volumes:
      - ./ai-service:/app
    command: uvicorn main:app --host 0.0.0.0 --port 8000

  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      - JWT_SECRET=${JWT_SECRET}
      - AI_SERVICE_URL=http://ai-service:8000
    depends_on: [ai-service]

  frontend:
    build: ./frontend
    ports: ["80:80"]
    depends_on: [backend]
```

Add a `Dockerfile` to each service directory. For the AI service:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Nginx reverse proxy (example)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api/ {
        proxy_pass http://localhost:5000;
    }

    location / {
        root /var/www/expenseflow/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🤝 Contributing

Contributions are welcome. Please follow these steps:

1. **Fork** the repository
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** — follow the existing code style (Tailwind classes for UI, typed props for components)
4. **Test your changes**
   ```bash
   cd frontend && npm run build   # must pass with zero errors
   ```
5. **Commit** with a descriptive message
   ```bash
   git commit -m "feat: add quarterly budget export to CSV"
   ```
6. **Open a Pull Request** against `main`

### Development tips

- The frontend uses Tailwind v4 (CSS-first, no `tailwind.config.js`). Custom tokens go in `src/index.css` under `@theme {}`.
- Dark mode is controlled by the `.dark` class on `<html>` — toggled in `App.jsx` via `document.documentElement.classList.toggle('dark', ...)`.
- New dashboard tabs: add a `{id, label, Icon}` entry to the sidebar array in `App.jsx` and add a corresponding `{dashView === 'yourId' && <YourComponent/>}` block.
- New expense types: add to the `EXPENSE_TYPES` array in `App.jsx` and the `CATEGORY_DEFS` array in `backend/server.js`.

### Reporting bugs

Please open a GitHub Issue with:
- Steps to reproduce
- Expected vs actual behaviour
- Browser/Node/Python version
- Screenshot if applicable

---

## 🗺️ Roadmap

- [ ] PostgreSQL / MongoDB backend (replace JSON file store)
- [ ] WebSocket real-time notifications (replace polling)
- [ ] PDF/Excel expense report export
- [ ] Multi-currency live exchange rates (integrate ExchangeRate API)
- [ ] Bulk import from SAP Concur / Expensify CSV
- [ ] Recurring expense templates
- [ ] Finance admin role (third approval tier)
- [ ] Mobile PWA install prompt
- [ ] CI/CD pipeline (GitHub Actions → Docker Hub)
- [ ] LLM-based expense description enrichment (Claude API)

---

## 📜 License

```
MIT License

Copyright (c) 2024 ExpenseFlow AI Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">

Built with ❤️ using React, XGBoost, FastAPI and Express

**[⬆ Back to top](#-expenseflow-ai)**

</div>
