import React, { useState, useEffect, useRef } from "react";
import { useStore } from "../store";
import { chatAPI } from "../api";
import { ModelSelector } from "./ModelSelector";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./ChatWindow.css";

export const ChatWindow: React.FC = () => {
  const { currentSession, messages, addMessage, setMessages, selectedModel, setSelectedModel } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (currentSession) {
      loadMessages();
    }
  }, [currentSession]);

  const loadMessages = async () => {
    if (!currentSession) return;
    try {
      const response = await chatAPI.getHistory(currentSession.id);
      setMessages(response.data);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !currentSession) return;

    const userContent = input;
    setInput("");
    setLoading(true);

    // Show user message instantly
    const tempUserMsg = {
      id: Date.now(),
      role: "user",
      content: userContent,
      input_tokens: 0,
      output_tokens: 0,
      total_tokens: 0,
      cost: 0,
      created_at: new Date().toISOString(),
    };
    addMessage(tempUserMsg);

    try {
      const response = await chatAPI.sendMessage(userContent, currentSession.id, selectedModel);
      addMessage(response.data);
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Failed to send message. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (!currentSession) {
    return (
      <div className="chat-window empty">
        <p>Select or create a session to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h2>{currentSession.session_name}</h2>
        <ModelSelector modelId={selectedModel} onChange={setSelectedModel} />
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <p className="empty-state">No messages yet. Start a conversation!</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="message-content">
                {msg.role === "assistant" ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                ) : (
                  msg.content
                )}
              </div>
              {msg.role === "assistant" && (
                <div className="message-meta">
                  <span>📊 {msg.total_tokens} tokens</span>
                  <span>💰 ${msg.cost.toFixed(6)}</span>
                </div>
              )}
            </div>
          ))
        )}
        {loading && <div className="message loading">Thinking...</div>}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="chat-input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
};
