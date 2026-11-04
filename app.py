import os
import sys

# Ensure PyTorch execution backend for Keras
os.environ["KERAS_BACKEND"] = "torch"

import streamlit as st
import pandas as pd
import numpy as np

# Add project root to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from utils.data_fetcher import fetch_stock_data, get_quick_quote, POPULAR_TICKERS
from utils.preprocessing import prepare_stock_sequences, get_latest_window
from utils.evaluation import calculate_lstm_metrics, get_metrics_dataframe
from utils.prediction import predict_test_series, predict_next_session, generate_multistep_forecast
from utils.visualization import (
    plot_interactive_history,
    plot_beginner_forecast,
    plot_actual_vs_predicted
)
from utils.watchlist import get_watchlist, add_to_watchlist, remove_from_watchlist, is_in_watchlist
from models.lstm_model import build_lstm_model, train_lstm_model, load_lstm

# Page Configuration
st.set_page_config(
    page_title="StockVision AI | Simple Stock Analysis & AI Prediction",
    page_icon="📈",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom High-End Beginner-Friendly Dark Navy / Slate CSS
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    
    .stApp {
        background-color: #0A0F1D;
        color: #F8FAFC;
    }
    
    [data-testid="stSidebar"] {
        background-color: #0E1626;
        border-right: 1px solid #1E293B;
    }
    
    /* Brand Header */
    .brand-title {
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #F8FAFC;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .brand-subtitle {
        font-size: 11px;
        color: #94A3B8;
        font-weight: 500;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        margin-bottom: 20px;
    }
    
    /* Clean Cards */
    .feature-card {
        background: #121B2F;
        border: 1px solid #1E293B;
        border-radius: 8px;
        padding: 22px 24px;
        height: 100%;
        transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .feature-card:hover {
        border-color: #38BDF8;
        transform: translateY(-2px);
    }
    .feature-icon {
        font-size: 28px;
        margin-bottom: 12px;
        display: inline-block;
    }
    .feature-heading {
        font-size: 16px;
        font-weight: 700;
        color: #F8FAFC;
        margin-bottom: 8px;
    }
    .feature-desc {
        font-size: 13px;
        color: #94A3B8;
        line-height: 1.5;
    }
    
    /* Stat Cards */
    .stat-card {
        background: #121B2F;
        border: 1px solid #1E293B;
        border-radius: 8px;
        padding: 16px 20px;
        margin-bottom: 12px;
    }
    .stat-label {
        font-size: 11px;
        font-weight: 600;
        color: #94A3B8;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 6px;
    }
    .stat-val {
        font-family: 'JetBrains Mono', monospace;
        font-size: 22px;
        font-weight: 700;
        color: #FFFFFF;
    }
    
    /* Price Badges */
    .badge-pos {
        color: #10B981;
        background: rgba(16, 185, 129, 0.12);
        border: 1px solid rgba(16, 185, 129, 0.25);
        border-radius: 4px;
        padding: 2px 8px;
        font-size: 13px;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 600;
    }
    .badge-neg {
        color: #EF4444;
        background: rgba(239, 68, 68, 0.12);
        border: 1px solid rgba(239, 68, 68, 0.25);
        border-radius: 4px;
        padding: 2px 8px;
        font-size: 13px;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 600;
    }
    
    /* Callout Banner */
    .hero-banner {
        background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        border: 1px solid #334155;
        border-radius: 10px;
        padding: 28px 32px;
        margin-bottom: 24px;
    }
    .hero-title {
        font-size: 28px;
        font-weight: 800;
        color: #FFFFFF;
        margin-bottom: 8px;
        letter-spacing: -0.02em;
    }
    .hero-subtitle {
        font-size: 15px;
        color: #94A3B8;
        line-height: 1.5;
        max-width: 700px;
    }
    
    /* Step Cards */
    .step-pill {
        display: inline-block;
        background: #38BDF8;
        color: #0A0F1D;
        font-weight: 700;
        font-size: 12px;
        border-radius: 9999px;
        padding: 2px 10px;
        margin-bottom: 10px;
    }
    
    /* Watchlist Card */
    .watchlist-item {
        background: #121B2F;
        border: 1px solid #1E293B;
        border-radius: 8px;
        padding: 16px 20px;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .stButton>button {
        border-radius: 6px;
        font-weight: 600;
        font-size: 13px;
        transition: all 0.15s ease;
    }
</style>
""", unsafe_allow_html=True)

# Session State
if "active_nav" not in st.session_state:
    st.session_state.active_nav = "Home"
if "active_ticker" not in st.session_state:
    st.session_state.active_ticker = "AAPL"
if "explore_period" not in st.session_state:
    st.session_state.explore_period = "1y"

# Global Model & Data Cache in Session
if "cached_data" not in st.session_state:
    st.session_state.cached_data = {}
if "trained_lstm" not in st.session_state:
    st.session_state.trained_lstm = {}

def get_or_fetch_stock(ticker, period="1y"):
    cache_key = f"{ticker}_{period}"
    if cache_key not in st.session_state.cached_data:
        df, meta = fetch_stock_data(ticker, period=period)
        st.session_state.cached_data[cache_key] = (df, meta)
    return st.session_state.cached_data[cache_key]

def get_or_train_lstm_for_stock(ticker):
    if ticker in st.session_state.trained_lstm:
        return st.session_state.trained_lstm[ticker]
        
    save_dir = r"E:\stock_prediction\saved_models"
    os.makedirs(save_dir, exist_ok=True)
    model_path = os.path.join(save_dir, f"{ticker}_lstm.keras")
    
    # 5 years of data for training the 60-day LSTM
    train_df, meta = fetch_stock_data(ticker, period="5y", min_records=65)
    seq = prepare_stock_sequences(train_df, target_col="Close", window_size=60, train_ratio=0.8)
    
    if os.path.exists(model_path):
        model = load_lstm(model_path)
    else:
        model = build_lstm_model(input_shape=(60, 1))
        model, _ = train_lstm_model(
            model, seq["X_train"], seq["y_train"],
            X_val=seq["X_test"], y_val=seq["y_test"],
            epochs=25, batch_size=32, save_path=model_path
        )
        
    test_preds = predict_test_series(model, seq["X_test"], seq["scaler"])
    metrics, residuals = calculate_lstm_metrics(seq["test_actuals"], test_preds)
    
    st.session_state.trained_lstm[ticker] = {
        "model": model,
        "scaler": seq["scaler"],
        "seq": seq,
        "metrics": metrics,
        "residuals": residuals,
        "test_preds": test_preds,
        "df": train_df,
        "meta": meta
    }
    return st.session_state.trained_lstm[ticker]

# SIDEBAR: Minimal Clean Navigation
st.sidebar.markdown("""
<div class="brand-title">📈 StockVision AI</div>
<div class="brand-subtitle">Smart Stock Intelligence</div>
""", unsafe_allow_html=True)

nav_options = [
    "Home",
    "Explore Stocks",
    "Price Prediction",
    "My Watchlist",
    "About & Model Information"
]

selected_nav = st.sidebar.radio(
    "Go To",
    nav_options,
    index=nav_options.index(st.session_state.active_nav) if st.session_state.active_nav in nav_options else 0
)
st.session_state.active_nav = selected_nav

st.sidebar.markdown("---")

# Quick Active Stock Indicator in Sidebar
st.sidebar.markdown(f"**Current Stock:** `{st.session_state.active_ticker}`")
if is_in_watchlist(st.session_state.active_ticker):
    if st.sidebar.button("★ Remove from Watchlist", use_container_width=True):
        remove_from_watchlist(st.session_state.active_ticker)
        st.rerun()
else:
    if st.sidebar.button("☆ Add to Watchlist", use_container_width=True):
        add_to_watchlist(st.session_state.active_ticker)
        st.rerun()

st.sidebar.markdown("""
<div style="font-size: 11px; color: #64748B; margin-top: 30px;">
    StockVision AI v2.0<br>
    Educational Quantitative Platform
</div>
""", unsafe_allow_html=True)

# =================================================================================================
# 1. HOME PAGE
# =================================================================================================
if st.session_state.active_nav == "Home":
    st.markdown("""
    <div class="hero-banner">
        <div class="hero-title">Smarter Stock Analysis, Made Simple.</div>
        <div class="hero-subtitle">
            Search any company, explore intuitive historical price charts, and generate AI-powered price forecasts in 3 simple clicks — no finance or machine learning experience required.
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # Prominent Stock Search
    s_col1, s_col2 = st.columns([4, 1])
    with s_col1:
        search_query = st.text_input(
            "Search any company or ticker",
            value=st.session_state.active_ticker,
            placeholder="Search symbol (e.g. AAPL, NVDA, TSLA, RELIANCE.NS, MSFT)...",
            label_visibility="collapsed"
        )
    with s_col2:
        if st.button("🔍 Explore Stock", use_container_width=True, type="primary"):
            st.session_state.active_ticker = search_query.strip().upper()
            st.session_state.active_nav = "Explore Stocks"
            st.rerun()

    # Popular Stock Suggestions
    st.markdown("**Popular Stocks:**")
    p_cols = st.columns(6)
    suggested = ["AAPL", "NVDA", "TSLA", "MSFT", "RELIANCE.NS", "TCS.NS"]
    for i, sym in enumerate(suggested):
        with p_cols[i]:
            if st.button(sym, key=f"sug_{sym}", use_container_width=True):
                st.session_state.active_ticker = sym
                st.session_state.active_nav = "Explore Stocks"
                st.rerun()

    st.markdown("<br>", unsafe_allow_html=True)

    # 3-Step "How It Works" Section
    st.markdown("### How It Works")
    step1, step2, step3 = st.columns(3)
    with step1:
        st.markdown("""
        <div class="feature-card">
            <span class="step-pill">STEP 1</span>
            <div class="feature-heading">Pick Any Stock</div>
            <div class="feature-desc">
                Search over thousands of global companies from US and Indian markets using real-time Yahoo Finance data.
            </div>
        </div>
        """, unsafe_allow_html=True)
        
    with step2:
        st.markdown("""
        <div class="feature-card">
            <span class="step-pill">STEP 2</span>
            <div class="feature-heading">Explore Market Trends</div>
            <div class="feature-desc">
                Inspect interactive charts, moving averages, and key figures (highs, lows, and volume) with clean, easy-to-read numbers.
            </div>
        </div>
        """, unsafe_allow_html=True)
        
    with step3:
        st.markdown("""
        <div class="feature-card">
            <span class="step-pill">STEP 3</span>
            <div class="feature-heading">Get AI Price Forecasts</div>
            <div class="feature-desc">
                Select your timeframe (1, 7, or 30 trading days) and let our LSTM neural network forecast the price trajectory.
            </div>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)

    # Core Features Row
    st.markdown("### Core Features")
    f1, f2, f3 = st.columns(3)
    with f1:
        st.markdown("""
        <div class="feature-card">
            <div class="feature-icon">📊</div>
            <div class="feature-heading">Visual Stock Analysis</div>
            <div class="feature-desc">
                Clean interactive charts with customizable time ranges (1M, 6M, 1Y, 5Y) and moving averages to help you spot market trends quickly.
            </div>
        </div>
        """, unsafe_allow_html=True)
    with f2:
        st.markdown("""
        <div class="feature-card">
            <div class="feature-icon">🤖</div>
            <div class="feature-heading">Dedicated LSTM AI Engine</div>
            <div class="feature-desc">
                Powered by a 4-layer Long Short-Term Memory neural network trained on 60-day historical trading sessions to anticipate price momentum.
            </div>
        </div>
        """, unsafe_allow_html=True)
    with f3:
        st.markdown("""
        <div class="feature-card">
            <div class="feature-icon">⭐</div>
            <div class="feature-heading">Personalized Watchlist</div>
            <div class="feature-desc">
                Save your favorite companies in one place, monitor daily market movements, and jump into predictions with a single click.
            </div>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("<br><hr>", unsafe_allow_html=True)
    st.markdown("""
    <div style="font-size: 12px; color: #64748B; text-align: center; padding: 10px 0;">
        ⚠️ <strong>Financial Disclaimer:</strong> StockVision AI is a quantitative technology demonstration and research tool. Projections and historical analyses are not financial or investment advice. Always conduct your own research before making investment decisions.
    </div>
    """, unsafe_allow_html=True)

# =================================================================================================
# 2. EXPLORE STOCKS PAGE
# =================================================================================================
elif st.session_state.active_nav == "Explore Stocks":
    # Top Search & Action Strip
    t_col1, t_col2, t_col3 = st.columns([3, 1, 1])
    with t_col1:
        current_input = st.text_input("Look up stock symbol", value=st.session_state.active_ticker, label_visibility="collapsed")
        if current_input.strip().upper() != st.session_state.active_ticker:
            st.session_state.active_ticker = current_input.strip().upper()
            st.rerun()
    with t_col2:
        is_saved = is_in_watchlist(st.session_state.active_ticker)
        if st.button("★ Saved" if is_saved else "☆ Add to Watchlist", use_container_width=True):
            if is_saved:
                remove_from_watchlist(st.session_state.active_ticker)
            else:
                add_to_watchlist(st.session_state.active_ticker)
            st.rerun()
    with t_col3:
        if st.button("🚀 Predict Price", type="primary", use_container_width=True):
            st.session_state.active_nav = "Price Prediction"
            st.rerun()

    # Timeframe Selector Filter
    tf_cols = st.columns(7)
    timeframes = {"1 Month": "1mo", "3 Months": "3mo", "6 Months": "6mo", "1 Year": "1y", "2 Years": "2y", "5 Years": "5y"}
    selected_tf = st.session_state.explore_period
    
    for idx, (label, val) in enumerate(timeframes.items()):
        with tf_cols[idx]:
            is_active = (val == selected_tf)
            if st.button(label, key=f"tf_{val}", type="primary" if is_active else "secondary", use_container_width=True):
                st.session_state.explore_period = val
                st.rerun()
                
    with tf_cols[6]:
        chart_style = st.selectbox("Chart Style", ["Candlestick", "Line"], label_visibility="collapsed")

    # Fetch Data
    try:
        with st.spinner(f"Loading market data for {st.session_state.active_ticker}..."):
            df, meta = get_or_fetch_stock(st.session_state.active_ticker, period=st.session_state.explore_period)
    except Exception as err:
        st.error(f"Could not load data for '{st.session_state.active_ticker}'. {str(err)}")
        st.info("Tip: For Indian stocks, try appending '.NS' (e.g. RELIANCE.NS, TCS.NS). For US stocks, use standard tickers (e.g. AAPL, NVDA).")
        st.stop()

    curr_sym = "₹" if meta["currency"] == "INR" else "$"
    
    # Header Information & Key Summary Ribbon
    st.markdown(f"## {meta['company_name']} (`{meta['ticker']}`)")
    
    # 5 Dashboard Metric Cards
    m1, m2, m3, m4, m5 = st.columns(5)
    with m1:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Current Price</div>
            <div class="stat-val">{curr_sym}{meta['latest_close']:.2f}</div>
            <div class="{'badge-pos' if meta['change_val'] >= 0 else 'badge-neg'}" style="margin-top:6px; display:inline-block;">
                {'+' if meta['change_val'] >= 0 else ''}{meta['change_val']:.2f} ({'+' if meta['change_pct'] >= 0 else ''}{meta['change_pct']:.2f}%)
            </div>
        </div>
        """, unsafe_allow_html=True)
    with m2:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Today's Open</div>
            <div class="stat-val">{curr_sym}{meta['latest_open']:.2f}</div>
            <div style="font-size:11px; color:#94A3B8; margin-top:6px;">Opening Session Price</div>
        </div>
        """, unsafe_allow_html=True)
    with m3:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Today's High / Low</div>
            <div class="stat-val" style="font-size:17px;">{curr_sym}{meta['latest_low']:.2f} - {curr_sym}{meta['latest_high']:.2f}</div>
            <div style="font-size:11px; color:#94A3B8; margin-top:6px;">Session Range</div>
        </div>
        """, unsafe_allow_html=True)
    with m4:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">52-Week Range</div>
            <div class="stat-val" style="font-size:17px;">{curr_sym}{meta['low_52w']:.2f} - {curr_sym}{meta['high_52w']:.2f}</div>
            <div style="font-size:11px; color:#94A3B8; margin-top:6px;">1-Year High & Low</div>
        </div>
        """, unsafe_allow_html=True)
    with m5:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Trading Volume</div>
            <div class="stat-val" style="font-size:18px;">{meta['latest_volume']:,}</div>
            <div style="font-size:11px; color:#94A3B8; margin-top:6px;">Shares Traded Today</div>
        </div>
        """, unsafe_allow_html=True)

    # Interactive Chart
    fig_hist = plot_interactive_history(df, meta['ticker'], currency=meta['currency'], chart_type=chart_style)
    st.plotly_chart(fig_hist, use_container_width=True)

# =================================================================================================
# 3. PRICE PREDICTION PAGE
# =================================================================================================
elif st.session_state.active_nav == "Price Prediction":
    st.markdown("## 🔮 AI Price Prediction")
    st.markdown("Generate AI-driven price projections powered by a dedicated 4-layer LSTM neural network.")

    # 3-STEP INTUITIVE INTERFACE
    st.markdown("---")
    step_col1, step_col2, step_col3 = st.columns([1.5, 2, 1.2])

    with step_col1:
        st.markdown("##### Step 1: Stock Symbol")
        pred_ticker = st.text_input("Enter Ticker", value=st.session_state.active_ticker, label_visibility="collapsed")
        if pred_ticker.strip().upper() != st.session_state.active_ticker:
            st.session_state.active_ticker = pred_ticker.strip().upper()
            st.rerun()

    with step_col2:
        st.markdown("##### Step 2: Forecast Timeframe")
        horizon_option = st.radio(
            "Forecast Timeframe",
            options=[1, 7, 30],
            format_func=lambda x: {
                1: "1 trading session (Next Market Day)",
                7: "7 trading sessions (1 Week Ahead)",
                30: "30 trading sessions (1 Month Ahead)"
            }[x],
            horizontal=True,
            label_visibility="collapsed"
        )

    with step_col3:
        st.markdown("##### Step 3: Run AI Model")
        predict_button = st.button("🚀 Predict Stock Price", type="primary", use_container_width=True)

    st.markdown("---")

    # Load / Train Model & Generate Predictions
    try:
        with st.spinner(f"Preparing AI model and latest 60-day historical data for {st.session_state.active_ticker}..."):
            lstm_bundle = get_or_train_lstm_for_stock(st.session_state.active_ticker)
            model = lstm_bundle["model"]
            scaler = lstm_bundle["scaler"]
            train_df = lstm_bundle["df"]
            meta = lstm_bundle["meta"]
            metrics = lstm_bundle["metrics"]
            curr_sym = "₹" if meta["currency"] == "INR" else "$"
            
            # Extract latest 60-day window
            latest_win, _ = get_latest_window(train_df, target_col="Close", window_size=60, scaler=scaler)
            current_close = float(train_df['Close'].iloc[-1])
            
            # 1-day or multi-day forecast
            if horizon_option == 1:
                single_res = predict_next_session(model, latest_win, scaler, current_close)
                target_price = single_res["predicted_price"]
                expected_delta = single_res["expected_change"]
                expected_pct = single_res["expected_change_pct"]
                forecast_dates = [(train_df.index[-1] + pd.Timedelta(days=1)).strftime('%Y-%m-%d (Est.)')]
                forecast_prices = [target_price]
                forecast_df = pd.DataFrame([{
                    "Session": "Next Session (+1)",
                    "Estimated Date": forecast_dates[0],
                    f"Predicted Price ({curr_sym})": f"{curr_sym}{target_price:.2f}",
                    "Expected Change": f"{'+' if expected_delta >= 0 else ''}{expected_delta:.2f} ({'+' if expected_pct >= 0 else ''}{expected_pct:.2f}%)"
                }])
            else:
                forecast_df, forecast_prices, forecast_dates = generate_multistep_forecast(
                    model, latest_win, scaler, train_df.index[-1],
                    steps=horizon_option, test_rmse=metrics["RMSE"]
                )
                target_price = float(forecast_prices[-1])
                expected_delta = target_price - current_close
                expected_pct = (expected_delta / current_close) * 100

    except Exception as e:
        st.error(f"Error generating prediction for '{st.session_state.active_ticker}': {str(e)}")
        st.stop()

    # RESULT PRESENTATION CARDS
    st.markdown(f"### Prediction Results for {meta['company_name']} ({meta['ticker']})")

    res1, res2, res3 = st.columns(3)
    with res1:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Current Closing Price</div>
            <div class="stat-val">{curr_sym}{current_close:.2f}</div>
            <div style="font-size:12px; color:#94A3B8; margin-top:4px;">As of {train_df.index[-1].strftime('%B %d, %Y')}</div>
        </div>
        """, unsafe_allow_html=True)

    with res2:
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Predicted Future Price ({horizon_option} Sessions)</div>
            <div class="stat-val" style="color: #38BDF8;">{curr_sym}{target_price:.2f}</div>
            <div style="font-size:12px; color:#94A3B8; margin-top:4px;">Target for {forecast_dates[-1]}</div>
        </div>
        """, unsafe_allow_html=True)

    with res3:
        is_pos = (expected_delta >= 0)
        st.markdown(f"""
        <div class="stat-card">
            <div class="stat-label">Estimated Price Movement</div>
            <div class="stat-val" style="color: {'#10B981' if is_pos else '#EF4444'};">
                {'+' if is_pos else ''}{expected_delta:.2f} ({'+' if is_pos else ''}{expected_pct:.2f}%)
            </div>
            <div style="font-size:12px; color: {'#10B981' if is_pos else '#EF4444'}; margin-top:4px; font-weight:600;">
                {'▲ Expected Upward Movement' if is_pos else '▼ Expected Downward Movement'}
            </div>
        </div>
        """, unsafe_allow_html=True)

    # Visual Forecast Trajectory Chart
    st.markdown("#### Forecasted Price Trajectory Chart")
    fig_pred = plot_beginner_forecast(
        train_df.index[-40:], train_df['Close'].values[-40:],
        forecast_dates, forecast_prices,
        meta['ticker'], currency=meta['currency'],
        lower_ci=forecast_df["Lower Bound 95%"].values if "Lower Bound 95%" in forecast_df.columns else None,
        upper_ci=forecast_df["Upper Bound 95%"].values if "Upper Bound 95%" in forecast_df.columns else None
    )
    st.plotly_chart(fig_pred, use_container_width=True)

    # Simple Summary Table
    st.markdown("#### Predicted Session-by-Session Breakdown")
    st.dataframe(forecast_df, use_container_width=True)

    # EXPANDABLE SECTION FOR ADVANCED USERS (Model Performance Details)
    with st.expander("📊 View Model Performance Details (For Advanced Users)"):
        st.markdown("""
        Below are the historical test accuracy metrics of this model evaluated on out-of-sample past trading sessions.
        """)
        
        p1, p2, p3 = st.columns(3)
        with p1:
            st.metric("Average Error (MAE)", f"{curr_sym}{metrics['MAE']:.2f}", help="Mean Absolute Error: Average dollar distance between predictions and actual prices.")
        with p2:
            st.metric("Standard Error (RMSE)", f"{curr_sym}{metrics['RMSE']:.2f}", help="Root Mean Squared Error: Standard measure of typical prediction deviation.")
        with p3:
            st.metric("Percentage Error (MAPE)", f"{metrics['MAPE']:.2f}%", help="Mean Absolute Percentage Error: Relative percentage deviation on historical test data.")
            
        fig_test = plot_actual_vs_predicted(
            lstm_bundle["seq"]["test_dates"],
            lstm_bundle["seq"]["test_actuals"],
            lstm_bundle["test_preds"],
            meta['ticker'],
            currency=meta['currency']
        )
        st.plotly_chart(fig_test, use_container_width=True)
        st.caption("ℹ️ Note: Historical test accuracy is calculated on a chronological holdout partition to prevent data leakage. Historical test accuracy does not guarantee future market returns.")

# =================================================================================================
# 4. MY WATCHLIST PAGE
# =================================================================================================
elif st.session_state.active_nav == "My Watchlist":
    st.markdown("## ⭐ My Watchlist")
    st.markdown("Keep track of your favorite companies and quickly jump into price exploration or predictions.")
    
    # Add new symbol input
    w_add_col1, w_add_col2 = st.columns([3, 1])
    with w_add_col1:
        new_sym = st.text_input("Add stock to watchlist", placeholder="Enter ticker symbol (e.g. AMZN, INFY.NS, GOOGL)...", label_visibility="collapsed")
    with w_add_col2:
        if st.button("➕ Add Stock", use_container_width=True):
            if new_sym.strip():
                add_to_watchlist(new_sym.strip().upper())
                st.rerun()

    watchlist = get_watchlist()
    
    if not watchlist:
        st.info("Your watchlist is currently empty. Add stocks above or click 'Add to Watchlist' on any stock page.")
    else:
        st.markdown(f"**Tracking {len(watchlist)} Stocks:**")
        
        # Display each stock in a clean modern row/card
        for ticker in watchlist:
            quote = get_quick_quote(ticker)
            w_c1, w_c2, w_c3, w_c4, w_c5 = st.columns([2, 2, 2, 1.5, 1])
            
            with w_c1:
                st.markdown(f"### {ticker}")
            with w_c2:
                if quote:
                    sym_c = "₹" if quote["currency"] == "INR" else "$"
                    st.markdown(f"**{sym_c}{quote['latest_close']:.2f}**")
                else:
                    st.markdown("--")
            with w_c3:
                if quote:
                    is_gain = (quote["change_val"] >= 0)
                    st.markdown(f"<span class='{'badge-pos' if is_gain else 'badge-neg'}'>{'+' if is_gain else ''}{quote['change_val']:.2f} ({'+' if is_gain else ''}{quote['change_pct']:.2f}%)</span>", unsafe_allow_html=True)
                else:
                    st.markdown("--")
            with w_c4:
                if st.button("🔍 Explore", key=f"w_exp_{ticker}", use_container_width=True):
                    st.session_state.active_ticker = ticker
                    st.session_state.active_nav = "Explore Stocks"
                    st.rerun()
            with w_c5:
                if st.button("🗑️", key=f"w_del_{ticker}", help="Remove from watchlist"):
                    remove_from_watchlist(ticker)
                    st.rerun()
            st.markdown("<hr style='margin: 8px 0; border-color: #1E293B;'>", unsafe_allow_html=True)

# =================================================================================================
# 5. ABOUT & MODEL INFORMATION PAGE
# =================================================================================================
elif st.session_state.active_nav == "About & Model Information":
    st.markdown("## ℹ️ About StockVision AI & The Model")
    
    st.markdown(r"""
    ### 1. What is StockVision AI?
    **StockVision AI** is an intelligent stock analysis platform designed for everyday investors and curious beginners. It bridges the gap between complex deep learning models and accessible financial analysis by transforming 60 days of historical stock market data into easy-to-understand price predictions.
    
    ---
    ### 2. How Does the AI Model Work?
    StockVision AI exclusively uses an advanced **Long Short-Term Memory (LSTM)** neural network built with TensorFlow and Keras.
    
    * **Why LSTM?** Standard algorithms struggle to remember what happened months ago. LSTMs contain specialized internal **memory cells** that remember multi-week market trends while filtering out daily noise.
    * **The 60-Day Lookback**: The model analyzes sequences of **60 previous trading sessions** ($\sim 3$ calendar months) to forecast the next price trajectory.
    * **Recursive Multi-Step Forecasting**: To predict 7 or 30 days into the future, the model recursively feeds each forecast back into the input sequence, estimating the momentum of the stock over time.
    
    ---
    ### 3. Understanding the Error Metrics
    To keep predictions grounded, we evaluate our models on out-of-sample historical test data:
    * **Average Dollar Error (MAE)**: Measures how close on average (in dollars) the predictions were to real historical prices. Lower is better.
    * **Standard Deviation Error (RMSE)**: Similar to MAE, but penalizes larger surprise deviations more heavily.
    * **Percentage Error (MAPE)**: The average percentage difference between predicted and actual prices.
    
    ---
    ### 4. Important Financial Disclaimer
    * Stock prices are fundamentally influenced by unexpected news events, macroeconomic shifts, earnings reports, and market sentiment.
    * No statistical model or AI can predict real-world black-swan events or guarantee financial returns.
    * Use StockVision AI as an educational analysis tool, not as financial advice.
    """)
