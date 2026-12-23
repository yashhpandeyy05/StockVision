import React, { useState } from 'react';
import { Bookmark, TrendingUp, Cpu, Trash2, Plus } from 'lucide-react';

interface WatchlistQuote {
  ticker: string;
  company_name?: string;
  latest_close: number;
  change_val: number;
  change_pct: number;
  currency: string;
}

interface WatchlistPageProps {
  watchlist: WatchlistQuote[];
  onAddTicker: (ticker: string) => Promise<void>;
  onRemoveTicker: (ticker: string) => Promise<void>;
  onSelectForAnalysis: (ticker: string) => void;
  onSelectForPrediction: (ticker: string) => void;
}

export const WatchlistPage: React.FC<WatchlistPageProps> = ({
  watchlist,
  onAddTicker,
  onRemoveTicker,
  onSelectForAnalysis,
  onSelectForPrediction,
}) => {
  const [newTickerInput, setNewTickerInput] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTickerInput.trim()) {
      setAdding(true);
      await onAddTicker(newTickerInput.trim().toUpperCase());
      setNewTickerInput('');
      setAdding(false);
    }
  };

  const suggestions = ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL", "RELIANCE.NS", "TCS.NS", "INFY.NS"];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1E293B]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[10px] font-mono font-bold text-amber-400 uppercase">
              Portfolio Watchlist
            </span>
            <span className="text-xs font-mono text-slate-500">{watchlist.length} Tickers Tracked</span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            My Saved Watchlist
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Persistent portfolio watchlist backed by server JSON storage. Real-time quote synchronization.
          </p>
        </div>

        {/* Add Ticker Form */}
        <form onSubmit={handleAdd} className="flex items-center gap-2 max-w-sm w-full">
          <input
            type="text"
            placeholder="ADD SYMBOL (e.g. NVDA)..."
            value={newTickerInput}
            onChange={(e) => setNewTickerInput(e.target.value.toUpperCase())}
            className="w-full bg-[#111B2E] border border-[#1E293B] focus:border-[#3A4BFF] rounded-lg px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 uppercase outline-none"
          />
          <button
            type="submit"
            disabled={adding}
            className="px-4 py-2 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg flex items-center gap-1.5 shrink-0 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{adding ? "Adding..." : "Add"}</span>
          </button>
        </form>
      </div>

      {/* QUICK SUGGESTIONS STRIP */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
        <span className="text-slate-500 shrink-0">Quick Add:</span>
        {suggestions.map((sym) => {
          const isAdded = watchlist.some((w) => w.ticker === sym);
          return (
            <button
              key={sym}
              disabled={isAdded}
              onClick={() => onAddTicker(sym)}
              className={`px-2.5 py-1 rounded border transition-all ${
                isAdded
                  ? 'bg-[#0D1424] border-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-[#111B2E] border-[#1E293B] text-slate-300 hover:text-white hover:border-[#3A4BFF]/50'
              }`}
            >
              {isAdded ? `✓ ${sym}` : `+ ${sym}`}
            </button>
          );
        })}
      </div>

      {/* WATCHLIST DATA TABLE */}
      {watchlist.length > 0 ? (
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1E293B] text-slate-400">
                  <th className="py-3 px-4">Symbol</th>
                  <th className="py-3 px-4">Currency</th>
                  <th className="py-3 px-4">Latest Close</th>
                  <th className="py-3 px-4">Daily Change</th>
                  <th className="py-3 px-4">Trend</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/60">
                {watchlist.map((item) => {
                  const curr = item.currency === "INR" ? "₹" : "$";
                  const isPositive = item.change_val >= 0;
                  return (
                    <tr key={item.ticker} className="hover:bg-[#111B2E] transition-colors">
                      {/* Symbol */}
                      <td className="py-3 px-4 font-bold text-white text-sm">
                        {item.ticker}
                      </td>

                      {/* Currency */}
                      <td className="py-3 px-4 text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-[#111B2E] text-[10px]">
                          {item.currency}
                        </span>
                      </td>

                      {/* Latest Close */}
                      <td className="py-3 px-4 font-bold text-white">
                        {item.latest_close ? `${curr}${item.latest_close.toFixed(2)}` : "--"}
                      </td>

                      {/* Daily Change */}
                      <td className="py-3 px-4 font-semibold">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs ${
                          isPositive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {isPositive ? '+' : ''}{item.change_val.toFixed(2)} ({isPositive ? '+' : ''}{item.change_pct.toFixed(2)}%)
                        </span>
                      </td>

                      {/* Trend Status */}
                      <td className="py-3 px-4 text-xs">
                        {isPositive ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5" /> Bullish
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 rotate-180" /> Pullback
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onSelectForAnalysis(item.ticker)}
                            className="px-2.5 py-1 bg-[#111B2E] hover:bg-[#1E293B] border border-[#1E293B] hover:border-slate-600 text-slate-200 rounded text-xs font-semibold flex items-center gap-1"
                          >
                            <TrendingUp className="w-3 h-3 text-[#3A4BFF]" />
                            <span>Analyze</span>
                          </button>

                          <button
                            onClick={() => onSelectForPrediction(item.ticker)}
                            className="px-2.5 py-1 bg-[#3A4BFF] hover:bg-[#3240DB] text-white rounded text-xs font-bold flex items-center gap-1 shadow-sm"
                          >
                            <Cpu className="w-3 h-3" />
                            <span>Predict</span>
                          </button>

                          <button
                            onClick={() => onRemoveTicker(item.ticker)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                            title="Remove from Watchlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Empty Watchlist */
        <div className="p-12 text-center rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <Bookmark className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white font-mono">Your Watchlist is Empty</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            Search any stock or click the suggestions above to save companies for rapid technical exploration and AI predictions.
          </p>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;