
import React, { useState, useRef, useEffect } from 'react';
import { Shipment } from '../types';
import { analyzeLogisticsData } from '../services/geminiService';

interface ChatAssistantProps {
  shipments: Shipment[];
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ shipments }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    const response = await analyzeLogisticsData(shipments, userMessage);
    
    setMessages(prev => [...prev, { role: 'ai', content: response }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i className="fas fa-robot text-lg"></i>
          </div>
          <div>
            <h3 className="font-bold text-sm">Logistics AI Analyst</h3>
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest">Powered by Gemini</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-[10px] font-bold">Online</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-10">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mb-4">
              <i className="fas fa-brain text-2xl"></i>
            </div>
            <h4 className="text-slate-800 font-bold mb-2">How can I help you today?</h4>
            <p className="text-slate-500 text-sm max-w-md">
              Ask about shipment delays, route optimization, or for a summary of high-priority orders.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full max-w-lg">
              {[
                "Summarize all delayed shipments",
                "Which orders are high priority?",
                "Analyze today's delivery trends",
                "Predict potential bottlenecks"
              ].map((suggest, i) => (
                <button 
                  key={i}
                  onClick={() => { setInput(suggest); }}
                  className="bg-white border border-slate-200 p-3 rounded-xl text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all text-left shadow-sm"
                >
                  {suggest}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] px-5 py-4 rounded-2xl text-sm leading-relaxed shadow-sm
              ${m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none font-medium' 
                : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'}
            `}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Analysing Circuit...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200">
        <div className="relative flex items-center gap-2 max-w-4xl mx-auto">
          <input 
            type="text"
            placeholder="Type your message..."
            className="flex-1 bg-slate-100 border-none rounded-2xl px-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all pr-12"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`
              absolute right-2 p-2.5 rounded-xl transition-all
              ${!input.trim() || isLoading 
                ? 'bg-slate-200 text-slate-400' 
                : 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700'}
            `}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatAssistant;
