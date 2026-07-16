import React, { useState, useEffect, useRef } from "react";
import { Brain, Zap, Play, Check, Copy, AlertCircle, Sparkles, BookOpen, ChevronRight, HelpCircle } from "lucide-react";
import { BCI_LESSONS } from "./LessonsData";
import { BrainwaveConfig, BciSimulationResponse } from "../types";

export function NeuroUpskilling() {
  // Visualizer configurations
  const [config, setConfig] = useState<BrainwaveConfig>({
    amplitude: 35,
    frequency: 10, // Default 10Hz (Alpha)
    noiseLevel: 4,
    rhythmType: "alpha"
  });

  // Action binding configurations
  const [mindTrigger, setMindTrigger] = useState("mu_left");
  const [actionTrigger, setActionTrigger] = useState("alpaca_buy");
  const [customActionText, setCustomActionText] = useState("");
  const [simResponse, setSimResponse] = useState<BciSimulationResponse | null>(null);
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Lessons and Quiz states
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // EEG Waveform Animation variables
  const requestRef = useRef<number>(0);
  const [time, setTime] = useState(0);

  const triggers = [
    { value: "mu_left", label: "Motor Imagery: Imagine Moving Left Hand (Mu rhythm drop over C4)" },
    { value: "mu_right", label: "Motor Imagery: Imagine Moving Right Hand (Mu rhythm drop over C3)" },
    { value: "alpha_focus", label: "Cognitive Focus state (High Alpha/Beta ratio over parietal lobes)" },
    { value: "ssvep_12", label: "SSVEP: Looking at 12Hz flickering icon (Steady-State Visual Evoked Potential)" },
    { value: "blink_artifact", label: "Ocular Event: Simultaneous double-blink trigger (Frontal Fp1/Fp2 amplitude spike)" }
  ];

  const actions = [
    { value: "alpaca_buy", label: "Execute Alpaca API Stock Purchase / Arbitrage trigger" },
    { value: "vps_restart", label: "Deploy Webhook to clear Scraping Docker Container memory" },
    { value: "m2m_transfer", label: "Authorize automated multi-chain crypto transfer" },
    { value: "custom", label: "Custom server-side terminal script..." }
  ];

  // Load progress from local storage
  useEffect(() => {
    const saved = localStorage.getItem("bci_completed_lessons");
    if (saved) {
      try {
        setCompletedLessons(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse completed lessons", e);
      }
    }
  }, []);

  // Animate brainwave
  const animate = (timestamp: number) => {
    setTime((prev) => prev + 0.12);
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  // Update config based on pre-defined rhythms
  const handleRhythmSelect = (type: "alpha" | "beta" | "mu" | "theta" | "delta") => {
    let freq = 10;
    let amp = 30;
    let noise = 3;

    if (type === "alpha") {
      freq = 10;
      amp = 40;
      noise = 2;
    } else if (type === "beta") {
      freq = 20;
      amp = 18;
      noise = 5;
    } else if (type === "mu") {
      freq = 11;
      amp = 35;
      noise = 4;
    } else if (type === "theta") {
      freq = 6;
      amp = 55;
      noise = 3;
    } else if (type === "delta") {
      freq = 2.5;
      amp = 80;
      noise = 2;
    }

    setConfig({ amplitude: amp, frequency: freq, noiseLevel: noise, rhythmType: type });
  };

  // Generate responsive wave path
  const getWavePath = (width: number, height: number) => {
    const midY = height / 2;
    const points: string[] = [];
    const step = 2.5;

    for (let x = 0; x <= width; x += step) {
      // Base frequency + noise factor
      const radians = (x / width) * config.frequency * Math.PI * 4 - time;
      
      // Calculate a pseudo-random noise perturb based on sinusoids
      const noise = Math.sin(x * 0.05 + time) * config.noiseLevel * Math.cos(x * 0.1 - time);
      
      const y = midY + Math.sin(radians) * config.amplitude + noise;
      points.push(`${x},${y}`);
    }

    return `M ${points.join(" L ")}`;
  };

  const handleSimulateBCI = async () => {
    setSimLoading(true);
    setSimError(null);
    const selectedAction = actionTrigger === "custom" ? customActionText : actions.find(a => a.value === actionTrigger)?.label || actionTrigger;
    const selectedMind = triggers.find(t => t.value === mindTrigger)?.label || mindTrigger;

    try {
      const res = await fetch("/api/ai/bci-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brainwaves: config,
          actionCommand: `${selectedMind} -> ${selectedAction}`
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to decode signal. Ensure GEMINI_API_KEY is configured.");
      }

      const data: BciSimulationResponse = await res.json();
      setSimResponse(data);
    } catch (e: any) {
      console.error(e);
      setSimError(e.message || "Failed to decode BCI signal.");
    } finally {
      setSimLoading(false);
    }
  };

  // Quiz evaluation
  const handleVerifyAnswer = () => {
    if (selectedOption === null) return;
    const lesson = BCI_LESSONS[currentLessonIndex];
    const correct = selectedOption === lesson.challenge.correctIndex;
    setIsCorrect(correct);
    setAnswered(true);

    if (correct && !completedLessons.includes(lesson.id)) {
      const updated = [...completedLessons, lesson.id];
      setCompletedLessons(updated);
      localStorage.setItem("bci_completed_lessons", JSON.stringify(updated));
    }
  };

  const handleNextLesson = () => {
    if (currentLessonIndex < BCI_LESSONS.length - 1) {
      setCurrentLessonIndex((prev) => prev + 1);
      setSelectedOption(null);
      setAnswered(false);
    }
  };

  const handlePrevLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex((prev) => prev - 1);
      setSelectedOption(null);
      setAnswered(false);
    }
  };

  return (
    <div className="space-y-6" id="neurotech-workstation-container">
      {/* Introduction */}
      <div className="bg-gradient-to-r from-cyan-950/40 to-slate-900 border border-cyan-900/40 p-5 rounded-xl shadow-md">
        <div className="flex items-center space-x-3 mb-2">
          <Brain className="h-6 w-6 text-cyan-400" />
          <h2 className="text-lg font-mono font-medium text-cyan-300">Neural Interface & Symbiosis Lab</h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          Upskill in signal processing and brain-computer interfaces. Map raw motor-imagery and spectral neural signals directly to programmable cloud server hooks, modeling high-bandwidth cognitive-machine integrations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Signal simulator & binding */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800/80 p-5 rounded-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-mono text-slate-300 flex items-center gap-2">
                <Brain className="h-4 w-4 text-cyan-400" /> Scalp EEG Live Oscillations
              </h3>
              <div className="flex gap-1">
                {["alpha", "beta", "mu", "theta", "delta"].map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRhythmSelect(r as any)}
                    className={`py-0.5 px-1.5 rounded text-[9px] font-mono border capitalize transition-all ${
                      config.rhythmType === r
                        ? "bg-cyan-950/60 text-cyan-400 border-cyan-500/80"
                        : "bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Canvas */}
            <div className="bg-slate-950 rounded-lg p-2 border border-slate-850 h-[130px] relative overflow-hidden flex items-center justify-center">
              <span className="absolute top-2 left-2 text-[9px] font-mono text-cyan-500/70 tracking-wider">
                CH1 - Motor Cortex C3 ({config.frequency} Hz)
              </span>
              <svg className="w-full h-full overflow-visible">
                <path
                  d={getWavePath(400, 120)}
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2"
                  className="opacity-90"
                />
              </svg>
            </div>

            {/* Signal tuning parameters */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Amplitude (uV)</label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  value={config.amplitude}
                  onChange={(e) => setConfig({ ...config, amplitude: Number(e.target.value) })}
                />
                <span className="text-[10px] font-mono text-slate-400 mt-1 block text-right">{config.amplitude} uV</span>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Frequency (Hz)</label>
                <input
                  type="range"
                  min="1"
                  max="45"
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  value={config.frequency}
                  onChange={(e) => setConfig({ ...config, frequency: Number(e.target.value) })}
                />
                <span className="text-[10px] font-mono text-slate-400 mt-1 block text-right">{config.frequency} Hz</span>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Noise Level</label>
                <input
                  type="range"
                  min="0"
                  max="15"
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  value={config.noiseLevel}
                  onChange={(e) => setConfig({ ...config, noiseLevel: Number(e.target.value) })}
                />
                <span className="text-[10px] font-mono text-slate-400 mt-1 block text-right">±{config.noiseLevel} uV</span>
              </div>
            </div>

            <div className="border-t border-slate-800/60 pt-4 space-y-3">
              <h4 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-cyan-400" /> Mind-To-System Action Mapping
              </h4>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Neural Trigger Mapping</label>
                <select
                  value={mindTrigger}
                  onChange={(e) => setMindTrigger(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-xs text-slate-200 focus:outline-none"
                >
                  {triggers.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 mb-1">Sovereign Computer Command</label>
                <select
                  value={actionTrigger}
                  onChange={(e) => setActionTrigger(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-xs text-slate-200 focus:outline-none"
                >
                  {actions.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>

              {actionTrigger === "custom" && (
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">Custom Terminal Script Target</label>
                  <textarea
                    rows={1}
                    value={customActionText}
                    onChange={(e) => setCustomActionText(e.target.value)}
                    placeholder="e.g. webhook triggers to clear server cache"
                    className="w-full bg-slate-950 border border-slate-800 rounded py-1.5 px-2 text-xs text-slate-200 focus:outline-none placeholder:text-slate-600 font-mono"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/60 mt-6">
            <button
              onClick={handleSimulateBCI}
              disabled={simLoading}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850 disabled:text-slate-400 text-white font-mono font-medium py-2 px-4 rounded-md text-xs shadow-md transition-all flex items-center justify-center space-x-2"
            >
              {simLoading ? (
                <>
                  <span className="animate-spin inline-block h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                  <span>Computing DSP Signal Matrix...</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-white text-cyan-200" />
                  <span>Synthesize BCI Decoder Pipeline</span>
                </>
              )}
            </button>
            {simError && (
              <p className="text-[10px] text-rose-400 font-mono mt-2 flex items-center gap-1.5 bg-rose-950/30 p-2 border border-rose-950/70 rounded">
                <AlertCircle className="h-3 w-3 shrink-0" />
                <span>{simError}</span>
              </p>
            )}
          </div>
        </div>

        {/* Right column: Upskilling coursework & quiz */}
        <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800/80 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-mono text-slate-300 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" /> BCI & DSP Curriculum
            </h3>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-900/50 px-2 py-0.5 rounded">
              Progress: {completedLessons.length} / {BCI_LESSONS.length} Complete
            </span>
          </div>

          {/* Lesson selector tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {BCI_LESSONS.map((les, index) => {
              const isCompleted = completedLessons.includes(les.id);
              const isActive = currentLessonIndex === index;
              return (
                <button
                  key={les.id}
                  onClick={() => {
                    setCurrentLessonIndex(index);
                    setSelectedOption(null);
                    setAnswered(false);
                  }}
                  className={`px-2 py-1 text-[10px] font-mono rounded shrink-0 border transition-all flex items-center gap-1 ${
                    isActive
                      ? "bg-cyan-950/60 text-cyan-400 border-cyan-500"
                      : isCompleted
                      ? "bg-emerald-950/20 text-emerald-500/85 border-emerald-900/40"
                      : "bg-slate-950 text-slate-500 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  {isCompleted && <span className="text-emerald-400">✓</span>}
                  <span>L{index + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Lesson content */}
          <div className="space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-850 relative">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider bg-cyan-950/40 px-2 py-0.5 border border-cyan-900/40 rounded">
                {BCI_LESSONS[currentLessonIndex].category}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                Lesson {currentLessonIndex + 1} of {BCI_LESSONS.length}
              </span>
            </div>
            
            <h4 className="text-xs font-mono font-bold text-slate-200 mt-1">
              {BCI_LESSONS[currentLessonIndex].title}
            </h4>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              {BCI_LESSONS[currentLessonIndex].explanation}
            </p>

            {/* LaTeX styled formula block */}
            <div className="bg-slate-900 rounded p-2 border border-slate-850 text-center font-mono text-xs text-cyan-300">
              {BCI_LESSONS[currentLessonIndex].equation}
            </div>

            {/* Challenge question */}
            <div className="mt-4 border-t border-slate-850 pt-3 space-y-2">
              <p className="text-xs font-mono text-slate-300 flex items-start gap-1.5 leading-relaxed">
                <HelpCircle className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>{BCI_LESSONS[currentLessonIndex].challenge.question}</span>
              </p>

              <div className="space-y-1.5 pt-1.5">
                {BCI_LESSONS[currentLessonIndex].challenge.options.map((opt, oIdx) => {
                  const isSelected = selectedOption === oIdx;
                  return (
                    <button
                      key={oIdx}
                      disabled={answered}
                      onClick={() => setSelectedOption(oIdx)}
                      className={`w-full text-left p-2.5 rounded text-[11px] font-sans border transition-all ${
                        answered
                          ? BCI_LESSONS[currentLessonIndex].challenge.correctIndex === oIdx
                            ? "bg-emerald-950/50 text-emerald-300 border-emerald-500"
                            : isSelected
                            ? "bg-rose-950/50 text-rose-300 border-rose-500"
                            : "bg-slate-900 text-slate-500 border-slate-850"
                          : isSelected
                          ? "bg-cyan-950/40 text-cyan-300 border-cyan-500"
                          : "bg-slate-900 text-slate-300 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-cyan-500">[{String.fromCharCode(65 + oIdx)}]</span>
                        <span>{opt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Verify controls */}
              <div className="flex items-center justify-between pt-3">
                {!answered ? (
                  <button
                    onClick={handleVerifyAnswer}
                    disabled={selectedOption === null}
                    className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-850 text-white font-mono text-[10px] py-1.5 px-3.5 rounded transition-all"
                  >
                    Verify Concept Knowledge
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-2 py-1 rounded">
                        ✓ Correct! Progress Saved
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-rose-400 bg-rose-950/40 border border-rose-900/60 px-2 py-1 rounded">
                        ✗ Incorrect. Try Again!
                      </span>
                    )}
                    {currentLessonIndex < BCI_LESSONS.length - 1 && (
                      <button
                        onClick={handleNextLesson}
                        className="bg-slate-850 hover:bg-slate-800 text-slate-200 font-mono text-[10px] py-1.5 px-3 rounded flex items-center gap-1 border border-slate-750 transition-all"
                      >
                        Next Lesson <ChevronRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
                {answered && (
                  <p className="text-[10.5px] font-sans text-slate-400 mt-2 bg-slate-900/60 p-2.5 rounded border border-slate-850 leading-relaxed">
                    {BCI_LESSONS[currentLessonIndex].challenge.explanation}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Renders simulated digital pipeline response */}
      {simResponse && (
        <div className="bg-slate-900 border border-slate-850 p-6 rounded-xl space-y-6 animate-fadeIn transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono bg-cyan-950/60 text-cyan-400 border border-cyan-900/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Digital Decoder Compiled
              </span>
              <h3 className="text-base font-mono font-medium text-slate-100 mt-1">
                BCI Translation Probability: <span className="text-emerald-400 font-bold">{simResponse.classificationProbability}</span>
              </h3>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Decoded Action: <span className="text-cyan-400 font-semibold">{simResponse.triggerAction}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1.5">
                  Applied DSP Filters
                </h4>
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/60 space-y-1.5 text-xs font-mono text-slate-300">
                  {simResponse.filtersApplied.map((filter, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-cyan-500">•</span>
                      <span>{filter}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1.5">
                  Extracted Features
                </h4>
                <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/60 space-y-1.5 text-xs font-mono text-slate-300">
                  {simResponse.featuresExtracted.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-emerald-500">»</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-cyan-400" /> Neuromorphic Classification Model
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800/60 font-sans">
                {simResponse.mathematicalExplanation}
              </p>
            </div>
          </div>

          {/* Code block */}
          {simResponse.eegCodeSnippet && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  MNE Signal Processing Script ({simResponse.eegCodeSnippet.language})
                </h4>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(simResponse.eegCodeSnippet.code);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors font-mono py-1 px-2.5 bg-slate-950 border border-slate-850 rounded"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400 text-[10px]">Copied Python Module!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span className="text-[10px]">Copy Python Module</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 rounded-lg border border-slate-850 overflow-hidden">
                <pre className="p-4 overflow-x-auto text-[10.5px] font-mono text-slate-300 leading-relaxed max-h-[300px] select-all">
                  <code>{simResponse.eegCodeSnippet.code}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
