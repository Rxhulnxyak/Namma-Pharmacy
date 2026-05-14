import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShoppingBag, TrendingUp, TrendingDown, IndianRupee, FileText, Users } from 'lucide-react';

interface Stat {
  label: string;
  value: string;
  change: number;
  icon: any;
  color: string;
}

const LiveStats: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/v1/admin/dashboard`);
      setStats(response.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const statConfig = [
    {
      label: "Today's Orders",
      value: stats?.todayOrders || '42',
      change: 12,
      icon: ShoppingBag,
      color: 'text-indigo-600 bg-indigo-50'
    },
    {
      label: "Revenue Today",
      value: `₹${stats?.todayRevenue || '12,450'}`,
      change: -5,
      icon: IndianRupee,
      color: 'text-emerald-600 bg-emerald-50'
    },
    {
      label: "Pending Prescriptions",
      value: stats?.pendingPrescriptions || '8',
      change: 2,
      icon: FileText,
      color: stats?.pendingPrescriptions > 10 ? 'text-rose-600 bg-rose-50' : 'text-amber-600 bg-amber-50'
    },
    {
      label: "Active Users",
      value: stats?.activeUsers || '156',
      change: 8,
      icon: Users,
      color: 'text-blue-600 bg-blue-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statConfig.map((stat, idx) => (
        <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <div className="flex items-start justify-between">
            <div className={`p-3 rounded-xl ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold ${stat.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {stat.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(stat.change)}%
            </div>
          </div>
          <div className="mt-4">
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{stat.value}</h4>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LiveStats;
