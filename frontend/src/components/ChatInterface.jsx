import React, { useState } from 'react';
import { Bot, Send, Sparkles, UserCheck } from 'lucide-react';

export default function ChatInterface({
  messages = [],
  suggestedQuestions = [],
  onSendMessage,
  loading = false,
  ragStatus = null,
}) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="flex flex-col h-[560px] card-medical overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 bg-navy-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-teal-500/20 text-teal-300">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Clinical Information Assistant (RAG)</h3>
            <p className="text-[11px] text-slate-300">
              {ragStatus?.rag_backend || 'ChromaDB Semantic Retrieval • De-identified Context'}
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
            ragStatus?.llm_connected
              ? 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30'
              : 'bg-teal-400/20 text-teal-200 border-teal-300/30'
          }`}
        >
          {ragStatus?.llm_connected ? 'Live Gemini RAG' : 'ChromaDB Retrieval Mode'}
        </span>
      </div>

      {/* Suggested Questions Bar */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mr-1">
          <Sparkles className="w-3.5 h-3.5 text-teal-600" /> Suggested:
        </span>
        {suggestedQuestions.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => onSendMessage(q)}
            className="text-xs px-2.5 py-1 rounded-full bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role !== 'user' && (
              <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}
            >
              {msg.content}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    Evidence Citations
                  </p>
                  {msg.citations.map((c) => (
                    <p key={c.id} className="text-xs text-slate-600">
                      • <span className="font-semibold">[{c.id}]</span> {c.title} ({c.source}, {c.year})
                    </p>
                  ))}
                </div>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 italic">Retrieving curated reference guidance...</div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-50 border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about inheritance risk, missing testing, or carrier status..."
          className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
