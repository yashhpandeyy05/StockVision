import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Cpu, 
  Gauge, 
  Bookmark, 
  Settings, 
  Info, 
  Search, 
  ArrowLeft, 
  Menu, 
  X,
  ExternalLink
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export type InternalNavSection = 
  | 'overview' 
  | 'analysis' 
  | 'predictions' 
  | 'performance' 
  | 'watchlist' 
  | 'settings' 
  | 'about';

interface AppShellProps {
  currentSection: InternalNavSection;
  onNavigate: (section: InternalNavSection) => void;
  onReturnToLanding: () => void;
  selectedStock: string;
  onSelectStock: (ticker: string) => void;
  watchlistCount: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentSection,
  onNavigate,
  onReturnToLanding,
  selectedStock,
  onSelectStock,
  watchlistCount,
  children
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const navItems = [
    { id: 'overview' as InternalNavSection, label: 'Overview', icon: LayoutDashboard },
    { id: 'analysis' as InternalNavSection, label: 'Stock Analysis', icon: TrendingUp },
    { id: 'predictions' as InternalNavSection, label: 'LSTM Predictions', icon: Cpu, badge: 'AI' },
    { id: 'performance' as InternalNavSection, label: 'Model Performance', icon: Gauge },
    { id: 'watchlist' as InternalNavSection, label: 'Watchlist', icon: Bookmark, count: watchlistCount },
    { id: 'settings' as InternalNavSection, label: 'Settings', icon: Settings },
    { id: 'about' as InternalNavSection, label: 'About', icon: Info },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSelectStock(searchInput.trim().toUpperCase());
      setSearchInput('');
      if (currentSection === 'overview' || currentSection === 'about' || currentSection === 'settings') {
        onNavigate('analysis');
      }
    }
  };

  const currentLabel = navItems.find(item => item.id === currentSection)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#070B14] text-[#E2E8F0] flex flex-col font-sans selection:bg-[#3A4BFF] selection:text-white">
      {/* TOP HEADER BAR */}
      <header className="sticky top-0 z-40 bg-[#0A0F1D]/95 backdrop-blur-md border-b border-[#1E293B] px-4 md:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Breadcrumb */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg bg-[#111B2E] border border-[#1E293B] text-slate-400 hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2">
            <div 
              onClick={onReturnToLanding}
              className="flex items-center gap-2 cursor-pointer group"
              title="Return to Landing Page"
            >
              <Logo className="w-6 h-6 transition-transform group-hover:scale-105" />
              <span className="text-xs font-mono font-bold tracking-wider text-slate-400 group-hover:text-white hidden sm:inline">
                STOCKVISION
              </span>
            </div>
            <span className="text-slate-600 hidden sm:inline">/</span>
            <span className="text-xs font-mono font-bold uppercase text-[#3A4BFF] bg-[#3A4BFF]/10 px-2 py-0.5 rounded border border-[#3A4BFF]/20">
              {currentLabel}
            </span>
            {selectedStock && (
              <>
                <span className="text-slate-600">/</span>
                <span className="text-xs font-mono font-bold text-white bg-[#121B2F] px-2 py-0.5 rounded border border-[#1E293B]">
                  {selectedStock}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Center: Global Quick Search */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center max-w-sm w-full relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search symbol (e.g. AAPL, NVDA, RELIANCE.NS)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
            className="w-full bg-[#111B2E] border border-[#1E293B] focus:border-[#3A4BFF] rounded-lg pl-9 pr-14 py-1.5 text-xs font-mono text-white placeholder-slate-500 outline-none transition-colors"
          />
          <button 
            type="submit" 
            className="absolute right-1.5 px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400 hover:text-white"
          >
            GO
          </button>
        </form>

        {/* Right: Return Link & Feed Status */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded bg-[#111B2E] border border-[#1E293B] text-[11px] font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">DATA:</span>
            <span className="text-slate-200 font-semibold">YAHOO FINANCE</span>
          </div>

          <button
            onClick={onReturnToLanding}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111B2E] hover:bg-[#1A2640] border border-[#1E293B] hover:border-[#3A4BFF]/40 text-xs font-mono font-medium text-slate-300 hover:text-white transition-all shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Landing Page</span>
          </button>
        </div>
      </header>

      {/* BODY SHELL: SIDEBAR + CONTENT */}
      <div className="flex-1 flex overflow-hidden">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden md:flex flex-col w-60 shrink-0 bg-[#0A0F1D] border-r border-[#1E293B] justify-between">
          <div>
            {/* Sidebar Brand Header */}
            <div className="p-4 border-b border-[#1E293B]/70 flex items-center justify-between">
              <div 
                className="flex items-center gap-2.5 cursor-pointer group"
                onClick={onReturnToLanding}
              >
                <Logo className="w-8 h-8 transition-transform group-hover:scale-105" />
                <div>
                  <h1 className="text-sm font-bold text-white tracking-tight leading-none">
                    StockVision <span className="text-[#3A4BFF]">AI</span>
                  </h1>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    Terminal v2.4
                  </span>
                </div>
              </div>
            </div>

            {/* Return to Landing Hero Pill */}
            <div className="px-3 pt-3">
              <button
                onClick={onReturnToLanding}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#111B2E] hover:bg-[#17233D] border border-[#1E293B] text-slate-400 hover:text-slate-200 text-xs font-mono transition-all group"
              >
                <span className="flex items-center gap-2">
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#3A4BFF] transition-colors" />
                  <span>Main Landing Page</span>
                </span>
                <ExternalLink className="w-3 h-3 text-slate-600" />
              </button>
            </div>

            {/* Navigation List */}
            <nav className="p-3 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                Platform Navigation
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-[#3A4BFF] text-white font-semibold shadow-md shadow-[#3A4BFF]/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-[#111B2E]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#3A4BFF]/15 text-[#3A4BFF]'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {item.count !== undefined && item.count > 0 && (
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar System Status Footer */}
          <div className="p-3 border-t border-[#1E293B]/70 bg-[#080D1A]/50 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500">Active Stock:</span>
              <span className="text-[#3A4BFF] font-bold">{selectedStock}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500">Architecture:</span>
              <span className="text-slate-300">LSTM (4-Layer)</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500">Model Runtime:</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> PyTorch / Online
              </span>
            </div>
          </div>
        </aside>

        {/* MOBILE DRAWER OVERLAY */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden bg-black/60 backdrop-blur-sm">
            <div className="w-64 bg-[#0A0F1D] border-r border-[#1E293B] h-full flex flex-col justify-between p-4 shadow-2xl">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
                  <div className="flex items-center gap-2.5">
                    <Logo className="w-6 h-6" />
                    <span className="font-bold text-sm text-white">StockVision AI</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="pt-3">
                  <button
                    onClick={() => {
                      onReturnToLanding();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[#111B2E] border border-[#1E293B] text-slate-300 text-xs font-mono mb-3"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#3A4BFF]" />
                    <span>Back to Landing Page</span>
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium ${
                          isActive
                            ? 'bg-[#3A4BFF] text-white font-semibold'
                            : 'text-slate-400 hover:bg-[#111B2E]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] bg-white/20 text-white font-mono">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-[#1E293B] text-xs font-mono text-slate-500">
                Active Stock: <strong className="text-white">{selectedStock}</strong>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT WORKSPACE */}
        <main className="flex-1 overflow-y-auto bg-[#070B14] p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;