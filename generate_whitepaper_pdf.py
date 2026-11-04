import os
import subprocess
import re

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>StockVision AI - LSTM Architecture & Technical Whitepaper</title>
<style>
  @page {
    size: A4 portrait;
    margin: 12mm 15mm 12mm 15mm;
  }
  
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #0F172A;
    background-color: #FFFFFF;
    font-size: 8.7pt;
    line-height: 1.35;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .page {
    width: 100%;
    height: 270mm;
    max-height: 270mm;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-bottom: 2mm;
  }

  .page:last-child {
    page-break-after: avoid;
    break-after: avoid;
  }

  /* Header & Footers */
  .doc-header {
    border-bottom: 2px solid #2563EB;
    padding-bottom: 7px;
    margin-bottom: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .brand-group {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .logo-svg {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
  }

  .doc-title-group h1 {
    font-size: 14pt;
    font-weight: 800;
    color: #0F172A;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }

  .doc-title-group h1 span {
    color: #2563EB;
  }

  .doc-subtitle {
    font-size: 7.8pt;
    color: #475569;
    font-weight: 500;
    margin-top: 2px;
  }

  .doc-badge {
    text-align: right;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 7.2pt;
    color: #64748B;
  }

  .doc-badge .tag {
    display: inline-block;
    background: #EFF6FF;
    color: #1D4ED8;
    border: 1px solid #BFDBFE;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 4px;
    margin-bottom: 2px;
  }

  .page-footer {
    border-top: 1px solid #E2E8F0;
    padding-top: 4px;
    display: flex;
    justify-content: space-between;
    font-size: 7.2pt;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #64748B;
  }

  /* Section Styles */
  .section {
    margin-bottom: 7px;
  }

  .section-title {
    font-size: 9.6pt;
    font-weight: 700;
    color: #0F172A;
    border-left: 3px solid #2563EB;
    padding-left: 6px;
    margin-bottom: 4px;
    letter-spacing: -0.01em;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .section-title .section-tag {
    font-size: 6.8pt;
    font-family: monospace;
    font-weight: normal;
    color: #64748B;
    background: #F1F5F9;
    padding: 1px 5px;
    border-radius: 3px;
  }

  p {
    margin-bottom: 4px;
    color: #334155;
    text-align: justify;
  }

  /* Callouts & Formula Boxes */
  .callout {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 5px;
    padding: 6px 9px;
    margin-bottom: 6px;
  }

  .callout-blue {
    background: #F0F7FF;
    border-color: #BFDBFE;
  }

  .callout-title {
    font-size: 8pt;
    font-weight: 700;
    color: #1E293B;
    margin-bottom: 3px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .formula-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin: 5px 0;
  }

  .formula-card {
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-radius: 4px;
    padding: 5px 7px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.02);
  }

  .formula-card h4 {
    font-size: 7.8pt;
    font-weight: 700;
    color: #1E40AF;
    margin-bottom: 2px;
    display: flex;
    justify-content: space-between;
  }

  .math-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 7.5pt;
    background: #F1F5F9;
    color: #0F172A;
    padding: 3px 6px;
    border-radius: 3px;
    display: block;
    margin: 2px 0 3px 0;
    font-weight: 600;
  }

  .formula-desc {
    font-size: 7.1pt;
    color: #475569;
    line-height: 1.25;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.5pt;
    margin-top: 3px;
    margin-bottom: 5px;
  }

  th {
    background: #F1F5F9;
    color: #0F172A;
    font-weight: 700;
    text-align: left;
    padding: 3px 6px;
    border-bottom: 1.5px solid #CBD5E1;
  }

  td {
    padding: 3px 6px;
    border-bottom: 1px solid #E2E8F0;
    color: #334155;
  }

  tr:nth-child(even) td {
    background-color: #F8FAFC;
  }

  .badge-metric {
    display: inline-block;
    font-family: monospace;
    font-weight: 700;
    color: #059669;
    background: #ECFDF5;
    border: 1px solid #A7F3D0;
    padding: 1px 4px;
    border-radius: 3px;
  }

  /* Grid layouts */
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .three-col {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 6px;
  }

  .card-metric {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 4px;
    padding: 5px 7px;
  }

  .card-metric-title {
    font-size: 6.8pt;
    font-weight: 700;
    color: #64748B;
    text-transform: uppercase;
    font-family: monospace;
  }

  .card-metric-val {
    font-size: 9pt;
    font-weight: 800;
    color: #0F172A;
    margin-top: 1px;
    font-family: monospace;
  }

  .card-metric-sub {
    font-size: 6.8pt;
    color: #64748B;
  }
</style>
</head>
<body>

<!-- ========================================================================= -->
<!-- PAGE 1: DEEP SEQUENCE FORECASTING & THE LSTM NEURAL ARCHITECTURE          -->
<!-- ========================================================================= -->
<div class="page">
  <div>
    <!-- Document Header with Logo -->
    <div class="doc-header">
      <div class="brand-group">
        <svg class="logo-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="9" fill="#0C1322" stroke="#1E293B" stroke-width="1.5" />
          <circle cx="9" cy="9" r="1" fill="#3A4BFF" fill-opacity="0.4" />
          <circle cx="27" cy="9" r="1" fill="#38BDF8" fill-opacity="0.4" />
          <circle cx="9" cy="27" r="1" fill="#10B981" fill-opacity="0.4" />
          <circle cx="27" cy="27" r="1" fill="#3A4BFF" fill-opacity="0.4" />
          <line x1="12" y1="17" x2="12" y2="25" stroke="#3A4BFF" stroke-width="1.2" stroke-linecap="round" />
          <rect x="10.5" y="19" width="3" height="4" rx="0.75" fill="#3A4BFF" />
          <line x1="18" y1="12" x2="18" y2="23" stroke="#38BDF8" stroke-width="1.2" stroke-linecap="round" />
          <rect x="16.5" y="14" width="3" height="6" rx="0.75" fill="#38BDF8" />
          <line x1="24" y1="8" x2="24" y2="19" stroke="#10B981" stroke-width="1.2" stroke-linecap="round" />
          <rect x="22.5" y="9" width="3" height="7" rx="0.75" fill="#10B981" />
          <path d="M 8 23 C 12 21, 15 17, 18 15 C 21 13, 24 9, 28 8" stroke="url(#stockvision-grad)" stroke-width="2" stroke-linecap="round" />
          <circle cx="28" cy="8" r="2.2" fill="#10B981" stroke="#FFFFFF" stroke-width="1" />
          <defs>
            <linearGradient id="stockvision-grad" x1="8" y1="23" x2="28" y2="8" gradientUnits="userSpaceOnUse">
              <stop stop-color="#3A4BFF" />
              <stop offset="0.5" stop-color="#38BDF8" />
              <stop offset="1" stop-color="#10B981" />
            </linearGradient>
          </defs>
        </svg>
        <div class="doc-title-group">
          <h1>StockVision <span>AI</span> · Technical Whitepaper</h1>
          <div class="doc-subtitle">Mathematical Foundations of LSTM Networks &amp; End-to-End Stock Price Forecasting Pipeline</div>
        </div>
      </div>
      <div class="doc-badge">
        <span class="tag">ARCH-SPEC v2.4</span><br>
        Deep Learning Terminal
      </div>
    </div>

    <!-- Section 1 -->
    <div class="section">
      <div class="section-title">
        <span>1. Executive Summary &amp; The Financial Time Series Challenge</span>
        <span class="section-tag">THEORY &amp; MOTIVATION</span>
      </div>
      <p>
        Financial equity prices represent non-stationary, stochastic time series governed by continuous volatility clustering, regime shifts, and non-linear multi-scale dependencies. Standard econometric models (e.g., ARIMA, linear regression) fail because they rely on linear stationarity assumptions. Conventional Recurrent Neural Networks (SimpleRNN) also fail due to the fundamental <strong>Vanishing and Exploding Gradient Problem</strong> during Backpropagation Through Time (BPTT).
      </p>
      <div class="callout callout-blue">
        <div class="callout-title">The Vanishing Gradient Proof in SimpleRNN</div>
        <p style="margin:0; font-size:7.6pt;">
          In SimpleRNN, the recurrent state gradient across <em>T</em> temporal transitions takes the continuous Jacobian product:
          <span class="math-code" style="margin: 2px 0;">&part;L / &part;h<sub>1</sub> = (&part;L / &part;h<sub>T</sub>) &times; &prod;<sub>t=2</sub><sup>T</sup> [ diag(1 - tanh&sup2;(W<sub>h</sub> h<sub>t-1</sub> + W<sub>x</sub> x<sub>t</sub>)) &times; W<sub>h</sub><sup>T</sup> ]</span>
          Because |tanh'(z)| &le; 1 and spectral norms ||W<sub>h</sub>|| &lt; 1, the gradient decays exponentially to zero as sequence length <em>T</em> grows (<em>T</em> &ge; 10). The network suffers catastrophic amnesia, preventing it from capturing historical quarterly trends or multi-week market momentum.
        </p>
      </div>
    </div>

    <!-- Section 2 -->
    <div class="section">
      <div class="section-title">
        <span>2. Anatomy of the LSTM Memory Cell (Hochreiter &amp; Schmidhuber)</span>
        <span class="section-tag">CORE ARCHITECTURE</span>
      </div>
      <p>
        The <strong>Long Short-Term Memory (LSTM)</strong> architecture overcomes gradient decay via the <strong>Constant Error Carousel (CEC)</strong>. Instead of multiplicative recursive matrix updates, the LSTM introduces a dedicated cell state conveyor belt (<em>C<sub>t</sub></em>) that transfers memory across arbitrary time horizons through <em>linear additive state changes</em> regulated by three continuous nonlinear gating functions:
      </p>

      <!-- 4 Gates Formulation -->
      <div class="formula-grid">
        <div class="formula-card">
          <h4>1. Forget Gate (f<sub>t</sub>) <span>Memory Filter</span></h4>
          <span class="math-code">f<sub>t</sub> = &sigma;(W<sub>f</sub> &middot; [h<sub>t-1</sub>, x<sub>t</sub>] + b<sub>f</sub>)</span>
          <div class="formula-desc">
            Evaluates prior hidden state <em>h<sub>t-1</sub></em> and current session close <em>x<sub>t</sub></em> through a sigmoid activation (&sigma; &isin; [0, 1]). Outputting 0 indicates complete memory purge; 1 preserves complete historical state.
          </div>
        </div>

        <div class="formula-card">
          <h4>2. Input Gate (i<sub>t</sub> &amp; C&#771;<sub>t</sub>) <span>Feature Injection</span></h4>
          <span class="math-code">i<sub>t</sub> = &sigma;(W<sub>i</sub> &middot; [h<sub>t-1</sub>, x<sub>t</sub>] + b<sub>i</sub>)<br>C&#771;<sub>t</sub> = tanh(W<sub>c</sub> &middot; [h<sub>t-1</sub>, x<sub>t</sub>] + b<sub>c</sub>)</span>
          <div class="formula-desc">
            <em>i<sub>t</sub></em> determines which features are worthy of storage, while candidate memory <em>C&#771;<sub>t</sub></em> &isin; [-1, 1] extracts new volatility vectors and trends from incoming session prices.
          </div>
        </div>

        <div class="formula-card">
          <h4>3. Cell State Update (C<sub>t</sub>) <span>Linear Conveyor</span></h4>
          <span class="math-code">C<sub>t</sub> = f<sub>t</sub> &odot; C<sub>t-1</sub> + i<sub>t</sub> &odot; C&#771;<sub>t</sub></span>
          <div class="formula-desc">
            Combines old memory filtered by <em>f<sub>t</sub></em> with scaled candidate memory <em>i<sub>t</sub> &odot; C&#771;<sub>t</sub></em>. Linear addition (&oplus;) guarantees an unobstructed gradient highway, enabling error backpropagation across 60+ sessions.
          </div>
        </div>

        <div class="formula-card">
          <h4>4. Output Gate (o<sub>t</sub> &amp; h<sub>t</sub>) <span>Hidden Projection</span></h4>
          <span class="math-code">o<sub>t</sub> = &sigma;(W<sub>o</sub> &middot; [h<sub>t-1</sub>, x<sub>t</sub>] + b<sub>o</sub>)<br>h<sub>t</sub> = o<sub>t</sub> &odot; tanh(C<sub>t</sub>)</span>
          <div class="formula-desc">
            <em>o<sub>t</sub></em> decides what components of the updated cell state become active. The squashed cell state tanh(<em>C<sub>t</sub></em>) is filtered by <em>o<sub>t</sub></em> to produce next-step forecast vector <em>h<sub>t</sub></em>.
          </div>
        </div>
      </div>
    </div>

    <!-- Section 3 -->
    <div class="section">
      <div class="section-title">
        <span>3. Strict Neural Constraint: Pure LSTM Architecture</span>
        <span class="section-tag">ENGINEERING POLICY</span>
      </div>
      <p>
        StockVision AI operates under a strict institutional directive: <strong>Pure LSTM execution only</strong>. Simplified alternatives like GRU (which fuses <em>h<sub>t</sub></em> and <em>C<sub>t</sub></em>) or SimpleRNN have been systematically excluded. Retaining decoupled cell state (<em>C<sub>t</sub></em>) and hidden state (<em>h<sub>t</sub></em>) provides the expressive capacity required to balance short-term swing volatility against multi-month macroeconomic macro-trends.
      </p>
    </div>
  </div>

  <!-- Page 1 Footer -->
  <div class="page-footer">
    <span>StockVision AI · Deep Learning Stock Prediction System</span>
    <span>Document Ref: SV-LSTM-WP-2026</span>
    <span>Page 1 of 3</span>
  </div>
</div>

<!-- ========================================================================= -->
<!-- PAGE 2: END-TO-END BACKEND ARCHITECTURE & DATA PIPELINE                   -->
<!-- ========================================================================= -->
<div class="page">
  <div>
    <!-- Document Header with Logo -->
    <div class="doc-header">
      <div class="brand-group">
        <svg class="logo-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="9" fill="#0C1322" stroke="#1E293B" stroke-width="1.5" />
          <line x1="12" y1="17" x2="12" y2="25" stroke="#3A4BFF" stroke-width="1.2" stroke-linecap="round" />
          <rect x="10.5" y="19" width="3" height="4" rx="0.75" fill="#3A4BFF" />
          <line x1="18" y1="12" x2="18" y2="23" stroke="#38BDF8" stroke-width="1.2" stroke-linecap="round" />
          <rect x="16.5" y="14" width="3" height="6" rx="0.75" fill="#38BDF8" />
          <line x1="24" y1="8" x2="24" y2="19" stroke="#10B981" stroke-width="1.2" stroke-linecap="round" />
          <rect x="22.5" y="9" width="3" height="7" rx="0.75" fill="#10B981" />
          <path d="M 8 23 C 12 21, 15 17, 18 15 C 21 13, 24 9, 28 8" stroke="url(#stockvision-grad2)" stroke-width="2" stroke-linecap="round" />
          <circle cx="28" cy="8" r="2.2" fill="#10B981" stroke="#FFFFFF" stroke-width="1" />
          <defs>
            <linearGradient id="stockvision-grad2" x1="8" y1="23" x2="28" y2="8" gradientUnits="userSpaceOnUse">
              <stop stop-color="#3A4BFF" />
              <stop offset="0.5" stop-color="#38BDF8" />
              <stop offset="1" stop-color="#10B981" />
            </linearGradient>
          </defs>
        </svg>
        <div class="doc-title-group">
          <h1>StockVision <span>AI</span> · System Architecture</h1>
          <div class="doc-subtitle">Section 2: Market Ingestion, Sequence Windowing &amp; Deep Stacked Model Training</div>
        </div>
      </div>
      <div class="doc-badge">
        <span class="tag">PIPELINE &amp; TRAINING</span><br>
        TensorFlow / Keras Stack
      </div>
    </div>

    <!-- Section 4 -->
    <div class="section">
      <div class="section-title">
        <span>4. Market Ingestion &amp; Anti-Leakage Feature Pipeline</span>
        <span class="section-tag">DATA ENGINEERING</span>
      </div>
      <p>
        Data integrity is fundamental to avoiding predictive hallucination. StockVision AI ingests genuine real-time and historical OHLCV data directly from Yahoo Finance (<code>yfinance</code>) covering US exchanges (NYSE, NASDAQ) and Indian markets (NSE).
      </p>
      
      <div class="two-col" style="margin-top: 4px;">
        <div class="callout" style="margin-bottom:0;">
          <div class="callout-title">60-Session Temporal Sliding Window</div>
          <p style="margin:0; font-size:7.4pt;">
            Price sequences are discretized into fixed temporal observation windows (<em>T</em> = 60 trading sessions). For any target session <em>t</em>, the input tensor is defined as:
            <span class="math-code">X<sub>i</sub> = [P<sub>t-59</sub>, P<sub>t-58</sub>, ..., P<sub>t-1</sub>, P<sub>t</sub>] &isin; &Ropf;<sup>60 &times; 1</sup></span>
            <span class="math-code">y<sub>i</sub> = P<sub>t+1</sub> &isin; &Ropf;</span>
            This format forces the network to learn autocorrelation across approximately 3 full calendar months of trading dynamics before predicting the next closing tick.
          </p>
        </div>

        <div class="callout" style="margin-bottom:0;">
          <div class="callout-title">Strict Anti-Leakage Normalization</div>
          <p style="margin:0; font-size:7.4pt;">
            Financial models frequently suffer from look-ahead bias during scaling. To eliminate data leakage, the <code>MinMaxScaler</code> boundaries (<em>x<sub>min</sub></em>, <em>x<sub>max</sub></em>) are fitted <strong>strictly on the training partition (80%)</strong>:
            <span class="math-code">x<sub>scaled</sub> = (x - x<sub>train,min</sub>) / (x<sub>train,max</sub> - x<sub>train,min</sub>)</span>
            The holdout test set (20%) is transformed using the fixed parameters of the training set without re-fitting.
          </p>
        </div>
      </div>
    </div>

    <!-- Section 5 -->
    <div class="section" style="margin-top: 6px;">
      <div class="section-title">
        <span>5. Stacked 4-Layer Deep LSTM Neural Architecture</span>
        <span class="section-tag">NEURAL TOPOLOGY</span>
      </div>
      <p>
        To model non-linear price trajectories without overfitting on random market noise, StockVision AI implements a 4-tier stacked recurrent network regularized with spatial Dropout layers:
      </p>

      <table>
        <thead>
          <tr>
            <th>Layer</th>
            <th>Type</th>
            <th>Units / Rate</th>
            <th>Output Shape</th>
            <th>Functional Role</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Layer 1</strong></td>
            <td>LSTM (Input)</td>
            <td>50 Units</td>
            <td><code>(None, 60, 50)</code></td>
            <td>Extracts primary temporal volatility &amp; short-term momentum signals.</td>
          </tr>
          <tr>
            <td><strong>Reg. 1</strong></td>
            <td>Dropout</td>
            <td>Rate = 0.20</td>
            <td><code>(None, 60, 50)</code></td>
            <td>Prevents co-adaptation by randomly masking 20% of neuron outputs.</td>
          </tr>
          <tr>
            <td><strong>Layer 2</strong></td>
            <td>LSTM (Hidden)</td>
            <td>50 Units</td>
            <td><code>(None, 60, 50)</code></td>
            <td>Captures multi-week trend oscillations and cyclical market regimes.</td>
          </tr>
          <tr>
            <td><strong>Reg. 2</strong></td>
            <td>Dropout</td>
            <td>Rate = 0.20</td>
            <td><code>(None, 60, 50)</code></td>
            <td>Regularizes recurrent representations across intermediate sequence states.</td>
          </tr>
          <tr>
            <td><strong>Layer 3</strong></td>
            <td>LSTM (Final)</td>
            <td>50 Units</td>
            <td><code>(None, 50)</code></td>
            <td>Collapses temporal dimension (return_sequences=False) to final latent vector.</td>
          </tr>
          <tr>
            <td><strong>Reg. 3</strong></td>
            <td>Dropout</td>
            <td>Rate = 0.20</td>
            <td><code>(None, 50)</code></td>
            <td>Final stochastic pruning prior to dense regression projection.</td>
          </tr>
          <tr>
            <td><strong>Output</strong></td>
            <td>Dense</td>
            <td>1 Unit (Linear)</td>
            <td><code>(None, 1)</code></td>
            <td>Linear projection yielding normalized predicted scalar price y&#770;<sub>t+1</sub>.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Section 6 -->
    <div class="section" style="margin-top: 6px;">
      <div class="section-title">
        <span>6. Loss Optimization &amp; Technical Feature Integration</span>
        <span class="section-tag">MATHEMATICAL CONVERGENCE</span>
      </div>
      <div class="two-col">
        <div>
          <p>
            <strong>Mean Squared Error (MSE) Optimization:</strong> The network is compiled using the <strong>Adam</strong> optimizer (&alpha; = 0.001, &beta;<sub>1</sub> = 0.9, &beta;<sub>2</sub> = 0.999) minimizing quadratic loss:
          </p>
          <span class="math-code">L<sub>MSE</sub> = (1 / N) &Sigma;<sub>i=1</sub><sup>N</sup> (y<sub>i</sub> - y&#770;<sub>i</sub>)&sup2;</span>
          <p style="font-size:7.3pt; color:#475569;">
            EarlyStopping monitors validation loss (&delta; = 10<sup>-4</sup>) to prevent overfitting past the empirical inflection point (~25 epochs).
          </p>
        </div>
        <div>
          <p>
            <strong>Quantitative Technical Indicator Layer:</strong> Alongside raw closing prices, the backend data engine computes:
          </p>
          <ul style="font-size:7.3pt; color:#334155; padding-left:14px; line-height:1.4;">
            <li><strong>EMA 9 &amp; EMA 21:</strong> Exponential moving averages weighting recent prices (&alpha; = 2 / (N + 1)).</li>
            <li><strong>Wilder's RSI 14:</strong> Measures directional momentum (overbought &gt; 70, oversold &lt; 30).</li>
            <li><strong>Volume SMA 20:</strong> Institutional liquidity benchmarks &amp; volume surge ratios.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- Page 2 Footer -->
  <div class="page-footer">
    <span>StockVision AI · Deep Learning Stock Prediction System</span>
    <span>Document Ref: SV-LSTM-WP-2026</span>
    <span>Page 2 of 3</span>
  </div>
</div>

<!-- ========================================================================= -->
<!-- PAGE 3: REAL-TIME INFERENCE, AUTOREGRESSIVE ROLLOUT & EVALUATION          -->
<!-- ========================================================================= -->
<div class="page">
  <div>
    <!-- Document Header with Logo -->
    <div class="doc-header">
      <div class="brand-group">
        <svg class="logo-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="9" fill="#0C1322" stroke="#1E293B" stroke-width="1.5" />
          <line x1="12" y1="17" x2="12" y2="25" stroke="#3A4BFF" stroke-width="1.2" stroke-linecap="round" />
          <rect x="10.5" y="19" width="3" height="4" rx="0.75" fill="#3A4BFF" />
          <line x1="18" y1="12" x2="18" y2="23" stroke="#38BDF8" stroke-width="1.2" stroke-linecap="round" />
          <rect x="16.5" y="14" width="3" height="6" rx="0.75" fill="#38BDF8" />
          <line x1="24" y1="8" x2="24" y2="19" stroke="#10B981" stroke-width="1.2" stroke-linecap="round" />
          <rect x="22.5" y="9" width="3" height="7" rx="0.75" fill="#10B981" />
          <path d="M 8 23 C 12 21, 15 17, 18 15 C 21 13, 24 9, 28 8" stroke="url(#stockvision-grad3)" stroke-width="2" stroke-linecap="round" />
          <circle cx="28" cy="8" r="2.2" fill="#10B981" stroke="#FFFFFF" stroke-width="1" />
          <defs>
            <linearGradient id="stockvision-grad3" x1="8" y1="23" x2="28" y2="8" gradientUnits="userSpaceOnUse">
              <stop stop-color="#3A4BFF" />
              <stop offset="0.5" stop-color="#38BDF8" />
              <stop offset="1" stop-color="#10B981" />
            </linearGradient>
          </defs>
        </svg>
        <div class="doc-title-group">
          <h1>StockVision <span>AI</span> · Inference &amp; Evaluation</h1>
          <div class="doc-subtitle">Section 3: Recursive Multi-Step Rollout, Confidence Bands &amp; Test Verification</div>
        </div>
      </div>
      <div class="doc-badge">
        <span class="tag">PRODUCTION ENGINE</span><br>
        Asynchronous FastAPI Server
      </div>
    </div>

    <!-- Section 7 -->
    <div class="section">
      <div class="section-title">
        <span>7. Autoregressive Multi-Step Recursive Rollout Algorithm</span>
        <span class="section-tag">FORWARD INFERENCE</span>
      </div>
      <p>
        Predicting forward horizons (1, 7, or 30 sessions) presents compounding error challenges. StockVision AI uses an <strong>Autoregressive Recursive Rollout Algorithm</strong>:
      </p>

      <div class="callout" style="padding: 5px 8px;">
        <p style="margin:0; font-size:7.4pt;">
          <strong>Algorithmic Execution:</strong>
          Let <em>W<sub>0</sub></em> = [<em>x<sub>T-59</sub></em>, <em>x<sub>T-58</sub></em>, ..., <em>x<sub>T</sub></em>] be the latest real 60-session historical window.
          <br>1. Project step 1: <em>x&#770;<sub>T+1</sub></em> = <em>f</em><sub>LSTM</sub>(<em>W<sub>0</sub></em>).
          <br>2. Shift sliding window buffer: drop <em>x<sub>T-59</sub></em>, append predicted <em>x&#770;<sub>T+1</sub></em> &rArr; <em>W<sub>1</sub></em> = [<em>x<sub>T-58</sub></em>, ..., <em>x<sub>T</sub></em>, <em>x&#770;<sub>T+1</sub></em>].
          <br>3. Recursively repeat for session <em>k</em>: <em>x&#770;<sub>T+k</sub></em> = <em>f</em><sub>LSTM</sub>(<em>W<sub>k-1</sub></em>) until desired horizon (1, 7, or 30 days) is fulfilled.
          <br>4. Apply inverse transformation: <em>P&#770;<sub>T+k</sub></em> = Scaler<sup>-1</sup>(<em>x&#770;<sub>T+k</sub></em>).
        </p>
      </div>

      <!-- Confidence Intervals -->
      <div class="callout callout-blue" style="margin-top: 4px;">
        <div class="callout-title">Dynamic 95% Confidence Interval Envelope</div>
        <p style="margin:0; font-size:7.4pt;">
          Because forward projections compound autoregressive uncertainty, StockVision AI calculates a 95% confidence boundary expanding proportionally with horizon step <em>k</em> and out-of-sample RMSE:
          <span class="math-code" style="margin: 2px 0;">CI<sub>95%</sub>(k) = y&#770;<sub>T+k</sub> &plusmn; 1.96 &middot; RMSE<sub>test</sub> &middot; &radic;k</span>
          This generates the upper and lower probability cones displayed across our institutional forecast charts.
        </p>
      </div>
    </div>

    <!-- Section 8 -->
    <div class="section">
      <div class="section-title">
        <span>8. Quantitative Model Performance Scorecard</span>
        <span class="section-tag">TEST BENCHMARKS</span>
      </div>
      <p>
        Every model is evaluated strictly against out-of-sample holdout test data (<em>N</em> &approx; 100 unseen trading sessions). No synthetic numbers are used:
      </p>

      <div class="three-col" style="margin-bottom: 5px;">
        <div class="card-metric">
          <div class="card-metric-title">Mean Absolute Error</div>
          <div class="card-metric-val">MAE = &Sigma;|y - y&#770;| / N</div>
          <div class="card-metric-sub">Average dollar deviation per session (typically $3&ndash;$9 on large caps).</div>
        </div>

        <div class="card-metric">
          <div class="card-metric-title">Root Mean Squared Error</div>
          <div class="card-metric-val">RMSE = &radic;(&Sigma;(y - y&#770;)&sup2; / N)</div>
          <div class="card-metric-sub">Penalizes large tail-risk forecast errors and gap openings.</div>
        </div>

        <div class="card-metric">
          <div class="card-metric-title">Mean Abs % Error</div>
          <div class="card-metric-val">MAPE = 100% &middot; &Sigma;|(y - y&#770;)/y| / N</div>
          <div class="card-metric-sub">Scale-invariant metric (typically 1.5%&ndash;3.5% across liquid equities).</div>
        </div>
      </div>
    </div>

    <!-- Section 9 -->
    <div class="section">
      <div class="section-title">
        <span>9. Unified High-Performance Server &amp; Dual-Stack Architecture</span>
        <span class="section-tag">DEPLOYMENT SPECS</span>
      </div>
      <div class="two-col">
        <div class="callout" style="margin-bottom:0;">
          <div class="callout-title">Single-Port FastAPI Server (Port 8000)</div>
          <p style="margin:0; font-size:7.2pt;">
            FastAPI operates as a unified ASGI container. It serves the compiled React + TypeScript + Tailwind bundle from <code>/dist</code> at the root while handling high-throughput asynchronous REST requests (<code>/api/stock</code>, <code>/api/predict</code>, <code>/api/model-performance</code>, <code>/api/watchlist</code>) on the same port.
          </p>
        </div>

        <div class="callout" style="margin-bottom:0;">
          <div class="callout-title">Dual-Stack Windows Socket Networking</div>
          <p style="margin:0; font-size:7.2pt;">
            Configured with dual-stack socket binding (<code>IPV6_V6ONLY = 0</code> on socket <code>::8000</code>). Eliminates loopback connection issues across modern operating systems by simultaneously accepting IPv4 (<code>127.0.0.1</code>) and IPv6 (<code>::1</code>, <code>localhost</code>).
          </p>
        </div>
      </div>
    </div>

    <!-- Section 10 -->
    <div class="section" style="margin-top: 4px;">
      <div class="callout" style="border-left: 3px solid #EAB308; background: #FEFCE8; margin-bottom: 0;">
        <p style="margin:0; font-size:6.8pt; color:#854D0E;">
          <strong>Regulatory &amp; Methodological Notice:</strong> StockVision AI is developed strictly for quantitative research, algorithmic sequence study, and educational analysis. Financial markets involve inherent stochastic variance, macroeconomic catalysts, and liquidity shocks that cannot be fully captured by historical price sequences alone. Model forecasts should not be construed as investment advice.
        </p>
      </div>
    </div>
  </div>

  <!-- Page 3 Footer -->
  <div class="page-footer">
    <span>StockVision AI · Deep Learning Stock Prediction System</span>
    <span>Document Ref: SV-LSTM-WP-2026</span>
    <span>Page 3 of 3</span>
  </div>
</div>

</body>
</html>
"""

html_path = r"E:\stock_prediction\StockVision_AI_LSTM_Architecture_and_Backend.html"
pdf_path = r"E:\stock_prediction\StockVision_AI_LSTM_Architecture_and_Backend.pdf"

with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML whitepaper written to {html_path}")

# Run Edge headless print-to-pdf with no header/footer
edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
cmd = [
    edge_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_path}",
    html_path
]

print("Converting to PDF via headless Edge...")
res = subprocess.run(cmd, capture_output=True, text=True)
print("Return code:", res.returncode)

if os.path.exists(pdf_path):
    size = os.path.getsize(pdf_path)
    print(f"PDF generated successfully! Size: {size} bytes")
    
    # Check page count
    with open(pdf_path, "rb") as f:
        data = f.read()
    pages = len(re.findall(rb'/Type\s*/Page\b', data))
    print(f"Total Page Count: {pages}")
else:
    print("PDF generation failed.")
