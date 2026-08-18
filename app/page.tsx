"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  ArrowRight, 
  Layers, 
  Command, 
  Code2, 
  Sparkles, 
  Terminal, 
  Activity, 
  Users2, 
  Lock 
} from 'lucide-react';

export default function PremiumMarketingHome() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-400 font-sans selection:bg-indigo-500/30 selection:text-white overflow-x-hidden antialiased">
      
      {/* Deep Space Background Lighting Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-indigo-500/10 via-purple-500/2 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-[400px] right-[-10%] w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* STICKY BLURRED NAVIGATION BAR */}
      <header className="border-b border-white/5 backdrop-blur-md sticky top-0 z-50 bg-[#030303]/60 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-white font-medium tracking-tight text-xs uppercase">
            <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/10 border border-white/10 animate-pulse">
              <Command size={11} className="text-white" />
            </div>
            <span>Shadow <span className="text-zinc-600 font-normal">Core</span></span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-[11px] uppercase tracking-wider font-medium text-zinc-500">
            <a href="#features" className="hover:text-zinc-300 transition-colors">Ecosystem</a>
            <a href="#architecture" className="hover:text-zinc-300 transition-colors">Architecture</a>
            <a href="#security" className="hover:text-zinc-300 transition-colors">Security Node</a>
          </nav>

          <button 
            onClick={() => router.push('/auth')}
            className="text-[11px] bg-white text-zinc-950 font-bold tracking-wider uppercase px-4 py-1.5 rounded-lg hover:bg-zinc-200 active:scale-[0.98] transition-all shadow-md shadow-white/5"
          >
            Launch System
          </button>
        </div>
      </header>

      {/* HERO HERO SECTION CONTAINER */}
      <section className="max-w-4xl mx-auto px-6 pt-28 pb-12 text-center space-y-6 relative">
        
        {/* Premium Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/[0.02] border border-white/5 rounded-full text-[10px] font-medium tracking-widest text-indigo-400 uppercase">
          <Sparkles size={10} className="animate-spin duration-1000" /> Multi-Tenant Task Distribution Matrix
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-[1.05] filter drop-shadow-sm">
          The collaborative workspace built for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500">high-velocity</span> operators.
        </h1>

        <p className="text-xs md:text-sm text-zinc-500 max-w-lg mx-auto leading-relaxed font-normal">
          Streamline internal roadmap sprints, host client ticket pipelines, and monitor macro performance distribution arrays through an isolated, production-grade cloud backend.
        </p>

        <div className="pt-4 flex items-center justify-center gap-3">
          <button 
            onClick={() => router.push('/auth')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all group border border-indigo-500/40 shadow-lg shadow-indigo-600/20"
          >
            Access Gateway
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </section>

      {/* HIGH-FIDELITY HIGH-CONTRAST BENTO DESIGN GRID */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Main Platform Node */}
          <div className="md:col-span-2 p-6 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-2xl relative overflow-hidden group hover:border-zinc-800 transition-colors">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
            <div className="space-y-4 max-w-md">
              <div className="h-7 w-7 rounded-lg bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-indigo-400">
                <Layers size={14} />
              </div>
              <div>
                <h3 className="text-xs uppercase font-bold tracking-wider text-zinc-200">Isolated Tenant Clustering</h3>
                <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                  Generate secure, closed-circuit workspace rooms using individual team invite codes. Keep telemetry clean and separated down to the database record row level.
                </p>
              </div>
            </div>
            {/* Visual Dashboard Interface Wireframe Mockup */}
            <div className="mt-6 border-t border-white/5 pt-4 flex gap-2 overflow-hidden select-none opacity-40 group-hover:opacity-60 transition-opacity">
              <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 font-mono text-[9px] w-28 shrink-0">Todo Backlog</div>
              <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 font-mono text-[9px] w-28 shrink-0 border-indigo-500/30 text-indigo-400">In Progress</div>
              <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 font-mono text-[9px] w-28 shrink-0">Review Cycle</div>
            </div>
          </div>

          {/* Card 2: Overseer View */}
          <div className="p-6 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-2xl space-y-4 group hover:border-zinc-800 transition-colors">
            <div className="h-7 w-7 rounded-lg bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-purple-400">
              <Terminal size={14} />
            </div>
            <div>
              <h3 className="text-xs uppercase font-bold tracking-wider text-zinc-200">Global Master Panel</h3>
              <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                Unlock cross-tenant administrative control fields. Observe aggregated throughput trends, user volume spikes, and macro tracking pipelines from a master platform dashboard view.
              </p>
            </div>
          </div>

          {/* Card 3: Guest Input Submission Portals */}
          <div className="p-6 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-2xl space-y-4 group hover:border-zinc-800 transition-colors">
            <div className="h-7 w-7 rounded-lg bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-pink-400">
              <Code2 size={14} />
            </div>
            <div>
              <h3 className="text-xs uppercase font-bold tracking-wider text-zinc-200">External Client Gateways</h3>
              <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                Empower untracked guests and outside collaborators to log in to clean, minimal tickets submission endpoints—injecting new requirements directly into team queues without board clutter.
              </p>
            </div>
          </div>

          {/* Card 4: Database Infrastructure Performance */}
          <div className="md:col-span-2 p-6 bg-gradient-to-b from-white/[0.02] to-transparent border border-white/5 rounded-2xl flex flex-col justify-between md:flex-row items-start md:items-center gap-6 group hover:border-zinc-800 transition-colors">
            <div className="space-y-2 max-w-sm">
              <div className="h-7 w-7 rounded-lg bg-zinc-900 border border-zinc-800/80 flex items-center justify-center text-emerald-400">
                <Activity size={14} />
              </div>
              <h3 className="text-xs uppercase font-bold tracking-wider text-zinc-200">Supabase SQL Core Relay</h3>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Enjoy zero latency. State parameters synchronize dynamically over persistent websocket configurations, yielding high fidelity reactive drag-and-drop actions across clients.
              </p>
            </div>
            <div className="bg-zinc-950 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-zinc-500 shrink-0 w-full md:w-auto">
              <div className="flex items-center gap-2 text-emerald-400"><span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" /> Connection Active</div>
              <div className="mt-1">TLS 1.3 / Port 5432 Scoped</div>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER BAR BANNER CONTAINER */}
      <footer className="border-t border-white/5 py-8 bg-[#020202]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] uppercase font-mono tracking-widest text-zinc-600">
          <div className="flex items-center gap-2">
            <Lock size={12} className="text-zinc-700" /> SECURE DEPLOYMENT SPECIFICATION SHADOW v2.4.0
          </div>
          <div>© 2026 SHADOWLABS INTERNATIONAL. ALL RIGHTS RESERVED.</div>
        </div>
      </footer>

    </div>
  );
}