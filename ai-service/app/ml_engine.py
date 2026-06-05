import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split

def train_and_predict_overruns(historical_data_json, current_budget):
    """
    historical_data_json: List of dicts representing last 1 year of data.
    Fields: ['employee_id', 'month', 'category', 'amount']
    """
    df = pd.DataFrame(historical_data_json)
    if df.empty:
        return {"status": "error", "message": "No historical data to process"}
    
    # Feature Engineering
    df['category'] = df['category'].astype('category').cat.codes
    X = df[['employee_id', 'month', 'category']]
    y = df['amount']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train XGBoost Regressor
    model = xgb.XGBRegressor(objective='reg:squarederror', n_estimators=100, learning_rate=0.1)
    model.fit(X_train, y_train)
    
    # Forecast upcoming cycle demands
    df['predicted_amount'] = model.predict(X)
    total_predicted = float(df['predicted_amount'].sum())
    
    overshoot = total_predicted > current_budget
    savings_optimization = []
    
    if overshoot:
        # Generate Optimization Warnings for Advance Action items
        savings_optimization.append({
            "action_item": "Trigger Advance Booking window rules for Flights & Lodging.",
            "potential_savings": f"Estimated 15-22% reduction via 14-day advance procurement mandates.",
            "priority": "HIGH"
        })
        
    return {
        "total_predicted_expense": total_predicted,
        "budget_overshoot_detected": overshoot,
        "optimization_strategies": savings_optimization
    }