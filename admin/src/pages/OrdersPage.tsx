import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetOrdersQuery, useUpdateOrderStatusMutation, useDeleteOrderMutation } from '../store/api/adminApi';
import { Search, Filter, Eye, Loader2, ChevronLeft, ChevronRight, RefreshCw, Trash2 } from 'lucide-react';
import { useRealtimeOrders } from '../hooks/useRealtimeOrders';
import { useToast } from '../components/shared/Toast';

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: '🕐 Pending', value: 'placed' },
  { label: '✓ Confirmed', value: 'confirmed' },
  { label: '📦 Packed', value: 'packed' },
  { label: '🚀 Shipped', value: 'shipped' },
  { label: '🛵 Out for Delivery', value: 'out_for_delivery' },
  { label: '✅ Delivered', value: 'delivered' },
  { label: '❌ Cancelled', value: 'cancelled' },
];

const VALID_TRANSITIONS: Record<string, string[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
};

const STATUS_COLORS: Record<string, string> = {
  placed: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  out_for_delivery: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrdersPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading, isFetching, refetch } = useGetOrdersQuery({
    page,
    limit: 20,
    status: status || undefined,
    search: search || undefined,
  }, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 15000, // Refetch every 15 seconds
    refetchOnFocus: true,   // Refetch when window is focused
  });

  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();
  const { showToast } = useToast();

  useRealtimeOrders({
    onNewOrder: (order) => {
      showToast(`New Order #${order.orderId} received!`, 'success');
      refetch();
    },
    onStatusUpdate: (data) => {
      showToast(`Order #${data.orderId} updated to ${data.status}`, 'info');
      refetch();
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateStatus({ id, status: newStatus }).unwrap();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id: string, orderId: string) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderId}? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteOrder(id).unwrap();
      showToast(`Order #${orderId} deleted successfully`, 'success');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to delete order', 'error');
    }
  };

  const orders = data?.data || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <form onSubmit={handleSearch} className="flex flex-1 max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by Order ID or Customer Name"
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700">
            Search
          </button>
          <button 
            type="button" 
            onClick={() => refetch()}
            className="p-2 bg-white border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 hover:text-blue-600 transition-colors"
            title="Refresh Orders"
          >
            <RefreshCw className={isFetching ? 'animate-spin' : ''} size={20} />
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              status === tab.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading || isFetching ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Loader2 className="animate-spin mx-auto text-blue-600" size={32} />
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    No orders found matching your criteria.
                  </td>
                </tr>
              ) : (
                orders.map((order: any) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      #{order.orderId}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.user?.name || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{order.user?.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      {order.items?.length || 0} items
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900">
                      ₹{order.total?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {order.paymentStatus || 'pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        disabled={isUpdating || !VALID_TRANSITIONS[order.status]}
                        className={`text-xs font-semibold px-2 py-1 rounded-lg border-transparent appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}`}
                      >
                        <option value={order.status}>{order.status.replace('_', ' ').toUpperCase()}</option>
                        {(VALID_TRANSITIONS[order.status] || []).map((nextStatus) => (
                          <option key={nextStatus} value={nextStatus}>Move to {nextStatus.replace('_', ' ').toUpperCase()}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => navigate(`/orders/${order._id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:text-blue-600 transition-colors font-medium text-xs"
                        title="View Details"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(order._id, order.orderId)}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium text-xs"
                        title="Delete Order"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} orders)
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPage(p => p + 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
