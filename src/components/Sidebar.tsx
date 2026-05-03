"use client";

import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { MessageSquare, Plus, Settings, Sparkles, X } from 'lucide-react';

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const params = useParams();
  const pathname = usePathname();
  const projectSlug = params.projectSlug as string;

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations', projectSlug],
    queryFn: async () => {
      const res = await fetch(`/api/conversations?project=${projectSlug}`, {
        headers: { 'x-user-email': 'admin@acme.com' } 
      });
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    }
  });

  return (
    <div className="w-72 glass border-r border-white/5 flex flex-col h-screen overflow-hidden shrink-0 transition-all duration-300">
      <div className="p-6 border-b border-white/5 bg-black/20 relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.5)]">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-mono tracking-tight text-white">Debales<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">AI</span></h2>
          </div>
        </div>
        
        {onClose && (
          <button 
            onClick={onClose}
            className="md:hidden absolute top-6 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        )}

        <div className="mt-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-400 uppercase font-semibold tracking-widest">{projectSlug} Workspace</span>
        </div>
      </div>
      
      <div className="p-4">
        <Link 
          href={`/${projectSlug}/chat/new`}
          className="glow-border group flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 rounded-xl transition-all duration-300 w-full justify-center text-sm font-medium shadow-lg"
        >
          <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" /> 
          <span>New Chat</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-2 space-y-1 custom-scrollbar">
        <div className="text-[10px] text-gray-500 font-bold mb-3 uppercase tracking-widest pl-2">Recent Conversations</div>
        {isLoading ? (
          <div className="flex justify-center py-4">
            <div className="w-5 h-5 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-1.5">
            {conversations?.map((conv: any) => {
              const isActive = pathname.includes(conv._id);
              return (
                <Link
                  key={conv._id}
                  href={`/${projectSlug}/chat/${conv._id}`}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-sm border ${
                    isActive 
                      ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 text-white shadow-[inset_0_0_20px_rgba(34,211,238,0.1)]' 
                      : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-200'
                  }`}
                >
                  <MessageSquare size={16} className={`shrink-0 transition-colors ${isActive ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'}`} />
                  <span className="truncate">{conv.title}</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/5 bg-black/20">
        <Link
          href={`/${projectSlug}/admin`}
          className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-sm border ${
            pathname.includes('/admin') 
              ? 'bg-white/10 border-white/20 text-white' 
              : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-200'
          }`}
        >
          <Settings size={16} className={`transition-transform duration-500 ${pathname.includes('/admin') ? 'rotate-90 text-white' : 'group-hover:rotate-90'}`} />
          <span>Admin Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
