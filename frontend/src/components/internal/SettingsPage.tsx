import React, { useState } from 'react';
import { Check, Server, Bell, Sliders, RefreshCw } from 'lucide-react';

interface SettingsPageProps {
  onSettingsSaved?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onSettingsSaved }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('sv_theme') || 'dark');
  const [market, setMarket] = useState(() => localStorage.getItem('sv_market') || 'us');
  const [horizon, setHorizon] = useState<number>(() => Number(localStorage.getItem('sv_horizon')) || 7);
  const [refreshInterval, setRefreshInterval] = useState(() => localStorage.getItem('sv_refresh') || 'manual');
  const [savedNotification, setSavedNotification] = useState(false);

  const handleSave = () => {
    localStorage.setItem('sv_theme', theme);
    localStorage.setItem('sv_market', market);
    localStorage.setItem('sv_horizon', String(horizon));
    localStorage.setItem('sv_refresh', refreshInterval);
    setSavedNotification(true);
    onSettingsSaved?.();
    setTimeout(() => setSavedNotification(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* HEADER */}
      <div className="pb-4 border-b border-[#1E293B]">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded bg-[#3A4BFF]/10 border border-[#3A4BFF]/25 text-[10px] font-mono font-bold text-[#3A4BFF] uppercase">
            User Preferences
          </span>
          <span className="text-xs font-mono text-slate-500">Terminal Configuration</span>
        </div>
        <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
          Platform Settings
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configure preferred market feeds, neural forecast defaults, and visual styling.
        </p>
      </div>

      {savedNotification && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4" />
          <span>Platform preferences saved to local persistent storage.</span>
        </div>
      )}

      <div className="space-y-5">
        {/* Preference 1: Preferred Theme */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#3A4BFF]" /> Preferred Terminal Theme
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Choose visual appearance calibrated for high readability and reduced eye strain.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'dark', label: 'Dark Institutional', desc: 'Sleek dark blue & obsidian' },
              { id: 'midnight', label: 'Midnight Cyan', desc: 'Deep black with neon blue' },
              { id: 'contrast', label: 'High Contrast', desc: 'Monochrome with sharp edges' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  theme === t.id
                    ? 'bg-[#121B2F] border-[#3A4BFF] shadow-sm shadow-[#3A4BFF]/20'
                    : 'bg-[#111B2E] border-[#1E293B] hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white font-mono flex items-center justify-between">
                  <span>{t.label}</span>
                  {theme === t.id && <Check className="w-3.5 h-3.5 text-[#3A4BFF]" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Preference 2: Default Stock Market */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <Server className="w-4 h-4 text-[#3A4BFF]" /> Default Stock Market Exchange
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Primary exchange for default search autocompletion and popular ticker pills.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'us', label: 'United States (NYSE & NASDAQ)', sample: 'AAPL, NVDA, TSLA, MSFT, GOOGL' },
              { id: 'in', label: 'India (National Stock Exchange - NSE)', sample: 'RELIANCE.NS, TCS.NS, INFY.NS' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMarket(m.id)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  market === m.id
                    ? 'bg-[#121B2F] border-[#3A4BFF] shadow-sm'
                    : 'bg-[#111B2E] border-[#1E293B] hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white font-mono flex items-center justify-between">
                  <span>{m.label}</span>
                  {market === m.id && <Check className="w-3.5 h-3.5 text-[#3A4BFF]" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 font-mono">Sample: {m.sample}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Preference 3: Default Prediction Duration */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#3A4BFF]" /> Default Prediction Horizon
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Standard forward rollout duration when launching the LSTM prediction engine.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { days: 1, label: '1 Session', sub: 'Next Day Close' },
              { days: 7, label: '7 Sessions', sub: 'Weekly Swing' },
              { days: 30, label: '30 Sessions', sub: 'Monthly Horizon' },
            ].map((h) => (
              <button
                key={h.days}
                onClick={() => setHorizon(h.days)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  horizon === h.days
                    ? 'bg-[#121B2F] border-[#3A4BFF] shadow-sm'
                    : 'bg-[#111B2E] border-[#1E293B] hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white font-mono flex items-center justify-between">
                  <span>{h.label}</span>
                  {horizon === h.days && <Check className="w-3.5 h-3.5 text-[#3A4BFF]" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{h.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Preference 4: Auto-Refresh Interval */}
        <div className="p-5 rounded-xl bg-[#0D1424] border border-[#1E293B]">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#3A4BFF]" /> Market Quote Auto-Refresh
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Periodic background polling frequency for live watchlist and ticker quotes.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'manual', label: 'Manual Only', desc: 'On demand refresh' },
              { id: '30s', label: 'Every 30s', desc: 'Active trading mode' },
              { id: '60s', label: 'Every 60s', desc: 'Moderate bandwidth' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setRefreshInterval(r.id)}
                className={`p-3.5 rounded-lg border text-left transition-all ${
                  refreshInterval === r.id
                    ? 'bg-[#121B2F] border-[#3A4BFF] shadow-sm'
                    : 'bg-[#111B2E] border-[#1E293B] hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white font-mono flex items-center justify-between">
                  <span>{r.label}</span>
                  {refreshInterval === r.id && <Check className="w-3.5 h-3.5 text-[#3A4BFF]" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{r.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-[#3A4BFF] hover:bg-[#3240DB] text-white text-xs font-mono font-bold rounded-lg transition-all shadow-md shadow-[#3A4BFF]/20"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;