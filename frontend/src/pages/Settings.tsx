import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useSimulationStore } from '../store/useSimulationStore';
import { Settings, Users, ShieldAlert, CheckCircle, Trash2, Edit } from 'lucide-react';
import axios from 'axios';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { telemetry } = useSimulationStore();
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Local setting values
  const [limitDeltaP, setLimitDeltaP] = useState(0.5);
  const [limitUVEff, setLimitUVEff] = useState(95);

  useEffect(() => {
    if (user?.role === 'Admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/auth/users');
      setUsersList(res.data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await axios.put(`/auth/users/${userId}/role`, { role: newRole });
      if (res.data.success) {
        setMsg('User role updated successfully.');
        fetchUsers();
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (e: any) {
      console.error(e);
      setMsg(e.response?.data?.message || 'Error updating role.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this engineer station?')) return;
    try {
      const res = await axios.delete(`/auth/users/${userId}`);
      if (res.data.success) {
        setMsg('User account deleted.');
        fetchUsers();
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (e: any) {
      console.error(e);
      setMsg(e.response?.data?.message || 'Error deleting user.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center scada-page-header grid-glow">
        <div>
          <h2 className="text-xl font-black uppercase tracking-wider">System Administration & Settings</h2>
          <p className="text-xs font-bold uppercase tracking-widest mt-1">Configure telemetry alarm thresholds and manage station user roles</p>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* System Threshold configurations (Left Side) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="scada-panel space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-cyan-400" />
              Safety Trip Thresholds
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-400 mb-1.5 uppercase font-bold">Max Pressure Loss Trip (ΔP Limit)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.05"
                    value={limitDeltaP}
                    onChange={(e) => setLimitDeltaP(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-200 font-bold"
                  />
                  <span className="p-2 border border-slate-200 dark:border-slate-850 bg-slate-100 dark:bg-slate-850 rounded-xl text-slate-400">bar</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 uppercase font-bold">Min UV Disinfection Efficiency Trip</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={limitUVEff}
                    onChange={(e) => setLimitUVEff(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-200 font-bold"
                  />
                  <span className="p-2 border border-slate-200 dark:border-slate-850 bg-slate-100 dark:bg-slate-850 rounded-xl text-slate-400">%</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/20 rounded-xl text-[10px] text-slate-400 leading-relaxed font-semibold">
                Changing trip points updates local telemetry display alarm margins. To alter raw mathematical constants, adjust parameters in simulator modules.
              </div>
            </div>
          </div>
        </div>

        {/* User Station Management (Right Side - Admin Only) */}
        <div className="lg:col-span-2 space-y-6">
          {user?.role === 'Admin' ? (
            <div className="scada-panel space-y-4">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-150 dark:border-slate-800 pb-3">
                <Users className="w-4 h-4 text-cyan-400" />
                Engineer Stations Roster
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-semibold">
                  <thead>
                    <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-400 uppercase font-black tracking-wider">
                      <th className="py-2.5">Name</th>
                      <th className="py-2.5">Engineer ID</th>
                      <th className="py-2.5">Email</th>
                      <th className="py-2.5">Role</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-250">
                    {usersList.map((usr) => (
                      <tr key={usr._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                        <td className="py-3 font-bold text-slate-900 dark:text-white">{usr.name}</td>
                        <td className="py-3 font-extrabold uppercase">{usr.engineerId}</td>
                        <td className="py-3 text-slate-400">{usr.email}</td>
                        <td className="py-3">
                          <select
                            value={usr.role}
                            onChange={(e) => handleUpdateRole(usr._id, e.target.value)}
                            className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-250 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded text-xs"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Engineer">Engineer</option>
                            <option value="Operator">Operator</option>
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDeleteUser(usr._id)}
                            disabled={usr._id === user.id} // Cannot delete self
                            className="p-1 text-rose-500 hover:bg-rose-500/10 rounded transition-all cursor-pointer disabled:opacity-30"
                            title="Delete terminal user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="scada-panel p-6 text-center space-y-2 border border-slate-250 dark:border-slate-850 bg-slate-950/20">
              <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Access Restricted</h4>
              <p className="text-[10px] text-slate-400 font-semibold max-w-xs mx-auto">
                Station role configuration is limited to Administration profiles only. Contact your supervisor for permission changes.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
