import React from 'react';
import { CandlestickChart } from '@/components/ui/candlestick-chart';
import { Bookmark, Cpu, RefreshCw } from 'lucide-react';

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

interface StockAnalysisPageProps {
  stockData: { meta: StockMeta; history: any[] } | null;
  loading: boolean;
  period: string;
  onPeriodChange: (p: string) => void;
  onReload: () => void;
  onNavigateToPredict: () => void;
  isSavedInWatchlist: boolean;
  onToggleWatchlist: () => void;
}

export const StockAnalysisPage: React.FC<StockAnalysisPageProps> = ({
  stockData,
  loading,
  period,
  onPeriodChange,
  onReload,
  onNavigateToPredict,
  isSavedInWatchlist,
  onToggleWatchlist,
}) => {
  const periods = ["1mo", "3mo", "6mo", "1y", "2y", "5y"];
  const curr = stockData?.meta.currency === "INR" ? "₹" : "$";

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      {stockData && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1E293B]">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                {stockData.meta.company_name}
              </h2>
              <span className="text-base font-mono font-bold text-slate-400">
                ({stockData.meta.ticker})
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">
                {stockData.meta.currency}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-2 font-mono">
              <span className="text-3xl font-bold text-white">
                {curr}{stockData.meta.latest_close.toFixed(2)}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                stockData.meta.change_val >= 0
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
              }`}>
                {stockData.meta.change_val >= 0 ? '+' : ''}{stockData.meta.change_val.toFixed(2)} ({stockData.meta.change_val >= 0 ? '+' : ''}{stockData.meta.change_pct.toFixed(2)}%)
              </span>
              <span className="text-xs text-slate-500">
                Market As of {stockData.meta.latest_date}
              </span>
            </div>
          </div>

          {/* Action Buttons & Timeframe Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Period Pills */}
            <div className="flex items-center bg-[#111B2E] p-1 rounded-lg border border-[#1E293B]">
              {periods.map((p) => (
                <button
                  key={p}
                  onClick={() => onPeriodChange(p)}
                  className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all ${
                    period === p
                      ? 'bg-[#3A4BFF] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Watchlist & Predict Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={onToggleWatchlist}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 border transition-all ${
                  isSavedInWatchlist
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-[#111B2E] border-[#1E293B] text-slate-300 hover:text-white'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isSavedInWatchlist ? "Saved" : "Save"}</span>
              </button>

              <button
                onClick={onNavigateToPredict}
                className="px-4 py-1.5 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg flex items-center gap-2 shadow-md shadow-[#3A4BFF]/20"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Predict with AI</span>
              </button>

              <button
                onClick={onReload}
                className="p-2 rounded-lg bg-[#111B2E] hover:bg-slate-800 border border-[#1E293B] text-slate-400 hover:text-white"
                title="Reload Data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CENTRAL CANDLESTICK & INDICATOR CHART */}
      {loading ? (
        <div className="h-[520px] rounded-xl bg-[#0D1424] border border-[#1E293B] flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#3A4BFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <span className="text-xs font-mono text-slate-400">Loading historical OHLCV candles...</span>
          </div>
        </div>
      ) : stockData ? (
        <div>
          <CandlestickChart
            data={stockData.history}
            currencySymbol={curr}
            ticker={stockData.meta.ticker}
            title="Institutional OHLC Candlestick, Market Volume & Indicators"
            height={540}
            showVolume={true}
            showSMA={true}
            showEMA={true}
            showRSI={true}
          />
        </div>
      ) : null}

      {/* DETAILED TECHNICAL & FUNDAMENTAL DATA TABLE */}
      {stockData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Table 1: Session Execution Data */}
          <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-4 pb-2 border-b border-[#1E293B]">
              Session OHLCV Execution Breakdown
            </h3>
            <table className="w-full text-xs font-mono">
              <tbody className="divide-y divide-[#1E293B]/60">
                <tr>
                  <td className="py-2.5 text-slate-400">Market Open</td>
                  <td className="py-2.5 text-right font-bold text-white">{curr}{stockData.meta.latest_open.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Session High</td>
                  <td className="py-2.5 text-right font-bold text-emerald-400">{curr}{stockData.meta.latest_high.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Session Low</td>
                  <td className="py-2.5 text-right font-bold text-rose-400">{curr}{stockData.meta.latest_low.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Latest Closing Price</td>
                  <td className="py-2.5 text-right font-bold text-white">{curr}{stockData.meta.latest_close.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Day's Volume</td>
                  <td className="py-2.5 text-right font-bold text-sky-400">{(stockData.meta.latest_volume / 1e6).toFixed(2)}M shares</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">20-Day Average Volume</td>
                  <td className="py-2.5 text-right text-slate-300">
                    {stockData.meta.avg_volume_20 ? `${(stockData.meta.avg_volume_20 / 1e6).toFixed(2)}M` : "--"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Volume Intensity Ratio</td>
                  <td className="py-2.5 text-right text-amber-400 font-bold">
                    {stockData.meta.volume_ratio ? `${stockData.meta.volume_ratio}x Normal` : "--"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Table 2: Quantitative Technical Levels */}
          <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-4 pb-2 border-b border-[#1E293B]">
              Quantitative Technical Boundaries & Indicators
            </h3>
            <table className="w-full text-xs font-mono">
              <tbody className="divide-y divide-[#1E293B]/60">
                <tr>
                  <td className="py-2.5 text-slate-400">52-Week High</td>
                  <td className="py-2.5 text-right font-bold text-white">{curr}{stockData.meta.high_52w.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">52-Week Low</td>
                  <td className="py-2.5 text-right font-bold text-white">{curr}{stockData.meta.low_52w.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">RSI (14-Period)</td>
                  <td className="py-2.5 text-right font-bold text-indigo-400">
                    {stockData.meta.latest_rsi ? `${stockData.meta.latest_rsi.toFixed(1)}` : "--"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Fast EMA (9-Day)</td>
                  <td className="py-2.5 text-right font-bold text-cyan-400">
                    {stockData.meta.latest_ema9 ? `${curr}${stockData.meta.latest_ema9.toFixed(2)}` : "--"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Trend EMA (21-Day)</td>
                  <td className="py-2.5 text-right font-bold text-pink-400">
                    {stockData.meta.latest_ema21 ? `${curr}${stockData.meta.latest_ema21.toFixed(2)}` : "--"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Data Feed Origin</td>
                  <td className="py-2.5 text-right text-slate-300">Yahoo Finance (Cleaned)</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-slate-400">Sequence Window Ready</td>
                  <td className="py-2.5 text-right text-emerald-400 font-bold">60 Sessions Formatted</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockAnalysisPage;