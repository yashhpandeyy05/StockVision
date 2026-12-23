import yfinance as yf
import pandas as pd
import numpy as np

POPULAR_TICKERS = {
    "US Popular": ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL", "AMZN", "META", "SPY"],
    "Indian NSE": ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "TATAMOTORS.NS", "ICICIBANK.NS"]
}

def fetch_stock_data(ticker_symbol: str, period: str = "1y", min_records: int = 5):
    """
    Retrieves historical stock market data from Yahoo Finance.
    Handles international tickers (e.g. AAPL, TSLA) and Indian NSE tickers (e.g. RELIANCE.NS, TCS.NS).
    
    Returns:
        tuple: (df, metadata_dict)
    """
    clean_ticker = ticker_symbol.strip().upper()
    if not clean_ticker:
        raise ValueError("Please provide a valid stock ticker symbol.")
        
    try:
        ticker_obj = yf.Ticker(clean_ticker)
        df = ticker_obj.history(period=period)
        
        if df.empty or len(df) < min_records:
            raise ValueError(f"No price records found for '{clean_ticker}'. Please verify the stock symbol.")
            
        # Clean index timezone
        df = df.reset_index()
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date']).dt.tz_localize(None)
            df = df.set_index('Date')
            
        # Ensure standard OHLCV columns exist
        required_cols = ['Open', 'High', 'Low', 'Close', 'Volume']
        for col in required_cols:
            if col not in df.columns:
                raise ValueError(f"Required price column '{col}' missing from data feed.")
                
        if 'Adj Close' not in df.columns:
            df['Adj Close'] = df['Close']
            
        # Calculate Technical Indicators if enough records exist
        if len(df) >= 20:
            df['SMA_20'] = df['Close'].rolling(window=20).mean()
        else:
            df['SMA_20'] = None
            
        if len(df) >= 50:
            df['SMA_50'] = df['Close'].rolling(window=50).mean()
        else:
            df['SMA_50'] = None

        # Exponential Moving Averages (EMA 9 and EMA 21)
        if len(df) >= 9:
            df['EMA_9'] = df['Close'].ewm(span=9, adjust=False).mean()
        else:
            df['EMA_9'] = None

        if len(df) >= 21:
            df['EMA_21'] = df['Close'].ewm(span=21, adjust=False).mean()
        else:
            df['EMA_21'] = None
            
        # RSI 14 (Wilder's Smoothing)
        if len(df) >= 15:
            delta = df['Close'].diff()
            gain = delta.clip(lower=0)
            loss = -delta.clip(upper=0)
            avg_gain = gain.ewm(alpha=1/14, min_periods=14, adjust=False).mean()
            avg_loss = loss.ewm(alpha=1/14, min_periods=14, adjust=False).mean()
            rs = avg_gain / (avg_loss + 1e-9)
            df['RSI_14'] = 100 - (100 / (1 + rs))
        else:
            df['RSI_14'] = None

        # 20-Day Market Volume Moving Average
        if len(df) >= 20:
            df['Vol_SMA_20'] = df['Volume'].rolling(window=20).mean()
        else:
            df['Vol_SMA_20'] = df['Volume'].expanding().mean()
            
        # Drop rows where Close is null
        df = df.dropna(subset=['Close'])
        
        # Extract metadata
        try:
            info = ticker_obj.info
            company_name = info.get('shortName') or info.get('longName') or clean_ticker
            currency = info.get('currency', 'USD')
        except Exception:
            company_name = clean_ticker
            currency = "INR" if clean_ticker.endswith(".NS") or clean_ticker.endswith(".BO") else "USD"
            
        latest_row = df.iloc[-1]
        prev_row = df.iloc[-2] if len(df) > 1 else latest_row
        
        change_val = round(float(latest_row['Close'] - prev_row['Close']), 2)
        change_pct = round(float((change_val / prev_row['Close']) * 100), 2) if prev_row['Close'] else 0.0
        
        high_52w = round(float(df['High'].iloc[-252:].max()), 2) if len(df) >= 252 else round(float(df['High'].max()), 2)
        low_52w = round(float(df['Low'].iloc[-252:].min()), 2) if len(df) >= 252 else round(float(df['Low'].min()), 2)

        vol_avg = int(latest_row['Vol_SMA_20']) if pd.notnull(latest_row.get('Vol_SMA_20')) else int(latest_row['Volume'])
        vol_ratio = round(float(latest_row['Volume'] / (vol_avg + 1e-6)), 2)
        
        metadata = {
            "ticker": clean_ticker,
            "company_name": company_name,
            "currency": currency,
            "period": period,
            "total_records": len(df),
            "latest_date": df.index[-1].strftime('%Y-%m-%d'),
            "latest_close": round(float(latest_row['Close']), 2),
            "latest_open": round(float(latest_row['Open']), 2),
            "latest_high": round(float(latest_row['High']), 2),
            "latest_low": round(float(latest_row['Low']), 2),
            "change_val": change_val,
            "change_pct": change_pct,
            "latest_volume": int(latest_row['Volume']),
            "avg_volume_20": vol_avg,
            "volume_ratio": vol_ratio,
            "high_52w": high_52w,
            "low_52w": low_52w,
            "latest_rsi": round(float(latest_row['RSI_14']), 2) if pd.notnull(latest_row.get('RSI_14')) else None,
            "latest_ema9": round(float(latest_row['EMA_9']), 2) if pd.notnull(latest_row.get('EMA_9')) else None,
            "latest_ema21": round(float(latest_row['EMA_21']), 2) if pd.notnull(latest_row.get('EMA_21')) else None,
        }
        
        return df, metadata
        
    except Exception as e:
        if isinstance(e, ValueError):
            raise e
        raise ConnectionError(f"Unable to load data for '{clean_ticker}'. Error: {str(e)}")

def get_quick_quote(ticker_symbol: str):
    """
    Retrieves quick market overview numbers for watchlist cards.
    """
    clean_ticker = ticker_symbol.strip().upper()
    try:
        t = yf.Ticker(clean_ticker)
        hist = t.history(period="5d")
        if hist.empty or 'Close' not in hist.columns:
            return None
        hist = hist.dropna(subset=['Close'])
        if hist.empty or len(hist) < 1:
            return None
        last_close = float(hist['Close'].iloc[-1])
        prev_close = float(hist['Close'].iloc[-2]) if len(hist) > 1 else last_close
        if not np.isfinite(last_close):
            return None
        if not np.isfinite(prev_close) or prev_close == 0:
            prev_close = last_close
        change = round(last_close - prev_close, 2)
        change_pct = round((change / prev_close) * 100, 2) if prev_close else 0.0
        if not np.isfinite(change):
            change = 0.0
        if not np.isfinite(change_pct):
            change_pct = 0.0
        
        currency = "INR" if clean_ticker.endswith(".NS") or clean_ticker.endswith(".BO") else "USD"
        return {
            "ticker": clean_ticker,
            "latest_close": round(last_close, 2),
            "change_val": change,
            "change_pct": change_pct,
            "currency": currency
        }
    except Exception:
        return None
