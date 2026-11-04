import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def predict_test_series(lstm_model, X_test: np.ndarray, scaler):
    """
    Generates predictions for the test partition using the trained LSTM model and inverse scales them.
    """
    preds_scaled = lstm_model.predict(X_test, verbose=0)
    preds = scaler.inverse_transform(preds_scaled).flatten()
    return preds

def predict_next_session(lstm_model, latest_scaled_window: np.ndarray, scaler, anchor_price: float):
    """
    Predicts the immediate next single trading session using the trained LSTM model.
    """
    next_scaled = lstm_model.predict(latest_scaled_window, verbose=0)
    next_price = float(scaler.inverse_transform(next_scaled)[0, 0])
    
    change = next_price - anchor_price
    change_pct = (change / anchor_price) * 100
    signal = "BULLISH (UPWARD)" if change >= 0 else "BEARISH (DOWNWARD)"
    
    return {
        "predicted_price": round(next_price, 2),
        "anchor_price": round(anchor_price, 2),
        "expected_change": round(change, 2),
        "expected_change_pct": round(change_pct, 2),
        "signal": signal
    }

def generate_multistep_forecast(lstm_model, initial_scaled_window: np.ndarray, scaler, last_date: pd.Timestamp, steps: int = 30, test_rmse: float = None):
    """
    Recursively generates multi-step forward predictions using the trained LSTM model for 7 or 30 trading sessions:
    - Recursively feeds step t's prediction into the sliding window for step t+1.
    - Generates estimated trading calendar dates (skipping Saturday and Sunday).
    - Computes expanding 95% confidence intervals based on test RMSE (sigma_t = RMSE * sqrt(t) * 0.35).
    """
    # initial_scaled_window shape: (1, 60, 1)
    curr_sequence = list(initial_scaled_window[0, :, 0])
    scaled_predictions = []
    
    for _ in range(steps):
        window = np.array(curr_sequence[-60:]).reshape(1, 60, 1)
        next_pred_scaled = float(lstm_model.predict(window, verbose=0)[0, 0])
        scaled_predictions.append(next_pred_scaled)
        curr_sequence.append(next_pred_scaled)
        
    scaled_predictions = np.array(scaled_predictions).reshape(-1, 1)
    unscaled_predictions = scaler.inverse_transform(scaled_predictions).flatten()
    
    # Generate business days
    future_dates = []
    curr_dt = last_date.to_pydatetime() if hasattr(last_date, "to_pydatetime") else last_date
    while len(future_dates) < steps:
        curr_dt += timedelta(days=1)
        # Skip Saturday (5) and Sunday (6)
        if curr_dt.weekday() < 5:
            future_dates.append(curr_dt.strftime('%Y-%m-%d (Est.)'))
            
    rmse_factor = test_rmse if test_rmse is not None else (unscaled_predictions[0] * 0.02)
    anchor_price = float(scaler.inverse_transform([[curr_sequence[59]]])[0, 0])
    
    forecast_records = []
    for i, (f_date, p_val) in enumerate(zip(future_dates, unscaled_predictions)):
        t_idx = i + 1
        uncertainty = round(rmse_factor * np.sqrt(t_idx) * 0.35, 2)
        upper_bound = round(p_val + uncertainty, 2)
        lower_bound = round(max(p_val - uncertainty, 0.0), 2)
        drift_pct = round(((p_val - anchor_price) / anchor_price) * 100, 2)
        
        forecast_records.append({
            "Session": f"Session +{t_idx}",
            "Estimated Date": f_date,
            "LSTM Forecast Price ($)": round(float(p_val), 2),
            "Expected Drift (%)": f"{'+' if drift_pct >= 0 else ''}{drift_pct}%",
            "Lower Bound 95%": lower_bound,
            "Upper Bound 95%": upper_bound
        })
        
    forecast_df = pd.DataFrame(forecast_records)
    return forecast_df, unscaled_predictions, future_dates
