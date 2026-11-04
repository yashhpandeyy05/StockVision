import plotly.graph_objects as go
from plotly.subplots import make_subplots
import pandas as pd
import numpy as np

# Beginner-Friendly Clean Dark Theme
CLEAN_THEME = dict(
    paper_bgcolor="#0E1626",
    plot_bgcolor="#111B2E",
    font=dict(family="Inter, -apple-system, sans-serif", color="#CBD5E1", size=12),
    xaxis=dict(
        gridcolor="#1E293B",
        zerolinecolor="#1E293B",
        showline=True,
        linecolor="#334155"
    ),
    yaxis=dict(
        gridcolor="#1E293B",
        zerolinecolor="#1E293B",
        showline=True,
        linecolor="#334155"
    ),
    hovermode="x unified",
    legend=dict(
        orientation="h",
        yanchor="bottom",
        y=1.02,
        xanchor="right",
        x=1,
        font=dict(size=11)
    ),
    margin=dict(l=35, r=35, t=45, b=35)
)

def plot_interactive_history(df: pd.DataFrame, ticker: str, currency: str = "USD", chart_type: str = "Candlestick"):
    """
    Renders an uncluttered, responsive stock performance chart with volume profile.
    """
    curr_sym = "₹" if currency == "INR" else "$"
    
    fig = make_subplots(
        rows=2, cols=1,
        shared_xaxes=True,
        vertical_spacing=0.08,
        row_heights=[0.75, 0.25],
        subplot_titles=(f"{ticker} Historical Price ({curr_sym})", "Trading Volume")
    )
    
    if chart_type == "Candlestick":
        fig.add_trace(
            go.Candlestick(
                x=df.index,
                open=df['Open'],
                high=df['High'],
                low=df['Low'],
                close=df['Close'],
                name="Price (OHLC)",
                increasing_line_color="#10B981",
                decreasing_line_color="#EF4444"
            ),
            row=1, col=1
        )
    else:
        # Smooth line chart with area fill
        fig.add_trace(
            go.Scatter(
                x=df.index,
                y=df['Close'],
                mode='lines',
                name='Closing Price',
                line=dict(color='#38BDF8', width=2.5),
                fill='tozeroy',
                fillcolor='rgba(56, 189, 248, 0.08)'
            ),
            row=1, col=1
        )
        
    # Moving Averages (Subtle)
    if 'SMA_20' in df.columns and df['SMA_20'].notnull().any():
        fig.add_trace(
            go.Scatter(x=df.index, y=df['SMA_20'], mode='lines', name='20-Day Average', line=dict(color='#A855F7', width=1.5)),
            row=1, col=1
        )
    if 'SMA_50' in df.columns and df['SMA_50'].notnull().any():
        fig.add_trace(
            go.Scatter(x=df.index, y=df['SMA_50'], mode='lines', name='50-Day Average', line=dict(color='#F59E0B', width=1.5)),
            row=1, col=1
        )
        
    # Volume Bars
    colors = ['#10B981' if c >= o else '#EF4444' for c, o in zip(df['Close'], df['Open'])]
    fig.add_trace(
        go.Bar(x=df.index, y=df['Volume'], name="Volume", marker_color=colors, opacity=0.7),
        row=2, col=1
    )
    
    fig.update_layout(
        **CLEAN_THEME,
        height=520,
        xaxis_rangeslider_visible=False
    )
    return fig

def plot_beginner_forecast(hist_dates, hist_prices, future_dates, future_prices, ticker: str, currency: str = "USD", lower_ci=None, upper_ci=None):
    """
    Renders the AI Future Forecast chart with clear visual differentiation between history and future.
    """
    curr_sym = "₹" if currency == "INR" else "$"
    fig = go.Figure()
    
    # 1. Historical recent baseline (Last 25 trading sessions)
    fig.add_trace(go.Scatter(
        x=hist_dates[-25:],
        y=hist_prices[-25:],
        mode='lines',
        name='Actual Market Price (Recent)',
        line=dict(color='#94A3B8', width=2.2)
    ))
    
    # 2. Bridge point connecting history to prediction
    bridge_dates = [hist_dates[-1]] + list(future_dates)
    bridge_prices = [hist_prices[-1]] + list(future_prices)
    
    # AI Predicted Trajectory
    fig.add_trace(go.Scatter(
        x=bridge_dates,
        y=bridge_prices,
        mode='lines+markers',
        name='AI Predicted Price Trajectory',
        line=dict(color='#38BDF8', width=2.8),
        marker=dict(size=5, color='#38BDF8')
    ))
    
    # 3. 95% Confidence Interval Band (if provided)
    if lower_ci is not None and upper_ci is not None:
        b_upper = [hist_prices[-1]] + list(upper_ci)
        b_lower = [hist_prices[-1]] + list(lower_ci)
        
        fig.add_trace(go.Scatter(
            x=bridge_dates,
            y=b_upper,
            mode='lines',
            line=dict(color='rgba(56, 189, 248, 0.2)', width=1, dash='dot'),
            showlegend=False
        ))
        
        fig.add_trace(go.Scatter(
            x=bridge_dates,
            y=b_lower,
            mode='lines',
            fill='tonexty',
            fillcolor='rgba(56, 189, 248, 0.12)',
            line=dict(color='rgba(56, 189, 248, 0.2)', width=1, dash='dot'),
            name='Estimated Price Range (95% Confidence)'
        ))
        
    fig.update_layout(
        **CLEAN_THEME,
        title=f"{ticker} — AI Price Prediction ({len(future_dates)} Trading Sessions Ahead)",
        yaxis_title=f"Stock Price ({curr_sym})",
        height=480
    )
    return fig

def plot_actual_vs_predicted(dates, y_true, y_pred, ticker: str, currency: str = "USD"):
    """
    Renders historical model evaluation (Actual vs Predicted on test split).
    """
    curr_sym = "₹" if currency == "INR" else "$"
    fig = go.Figure()
    
    fig.add_trace(go.Scatter(
        x=dates,
        y=y_true,
        mode='lines',
        name='Actual Historical Price',
        line=dict(color='#F8FAFC', width=2)
    ))
    
    fig.add_trace(go.Scatter(
        x=dates,
        y=y_pred,
        mode='lines',
        name='AI Model Prediction',
        line=dict(color='#38BDF8', width=2, dash='solid')
    ))
    
    fig.update_layout(
        **CLEAN_THEME,
        title=f"{ticker} — Historical Test Accuracy: Actual vs. AI Prediction ({curr_sym})",
        yaxis_title=f"Price ({curr_sym})",
        height=440
    )
    return fig
