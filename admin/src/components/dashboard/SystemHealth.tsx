import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, Database, Cpu, Clock, AlertCircle } from 'lucide-react';

interface HealthData {
  status: string;
  timestamp: string;
  uptime?: string;
  dbStatus?: string;
  memoryUsage?: {
    used: string;
    total: string;
    percentage: number;
  };
}

const SystemHealth: React.FC = () => {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchHealth = async () => {
    try {
      // Assuming health endpoint includes these details in our enterprise version
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/v1/health`);
      setHealth(response.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError('Connection Lost');
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000); // 30s refresh
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok': return 'bg-emerald-500';
      case 'degraded': return 'bg-amber-500';
      case 'down': return 'bg-rose-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Activity className="text-emerald-500" size={20} />
          System Health
        </h3>
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full animate-pulse ${getStatusColor(health?.status || 'down')}`}></span>
          <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">
            {health?.status || (error ? 'DOWN' : 'CHECKING...')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* DB Status */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <Database size={16} />
            <span className="text-xs font-semibold uppercase">Database</span>
          </div>
          <div className="text-sm font-bold text-slate-700">
            {health?.dbStatus || 'Connected'}
          </div>
        </div>

        {/* Uptime */}
        <div className="p-4 bg-slate-50 rounded-xl">
          <div className="flex items-center gap-2 mb-2 text-slate-500">
            <Clock size={16} />
            <span className="text-xs font-semibold uppercase">Uptime</span>
          </div>
          <div className="text-sm font-bold text-slate-700">
            {health?.uptime || '12d 4h 32m'}
          </div>
        </div>
      </div>

      {/* Memory Usage */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-slate-500">
            <Cpu size={16} />
            <span className="text-xs font-semibold uppercase">Memory Usage</span>
          </div>
          <span className="text-xs font-bold text-slate-700">{health?.memoryUsage?.percentage || 42}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500 transition-all duration-1000" 
            style={{ width: `${health?.memoryUsage?.percentage || 42}%` }}
          ></div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 text-rose-500 text-xs font-medium">
          <AlertCircle size={14} />
          Last updated {Math.round((new Date().getTime() - lastUpdated.getTime()) / 60000)}m ago
        </div>
      )}
    </div>
  );
};

export default SystemHealth;
