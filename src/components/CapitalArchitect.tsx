import React, { useState, useEffect } from "react";
import { Play, TrendingUp, Cpu, Copy, Check, Info, ShieldAlert, Award, ChevronDown, ChevronUp } from "lucide-react";
import { StrategyResponse } from "../types";

export function CapitalArchitect() {
  const [interest, setInterest] = useState("crypto_arbitrage");
  const [customInterestText, setCustomInterestText] = useState("");
  const [riskTolerance, setRiskTolerance] = useState("Medium");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState<StrategyResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Compound simulator state
  const [initialCapital, setInitialCapital] = useState<number>(1000);
  const [dailyRate, setDailyRate] = useState<number>(0.4); // 0.4% daily (~12% monthly compounding)
  const [leakRate, setLeakRate] = useState<number>(0.05); // 0.05% slippage/server fee
  const [simDays, setSimDays] = useState<number>(180);
  const [compoundingFreq, setCompoundingFreq] = useState<string>("daily");
  const [simulationData, setSimulationData] = useState<{ day: number; balance: number; netProfit: number }[]>([]);

  // Predefined interests
  const interests = [
    { value: "crypto_arbitrage", label: "M2M Flash-Loan Crypto Arbitrage" },
    { value: "api_saas_wrapper", label: "Autonomous Micro-SaaS Agent API Wrapper" },
    { value: "scraping_arbitrage", label: "Web Scraping E-Commerce Lead Arbitrage" },
    { value: "index_rebalance", label: "Statistical Arbitrage & Automated Index Rebalancing" },
    { value: "custom", label: "Custom System Concept..." }
  ];

  const handleGenerateBlueprint = async () => {
    setLoading(true);
    setApiError(null);
    const selectedInterest = interest === "custom" ? customInterestText : interests.find(i => i.value === interest)?.label || interest;

    if (!selectedInterest || selectedInterest.trim() === "") {
      setApiError("Please specify a system concept or select one from the dropdown.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/ai/suggest-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interest: selectedInterest,
          riskTolerance,
          skillLevel,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate strategy. Make sure GEMINI_API_KEY is configured.");
      }

      const data: StrategyResponse = await res.json();
      setStrategy(data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const copyCodeToClipboard = () => {
    if (strategy?.codeSnippet?.code) {
      navigator.clipboard.writeText(strategy.codeSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Run simulation on parameter changes
  useEffect(() => {
    let currentBalance = initialCapital;
    const dataList = [{ day: 0, balance: initialCapital, netProfit: 0 }];
    const intervals = compoundingFreq === "daily" ? 1 : compoundingFreq === "weekly" ? 7 : 30;

    for (let day = 1; day <= simDays; day++) {
      if (day % intervals === 0) {
        // Compound rate is applied for the period
        const periodFactor = intervals;
        const grossReturn = currentBalance * ((dailyRate / 100) * periodFactor);
        const slippageLeak = currentBalance * ((leakRate / 100) * periodFactor);
        currentBalance = Math.max(0, currentBalance + grossReturn - slippageLeak);
      }
      
      if (day % Math.max(1, Math.round(simDays / 15)) === 0 || day === simDays) {
        dataList.push({
          day,
          balance: parseFloat(currentBalance.toFixed(2)),
          netProfit: parseFloat((currentBalance - initialCapital).toFixed(2))
        });
      }
    }
    setSimulationData(dataList);
  }, [initialCapital, dailyRate, leakRate, simDays, compoundingFreq]);

  // SVG chart parameters
  const maxVal = Math.max(...simulationData.map(d => d.balance)) || 1;
  const minVal = initialCapital;
  const padding = 40;
  const chartHeight = 220;
  const chartWidth = 500;

  const points = simulationData
    .map((d, index) => {
      const x = padding + (index / (simulationData.length - 1)) * (chartWidth - padding * 2);
      const ratio = maxVal === minVal ? 0.5 : (d.balance - minVal) / (maxVal - minVal);
      const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-6" id="capital-architect-container">
      {/* Introduction Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-900/40 p-5 rounded-xl shadow-md">
        <div className="flex items-center space-x-3 mb-2">
          <TrendingUp className="h-6 w-6 text-emerald-400" />
          <h2 className="text-lg font-mono font-medium text-emerald-300">Automated Financial Independence Workstation</h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          Achieve economic sovereignty by designing server-side capital systems that operate 24/7 without human interaction. This workstation provides system architecture simulation, real-world algorithmic templates, and compounding mathematics calculators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* strategy configurations */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800/80 p-5 rounded-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-mono text-slate-300 border-b border-slate-800 pb-2 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" /> System Blueprint Generator
            </h3>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Sovereign Finance Focus</label>
              <select
                className="w-full bg-slate-950 border border-slate-800 rounded-md py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
              >
                {interests.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </div>

            {interest === "custom" && (
              <div className="mt-2">
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Custom Automation Concept</label>
                <textarea
                  className="w-full bg-slate-950 border border-slate-800 rounded-md py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono placeholder:text-slate-600"
                  rows={2}
                  placeholder="e.g. scraping arbitrage between two digital asset APIs"
                  value={customInterestText}
                  onChange={(e) => setCustomInterestText(e.target.value)}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Risk Exposure</label>
                <div className="flex gap-1.5">
                  {["Low", "Medium", "High"].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRiskTolerance(r)}
                      className={`flex-1 py-1 px-2 rounded text-[10px] font-mono border transition-all ${
                        riskTolerance === r
                          ? "bg-emerald-950/60 text-emerald-400 border-emerald-500"
                          : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Coding Competency</label>
                <div className="flex gap-1.5">
                  {["Beginner", "Intermediate", "Advanced"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSkillLevel(s)}
                      className={`flex-1 py-1 px-1 rounded text-[10px] font-mono border transition-all ${
                        skillLevel === s
                          ? "bg-cyan-950/60 text-cyan-400 border-cyan-500"
                          : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {s.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/60 mt-6">
            <button
              onClick={handleGenerateBlueprint}
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:text-slate-400 text-white font-mono font-medium py-2 px-4 rounded-md text-xs shadow-md transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin inline-block h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                  <span>Synthesizing System Blueprint...</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-white" />
                  <span>Generate M2M Capital Strategy</span>
                </>
              )}
            </button>
            {apiError && (
              <p className="text-[10px] text-rose-400 font-mono mt-2 flex items-center gap-1.5 bg-rose-950/30 p-2 border border-rose-950/70 rounded">
                <ShieldAlert className="h-3 w-3 shrink-0" />
                <span>{apiError}</span>
              </p>
            )}
          </div>
        </div>

        {/* Live math compound simulator */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800/80 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-mono text-slate-300 border-b border-slate-800 pb-2 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" /> Server-Run Capital Growth Simulator
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Starting Capital ($)</label>
              <input
                type="number"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-200 font-mono text-xs focus:outline-none"
                value={initialCapital}
                onChange={(e) => setInitialCapital(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Daily Bot Return (%)</label>
              <input
                type="number"
                step="0.05"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-200 font-mono text-xs focus:outline-none"
                value={dailyRate}
                onChange={(e) => setDailyRate(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Slippage & Cost (%)</label>
              <input
                type="number"
                step="0.01"
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-200 font-mono text-xs focus:outline-none"
                value={leakRate}
                onChange={(e) => setLeakRate(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Interval Frequency</label>
              <select
                className="w-full bg-slate-950 border border-slate-800 rounded py-1 px-2 text-slate-200 font-mono text-xs focus:outline-none"
                value={compoundingFreq}
                onChange={(e) => setCompoundingFreq(e.target.value)}
              >
                <option value="daily">Daily Compound</option>
                <option value="weekly">Weekly Compound</option>
                <option value="monthly">Monthly Compound</option>
              </select>
            </div>
          </div>

          {/* SVG Line Chart */}
          <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/80 relative flex flex-col justify-center items-center">
            <span className="absolute top-2 right-3 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-1.5 py-0.5 rounded">
              Final Balance: ${simulationData[simulationData.length - 1]?.balance.toLocaleString()}
            </span>
            <span className="absolute top-2 left-3 text-[10px] font-mono text-slate-500">
              Interest Horizon Chart ({simDays} days)
            </span>
            <div className="w-full h-[180px] mt-4">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                {/* Grid lines */}
                <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#1e293b" strokeDasharray="3,3" />
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#1e293b" />
                
                {/* Horizontal Min/Max values */}
                <text x={padding - 10} y={padding + 4} textAnchor="end" className="fill-slate-500 font-mono text-[10px]">
                  ${Math.round(maxVal).toLocaleString()}
                </text>
                <text x={padding - 10} y={chartHeight - padding + 4} textAnchor="end" className="fill-slate-500 font-mono text-[10px]">
                  ${Math.round(minVal).toLocaleString()}
                </text>

                {/* Line Path */}
                {simulationData.length > 1 && (
                  <>
                    <polyline fill="none" stroke="url(#emerald-gradient)" strokeWidth="2.5" points={points} />
                    {/* Dots at milestones */}
                    {simulationData.filter((_, i) => i % 3 === 0 || i === simulationData.length - 1).map((d, index, arr) => {
                      const idx = simulationData.indexOf(d);
                      const x = padding + (idx / (simulationData.length - 1)) * (chartWidth - padding * 2);
                      const ratio = maxVal === minVal ? 0.5 : (d.balance - minVal) / (maxVal - minVal);
                      const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
                      return (
                        <g key={d.day}>
                          <circle cx={x} cy={y} r="3" className="fill-emerald-400" />
                          {index === arr.length - 1 && (
                            <text x={x - 10} y={y - 10} className="fill-emerald-400 font-mono text-[9px] font-bold">
                              ${Math.round(d.balance).toLocaleString()}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}

                {/* Gradient Definition */}
                <defs>
                  <linearGradient id="emerald-gradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Renders strategy when generated */}
      {strategy && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6 animate-fadeIn transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-900/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
                System Blueprint Active
              </span>
              <h3 className="text-base font-mono font-medium text-slate-100 mt-1">{strategy.title}</h3>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Estimated Time to Market: <span className="text-cyan-400 font-semibold">{strategy.estimatedTimeComplexity}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Info className="h-3 w-3" /> Core System Concept
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-sans">
                  {strategy.concept}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <TrendingUp className="h-3 w-3" /> System Architecture Pipeline
                </h4>
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/60 space-y-2">
                  {strategy.architectureSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      <span className="text-cyan-400 font-mono font-bold mt-0.5">{idx + 1}.</span>
                      <p className="text-slate-300 font-sans">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <ShieldAlert className="h-3 w-3" /> Safety & Risk Mitigation Limits
                </h4>
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/60 space-y-2">
                  {strategy.riskMitigation.map((risk, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs">
                      <span className="text-rose-400 font-bold mt-0.5">■</span>
                      <p className="text-slate-300 font-sans">{risk}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* Math model */}
              {strategy.mathematicalModel && (
                <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-4 space-y-2">
                  <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5" /> Quantitative Mathematics
                  </h4>
                  <div className="bg-slate-950/80 px-4 py-2.5 rounded border border-emerald-900/40 text-center font-mono text-sm text-slate-200">
                    {strategy.mathematicalModel.formula}
                  </div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {strategy.mathematicalModel.explanation}
                  </p>
                </div>
              )}

              {/* Server deployment steps */}
              <div>
                <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1.5">
                  Local and VPS Setup Instructions
                </h4>
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/60 space-y-2 text-xs font-sans">
                  {strategy.setupSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <div className="h-4 w-4 bg-slate-850 rounded-full flex items-center justify-center text-[10px] font-mono text-cyan-400 shrink-0 font-bold mt-0.5">
                        {idx + 1}
                      </div>
                      <p className="text-slate-300 leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Full Code script */}
          {strategy.codeSnippet && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span>Executable Deploy Script ({strategy.codeSnippet.language})</span>
                </h4>
                <button
                  onClick={copyCodeToClipboard}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition-colors font-mono py-1 px-2.5 bg-slate-950 border border-slate-800 rounded"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400 text-[10px]">Copied Script!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span className="text-[10px]">Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 rounded-lg border border-slate-850 overflow-hidden">
                <pre className="p-4 overflow-x-auto text-[10.5px] font-mono text-slate-300 leading-relaxed max-h-[340px] select-all">
                  <code>{strategy.codeSnippet.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
