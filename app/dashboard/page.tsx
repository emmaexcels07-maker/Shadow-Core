"use client";

import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  BarChart3,
  Settings,
  Bell,
  Search,
  Plus,
  Clock,
  AlertCircle,
  CheckCircle2,
  User,
  Briefcase,
  Shield,
  Command,
  Loader2
} from 'lucide-react';
import { supabase } from '../src/utils/supabase';
import { useRouter } from 'next/navigation';

export default function PremiumDashboardRouter() {
  const router = useRouter();
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProject, setTaskProject] = useState('Shadow UI');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskType, setTaskType] = useState('Feature');
  const [taskAssignee, setTaskAssignee] = useState('Alexander Vance');

  const [tasks, setTasks] = useState<any[]>([]);

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('All');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');

  const [currentView, setCurrentView] = useState<'dashboard' | 'tasks' | 'analytics' | 'settings' | 'client_submission' | 'global_overseer'>('dashboard');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [allSystemTeams, setAllSystemTeams] = useState<any[]>([]);
  const [allSystemUsers, setAllSystemUsers] = useState<any[]>([]);

  // Mock Dynamic Notifications System
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Elena assigned you to 'Fix broken layout on auth gates'", time: "10m ago", unread: true },
    { id: 2, text: "API Gateway Optimization passed security audits", time: "2h ago", unread: true },
    { id: 3, text: "Database sync complete with Supabase Cloud", time: "5h ago", unread: false }
  ]);

  const teamMembers = [
    { name: 'Alexander Vance', email: 'alex@shadow.design', initial: 'AV', color: 'bg-indigo-600' },
    { name: 'Elena Rostova', email: 'elena@shadow.design', initial: 'ER', color: 'bg-emerald-600' },
    { name: 'Marcus Chen', email: 'marcus@shadow.design', initial: 'MC', color: 'bg-purple-600' }
  ];

  React.useEffect(() => {
    async function loadWorkspaceSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*, teams(*)')
        .eq('id', user.id)
        .single();

      if (profile && !error) {
        setProfileData(profile);

        // --- STAGE 1: HARD SANDBOX CLIENT ACCESS ---
        if (profile.role === 'External_Client' || profile.role === 'client') {
          setCurrentView('client_submission');
          const { data: dynamicTeams } = await supabase.from('teams').select('*');
          if (dynamicTeams) setAllSystemTeams(dynamicTeams);
        } else {
          setCurrentView('dashboard');
        }

        // --- STAGE 2: ADAPTIVE DATA FETCH ENGINE ---
        if (profile.role === 'Global_Admin') {
          const { data: globalTasks } = await supabase.from('tasks').select('*');
          const { data: globalTeams } = await supabase.from('teams').select('*');
          const { data: globalUsers } = await supabase.from('profiles').select('*');

          if (globalTasks) setTasks(globalTasks);
          if (globalTeams) setAllSystemTeams(globalTeams);
          if (globalUsers) setAllSystemUsers(globalUsers);
        } else {
          const { data: teamTasks } = await supabase
            .from('tasks')
            .select('*')
            .eq('team_id', profile.team_id)
            .order('id', { ascending: false });

          if (teamTasks) setTasks(teamTasks);
        }

        setSessionLoaded(true);
      } else {
        router.push('/auth');
      }
    }
    loadWorkspaceSession();
  }, [router]);

  // Task database management hooks
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask = {
      title: taskTitle,
      project: taskProject,
      priority: taskPriority,
      type: taskType,
      status: 'Todo',
      due: 'Today',
      assignee: taskAssignee,
      team_id: profileData?.team_id
    };

    const { data, error } = await supabase.from('tasks').insert([newTask]).select();
    if (!error && data) {
      setTasks([data[0], ...tasks]);
      setTaskTitle('');
      setIsModalOpen(false);
    }
  };

  const updateTaskStatusInDb = async (id: number, nextStatus: string) => {
    const { error } = await supabase.from('tasks').update({ status: nextStatus }).eq('id', id);
    if (!error) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: nextStatus } : t));
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: string) => {
    const statusMap: { [key: string]: string } = { 'Todo': 'In Progress', 'In Progress': 'Review', 'Review': 'Completed', 'Completed': 'Todo' };
    await updateTaskStatusInDb(id, statusMap[currentStatus] || 'Todo');
  };

  const handleDragStart = (e: React.DragEvent, id: number) => {
    e.dataTransfer.setData('text/plain', id.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const taskId = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!isNaN(taskId)) {
      await updateTaskStatusInDb(taskId, targetStatus);
    }
  };

  const totalTasks = tasks.length;
  const criticalCount = tasks.filter(t => t.priority === 'Critical').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || task.project.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedTypeFilter === 'All' || task.type === selectedTypeFilter;
    const matchesPriority = selectedPriorityFilter === 'All' || task.priority === selectedPriorityFilter;
    return matchesSearch && matchesType && matchesPriority;
  });

  // Premium Ambient Loading State Screen Block
  if (!sessionLoaded) {
    return (
      <div className="h-screen w-screen bg-[#030303] flex flex-col items-center justify-center text-zinc-400 gap-3 font-sans">
        <div className="h-8 w-8 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-center text-white animate-pulse">
          <Command size={16} className="text-indigo-400" />
        </div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest font-mono text-zinc-600">
          <Loader2 size={12} className="animate-spin text-indigo-500" />
          Establishing Secure Node Pipeline...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#09090b] text-[#f4f4f5] overflow-hidden selection:bg-zinc-800 selection:text-white">

      {/* 1. SIDEBAR */}
      <aside className="w-64 border-r border-zinc-800 bg-[#09090b] flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-zinc-400 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <div className="h-3 w-3 bg-[#09090b] rounded-sm rotate-45" />
            </div>
            <span className="font-semibold text-lg tracking-wider text-white">SHADOW</span>
          </div>

          <nav className="space-y-1">
            {/* HIDE ADMINISTRATIVE OPERATING VIEW FROM CLIENT PORTAL */}
            {profileData?.role !== 'External_Client' && (
              <>
                <button onClick={() => setCurrentView('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${currentView === 'dashboard' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-zinc-900/30'}`}>
                  <LayoutDashboard size={18} /> Dashboard
                </button>
                <button onClick={() => setCurrentView('tasks')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${currentView === 'tasks' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-zinc-900/30'}`}>
                  <CheckSquare size={18} /> Tasks Only
                </button>
              </>
            )}

            {profileData?.role === 'External_Client' && (
              <button onClick={() => setCurrentView('client_submission')} className="w-full flex items-center gap-3 px-3 py-2.5 bg-pink-950/20 border border-pink-500/10 rounded-xl text-xs font-semibold text-pink-400 mb-4">
                <Briefcase size={16} /> Client Hub Dashboard
              </button>
            )}

            <button onClick={() => setCurrentView('analytics')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${currentView === 'analytics' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-zinc-900/30'}`}>
              <BarChart3 size={18} className={currentView === 'analytics' ? "text-indigo-400" : ""} /> Analytics
            </button>
            
            <button onClick={() => setCurrentView('settings')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${currentView === 'settings' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-zinc-900/30'}`}>
              <Settings size={18} className={currentView === 'settings' ? "text-indigo-400" : ""} /> Settings
            </button>

            {profileData?.role === 'Global_Admin' && (
              <button onClick={() => setCurrentView('global_overseer')} className="w-full flex items-center gap-3 px-3 py-2.5 bg-indigo-950/40 border border-indigo-900/40 hover:bg-indigo-950/60 rounded-xl text-xs font-semibold text-indigo-300 mt-4 transition-all">
                <Shield size={16} /> Global Master Console
              </button>
            )}
          </nav>
        </div>

        <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="w-full flex items-center gap-3 p-2 rounded-xl bg-zinc-900/40 border border-zinc-800/60 text-left transition-all group">
          <div className="h-9 w-9 rounded-lg bg-zinc-800 flex items-center justify-center border border-zinc-700">
            <User size={16} className="text-zinc-400" />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-medium text-zinc-200 truncate">{profileData?.full_name || 'Operator Node'}</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[9px] text-zinc-500 truncate">{profileData?.teams?.name || 'Isolated Network'}</span>
              <span className="text-[8px] font-mono bg-zinc-800 px-1 rounded text-zinc-400 uppercase">{profileData?.role || 'User'}</span>
            </div>
          </div>
        </button>
      </aside>

      {/* 2. DYNAMIC MAIN APPLICATION SCREEN TERMINAL */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 border-b border-zinc-800 px-8 flex items-center justify-between bg-[#09090b]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, pipelines, or systems..."
              className="w-full bg-zinc-900/40 border border-zinc-800/80 rounded-lg pl-10 pr-4 py-1.5 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-zinc-700"
            />
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setIsNotificationOpen(!isNotificationOpen)} className="relative p-2 text-zinc-400 hover:text-zinc-200">
              <Bell size={18} />
              {notifications.some(n => n.unread) && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
            </button>

            {/* Notification Flyout */}
            {isNotificationOpen && (
              <div className="absolute right-32 top-14 w-80 bg-[#0c0c0e] border border-zinc-800 rounded-xl p-4 space-y-3 z-50">
                <div className="flex items-center justify-between pb-1 border-b border-zinc-800/60">
                  <span className="text-xs font-semibold text-white">System Events</span>
                  <button onClick={() => setNotifications(notifications.map(n => ({ ...n, unread: false })))} className="text-[10px] text-zinc-500 hover:text-zinc-300">Clear All</button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {notifications.map(n => (
                    <div key={n.id} className={`p-2 rounded-lg text-[11px] border ${n.unread ? 'bg-zinc-900/40 border-zinc-800' : 'border-transparent'}`}>
                      <p className={n.unread ? "text-zinc-200" : "text-zinc-500"}>{n.text}</p>
                      <span className="text-[9px] text-zinc-600 mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {profileData?.role !== 'External_Client' && (
              <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-semibold text-xs px-3 py-1.5 rounded-lg transition-all">
                <Plus size={14} /> New Task
              </button>
            )}
          </div>
        </header>

        {/* COMPONENT ROUTER PANELS */}
        <main className="p-8 max-w-7xl w-full mx-auto flex-1">

          {/* VIEW: DEFAULT OVERVIEW DASHBOARD */}
          {currentView === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">Workspace Overview</h1>
                <p className="text-xs text-zinc-500 mt-1">Operational performance indicators and deployment channels.</p>
              </div>

              {/* METRICS LAYOUT PANEL */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-zinc-900/20 border border-zinc-800/80 rounded-xl p-5 space-y-2">
                  <span className="text-xs text-zinc-500 uppercase font-medium">Sprint Saturation</span>
                  <div className="text-2xl font-bold text-white">{progressPercentage}%</div>
                </div>
                <div className="bg-zinc-900/20 border border-zinc-800/80 rounded-xl p-5 space-y-2">
                  <span className="text-xs text-zinc-500 uppercase font-medium">Active Backlog Tickets</span>
                  <div className="text-2xl font-bold text-white">{tasks.filter(t => t.status !== 'Completed').length}</div>
                </div>
                <div className="bg-zinc-900/20 border border-zinc-800/80 rounded-xl p-5 space-y-2">
                  <span className="text-xs text-zinc-500 uppercase font-medium">Completed Deliveries</span>
                  <div className="text-2xl font-bold text-white">{completedCount} <span className="text-zinc-600 text-sm">/ {totalTasks}</span></div>
                </div>
              </div>

              {/* CONTROL FILTERS BAR */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-900/10 p-3 rounded-xl border border-zinc-800/40">
                <div className="flex items-center gap-3">
                  <select value={selectedTypeFilter} onChange={(e) => setSelectedTypeFilter(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-zinc-400">
                    <option value="All">All Classifications</option>
                    <option value="Feature">Features</option>
                    <option value="Bug">Bugs</option>
                    <option value="DevOps">DevOps</option>
                  </select>
                  <select value={selectedPriorityFilter} onChange={(e) => setSelectedPriorityFilter(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-zinc-400">
                    <option value="All">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
                  <button onClick={() => setViewMode('kanban')} className={`text-[10px] uppercase font-bold px-3 py-1 rounded-md ${viewMode === 'kanban' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Board</button>
                  <button onClick={() => setViewMode('list')} className={`text-[10px] uppercase font-bold px-3 py-1 rounded-md ${viewMode === 'list' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>List</button>
                </div>
              </div>

              {/* RENDER ACTIVE VISUAL MODE LAYOUTS */}
              {viewMode === 'list' ? (
                <div className="bg-zinc-900/20 border border-zinc-800/60 rounded-xl divide-y divide-zinc-800/60">
                  {filteredTasks.map((task) => (
                    <div key={task.id} className="p-4 flex items-center justify-between hover:bg-zinc-900/30">
                      <div className="flex items-center gap-4">
                        <button onClick={() => handleToggleStatus(task.id, task.status)} className={`h-4 w-4 rounded border flex items-center justify-center ${task.status === 'Completed' ? 'bg-indigo-600 border-indigo-500' : 'border-zinc-700'}`}>
                          {task.status === 'Completed' && <span className="text-[10px]">✓</span>}
                        </button>
                        <div>
                          <p className={`text-xs font-medium ${task.status === 'Completed' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>{task.title}</p>
                          <span className="text-[10px] text-zinc-500 font-mono">{task.project} • {task.type}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">{task.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['Todo', 'In Progress', 'Completed'].map((col) => (
                    <div key={col} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, col)} className="bg-zinc-900/10 border border-zinc-800/40 rounded-xl p-4 min-h-[350px] space-y-3">
                      <span className="text-[11px] uppercase tracking-wider font-bold text-zinc-500 block border-b border-zinc-800 pb-2 mb-1">{col}</span>
                      {filteredTasks.filter(t => t.status === col).map((task) => (
                        <div key={task.id} draggable onDragStart={(e) => handleDragStart(e, task.id)} className="bg-[#0c0c0e] border border-zinc-800/80 rounded-lg p-3 space-y-2 cursor-grab active:cursor-grabbing">
                          <div className="flex items-start justify-between gap-2 text-xs font-medium text-zinc-200">{task.title}</div>
                          <span className="text-[9px] px-1.5 py-0.2 bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono rounded">{task.type}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: BULK ADVANCED TASK TRACKER PANEL */}
          {currentView === 'tasks' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="pb-4 border-b border-white/5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Active Engineering Backlog</h2>
                <p className="text-[11px] text-zinc-500 mt-1">Manage and track high-velocity engineering ticket arrays.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {['Todo', 'In Progress', 'Completed'].map((statusColumn) => (
                  <div key={statusColumn} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, statusColumn)} className="bg-white/[0.01] border border-white/5 rounded-xl p-4 min-h-[400px] space-y-3">
                    <span className="text-[11px] uppercase font-mono text-zinc-400 block pb-2 border-b border-white/5">{statusColumn} Column</span>
                    {filteredTasks.filter(t => t.status === statusColumn).map((task) => (
                      <div key={task.id} draggable onDragStart={(e) => handleDragStart(e, task.id)} className="p-4 bg-zinc-900/40 border border-white/5 rounded-xl">
                        <h4 className="text-xs font-semibold text-zinc-200">{task.title}</h4>
                        <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500">
                          <span className="font-mono">{task.project}</span>
                          <span className="text-[9px] uppercase px-1 rounded bg-zinc-900 text-zinc-400">{task.priority}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: HIGH-FIDELITY TELEMETRY ANALYTICS */}
          {currentView === 'analytics' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="pb-4 border-b border-white/5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">System Throughput Telemetry</h2>
                <p className="text-[11px] text-zinc-500 mt-1">Analytical evaluation of localized tenant delivery velocities.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block font-mono">Sprint Velocity</span>
                  <div className="text-xl font-bold text-white mt-1">94.2%</div>
                  <span className="text-[9px] text-emerald-400 font-mono">↑ 3.1% this cycle</span>
                </div>
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block font-mono">Mean Cycle Duration</span>
                  <div className="text-xl font-bold text-white mt-1">1.8 Days</div>
                  <span className="text-[9px] text-zinc-500 font-mono">Within nominal SLA limits</span>
                </div>
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block font-mono">Active Clusters</span>
                  <div className="text-xl font-bold text-white mt-1">{allSystemTeams.length || '1'} Active</div>
                  <span className="text-[9px] text-indigo-400 font-mono">Isolated system channels</span>
                </div>
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase block font-mono">Total Issues Indexed</span>
                  <div className="text-xl font-bold text-white mt-1">{totalTasks} Nodes</div>
                  <span className="text-[9px] text-emerald-400 font-mono">100% indexed integrity</span>
                </div>
              </div>

              <div className="p-5 bg-white/[0.01] border border-white/5 rounded-2xl space-y-4">
                <span className="text-xs font-semibold text-zinc-200 block">Weekly System Load Distribution Vector</span>
                <div className="h-28 flex items-end gap-3 pt-4 border-b border-white/5 px-2">
                  <div className="bg-zinc-800 h-[40%] w-full rounded-t-sm" />
                  <div className="bg-zinc-800 h-[65%] w-full rounded-t-sm" />
                  <div className="bg-zinc-800 h-[50%] w-full rounded-t-sm" />
                  <div className="bg-indigo-600/40 h-[85%] w-full rounded-t-sm" />
                  <div className="bg-indigo-600 h-[95%] w-full rounded-t-sm" />
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SYSTEM SETTINGS CONTROL HUB */}
          {currentView === 'settings' && (
            <div className="space-y-8 animate-in fade-in duration-200 max-w-3xl">
              <div className="pb-4 border-b border-white/5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Platform Core Settings</h2>
                <p className="text-[11px] text-zinc-500 mt-1">Configure profile configurations and encryption preferences.</p>
              </div>

              <div className="space-y-4">
                <h3 className="text-[11px] uppercase font-mono tracking-widest text-zinc-500">01 / Profile Parameters</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-medium text-zinc-400 uppercase">Operator Call-Sign</label>
                    <input type="text" defaultValue={profileData?.full_name || ''} className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-medium text-zinc-400 uppercase">Access Scope Tier</label>
                    <input type="text" disabled defaultValue={profileData?.role || ''} className="w-full bg-zinc-900/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-zinc-500 font-mono uppercase cursor-not-allowed" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                <h3 className="text-[11px] uppercase font-mono tracking-widest text-zinc-500">02 / Telemetry Controls</h3>
                <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-200">Persistent Notifications</h4>
                    <p className="text-[10px] text-zinc-500">Dispatch sync error logs directly to verified user terminals.</p>
                  </div>
                  <input type="checkbox" defaultChecked className="accent-indigo-600 h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          )}

          {/* VIEW: PREMIUM CLIENT COMMAND CENTER HUB */}
          {currentView === 'client_submission' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <span className="h-2 w-2 bg-pink-500 rounded-full animate-pulse" />
                    Client Operational Gateway
                  </h2>
                  <p className="text-[11px] text-zinc-500 mt-1">Secure submission channel associated with tenant: <span className="text-zinc-300 font-mono font-bold">{profileData?.teams?.name || 'Isolated Client Cluster'}</span></p>
                </div>
                <div className="bg-zinc-950 px-3 py-1.5 rounded-xl border border-white/5 font-mono text-[10px] text-pink-400 uppercase font-bold tracking-wider">
                  ● Premium SLA Scope Tier
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* SUBMISSION DISPATCH CORE FORM */}
                <div className="p-5 bg-white/[0.01] border border-white/5 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-zinc-200 uppercase">Dispatch New Requirement</h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Inject functional specifications immediately into the active backlog array.</p>
                  </div>
                  <form onSubmit={handleAddTask} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-400 uppercase font-medium">Requirement Title</label>
                      <input type="text" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g., Fix hydration flash on page reload wrappers" className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-white" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-zinc-400 uppercase font-medium">Functional Severity</label>
                      <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-zinc-300">
                        <option value="Low">Low (Standard Request)</option>
                        <option value="Medium">Medium (Impeding Flow)</option>
                        <option value="High">High (Production Blocked)</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-pink-600 hover:bg-pink-500 text-white font-bold text-[11px] uppercase tracking-wider py-2 rounded-xl transition-all shadow-lg shadow-pink-600/10">
                      Transmit Component Request
                    </button>
                  </form>
                </div>

                {/* VISUAL FEEDBACK TRACKING LOOPS TERMINAL */}
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-zinc-200 uppercase">Live Pipeline Telemetry Matrix</h3>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Real-time compilation parameters tracking delivery states.</p>
                  </div>
                  <div className="space-y-2">
                    {filteredTasks.length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-600 font-mono border border-zinc-800/40 border-dashed rounded-xl">No active node streams initiated on this account network channel.</div>
                    ) : (
                      filteredTasks.map((t) => (
                        <div key={t.id} className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between gap-4">
                          <div>
                            <h4 className="text-xs font-semibold text-zinc-200">{t.title}</h4>
                            <span className="text-[9px] font-mono text-zinc-500 uppercase block mt-1">ID: REQ-{t.id} • Classification: {t.type}</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded font-mono text-[9px] font-bold border uppercase tracking-wider ${t.status === 'Completed' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20' : 'bg-indigo-950/40 text-indigo-400 border-indigo-500/20'}`}>
                            {t.status === 'Completed' ? '✓ Completed' : '⚡ In Execution'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* 3. MODAL COMPILER WINDOW OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#0c0c0e] border border-zinc-800 w-full max-w-md p-6 rounded-xl space-y-4 shadow-2xl">
            <div>
              <h3 className="text-sm font-semibold text-white">Create New Task Card</h3>
              <p className="text-[11px] text-zinc-500">Inject an operational ticket object cleanly into the cluster backend database tier.</p>
            </div>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 uppercase font-semibold">Task Objective Title</label>
                <input type="text" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g., Setup secure JWT cookie validation" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-400 uppercase font-semibold">Priority Range</label>
                  <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-2 text-xs text-zinc-300">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-400 uppercase font-semibold">Classification Type</label>
                  <select value={taskType} onChange={(e) => setTaskType(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-2 text-xs text-zinc-300">
                    <option value="Feature">Feature</option>
                    <option value="Bug">Bug</option>
                    <option value="DevOps">DevOps</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-zinc-950 bg-white rounded-lg">Commit Node</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}