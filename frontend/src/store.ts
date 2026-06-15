import { create } from "zustand";

interface Message {
  id: number;
  role: string;
  content: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  cost: number;
  created_at: string;
}

interface Session {
  id: number;
  session_name: string;
  total_tokens_used: number;
  total_cost: number;
  created_at: string;
}

interface TokenUsage {
  total_sessions: number;
  total_tokens: number;
  total_cost: number;
  session_breakdown: Array<{
    session_id: number;
    session_name: string;
    tokens: number;
    cost: number;
  }>;
}

interface Store {
  currentSession: Session | null;
  messages: Message[];
  sessions: Session[];
  tokenUsage: TokenUsage | null;
  selectedModel: string;

  setCurrentSession: (session: Session | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setSessions: (sessions: Session[]) => void;
  setTokenUsage: (usage: TokenUsage) => void;
  setSelectedModel: (modelId: string) => void;
}

export const useStore = create<Store>((set) => ({
  currentSession: null,
  messages: [],
  sessions: [],
  tokenUsage: null,
  selectedModel: "eu.anthropic.claude-opus-4-7",

  setCurrentSession: (session) => set({ currentSession: session }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  setSessions: (sessions) => set({ sessions }),
  setTokenUsage: (usage) => set({ tokenUsage: usage }),
  setSelectedModel: (modelId) => set({ selectedModel: modelId }),
}));
