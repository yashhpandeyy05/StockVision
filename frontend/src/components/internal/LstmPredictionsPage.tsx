import React from 'react';
import { CandlestickChart } from '@/components/ui/candlestick-chart';
import { Cpu, TrendingUp, TrendingDown } from 'lucide-react';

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

interface LstmPredictionsPageProps {
  selectedStock: string;
  onSelectStock: (ticker: string) => void;
  forecastDays: 1 | 7 | 30;
  onForecastDaysChange: (days: 1 | 7 | 30) => void;
  onRunPredict: () => void;
  predicting: boolean;
  prediction: PredictionResult | null;
  forecastChartData: any[];
}

export const LstmPredictionsPage: React.FC<LstmPredictionsPageProps> = ({
  selectedStock,
  onSelectStock,
  forecastDays,
  onForecastDaysChange,
  onRunPredict,
  predicting,
  prediction,
  forecastChartData,
}) => {
  const popular = ["AAPL", "NVDA", "TSLA", "MSFT", "GOOGL", "RELIANCE.NS"];
  const curr = prediction?.currency === "INR" ? "₹" : "$";

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="pb-4 border-b border-[#1E293B]">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded bg-[#3A4BFF]/10 border border-[#3A4BFF]/25 text-[10px] font-mono font-bold text-[#3A4BFF] uppercase">
            Deep Sequential Forecaster
          </span>
          <span className="text-xs font-mono text-slate-500">4-Layer Stacked LSTM Network</span>
        </div>
        <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
          LSTM Price Predictions
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Generates forward price trajectories using an autoregressive Long Short-Term Memory neural network trained on 60-day historical sequence memory.
        </p>
      </div>

      {/* 3-STEP INTUITIVE SELECTION FORM */}
      <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          {/* Step 1: Stock Symbol */}
          <div className="lg:col-span-5">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Step 1 · Stock Symbol
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={selectedStock}
                onChange={(e) => onSelectStock(e.target.value.toUpperCase())}
                placeholder="SYMBOL..."
                className="w-full bg-[#111B2E] border border-[#1E293B] focus:border-[#3A4BFF] rounded-lg px-3.5 py-2 text-sm font-mono text-white uppercase outline-none"
              />
            </div>
            {/* Quick Pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto">
              <span className="text-[10px] font-mono text-slate-500">Quick:</span>
              {popular.map((sym) => (
                <button
                  key={sym}
                  onClick={() => onSelectStock(sym)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                    selectedStock === sym
                      ? 'bg-[#3A4BFF] text-white font-bold'
                      : 'bg-[#111B2E] text-slate-400 hover:text-white border border-[#1E293B]'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Prediction Horizon */}
          <div className="lg:col-span-4">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Step 2 · Forecast Horizon
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-[#111B2E] p-1 rounded-lg border border-[#1E293B]">
              {([1, 7, 30] as (1 | 7 | 30)[]).map((d) => (
                <button
                  key={d}
                  onClick={() => onForecastDaysChange(d)}
                  className={`py-2 rounded text-xs font-mono font-bold transition-all text-center ${
                    forecastDays === d
                      ? 'bg-[#3A4BFF] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {d} {d === 1 ? 'Session' : 'Sessions'}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Run Predict Action */}
          <div className="lg:col-span-3">
            <button
              onClick={onRunPredict}
              disabled={predicting}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                predicting
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                  : 'bg-[#3A4BFF] hover:bg-[#3240DB] text-white shadow-[#3A4BFF]/25'
              }`}
            >
              {predicting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Computing LSTM...</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4" />
                  <span>Generate Prediction</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* RESULTS DISPLAY */}
      {predicting ? (
        <div className="p-12 text-center rounded-xl bg-[#0D1424] border border-[#1E293B] space-y-4">
          <div className="w-10 h-10 border-3 border-[#3A4BFF] border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="text-base font-bold text-white font-mono">
            Executing TensorFlow/Keras LSTM Inference Pipeline
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Extracting 60-day feature sequences, scaling via anti-leakage MinMax normalizer, and generating autoregressive recursive forward rollout for {selectedStock}...
          </p>
        </div>
      ) : prediction ? (
        <div className="space-y-6">
          {/* 3 Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Target Price Card */}
            <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>PREDICTED TARGET PRICE</span>
                <span className="text-[#3A4BFF] font-bold">HORIZON: {prediction.days}D</span>
              </div>
              <div className="text-3xl font-extrabold font-mono text-white mt-1.5">
                {curr}{prediction.target_price.toFixed(2)}
              </div>
              <div className="text-xs text-slate-500 font-mono mt-2">
                Last Close: {curr}{prediction.current_close.toFixed(2)}
              </div>
            </div>

            {/* Estimated Movement Card */}
            <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>EXPECTED PRICE DRIFT</span>
                <span className={prediction.is_bullish ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                  {prediction.is_bullish ? "▲ BULLISH" : "▼ BEARISH"}
                </span>
              </div>
              <div className={`text-3xl font-extrabold font-mono mt-1.5 ${
                prediction.is_bullish ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {prediction.expected_delta >= 0 ? '+' : ''}{prediction.expected_delta.toFixed(2)} ({prediction.expected_pct >= 0 ? '+' : ''}{prediction.expected_pct.toFixed(2)}%)
              </div>
              <div className="text-xs text-slate-400 font-mono mt-2 flex items-center gap-1.5">
                {prediction.is_bullish ? (
                  <>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Upward momentum projected by memory state</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                    <span>Downward correction projected by memory state</span>
                  </>
                )}
              </div>
            </div>

            {/* Model Confidence & Test Accuracy */}
            <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>OUT-OF-SAMPLE TEST RMSE</span>
                <span className="text-purple-400 font-bold">ACCURACY</span>
              </div>
              <div className="text-3xl font-extrabold font-mono text-white mt-1.5">
                {curr}{prediction.metrics.RMSE.toFixed(2)}
              </div>
              <div className="text-xs text-slate-400 font-mono mt-2 flex items-center justify-between">
                <span>Test MAPE: <strong className="text-emerald-400">{prediction.metrics.MAPE.toFixed(2)}%</strong></span>
                <span>MAE: <strong className="text-slate-300">{curr}{prediction.metrics.MAE.toFixed(2)}</strong></span>
              </div>
            </div>
          </div>

          {/* COMBINED FORECAST CANDLESTICK & VOLUME CHART */}
          {forecastChartData && forecastChartData.length > 0 && (
            <div>
              <CandlestickChart
                data={forecastChartData}
                currencySymbol={curr}
                ticker={prediction.ticker}
                title={`${prediction.days}-Day LSTM Forecast vs. Historical Candlesticks`}
                height={500}
                showVolume={true}
                showSMA={false}
                showEMA={true}
                showRSI={true}
              />
            </div>
          )}

          {/* AUTOREGRESSIVE FORECAST TABLE */}
          <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#1E293B]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                {prediction.ticker} Autoregressive Projection Rollout ({prediction.days} Sessions)
              </h3>
              <span className="text-[11px] font-mono text-slate-500">
                Confidence Interval: 95% (2σ Gaussian Band)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#1E293B] text-slate-400">
                    <th className="py-2.5 px-3">Session</th>
                    <th className="py-2.5 px-3">Estimated Date</th>
                    <th className="py-2.5 px-3">Forecast Close</th>
                    <th className="py-2.5 px-3">Cumulative Drift</th>
                    <th className="py-2.5 px-3">95% Confidence Band</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/60">
                  {prediction.trajectory.map((pt, i) => (
                    <tr key={i} className="hover:bg-[#111B2E]">
                      <td className="py-2.5 px-3 text-slate-300 font-semibold">{pt.session}</td>
                      <td className="py-2.5 px-3 text-slate-400">{pt.date}</td>
                      <td className="py-2.5 px-3 font-bold text-[#3A4BFF]">{curr}{pt.price.toFixed(2)}</td>
                      <td className={`py-2.5 px-3 font-bold ${
                        pt.change_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {pt.change_pct >= 0 ? '+' : ''}{pt.change_pct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        [{curr}{pt.lower.toFixed(2)} — {curr}{pt.upper.toFixed(2)}]
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <div className="w-12 h-12 rounded-xl bg-[#3A4BFF]/10 text-[#3A4BFF] flex items-center justify-center mx-auto mb-3">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-mono">Ready to Forecast {selectedStock}</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-4">
            Select your desired time horizon (1, 7, or 30 sessions) and click "Generate Prediction" to compute forward price projections with the trained LSTM network.
          </p>
          <button
            onClick={onRunPredict}
            className="px-6 py-2.5 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg transition-all shadow-md shadow-[#3A4BFF]/20"
          >
            Predict {selectedStock} Now
          </button>
        </div>
      )}
    </div>
  );
};

export default LstmPredictionsPage;