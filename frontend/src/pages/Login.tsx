import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { ShieldCheck, Mail, Lock, Cpu, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onRegisterNavigate: () => void;
}

export default function Login({ onRegisterNavigate }: LoginProps) {
  const { login, loading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    await login(email, password, rememberMe);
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
      <div className="relative w-full max-w-md p-8 bg-slate-900/60 dark:bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-gradient-to-r from-water-600 to-water-500 rounded-2xl text-white shadow-lg shadow-water-500/20 mb-4">
            <Cpu className="w-8 h-8 animate-pulse-slow" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-widest uppercase">
            AQUA<span className="text-cyan-400">TWIN</span>
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
            Digital Twin Pilot Monitor
          </p>
        </div>

        {/* Error Dialog */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="hover:text-white font-extrabold text-sm ml-2">×</button>
          </div>
        )}

        {/* Forgot Password message */}
        {forgotPasswordMsg && (
          <div className="mb-6 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
            Please contact the Lead Systems Administrator or engineering supervisor to reset your industrial credentials.
            <button onClick={() => setForgotPasswordMsg(false)} className="block mt-2 underline font-extrabold cursor-pointer">Close</button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Operator / Engineer Email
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
                placeholder="engineer@aquatwin.io"
                className="w-full pl-10 pr-4 py-3 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-water-500 focus:ring-1 focus:ring-water-500 transition-all font-semibold"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Access Password
              </label>
              <button
                type="button"
                onClick={() => setForgotPasswordMsg(true)}
                className="text-xs font-bold text-water-400 hover:text-water-300 transition-colors uppercase tracking-wider"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-water-500 focus:ring-1 focus:ring-water-500 transition-all font-semibold"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-350"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between py-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-950 border-slate-850 text-water-600 focus:ring-water-500 focus:ring-offset-slate-900"
              />
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Remember Me</span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-water-600 to-water-500 hover:from-water-700 hover:to-water-600 transition-all shadow-lg shadow-water-500/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                SECURE ACCESS LOGIN
              </>
            )}
          </button>
        </form>

        {/* Toggle Register */}
        <div className="mt-8 text-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
          New terminal station?{' '}
          <button
            onClick={onRegisterNavigate}
            className="text-cyan-400 hover:text-cyan-300 font-extrabold transition-colors cursor-pointer"
          >
            Create Engineer Profile
          </button>
        </div>
      </div>
    </div>
  );
}
