import React, { useState, useRef, useEffect } from "react";
import { Terminal, Send, Trash2, Cpu, User, AlertCircle } from "lucide-react";
import { Message } from "../types";

export function ChatTerminal() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `[Symbiote OS Kernel v3.5-flash Initialized]
Welcome to the Neural & Autonomous Capital workstation terminal.
I am programmed to assist in:
- Synthesizing sovereign, machine-to-machine, human-free digital capital pipelines.
- Processing BCI neural signals, Fourier transforms, motor imagery, and Neuralink hardware decoders.

How shall we optimize your biological and financial outputs?`
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    { text: "Explain statistical arbitrage bot flow", label: "StatArb Bot" },
    { text: "How do I filter 60Hz power noise from EEG?", label: "EEG Noise Filter" },
    { text: "Design a human-free micro-SaaS API stack", label: "M2M SaaS API" },
    { text: "How does Neuralink do real-time spike sorting?", label: "Spike Sorting" }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text || text.trim() === "") return;

    if (!textToSend) {
      setInput("");
    }

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(1) // skip the initial greeting if desired or include it
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to communicate with assistant. Make sure GEMINI_API_KEY is configured.");
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.text }]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to communicate with the co-pilot.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        role: "assistant",
        content: `[Symbiote OS Kernel v3.5-flash Initialized]
Workspace logs wiped. Ready for next optimization parameter.`
      }
    ]);
    setError(null);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[520px]" id="chat-terminal-container">
      {/* Terminal Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-mono font-medium text-slate-300">symbiote-os@kernel: ~</span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleClearHistory}
            title="Clear Terminal history"
            className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-850 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <div className="flex space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
        </div>
      </div>

      {/* Terminal Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs text-slate-300">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 max-w-[90%] p-3 rounded-lg leading-relaxed ${
              msg.role === "assistant"
                ? "bg-slate-900/40 text-cyan-200 border-l-2 border-cyan-500"
                : "bg-slate-900 text-slate-200 self-end ml-auto border-r-2 border-emerald-500"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {msg.role === "assistant" ? (
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              ) : (
                <User className="h-3.5 w-3.5 text-emerald-400" />
              )}
            </div>
            <div className="space-y-1 overflow-x-auto select-text whitespace-pre-wrap">
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-cyan-400 font-mono animate-pulse">
            <span>$ compiling response...</span>
          </div>
        )}
        {error && (
          <div className="flex items-start gap-2 text-rose-400 bg-rose-950/20 p-3 rounded border border-rose-950/60 leading-relaxed">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion tags */}
      <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/60 flex gap-2 overflow-x-auto shrink-0 select-none">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            disabled={loading}
            onClick={() => handleSend(s.text)}
            className="px-2 py-1 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-cyan-400 text-[10px] font-mono rounded border border-slate-800 transition-all shrink-0"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2 shrink-0"
      >
        <span className="text-emerald-500 font-mono text-xs pl-1 font-bold shrink-0">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter command query (e.g. explain bandpower ratios)..."
          className="flex-1 bg-transparent text-slate-200 text-xs font-mono py-1 focus:outline-none placeholder:text-slate-600"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-mono p-1.5 rounded transition-all shrink-0"
        >
          <Send className="h-3 w-3" />
        </button>
      </form>
    </div>
  );
}
