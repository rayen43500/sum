import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { UserPlus, User, Mail, Lock, Cpu } from 'lucide-react';

interface RegisterProps {
  onLoginNavigate: () => void;
}

export default function Register({ onLoginNavigate }: RegisterProps) {
  const { register, loading, error, clearError } = useAuthStore();
  const [name, setName] = useState('');
  const [engineerId, setEngineerId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Admin' | 'Engineer' | 'Operator'>('Operator');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !engineerId || !email || !password) return;
    
    await register({
      name,
      engineerId,
      email,
      password,
      role
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-slate-950 overflow-hidden font-sans">
      {/* High-Tech Industrial Gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-water-950"></div>
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-water-800/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-cyan-600/10 rounded-full blur-[120px]"></div>

      {/* Cyber Grid Lines */}
      <div className="absolute inset-0 grid-glow opacity-30"></div>

      {/* Glassmorphism Card */}
      <div className="relative w-full max-w-lg p-8 bg-slate-900/60 dark:bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-gradient-to-r from-cyan-600 to-cyan-500 rounded-2xl text-white shadow-lg shadow-cyan-500/20 mb-3">
            <Cpu className="w-8 h-8 animate-pulse-slow" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-widest uppercase">
            CREATE TERMINAL STATIONS
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
            AquaTwin Access Registration
          </p>
        </div>

        {/* Error Dialog */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="hover:text-white font-extrabold text-sm ml-2">×</button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Engineer Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-550 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Engineer ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <span className="text-xs font-extrabold">ID</span>
                </span>
                <input
                  type="text"
                  required
                  value={engineerId}
                  onChange={(e) => setEngineerId(e.target.value)}
                  placeholder="ENG-4092"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-550 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-semibold"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mercer@aquatwin.io"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-550 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-550 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Security Authorization Role
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Admin', 'Engineer', 'Operator'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 px-3 border rounded-xl text-xs font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    role === r
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500'
                      : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:bg-slate-950/70'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Warning notice */}
          <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl text-[10px] text-slate-500 font-semibold leading-relaxed">
            By establishing this station, you verify that you possess authorized credentials matching your Engineer ID. Access activities are logged under ISO-27001 industrial regulations.
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 mt-2 py-3 px-4 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-700 hover:to-cyan-600 transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                CREATE ACCOUNT STATION
              </>
            )}
          </button>
        </form>

        {/* Toggle Login */}
        <div className="mt-6 text-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
          Already registered?{' '}
          <button
            onClick={onLoginNavigate}
            className="text-cyan-400 hover:text-cyan-300 font-extrabold transition-colors cursor-pointer"
          >
            Login Terminal
          </button>
        </div>
      </div>
    </div>
  );
}
