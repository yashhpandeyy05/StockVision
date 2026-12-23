@echo off
title StockVision AI - Streamlit Dashboard
cd /d "%~dp0"
echo =====================================================================
echo                STOCKVISION AI - STREAMLIT DASHBOARD
echo =====================================================================
echo Launching Streamlit dashboard...
echo App URL: http://localhost:8501
echo =====================================================================

if exist ".venv\Scripts\streamlit.exe" (
    ".venv\Scripts\streamlit.exe" run app.py
) else (
    streamlit run app.py
)
pause
