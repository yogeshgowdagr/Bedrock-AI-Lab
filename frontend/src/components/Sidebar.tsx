import React, { useEffect } from "react";
import { useStore } from "../store";
import { sessionAPI, tokenAPI } from "../api";
import "./Sidebar.css";

const MODEL_OPTIONS = [
  { id: "eu.anthropic.claude-opus-4-7", label: "Claude Opus 4.7" },
  { id: "eu.anthropic.claude-opus-4-8", label: "Claude Opus 4.8" },
  { id: "eu.anthropic.claude-opus-4-6-v1", label: "Claude Opus 4.6" },
  { id: "eu.anthropic.claude-opus-4-5-20251101-v1:0", label: "Claude Opus 4.5" },
];

export const Sidebar: React.FC = () => {
  const { sessions, currentSession, setCurrentSession, setSessions, tokenUsage, setTokenUsage, selectedModel, setSelectedModel } = useStore();

  useEffect(() => {
    loadSessions();
    loadTokenUsage();
  }, []);

  const loadSessions = async () => {
    try {
      const response = await sessionAPI.listSessions();
      setSessions(response.data);
    } catch (error) {
      console.error("Failed to load sessions:", error);
    }
  };

  const loadTokenUsage = async () => {
    try {
      const response = await tokenAPI.getUsage();
      setTokenUsage(response.data);
    } catch (error) {
      console.error("Failed to load token usage:", error);
    }
  };

  const handleNewSession = async () => {
    const name = prompt("Enter session name:");
    if (name) {
      try {
        const response = await sessionAPI.createSession(name);
        setSessions([response.data, ...sessions]);
        setCurrentSession(response.data);
      } catch (error) {
        console.error("Failed to create session:", error);
      }
    }
  };

  return (
    <div className="sidebar">
      <h2>AI Lab</h2>

      <button onClick={handleNewSession} className="btn-new-session">
        + New Chat
      </button>

      <div className="model-selection">
        <label htmlFor="model-select">Select Model</label>
        <select
          id="model-select"
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          {MODEL_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="sessions-list">
        <h3>Sessions</h3>
        {sessions.length === 0 ? (
          <p className="empty-state">No sessions yet</p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className={`session-item ${currentSession?.id === session.id ? "active" : ""}`}
              onClick={() => setCurrentSession(session)}
            >
              <div className="session-name">{session.session_name}</div>
              <div className="session-meta">
                <span>{session.total_tokens_used} tokens</span>
                <span>${session.total_cost.toFixed(4)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="token-stats">
        <h3>Token Usage</h3>
        {tokenUsage && (
          <>
            <div className="stat">
              <span>Total Tokens:</span>
              <strong>{tokenUsage.total_tokens}</strong>
            </div>
            <div className="stat">
              <span>Total Cost:</span>
              <strong>${tokenUsage.total_cost.toFixed(4)}</strong>
            </div>
            <div className="stat">
              <span>Sessions:</span>
              <strong>{tokenUsage.total_sessions}</strong>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
