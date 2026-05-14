import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Bell, 
  RefreshCw, 
  Eye, 
  Check, 
  X, 
  Clock,
  Filter,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { formatDistanceToNow, isValid } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const safeDate = (dateStr: string | undefined | null) => {
  if (!dateStr) return new Date();
  const d = new Date(dateStr);
  return isValid(d) ? d : new Date();
};


import { 
  useGetAllPrescriptionsQuery, 
  useUpdatePrescriptionStatusMutation,
  useDeletePrescriptionMutation,
  adminPrescriptionApi, 
  AdminPrescription 
} from '../store/api/adminPrescriptionApi';
import { PrescriptionStatusBadge } from '../components/prescriptions/PrescriptionStatusBadge';
import { ReviewModal } from '../components/prescriptions/ReviewModal';
import { getAdminSocket } from '../services/socket';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'under_review', label: 'Reviewing' },
  { id: 'verified', label: 'Verified' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' }
];

const PrescriptionsPage = () => {
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.auth?.token);

  const [activeTab, setActiveTab] = useState('all');
  const [showUrgentOnly, setShowUrgentOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedPrescription, setSelectedPrescription] = useState<AdminPrescription | null>(null);
  const [newPrescriptionIds, setNewPrescriptionIds] = useState<Set<string>>(new Set());
  const [socketStatus, setSocketStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');

  const { data, isLoading, isFetching, refetch } = useGetAllPrescriptionsQuery({
    status: activeTab,
    page,
    limit: 20,
    urgent: showUrgentOnly ? 'true' : undefined
  });

  const [updateStatus] = useUpdatePrescriptionStatusMutation();
  const [deletePrescription] = useDeletePrescriptionMutation();

  const prescriptions = data?.data?.prescriptions || [];
  const pendingCount = data?.data?.pendingCount || 0;
  const urgentCount = data?.data?.urgentCount || 0;
  const totalCount = data?.data?.total || 0;

  // Browser Notifications
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    requestNotificationPermission();
  }, [requestNotificationPermission]);

  const showNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/logo192.png' });
    }
  };

  useEffect(() => {
    if (!token) return;
    
    const socket = getAdminSocket();
    if (!socket) return;

    const handleConnect = () => {
      setSocketStatus('connected');
      socket.emit('subscribe:adminDashboard');
    };

    const handleDisconnect = () => {
      setSocketStatus('disconnected');
    };

    const handleConnecting = () => {
      setSocketStatus('connecting');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnecting);

    if (socket.connected) handleConnect();

    socket.on('prescription:new', (payload) => {
      dispatch(adminPrescriptionApi.util.invalidateTags(['Prescriptions']));
      setNewPrescriptionIds(prev => new Set(prev).add(payload._id || payload.id));
      showNotification('New Prescription', `A new prescription has been uploaded by ${payload.userName || 'a patient'}.`);
      
      // Remove highlight after 5 seconds
      setTimeout(() => {
        setNewPrescriptionIds(prev => {
          const next = new Set(prev);
          next.delete(payload._id || payload.id);
          return next;
        });
      }, 5000);
    });

    socket.on('prescription:updated', () => {
      dispatch(adminPrescriptionApi.util.invalidateTags(['Prescriptions']));
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnecting);
      socket.off('prescription:new');
      socket.off('prescription:updated');
    };
  }, [token, dispatch, requestNotificationPermission]);

  const handleQuickAction = async (id: string, status: string) => {
    try {
      await updateStatus({ id, status }).unwrap();
    } catch (err) {
      console.error('Action failed', err);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to permanently delete this prescription? This action cannot be undone.')) {
      try {
        await deletePrescription(id).unwrap();
      } catch (err) {
        console.error('Failed to delete', err);
        alert('Failed to delete prescription');
      }
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-8 bg-base-50 min-h-screen">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-base-content">
              Prescription Control Center
            </h1>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
              socketStatus === 'connected' ? 'bg-success/10 text-success border-success/20' :
              socketStatus === 'connecting' ? 'bg-warning/10 text-warning border-warning/20' :
              'bg-error/10 text-error border-error/20'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                socketStatus === 'connected' ? 'bg-success animate-pulse' :
                socketStatus === 'connecting' ? 'bg-warning animate-bounce' :
                'bg-error'
              }`}></span>
              {socketStatus === 'connected' ? 'Live' : socketStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
            </div>
          </div>
          <p className="text-base-content/50 mt-2 font-medium">Real-time prescription verification and processing dashboard</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => refetch()} 
            className="btn btn-ghost btn-circle bg-base-100 shadow-sm border border-base-200 hover:rotate-180 transition-transform duration-500"
          >
            <RefreshCw size={20} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <div className="bg-base-100 p-1 rounded-xl shadow-sm border border-base-200 flex gap-2">
            <button className="btn btn-sm btn-ghost hover:bg-base-200"><Bell size={18} /></button>
            <button className="btn btn-sm btn-ghost hover:bg-base-200"><RefreshCw size={18} /></button>
            <button className="btn btn-sm btn-ghost hover:bg-base-200"><MoreVertical size={18} /></button>
          </div>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="relative overflow-hidden bg-base-100 p-6 rounded-3xl border border-base-200 shadow-xl shadow-amber-500/5"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-base-content/40 uppercase tracking-widest">Pending Review</p>
              <h3 className="text-5xl font-black text-amber-500 mt-2">{pendingCount}</h3>
            </div>
            <div className="p-4 bg-amber-500/10 text-amber-600 rounded-2xl">
              <Clock size={28} />
            </div>
          </div>
          <div className="mt-6 h-2 bg-amber-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (pendingCount / (totalCount || 1)) * 100)}%` }}
              className="h-full bg-amber-500"
            />
          </div>
          <p className="text-xs text-base-content/40 mt-3 font-semibold text-right">Awaiting initial verification</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="relative overflow-hidden bg-base-100 p-6 rounded-3xl border border-base-200 shadow-xl shadow-red-500/5 border-red-500/10"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-base-content/40 uppercase tracking-widest">Urgent Handover</p>
              <h3 className="text-5xl font-black text-red-500 mt-2">{urgentCount}</h3>
            </div>
            <div className="p-4 bg-red-500/10 text-red-600 rounded-2xl animate-pulse">
              <AlertCircle size={28} />
            </div>
          </div>
          <div className="mt-6 h-2 bg-red-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (urgentCount / (totalCount || 1)) * 100)}%` }}
              className="h-full bg-red-500"
            />
          </div>
          <p className="text-xs text-base-content/40 mt-3 font-semibold text-right">Requires immediate attention</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="relative overflow-hidden bg-base-100 p-6 rounded-3xl border border-base-200 shadow-xl shadow-green-500/5"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-base-content/40 uppercase tracking-widest">Processed Orders</p>
              <h3 className="text-5xl font-black text-green-500 mt-2">{totalCount}</h3>
            </div>
            <div className="p-4 bg-green-500/10 text-green-600 rounded-2xl">
              <CheckCircle2 size={28} />
            </div>
          </div>
          <div className="mt-6 h-2 bg-green-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 w-full" />
          </div>
          <p className="text-xs text-base-content/40 mt-3 font-semibold text-right">Lifetime successful validations</p>
        </motion.div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-base-100 p-4 rounded-3xl border border-base-200 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setPage(1); }}
              className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-primary text-primary-content shadow-lg shadow-primary/20 scale-105' 
                  : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
              }`}
            >
              {tab.label}
              {tab.id === 'pending' && pendingCount > 0 && <span className="badge badge-sm badge-ghost border-0 bg-amber-500 text-white font-black">{pendingCount}</span>}
              {tab.id === 'all' && <span className="badge badge-sm badge-ghost border-0 bg-base-500/20 text-base-content font-black">{totalCount}</span>}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/30" size={18} />
            <input 
              type="text" 
              placeholder="Search Rx ID or Patient..." 
              className="input input-bordered w-full pl-11 rounded-2xl bg-base-50 border-base-200 focus:outline-none focus:border-primary"
            />
          </div>
          <button 
            onClick={() => setShowUrgentOnly(!showUrgentOnly)}
            className={`btn btn-square rounded-2xl border-base-200 ${showUrgentOnly ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20' : 'bg-base-100'}`}
          >
            <Filter size={20} />
          </button>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-base-100 rounded-[32px] border border-base-200 shadow-xl overflow-hidden relative">
        <AnimatePresence>
          {(isLoading || isFetching) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-base-100/60 backdrop-blur-md z-30 flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-4">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="text-sm font-bold text-primary animate-pulse uppercase tracking-widest">Synchronizing Queue...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="overflow-x-auto min-h-[400px]">
          <table className="table w-full table-zebra">
            <thead>
              <tr className="bg-base-200/30 border-b border-base-200">
                <th className="py-5 pl-8 text-base-content/40 uppercase text-[11px] font-black tracking-widest">Patient Details</th>
                <th className="text-base-content/40 uppercase text-[11px] font-black tracking-widest">Prescription</th>
                <th className="text-base-content/40 uppercase text-[11px] font-black tracking-widest">Medical Info</th>
                <th className="text-base-content/40 uppercase text-[11px] font-black tracking-widest">Uploaded</th>
                <th className="text-base-content/40 uppercase text-[11px] font-black tracking-widest text-center">Status</th>
                <th className="text-base-content/40 uppercase text-[11px] font-black tracking-widest text-right pr-8">Actions</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((p: AdminPrescription) => (
                <motion.tr 
                  key={p._id} 
                  initial={newPrescriptionIds.has(p._id) ? { backgroundColor: 'rgba(59, 130, 246, 0.1)' } : {}}
                  animate={newPrescriptionIds.has(p._id) ? { backgroundColor: ['rgba(59, 130, 246, 0.1)', 'rgba(255, 255, 255, 0)'] } : {}}
                  transition={{ duration: 5, repeat: 0 }}
                  className="group hover:bg-base-200/40 transition-all cursor-default border-b border-base-100 last:border-0"
                >
                  <td className="py-4 pl-8">
                    <div className="flex items-center gap-4">
                      <div className="avatar placeholder ring-2 ring-base-200 ring-offset-2 rounded-full overflow-hidden w-11 h-11 shrink-0">
                        <div className="bg-neutral text-neutral-content w-full flex items-center justify-center">
                          <span className="text-sm font-black uppercase">{(p.patientName || p.user?.name || '??').substring(0,2)}</span>
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-black text-base leading-tight">{p.patientName || p.user?.name}</div>
                        <div className="text-[11px] font-bold text-base-content/40 tracking-tight">{p.user?.phone || 'NO PHONE'}</div>
                        {p.isUrgent && <div className="text-[10px] text-red-500 font-black uppercase flex items-center gap-1 group-hover:animate-bounce"><AlertCircle size={10}/> Priority Order</div>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative group/thumb cursor-zoom-in" onClick={() => setSelectedPrescription(p)}>
                        <div className="w-14 h-14 bg-base-200 rounded-2xl overflow-hidden border border-base-300 shadow-sm group-hover/thumb:scale-110 transition-transform duration-300 ring-2 ring-transparent group-hover/thumb:ring-primary/40">
                          <img src={p.images[0]?.thumbnailUrl || p.images[0]?.url} alt="RX" className="w-full h-full object-cover" />
                        </div>
                        {p.images.length > 1 && (
                          <span className="absolute -top-2 -right-2 bg-primary text-primary-content text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full shadow-lg border-2 border-base-100">
                            +{p.images.length - 1}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-bold text-base-content/30 uppercase tracking-tighter">
                        ID: {p.trackingId || p._id.slice(-6)}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-base-content/70 flex items-center gap-2">
                        <Activity size={14} className="text-primary/50" />
                        {p.doctorName || 'Generic Upload'}
                      </div>
                      {p.adminNote && <div className="text-[11px] text-base-content/40 italic line-clamp-1 max-w-[180px]">"{p.adminNote}"</div>}
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-base-content/80">{formatDistanceToNow(safeDate(p.createdAt as any), { addSuffix: true })}</span>
                      <span className="text-[10px] text-base-content/30 font-black uppercase tracking-widest flex items-center gap-1">
                        <Clock size={10} /> 
                        {safeDate(p.createdAt as any).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="text-center">
                    <PrescriptionStatusBadge status={p.status} />
                  </td>
                  <td className="text-right pr-8">
                    <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {p.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleQuickAction(p._id, 'approved')}
                            className="btn btn-sm btn-circle btn-ghost text-green-500 hover:bg-green-50 tooltip" 
                            data-tip="Quick Approve"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => handleQuickAction(p._id, 'rejected')}
                            className="btn btn-sm btn-circle btn-ghost text-red-500 hover:bg-red-50 tooltip" 
                            data-tip="Quick Reject"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}
                      <button 
                        className="btn btn-sm btn-primary rounded-xl px-4 font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-transform"
                        onClick={() => setSelectedPrescription(p)}
                      >
                        <Eye size={16} className="mr-2" />
                        Review
                      </button>
                      <button 
                        className="btn btn-sm btn-error btn-square rounded-xl shadow-lg shadow-error/20 hover:scale-105 active:scale-95 transition-transform text-white ml-1"
                        onClick={(e) => handleDelete(p._id, e)}
                        title="Delete Prescription"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {prescriptions.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={6} className="text-center py-20">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center text-base-content/20">
                        <Filter size={40} />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-black tracking-tight">Queue Empty</h3>
                        <p className="text-sm text-base-content/40 font-medium">No prescriptions found matching the selected filters.</p>
                      </div>
                      <button onClick={() => { setActiveTab('all'); setShowUrgentOnly(false); }} className="btn btn-outline btn-sm rounded-xl mt-2">Clear Filters</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedPrescription && (
          <ReviewModal 
            prescription={selectedPrescription} 
            onClose={() => setSelectedPrescription(null)} 
          />
        )}
      </AnimatePresence>

    </div>
  );
};

export default PrescriptionsPage;
