import os
import json

WATCHLIST_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "watchlist.json")

DEFAULT_WATCHLIST = ["AAPL", "NVDA", "TSLA", "MSFT", "RELIANCE.NS"]

def get_watchlist() -> list:
    """
    Retrieves the user's saved stock watchlist from persistent storage.
    """
    if not os.path.exists(WATCHLIST_FILE):
        os.makedirs(os.path.dirname(WATCHLIST_FILE), exist_ok=True)
        with open(WATCHLIST_FILE, "w") as f:
            json.dump(DEFAULT_WATCHLIST, f, indent=2)
        return DEFAULT_WATCHLIST
        
    try:
        with open(WATCHLIST_FILE, "r") as f:
            data = json.load(f)
            if isinstance(data, list):
                return data
            return DEFAULT_WATCHLIST
    except Exception:
        return DEFAULT_WATCHLIST

def add_to_watchlist(ticker: str) -> bool:
    """
    Adds a ticker symbol to persistent storage.
    """
    clean_sym = ticker.strip().upper()
    current = get_watchlist()
    if clean_sym not in current:
        current.append(clean_sym)
        try:
            with open(WATCHLIST_FILE, "w") as f:
                json.dump(current, f, indent=2)
            return True
        except Exception:
            return False
    return False

def remove_from_watchlist(ticker: str) -> bool:
    """
    Removes a ticker symbol from persistent storage.
    """
    clean_sym = ticker.strip().upper()
    current = get_watchlist()
    if clean_sym in current:
        current.remove(clean_sym)
        try:
            with open(WATCHLIST_FILE, "w") as f:
                json.dump(current, f, indent=2)
            return True
        except Exception:
            return False
    return False

def is_in_watchlist(ticker: str) -> bool:
    """
    Checks if a ticker is in the user's watchlist.
    """
    clean_sym = ticker.strip().upper()
    return clean_sym in get_watchlist()
