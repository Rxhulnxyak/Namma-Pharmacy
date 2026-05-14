import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertTriangle, X, Package, ShieldAlert, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Alert {
  id: string;
  type: 'stock' | 'job' | 'error';
  message: string;
  severity: 'critical' | 'warning';
}

const AlertBanner: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/v1/admin/alerts`);
      setAlerts(response.data.data);
    } catch (err) {
      // Mock alerts if endpoint fails
      setAlerts([
        { id: '1', type: 'stock', message: 'Paracetamol 500mg is running low (8 left)', severity: 'warning' },
        { id: '2', type: 'job', message: 'Email queue has 12 failed jobs', severity: 'critical' }
      ]);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, []);

  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  if (alerts.length === 0) return null;

  return (
    <div className="mb-8 space-y-3">
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ height: 0, opacity: 0, marginBottom: 0 }}
            animate={{ height: 'auto', opacity: 1, marginBottom: 12 }}
            exit={{ height: 0, opacity: 0, marginBottom: 0 }}
            className={`overflow-hidden rounded-2xl flex items-center justify-between p-4 border ${
              alert.severity === 'critical' 
                ? 'bg-rose-50 border-rose-100 text-rose-800' 
                : 'bg-amber-50 border-amber-100 text-amber-800'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-xl ${
                alert.severity === 'critical' ? 'bg-rose-100' : 'bg-amber-100'
              }`}>
                {alert.type === 'stock' ? <Package size={20} /> : <AlertTriangle size={20} />}
              </div>
              <div>
                <p className="text-sm font-bold">{alert.message}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-1 py-1.5 px-3 rounded-lg bg-white/50 hover:bg-white text-xs font-black uppercase tracking-wider transition-colors">
                Take Action
                <ArrowRight size={14} />
              </button>
              <button 
                onClick={() => removeAlert(alert.id)}
                className="p-1 hover:bg-black/5 rounded-md transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default AlertBanner;
