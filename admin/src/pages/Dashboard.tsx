import React, { useEffect } from 'react';
import LiveStats from '../components/dashboard/LiveStats';
import SystemHealth from '../components/dashboard/SystemHealth';
import OrderChart from '../components/dashboard/OrderChart';
import PrescriptionsQueue from '../components/dashboard/PrescriptionsQueue';
import AlertBanner from '../components/dashboard/AlertBanner';
import { RefreshCw, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50/50 p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Operational Dashboard</h1>
          <p className="text-slate-500 font-medium mt-1 flex items-center gap-2">
            <Calendar size={16} />
            {format(new Date(), 'EEEE, dd MMMM yyyy')}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <RefreshCw size={16} />
            Refresh Data
          </button>
          <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">
            N
          </div>
        </div>
      </div>

      {/* Alerts */}
      <AlertBanner />

      {/* Key Metrics Row */}
      <LiveStats />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column - Trends & Analytics */}
        <div className="xl:col-span-2 space-y-8">
          <OrderChart />
          <PrescriptionsQueue />
        </div>

        {/* Right Column - Status & Activity */}
        <div className="space-y-8">
          <SystemHealth />
          
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <h4 className="text-lg font-black pr-8 leading-tight">Generate monthly performance reports?</h4>
            <p className="text-indigo-100 text-sm mt-2 font-medium opacity-80">Download detailed analytics and stock forecasts in PDF format.</p>
            <button className="mt-6 w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-50 transition-colors">
              Prepare Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
