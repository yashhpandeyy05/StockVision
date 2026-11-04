import React, { useState, useRef, useEffect, useMemo } from 'react';

export interface CandleDataPoint {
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
  isForecast?: boolean;
}

interface CandlestickChartProps {
  data: CandleDataPoint[];
  currencySymbol?: string;
  ticker?: string;
  title?: string;
  height?: number;
  showVolume?: boolean;
  showSMA?: boolean;
  showEMA?: boolean;
  showRSI?: boolean;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  data,
  currencySymbol = "$",
  ticker = "",
  title = "Candlestick, Volume & Indicator Analysis",
  height = 540,
  showVolume = true,
  showSMA = true,
  showEMA = true,
  showRSI = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [chartMode, setChartMode] = useState<'candlestick' | 'line'>('candlestick');
  const [displayCount, setDisplayCount] = useState<number>(60);
  const [toggleSMA, setToggleSMA] = useState<boolean>(showSMA);
  const [toggleEMA, setToggleEMA] = useState<boolean>(showEMA);
  const [toggleVolume, setToggleVolume] = useState<boolean>(showVolume);
  const [toggleRSI, setToggleRSI] = useState<boolean>(showRSI);

  // Compute full indicators array with robust client-side fallback
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const result: CandleDataPoint[] = [];

    // Helper: Compute EMA array
    const calcEMA = (period: number): (number | null)[] => {
      const k = 2 / (period + 1);
      const emaArr: (number | null)[] = [];
      let prevEMA: number | null = null;

      data.forEach((d, i) => {
        if (i < period - 1) {
          emaArr.push(null);
        } else if (i === period - 1) {
          // initial SMA
          const sum = data.slice(0, period).reduce((acc, curr) => acc + curr.close, 0);
          prevEMA = sum / period;
          emaArr.push(prevEMA);
        } else if (prevEMA !== null) {
          prevEMA = d.close * k + prevEMA * (1 - k);
          emaArr.push(prevEMA);
        } else {
          emaArr.push(null);
        }
      });
      return emaArr;
    };

    // Helper: Compute RSI array
    const calcRSI = (period: number = 14): (number | null)[] => {
      const rsiArr: (number | null)[] = [];
      let avgGain = 0;
      let avgLoss = 0;

      for (let i = 0; i < data.length; i++) {
        if (i === 0) {
          rsiArr.push(null);
          continue;
        }

        const diff = data[i].close - data[i - 1].close;
        const gain = Math.max(0, diff);
        const loss = Math.max(0, -diff);

        if (i < period) {
          avgGain += gain;
          avgLoss += loss;
          rsiArr.push(null);
          if (i === period - 1) {
            avgGain /= period;
            avgLoss /= period;
          }
        } else if (i === period) {
          avgGain = (avgGain * (period - 1) + gain) / period;
          avgLoss = (avgLoss * (period - 1) + loss) / period;
          const rs = avgLoss === 0 ? 100 : avgGain / (avgLoss + 1e-9);
          rsiArr.push(100 - (100 / (1 + rs)));
        } else {
          avgGain = (avgGain * (period - 1) + gain) / period;
          avgLoss = (avgLoss * (period - 1) + loss) / period;
          const rs = avgLoss === 0 ? 100 : avgGain / (avgLoss + 1e-9);
          rsiArr.push(100 - (100 / (1 + rs)));
        }
      }
      return rsiArr;
    };

    // Helper: Compute Volume SMA 20
    const calcVolSMA = (period: number = 20): (number | null)[] => {
      return data.map((_, i) => {
        if (i < period - 1) return null;
        const windowSlice = data.slice(i - period + 1, i + 1);
        const sum = windowSlice.reduce((acc, curr) => acc + curr.volume, 0);
        return Math.round(sum / period);
      });
    };

    const ema9Fallback = calcEMA(9);
    const ema21Fallback = calcEMA(21);
    const rsiFallback = calcRSI(14);
    const volSmaFallback = calcVolSMA(20);

    data.forEach((d, i) => {
      result.push({
        ...d,
        ema9: d.ema9 !== undefined && d.ema9 !== null ? d.ema9 : ema9Fallback[i],
        ema21: d.ema21 !== undefined && d.ema21 !== null ? d.ema21 : ema21Fallback[i],
        rsi14: d.rsi14 !== undefined && d.rsi14 !== null ? d.rsi14 : rsiFallback[i],
        vol_sma20: d.vol_sma20 !== undefined && d.vol_sma20 !== null ? d.vol_sma20 : volSmaFallback[i],
      });
    });

    return result;
  }, [data]);

  // Slice visible window
  const visibleData = processedData.slice(-displayCount);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || visibleData.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const canvasHeight = height;

    canvas.width = width * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, canvasHeight);

    // Dynamic Multi-Pane Layout configuration
    const padding = { top: 30, right: 65, bottom: 25, left: 15 };
    const gap = 16;
    
    // Subplot heights calculation
    const hasVol = toggleVolume;
    const hasRSI = toggleRSI;

    let volPaneH = hasVol ? (hasRSI ? 70 : 100) : 0;
    let rsiPaneH = hasRSI ? (hasVol ? 75 : 105) : 0;
    const totalGaps = (hasVol ? gap : 0) + (hasRSI ? gap : 0);

    const pricePaneH = Math.max(160, canvasHeight - padding.top - padding.bottom - volPaneH - rsiPaneH - totalGaps);

    const pricePaneTop = padding.top;
    const volPaneTop = pricePaneTop + pricePaneH + (hasVol ? gap : 0);
    const rsiPaneTop = volPaneTop + (hasVol ? volPaneH : 0) + (hasRSI ? gap : 0);

    // Find Price Extremes
    let minPrice = Infinity;
    let maxPrice = -Infinity;
    let maxVolume = 0;

    visibleData.forEach((d) => {
      if (d.low < minPrice) minPrice = d.low;
      if (d.high > maxPrice) maxPrice = d.high;
      if (toggleSMA) {
        if (d.sma20 && d.sma20 < minPrice) minPrice = d.sma20;
        if (d.sma20 && d.sma20 > maxPrice) maxPrice = d.sma20;
        if (d.sma50 && d.sma50 < minPrice) minPrice = d.sma50;
        if (d.sma50 && d.sma50 > maxPrice) maxPrice = d.sma50;
      }
      if (toggleEMA) {
        if (d.ema9 && d.ema9 < minPrice) minPrice = d.ema9;
        if (d.ema9 && d.ema9 > maxPrice) maxPrice = d.ema9;
        if (d.ema21 && d.ema21 < minPrice) minPrice = d.ema21;
        if (d.ema21 && d.ema21 > maxPrice) maxPrice = d.ema21;
      }
      if (d.volume > maxVolume) maxVolume = d.volume;
    });

    if (minPrice === Infinity || maxPrice === -Infinity) return;

    // 5% breathing margin
    const priceMargin = (maxPrice - minPrice) * 0.06 || 1;
    minPrice -= priceMargin;
    maxPrice += priceMargin;
    const priceRange = maxPrice - minPrice;

    // Coordinate helpers
    const chartWidth = width - padding.left - padding.right;
    const candleSlotWidth = chartWidth / visibleData.length;
    const candleBodyWidth = Math.max(3, Math.min(16, candleSlotWidth * 0.65));

    const getYForPrice = (p: number) => {
      return pricePaneTop + (1 - (p - minPrice) / priceRange) * pricePaneH;
    };

    const getYForVolume = (v: number) => {
      const ratio = v / (maxVolume || 1);
      return volPaneTop + (volPaneH - ratio * volPaneH);
    };

    const getYForRSI = (val: number) => {
      const clamped = Math.max(0, Math.min(100, val));
      return rsiPaneTop + (1 - clamped / 100) * rsiPaneH;
    };

    // ==========================================
    // 1. PANE 1: PRICE & CANDLESTICK BACKGROUND
    // ==========================================
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);

    const yTicks = 4;
    for (let i = 0; i <= yTicks; i++) {
      const p = minPrice + (priceRange / yTicks) * i;
      const y = getYForPrice(p);

      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${currencySymbol}${p.toFixed(2)}`, width - padding.right + 8, y + 3);
    }

    // ==========================================
    // 2. PANE 2: MARKET VOLUME SUBPLOT
    // ==========================================
    if (hasVol) {
      // Separator Line
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(padding.left, volPaneTop - gap / 2);
      ctx.lineTo(width - padding.right, volPaneTop - gap / 2);
      ctx.stroke();

      // Axis Tag
      ctx.fillStyle = '#475569';
      ctx.font = '9px monospace';
      ctx.fillText(`VOLUME`, width - padding.right + 8, volPaneTop + 10);
      ctx.fillText(`${(maxVolume / 1e6).toFixed(1)}M`, width - padding.right + 8, volPaneTop + 22);

      // Render Volume Bars
      visibleData.forEach((d, i) => {
        const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
        const isBullish = d.close >= d.open;
        const volY = getYForVolume(d.volume);
        const barH = Math.max(2, volPaneTop + volPaneH - volY);

        ctx.fillStyle = isBullish ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)';
        ctx.fillRect(x - candleBodyWidth / 2, volY, candleBodyWidth, barH);
      });

      // Render Volume SMA 20 (Moving Average of Volume)
      ctx.strokeStyle = '#FACC15'; // Amber/Gold
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let startedVolSMA = false;
      visibleData.forEach((d, i) => {
        if (d.vol_sma20) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForVolume(d.vol_sma20);
          if (!startedVolSMA) {
            ctx.moveTo(x, y);
            startedVolSMA = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();
    }

    // ==========================================
    // 3. PANE 3: RSI (14) OSCILLATOR SUBPLOT
    // ==========================================
    if (hasRSI) {
      // Separator Line
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(padding.left, rsiPaneTop - gap / 2);
      ctx.lineTo(width - padding.right, rsiPaneTop - gap / 2);
      ctx.stroke();

      // Overbought Zone (70 - 100) Shading
      const y70 = getYForRSI(70);
      const y30 = getYForRSI(30);
      const y50 = getYForRSI(50);
      const y100 = getYForRSI(100);
      const y0 = getYForRSI(0);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.08)'; // Light red zone
      ctx.fillRect(padding.left, y100, chartWidth, y70 - y100);

      // Oversold Zone (0 - 30) Shading
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)'; // Light green zone
      ctx.fillRect(padding.left, y30, chartWidth, y0 - y30);

      // Overbought Reference (70)
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left, y70);
      ctx.lineTo(width - padding.right, y70);
      ctx.stroke();

      // Oversold Reference (30)
      ctx.strokeStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(padding.left, y30);
      ctx.lineTo(width - padding.right, y30);
      ctx.stroke();

      // Centerline Reference (50)
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.beginPath();
      ctx.moveTo(padding.left, y50);
      ctx.lineTo(width - padding.right, y50);
      ctx.stroke();
      ctx.setLineDash([]);

      // Axis Labels
      ctx.fillStyle = '#EF4444';
      ctx.font = '9px monospace';
      ctx.fillText(`70 OB`, width - padding.right + 8, y70 + 3);
      ctx.fillStyle = '#64748B';
      ctx.fillText(`50`, width - padding.right + 8, y50 + 3);
      ctx.fillStyle = '#10B981';
      ctx.fillText(`30 OS`, width - padding.right + 8, y30 + 3);

      // Render RSI(14) Curve
      ctx.strokeStyle = '#818CF8'; // Indigo/Cyan
      ctx.lineWidth = 2;
      ctx.beginPath();
      let startedRSI = false;
      visibleData.forEach((d, i) => {
        if (d.rsi14 !== undefined && d.rsi14 !== null) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForRSI(d.rsi14);
          if (!startedRSI) {
            ctx.moveTo(x, y);
            startedRSI = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();
    }

    // ==========================================
    // 4. OVERLAYS: SMA (20/50) & EMA (9/21)
    // ==========================================
    ctx.setLineDash([]);

    // SMA 20 (Purple) & SMA 50 (Amber)
    if (toggleSMA) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#A855F7';
      ctx.beginPath();
      let started20 = false;
      visibleData.forEach((d, i) => {
        if (d.sma20) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForPrice(d.sma20);
          if (!started20) { ctx.moveTo(x, y); started20 = true; }
          else { ctx.lineTo(x, y); }
        }
      });
      ctx.stroke();

      ctx.strokeStyle = '#F59E0B';
      ctx.beginPath();
      let started50 = false;
      visibleData.forEach((d, i) => {
        if (d.sma50) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForPrice(d.sma50);
          if (!started50) { ctx.moveTo(x, y); started50 = true; }
          else { ctx.lineTo(x, y); }
        }
      });
      ctx.stroke();
    }

    // EMA 9 (Cyan #06B6D4) & EMA 21 (Pink/Fuchsia #EC4899)
    if (toggleEMA) {
      // EMA 9 (Fast trend)
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = '#06B6D4'; // Bright Cyan
      ctx.beginPath();
      let startedEMA9 = false;
      visibleData.forEach((d, i) => {
        if (d.ema9) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForPrice(d.ema9);
          if (!startedEMA9) { ctx.moveTo(x, y); startedEMA9 = true; }
          else { ctx.lineTo(x, y); }
        }
      });
      ctx.stroke();

      // EMA 21 (Medium trend)
      ctx.strokeStyle = '#EC4899'; // Bright Pink/Fuchsia
      ctx.beginPath();
      let startedEMA21 = false;
      visibleData.forEach((d, i) => {
        if (d.ema21) {
          const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
          const y = getYForPrice(d.ema21);
          if (!startedEMA21) { ctx.moveTo(x, y); startedEMA21 = true; }
          else { ctx.lineTo(x, y); }
        }
      });
      ctx.stroke();
    }

    // ==========================================
    // 5. CANDLESTICKS / LINE RENDERING
    // ==========================================
    if (chartMode === 'candlestick') {
      visibleData.forEach((d, i) => {
        const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
        const isBullish = d.close >= d.open;
        const isForecast = d.isForecast;

        const openY = getYForPrice(d.open);
        const closeY = getYForPrice(d.close);
        const highY = getYForPrice(d.high);
        const lowY = getYForPrice(d.low);

        const candleColor = isForecast 
          ? (isBullish ? '#38BDF8' : '#F43F5E')
          : (isBullish ? '#10B981' : '#EF4444');

        // Wick
        ctx.strokeStyle = candleColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        // Body
        const bodyTop = Math.min(openY, closeY);
        const bodyHeight = Math.max(2, Math.abs(closeY - openY));

        ctx.fillStyle = candleColor;
        ctx.fillRect(x - candleBodyWidth / 2, bodyTop, candleBodyWidth, bodyHeight);

        // Border
        ctx.strokeStyle = isForecast ? '#FFFFFF' : candleColor;
        ctx.lineWidth = isForecast ? 1.5 : 1;
        ctx.strokeRect(x - candleBodyWidth / 2, bodyTop, candleBodyWidth, bodyHeight);
      });
    } else {
      ctx.beginPath();
      visibleData.forEach((d, i) => {
        const x = padding.left + i * candleSlotWidth + candleSlotWidth / 2;
        const y = getYForPrice(d.close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.lineTo(padding.left + (visibleData.length - 1) * candleSlotWidth + candleSlotWidth / 2, getYForPrice(minPrice));
      ctx.lineTo(padding.left + candleSlotWidth / 2, getYForPrice(minPrice));
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, pricePaneTop, 0, pricePaneTop + pricePaneH);
      areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = areaGrad;
      ctx.fill();
    }

    // ==========================================
    // 6. CROSSHAIR & HOVER INSPECTION
    // ==========================================
    if (hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < visibleData.length) {
      const active = visibleData[hoveredIndex];
      const activeX = padding.left + hoveredIndex * candleSlotWidth + candleSlotWidth / 2;
      const activeY = getYForPrice(active.close);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      // Full height vertical crosshair
      ctx.beginPath();
      ctx.moveTo(activeX, pricePaneTop);
      ctx.lineTo(activeX, canvasHeight - padding.bottom);
      ctx.stroke();

      // Horizontal crosshair in price pane
      ctx.beginPath();
      ctx.moveTo(padding.left, activeY);
      ctx.lineTo(width - padding.right, activeY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Point marker
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(activeX, activeY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crosshair Price Badge
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(width - padding.right + 2, activeY - 9, 60, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`${currencySymbol}${active.close.toFixed(2)}`, width - padding.right + 6, activeY + 3);

      // Bottom Date Badge
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#64748B';
      const dateText = active.date;
      ctx.beginPath();
      ctx.roundRect(activeX - 35, canvasHeight - padding.bottom + 2, 70, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.textAlign = 'center';
      ctx.fillText(dateText.slice(5), activeX, canvasHeight - padding.bottom + 14);
    }
  }, [visibleData, chartMode, displayCount, toggleSMA, toggleEMA, toggleVolume, toggleRSI, hoveredIndex, height]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || visibleData.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const paddingLeft = 15;
    const paddingRight = 65;
    const chartWidth = rect.width - paddingLeft - paddingRight;
    const candleSlotWidth = chartWidth / visibleData.length;

    const idx = Math.floor((mouseX - paddingLeft) / candleSlotWidth);
    if (idx >= 0 && idx < visibleData.length) {
      setHoveredIndex(idx);
    } else {
      setHoveredIndex(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  const activePoint = hoveredIndex !== null && visibleData[hoveredIndex] ? visibleData[hoveredIndex] : visibleData[visibleData.length - 1];

  const getRSIStatus = (val?: number | null) => {
    if (val === undefined || val === null) return { label: "N/A", color: "text-slate-400" };
    if (val >= 70) return { label: "Overbought (Bearish Risk)", color: "text-rose-400 font-bold" };
    if (val <= 30) return { label: "Oversold (Bullish Setup)", color: "text-emerald-400 font-bold" };
    return { label: "Neutral / Balanced Momentum", color: "text-indigo-300" };
  };

  const rsiStatus = getRSIStatus(activePoint?.rsi14);

  return (
    <div ref={containerRef} className="w-full bg-[#111B2E] border border-slate-800 rounded-xl p-5 shadow-2xl relative">
      {/* Header & Controls Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-200">
              {ticker ? `${ticker} — ` : ''}{title}
            </h3>
            {activePoint?.isForecast && (
              <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-400 font-mono text-[10px] font-bold animate-pulse">
                LSTM FORECAST CANDLE
              </span>
            )}
          </div>
          
          {/* Active Hover Metric Pill Strip */}
          {activePoint && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs font-mono">
              <span className="text-slate-400">Date: <strong className="text-white">{activePoint.date}</strong></span>
              <span className="text-slate-400">O: <strong className="text-slate-200">{currencySymbol}{activePoint.open.toFixed(2)}</strong></span>
              <span className="text-slate-400">H: <strong className="text-emerald-400">{currencySymbol}{activePoint.high.toFixed(2)}</strong></span>
              <span className="text-slate-400">L: <strong className="text-rose-400">{currencySymbol}{activePoint.low.toFixed(2)}</strong></span>
              <span className="text-slate-400">C: <strong className={activePoint.close >= activePoint.open ? "text-emerald-400" : "text-rose-400"}>{currencySymbol}{activePoint.close.toFixed(2)}</strong></span>
              
              {/* Volume & Vol MA */}
              {toggleVolume && activePoint.volume > 0 && (
                <span className="text-slate-400">
                  Vol: <strong className="text-sky-300">{(activePoint.volume / 1e6).toFixed(2)}M</strong>
                  {activePoint.vol_sma20 && (
                    <span className="text-[11px] text-yellow-400/90 ml-1">
                      (Avg: {(activePoint.vol_sma20 / 1e6).toFixed(1)}M)
                    </span>
                  )}
                </span>
              )}

              {/* EMA 9 / EMA 21 */}
              {toggleEMA && activePoint.ema9 && (
                <span className="text-slate-400">
                  EMA9: <strong className="text-cyan-400">{currencySymbol}{activePoint.ema9.toFixed(2)}</strong>
                </span>
              )}
              {toggleEMA && activePoint.ema21 && (
                <span className="text-slate-400">
                  EMA21: <strong className="text-pink-400">{currencySymbol}{activePoint.ema21.toFixed(2)}</strong>
                </span>
              )}

              {/* RSI 14 Indicator */}
              {toggleRSI && activePoint.rsi14 !== undefined && activePoint.rsi14 !== null && (
                <span className="text-slate-400 flex items-center gap-1">
                  RSI(14): <strong className={rsiStatus.color}>{activePoint.rsi14.toFixed(1)}</strong>
                  <span className="text-[10px] text-slate-500">[{rsiStatus.label}]</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* View Switchers & Granularity Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Candlestick vs Line Toggle */}
          <div className="flex items-center bg-[#0A0F1D] border border-slate-700/80 rounded-lg p-0.5">
            <button
              onClick={() => setChartMode('candlestick')}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-all ${
                chartMode === 'candlestick'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📊 Candles
            </button>
            <button
              onClick={() => setChartMode('line')}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded transition-all ${
                chartMode === 'line'
                  ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📈 Line
            </button>
          </div>

          {/* EMA Overlay Toggle */}
          <button
            onClick={() => setToggleEMA(!toggleEMA)}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded border transition-all ${
              toggleEMA 
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-sm' 
                : 'bg-[#0A0F1D] border-slate-700 text-slate-500 hover:text-slate-300'
            }`}
          >
            EMA (9/21)
          </button>

          {/* SMA Overlay Toggle */}
          <button
            onClick={() => setToggleSMA(!toggleSMA)}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded border transition-all ${
              toggleSMA 
                ? 'bg-purple-500/10 border-purple-500/40 text-purple-400' 
                : 'bg-[#0A0F1D] border-slate-700 text-slate-500 hover:text-slate-300'
            }`}
          >
            SMA (20/50)
          </button>

          {/* Volume Subplot Toggle */}
          <button
            onClick={() => setToggleVolume(!toggleVolume)}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded border transition-all ${
              toggleVolume 
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm' 
                : 'bg-[#0A0F1D] border-slate-700 text-slate-500 hover:text-slate-300'
            }`}
          >
            Volume
          </button>

          {/* RSI Indicator Toggle */}
          <button
            onClick={() => setToggleRSI(!toggleRSI)}
            className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded border transition-all ${
              toggleRSI 
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-sm' 
                : 'bg-[#0A0F1D] border-slate-700 text-slate-500 hover:text-slate-300'
            }`}
          >
            RSI (14)
          </button>

          {/* Session Zoom */}
          <div className="flex items-center bg-[#0A0F1D] border border-slate-700/80 rounded-lg p-0.5">
            {[30, 60, 90, 180].map((cnt) => (
              <button
                key={cnt}
                onClick={() => setDisplayCount(cnt)}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded transition-all ${
                  displayCount === cnt
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cnt}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Canvas Element */}
      <div className="w-full relative" style={{ height: `${height}px` }}>
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block cursor-crosshair"
        />
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-500 mt-3 pt-2.5 border-t border-slate-800/60 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span> Bullish Candle
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block"></span> Bearish Candle
          </span>
          {toggleEMA && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-cyan-400 inline-block"></span> EMA 9 (Fast Trend)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-pink-400 inline-block"></span> EMA 21 (Pullback Trend)
              </span>
            </>
          )}
          {toggleSMA && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-purple-400 inline-block"></span> 20-Day SMA
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-amber-400 inline-block"></span> 50-Day SMA
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          {toggleVolume && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span> 20-Day Vol MA
            </span>
          )}
          {toggleRSI && (
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-indigo-400 inline-block"></span> RSI(14) Oscillator
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandlestickChart;