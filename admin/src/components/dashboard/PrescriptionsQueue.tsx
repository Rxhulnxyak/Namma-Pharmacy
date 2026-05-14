import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { io } from 'socket.io-client';

interface Prescription {
  _id: string;
  patientName: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  image: string;
  user?: { name: string };
}

const PrescriptionsQueue: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  useEffect(() => {
    // Initial fetch
    // fetchPrescriptions();

    // Socket listener for real-time updates
    const socket = io(import.meta.env.VITE_API_URL);
    
    socket.on('new_prescription', (data) => {
      setPrescriptions(prev => [data, ...prev].slice(0, 10));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'approved': return 'bg-emerald-100 text-emerald-700';
      case 'rejected': return 'bg-rose-100 text-rose-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FileText className="text-indigo-500" size={20} />
          Prescriptions Queue
        </h3>
        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold">
          {prescriptions.length} PENDING
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <th className="px-6 py-4">Patient</th>
              <th className="px-6 py-4">Submitted</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <AnimatePresence initial={false}>
              {prescriptions.length === 0 ? (
                <tr className="text-slate-400 italic">
                  <td colSpan={4} className="px-6 py-8 text-center">No pending prescriptions</td>
                </tr>
              ) : (
                prescriptions.map((p) => (
                  <motion.tr 
                    key={p._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs text-center border border-slate-200">
                          {(p.patientName || p.user?.name || 'RX').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-slate-700 truncate max-w-[120px]">
                          {p.patientName || p.user?.name || 'Customer'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                        <Clock size={12} />
                        2m ago
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusBadge(p.status)}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                        <Eye size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PrescriptionsQueue;
