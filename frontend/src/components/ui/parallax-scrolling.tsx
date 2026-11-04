'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { StockCanvasAnimation } from './stock-canvas-animation';

export function ParallaxComponent({ title = "STOCKVISION AI" }: { title?: string }) {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const triggerElement = parallaxRef.current?.querySelector('[data-parallax-layers]');

    if (triggerElement) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerElement,
          start: "0% 0%",
          end: "100% 0%",
          scrub: 0
        }
      });

      const layers = [
        { layer: "1", yPercent: 70 },
        { layer: "2", yPercent: 55 },
        { layer: "3", yPercent: 40 },
        { layer: "4", yPercent: 10 }
      ];

      layers.forEach((layerObj, idx) => {
        tl.to(
          triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
          {
            yPercent: layerObj.yPercent,
            ease: "none"
          },
          idx === 0 ? undefined : "<"
        );
      });
    }

    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    return () => {
      // Clean up GSAP and ScrollTrigger instances
      ScrollTrigger.getAll().forEach(st => st.kill());
      if (triggerElement) {
        gsap.killTweensOf(triggerElement);
      }
      lenis.destroy();
    };
  }, []);

  return (
    <div className="parallax" ref={parallaxRef}>
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow"></div>
          <div data-parallax-layers className="parallax__layers">
            {/* Layer 1: Dynamic Stock Market Animation Canvas (Candlesticks, Trends, Tickers) */}
            <div data-parallax-layer="1" className="parallax__layer-img">
              <StockCanvasAnimation />
            </div>
            
            {/* Layer 2: High-tech Financial Depth Rays & Order Book Matrix */}
            <div data-parallax-layer="2" className="parallax__layer-img flex items-center justify-center opacity-30 mix-blend-screen pointer-events-none">
              <div className="w-[120%] h-[120%] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.25)_0%,rgba(16,185,129,0.1)_40%,transparent_70%)]" />
            </div>
            
            {/* Layer 3: Main Platform Title & Badge */}
            <div data-parallax-layer="3" className="parallax__layer-title">
              <span className="inline-block px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-xs font-mono font-bold tracking-widest text-sky-400 uppercase mb-3 shadow-lg shadow-sky-500/10 backdrop-blur-sm">
                Deep Sequence Neural Forecasting
              </span>
              <h1 className="parallax__title">{title}</h1>
              <p className="mt-4 text-xs md:text-sm font-mono text-slate-400 max-w-xl mx-auto drop-shadow">
                Real-time Yahoo Finance market intelligence powered by a 4-layer stacked LSTM neural network.
              </p>
            </div>
            
            {/* Layer 4: Foreground Trading Volume Horizon & Candlestick Silhouettes */}
            <div data-parallax-layer="4" className="parallax__layer-img pointer-events-none flex items-end justify-between px-6 pb-12 opacity-40">
              <div className="flex items-end gap-1.5 h-32 w-full justify-around">
                {[45, 78, 62, 90, 110, 85, 70, 95, 120, 105, 80, 65, 95, 130, 115, 88, 72, 102, 125, 140, 95, 80, 110, 135].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h * 0.7}px` }}
                    className={`w-2.5 rounded-t transition-all ${
                      i % 3 === 0 
                        ? 'bg-rose-500/60 shadow-sm shadow-rose-500/40' 
                        : 'bg-emerald-500/60 shadow-sm shadow-emerald-500/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="parallax__fade"></div>
        </div>
      </section>
      <section className="parallax__content">
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 160 160" fill="none" className="osmo-icon-svg">
          <path d="M94.8284 53.8578C92.3086 56.3776 88 54.593 88 51.0294V0H72V59.9999C72 66.6273 66.6274 71.9999 60 71.9999H0V87.9999H51.0294C54.5931 87.9999 56.3777 92.3085 53.8579 94.8283L18.3431 130.343L29.6569 141.657L65.1717 106.142C67.684 103.63 71.9745 105.396 72 108.939V160L88.0001 160L88 99.9999C88 93.3725 93.3726 87.9999 100 87.9999H160V71.9999H108.939C105.407 71.9745 103.64 67.7091 106.12 65.1938L106.142 65.1716L141.657 29.6568L130.343 18.3432L94.8284 53.8578Z" fill="currentColor"></path>
        </svg>
      </section>
    </div>
  );
}
export default ParallaxComponent;
