import React, { useState } from "react";
import { Brain, TrendingUp, Terminal, ShieldCheck, Cpu, Database } from "lucide-react";
import { CapitalArchitect } from "./components/CapitalArchitect";
import { NeuroUpskilling } from "./components/NeuroUpskilling";
import { ChatTerminal } from "./components/ChatTerminal";

export default function App() {
  const [activeTab, setActiveTab] = useState<"finance" | "bci" | "terminal">("finance");

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 rounded-lg border border-cyan-500/30 animate-pulse">
              <Cpu className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
                <span>Symbiosis & Capital Hub</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-mono">Cognitive Upskilling & Human-Free Autonomous Revenue Workstation</p>
            </div>
          </div>

          {/* Tab selectors */}
          <nav className="flex space-x-1 bg-slate-900/90 border border-slate-800/60 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("finance")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-mono transition-all ${
                activeTab === "finance"
                  ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 shadow-inner"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Sovereign Capital</span>
            </button>
            <button
              onClick={() => setActiveTab("bci")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-mono transition-all ${
                activeTab === "bci"
                  ? "bg-cyan-950/60 text-cyan-400 border border-cyan-800/60 shadow-inner"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Brain className="h-3.5 w-3.5" />
              <span>BCI Lab</span>
            </button>
            <button
              onClick={() => setActiveTab("terminal")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-mono transition-all ${
                activeTab === "terminal"
                  ? "bg-slate-800 text-slate-200 border border-slate-700 shadow-inner"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Symbiote Terminal</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {activeTab === "finance" && <CapitalArchitect />}
        {activeTab === "bci" && <NeuroUpskilling />}
        {activeTab === "terminal" && <ChatTerminal />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 shrink-0 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] font-mono text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/80 animate-pulse" />
            <span>Sovereign Machine Encrypted Channel</span>
          </div>
          <div>
            <span>Version 1.0.4 • BCI Decoders & Compounding Modules Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
