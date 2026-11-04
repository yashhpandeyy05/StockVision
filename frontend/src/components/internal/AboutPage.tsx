import React from 'react';
import { Info, ShieldAlert, Cpu, Database, CheckCircle, AlertTriangle, FileText, Download } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* HEADER */}
      <div className="pb-4 border-b border-[#1E293B]">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded bg-[#3A4BFF]/10 border border-[#3A4BFF]/25 text-[10px] font-mono font-bold text-[#3A4BFF] uppercase">
            Technical Documentation
          </span>
          <span className="text-xs font-mono text-slate-500">System Architecture & Disclosures</span>
        </div>
        <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
          About StockVision AI
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Comprehensive overview of platform design, neural sequential model, data pipelines, and quantitative disclosures.
        </p>
      </div>

      {/* WHITE PAPER PDF DOWNLOAD BANNER */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-[#121B2F] to-[#1E293B] border border-[#3A4BFF]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-[#3A4BFF]/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#3A4BFF]/20 border border-[#3A4BFF]/40 flex items-center justify-center text-[#3A4BFF] shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              LSTM Architecture &amp; Backend Technical Whitepaper
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#3A4BFF] text-white">PDF (3 Pages)</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive publication covering mathematical gating, sliding windows, anti-leakage scaling, and autoregressive rollout.
            </p>
          </div>
        </div>
        <a
          href="/whitepaper.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 shadow-md shadow-[#3A4BFF]/20"
        >
          <Download className="w-4 h-4" />
          <span>Open / Download PDF</span>
        </a>
      </div>

      <div className="space-y-5 text-xs text-slate-300 leading-relaxed font-sans">
        {/* Section 1: Project Overview */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2 font-mono">
            <Info className="w-4 h-4 text-[#3A4BFF]" /> 1. Project Overview & Architecture
          </h3>
          <p className="text-slate-400">
            StockVision AI is an institutional-grade stock exploration and predictive analytics platform. It unifies a high-performance Python FastAPI backend—powered by Keras 3 with the PyTorch execution engine—with a responsive React and TypeScript frontend. The system eliminates fragmented servers by hosting both technical analysis APIs and user interfaces on a single unified port.
          </p>
        </div>

        {/* Section 2: Technologies Used */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2 font-mono">
            <Cpu className="w-4 h-4 text-[#3A4BFF]" /> 2. Complete Technology Stack
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div className="p-3 rounded-lg bg-[#111B2E] border border-[#1E293B]">
              <span className="text-slate-500 text-[10px] uppercase block">Deep Learning Engine</span>
              <strong className="text-white text-xs">Keras 3 + PyTorch Runtime</strong>
              <p className="text-[11px] text-slate-400 mt-1">Dedicated 4-layer stacked LSTM network with EarlyStopping regularization.</p>
            </div>
            <div className="p-3 rounded-lg bg-[#111B2E] border border-[#1E293B]">
              <span className="text-slate-500 text-[10px] uppercase block">Market Data Pipeline</span>
              <strong className="text-white text-xs">Yahoo Finance (yfinance API)</strong>
              <p className="text-[11px] text-slate-400 mt-1">Automated fetching of historical OHLCV, moving averages, and 52W ranges.</p>
            </div>
            <div className="p-3 rounded-lg bg-[#111B2E] border border-[#1E293B]">
              <span className="text-slate-500 text-[10px] uppercase block">Backend Server</span>
              <strong className="text-white text-xs">Python FastAPI & Uvicorn</strong>
              <p className="text-[11px] text-slate-400 mt-1">Asynchronous REST endpoints serving predictions, quotes, and static assets.</p>
            </div>
            <div className="p-3 rounded-lg bg-[#111B2E] border border-[#1E293B]">
              <span className="text-slate-500 text-[10px] uppercase block">Frontend Architecture</span>
              <strong className="text-white text-xs">React 19, TypeScript & Tailwind CSS</strong>
              <p className="text-[11px] text-slate-400 mt-1">Custom interactive canvas candlestick charts, EMA/RSI indicators, and responsive UI shell.</p>
            </div>
          </div>
        </div>

        {/* Section 3: Explanation of LSTM */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2 font-mono">
            <Database className="w-4 h-4 text-[#3A4BFF]" /> 3. Why Long Short-Term Memory (LSTM)?
          </h3>
          <p className="text-slate-400 mb-3">
            Standard recurrent neural networks (RNNs) suffer from the vanishing gradient problem when processing long sequences, losing information beyond 5-10 time steps. LSTMs solve this through a specialized constant error carousel (Cell State) regulated by three multiplicative gating mechanisms:
          </p>
          <ul className="space-y-2 pl-2">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
              <span><strong className="text-white font-mono">Forget Gate (ft):</strong> Uses a sigmoid non-linearity to identify and discard irrelevant historical market volatility and transitory noise.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span><strong className="text-white font-mono">Input Gate (it &amp; candidate Ct):</strong> Evaluates incoming trading session features (closing prices, volume shifts) to decide what new momentum information to commit to memory.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
              <span><strong className="text-white font-mono">Cell State Update (Ct):</strong> Combines filtered past state with candidate memory via element-wise addition, preserving multi-month temporal context across 60 sequential trading sessions.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
              <span><strong className="text-white font-mono">Output Gate (ot &amp; ht):</strong> Emits filtered hidden activations into dense linear projection heads to calculate forward closing price trajectories.</span>
            </li>
          </ul>
        </div>

        {/* Section 4: Data Source & Preprocessing */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2 font-mono">
            <CheckCircle className="w-4 h-4 text-emerald-400" /> 4. Data Source & Preprocessing Rigor
          </h3>
          <p className="text-slate-400">
            All price feeds originate from Yahoo Finance via the official <code className="text-slate-200 bg-slate-800 px-1 py-0.5 rounded">yfinance</code> connector. To prevent data leakage, normalization parameters are fitted exclusively on chronological training splits (the initial 80% of data) and then used to transform out-of-sample holdout test sets and live windows.
          </p>
        </div>

        {/* Section 5: Model Limitations */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2 font-mono">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> 5. Known Model Limitations
          </h3>
          <ul className="space-y-1.5 text-slate-400 pl-2">
            <li>• <strong>Macroeconomic Events:</strong> Neural models extrapolate sequential statistical patterns but cannot predict unforeseen geopolitical crises, interest rate shocks, or central bank policy surprises.</li>
            <li>• <strong>Autoregressive Compounding:</strong> As prediction horizon extends from 1 session to 30 sessions, uncertainties accumulate recursively, reflected by the widening 95% confidence bands.</li>
            <li>• <strong>Corporate Actions:</strong> Major stock splits, spin-offs, or accounting restructurings can introduce non-stationary discontinuities into historical time series.</li>
          </ul>
        </div>

        {/* Section 6: Financial Disclaimer */}
        <div className="p-5 rounded-xl bg-[#121B2F] border border-amber-500/30">
          <div className="flex items-center gap-2 text-amber-400 font-bold mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span className="uppercase tracking-wider font-mono text-xs">Official Regulatory & Financial Disclaimer</span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">
            StockVision AI is an educational, research, and algorithmic demonstration tool. None of the price projections, directional labels, technical indicators, or statistics generated by this platform constitute financial advice, investment recommendations, or endorsements to buy or sell securities. Financial markets carry substantial risk of capital loss. Historical price trends and neural network projections are computational estimations that do not guarantee future performance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;