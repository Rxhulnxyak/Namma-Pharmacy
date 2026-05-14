import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Clock,
  CheckCircle2,
  Truck,
  XCircle
} from 'lucide-react';
import StatusBadge from '../components/shared/StatusBadge';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    try {
      const response: any = await api.get(`/orders/my-orders?page=${page}&limit=10&status=all`); 
      // Note: The backend 'my-orders' currently returns all if we modify it or we use admin route
      // For now using existing endpoint but in production we'd have /admin/orders
      setOrders(response.data);
      setTotal(response.total);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  const updateStatus = async (id: string, status: string) => {
    try {
      // In a real app we'd have a specific status update endpoint
      await api.patch(`/orders/${id}/status`, { status });
      toast.success(`Order ${status} successfully`);
      fetchOrders();
    } catch (error) {
      toast.error('Status update failed');
    }
  };

  if (loading) {
    return (
      <div className="h-[600px] flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto animate-in">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-blue-navy tracking-tight">Orders</h1>
          <p className="text-slate-500">Manage patient orders and delivery status.</p>
        </div>
        <button className="bg-blue-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-primary/20 flex items-center gap-2 hover:bg-blue-deep transition-all">
          <Download size={20} /> Export CSV
        </button>
      </div>

      <div className="glass-card-light overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by Order ID or Customer..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-primary/10 transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
              <Filter size={18} /> Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="px-8 py-5">Order ID</th>
                <th className="px-6 py-5">Items</th>
                <th className="px-6 py-5">Date</th>
                <th className="px-6 py-5">Total</th>
                <th className="px-6 py-5">Payment</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-blue-pale/30 transition-colors group">
                  <td className="px-8 py-5 font-bold text-blue-primary">{order.orderId || order._id.slice(-6).toUpperCase()}</td>
                  <td className="px-6 py-5 text-sm text-slate-600">{order.items.length} items</td>
                  <td className="px-6 py-5 text-sm text-slate-600">
                    {format(new Date(order.createdAt), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-5 font-bold text-slate-800">₹{order.total.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                      order.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-amber-500'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-primary hover:bg-white rounded-lg transition-all shadow-sm">
                        <Eye size={18} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-all">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, total)} of {total} entries
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center gap-1">
              {[...Array(Math.ceil(total / 10))].map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-lg font-bold transition-all ${
                    page === i + 1 
                      ? 'bg-blue-primary text-white shadow-md shadow-blue-primary/20' 
                      : 'hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setPage(p => p + 1)}
              disabled={page * 10 >= total}
              className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
