import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

def prepare_stock_sequences(df: pd.DataFrame, target_col: str = "Close", window_size: int = 60, train_ratio: float = 0.8):
    """
    Transforms time-series data into chronological sequences for the LSTM model:
    - Target: target_col (e.g. 'Close' or 'Adj Close')
    - Window size: window_size (default 60 trading sessions)
    - Chronological split: train_ratio (default 80% train, 20% test)
    - Anti-leakage: MinMaxScaler fit strictly on train_raw
    
    Returns:
        X_train, y_train, X_test, y_test, scaler, train_dates, test_dates, train_raw, test_raw
    """
    if target_col not in df.columns:
        raise ValueError(f"Target column '{target_col}' not found in dataframe.")
        
    prices = df[[target_col]].values
    total_len = len(prices)
    
    if total_len <= window_size + 10:
        raise ValueError(f"Dataset length ({total_len}) is too small for sequence window of {window_size}.")
        
    # Chronological Split
    train_size = int(total_len * train_ratio)
    train_raw = prices[:train_size]
    test_raw = prices[train_size:]
    
    # Fit scaler strictly on training partition
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaler.fit(train_raw)
    
    # Scale entire series
    scaled_series = scaler.transform(prices)
    
    # Construct (window_size) -> (target) rolling windows
    X, y = [], []
    for i in range(window_size, total_len):
        X.append(scaled_series[i - window_size:i, 0])
        y.append(scaled_series[i, 0])
        
    X = np.array(X)
    y = np.array(y)
    
    # Reshape for Keras: (samples, time_steps, features)
    X = np.expand_dims(X, axis=2)
    y = np.expand_dims(y, axis=1)
    
    # Chronological partition in sequence space
    split_index = train_size - window_size
    
    X_train = X[:split_index]
    y_train = y[:split_index]
    X_test = X[split_index:]
    y_test = y[split_index:]
    
    # Extract corresponding target dates
    all_dates = df.index[window_size:]
    train_dates = all_dates[:split_index]
    test_dates = all_dates[split_index:]
    
    return {
        "X_train": X_train,
        "y_train": y_train,
        "X_test": X_test,
        "y_test": y_test,
        "scaler": scaler,
        "train_dates": train_dates,
        "test_dates": test_dates,
        "train_actuals": train_raw.flatten(),
        "test_actuals": test_raw.flatten(),
        "window_size": window_size,
        "train_size": len(X_train),
        "test_size": len(X_test)
    }

def get_latest_window(df: pd.DataFrame, target_col: str = "Close", window_size: int = 60, scaler: MinMaxScaler = None):
    """
    Extracts and scales the most recent window of N trading sessions for live prediction.
    """
    recent_prices = df[[target_col]].values[-window_size:]
    if len(recent_prices) < window_size:
        raise ValueError(f"Need at least {window_size} sessions, but only {len(recent_prices)} available.")
        
    if scaler is not None:
        scaled_window = scaler.transform(recent_prices)
    else:
        # Fallback local minmax
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled_window = scaler.fit_transform(recent_prices)
        
    scaled_window = scaled_window.reshape(1, window_size, 1)
    return scaled_window, recent_prices.flatten()
