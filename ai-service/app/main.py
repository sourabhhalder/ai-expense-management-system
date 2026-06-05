from fastapi import FastAPI, UploadFile, File
from app.ml_engine import train_and_predict_overruns
import pytesseract
from PIL import Image
import io

app = FastAPI(title="AI Expense Analytics Engine")

@app.post("/predict-budget/")
def predict_budget(data: dict):
    # Expects historical records array and current configuration allocations
    records = data.get("history", [])
    budget = data.get("budget", 100000)
    result = train_and_predict_overruns(records, budget)
    return result

@app.post("/ocr-receipt/")
async def ocr_receipt(file: UploadFile = File(...)):
    # Simple Tesseract Engine mapping logic
    request_object_content = await file.read()
    image = Image.open(io.BytesIO(request_object_content))
    text = pytesseract.image_to_string(image)
    
    # Mock Entity Parsing Parser Logic 
    # Real systems use regex or layout-LM to split structural values
    parsed_data = {
        "extracted_text": text,
        "suggested_base_amount": 1200.00,
        "suggested_tax_amount": 216.00,
        "category": "Meals"
    }
    return {"status": "success", "data": parsed_data}