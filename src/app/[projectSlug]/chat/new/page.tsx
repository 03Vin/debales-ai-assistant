"use client";

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function NewChat() {
  const [title, setTitle] = useState('');
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const projectSlug = params.projectSlug as string;

  const createChat = useMutation({
    mutationFn: async (title: string) => {
      const res = await fetch(`/api/conversations?project=${projectSlug}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-email': 'admin@acme.com'
        },
        body: JSON.stringify({ title })
      });
      if (!res.ok) throw new Error('Failed to create');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['conversations', projectSlug] });
      router.push(`/${projectSlug}/chat/${data._id}`);
    }
  });

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="max-w-2xl w-full space-y-12 relative z-10">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-2xl border border-white/10 mb-2 backdrop-blur-md">
            <Sparkles className="text-cyan-400 w-8 h-8" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            How can I help you <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 animate-gradient-text inline-block pb-2">accelerate your work?</span>
          </h2>
          <p className="text-base md:text-lg text-gray-400 max-w-xl mx-auto px-4">
            I am your dedicated intelligence layer. Ask me anything about your project, integrate tools, or just say hello.
          </p>
        </div>
        
        <form className="relative max-w-xl mx-auto px-4 group" onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) createChat.mutate(title);
        }}>
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500 pointer-events-none"></div>
          <div className="relative flex items-center bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
            <input
              name="title"
              type="text"
              required
              className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none sm:text-lg"
              placeholder="Ask anything..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={createChat.isPending}
            />
            <button
              type="submit"
              disabled={createChat.isPending || !title.trim()}
              className="ml-2 flex items-center justify-center p-3 bg-white text-black rounded-xl hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-white transition-all transform active:scale-95"
            >
              {createChat.isPending ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                <ArrowRight size={20} className="text-black" />
              )}
            </button>
          </div>
          
          <div className="mt-6 flex flex-wrap gap-2 md:gap-3 justify-center text-sm relative z-10">
            {["Analyze sales data", "Summarize latest meetings", "Check my Shopify orders"].map(suggestion => (
               <button 
                key={suggestion}
                type="button"
                onClick={() => setTitle(suggestion)}
                className="px-4 py-2 rounded-full bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-300 transition-all cursor-pointer"
               >
                 {suggestion}
               </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
