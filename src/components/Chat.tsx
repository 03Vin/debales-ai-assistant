"use client";

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUp, Sparkles, User, CheckCircle2 } from 'lucide-react';

export default function Chat({ projectSlug, conversationId }: { projectSlug: string, conversationId: string }) {
  const [input, setInput] = useState('');
  const queryClient = useQueryClient();
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading } = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      const res = await fetch(`/api/messages?project=${projectSlug}&conversationId=${conversationId}`, {
        headers: { 'x-user-email': 'admin@acme.com' }
      });
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    }
  });

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(`/api/messages?project=${projectSlug}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-email': 'admin@acme.com'
        },
        body: JSON.stringify({ conversationId, content })
      });
      if (!res.ok) throw new Error('Failed to send');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      setInput('');
    }
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendMessage.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;
    sendMessage.mutate(input);
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black pointer-events-none -z-10" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar relative z-10">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          messages?.map((msg: any) => (
            <div key={msg._id} className={`flex gap-4 max-w-4xl mx-auto ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10' 
                  : 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
              }`}>
                {msg.role === 'user' ? <User size={14} className="text-gray-300" /> : <Sparkles size={14} className="text-white" />}
              </div>
              <div className={`flex flex-col gap-2 max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-tr-sm shadow-xl' 
                    : 'bg-zinc-900/80 backdrop-blur-md border border-white/5 text-gray-200 rounded-tl-sm shadow-lg'
                }`}>
                  {msg.content}
                </div>
                
                {/* Assistant Thinking Steps */}
                {msg.role === 'assistant' && msg.steps && msg.steps.length > 0 && (
                  <div className="flex flex-col gap-2 mt-1">
                    {msg.steps.map((step: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                        {step.type === 'analyzing' ? (
                          <div className="w-3 h-3 border border-cyan-500/50 border-t-cyan-500 rounded-full animate-spin" />
                        ) : (
                          <CheckCircle2 size={12} className="text-cyan-400" />
                        )}
                        <span>{step.description}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {sendMessage.isPending && (
          <div className="flex gap-4 max-w-4xl mx-auto">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_15px_rgba(34,211,238,0.4)] flex items-center justify-center shrink-0">
              <Sparkles size={14} className="text-white" />
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-400 bg-zinc-900/80 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/5 shadow-lg rounded-tl-sm">
               <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
               Processing request...
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>

      <div className="p-4 md:p-6 bg-gradient-to-t from-black via-black/80 to-transparent relative z-20">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/30 to-purple-600/30 rounded-[24px] blur-sm opacity-50 transition duration-500 group-hover:opacity-100"></div>
          <div className="relative flex items-end bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-[20px] p-2 shadow-2xl">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message DebalesAI..."
              className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none sm:text-[15px] resize-none max-h-32 custom-scrollbar"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={sendMessage.isPending}
            />
            <button
              type="submit"
              disabled={sendMessage.isPending || !input.trim()}
              className="ml-2 mb-1 flex shrink-0 items-center justify-center w-10 h-10 bg-white text-black rounded-full hover:bg-gray-200 disabled:opacity-20 disabled:hover:bg-white transition-all transform active:scale-95"
            >
               <ArrowUp size={20} strokeWidth={3} />
            </button>
          </div>
        </form>
        <div className="text-center mt-3 text-[11px] text-gray-500 font-medium">
          DebalesAI can make mistakes. Consider verifying critical information.
        </div>
      </div>
    </div>
  );
}
