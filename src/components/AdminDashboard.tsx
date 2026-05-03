"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, LayoutDashboard, Settings2, Activity, Database } from 'lucide-react';
import { useState, useEffect } from 'react';

// Bento Box Widgets
const MetricsWidget = ({ widget }: { widget: any }) => (
  <div className="glass-card p-6 rounded-3xl flex flex-col justify-between h-full relative overflow-hidden group">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
      <Activity size={48} />
    </div>
    <div className="text-gray-400 text-sm font-semibold tracking-wider uppercase mb-4">{widget.label}</div>
    <div className="text-5xl font-bold text-white tracking-tight">{widget.value}</div>
    <div className="mt-4 text-xs text-cyan-400 flex items-center gap-1">
      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" /> Live updated
    </div>
  </div>
);

const IntegrationToggles = () => (
  <div className="glass-card p-6 rounded-3xl h-full flex flex-col">
    <div className="flex items-center gap-3 mb-6">
      <div className="p-2 bg-purple-500/20 rounded-xl">
        <Settings2 size={20} className="text-purple-400" />
      </div>
      <h3 className="font-bold text-white text-lg tracking-tight">Integrations</h3>
    </div>
    
    <div className="space-y-4 flex-1">
      <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
        <div>
          <span className="text-sm font-bold text-white block">Shopify</span>
          <span className="text-xs text-gray-400">E-commerce Sync</span>
        </div>
        <div className="w-12 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center p-1 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)]">
          <div className="w-4 h-4 bg-white rounded-full translate-x-6 transition-transform shadow-sm" />
        </div>
      </div>
      
      <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
        <div>
          <span className="text-sm font-bold text-white block">Salesforce CRM</span>
          <span className="text-xs text-gray-400">Customer Data</span>
        </div>
        <div className="w-12 h-6 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center p-1 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)]">
          <div className="w-4 h-4 bg-white rounded-full translate-x-6 transition-transform shadow-sm" />
        </div>
      </div>
    </div>
  </div>
);

export default function AdminDashboard({ projectSlug }: { projectSlug: string }) {
  const queryClient = useQueryClient();
  const [editingConfig, setEditingConfig] = useState<string>('');
  
  const { data: config, isLoading, error } = useQuery({
    queryKey: ['adminConfig', projectSlug],
    queryFn: async () => {
      const res = await fetch(`/api/admin?project=${projectSlug}`, {
        headers: { 'x-user-email': 'admin@acme.com' }
      });
      if (!res.ok) {
        if (res.status === 403) throw new Error('Forbidden: Admins only');
        throw new Error('Failed to fetch config');
      }
      return res.json();
    }
  });

  const updateConfig = useMutation({
    mutationFn: async (newConfig: any) => {
      const res = await fetch(`/api/admin?project=${projectSlug}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-email': 'admin@acme.com'
        },
        body: JSON.stringify(newConfig)
      });
      if (!res.ok) throw new Error('Failed to update');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminConfig', projectSlug] });
    }
  });

  useEffect(() => {
    if (config) {
      setEditingConfig(JSON.stringify(config, null, 2));
    }
  }, [config]);

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
    </div>
  );
  if (error) return <div className="p-8 text-red-400 font-mono text-sm bg-red-900/10 m-8 rounded-xl border border-red-500/20">Error: {(error as Error).message}</div>;

  const renderSection = (section: any) => {
    switch (section.type) {
      case 'header':
        return (
          <div key={section.id} className="mb-8 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg">
              <LayoutDashboard className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{section.title}</h1>
              <p className="text-gray-400 text-sm">Config-driven layout powered by MongoDB</p>
            </div>
          </div>
        );
      case 'widget-grid':
        return (
          <div key={section.id} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {section.widgets?.map((w: any, idx: number) => {
              if (w.type === 'metrics') return <MetricsWidget key={idx} widget={w} />;
              return <div key={idx} className="glass-card p-6 rounded-3xl flex items-center justify-center text-sm text-gray-500">Unknown Widget: {w.type}</div>;
            })}
          </div>
        );
      case 'integration-toggles':
        return (
          <div key={section.id} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
             <IntegrationToggles />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full relative">
      <div className="absolute top-0 right-0 w-full lg:w-[500px] h-[300px] lg:h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative z-10">
        <div className="max-w-5xl mx-auto">
          {config?.layout?.map(renderSection)}
        </div>
      </div>
      
      {/* Premium Developer Console View */}
      <div className="w-full lg:w-[450px] h-[40vh] lg:h-auto border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0a0a0a]/90 backdrop-blur-3xl flex flex-col shrink-0 z-20 shadow-2xl">
        <div className="p-4 md:p-5 border-b border-white/5 flex justify-between items-center bg-black/40">
          <div className="flex items-center gap-3">
             <Database size={16} className="text-cyan-400" />
             <h3 className="font-mono text-sm font-bold text-white tracking-wider">MONGODB_SIMULATOR</h3>
          </div>
          <button 
            onClick={() => {
              try {
                updateConfig.mutate(JSON.parse(editingConfig));
              } catch(e) {
                alert("Invalid JSON format");
              }
            }}
            disabled={updateConfig.isPending}
            className="flex items-center gap-2 bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50 active:scale-95 shadow-lg"
          >
            {updateConfig.isPending ? <div className="w-3.5 h-3.5 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : <Save size={14} />}
            PUSH TO DB
          </button>
        </div>
        <div className="p-5 flex-1 flex flex-col bg-[#050505]">
          <div className="text-[11px] text-gray-500 mb-4 font-mono leading-relaxed bg-white/5 p-3 rounded-lg border border-white/5">
            // This is a direct view into the DashboardConfig document.<br/>
            // Edit this JSON to instantly change the UI layout without code edits.
          </div>
          <textarea 
            className="w-full flex-1 bg-transparent text-[#a6e22e] font-mono text-xs focus:outline-none resize-none custom-scrollbar"
            value={editingConfig}
            onChange={(e) => setEditingConfig(e.target.value)}
            spellCheck={false}
            style={{ lineHeight: '1.6' }}
          />
        </div>
      </div>
    </div>
  );
}
