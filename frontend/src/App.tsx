import React, { useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { useStore } from "./store";
import { sessionAPI, tokenAPI } from "./api";
import "./App.css";

function App() {
  const { setTokenUsage } = useStore();

  useEffect(() => {
    // Refresh token usage periodically
    const interval = setInterval(async () => {
      try {
        const response = await tokenAPI.getUsage();
        setTokenUsage(response.data);
      } catch (error) {
        console.error("Failed to refresh token usage:", error);
      }
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [setTokenUsage]);

  return (
    <div className="app">
      <Sidebar />
      <ChatWindow />
    </div>
  );
}

export default App;
