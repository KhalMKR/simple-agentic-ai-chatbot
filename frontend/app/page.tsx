'use client';

import { useState } from 'react';

export default function Home() {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: string; text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // 1. Add user message to UI
    const userMsg = { sender: 'User', text: message };
    setChatHistory((prev) => [...prev, userMsg]);
    setLoading(true);
    const currentMessage = message;
    setMessage('');

    try {
      // 2. Call your FastAPI Docker container
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentMessage }),
      });

      const data = await response.json();

      // 3. Add backend response to UI
      setChatHistory((prev) => [...prev, { sender: 'Agent', text: data.response }]);
    } catch (error) {
      console.error("Failed to connect to backend:", error);
      setChatHistory((prev) => [...prev, { sender: 'System', text: 'Error: Could not reach the AI backend.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-between min-h-screen p-8 bg-gray-950 text-gray-100">
      <div className="w-full max-w-2xl bg-gray-900 rounded-xl border border-gray-800 shadow-2xl flex flex-col h-[70vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-800 bg-gray-900/50 rounded-t-xl">
          <h1 className="text-xl font-bold text-teal-400">Agentic AI Workspace</h1>
          <p className="text-xs text-gray-400">Next.js + FastAPI Pipeline Connected</p>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === 'User' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] p-3 rounded-lg text-sm ${
                msg.sender === 'User' ? 'bg-teal-600 text-white' : 'bg-gray-800 text-gray-200 border border-gray-700'
              }`}>
                <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-50 mb-1">{msg.sender}</span>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-teal-400 animate-pulse">Agent is thinking...</div>}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message to your agent..."
            className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-teal-500 text-white"
          />
          <button type="submit" className="bg-teal-600 hover:bg-teal-500 text-white font-medium text-sm px-5 py-2 rounded-lg transition-colors">
            Send
          </button>
        </form>
      </div>
    </main>
  );
}