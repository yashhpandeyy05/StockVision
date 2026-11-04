# StockVision AI | Institutional Full-Stack Stock Analysis & LSTM Prediction Platform

**StockVision AI** is a modern, unified, full-stack financial analysis and deep learning stock price forecasting web application built with **Python**, **FastAPI**, **Keras 3 / PyTorch (LSTM)**, **Yahoo Finance (`yfinance`)**, and a **React + TypeScript + Tailwind CSS** frontend featuring **GSAP / Lenis Parallax Scrolling**, **Framer Motion `SlideTabs` Navigation**, an **Interactive LSTM Neural Cell Animation**, and a dedicated institutional research terminal.

The platform runs both the frontend interface and deep learning backend together on a **single unified port** (**`http://localhost:8000`** or **`http://127.0.0.1:8000`**).

---

## 1. Key Features & Technologies

- **Strictly LSTM Architecture**: Pure Long Short-Term Memory recurrent neural network (4-layer stacked LSTM with Dropout regularization and EarlyStopping). Strictly no SimpleRNN or GRU networks.
- **Unified Single-Port Web Application**: FastAPI acts as the asynchronous backend API layer and directly serves the pre-compiled React Single-Page Application (SPA) on `http://localhost:8000`.
- **Editorial Architectural Landing Page**: Preserved aesthetic featuring DM Sans, Instrument Serif typography, particle/stock animation canvas, GSAP ScrollTrigger parallax scrolling, and an interactive SVG LSTM gating mechanism.
- **7 Redesigned Financial Analytics Pages**:
  1. **Overview**: Market ribbon, popular ticker pills, central candlestick preview, recently viewed stocks strip, and quick action cards.
  2. **Stock Analysis**: Comprehensive technical terminal with timeframe selectors (1mo, 3mo, 6mo, 1y, 2y, 5y), 3-subplot interactive candlestick charts (**Candlesticks + EMA 9/21 + SMA 20/50**, **Volume + Vol SMA 20**, and **RSI 14**), OHLCV session execution table, and quantitative levels.
  3. **LSTM Predictions**: Intuitive 3-step forecasting workflow (Symbol $\to$ Horizon: 1, 7, 30 sessions $\to$ Predict), target price cards, directional outlook badges, forward forecast candlestick chart with 95% confidence bands, and autoregressive trajectory tables.
  4. **Model Performance**: Genuine holdout test evaluation displaying **MAE**, **MSE**, **RMSE**, and **MAPE** metrics, a 25-epoch Training vs. Validation Loss convergence chart, and out-of-sample comparison data.
  5. **Watchlist**: Persistent portfolio watchlist backed by server JSON storage (`data/watchlist.json`) with real-time quotes, 1-click analysis routing, and instant add/remove.
  6. **Settings**: Terminal customization panel for themes, default exchange (US NYSE/NASDAQ vs. India NSE), default prediction duration, and auto-refresh intervals.
  7. **About**: In-depth deep learning architecture documentation, plain-English LSTM memory cell walkthrough ($f_t, i_t, C_t, o_t$), data pipeline transparency, and regulatory disclaimers.
- **Dual-Stack Socket Networking**: Configured with dual-stack socket binding (`IPV6_V6ONLY = 0`) so both `localhost` and `127.0.0.1` resolve instantaneously on Windows and all modern operating systems.
- **Custom Brand Identity**: Bespoke vector SVG logo featuring three ascending candlesticks and an LSTM neural trajectory wave, integrated across headers, sidebars, footers, and browser favicon.

---

## 2. Directory Layout

```
E:\stock_prediction\
│
├── backend_server.py          # Unified FastAPI full-stack server (Port 8000)
├── app.py                     # Alternative Streamlit dashboard (Port 8501)
├── requirements.txt           # Python dependencies
├── run_app.bat                # 1-click Windows launcher for Unified Full-Stack Website
├── run_streamlit.bat          # 1-click Windows launcher for Streamlit Dashboard
├── README.md                  # Comprehensive project documentation
│
├── data/
│   └── watchlist.json         # Persistent JSON watchlist
│
├── models/
│   └── lstm_model.py          # 4-layer stacked LSTM model with Keras
│
├── utils/
│   ├── data_fetcher.py        # Yahoo Finance fetcher & technical indicator engine (EMA, RSI, Vol)
│   ├── preprocessing.py       # Anti-leakage MinMaxScaler & 60-day window generator
│   ├── prediction.py          # Single-step and recursive multi-step forecasting
│   ├── evaluation.py          # MAE, RMSE, MAPE & Directional Accuracy
│   ├── visualization.py       # Visual chart helpers
│   └── watchlist.py           # Watchlist persistence utility
│
├── saved_models/              # Cached trained LSTM weights (.keras)
│
└── frontend/                  # React + TypeScript + Tailwind UI
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── dist/                  # Production-compiled assets served directly by FastAPI
    └── src/
        ├── App.tsx            # Main application router (Landing Page <-> Internal Terminal)
        ├── components/
        │   ├── ui/
        │   │   ├── Logo.tsx               # Custom StockVision AI vector SVG logo
        │   │   ├── candlestick-chart.tsx  # Multi-pane Candlestick, EMA, RSI & Volume chart
        │   │   ├── slide-tabs.tsx         # Framer-motion animated tab cursor
        │   │   ├── parallax-scrolling.tsx # GSAP + Lenis smooth scroll parallax
        │   │   └── lstm-animation.tsx     # Interactive SVG LSTM gating mechanism
        │   └── internal/
        │       ├── AppShell.tsx           # Terminal navigation shell & status bar
        │       ├── OverviewPage.tsx       # Market overview & quick ticker cards
        │       ├── StockAnalysisPage.tsx  # Technical analysis & OHLCV indicator tables
        │       ├── LstmPredictionsPage.tsx# 3-step forecast workflow & confidence intervals
        │       ├── ModelPerformancePage.tsx# Holdout scorecard & train/val loss curves
        │       ├── WatchlistPage.tsx      # Persistent portfolio watchlist
        │       ├── SettingsPage.tsx       # Visual themes & default market preferences
        │       └── AboutPage.tsx          # Architecture guide & mathematical breakdown
        └── main.tsx
```

---

## 3. How to Run the Application

### Option 1: Unified Full-Stack Website (Recommended)
Double-click [**`run_app.bat`**](run_app.bat) or run from terminal:
```powershell
cd E:\stock_prediction
python backend_server.py
```
Open **`http://localhost:8000`** (or **`http://127.0.0.1:8000`**) in any browser.

### Option 2: Streamlit Dashboard (Alternative)
Double-click [**`run_streamlit.bat`**](run_streamlit.bat) or run:
```powershell
cd E:\stock_prediction
streamlit run app.py
```
Open **`http://localhost:8501`** in your browser.

---

## 4. REST API Documentation (FastAPI)

- `GET /api/stock?ticker=AAPL&period=1y`: Retrieves historical prices, OHLCV, 52-week range, volume, EMA 9, EMA 21, and RSI 14.
- `POST /api/predict`: Generates 1, 7, or 30-day forward forecasts using the LSTM network with 95% confidence intervals.
  ```json
  { "ticker": "AAPL", "days": 7 }
  ```
- `GET /api/model-performance?ticker=AAPL`: Returns holdout test set evaluation metrics (MAE, MSE, RMSE, MAPE) and 25-epoch train/val loss curves.
- `GET /api/watchlist`: Returns saved tickers and current market prices.
- `POST /api/watchlist`: Adds a ticker to the user watchlist (`{"ticker": "NVDA"}`).
- `DELETE /api/watchlist?ticker=NVDA`: Removes a ticker from the user watchlist.

---

## 5. License & Disclaimer

**Disclaimer**: StockVision AI is strictly an educational and quantitative machine learning project. Financial forecasting involves market risk and predictions generated by neural models should not be considered financial advice.
