import React, { useState, useEffect } from 'react';
import { SlideTabs } from '@/components/ui/slide-tabs';
import { ParallaxComponent } from '@/components/ui/parallax-scrolling';
import { LstmAnimation } from '@/components/ui/lstm-animation';
import { CandlestickChart } from '@/components/ui/candlestick-chart';
import { Logo } from '@/components/ui/Logo';
import { Search, ArrowRight } from 'lucide-react';

// Internal Financial Terminal Pages & Shell
import { AppShell, type InternalNavSection } from '@/components/internal/AppShell';
import { OverviewPage } from '@/components/internal/OverviewPage';
import { StockAnalysisPage } from '@/components/internal/StockAnalysisPage';
import { LstmPredictionsPage } from '@/components/internal/LstmPredictionsPage';
import { ModelPerformancePage } from '@/components/internal/ModelPerformancePage';
import { WatchlistPage } from '@/components/internal/WatchlistPage';
import { SettingsPage } from '@/components/internal/SettingsPage';
import { AboutPage } from '@/components/internal/AboutPage';

interface StockMeta {
  ticker: string;
  company_name: string;
  currency: string;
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

interface HistoryPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  sma20?: number | null;
  sma50?: number | null;
  ema9?: number | null;
  ema21?: number | null;
  rsi14?: number | null;
  vol_sma20?: number | null;
}

interface TrajectoryPoint {
  session: string;
  date: string;
  price: number;
  lower: number;
  upper: number;
  change_pct: number;
}

interface PredictionResult {
  ticker: string;
  company_name: string;
  currency: string;
  current_close: number;
  target_price: number;
  expected_delta: number;
  expected_pct: number;
  is_bullish: boolean;
  days: number;
  trajectory: TrajectoryPoint[];
  metrics: {
    MAE: number;
    RMSE: number;
    MAPE: number;
  };
}

interface WatchlistQuote {
  ticker: string;
  latest_close: number;
  change_val: number;
  change_pct: number;
  currency: string;
}

export function App() {
  // Navigation Mode: 'landing' (Preserved Tessel-inspired Landing Page) vs 'app' (Institutional Internal Application)
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');
  const [internalSection, setInternalSection] = useState<InternalNavSection>('overview');

  // Stock State
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [searchQuery, setSearchQuery] = useState('');
  const [explorePeriod, setExplorePeriod] = useState('1y');
  const [stockData, setStockData] = useState<{ meta: StockMeta; history: HistoryPoint[] } | null>(null);
  const [loadingStock, setLoadingStock] = useState(false);

  // Prediction State
  const [forecastDays, setForecastDays] = useState<1 | 7 | 30>(7);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState(false);

  // Watchlist State
  const [watchlist, setWatchlist] = useState<WatchlistQuote[]>([]);
  const [recentStocks, setRecentStocks] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('sv_recent_stocks');
      return stored ? JSON.parse(stored) : ["AAPL", "NVDA", "MSFT", "RELIANCE.NS"];
    } catch {
      return ["AAPL", "NVDA", "MSFT", "RELIANCE.NS"];
    }
  });

  const API_BASE = "";

  // Initial Data Fetching
  useEffect(() => {
    loadStock(selectedStock, explorePeriod);
    loadWatchlist();
  }, []);

  useEffect(() => {
    loadStock(selectedStock, explorePeriod);
  }, [selectedStock, explorePeriod]);

  const recordRecentStock = (ticker: string) => {
    setRecentStocks((prev) => {
      const filtered = prev.filter((s) => s !== ticker);
      const updated = [ticker, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('sv_recent_stocks', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const loadStock = async (ticker: string, period: string) => {
    setLoadingStock(true);
    try {
      const res = await fetch(`${API_BASE}/api/stock?ticker=${ticker}&period=${period}`);
      if (res.ok) {
        const data = await res.json();
        setStockData(data);
        recordRecentStock(ticker);
      }
    } catch (e) {
      console.error("Error loading stock data", e);
    } finally {
      setLoadingStock(false);
    }
  };

  const loadWatchlist = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/watchlist`);
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data.watchlist || []);
      }
    } catch (e) {
      console.error("Error loading watchlist", e);
    }
  };

  const addTickerToWatchlist = async (ticker: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/watchlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker }),
      });
      if (res.ok) {
        await loadWatchlist();
      }
    } catch (e) {
      console.error("Error adding to watchlist", e);
    }
  };

  const removeTickerFromWatchlist = async (ticker: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/watchlist?ticker=${ticker}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await loadWatchlist();
      }
    } catch (e) {
      console.error("Error removing from watchlist", e);
    }
  };

  const handlePredict = async () => {
    setPredicting(true);
    try {
      const res = await fetch(`${API_BASE}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: selectedStock, days: forecastDays }),
      });
      if (res.ok) {
        const data = await res.json();
        setPrediction(data);
      }
    } catch (e) {
      console.error("Error running prediction", e);
    } finally {
      setPredicting(false);
    }
  };

  const getForecastChartData = () => {
    if (!prediction) return [];
    const points: any[] = [];
    if (stockData?.history) {
      stockData.history.slice(-40).forEach((h) => {
        points.push({
          date: h.date,
          open: h.open,
          high: h.high,
          low: h.low,
          close: h.close,
          volume: h.volume,
          sma20: h.sma20,
          sma50: h.sma50,
          ema9: h.ema9,
          ema21: h.ema21,
          rsi14: h.rsi14,
          vol_sma20: h.vol_sma20,
          isForecast: false,
        });
      });
    }
    let prevC = prediction.current_close;
    prediction.trajectory.forEach((t) => {
      const o = prevC;
      const c = t.price;
      const h = Math.max(t.upper, o, c);
      const l = Math.min(t.lower, o, c);
      prevC = c;
      points.push({
        date: t.date.replace(' (Est.)', ''),
        open: o,
        high: h,
        low: l,
        close: c,
        volume: stockData?.meta.latest_volume ? Math.round(stockData.meta.latest_volume * 0.9) : 4500000,
        isForecast: true,
      });
    });
    return points;
  };

  const handleLandingSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSelectedStock(searchQuery.trim().toUpperCase());
      setSearchQuery('');
      setViewMode('app');
      setInternalSection('analysis');
    }
  };

  const navigateToInternal = (section: InternalNavSection, ticker?: string) => {
    if (ticker) setSelectedStock(ticker);
    setInternalSection(section);
    setViewMode('app');
  };

  const isSavedInWatchlist = watchlist.some((w) => w.ticker === selectedStock);
  const popular = ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL", "RELIANCE.NS", "TCS.NS"];
  const curr = stockData?.meta.currency === "INR" ? "₹" : "$";

  // =========================================================================
  // RENDER INTERNAL APPLICATION SHELL (When viewMode === 'app')
  // =========================================================================
  if (viewMode === 'app') {
    return (
      <AppShell
        currentSection={internalSection}
        onNavigate={(sec) => setInternalSection(sec)}
        onReturnToLanding={() => setViewMode('landing')}
        selectedStock={selectedStock}
        onSelectStock={(t) => setSelectedStock(t)}
        watchlistCount={watchlist.length}
      >
        {internalSection === 'overview' && (
          <OverviewPage
            stockData={stockData}
            loading={loadingStock}
            selectedStock={selectedStock}
            onSelectStock={(t) => setSelectedStock(t)}
            onNavigate={(sec) => setInternalSection(sec)}
            recentStocks={recentStocks}
          />
        )}

        {internalSection === 'analysis' && (
          <StockAnalysisPage
            stockData={stockData}
            loading={loadingStock}
            period={explorePeriod}
            onPeriodChange={(p) => setExplorePeriod(p)}
            onReload={() => loadStock(selectedStock, explorePeriod)}
            onNavigateToPredict={() => {
              setInternalSection('predictions');
              handlePredict();
            }}
            isSavedInWatchlist={isSavedInWatchlist}
            onToggleWatchlist={async () => {
              if (isSavedInWatchlist) {
                await removeTickerFromWatchlist(selectedStock);
              } else {
                await addTickerToWatchlist(selectedStock);
              }
            }}
          />
        )}

        {internalSection === 'predictions' && (
          <LstmPredictionsPage
            selectedStock={selectedStock}
            onSelectStock={(t) => setSelectedStock(t)}
            forecastDays={forecastDays}
            onForecastDaysChange={(d) => setForecastDays(d)}
            onRunPredict={handlePredict}
            predicting={predicting}
            prediction={prediction}
            forecastChartData={getForecastChartData()}
          />
        )}

        {internalSection === 'performance' && (
          <ModelPerformancePage
            selectedStock={selectedStock}
            onSelectStock={(t) => setSelectedStock(t)}
            currencySymbol={curr}
          />
        )}

        {internalSection === 'watchlist' && (
          <WatchlistPage
            watchlist={watchlist}
            onAddTicker={addTickerToWatchlist}
            onRemoveTicker={removeTickerFromWatchlist}
            onSelectForAnalysis={(t) => {
              setSelectedStock(t);
              setInternalSection('analysis');
            }}
            onSelectForPrediction={(t) => {
              setSelectedStock(t);
              setInternalSection('predictions');
              handlePredict();
            }}
          />
        )}

        {internalSection === 'settings' && (
          <SettingsPage />
        )}

        {internalSection === 'about' && (
          <AboutPage />
        )}
      </AppShell>
    );
  }

  // =========================================================================
  // RENDER EXISTING CUSTOM LANDING PAGE (100% PRESERVED AS REQUIRED)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#0A0F1D] text-slate-100 flex flex-col font-sans selection:bg-[#3A4BFF] selection:text-white">
      {/* LANDING PAGE HEADER WITH SLIDETABS & TERMINAL LAUNCHER */}
      <header className="sticky top-0 z-50 bg-[#0E1626]/90 backdrop-blur-lg border-b border-slate-800/80 px-4 md:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-4">
          {/* Brand Logo & Name */}
          <div 
            onClick={() => setViewMode('landing')}
            className="flex items-center gap-3 cursor-pointer shrink-0 group"
          >
            <Logo className="w-9 h-9 transition-transform group-hover:scale-105" />
            <div>
              <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5 font-sans">
                StockVision <span className="text-[#3A4BFF]">AI</span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-slate-400 block -mt-1 uppercase">
                Deep Sequence Forecasting
              </span>
            </div>
          </div>

          {/* SlideTabs Component Navigation */}
          <div className="w-full lg:w-auto max-w-full overflow-x-auto lg:overflow-visible pb-0.5 lg:pb-0">
            <SlideTabs
              tabs={["Home", "Overview", "Stock Analysis", "Predictions", "Watchlist"]}
              selected={0}
              onSelect={(idx) => {
                if (idx === 0) setViewMode('landing');
                if (idx === 1) navigateToInternal('overview');
                if (idx === 2) navigateToInternal('analysis');
                if (idx === 3) navigateToInternal('predictions');
                if (idx === 4) navigateToInternal('watchlist');
              }}
            />
          </div>

          {/* Open Terminal Direct CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigateToInternal('overview')}
              className="whitespace-nowrap px-4 py-2 bg-[#3A4BFF] hover:bg-[#3240DB] text-white font-bold rounded-lg text-xs font-mono flex items-center gap-1.5 shadow-md shadow-[#3A4BFF]/25 transition-all"
            >
              <span>Launch Terminal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* LANDING PAGE HERO WITH GSAP PARALLAX & STOCK ANIMATION BACKGROUND */}
      <main className="flex-1">
        <ParallaxComponent title="STOCKVISION AI" />

        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Live Interactive LSTM Neural Cell Animation */}
          <section className="mb-14">
            <LstmAnimation />
          </section>

          {/* Editorial Headline & Prominent Search Card */}
          <section className="max-w-3xl mx-auto mb-16 text-center">
            <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-3 tracking-tight font-sans">
              Market Intelligence <span className="font-serif-italic font-normal text-slate-300">engineered</span> for clarity.
            </h2>
            <p className="text-sm md:text-base text-slate-400 mb-6 font-sans">
              Search any company, explore intuitive candlestick action, and generate deep sequence neural price forecasts in 3 simple steps.
            </p>

            <form
              onSubmit={handleLandingSearch}
              className="flex items-center gap-2 bg-[#121B2F] border border-slate-700/80 rounded-xl p-2 shadow-2xl focus-within:border-[#3A4BFF] transition-colors"
            >
              <Search className="w-5 h-5 text-slate-400 ml-3" />
              <input
                type="text"
                placeholder="Search symbol (e.g. AAPL, NVDA, TSLA, RELIANCE.NS, MSFT)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none outline-none px-3 text-sm text-white placeholder-slate-500 uppercase font-mono font-medium"
              />
              <button
                type="submit"
                className="bg-[#3A4BFF] hover:bg-[#3240DB] text-white font-bold text-xs uppercase px-5 py-2.5 rounded-lg transition-all shadow-md shrink-0 font-mono"
              >
                Analyze Stock
              </button>
            </form>

            {/* Popular Ticker Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="text-xs text-slate-400 font-medium">Popular:</span>
              {popular.map((sym) => (
                <button
                  key={sym}
                  onClick={() => navigateToInternal('analysis', sym)}
                  className="px-2.5 py-1 bg-[#121B2F] hover:bg-slate-800 border border-slate-800 rounded-md text-xs font-mono text-slate-300 hover:text-[#3A4BFF] transition-colors"
                >
                  {sym}
                </button>
              ))}
            </div>
          </section>

          {/* 3 Steps Section */}
          <section className="mb-16">
            <div className="text-center mb-8">
              <span className="text-xs font-mono text-[#3A4BFF] font-bold uppercase tracking-wider">How It Works</span>
              <h3 className="text-xl md:text-2xl font-bold text-white mt-1">Simple 3-Step Predictive Process</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div 
                onClick={() => navigateToInternal('overview')}
                className="p-6 rounded-xl bg-[#121B2F] border border-slate-800 hover:border-[#3A4BFF]/40 transition-all cursor-pointer group"
              >
                <span className="inline-block px-2.5 py-1 rounded bg-[#3A4BFF]/10 text-[#3A4BFF] font-mono text-xs font-bold mb-3">STEP 01</span>
                <h4 className="text-base font-bold text-white mb-2 group-hover:text-[#3A4BFF] transition-colors">Pick Any Stock</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Search thousands of stocks across global and Indian markets with real-time Yahoo Finance historical data.
                </p>
              </div>

              <div 
                onClick={() => navigateToInternal('analysis')}
                className="p-6 rounded-xl bg-[#121B2F] border border-slate-800 hover:border-[#3A4BFF]/40 transition-all cursor-pointer group"
              >
                <span className="inline-block px-2.5 py-1 rounded bg-[#3A4BFF]/10 text-[#3A4BFF] font-mono text-xs font-bold mb-3">STEP 02</span>
                <h4 className="text-base font-bold text-white mb-2 group-hover:text-[#3A4BFF] transition-colors">Explore Market Trends</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Inspect clean candlestick charts, 20/50-day moving averages, EMA 9/21, RSI 14, and volume profiles.
                </p>
              </div>

              <div 
                onClick={() => navigateToInternal('predictions')}
                className="p-6 rounded-xl bg-[#121B2F] border border-slate-800 hover:border-[#3A4BFF]/40 transition-all cursor-pointer group"
              >
                <span className="inline-block px-2.5 py-1 rounded bg-[#3A4BFF]/10 text-[#3A4BFF] font-mono text-xs font-bold mb-3">STEP 03</span>
                <h4 className="text-base font-bold text-white mb-2 group-hover:text-[#3A4BFF] transition-colors">Generate AI Forecast</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Choose 1, 7, or 30 trading sessions and run our 4-layer stacked LSTM network to project price targets.
                </p>
              </div>
            </div>
          </section>

          {/* Featured Live Candlestick & Volume Action */}
          {stockData && (
            <section className="mb-16">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                    Featured Stock · Market Action
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-white mt-1">
                    {stockData.meta.company_name} ({stockData.meta.ticker}) Candlestick Analysis
                  </h3>
                </div>
                <button
                  onClick={() => navigateToInternal('analysis', stockData.meta.ticker)}
                  className="px-4 py-2 rounded-lg bg-[#3A4BFF]/10 border border-[#3A4BFF]/30 text-[#3A4BFF] hover:bg-[#3A4BFF] hover:text-white font-mono text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <span>Open Full Terminal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <CandlestickChart
                data={stockData.history}
                currencySymbol={curr}
                ticker={stockData.meta.ticker}
                title="Daily OHLC Candlesticks & Volume Subplot"
                height={460}
                showVolume={true}
                showSMA={true}
                showEMA={true}
                showRSI={true}
              />
            </section>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-[#0E1626] py-6 px-6 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Logo className="w-5 h-5" />
          <span className="font-mono font-bold text-slate-300">StockVision AI · Unified Institutional Financial Analytics</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-600">
          ⚠️ Financial Disclaimer: Educational and quantitative analysis tool. Not financial advice.
        </p>
      </footer>
    </div>
  );
}

export default App;