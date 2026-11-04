@echo off
title StockVision AI - Streamlit Dashboard
cd /d "E:\stock_prediction"
echo =====================================================================
echo                STOCKVISION AI - STREAMLIT DASHBOARD
echo =====================================================================
echo Launching Streamlit dashboard...
echo App URL: http://localhost:8501
echo =====================================================================

streamlit run app.py
pause
