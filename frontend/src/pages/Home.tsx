import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useSimulationStore } from '../store/useSimulationStore';
import { useAlarmStore } from '../store/useAlarmStore';
import {
  LayoutDashboard,
  Eye,
  Activity,
  Zap,
  Droplet,
  Wrench,
  FileText,
  History,
  Settings,
  Cpu,
  ArrowRight,
  Waves,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface HomeProps {
  setView: (view: string) => void;
}

export default function Home({ setView }: HomeProps) {
  const { user } = useAuthStore();
  const { telemetry, isConnected } = useSimulationStore();
  const { alarms } = useAlarmStore();

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Bonjour' : now.getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';
  const dateStr = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const quickLinks = [
    {
      id: 'dashboard',
      name: 'Dashboard SCADA',
      desc: 'Télémétrie en temps réel et indicateurs principaux',
      icon: LayoutDashboard,
      color: 'from-cyan-500 to-blue-600',
      bgLight: 'bg-cyan-50',
      bgDark: 'dark:bg-cyan-950/30',
      iconColor: 'text-cyan-600 dark:text-cyan-400'
    },
    {
      id: 'process',
      name: 'Process View',
      desc: 'Diagramme P&ID interactif du pilote',
      icon: Eye,
      color: 'from-violet-500 to-purple-600',
      bgLight: 'bg-violet-50',
      bgDark: 'dark:bg-violet-950/30',
      iconColor: 'text-violet-600 dark:text-violet-400'
    },
    {
      id: 'filter',
      name: 'Filtre à Sable',
      desc: 'Simulateur de dégradation hydraulique',
      icon: Activity,
      color: 'from-amber-500 to-orange-600',
      bgLight: 'bg-amber-50',
      bgDark: 'dark:bg-amber-950/30',
      iconColor: 'text-amber-600 dark:text-amber-400'
    },
    {
      id: 'uv',
      name: 'Réacteur UV',
      desc: 'Cinétique de désinfection ultraviolette',
      icon: Zap,
      color: 'from-indigo-500 to-purple-600',
      bgLight: 'bg-indigo-50',
      bgDark: 'dark:bg-indigo-950/30',
      iconColor: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      id: 'water',
      name: 'Qualité de l\'Eau',
      desc: 'Analyses physico-chimiques et purification',
      icon: Droplet,
      color: 'from-teal-500 to-emerald-600',
      bgLight: 'bg-teal-50',
      bgDark: 'dark:bg-teal-950/30',
      iconColor: 'text-teal-600 dark:text-teal-400'
    },
    {
      id: 'maintenance',
      name: 'Maintenance IA',
      desc: 'Prédiction de colmatage par machine learning',
      icon: Wrench,
      color: 'from-rose-500 to-pink-600',
      bgLight: 'bg-rose-50',
      bgDark: 'dark:bg-rose-950/30',
      iconColor: 'text-rose-600 dark:text-rose-400'
    },
  ];

  // Live system status
  const systemOk = telemetry && telemetry.filterStatus !== 'Critical' && telemetry.uvIntensity > 85;
  const activeAlarms = alarms.filter(a => a.status === 'Active');

  return (
    <div className="space-y-8">

      {/* Hero Welcome Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-water-600 via-blue-600 to-indigo-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-8 md:p-10 shadow-2xl shadow-water-500/20 dark:shadow-slate-950/40 border border-white/10 dark:border-slate-700/50 transition-colors duration-300">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-400/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-3xl"></div>
        <div className="absolute inset-0 grid-glow opacity-10"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-white/15 dark:bg-cyan-500/15 backdrop-blur-sm rounded-xl border border-white/20 dark:border-cyan-500/20">
                <Cpu className="w-6 h-6 text-white dark:text-cyan-400 animate-pulse-slow" />
              </div>
              <div>
                <span className="text-[10px] font-black text-white/60 dark:text-slate-500 uppercase tracking-[0.2em] block">AQUATWIN DIGITAL TWIN V1.0</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
              {greeting}, <span className="text-cyan-200 dark:text-cyan-400">{user?.name || 'Ingénieur'}</span>
            </h1>
            <p className="text-sm text-white/70 dark:text-slate-400 font-semibold mt-2 capitalize">{dateStr}</p>
          </div>

          {/* System Status Chip */}
          <div className="flex flex-col items-start md:items-end gap-3">
            <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border backdrop-blur-sm ${
              isConnected
                ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200 dark:text-emerald-400'
                : 'bg-rose-500/15 border-rose-400/30 text-rose-200 dark:text-rose-400'
            }`}>
              <span className="relative flex h-2.5 w-2.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isConnected ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
              </span>
              <span className="text-xs font-black uppercase tracking-wider">
                {isConnected ? 'Système Connecté' : 'Hors Ligne'}
              </span>
            </div>

            <button
              onClick={() => setView('dashboard')}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/15 hover:bg-white/25 dark:bg-cyan-500/10 dark:hover:bg-cyan-500/20 backdrop-blur-sm border border-white/20 dark:border-cyan-500/20 text-white dark:text-cyan-400 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer group"
            >
              Accéder au Dashboard
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Status Strip */}
      {telemetry && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="scada-panel flex items-center gap-3 !p-4">
            <div className="p-2 bg-cyan-50 dark:bg-cyan-950/40 rounded-lg">
              <Waves className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Débit</span>
              <span className="text-lg font-black text-slate-800 dark:text-white">{telemetry.Q_actual.toFixed(1)} <span className="text-xs font-bold text-slate-400">m³/h</span></span>
            </div>
          </div>

          <div className="scada-panel flex items-center gap-3 !p-4">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/40 rounded-lg">
              <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Colmatage</span>
              <span className={`text-lg font-black ${telemetry.cloggingIndex > 60 ? 'text-rose-500' : telemetry.cloggingIndex > 30 ? 'text-amber-500' : 'text-emerald-500'}`}>
                {telemetry.cloggingIndex.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="scada-panel flex items-center gap-3 !p-4">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg">
              <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">UV Intensité</span>
              <span className={`text-lg font-black ${telemetry.uvIntensity < 90 ? 'text-amber-500' : 'text-emerald-500'}`}>
                {telemetry.uvIntensity.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="scada-panel flex items-center gap-3 !p-4">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Statut</span>
              <span className={`text-sm font-black uppercase ${systemOk ? 'text-emerald-500' : 'text-amber-500'}`}>
                {systemOk ? 'Nominal' : 'Attention'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Access Module Cards */}
      <div>
        <h2 className="text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <LayoutDashboard className="w-4 h-4" />
          Modules du Système
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                onClick={() => setView(link.id)}
                className={`group text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer
                  bg-white dark:bg-panel-cardDark
                  border-slate-200 dark:border-slate-800
                  hover:border-water-500 dark:hover:border-cyan-500
                  hover:shadow-lg hover:shadow-water-100 dark:hover:shadow-none
                  hover:-translate-y-0.5
                `}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${link.bgLight} ${link.bgDark} transition-colors`}>
                    <Icon className={`w-6 h-6 ${link.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-white group-hover:text-water-600 dark:group-hover:text-cyan-400 transition-colors tracking-wide">
                      {link.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                      {link.desc}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-water-500 dark:group-hover:text-cyan-400 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Secondary Navigation + Recent Alarms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Secondary Links */}
        <div className="scada-panel space-y-3">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Settings className="w-4 h-4 text-cyan-500" />
            Outils & Administration
          </h3>
          <div className="space-y-2">
            {[
              { id: 'reports', name: 'Rapports PDF', desc: 'Générer des certificats de performance', icon: FileText },
              { id: 'history', name: 'Historique Alarmes', desc: 'Consulter les logs de sécurité', icon: History },
              { id: 'settings', name: 'Paramètres', desc: 'Configuration et gestion des utilisateurs', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 hover:border-water-500 dark:hover:border-cyan-500 transition-all cursor-pointer group text-left"
                >
                  <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-water-500 dark:group-hover:text-cyan-400 transition-colors" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">{item.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">{item.desc}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Alarms Summary */}
        <div className="scada-panel space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Alarmes Récentes
            </h3>
            <button
              onClick={() => setView('history')}
              className="text-[10px] font-black text-water-600 dark:text-cyan-400 hover:underline uppercase tracking-wider cursor-pointer"
            >
              Voir tout
            </button>
          </div>

          <div className="space-y-2 max-h-[180px] overflow-y-auto">
            {activeAlarms.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl">
                <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Tous Systèmes Nominaux</p>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Aucune alerte active détectée.</p>
              </div>
            ) : (
              activeAlarms.slice(0, 4).map((alarm, idx) => (
                <div
                  key={alarm._id || idx}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                    alarm.severity === 'Critical'
                      ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400'
                      : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <div>
                      <span className="font-extrabold uppercase tracking-wide">{alarm.code}</span>
                      <p className="font-semibold text-slate-600 dark:text-slate-300 mt-0.5">{alarm.description}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                    alarm.severity === 'Critical' ? 'bg-rose-200 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300' : 'bg-amber-200 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}>
                    {alarm.severity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
