export interface StrategyResponse {
  title: string;
  concept: string;
  architectureSteps: string[];
  mathematicalModel: {
    formula: string;
    explanation: string;
  };
  codeSnippet: {
    language: string;
    code: string;
  };
  setupSteps: string[];
  riskMitigation: string[];
  estimatedTimeComplexity: string;
}

export interface BciSimulationResponse {
  filtersApplied: string[];
  featuresExtracted: string[];
  classificationProbability: string;
  triggerAction: string;
  mathematicalExplanation: string;
  eegCodeSnippet: {
    language: string;
    code: string;
  };
}

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface BrainwaveConfig {
  amplitude: number;
  frequency: number;
  noiseLevel: number;
  rhythmType: "alpha" | "beta" | "mu" | "theta" | "delta";
}

export interface Lesson {
  id: string;
  title: string;
  category: "Fundamentals" | "Signal Processing" | "Machine Learning";
  summary: string;
  equation: string;
  explanation: string;
  challenge: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}
