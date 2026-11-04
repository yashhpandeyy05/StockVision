@echo off
title StockVision AI - Modern Full-Stack Stock Prediction Website
cd /d "E:\stock_prediction"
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
python backend_server.py
pause
