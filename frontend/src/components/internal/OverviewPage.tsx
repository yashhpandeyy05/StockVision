import React, { useState } from 'react';
import { CandlestickChart } from '@/components/ui/candlestick-chart';
import { Search, TrendingUp, Cpu, Gauge, ArrowRight, Clock } from 'lucide-react';

interface StockMeta {
  ticker: string;
  company_name: string;
  currency: string;
  latest_date?: string;
  latest_close: number;
  latest_open: number;
  latest_high: number;
  latest_low: number;
  change_val: number;
  change_pct: number;
  latest_volume: number;
  avg_volume_20?: number;
  volume_ratio?: number;
  high_52w: number;
  low_52w: number;
  latest_rsi?: number | null;
  latest_ema9?: number | null;
  latest_ema21?: number | null;
}

interface OverviewPageProps {
  stockData: { meta: StockMeta; history: any[] } | null;
  loading: boolean;
  selectedStock: string;
  onSelectStock: (ticker: string) => void;
  onNavigate: (section: any) => void;
  recentStocks: string[];
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  stockData,
  loading,
  selectedStock,
  onSelectStock,
  onNavigate,
  recentStocks,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const popular = ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL", "RELIANCE.NS", "TCS.NS", "INFY.NS"];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSelectStock(searchInput.trim().toUpperCase());
      setSearchInput('');
    }
  };

  const curr = stockData?.meta.currency === "INR" ? "₹" : "$";

  return (
    <div className="space-y-6">
      {/* PAGE HEADER & TICKER SEARCH */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1E293B]">
        <div>
          <span className="text-[11px] font-mono text-[#3A4BFF] font-bold uppercase tracking-widest block mb-1">
            Institutional Market Dashboard
          </span>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Market Overview & Key Signals
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time Yahoo Finance market quotes and automated technical indicators.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ticker (e.g. AAPL, NVDA, RELIANCE.NS)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
              className="w-full bg-[#111B2E] border border-[#1E293B] focus:border-[#3A4BFF] rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg transition-all"
          >
            Load
          </button>
        </form>
      </div>

      {/* POPULAR TICKERS PILL STRIP */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
        <span className="text-slate-500 font-semibold shrink-0">Popular:</span>
        {popular.map((sym) => (
          <button
            key={sym}
            onClick={() => onSelectStock(sym)}
            className={`px-2.5 py-1 rounded border transition-all shrink-0 ${
              selectedStock === sym
                ? 'bg-[#3A4BFF] border-[#3A4BFF] text-white font-bold'
                : 'bg-[#111B2E] border-[#1E293B] text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            {sym}
          </button>
        ))}
      </div>

      {/* METRIC STRIP (4 INSTITUTIONAL CARDS) */}
      {stockData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Card 1: Last Close */}
          <div className="p-4 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>{stockData.meta.ticker} LAST CLOSE</span>
              <span className="text-slate-500">{stockData.meta.latest_date}</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5">
              {curr}{stockData.meta.latest_close.toFixed(2)}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold ${
                stockData.meta.change_val >= 0
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
              }`}>
                {stockData.meta.change_val >= 0 ? '+' : ''}{stockData.meta.change_val.toFixed(2)} ({stockData.meta.change_val >= 0 ? '+' : ''}{stockData.meta.change_pct.toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* Card 2: Market Volume & Liquidity */}
          <div className="p-4 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>SESSION VOLUME</span>
              <span className="text-amber-400 font-bold">
                {stockData.meta.volume_ratio ? `${stockData.meta.volume_ratio}x Avg` : "Active"}
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5">
              {(stockData.meta.latest_volume / 1e6).toFixed(2)}M
            </div>
            <div className="text-[11px] font-mono text-slate-500 mt-2">
              20D Avg: {stockData.meta.avg_volume_20 ? `${(stockData.meta.avg_volume_20 / 1e6).toFixed(1)}M` : "--"} shares
            </div>
          </div>

          {/* Card 3: RSI 14 Momentum */}
          <div className="p-4 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>RSI (14-PERIOD)</span>
              <span className="text-indigo-400 font-bold">MOMENTUM</span>
            </div>
            <div className="text-2xl font-bold font-mono text-indigo-300 mt-1.5">
              {stockData.meta.latest_rsi ? stockData.meta.latest_rsi.toFixed(1) : "--"}
            </div>
            <div className="text-[11px] font-mono mt-2">
              {(stockData.meta.latest_rsi || 50) >= 70 ? (
                <span className="text-rose-400 font-bold">Overbought Risk Zone</span>
              ) : (stockData.meta.latest_rsi || 50) <= 30 ? (
                <span className="text-emerald-400 font-bold">Oversold Reversal Zone</span>
              ) : (
                <span className="text-slate-400">Neutral Balanced Region</span>
              )}
            </div>
          </div>

          {/* Card 4: Moving Averages Trend Bias */}
          <div className="p-4 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>EMA 9 / 21 ALIGNMENT</span>
              <span className="text-cyan-400 font-bold">TREND</span>
            </div>
            <div className="text-sm font-bold font-mono text-white mt-1.5 flex items-center gap-3">
              <span className="text-cyan-400">EMA9: {curr}{stockData.meta.latest_ema9?.toFixed(2) || "--"}</span>
              <span className="text-pink-400">EMA21: {curr}{stockData.meta.latest_ema21?.toFixed(2) || "--"}</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-2">
              {stockData.meta.latest_ema9 && stockData.meta.latest_ema21 && stockData.meta.latest_ema9 >= stockData.meta.latest_ema21 ? (
                <span className="text-emerald-400 font-semibold">▲ Bullish EMA Fast Cross</span>
              ) : (
                <span className="text-rose-400 font-semibold">▼ Bearish EMA Fast Cross</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CENTRAL CANDLESTICK & VOLUME CHART */}
      {loading ? (
        <div className="h-96 rounded-xl bg-[#0D1424] border border-[#1E293B] flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#3A4BFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <span className="text-xs font-mono text-slate-400">Retrieving Yahoo Finance price action...</span>
          </div>
        </div>
      ) : stockData ? (
        <div>
          <CandlestickChart
            data={stockData.history}
            currencySymbol={curr}
            ticker={stockData.meta.ticker}
            title={`${stockData.meta.company_name} · Multi-Pane Technical Feed`}
            height={480}
            showVolume={true}
            showSMA={true}
            showEMA={true}
            showRSI={true}
          />
        </div>
      ) : null}

      {/* RECENTLY VIEWED & QUICK WORKFLOW LAUNCHERS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {/* Launcher 1: Analysis */}
        <div 
          onClick={() => onNavigate('analysis')}
          className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B] hover:border-[#3A4BFF]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="p-2 rounded-lg bg-[#3A4BFF]/10 text-[#3A4BFF]">
              <TrendingUp className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#3A4BFF] group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Deep Stock Research</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Examine full OHLCV candlestick patterns, moving averages, 52-week boundaries, and timeframe profiles.
          </p>
        </div>

        {/* Launcher 2: LSTM Prediction */}
        <div 
          onClick={() => onNavigate('predictions')}
          className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B] hover:border-[#3A4BFF]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Cpu className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">LSTM Deep Forecasting</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Run our 4-layer stacked neural network for 1, 7, or 30 sessions with 95% confidence bounds.
          </p>
        </div>

        {/* Launcher 3: Model Performance */}
        <div 
          onClick={() => onNavigate('performance')}
          className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B] hover:border-[#3A4BFF]/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Gauge className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Holdout Model Verification</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Audit out-of-sample MAE, MSE, RMSE, MAPE metrics and epoch loss convergence curves.
          </p>
        </div>
      </div>

      {/* RECENTLY VIEWED STOCKS STRIP */}
      {recentStocks && recentStocks.length > 0 && (
        <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E293B] flex items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Recently Viewed:</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            {recentStocks.map((ticker) => (
              <button
                key={ticker}
                onClick={() => onSelectStock(ticker)}
                className="px-2.5 py-1 rounded bg-[#111B2E] hover:bg-[#1A2640] border border-[#1E293B] text-slate-300 hover:text-white"
              >
                {ticker}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewPage;