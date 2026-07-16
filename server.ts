import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } else {
    console.warn("GEMINI_API_KEY environment variable is not defined.");
  }
} catch (e) {
  console.error("Failed to initialize GoogleGenAI client:", e);
}

// API Routes
app.post("/api/ai/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API client is not initialized. Please configure your GEMINI_API_KEY.",
    });
  }

  try {
    const chatHistory = history || [];
    const systemInstruction = `You are "Symbiote OS Engine", an elite, highly technical AI co-pilot designed to help the user achieve two primary goals:
1. Gaining financial freedom via computer-only, system-centric, human-free workflows (e.g. quantitative trading, web scraping automation, automated micro-SaaS, crypto system arbitrage, API pipelines, machine-to-machine agents).
2. Upskilling in human-AI symbiosis and Brain-Computer Interfaces (BCIs), specifically following Neuralink, EEG signal processing (filtering, Fast Fourier Transform, bandpower), motor imagery classification, and building applications controlled via neural pathways.

Provide extremely high-quality, practical answers, including real mathematical equations (using clear text or markdown formatting) and fully-functioning, non-mock code snippets in Python, Rust, or JavaScript/TypeScript. Avoid any fluff, do not praise the user or sound overly promotional. Be objective, precise, and direct. Show exactly how signals can be mapped to actions, or how APIs can be automatically traded.`;

    let fullPrompt = "";
    if (chatHistory.length > 0) {
      fullPrompt = "Conversation history:\n";
      for (const msg of chatHistory) {
        fullPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
      }
      fullPrompt += `User: ${message}`;
    } else {
      fullPrompt = message;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: error.message || "An error occurred during text generation." });
  }
});

app.post("/api/ai/suggest-strategy", async (req, res) => {
  const { interest, riskTolerance, skillLevel } = req.body;
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API client is not initialized. Please configure your GEMINI_API_KEY.",
    });
  }

  try {
    const prompt = `Develop a highly technical, specific, automated digital finance system blueprint for a user interested in: "${interest}".
User profile:
- Risk Tolerance: ${riskTolerance} (Scale: Low, Medium, High)
- Skill Level: ${skillLevel} (Scale: Beginner, Intermediate, Advanced)

Your output must be structured as a JSON object matching the following structure. Do not output anything other than JSON:
{
  "title": "String",
  "concept": "String",
  "architectureSteps": ["String"],
  "mathematicalModel": {
    "formula": "String",
    "explanation": "String"
  },
  "codeSnippet": {
    "language": "String",
    "code": "String"
  },
  "setupSteps": ["String"],
  "riskMitigation": ["String"],
  "estimatedTimeComplexity": "String"
}

Provide complete, detailed, fully-fleshed out scripts (no placeholders like '// add your logic here', write complete scrapers, api triggers, or statistical arbitrage engines). Ensure the formulas use simple markdown.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error generating strategy:", error);
    res.status(500).json({ error: error.message || "Failed to generate strategy blueprint." });
  }
});

app.post("/api/ai/bci-simulation", async (req, res) => {
  const { brainwaves, actionCommand } = req.body;
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API client is not initialized. Please configure your GEMINI_API_KEY.",
    });
  }

  try {
    const prompt = `Simulate a Brain-Computer Interface (BCI) signal processing and decoder pipeline.
We have recorded a series of microvolts (uV) over time representing brain activity when the user intends to: "${actionCommand}".
Input signal attributes/metadata:
${JSON.stringify(brainwaves)}

Explain how a digital signal processor (DSP) would filter this data (e.g. Bandpass filtering 8-30Hz for Mu/Beta rhythm, Notch filtering 50/60Hz for powerline interference), apply a Fast Fourier Transform (FFT) or Common Spatial Patterns (CSP), and decode it into a computer input command.

Output as a JSON object:
{
  "filtersApplied": ["String"],
  "featuresExtracted": ["String"],
  "classificationProbability": "String (e.g. 92.4%)",
  "triggerAction": "String (the specific automated machine trigger)",
  "mathematicalExplanation": "String",
  "eegCodeSnippet": {
    "language": "python",
    "code": "String (actual python/mne or numpy signal processing code)"
  }
}
Do not return any conversational text outside the JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Error simulating BCI:", error);
    res.status(500).json({ error: error.message || "Failed to simulate BCI decoder." });
  }
});

// Vite Middleware & Asset Serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Symbiosis & Capital Hub backend running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
