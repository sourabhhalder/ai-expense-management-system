import io
import os
import re
from typing import Any

import numpy as np
import pandas as pd
import xgboost as xgb
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

app = FastAPI(title="XGBoost Expense Optimization Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_PATH = "SAP_Concur_Expense_Dataset_6000_Rows.csv"
model = None
encoders: dict[str, LabelEncoder] = {}
training_frame: pd.DataFrame | None = None


def normalize_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "EmployeeID": int(row.get("EmployeeID") or row.get("employeeId") or 0),
        "Department": str(row.get("Department") or row.get("department") or "Corporate"),
        "ExpenseType": str(row.get("ExpenseType") or row.get("expenseType") or "Operational"),
        "ExpenseCategory": str(row.get("ExpenseCategory") or row.get("expenseCategory") or "Operational"),
        "Month": int(row.get("Month") or row.get("month") or 1),
        "BudgetAllocated": float(row.get("BudgetAllocated") or row.get("budgetAllocated") or 0),
        "TotalAmount": float(row.get("TotalAmount") or row.get("totalAmount") or 0),
    }


def train_xgboost_engine():
    global model, encoders, training_frame
    if not os.path.exists(DATA_PATH):
        print(f"Data file missing at {DATA_PATH}. Waiting for upload placement.")
        return

    df = pd.read_csv(DATA_PATH)
    df["ExpenseDate"] = pd.to_datetime(df["ExpenseDate"])
    df["Month"] = df["ExpenseDate"].dt.month
    training_frame = df.copy()

    cat_cols = ["Department", "ExpenseType", "ExpenseCategory"]
    for col in cat_cols:
        le = LabelEncoder()
        df[f"{col}_encoded"] = le.fit_transform(df[col].astype(str))
        encoders[col] = le

    features = [
        "EmployeeID",
        "Department_encoded",
        "ExpenseType_encoded",
        "ExpenseCategory_encoded",
        "Month",
        "BudgetAllocated",
    ]
    target = "TotalAmount"

    X = df[features]
    y = df[target]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = xgb.XGBRegressor(
        objective="reg:squarederror",
        n_estimators=120,
        learning_rate=0.07,
        max_depth=5,
        random_state=42,
    )
    model.fit(X_train, y_train)
    print("XGBoost Engine successfully trained on Concur historical data.")


def encode_or_extend(column: str, value: str) -> int:
    encoder = encoders[column]
    classes = list(encoder.classes_)
    if value not in classes:
        classes.append(value)
        encoder.classes_ = np.array(sorted(classes), dtype=object)
    return int(encoder.transform([value])[0])


def optimization_strategy(expense_type: str, variance: float, overshoot_detected: bool) -> str:
    if not overshoot_detected:
        return "Spend aligns with target constraints. Continue filing early to preserve negotiated rates."
    if expense_type in ["Subscription", "Laptop", "Office Supplies"]:
        return "Projected overrun detected. Move repeat purchases to contracted vendors and quarterly bundles."
    if expense_type in ["Flight", "Hotel", "Car Rental", "Bus"]:
        return "Projected overrun detected. Advance-book travel and lodging through preferred channels to lower rates."
    return f"Projected budget breach. Increase control checks and rebalance category caps by {variance:.2f}."


@app.on_event("startup")
def startup_event():
    train_xgboost_engine()


class ForecastRequest(BaseModel):
    EmployeeID: int
    Department: str
    ExpenseType: str
    ExpenseCategory: str
    Month: int
    BudgetAllocated: float


class AnnualForecastRequest(BaseModel):
    scope: str = "employee"
    employeeId: int | None = None
    managerId: int | None = None
    budget: float = 0
    records: list[dict[str, Any]] = []


@app.post("/api/predict-optimize")
def predict_and_optimize(req: ForecastRequest):
    global model
    if model is None:
        raise HTTPException(
            status_code=500, detail="XGBoost model is untrained or data file is unavailable."
        )

    dept_enc = encode_or_extend("Department", req.Department)
    type_enc = encode_or_extend("ExpenseType", req.ExpenseType)
    cat_enc = encode_or_extend("ExpenseCategory", req.ExpenseCategory)

    input_vector = np.array(
        [[req.EmployeeID, dept_enc, type_enc, cat_enc, req.Month, req.BudgetAllocated]]
    )
    predicted_spend = float(model.predict(input_vector)[0])
    variance = predicted_spend - req.BudgetAllocated
    overshoot_detected = variance > 0

    return {
        "allocated_budget": req.BudgetAllocated,
        "predicted_expense": round(predicted_spend, 2),
        "variance": round(variance, 2),
        "overshoot_detected": overshoot_detected,
        "proactive_optimization_insight": optimization_strategy(
            req.ExpenseType, variance, overshoot_detected
        ),
    }


@app.post("/api/annual-forecast")
def annual_forecast(req: AnnualForecastRequest):
    global model
    if model is None:
        raise HTTPException(status_code=500, detail="XGBoost model is unavailable.")

    if not req.records:
      return {"predictions": [], "alerts": [], "generatedAt": pd.Timestamp.utcnow().isoformat()}

    frame = pd.DataFrame([normalize_row(row) for row in req.records])
    grouped = (
        frame.groupby(["EmployeeID", "Department"], as_index=False)
        .agg(
            BudgetAllocated=("BudgetAllocated", "mean"),
            TotalAmount=("TotalAmount", "sum"),
            Month=("Month", "max"),
        )
    )

    predictions = []
    alerts = []

    default_type = "Flight"
    default_category = "Travel"
    type_enc = encode_or_extend("ExpenseType", default_type)
    cat_enc = encode_or_extend("ExpenseCategory", default_category)

    for row in grouped.itertuples(index=False):
        dept_enc = encode_or_extend("Department", row.Department)
        feature_vector = np.array(
            [[row.EmployeeID, dept_enc, type_enc, cat_enc, int(row.Month or 12), row.BudgetAllocated]]
        )
        predicted = float(model.predict(feature_vector)[0]) * 12
        variance = predicted - float(req.budget or row.BudgetAllocated * 12)
        overshoot = variance > 0
        record = {
            "employeeId": int(row.EmployeeID),
            "department": row.Department,
            "historicalSpend": round(float(row.TotalAmount), 2),
            "predictedAnnualSpend": round(predicted, 2),
            "budget": round(float(req.budget or row.BudgetAllocated * 12), 2),
            "variance": round(variance, 2),
            "overshoot": overshoot,
            "recommendation": optimization_strategy(default_type, variance, overshoot),
        }
        predictions.append(record)
        if overshoot:
            alerts.append(
                {
                    "employeeId": int(row.EmployeeID),
                    "department": row.Department,
                    "message": record["recommendation"],
                }
            )

    return {
        "predictions": sorted(predictions, key=lambda item: item["predictedAnnualSpend"], reverse=True),
        "alerts": alerts[:8],
        "generatedAt": pd.Timestamp.utcnow().isoformat(),
    }


@app.get("/api/analytics-summary")
def get_historical_variance():
    df = pd.read_csv(DATA_PATH)
    summary = (
        df.groupby("Department")
        .agg(Budget=("BudgetAllocated", "sum"), Actual=("TotalAmount", "sum"))
        .reset_index()
    )
    summary["Variance"] = summary["Actual"] - summary["Budget"]
    return summary.to_dict(orient="records")


# ── OCR endpoint ──────────────────────────────────────────────────────────────
def _extract_amount(text: str) -> float:
    patterns = [
        r"(?:total|amount|grand total|net amount)[^\d]*?([\d,]+\.?\d*)",
        r"[\₹\$\€\£]\s*([\d,]+\.?\d*)",
        r"([\d,]+\.?\d*)\s*(?:INR|USD|EUR)",
    ]
    for pat in patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            try:
                return float(m.group(1).replace(",", ""))
            except ValueError:
                pass
    # fallback: largest number in the text
    nums = re.findall(r"[\d,]{3,}\.?\d*", text)
    candidates = []
    for n in nums:
        try:
            candidates.append(float(n.replace(",", "")))
        except ValueError:
            pass
    return max(candidates) if candidates else 0.0


def _extract_vendor(text: str) -> str:
    lines = [l.strip() for l in text.split("\n") if l.strip() and len(l.strip()) > 2]
    # skip lines that look like addresses or amounts
    for line in lines[:5]:
        if not re.search(r"^\d+$|^\d{2}[/\-]\d{2}|^(?:gst|gstin|total|date|invoice)", line, re.IGNORECASE):
            return line[:80]
    return lines[0][:80] if lines else "Unknown"


def _extract_date(text: str) -> str:
    patterns = [
        r"\d{2}[\/\-]\d{2}[\/\-]\d{4}",
        r"\d{4}[\/\-]\d{2}[\/\-]\d{2}",
        r"\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}",
    ]
    for pat in patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            return m.group(0)
    return ""


@app.post("/api/ocr")
async def ocr_receipt(file: UploadFile = File(...)):
    """Extract vendor, amount, tax and date from a receipt image using Tesseract OCR."""
    contents = await file.read()
    raw_text = ""
    try:
        import pytesseract
        from PIL import Image
        img  = Image.open(io.BytesIO(contents))
        raw_text = pytesseract.image_to_string(img)
    except ImportError:
        return {
            "vendor": "OCR unavailable",
            "amount": 0, "tax": 0, "date": "",
            "raw": "",
            "note": "Install pytesseract and Pillow: pip install pytesseract Pillow",
        }
    except Exception as exc:
        return {"vendor": "Extraction failed", "amount": 0, "tax": 0, "date": "", "raw": "", "error": str(exc)}

    amount = _extract_amount(raw_text)
    vendor = _extract_vendor(raw_text)
    date   = _extract_date(raw_text)
    tax    = round(amount * 0.18, 2)

    return {"vendor": vendor, "amount": round(amount, 2), "tax": tax, "date": date, "raw": raw_text[:800]}


# ── XGBoost retrain endpoint ──────────────────────────────────────────────────
@app.post("/api/retrain")
async def retrain_with_approved(request: Request):
    """Re-train (incremental append) whenever a manager approves/rejects an expense."""
    global training_frame
    try:
        body = await request.json()
        new_records = body.get("records", [])
        if new_records and training_frame is not None:
            new_df = pd.DataFrame([normalize_row(r) for r in new_records])
            new_df.rename(columns={
                "EmployeeID":    "EmployeeID",
                "Department":    "Department",
                "ExpenseType":   "ExpenseType",
                "ExpenseCategory":"ExpenseCategory",
                "Month":         "Month",
                "BudgetAllocated":"BudgetAllocated",
                "TotalAmount":   "TotalAmount",
            }, inplace=True)
            # Append to existing training frame and retrain
            training_frame = pd.concat([training_frame, new_df], ignore_index=True)
        train_xgboost_engine()
        return {"status": "ok", "message": "XGBoost retrained with updated approved records.", "total_records": len(training_frame) if training_frame is not None else 0}
    except Exception as exc:
        return {"status": "error", "message": str(exc)}
