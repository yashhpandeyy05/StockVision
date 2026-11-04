import { useEffect, useState } from 'react';

export function LstmAnimation() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    {
      name: "1. FORGET GATE (ft)",
      formula: "ft = σ(Wf · [ht-1, xt] + bf)",
      desc: "Filters out expired market noise and determines which historical patterns to discard.",
      color: "#EF4444"
    },
    {
      name: "2. INPUT GATE (it) & CANDIDATE (c̃t)",
      formula: "it = σ(Wi · [ht-1, xt] + bi)  |  c̃t = tanh(Wc · [ht-1, xt] + bc)",
      desc: "Evaluates new incoming price action to determine which fresh momentum signals to store.",
      color: "#10B981"
    },
    {
      name: "3. CELL STATE UPDATE (ct)",
      formula: "ct = ft ⊙ ct-1 + it ⊙ c̃t",
      desc: "The constant error carousel: preserves long-term multi-month memory across 60 trading days.",
      color: "#38BDF8"
    },
    {
      name: "4. OUTPUT GATE (ot) & PROJECTION (ht)",
      formula: "ot = σ(Wo · [ht-1, xt] + bo)  |  ht = ot ⊙ tanh(ct)",
      desc: "Emits the hidden representation to the dense head to predict tomorrow's closing price.",
      color: "#A855F7"
    }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto my-12 p-6 md:p-8 bg-[#0D1527] border border-[#1E293B] rounded-xl shadow-2xl relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-[#1E293B] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-mono font-medium mb-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            LIVE LSTM SEQUENCE PIPELINE
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            How The Long Short-Term Memory Cell Operates
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveStep(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                activeStep === i ? "w-8 bg-sky-400" : "w-2.5 bg-slate-700 hover:bg-slate-600"
              }`}
              title={`Step ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Interactive SVG Diagram */}
      <div className="relative z-10 w-full overflow-x-auto py-2">
        <svg viewBox="0 0 880 340" className="w-full min-w-[700px] h-auto select-none">
          <defs>
            <linearGradient id="cellGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="flowGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* LSTM Cell Bounding Box */}
          <rect
            x="140"
            y="40"
            width="600"
            height="260"
            rx="16"
            fill="#111B2E"
            stroke="#1E293B"
            strokeWidth="2"
          />
          <text x="160" y="70" fill="#475569" fontSize="12" fontFamily="monospace" fontWeight="bold">
            LSTM CELL UNIT (t) · LOOKBACK = 60 SESSIONS
          </text>

          {/* TOP CONVEYOR: Cell State c(t-1) -> c(t) */}
          <path d="M 60 90 L 820 90" stroke="#334155" strokeWidth="4" />
          <path
            d="M 60 90 L 820 90"
            stroke="url(#cellGrad)"
            strokeWidth="4"
            strokeDasharray="12 8"
            className="animate-[dash_15s_linear_infinite]"
          />
          <text x="40" y="85" fill="#38BDF8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            c(t-1)
          </text>
          <text x="825" y="85" fill="#38BDF8" fontSize="12" fontFamily="monospace" fontWeight="bold">
            c(t)
          </text>

          {/* BOTTOM CONVEYOR: Hidden State h(t-1) & Input x(t) */}
          <path d="M 60 260 L 820 260" stroke="#334155" strokeWidth="3" />
          <text x="40" y="255" fill="#94A3B8" fontSize="12" fontFamily="monospace">
            h(t-1)
          </text>
          <text x="825" y="255" fill="#A855F7" fontSize="12" fontFamily="monospace" fontWeight="bold">
            h(t)
          </text>

          {/* New Input x(t) from bottom */}
          <path d="M 190 325 L 190 260" stroke="#10B981" strokeWidth="3" strokeDasharray="4 4" />
          <circle cx="190" cy="325" r="5" fill="#10B981" />
          <text x="180" y="338" fill="#10B981" fontSize="11" fontFamily="monospace" fontWeight="bold">
            x(t) [Close Price]
          </text>

          {/* 1. FORGET GATE BRANCH */}
          <path d="M 230 260 L 230 170 L 290 170 L 290 115" stroke={activeStep === 0 ? "#EF4444" : "#475569"} strokeWidth="2.5" />
          {/* Forget Sigmoid Box */}
          <rect
            x="210"
            y="180"
            width="40"
            height="36"
            rx="6"
            fill={activeStep === 0 ? "#EF4444" : "#1E293B"}
            stroke={activeStep === 0 ? "#FCA5A5" : "#334155"}
            strokeWidth="2"
            filter={activeStep === 0 ? "url(#glow)" : undefined}
          />
          <text x="224" y="203" fill="#FFF" fontSize="14" fontFamily="sans-serif" fontWeight="bold">
            σ
          </text>
          <text x="210" y="230" fill={activeStep === 0 ? "#EF4444" : "#64748B"} fontSize="10" fontFamily="monospace">
            f(t)
          </text>

          {/* Multiply Node on Cell State (Forget) */}
          <circle cx="290" cy="90" r="14" fill="#0E1626" stroke={activeStep === 0 ? "#EF4444" : "#334155"} strokeWidth="2.5" />
          <text x="285" y="95" fill="#FFF" fontSize="14" fontWeight="bold">
            ×
          </text>

          {/* 2. INPUT GATE & CANDIDATE BRANCH */}
          <path d="M 370 260 L 370 180" stroke={activeStep === 1 ? "#10B981" : "#475569"} strokeWidth="2.5" />
          <path d="M 450 260 L 450 180" stroke={activeStep === 1 ? "#10B981" : "#475569"} strokeWidth="2.5" />

          {/* Input Gate Sigmoid */}
          <rect
            x="350"
            y="180"
            width="40"
            height="36"
            rx="6"
            fill={activeStep === 1 ? "#10B981" : "#1E293B"}
            stroke={activeStep === 1 ? "#86EFAC" : "#334155"}
            strokeWidth="2"
            filter={activeStep === 1 ? "url(#glow)" : undefined}
          />
          <text x="364" y="203" fill="#FFF" fontSize="14" fontFamily="sans-serif" fontWeight="bold">
            σ
          </text>
          <text x="355" y="230" fill={activeStep === 1 ? "#10B981" : "#64748B"} fontSize="10" fontFamily="monospace">
            i(t)
          </text>

          {/* Candidate Tanh */}
          <rect
            x="430"
            y="180"
            width="40"
            height="36"
            rx="6"
            fill={activeStep === 1 ? "#10B981" : "#1E293B"}
            stroke={activeStep === 1 ? "#86EFAC" : "#334155"}
            strokeWidth="2"
            filter={activeStep === 1 ? "url(#glow)" : undefined}
          />
          <text x="435" y="202" fill="#FFF" fontSize="11" fontFamily="sans-serif" fontWeight="bold">
            tanh
          </text>
          <text x="435" y="230" fill={activeStep === 1 ? "#10B981" : "#64748B"} fontSize="10" fontFamily="monospace">
            c̃(t)
          </text>

          {/* Intermediate Multiplication of it and c̃t */}
          <path d="M 370 180 L 370 145 L 410 145" stroke={activeStep === 1 ? "#10B981" : "#475569"} strokeWidth="2" />
          <path d="M 450 180 L 450 145 L 410 145" stroke={activeStep === 1 ? "#10B981" : "#475569"} strokeWidth="2" />
          <circle cx="410" cy="145" r="12" fill="#0E1626" stroke={activeStep === 1 ? "#10B981" : "#334155"} strokeWidth="2" />
          <text x="406" y="149" fill="#FFF" fontSize="12" fontWeight="bold">
            ×
          </text>

          {/* 3. ADDITION NODE TO CELL STATE */}
          <path d="M 410 133 L 410 90" stroke={activeStep === 2 ? "#38BDF8" : "#475569"} strokeWidth="2.5" />
          <circle cx="410" cy="90" r="14" fill="#0E1626" stroke={activeStep === 2 ? "#38BDF8" : "#334155"} strokeWidth="2.5" />
          <text x="405" y="95" fill="#FFF" fontSize="15" fontWeight="bold">
            +
          </text>

          {/* 4. OUTPUT GATE BRANCH */}
          <path d="M 540 260 L 540 180" stroke={activeStep === 3 ? "#A855F7" : "#475569"} strokeWidth="2.5" />
          <rect
            x="520"
            y="180"
            width="40"
            height="36"
            rx="6"
            fill={activeStep === 3 ? "#A855F7" : "#1E293B"}
            stroke={activeStep === 3 ? "#D8B4FE" : "#334155"}
            strokeWidth="2"
            filter={activeStep === 3 ? "url(#glow)" : undefined}
          />
          <text x="534" y="203" fill="#FFF" fontSize="14" fontFamily="sans-serif" fontWeight="bold">
            σ
          </text>
          <text x="525" y="230" fill={activeStep === 3 ? "#A855F7" : "#64748B"} fontSize="10" fontFamily="monospace">
            o(t)
          </text>

          {/* Tanh from updated Cell State to Output Gate */}
          <path d="M 500 90 L 500 135 L 590 135" stroke={activeStep === 3 ? "#A855F7" : "#475569"} strokeWidth="2" />
          <rect x="480" y="120" width="40" height="28" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
          <text x="485" y="138" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">
            tanh
          </text>

          <path d="M 560 198 L 590 198 L 590 135" stroke={activeStep === 3 ? "#A855F7" : "#475569"} strokeWidth="2" />
          <circle cx="590" cy="135" r="13" fill="#0E1626" stroke={activeStep === 3 ? "#A855F7" : "#334155"} strokeWidth="2" />
          <text x="586" y="140" fill="#FFF" fontSize="13" fontWeight="bold">
            ×
          </text>

          {/* To hidden state and price head */}
          <path d="M 590 148 L 590 260" stroke={activeStep === 3 ? "#A855F7" : "#475569"} strokeWidth="2.5" />
          <path d="M 590 135 L 700 135" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="700" cy="135" r="6" fill="#38BDF8" />
          <text x="650" y="120" fill="#38BDF8" fontSize="11" fontFamily="monospace" fontWeight="bold">
            PREDICTED CLOSE: ŷ(t+1)
          </text>
        </svg>
      </div>

      {/* Step Explanation Card */}
      <div className="relative z-10 mt-6 p-4 rounded-lg bg-[#111B2E] border border-[#1E293B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span
              className="px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: steps[activeStep].color }}
            >
              {steps[activeStep].name}
            </span>
            <code className="text-xs text-slate-400 font-mono hidden md:inline">
              {steps[activeStep].formula}
            </code>
          </div>
          <p className="text-sm text-slate-300">{steps[activeStep].desc}</p>
        </div>
        <div className="text-xs text-slate-500 font-mono shrink-0">
          Cycle: <span className="text-sky-400 font-bold">{activeStep + 1}</span> of 4
        </div>
      </div>
    </div>
  );
}
export default LstmAnimation;
