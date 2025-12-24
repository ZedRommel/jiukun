import React, { useEffect, useState } from 'react';
import { Users, Server, ShieldAlert, Key, Activity, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { StatCard } from './StatCard';
import { api } from '../services/apiClient';
import { Platform, Role, User, AuditLog } from '../types';

export const DashboardView: React.FC = () => {
  const [stats, setStats] = useState({
    userCount: 0,
    activeUserCount: 0,
    platformCount: 0,
    rolesCount: 0,
    totalAssignments: 0
  });
  const [roleDistribution, setRoleDistribution] = useState<any[]>([]);
  const [trafficData, setTrafficData] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [users, platforms, roles, userRoles, logs] = await Promise.all([
        api.getUsers(),
        api.getPlatforms(),
        api.getRoles(),
        api.getUserPlatformRoles(),
        api.getAuditLogs()
      ]);

      setStats({
        userCount: users.length,
        activeUserCount: users.filter(u => u.is_active).length,
        platformCount: platforms.length,
        rolesCount: roles.length,
        totalAssignments: userRoles.length
      });

      // Prepare Role Distribution Data
      const dist = platforms.map(p => {
        const rolesInPlatform = userRoles.filter(upr => upr.platform_id === p.platform_id);
        return {
          name: p.platform_code,
          total: rolesInPlatform.length,
          admins: rolesInPlatform.filter(r => r.role_id === 1).length,
          devs: rolesInPlatform.filter(r => r.role_id === 2).length,
        };
      });
      setRoleDistribution(dist);

      // Prepare Traffic Data (Group logs by date)
      const trafficMap: Record<string, number> = {};
      logs.forEach(log => {
        const date = new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        trafficMap[date] = (trafficMap[date] || 0) + 1;
      });
      
      const chartData = Object.entries(trafficMap)
        .map(([date, count]) => ({ date, count }))
        .slice(-7); // Last 7 days
      
      setTrafficData(chartData);
      setRecentLogs(logs.slice(0, 5));
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">System Overview</h1>
        <p className="text-slate-500">Monitor access statistics and real-time traffic.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={stats.userCount} icon={<Users className="w-5 h-5" />} trend={`${stats.activeUserCount} Active`} />
        <StatCard title="Connected Platforms" value={stats.platformCount} icon={<Server className="w-5 h-5" />} />
        <StatCard title="Total Assignments" value={stats.totalAssignments} icon={<ShieldAlert className="w-5 h-5" />} />
        <StatCard title="Defined Roles" value={stats.rolesCount} icon={<Key className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2 text-indigo-500" />
            Auth Traffic Volume (Last 7 Days)
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  cursor={{ stroke: '#6366f1', strokeWidth: 2 }}
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" name="Requests" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Role Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Role Distribution</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={50} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="admins" fill="#ef4444" stackId="a" radius={[0, 4, 4, 0]} name="Admins" />
                <Bar dataKey="devs" fill="#3b82f6" stackId="a" name="Developers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Audit Logs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="font-semibold text-slate-900 flex items-center">
            <Clock className="w-4 h-4 mr-2" /> Recent Audit Activity
          </h2>
          <button className="text-xs text-indigo-600 font-medium hover:underline">View All Logs</button>
        </div>
        <div className="divide-y divide-slate-100">
          {recentLogs.map(log => (
            <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${log.status === 'SUCCESS' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    <span className="font-bold">{log.username}</span> performed <span className="font-mono text-xs bg-slate-100 px-1 rounded">{log.action}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Target: {log.platform_code} • IP: {log.ip_address}
                  </p>
                </div>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};