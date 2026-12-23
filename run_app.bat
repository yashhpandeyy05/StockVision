@echo off
title StockVision AI - Modern Full-Stack Stock Prediction Website
cd /d "%~dp0"
echo =====================================================================
echo                STOCKVISION AI - FULL-STACK PLATFORM
echo =====================================================================
echo Launching StockVision AI Unified Full-Stack Website...
echo Backend: Python + FastAPI + Keras LSTM + yfinance
echo Frontend: React + TypeScript + Tailwind + GSAP Parallax + SlideTabs
echo.
echo Website URL: http://localhost:8000
echo =====================================================================

start http://127.0.0.1:8000
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" backend_server.py
) else (
    python backend_server.py
)
pause
