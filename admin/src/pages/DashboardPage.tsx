import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  ShoppingBag, IndianRupee, Users,
  Package, TrendingUp, AlertTriangle,
  Clock, CheckCircle, XCircle, Truck, FileText,
} from 'lucide-react';
import { useGetDashboardQuery } from '../store/api/adminApi';
import { getAdminSocket } from '../services/socket';

const STATUS_COLORS: Record<string, string> = {
  placed: '#FFA000',
  confirmed: '#1976D2',
  packed: '#7B1FA2',
  shipped: '#00897B',
  out_for_delivery: '#F4511E',
  delivered: '#388E3C',
  cancelled: '#D32F2F',
};

export default function DashboardPage() {
  console.log('DashboardPage: Rendering');
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useGetDashboardQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 30000, // Dashboard updates every 30 seconds
    refetchOnFocus: true,
  });
  const dash = data?.data;

  // Refetch when new order arrives or status changes
  useEffect(() => {
    const socket = getAdminSocket();
    if (!socket) return;
    
    const handleUpdate = () => refetch();
    
    socket.on('order:new', handleUpdate);
    socket.on('order:updated', handleUpdate);
    socket.on('order:status_updated', handleUpdate);
    
    return () => { 
      socket.off('order:new', handleUpdate);
      socket.off('order:updated', handleUpdate);
      socket.off('order:status_updated', handleUpdate);
    };
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statsCards = [
    {
      title: "Today's Revenue",
      value: `₹${(dash?.revenueToday || 0).toLocaleString('en-IN')}`,
      sub: `₹${(dash?.revenueMonth || 0).toLocaleString('en-IN')} this month`,
      icon: IndianRupee,
      color: 'bg-blue-500',
      bg: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: "Today's Orders",
      value: dash?.ordersToday || 0,
      sub: `${dash?.pendingOrders || 0} pending`,
      icon: ShoppingBag,
      color: 'bg-orange-500',
      bg: 'bg-orange-50',
      textColor: 'text-orange-700',
    },
    {
      title: 'Total Customers',
      value: dash?.totalUsers || 0,
      sub: `${dash?.newUsersToday || 0} new today`,
      icon: Users,
      color: 'bg-purple-500',
      bg: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
    {
      title: 'Active Products',
      value: dash?.totalProducts || 0,
      sub: `${dash?.lowStockProducts || 0} low stock`,
      icon: Package,
      color: 'bg-green-500',
      bg: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Pending Prescriptions',
      value: dash?.pendingPrescriptions || 0,
      sub: `${dash?.totalPrescriptions || 0} total`,
      icon: FileText,
      color: 'bg-yellow-500',
      bg: 'bg-yellow-50',
      textColor: 'text-yellow-700',
    },
  ];

  const orderStatusCounts = [
    { label: 'Placed', key: 'placed', icon: Clock, color: '#FFA000' },
    { label: 'Confirmed', key: 'confirmed', icon: CheckCircle, color: '#1976D2' },
    { label: 'Packed', key: 'packed', icon: Package, color: '#7B1FA2' },
    { label: 'Shipped', key: 'shipped', icon: Truck, color: '#00897B' },
    { label: 'Delivered', key: 'delivered', icon: CheckCircle, color: '#388E3C' },
    { label: 'Cancelled', key: 'cancelled', icon: XCircle, color: '#D32F2F' },
  ];

  return (
    <div className="space-y-6">

      {/* Low stock alert */}
      {(dash?.lowStockProducts || 0) > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-yellow-600" size={20} />
            <p className="text-yellow-800 font-medium">
              {dash.lowStockProducts} products are running low on stock
            </p>
          </div>
          <button
            onClick={() => navigate('/inventory')}
            className="text-yellow-700 text-sm font-semibold hover:underline"
          >
            View Inventory →
          </button>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center`}>
                  <Icon size={20} color="white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">{card.value}</p>
              <p className={`text-xs ${card.textColor} font-medium`}>{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Order status quick view */}
      <div className="grid grid-cols-6 gap-3">
        {orderStatusCounts.map((s) => {
          const Icon = s.icon;
          const count = dash?.orderStatusCounts?.[s.key] || 0;
          return (
            <button
              key={s.key}
              onClick={() => navigate(`/orders?status=${s.key}`)}
              className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all text-center"
            >
              <Icon size={20} color={s.color} className="mx-auto mb-2" />
              <p className="text-xl font-bold text-gray-900">{count}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </button>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-6">

        {/* Revenue chart - 2/3 width */}
        <div className="col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Revenue (Last 7 Days)</h3>
            <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">Daily</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dash?.revenueChart || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: any) => [`₹${v}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#2196F3" strokeWidth={2.5} dot={{ fill: '#2196F3', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order status pie - 1/3 width */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Order Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={dash?.orderStatusChart || []}
                cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                dataKey="count" nameKey="status"
              >
                {(dash?.orderStatusChart || []).map((entry: any, i: number) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.status] || '#ccc'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {(dash?.orderStatusChart || []).slice(0, 4).map((s: any) => (
              <div key={s.status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                  <span className="text-xs text-gray-600 capitalize">{s.status.replace('_', ' ')}</span>
                </div>
                <span className="text-xs font-bold text-gray-900">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders + top products */}
      <div className="grid grid-cols-2 gap-6">

        {/* Recent orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Orders</h3>
            <button onClick={() => navigate('/orders')} className="text-blue-600 text-sm font-medium hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {(dash?.recentOrders || []).map((o: any) => (
              <div key={o._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => navigate(`/orders/${o._id}`)}>
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                  {o.items?.length || 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">#{o.orderId}</p>
                  <p className="text-xs text-gray-500">{o.customerName || o.user?.name || 'Customer'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">₹{o.total}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium`} style={{ backgroundColor: STATUS_COLORS[o.status] + '20', color: STATUS_COLORS[o.status] }}>
                    {o.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
            {(!dash?.recentOrders || dash.recentOrders.length === 0) && (
              <p className="text-center text-gray-400 text-sm py-8">No orders yet</p>
            )}
          </div>
        </div>

        {/* Top products */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Top Products</h3>
            <button onClick={() => navigate('/products')} className="text-blue-600 text-sm font-medium hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {(dash?.topProducts || []).map((p: any, i: number) => {
              const maxSold = Math.max(...(dash?.topProducts || []).map((x: any) => x.soldCount || 1));
              return (
                <div key={p._id} className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm font-bold text-gray-400">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min(((p.soldCount || 0) / maxSold) * 100, 100)}%` }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-900">{p.soldCount || 0} sold</p>
                    <p className="text-xs text-gray-500">Stock: {p.stock || 0}</p>
                  </div>
                </div>
              );
            })}
            {(!dash?.topProducts || dash.topProducts.length === 0) && (
              <p className="text-center text-gray-400 text-sm py-8">No product data yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
