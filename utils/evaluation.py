import numpy as np
import pandas as pd
from sklearn.metrics import mean_squared_error, mean_absolute_error

def calculate_lstm_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_prev: np.ndarray = None):
    """
    Computes comprehensive out-of-sample evaluation metrics for the LSTM Model:
    - MAE: Mean Absolute Error ($)
    - MSE: Mean Squared Error ($^2)
    - RMSE: Root Mean Squared Error ($)
    - MAPE: Mean Absolute Percentage Error (%) - Safe with epsilon
    - Directional Accuracy: % of correct predicted direction moves
    - Max Error: Maximum absolute deviation ($)
    """
    y_true = np.array(y_true).flatten()
    y_pred = np.array(y_pred).flatten()
    
    if len(y_true) != len(y_pred) or len(y_true) == 0:
        raise ValueError("Invalid array dimensions for LSTM model evaluation.")
        
    mae = float(mean_absolute_error(y_true, y_pred))
    mse = float(mean_squared_error(y_true, y_pred))
    rmse = float(np.sqrt(mse))
    
    # Safe MAPE with epsilon avoiding zero division
    epsilon = 1e-8
    mape = float(np.mean(np.abs((y_true - y_pred) / np.maximum(np.abs(y_true), epsilon))) * 100)
    max_error = float(np.max(np.abs(y_true - y_pred)))
    
    # Directional Accuracy
    directional_accuracy = None
    if y_prev is not None:
        y_prev = np.array(y_prev).flatten()
        actual_direction = np.sign(y_true - y_prev)
        predicted_direction = np.sign(y_pred - y_prev)
        correct_directions = np.sum(actual_direction == predicted_direction)
        directional_accuracy = float((correct_directions / len(y_true)) * 100)
        
    metrics = {
        "MAE": round(mae, 4),
        "MSE": round(mse, 4),
        "RMSE": round(rmse, 4),
        "MAPE": round(mape, 2),
        "Max_Error": round(max_error, 2),
        "Directional_Accuracy": round(directional_accuracy, 2) if directional_accuracy is not None else None
    }
    
    # Residuals
    residuals = y_true - y_pred
    
    return metrics, residuals

def get_metrics_dataframe(metrics: dict, currency: str = "USD"):
    """
    Formats the LSTM evaluation metrics into a clean presentation DataFrame.
    """
    curr = "₹" if currency == "INR" else "$"
    rows = [
        {"Evaluation Metric": "Mean Absolute Error (MAE)", "Value": f"{curr}{metrics['MAE']:.2f}", "Description": "Average absolute dollar distance between predictions and actual prices"},
        {"Evaluation Metric": "Root Mean Squared Error (RMSE)", "Value": f"{curr}{metrics['RMSE']:.2f}", "Description": "Square root of mean squared error, penalizing larger outliers"},
        {"Evaluation Metric": "Mean Squared Error (MSE)", "Value": f"{metrics['MSE']:.2f}", "Description": "Mean squared residual error"},
        {"Evaluation Metric": "Mean Absolute Percentage Error (MAPE)", "Value": f"{metrics['MAPE']:.2f}%", "Description": "Relative percentage error against ground truth market prices"},
        {"Evaluation Metric": "Maximum Absolute Error", "Value": f"{curr}{metrics['Max_Error']:.2f}", "Description": "Worst-case prediction error on the out-of-sample test split"}
    ]
    if metrics.get("Directional_Accuracy") is not None:
        rows.append({
            "Evaluation Metric": "Directional Movement Accuracy",
            "Value": f"{metrics['Directional_Accuracy']:.1f}%",
            "Description": "Percentage of trading sessions where the predicted direction (Up/Down) matched reality"
        })
        
    return pd.DataFrame(rows)
