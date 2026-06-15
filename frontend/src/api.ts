import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE,
});

// Chat APIs
export const chatAPI = {
  sendMessage: (content: string, session_id?: number, model_id?: string) =>
    apiClient.post("/chat", { content, session_id, model_id }),
  getHistory: (session_id: number) =>
    apiClient.get(`/chat/history/${session_id}`),
};

// Session APIs
export const sessionAPI = {
  createSession: (session_name: string) =>
    apiClient.post("/sessions", { session_name }),
  listSessions: () => apiClient.get("/sessions"),
  getSession: (session_id: number) =>
    apiClient.get(`/sessions/${session_id}`),
};

// Analysis APIs
export const analysisAPI = {
  analyze: (text: string, analysis_type: string, session_id?: number) =>
    apiClient.post("/analyze", { text, analysis_type, session_id }),
};

// Token Usage APIs
export const tokenAPI = {
  getUsage: () => apiClient.get("/token-usage"),
};
