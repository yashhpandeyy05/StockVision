import React, { useEffect, useRef } from 'react';

interface TickerBadge {
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
  x: number;
  y: number;
  speed: number;
  opacity: number;
}

export const StockCanvasAnimation: React.FC<{ className?: string }> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
      initCandles();
    };

    window.addEventListener('resize', handleResize);

    // Initial Tickers
    const tickers: TickerBadge[] = [
      { symbol: "AAPL", price: "331.90", change: "+1.92%", isPositive: true, x: 0.1, y: 0.25, speed: 0.0003, opacity: 0.8 },
      { symbol: "NVDA", price: "206.69", change: "+4.18%", isPositive: true, x: 0.7, y: 0.35, speed: 0.00025, opacity: 0.85 },
      { symbol: "TSLA", price: "398.50", change: "+2.74%", isPositive: true, x: 0.4, y: 0.7, speed: 0.00035, opacity: 0.75 },
      { symbol: "RELIANCE.NS", price: "1307.90", change: "+1.85%", isPositive: true, x: 0.85, y: 0.75, speed: 0.0002, opacity: 0.7 },
      { symbol: "MSFT", price: "520.99", change: "+2.15%", isPositive: true, x: 0.25, y: 0.65, speed: 0.0003, opacity: 0.8 },
      { symbol: "GOOGL", price: "182.40", change: "+1.10%", isPositive: true, x: 0.55, y: 0.2, speed: 0.00028, opacity: 0.75 },
    ];

    // Candlesticks setup
    interface Candle {
      x: number;
      open: number;
      close: number;
      high: number;
      low: number;
      targetClose: number;
      isGreen: boolean;
      width: number;
    }

    let candles: Candle[] = [];

    const initCandles = () => {
      candles = [];
      const candleWidth = 14;
      const gap = 18;
      const count = Math.ceil(width / (candleWidth + gap)) + 2;
      let basePrice = height * 0.55;

      for (let i = 0; i < count; i++) {
        const delta = (Math.sin(i * 0.2) + (Math.random() - 0.48) * 0.8) * 28;
        basePrice = Math.max(height * 0.25, Math.min(height * 0.8, basePrice + delta));
        const bodyHeight = 15 + Math.random() * 45;
        const isGreen = Math.random() > 0.42;
        const open = basePrice;
        const close = isGreen ? open - bodyHeight : open + bodyHeight;
        const high = Math.min(open, close) - 10 - Math.random() * 25;
        const low = Math.max(open, close) + 10 + Math.random() * 25;

        candles.push({
          x: i * (candleWidth + gap),
          open,
          close,
          high,
          low,
          targetClose: close,
          isGreen,
          width: candleWidth
        });
      }
    };

    initCandles();

    // Time variables for continuous movement
    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // 1. Dark Gradient Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#070C18');
      bgGrad.addColorStop(0.5, '#0A1122');
      bgGrad.addColorStop(1, '#050811');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. High-Tech Financial Grid Lines
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);

      const gridYSteps = 6;
      for (let i = 1; i < gridYSteps; i++) {
        const y = (height / gridYSteps) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Price Axis Label on right edge
        ctx.fillStyle = 'rgba(71, 85, 105, 0.7)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        const simulatedPrice = (380 - i * 40).toFixed(0);
        ctx.fillText(`$${simulatedPrice}.00`, width - 24, y - 6);
      }

      const gridXSteps = 10;
      for (let i = 1; i < gridXSteps; i++) {
        const x = (width / gridXSteps) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.setLineDash([]); // Reset dash

      // 3. Render Candlestick Market Layer (Background)
      candles.forEach((c) => {
        const candleColor = c.isGreen ? 'rgba(16, 185, 129, 0.45)' : 'rgba(239, 68, 68, 0.45)';
        const wickColor = c.isGreen ? 'rgba(16, 185, 129, 0.65)' : 'rgba(239, 68, 68, 0.65)';

        // Wick
        ctx.strokeStyle = wickColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(c.x + c.width / 2, c.high);
        ctx.lineTo(c.x + c.width / 2, c.low);
        ctx.stroke();

        // Body
        ctx.fillStyle = candleColor;
        const top = Math.min(c.open, c.close);
        const bHeight = Math.max(4, Math.abs(c.close - c.open));
        ctx.fillRect(c.x, top, c.width, bHeight);

        // Subtle borders on candles
        ctx.strokeStyle = wickColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(c.x, top, c.width, bHeight);
      });

      // 4. Primary Animated Stock Trend Wave (Deep Sequence Neural Line)
      const points: { x: number; y: number }[] = [];
      const waveSegments = 40;
      const stepX = width / waveSegments;

      for (let i = 0; i <= waveSegments; i++) {
        const currentX = i * stepX;
        // Layer multiple sine waves for realistic stock behavior
        const w1 = Math.sin(i * 0.22 + time * 0.8) * 45;
        const w2 = Math.sin(i * 0.45 - time * 0.5) * 25;
        const w3 = Math.cos(i * 0.12 + time * 0.3) * 35;
        const upwardDrift = -((i / waveSegments) * (height * 0.18)); // Bullish drift
        const currentY = height * 0.6 + w1 + w2 + w3 + upwardDrift;
        points.push({ x: currentX, y: currentY });
      }

      // Shaded Area Gradient under Stock Wave
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();

      const waveGrad = ctx.createLinearGradient(0, height * 0.3, 0, height);
      waveGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      waveGrad.addColorStop(0.6, 'rgba(16, 185, 129, 0.08)');
      waveGrad.addColorStop(1, 'rgba(10, 17, 34, 0)');
      ctx.fillStyle = waveGrad;
      ctx.fill();

      // Glowing Stock Price Line
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset blur

      // Secondary Upper Forecast Confidence Ribbon (LSTM 95% Band)
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y - 25);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2 - 25 - (i * 0.6);
        ctx.quadraticCurveTo(prev.x, prev.y - 25, midX, midY);
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 5. Active Scanner Laser & Pulsing Lead Marker
      const leadIdx = Math.floor(points.length * 0.72);
      const leadPoint = points[leadIdx] || points[points.length - 1];

      // Vertical Laser Line
      const laserGrad = ctx.createLinearGradient(leadPoint.x, 0, leadPoint.x, height);
      laserGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      laserGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
      laserGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = laserGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leadPoint.x, 0);
      ctx.lineTo(leadPoint.x, height);
      ctx.stroke();

      // Pulsing Rings on Lead Dot
      const pulseRadius = 6 + (Math.sin(time * 4) + 1) * 8;
      ctx.strokeStyle = 'rgba(56, 189, 248, ' + (1 - (pulseRadius - 6) / 16) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(leadPoint.x, leadPoint.y, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Center Bright Marker
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(leadPoint.x, leadPoint.y, 5, 0, Math.PI * 2);
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Price Tag Pill near Scanner
      const tagText = "LSTM FORECAST: $348.60 ▲ +2.4%";
      ctx.font = 'bold 11px monospace';
      const textWidth = ctx.measureText(tagText).width;
      const tagX = Math.min(width - textWidth - 20, leadPoint.x + 12);
      const tagY = leadPoint.y - 14;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tagX, tagY - 14, textWidth + 16, 22, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38BDF8';
      ctx.fillText(tagText, tagX + 8, tagY + 1);

      // 6. Floating Ticker Badges Drifting Horizontally & Vertically
      tickers.forEach((t) => {
        t.x += t.speed;
        if (t.x > 1.05) t.x = -0.15;

        const posX = t.x * width;
        const posY = t.y * height + Math.sin(time + t.x * 10) * 8;

        const badgeText = `${t.symbol}  $${t.price}  ${t.change}`;
        ctx.font = '600 11px monospace';
        const bWidth = ctx.measureText(badgeText).width + 20;
        const bHeight = 24;

        ctx.fillStyle = 'rgba(18, 27, 47, 0.75)';
        ctx.strokeStyle = t.isPositive ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(posX, posY, bWidth, bHeight, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = t.isPositive ? '#34D399' : '#F87171';
        ctx.fillText(badgeText, posX + 10, posY + 16);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
};

export default StockCanvasAnimation;