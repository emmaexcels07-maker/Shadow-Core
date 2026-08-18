"use client";

import React, { useState } from 'react';
import { supabase } from '../src/utils/supabase';
import { useRouter } from 'next/navigation';
import { Shield, Users, ArrowRight, Lock, Mail, User, Briefcase } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState<'auth' | 'team'>('auth');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // Selection matrix for initial profile deployment
  const [selectedRoleType, setSelectedRoleType] = useState<'Workspace_Owner' | 'External_Client'>('Workspace_Owner');
  const [teamAction, setTeamAction] = useState<'create' | 'join'>('create');
  const [teamName, setTeamName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) { setErrorMsg(error.message); setLoading(false); return; }

      if (data.user) {
        // If they chose External Client, they don't need a team setup step
        if (selectedRoleType === 'External_Client') {
          await supabase.from('profiles').insert([{
            id: data.user.id,
            full_name: fullName,
            email: data.user.email!,
            role: 'External_Client',
            team_id: null
          }]);
          router.push('/dashboard');
        } else {
          setStep('team');
        }
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setErrorMsg(error.message); } else { router.push('/dashboard'); }
    }
    setLoading(false);
  };

  const handleTeamSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let targetedTeamId = null;

    if (teamAction === 'create') {
      const generatedCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const { data: teamData, error: teamErr } = await supabase
        .from('teams')
        .insert([{ name: teamName, invite_code: generatedCode }])
        .select();

      if (teamErr) { setErrorMsg(teamErr.message); setLoading(false); return; }
      targetedTeamId = teamData[0].id;
    } else {
      const { data: existingTeam } = await supabase
        .from('teams')
        .select('id')
        .eq('invite_code', inviteCode)
        .single();

      if (!existingTeam) { setErrorMsg('Invalid Invitation Code.'); setLoading(false); return; }
      targetedTeamId = existingTeam.id;
    }

    await supabase.from('profiles').insert([{
      id: user.id,
      full_name: fullName,
      email: user.email!,
      role: teamAction === 'create' ? 'Workspace_Owner' : 'Member',
      team_id: targetedTeamId
    }]);

    router.push('/dashboard');
    setLoading(false);
  };

  return (
    <div className="h-screen w-screen bg-[#09090b] flex items-center justify-center text-[#f4f4f5] font-sans px-4">
      <div className="w-full max-w-md bg-[#0c0c0e] border border-zinc-800 rounded-2xl p-8 space-y-6 shadow-2xl relative">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-white uppercase">Shadow System Gateway</h2>
          <p className="text-xs text-zinc-500">Configure your network identity access level.</p>
        </div>

        {errorMsg && <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs font-mono">{errorMsg}</div>}

        {step === 'auth' && (
          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">Full Operator Name</label>
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none" placeholder="Alexander Vance" />
                </div>

                {/* Account Type Classification Toggles */}
                <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                  <button type="button" onClick={() => setSelectedRoleType('Workspace_Owner')} className={`py-2 text-xs rounded-lg transition-all ${selectedRoleType === 'Workspace_Owner' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-500'}`}>
                    Workspace Owner
                  </button>
                  <button type="button" onClick={() => setSelectedRoleType('External_Client')} className={`py-2 text-xs rounded-lg transition-all ${selectedRoleType === 'External_Client' ? 'bg-zinc-800 text-white font-medium' : 'text-zinc-500'}`}>
                    External Client
                  </button>
                </div>
              </>
            )}

            <div>
              <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs" placeholder="name@domain.com" />
            </div>
            <div>
              <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">Passkey</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs" placeholder="••••••••" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-all">
              {loading ? 'Processing...' : isSignUp ? 'Next Matrix Validation' : 'Access Console'}
              <ArrowRight size={14} />
            </button>

            <div className="text-center">
              <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-[11px] text-zinc-500 hover:text-zinc-300">
                {isSignUp ? 'Use an existing profile account link' : 'Request network access allocation'}
              </button>
            </div>
          </form>
        )}

        {step === 'team' && (
          <form onSubmit={handleTeamSetup} className="space-y-4">
            <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-center">
              <button type="button" onClick={() => setTeamAction('create')} className={`py-1.5 text-xs rounded-md ${teamAction === 'create' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Create Team Node</button>
              <button type="button" onClick={() => setTeamAction('join')} className={`py-1.5 text-xs rounded-md ${teamAction === 'join' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Join Team Node</button>
            </div>

            {teamAction === 'create' ? (
              <div>
                <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">New Workspace Team Name</label>
                <input type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} required className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs" placeholder="Acme Engineering Systems" />
              </div>
            ) : (
              <div>
                <label className="text-[10px] uppercase font-semibold text-zinc-400 block mb-1">Invite Code</label>
                <input type="text" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono uppercase" placeholder="X8K2P9" />
              </div>
            )}

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-lg">
              Finalize System Deployment
            </button>
          </form>
        )}
      </div>
    </div>
  );
}